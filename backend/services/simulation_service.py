import math
from datetime import datetime
from typing import Dict, List, Set, Optional
from models.map_model import CampusMap
from models.simulation_model import (
    SimulationState, RoomHazardState, HazardEvent, RiskZoneSummary, HazardTriggerRequest, Incident
)
from services.map_service import map_service
from services.crowd_service import crowd_service

class SimulationService:
    def __init__(self):
        self._state: SimulationState = SimulationState()
        self._initialize_state()

    def _initialize_state(self):
        cmap: CampusMap = map_service.get_default_campus_map()
        room_states: Dict[str, RoomHazardState] = {}

        for room in cmap.rooms:
            room_states[room.id] = RoomHazardState(
                room_id=room.id,
                room_name=room.name,
                block_id=room.block_id,
                hazard_status="safe",
                hazard_type=None,
                temperature_c=22.0,
                smoke_density_pct=0.0,
                risk_index=0.0,
                is_on_fire=False,
                is_blocked=False
            )

        self._state = SimulationState(
            simulation_time_sec=0,
            is_running=False,
            active_scenario_id=None,
            primary_incident=None,
            secondary_incidents=[],
            active_hazards=[],
            room_states=room_states,
            blocked_node_ids=[],
            blocked_edge_ids=[],
            blocked_exit_ids=[],
            events=[
                HazardEvent(
                    id="evt_0",
                    timestamp=datetime.now().strftime("%H:%M:%S"),
                    simulation_time_sec=0,
                    event_type="SYSTEM",
                    message="Simulation Engine Initialized — Campus Operating Normally",
                    severity="info"
                )
            ],
            risk_summary=RiskZoneSummary(
                safe_rooms_count=len(cmap.rooms),
                warning_rooms_count=0,
                danger_rooms_count=0,
                total_blocked_nodes=0,
                total_blocked_exits=0,
                active_fires_count=0,
                highest_temperature_c=22.0
            )
        )

    def get_state(self) -> SimulationState:
        cmap = map_service.get_default_campus_map()
        for r in cmap.rooms:
            if r.id not in self._state.room_states:
                self._state.room_states[r.id] = RoomHazardState(
                    room_id=r.id,
                    room_name=r.name,
                    block_id=r.block_id,
                    hazard_status="safe",
                    hazard_type=None,
                    temperature_c=22.0,
                    smoke_density_pct=0.0,
                    risk_index=0.0,
                    is_on_fire=False,
                    is_blocked=False
                )
        return self._state

    def trigger_hazard(self, req: HazardTriggerRequest) -> SimulationState:
        cmap = map_service.get_default_campus_map()
        target_room = None

        # 1. Exact room_id match
        target_room = next((r for r in cmap.rooms if r.id == req.room_id), None)

        # 2. Match by room code or case-insensitive ID
        if not target_room:
            target_room = next((r for r in cmap.rooms if r.code.lower() == req.room_id.lower() or r.id.lower() == req.room_id.lower()), None)

        # 3. Match by semantic keywords in room name or type
        if not target_room:
            req_id_lower = req.room_id.lower()
            if "c101" in req_id_lower or "auditorium" in req_id_lower:
                target_room = next((r for r in cmap.rooms if "auditorium" in r.name.lower() or "lecture" in r.name.lower() or "c101" in r.id.lower() or r.id == "R003"), None)
            elif "a102" in req_id_lower or "chem" in req_id_lower:
                target_room = next((r for r in cmap.rooms if "chem" in r.name.lower() or "a102" in r.id.lower() or r.id == "R002"), None)
            elif "b102" in req_id_lower or "gas" in req_id_lower or "server" in req_id_lower:
                target_room = next((r for r in cmap.rooms if "server" in r.name.lower() or "office" in r.name.lower() or "b102" in r.id.lower() or r.id == "R005"), None)
            elif "a101" in req_id_lower or "physics" in req_id_lower:
                target_room = next((r for r in cmap.rooms if "physics" in r.name.lower() or "a101" in r.id.lower() or r.id == "R001"), None)

        # 4. Fallback if still unmatched
        if not target_room and len(cmap.rooms) > 0:
            target_room = cmap.rooms[0]

        if not target_room:
            raise ValueError(f"Room ID {req.room_id} not found.")

        # CRITICAL SINGLE SOURCE OF TRUTH FIX: Reset ALL previous simulation state!
        self._initialize_state()

        # Build Authoritative Primary Incident Object
        htype = req.hazard_type.lower()
        if htype == "earthquake":
            inc_title = "MAGNITUDE 6.8 EARTHQUAKE"
            inc_sev = "CRITICAL"
            msg = f"EARTHQUAKE ALERT: Magnitude 6.8 seismic movement affecting {target_room.name} ({target_room.code})!"
        elif htype in ["chemical", "chem_fire"]:
            inc_title = "HAZARDOUS CHEMICAL SPILL"
            inc_sev = "CRITICAL"
            msg = f"CHEMICAL ALERT: Hazardous chemical spill in {target_room.name} ({target_room.code})!"
        elif htype == "gas":
            inc_title = "TOXIC GAS LEAK"
            inc_sev = "HIGH"
            msg = f"GAS LEAK ALERT: Toxic gas diffusion cloud in {target_room.name} ({target_room.code})!"
        elif htype == "cyclone":
            inc_title = "CATEGORY 3 CYCLONE (140 KM/H)"
            inc_sev = "HIGH"
            msg = f"CYCLONE ALERT: High wind hazard near perimeter walls of {target_room.name}!"
        elif htype == "flood":
            inc_title = "FLASH FLOOD INUNDATION"
            inc_sev = "HIGH"
            msg = f"FLOOD ALERT: Ground level water inundation in {target_room.name}!"
        else:
            inc_title = "FIRE ACCIDENT"
            inc_sev = "CRITICAL"
            msg = f"FIRE ALERT: Thermal heat & flames ignited in {target_room.name} ({target_room.code})!"

        primary_inc = Incident(
            id=f"inc_primary_{target_room.id}",
            incident_type=htype,
            title=inc_title,
            room_id=target_room.id,
            room_name=target_room.name,
            block_id=target_room.block_id,
            intensity=req.intensity or 0.8,
            severity=inc_sev,
            start_time_sec=0,
            status="ACTIVE"
        )

        self._state.primary_incident = primary_inc
        self._state.secondary_incidents = []
        self._state.active_hazards = [htype]
        self._state.active_scenario_id = req.scenario_id or f"{htype}_{target_room.id}"

        # Configure target room hazard state matching primary incident
        rstate = self._state.room_states[target_room.id]
        rstate.hazard_type = htype
        rstate.hazard_status = "danger"
        rstate.risk_index = 0.95

        if htype == "fire":
            rstate.is_on_fire = True
            rstate.temperature_c = 250.0
            rstate.smoke_density_pct = 65.0
        elif htype in ["chemical", "chem_fire"]:
            rstate.is_on_fire = True
            rstate.temperature_c = 180.0
            rstate.smoke_density_pct = 85.0
        elif htype == "gas":
            rstate.temperature_c = 28.0
            rstate.smoke_density_pct = 95.0
        elif htype == "earthquake":
            rstate.temperature_c = 24.0
            rstate.smoke_density_pct = 30.0
            rstate.is_blocked = True
        elif htype == "cyclone":
            rstate.temperature_c = 23.0
            rstate.smoke_density_pct = 15.0
        elif htype == "flood":
            rstate.temperature_c = 21.0
            rstate.smoke_density_pct = 0.0
            rstate.is_blocked = True

        evt_id = f"evt_{len(self._state.events) + 1}"
        new_event = HazardEvent(
            id=evt_id,
            timestamp=datetime.now().strftime("%H:%M:%S"),
            simulation_time_sec=0,
            event_type="DETECTION",
            room_id=target_room.id,
            room_name=target_room.name,
            block_id=target_room.block_id,
            message=msg,
            severity="critical"
        )
        self._state.events.append(new_event)
        self._recalculate_risk_summary()
        return self._state

    def step_simulation(self, delta_sec: int = 5) -> SimulationState:
        self._state.simulation_time_sec += delta_sec
        cmap = map_service.get_default_campus_map()
        sim_t = self._state.simulation_time_sec
        p_inc = self._state.primary_incident

        if p_inc:
            htype = p_inc.incident_type

            # CASCADE ENGINE: Time-Progressive Secondary Incidents
            if htype == "earthquake":
                # T >= 10s: Structural Damage
                if sim_t >= 10 and not any(sec.id == "sec_struct" for sec in self._state.secondary_incidents):
                    sec = Incident(
                        id="sec_struct",
                        incident_type="structural_damage",
                        title="STRUCTURAL DEBRIS DAMAGE",
                        room_id=p_inc.room_id,
                        room_name=p_inc.room_name,
                        block_id=p_inc.block_id,
                        intensity=0.7,
                        severity="HIGH",
                        start_time_sec=sim_t,
                        status="ACTIVE"
                    )
                    self._state.secondary_incidents.append(sec)
                    self._state.events.append(HazardEvent(
                        id=f"evt_{len(self._state.events)+1}",
                        timestamp=datetime.now().strftime("%H:%M:%S"),
                        simulation_time_sec=sim_t,
                        event_type="CASCADE",
                        message="CASCADE EVENT: Structural damage & wall cracks reported in corridor!",
                        severity="warning"
                    ))

                # T >= 25s: Exit Jammed by Rubble
                if sim_t >= 25 and not any(sec.id == "sec_exit_jam" for sec in self._state.secondary_incidents):
                    if len(cmap.exits) > 0:
                        ex_jammed = cmap.exits[0]
                        if ex_jammed.id not in self._state.blocked_exit_ids:
                            self._state.blocked_exit_ids.append(ex_jammed.id)

                    sec = Incident(
                        id="sec_exit_jam",
                        incident_type="exit_blocked",
                        title="EXIT JAMMED BY RUBBLE",
                        room_id=p_inc.room_id,
                        room_name=p_inc.room_name,
                        block_id=p_inc.block_id,
                        intensity=0.9,
                        severity="CRITICAL",
                        start_time_sec=sim_t,
                        status="ACTIVE"
                    )
                    self._state.secondary_incidents.append(sec)
                    self._state.events.append(HazardEvent(
                        id=f"evt_{len(self._state.events)+1}",
                        timestamp=datetime.now().strftime("%H:%M:%S"),
                        simulation_time_sec=sim_t,
                        event_type="CASCADE",
                        message="CASCADE EVENT: Exit E001 blocked by fallen masonry rubble!",
                        severity="danger"
                    ))

                # T >= 45s: Secondary Electrical Fire
                if sim_t >= 45 and not any(sec.id == "sec_elec_fire" for sec in self._state.secondary_incidents):
                    server_rm = next((r for r in cmap.rooms if "server" in r.name.lower() or r.id == "R005"), None)
                    if server_rm:
                        rstate = self._state.room_states.get(server_rm.id)
                        if rstate:
                            rstate.is_on_fire = True
                            rstate.hazard_type = "fire"
                            rstate.hazard_status = "danger"
                            rstate.temperature_c = 150.0

                    sec = Incident(
                        id="sec_elec_fire",
                        incident_type="fire",
                        title="SECONDARY ELECTRICAL FIRE",
                        room_id=server_rm.id if server_rm else p_inc.room_id,
                        room_name=server_rm.name if server_rm else p_inc.room_name,
                        block_id=p_inc.block_id,
                        intensity=0.8,
                        severity="CRITICAL",
                        start_time_sec=sim_t,
                        status="ACTIVE"
                    )
                    self._state.secondary_incidents.append(sec)
                    if "fire" not in self._state.active_hazards:
                        self._state.active_hazards.append("fire")
                    self._state.events.append(HazardEvent(
                        id=f"evt_{len(self._state.events)+1}",
                        timestamp=datetime.now().strftime("%H:%M:%S"),
                        simulation_time_sec=sim_t,
                        event_type="CASCADE",
                        message=f"CASCADE EVENT: Electrical short circuit triggered secondary fire in {server_rm.name if server_rm else 'Server Room'}!",
                        severity="critical"
                    ))

            elif htype == "fire":
                # T >= 15s: Heavy Smoke Spread
                if sim_t >= 15 and not any(sec.id == "sec_smoke" for sec in self._state.secondary_incidents):
                    sec = Incident(
                        id="sec_smoke",
                        incident_type="smoke_spread",
                        title="HEAVY SMOKE DISPERSION",
                        room_id=p_inc.room_id,
                        room_name=p_inc.room_name,
                        block_id=p_inc.block_id,
                        intensity=0.8,
                        severity="HIGH",
                        start_time_sec=sim_t,
                        status="ACTIVE"
                    )
                    self._state.secondary_incidents.append(sec)

            elif htype == "cyclone":
                # T >= 15s: Glass Shatter Hazard
                if sim_t >= 15 and not any(sec.id == "sec_glass" for sec in self._state.secondary_incidents):
                    sec = Incident(
                        id="sec_glass",
                        incident_type="glass_shatter",
                        title="PERIMETER WINDOW GLASS SHATTER",
                        room_id=p_inc.room_id,
                        room_name=p_inc.room_name,
                        block_id=p_inc.block_id,
                        intensity=0.7,
                        severity="HIGH",
                        start_time_sec=sim_t,
                        status="ACTIVE"
                    )
                    self._state.secondary_incidents.append(sec)

            elif htype == "flood":
                # T >= 15s: Ground Inundation
                if sim_t >= 15 and not any(sec.id == "sec_flood_level" for sec in self._state.secondary_incidents):
                    sec = Incident(
                        id="sec_flood_level",
                        incident_type="ground_inundation",
                        title="GROUND LEVEL INUNDATION",
                        room_id=p_inc.room_id,
                        room_name=p_inc.room_name,
                        block_id=p_inc.block_id,
                        intensity=0.8,
                        severity="HIGH",
                        start_time_sec=sim_t,
                        status="ACTIVE"
                    )
                    self._state.secondary_incidents.append(sec)

            elif htype == "gas":
                # T >= 20s: Gas Plume Diffusion
                if sim_t >= 20 and not any(sec.id == "sec_gas_plume" for sec in self._state.secondary_incidents):
                    sec = Incident(
                        id="sec_gas_plume",
                        incident_type="gas_plume",
                        title="TOXIC GAS PLUME DIFFUSION",
                        room_id=p_inc.room_id,
                        room_name=p_inc.room_name,
                        block_id=p_inc.block_id,
                        intensity=0.85,
                        severity="HIGH",
                        start_time_sec=sim_t,
                        status="ACTIVE"
                    )
                    self._state.secondary_incidents.append(sec)

        # Realistic Heat / Hazard Propagation Update
        node_to_room: Dict[str, str] = {}
        for n in cmap.nodes:
            if n.room_id:
                node_to_room[n.id] = n.room_id

        direct_door_neighbors: Dict[str, Set[str]] = {}
        for edge in cmap.edges:
            r1 = node_to_room.get(edge.from_node)
            r2 = node_to_room.get(edge.to_node)
            if r1 and r2 and r1 != r2:
                direct_door_neighbors.setdefault(r1, set()).add(r2)
                direct_door_neighbors.setdefault(r2, set()).add(r1)

        temperature_deltas: Dict[str, float] = {rid: 0.0 for rid in self._state.room_states}
        smoke_deltas: Dict[str, float] = {rid: 0.0 for rid in self._state.room_states}

        for room_id, rstate in self._state.room_states.items():
            if rstate.is_on_fire:
                rstate.temperature_c = min(750.0, rstate.temperature_c + (12.0 * (delta_sec / 5.0)))
                rstate.smoke_density_pct = min(100.0, rstate.smoke_density_pct + (8.0 * (delta_sec / 5.0)))
                rstate.risk_index = min(1.0, rstate.risk_index + 0.05)

                if rstate.temperature_c > 350.0:
                    neighbors = direct_door_neighbors.get(room_id, set())
                    for neighbor_id in neighbors:
                        nstate = self._state.room_states.get(neighbor_id)
                        if nstate and not nstate.is_on_fire:
                            temperature_deltas[neighbor_id] += 6.0 * (delta_sec / 5.0)
                            smoke_deltas[neighbor_id] += 4.0 * (delta_sec / 5.0)

        for rid, temp_add in temperature_deltas.items():
            rstate = self._state.room_states[rid]
            if not rstate.is_on_fire and temp_add > 0:
                rstate.temperature_c = min(500.0, rstate.temperature_c + temp_add)
                rstate.smoke_density_pct = min(100.0, rstate.smoke_density_pct + smoke_deltas[rid])

                if rstate.temperature_c > 80.0 or rstate.smoke_density_pct > 40.0:
                    rstate.hazard_status = "danger"
                    rstate.risk_index = min(0.9, rstate.temperature_c / 400.0)
                elif rstate.temperature_c > 40.0 or rstate.smoke_density_pct > 15.0:
                    rstate.hazard_status = "warning"
                    rstate.risk_index = min(0.5, rstate.temperature_c / 200.0)

        blocked_nodes: Set[str] = set()
        for node in cmap.nodes:
            if node.room_id:
                rstate = self._state.room_states.get(node.room_id)
                if rstate and (rstate.temperature_c > 160.0 or rstate.smoke_density_pct > 80.0 or rstate.is_blocked):
                    blocked_nodes.add(node.id)

        self._state.blocked_node_ids = list(blocked_nodes)

        blocked_edges: List[str] = []
        for edge in cmap.edges:
            if edge.from_node in blocked_nodes or edge.to_node in blocked_nodes:
                blocked_edges.append(edge.id)
                edge.is_blocked = True
                edge.risk_weight = 999.0
            else:
                edge.is_blocked = False
                edge.risk_weight = 1.0

        self._state.blocked_edge_ids = blocked_edges

        self._recalculate_risk_summary()
        crowd_service.step_crowd(delta_sec=delta_sec, sim_state=self._state)
        return self._state

    def reset_simulation(self) -> SimulationState:
        self._initialize_state()
        crowd_service.reset_crowd()
        evt_id = f"evt_{len(self._state.events) + 1}"
        self._state.events.append(
            HazardEvent(
                id=evt_id,
                timestamp=datetime.now().strftime("%H:%M:%S"),
                simulation_time_sec=0,
                event_type="RESET",
                message="Environment Reset — Hazards cleared, campus operating normally.",
                severity="info"
            )
        )
        return self._state

    def _recalculate_risk_summary(self):
        safe_count = 0
        warning_count = 0
        danger_count = 0
        active_fires = 0
        max_temp = 22.0

        for rstate in self._state.room_states.values():
            if rstate.temperature_c > max_temp:
                max_temp = rstate.temperature_c

            if rstate.is_on_fire:
                active_fires += 1

            if rstate.hazard_status == "danger" or rstate.is_on_fire:
                danger_count += 1
            elif rstate.hazard_status == "warning":
                warning_count += 1
            else:
                safe_count += 1

        self._state.risk_summary = RiskZoneSummary(
            safe_rooms_count=safe_count,
            warning_rooms_count=warning_count,
            danger_rooms_count=danger_count,
            total_blocked_nodes=len(self._state.blocked_node_ids),
            total_blocked_exits=len(self._state.blocked_exit_ids),
            active_fires_count=active_fires,
            highest_temperature_c=round(max_temp, 1)
        )

simulation_service = SimulationService()
