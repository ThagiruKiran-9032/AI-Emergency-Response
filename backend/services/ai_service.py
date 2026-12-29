from datetime import datetime
from typing import List, Optional
from models.map_model import CampusMap
from models.simulation_model import SimulationState
from models.crowd_model import CrowdState
from models.routing_model import RoutingResponse
from models.ai_model import (
    TacticalDirective, EmergencyAlert, AISituationAnalysis
)
from services.map_service import map_service
from services.simulation_service import simulation_service
from services.crowd_service import crowd_service
from services.routing_service import routing_service

class AIService:
    def __init__(self):
        self._custom_broadcast: Optional[EmergencyAlert] = None

    def reset(self):
        """Reset custom broadcast override state on simulation reset."""
        self._custom_broadcast = None

    def analyze_situation(self) -> AISituationAnalysis:
        cmap: CampusMap = map_service.get_default_campus_map()
        sim_state: SimulationState = simulation_service.get_state()
        c_state: CrowdState = crowd_service.get_state()
        routing_res: RoutingResponse = routing_service.calculate_all_routes()

        now_str = datetime.now().strftime("%H:%M:%S")

        p_inc = sim_state.primary_incident
        sec_incidents = sim_state.secondary_incidents

        active_fires = sim_state.risk_summary.active_fires_count
        danger_rooms = sim_state.risk_summary.danger_rooms_count
        max_temp = sim_state.risk_summary.highest_temperature_c
        trapped_count = c_state.summary.trapped_count
        vulnerable_count = c_state.summary.vulnerable_count
        bottlenecks_count = c_state.summary.active_bottlenecks_count
        recommended_exit = routing_res.recommended_global_exit

        # Single Source of Truth Primary Incident Location
        hazard_room_name = p_inc.room_name if p_inc else "Campus"
        hazard_block_id = p_inc.block_id if p_inc else "block_a"

        # Compute Threat Level & Score from Authoritative Primary Incident
        if not p_inc:
            threat_level = "LOW"
            threat_score = 0.0
        elif p_inc.severity == "CRITICAL" or active_fires >= 2 or trapped_count >= 15:
            threat_level = "CRITICAL"
            threat_score = min(100.0, 80.0 + (trapped_count * 1.5))
        elif p_inc.severity == "HIGH" or danger_rooms >= 1:
            threat_level = "HIGH"
            threat_score = min(79.0, 55.0 + (trapped_count * 1.2))
        else:
            threat_level = "MODERATE"
            threat_score = 35.0

        # Synthesize Situation Summary strictly matching primary & secondary incidents
        if p_inc:
            htype = p_inc.incident_type
            sec_titles = [s.title for s in sec_incidents]
            sec_suffix = f" Secondary cascades triggered: {', '.join(sec_titles)}." if sec_titles else ""

            if htype == "earthquake":
                summary_text = (
                    f"EMERGENCY ACTIVE: Magnitude 6.8 Earthquake affecting {hazard_room_name}! "
                    f"Structural shaking reported.{sec_suffix} Evacuate via {recommended_exit}."
                )
            elif htype in ["chemical", "chem_fire"]:
                summary_text = (
                    f"EMERGENCY ACTIVE: Hazardous Chemical Spill in {hazard_room_name}! "
                    f"Toxic fumes present.{sec_suffix} Evacuate via {recommended_exit}."
                )
            elif htype == "gas":
                summary_text = (
                    f"EMERGENCY ACTIVE: Toxic Gas Leak detected in {hazard_room_name}! "
                    f"Gas cloud diffusion active.{sec_suffix} Evacuate via {recommended_exit}."
                )
            elif htype == "cyclone":
                summary_text = (
                    f"EMERGENCY ACTIVE: Category 3 Cyclone (140 km/h) near {hazard_room_name}! "
                    f"Perimeter window hazard.{sec_suffix} Move to central corridors & evacuate via {recommended_exit}."
                )
            elif htype == "flood":
                summary_text = (
                    f"EMERGENCY ACTIVE: Flash Flood Inundation in {hazard_room_name}! "
                    f"Ground level flooded.{sec_suffix} Use elevated staircases to evacuate via {recommended_exit}."
                )
            else: # fire
                summary_text = (
                    f"EMERGENCY ACTIVE: Fire Accident ignited in {hazard_room_name}! "
                    f"Peak temperature at {int(max_temp)}°C.{sec_suffix} Evacuate via {recommended_exit}."
                )
        else:
            summary_text = "ALL CLEAR: Campus operating under normal safety conditions."

        # Prioritized Tactical Directives
        directives: List[TacticalDirective] = []
        directive_counter = 1

        if p_inc:
            htype = p_inc.incident_type
            if htype == "earthquake":
                directives.append(TacticalDirective(
                    id=f"dir_{directive_counter}", priority="CRITICAL", category="RESCUE_ASSISTANCE",
                    title=f"Deploy Search & Rescue to {hazard_room_name}",
                    description="Clear fallen masonry debris and extract occupants from damaged block.",
                    target_block_id=hazard_block_id, is_completed=False
                ))
                directive_counter += 1
            elif htype in ["chemical", "chem_fire", "gas"]:
                directives.append(TacticalDirective(
                    id=f"dir_{directive_counter}", priority="CRITICAL", category="HAZMAT_CONTAINMENT",
                    title=f"Deploy HAZMAT Team to {hazard_room_name}",
                    description="Isolate toxic valves and purge ventilation via high-speed HVAC exhaust fans.",
                    target_block_id=hazard_block_id, is_completed=False
                ))
                directive_counter += 1
            elif htype == "cyclone":
                directives.append(TacticalDirective(
                    id=f"dir_{directive_counter}", priority="CRITICAL", category="CROWD_EVACUATION",
                    title=f"Steer Occupants Away From Windows in {hazard_room_name}",
                    description="Guide occupants to reinforced central interior corridors.",
                    target_block_id=hazard_block_id, is_completed=False
                ))
                directive_counter += 1
            elif htype == "flood":
                directives.append(TacticalDirective(
                    id=f"dir_{directive_counter}", priority="CRITICAL", category="CROWD_EVACUATION",
                    title=f"Vertical Staircase Evacuation in {hazard_room_name}",
                    description="Guide occupants to upper-floor staircase exits away from flooded ground floor.",
                    target_block_id=hazard_block_id, is_completed=False
                ))
                directive_counter += 1
            else: # fire
                directives.append(TacticalDirective(
                    id=f"dir_{directive_counter}", priority="CRITICAL", category="FIRE_SUPPRESSION",
                    title=f"Deploy Fire Response Team to {hazard_room_name}",
                    description=f"Immediate suppression required. Temperature reached {int(max_temp)}°C.",
                    target_block_id=hazard_block_id, is_completed=False
                ))
                directive_counter += 1

        if trapped_count > 0:
            directives.append(TacticalDirective(
                id=f"dir_{directive_counter}", priority="CRITICAL", category="RESCUE_ASSISTANCE",
                title=f"Extract Trapped Group ({trapped_count} Occupants)",
                description="Dispatch rescue personnel to assist isolated evacuees in danger zones.",
                target_block_id=hazard_block_id, is_completed=False
            ))
            directive_counter += 1

        if bottlenecks_count > 0:
            first_bn = c_state.bottlenecks[0]
            directives.append(TacticalDirective(
                id=f"dir_{directive_counter}", priority="HIGH", category="BOTTLENECK_MANAGEMENT",
                title=f"Manage Queue Congestion at {first_bn.location_name}",
                description=f"Station security to manage queue of {first_bn.occupants_waiting} evacuees.",
                is_completed=False
            ))
            directive_counter += 1

        # Public Broadcast Announcement (Strictly Derived from Primary Incident)
        if self._custom_broadcast and self._custom_broadcast.is_active:
            broadcast = self._custom_broadcast
        else:
            if p_inc:
                htype = p_inc.incident_type
                b_type = "CRITICAL_EVACUATION"
                is_active = True

                if htype == "earthquake":
                    b_msg = (
                        f"EARTHQUAKE ALERT: Strong ground movement detected near {hazard_room_name}. "
                        f"Avoid damaged stairwells. EVACUATE IMMEDIATELY via Courtyard to {recommended_exit}."
                    )
                elif htype in ["chemical", "chem_fire"]:
                    b_msg = (
                        f"CHEMICAL LEAK ALERT: Hazardous chemical spill in {hazard_room_name}. "
                        f"Do NOT enter affected corridors. EVACUATE IMMEDIATELY via {recommended_exit}."
                    )
                elif htype == "gas":
                    b_msg = (
                        f"GAS LEAK ALERT: Toxic gas cloud in {hazard_room_name}. "
                        f"Exhaust fans activated. EVACUATE IMMEDIATELY via {recommended_exit}."
                    )
                elif htype == "cyclone":
                    b_msg = (
                        f"CYCLONE ALERT: High wind hazard near perimeter walls of {hazard_room_name}. "
                        f"Move to central corridors. EVACUATE via {recommended_exit}."
                    )
                elif htype == "flood":
                    b_msg = (
                        f"FLOOD ALERT: Ground level water inundation near {hazard_room_name}. "
                        f"Use elevated staircases to EVACUATE via {recommended_exit}."
                    )
                else: # fire
                    b_msg = (
                        f"FIRE ALERT: Thermal flames detected in {hazard_room_name}. "
                        f"Do NOT use blocked stairwells. EVACUATE IMMEDIATELY via {recommended_exit}."
                    )
            else:
                b_msg = "CAMPUS ANNOUNCEMENT: All systems operating normally. Have a safe day."
                b_type = "GENERAL_ANNOUNCEMENT"
                is_active = False

            broadcast = EmergencyAlert(
                id="alert_auto",
                timestamp=now_str,
                alert_type=b_type,
                threat_level=threat_level,
                title=f"EMERGENCY ALERT — THREAT LEVEL: {threat_level}",
                message=b_msg,
                recommended_exit_name=recommended_exit,
                is_active=is_active
            )

        return AISituationAnalysis(
            timestamp=now_str,
            threat_level=threat_level,
            threat_score_pct=round(threat_score, 1),
            situation_summary=summary_text,
            primary_hazard_location=hazard_room_name,
            active_fires_count=active_fires,
            trapped_occupants_count=trapped_count,
            vulnerable_at_risk_count=vulnerable_count,
            recommended_global_exit=recommended_exit,
            directives=directives,
            public_broadcast=broadcast
        )

    def trigger_broadcast(self, custom_msg: Optional[str] = None) -> EmergencyAlert:
        analysis = self.analyze_situation()
        now_str = datetime.now().strftime("%H:%M:%S")

        alert = EmergencyAlert(
            id=f"alert_{int(datetime.now().timestamp())}",
            timestamp=now_str,
            alert_type="CRITICAL_EVACUATION" if analysis.threat_level in ["HIGH", "CRITICAL"] else "HAZARD_WARNING",
            threat_level=analysis.threat_level,
            title=f"COMMAND BROADCAST — {analysis.threat_level} PRIORITY",
            message=custom_msg or analysis.public_broadcast.message,
            recommended_exit_name=analysis.recommended_global_exit,
            is_active=True
        )
        self._custom_broadcast = alert
        return alert

ai_service = AIService()
