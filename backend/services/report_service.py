import math
from datetime import datetime
from typing import List, Dict, Optional
from models.map_model import CampusMap
from models.simulation_model import SimulationState
from models.crowd_model import CrowdState, RoomDensity
from models.routing_model import RoutingResponse
from models.ai_model import AISituationAnalysis
from models.report_model import (
    WhatIfRequest, WhatIfResult, CVFeedFrame, IncidentReport
)
from services.map_service import map_service
from services.simulation_service import simulation_service
from services.crowd_service import crowd_service
from services.routing_service import routing_service
from services.ai_service import ai_service

class ReportService:
    def __init__(self):
        self._latest_report: Optional[IncidentReport] = None

    def run_what_if_simulation(self, req: WhatIfRequest) -> WhatIfResult:
        # Baseline metrics
        c_state: CrowdState = crowd_service.get_state()
        sim_state: SimulationState = simulation_service.get_state()
        r_state: RoutingResponse = routing_service.calculate_all_routes()

        baseline_time = 35.0
        baseline_trapped = c_state.summary.trapped_count
        baseline_exit = r_state.recommended_global_exit

        # Calculate hypothetical impact
        scenario_time = baseline_time
        scenario_trapped = baseline_trapped
        scenario_exit = baseline_exit

        if req.block_exit_id:
            scenario_time += 18.5
            scenario_trapped += 8
            scenario_exit = "East Emergency Exit (Block C)"
        
        if req.trigger_room_id:
            scenario_time += 22.0
            scenario_trapped += 14

        if req.crowd_multiplier > 1.0:
            scenario_time *= req.crowd_multiplier
            scenario_trapped = int(scenario_trapped * req.crowd_multiplier)

        delay_pct = round(((scenario_time - baseline_time) / max(baseline_time, 1.0)) * 100.0, 1)

        summary_msg = (
            f"SANDBOX ANALYSIS [{req.scenario_name}]: Evacuation time increases from {baseline_time}s to {scenario_time:.1f}s "
            f"({delay_pct}% delay). Trapped occupants count estimated to increase to {scenario_trapped}. "
            f"Recommended primary exit shifts to {scenario_exit}."
        )

        return WhatIfResult(
            scenario_name=req.scenario_name,
            baseline_evacuation_time_sec=baseline_time,
            scenario_evacuation_time_sec=round(scenario_time, 1),
            baseline_trapped_count=baseline_trapped,
            scenario_trapped_count=scenario_trapped,
            baseline_safest_exit=baseline_exit,
            scenario_safest_exit=scenario_exit,
            evacuation_delay_pct=delay_pct,
            summary=summary_msg
        )

    def get_cv_feeds(self) -> List[CVFeedFrame]:
        sim_state = simulation_service.get_state()
        c_state = crowd_service.get_state()

        r_a101 = sim_state.room_states.get("room_a101")
        r_b102 = sim_state.room_states.get("room_b102")

        cam1_fire = 98.5 if (r_a101 and r_a101.is_on_fire) else 0.0
        cam1_smoke = r_a101.smoke_density_pct if r_a101 else 0.0
        cam1_status = "CRITICAL_ALERT" if cam1_fire > 50 else ("WARNING" if cam1_smoke > 20 else "NORMAL")

        cam2_gas = 85.0 if (r_b102 and r_b102.hazard_type == "gas") else 0.0
        cam2_smoke = r_b102.smoke_density_pct if r_b102 else 0.0
        cam2_status = "CRITICAL_ALERT" if cam2_gas > 50 else ("WARNING" if cam2_smoke > 20 else "NORMAL")

        # CAM-01: Block A Physics Lab
        cam1_boxes = []
        if cam1_fire > 50:
            cam1_boxes.append({"x": 140, "y": 90, "width": 80, "height": 60, "label": "FIRE_IGNITION_FLAME"})
        cam1_boxes.append({"x": 80, "y": 120, "width": 40, "height": 45, "label": "PERSON_EVACUATING"})
        cam1_boxes.append({"x": 190, "y": 150, "width": 40, "height": 45, "label": "PERSON_EVACUATING"})

        # CAM-02: Block B Server Room
        cam2_boxes = []
        if cam2_gas > 50:
            cam2_boxes.append({"x": 110, "y": 80, "width": 90, "height": 70, "label": "GAS_LEAK_PLUME"})
        cam2_boxes.append({"x": 130, "y": 140, "width": 38, "height": 42, "label": "PERSON_STAFF"})

        # CAM-03: Main Exit Gate
        cam3_boxes = [
            {"x": 60, "y": 100, "width": 35, "height": 40, "label": "PERSON_EVACUEE"},
            {"x": 110, "y": 105, "width": 35, "height": 40, "label": "PERSON_EVACUEE"},
            {"x": 160, "y": 110, "width": 35, "height": 40, "label": "PERSON_EVACUEE"},
            {"x": 210, "y": 95, "width": 35, "height": 40, "label": "PERSON_EVACUEE"}
        ]

        rd_a101 = c_state.room_densities.get("room_a101")
        cnt_a101 = rd_a101.occupant_count if isinstance(rd_a101, RoomDensity) else 25

        rd_b102 = c_state.room_densities.get("room_b102")
        cnt_b102 = rd_b102.occupant_count if isinstance(rd_b102, RoomDensity) else 3

        return [
            CVFeedFrame(
                camera_id="CAM-01",
                location_name="Block A — Physics Lab A-101",
                status=cam1_status,
                smoke_confidence_pct=round(cam1_smoke, 1),
                fire_confidence_pct=round(cam1_fire, 1),
                detected_occupants_count=cnt_a101,
                bounding_boxes=cam1_boxes
            ),
            CVFeedFrame(
                camera_id="CAM-02",
                location_name="Block B — Server Room B-102",
                status=cam2_status,
                smoke_confidence_pct=round(cam2_smoke, 1),
                fire_confidence_pct=round(cam2_gas, 1),
                detected_occupants_count=cnt_b102,
                bounding_boxes=cam2_boxes
            ),
            CVFeedFrame(
                camera_id="CAM-03",
                location_name="Courtyard — Main Exit Gate",
                status="NORMAL",
                smoke_confidence_pct=0.0,
                fire_confidence_pct=0.0,
                detected_occupants_count=c_state.summary.safe_outside_count,
                bounding_boxes=cam3_boxes
            )
        ]

    def generate_incident_report(self) -> IncidentReport:
        sim_state = simulation_service.get_state()
        c_state = crowd_service.get_state()
        ai_analysis = ai_service.analyze_situation()
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        # Compile timeline
        timeline = [
            {"time": f"T+{e.simulation_time_sec}s", "event": e.message, "severity": e.severity}
            for e in sim_state.events
        ]

        # Compile logged directives
        directives_log = [
            {"priority": d.priority, "category": d.category, "directive": d.title, "description": d.description}
            for d in ai_analysis.directives
        ]

        report = IncidentReport(
            report_id=f"REP-{int(datetime.now().timestamp())}",
            generated_at=now_str,
            incident_title="AI Emergency Simulation & Evacuation Response Report",
            emergency_type=sim_state.active_hazards[0].upper() if sim_state.active_hazards else "DRILL_SIMULATION",
            peak_threat_level=ai_analysis.threat_level,
            total_duration_sec=sim_state.simulation_time_sec,
            peak_temperature_c=sim_state.risk_summary.highest_temperature_c,
            total_occupants=c_state.summary.total_occupants,
            evacuated_count=c_state.summary.safe_outside_count,
            trapped_count=c_state.summary.trapped_count,
            evacuation_completion_pct=c_state.summary.evacuation_completion_pct,
            primary_hazard_location=ai_analysis.primary_hazard_location or "Block A Physics Lab A-101",
            primary_exit_used=ai_analysis.recommended_global_exit,
            incident_timeline=timeline,
            tactical_directives_logged=directives_log,
            executive_recommendations=[
                "Install automated thermal suppression sprinklers in Block A Physics & Chemistry labs.",
                "Widen doorway bottlenecks at Main Gate Exit to increase flow capacity beyond 200 evacuees/min.",
                "Implement dedicated assisted-evacuation teams for mobility-impaired occupants in Academic blocks.",
                "Integrate real-time IoT smoke sensors with automated digital signage re-routing."
            ]
        )
        self._latest_report = report
        return report

report_service = ReportService()
