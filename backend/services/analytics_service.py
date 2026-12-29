from datetime import datetime
from typing import List, Optional, Dict
from models.map_model import CampusMap
from models.simulation_model import SimulationState
from models.crowd_model import CrowdState
from models.analytics_model import (
    FloorLevel, ArchitecturalRecommendation, PredictiveAnalytics, AuditExportResponse
)
from services.map_service import map_service
from services.simulation_service import simulation_service
from services.crowd_service import crowd_service

class AnalyticsService:
    def get_predictive_analytics(self) -> PredictiveAnalytics:
        cmap: CampusMap = map_service.get_default_campus_map()
        sim_state: SimulationState = simulation_service.get_state()
        c_state: CrowdState = crowd_service.get_state()

        active_fires = sim_state.risk_summary.active_fires_count
        danger_rooms = sim_state.risk_summary.danger_rooms_count
        trapped_count = c_state.summary.trapped_count
        total_occupants = c_state.summary.total_occupants

        # Calculate estimated clearance time (Base time 32s + delays for fires, bottlenecks, trapped)
        base_time = 32.0
        fire_delay = active_fires * 18.5
        bottleneck_delay = c_state.summary.active_bottlenecks_count * 12.0
        estimated_clearance = base_time + fire_delay + bottleneck_delay

        # Calculate risk indices
        bottleneck_risk = min(98.0, 15.0 + (c_state.summary.active_bottlenecks_count * 25.0) + (trapped_count * 2.0))
        stairwell_congestion = min(95.0, 20.0 + (trapped_count * 3.0))

        if active_fires >= 2 or sim_state.risk_summary.highest_temperature_c > 350.0:
            vertical_risk = "EXTREME"
        elif active_fires == 1:
            vertical_risk = "HIGH"
        elif danger_rooms > 0:
            vertical_risk = "MODERATE"
        else:
            vertical_risk = "LOW"

        # Multi-floor elevation data
        floors = [
          FloorLevel(
              level_id="L1",
              level_name="Ground Floor L1 (Main Concourse & Exits)",
              elevation_m=0.0,
              total_rooms=5,
              active_occupants=int(total_occupants * 0.5),
              hazard_status="CRITICAL" if active_fires > 0 else "SAFE",
              stairwell_access_open=True
          ),
          FloorLevel(
              level_id="L2",
              level_name="First Floor L2 (Research Labs & Admin)",
              elevation_m=4.5,
              total_rooms=4,
              active_occupants=int(total_occupants * 0.35),
              hazard_status="WARNING" if danger_rooms > 0 else "SAFE",
              stairwell_access_open=True
          ),
          FloorLevel(
              level_id="L3",
              level_name="Roof Deck L3 (Emergency Helipad)",
              elevation_m=9.0,
              total_rooms=2,
              active_occupants=int(total_occupants * 0.15),
              hazard_status="SAFE",
              stairwell_access_open=True
          )
        ]

        # Architectural Optimization Recommendations
        recs = [
          ArchitecturalRecommendation(
              id="rec_01",
              target_location="Block A Physics Lab Corridor (Door D-104)",
              recommendation_type="DOOR_WIDENING",
              current_capacity_per_min=120,
              proposed_capacity_per_min=240,
              time_saved_seconds=14.8,
              impact_level="HIGH",
              description="Widen Physics Lab exit doorway from 1.0m to 1.8m to double egress flow and eliminate door queuing."
          ),
          ArchitecturalRecommendation(
              id="rec_02",
              target_location="Block B Admin Lobby Stairwell Shaft",
              recommendation_type="STAIRWELL_ADDITION",
              current_capacity_per_min=90,
              proposed_capacity_per_min=180,
              time_saved_seconds=11.2,
              impact_level="HIGH",
              description="Add secondary pressurized emergency stairwell in Block B to prevent smoke migration from Level 2 to Ground Level."
          ),
          ArchitecturalRecommendation(
              id="rec_03",
              target_location="Courtyard Evacuation Pathway to Main Gate",
              recommendation_type="CORRIDOR_EXPANSION",
              current_capacity_per_min=300,
              proposed_capacity_per_min=500,
              time_saved_seconds=8.5,
              impact_level="MEDIUM",
              description="Expand central courtyard pedestrian corridor width to reduce crowd density from 2.1 to 0.8 occupants/m²."
          )
        ]

        return PredictiveAnalytics(
            estimated_clearance_time_sec=round(estimated_clearance, 1),
            bottleneck_risk_index_pct=round(bottleneck_risk, 1),
            stairwell_congestion_pct=round(stairwell_congestion, 1),
            vertical_fire_spread_risk=vertical_risk,
            architectural_recommendations=recs,
            floors=floors
        )

    def export_csv_audit_log(self) -> AuditExportResponse:
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        sim_state = simulation_service.get_state()
        c_state = crowd_service.get_state()

        lines = [
            "Timestamp,Event Type,Location,Severity,Details,Occupants Trapped,Safe Count",
            f'"{now_str}","SIMULATION_INITIALIZED","Campus Main","INFO","Full campus layout and 349 evacuee agents loaded.",0,{c_state.summary.safe_outside_count}',
        ]

        for log in sim_state.events:
            loc_name = log.room_name or "Campus Facility"
            lines.append(
                f'"{log.timestamp}","{log.event_type}","{loc_name}","{log.severity}","{log.message}",{c_state.summary.trapped_count},{c_state.summary.safe_outside_count}'
            )

        csv_str = "\n".join(lines)

        return AuditExportResponse(
            generated_at=now_str,
            total_events_logged=len(lines) - 1,
            csv_content=csv_str
        )

analytics_service = AnalyticsService()
