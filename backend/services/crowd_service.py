import math
import random
from typing import Dict, List, Set, Optional
from models.map_model import CampusMap, Room, Exit, GraphNode
from models.simulation_model import SimulationState
from models.crowd_model import Agent, RoomDensity, BottleneckAlert, CrowdSummary, CrowdState
from services.map_service import map_service

class CrowdService:
    def __init__(self):
        self._state: CrowdState = CrowdState()
        self._initialize_crowd()

    def _initialize_crowd(self):
        cmap: CampusMap = map_service.get_default_campus_map()
        agents: List[Agent] = []
        room_densities: Dict[str, RoomDensity] = {}

        agent_counter = 1
        random.seed(42)  # Deterministic seed for reproducible initial placement

        for room in cmap.rooms:
            # Area estimation (width * height in relative pixels, 1 sqm ≈ 100 sqpx)
            area_sqm = round((room.width * room.height) / 100.0, 1)
            occupants = room.current_occupancy

            density = round(occupants / max(area_sqm, 1.0), 2)
            room_densities[room.id] = RoomDensity(
                room_id=room.id,
                room_name=room.name,
                occupant_count=occupants,
                area_sqm=area_sqm,
                density_people_sqm=density,
                is_congested=(density > 1.5)
            )

            # Generate individual agents inside room rect bounds
            for i in range(occupants):
                # Padding inside room
                px = random.uniform(room.x + 10, room.x + room.width - 10)
                py = random.uniform(room.y + 10, room.y + room.height - 10)

                # Vulnerability demographics (~12% mobility impaired, ~3% elderly)
                v_roll = random.random()
                vulnerability = "standard"
                speed = random.uniform(1.2, 1.6)

                if v_roll < 0.12:
                    vulnerability = "mobility_impaired"
                    speed = random.uniform(0.7, 1.0)
                elif v_roll < 0.15:
                    vulnerability = "elderly"
                    speed = random.uniform(0.8, 1.1)

                agents.append(
                    Agent(
                        id=f"agent_{agent_counter}",
                        name=f"Occupant #{agent_counter}",
                        room_id=room.id,
                        block_id=room.block_id,
                        x=round(px, 1),
                        y=round(py, 1),
                        speed_mps=round(speed, 2),
                        state="calm",
                        panic_level=0.0,
                        vulnerability=vulnerability,
                        is_safe=False,
                        is_trapped=False
                    )
                )
                agent_counter += 1

        self._state = CrowdState(
            agents=agents,
            room_densities=room_densities,
            bottlenecks=[],
            summary=self._calculate_summary(agents, room_densities, [])
        )

    def get_state(self) -> CrowdState:
        return self._state

    def step_crowd(self, delta_sec: int = 5, sim_state: Optional[SimulationState] = None) -> CrowdState:
        cmap: CampusMap = map_service.get_default_campus_map()
        blocked_nodes: Set[str] = set(sim_state.blocked_node_ids) if sim_state else set()
        active_fires: int = sim_state.risk_summary.active_fires_count if sim_state else 0

        # Exit coordinates lookup
        available_exits = [e for e in cmap.exits if not e.is_blocked]
        if not available_exits:
            available_exits = cmap.exits  # Fallback to all exits if all marked blocked

        # Door nodes fast lookup
        door_nodes: Dict[str, Point] = {}
        for room in cmap.rooms:
            for door in room.doors:
                door_nodes[door.id] = (door.x, door.y)

        # Step each agent
        for agent in self._state.agents:
            if agent.is_safe:
                continue

            # Check room hazard state from sim_state
            r_hazard = sim_state.room_states.get(agent.room_id) if sim_state else None
            is_room_danger = r_hazard and (r_hazard.is_on_fire or r_hazard.hazard_status == "danger")
            is_room_warning = r_hazard and r_hazard.hazard_status == "warning"

            # State transition to evacuating / panicked
            if active_fires > 0 or is_room_danger or is_room_warning:
                if agent.state == "calm":
                    agent.state = "evacuating"

                if is_room_danger:
                    agent.state = "panicked"
                    agent.panic_level = min(100.0, agent.panic_level + 25.0 * (delta_sec / 5.0))
                elif is_room_warning:
                    agent.panic_level = min(80.0, agent.panic_level + 10.0 * (delta_sec / 5.0))
            else:
                if agent.panic_level > 0:
                    agent.panic_level = max(0.0, agent.panic_level - 2.0 * (delta_sec / 5.0))

            # Pathfinding & Movement (If evacuating or panicked)
            if agent.state in ["evacuating", "panicked"]:
                # Select nearest unblocked exit
                best_exit = min(
                    available_exits,
                    key=lambda ex: math.hypot(ex.x - agent.x, ex.y - agent.y)
                )

                target_x, target_y = best_exit.x, best_exit.y

                # Move towards exit target
                dist_to_exit = math.hypot(target_x - agent.x, target_y - agent.y)

                if dist_to_exit < 25.0:
                    # Reached exit gate -> Safe outside!
                    agent.is_safe = True
                    agent.state = "safe_outside"
                    agent.panic_level = 0.0
                else:
                    # Calculate movement step vector
                    dx = target_x - agent.x
                    dy = target_y - agent.y
                    norm = max(dist_to_exit, 1.0)

                    # Speed in pixels/sec (scale factor: 1 m/s ≈ 20 pixels/sec)
                    step_distance = (agent.speed_mps * 20.0) * (delta_sec / 5.0)

                    # Trapped check if surrounding nodes blocked
                    room_node_ids = [n.id for n in cmap.nodes if n.room_id == agent.room_id]
                    if room_node_ids and all(nid in blocked_nodes for nid in room_node_ids) and is_room_danger:
                        agent.is_trapped = True
                        agent.state = "trapped"
                    else:
                        agent.x = round(agent.x + (dx / norm) * step_distance, 1)
                        agent.y = round(agent.y + (dy / norm) * step_distance, 1)

        # Update Room Densities & Detect Door Bottlenecks
        room_counts: Dict[str, int] = {r.id: 0 for r in cmap.rooms}
        for agent in self._state.agents:
            if not agent.is_safe and agent.room_id in room_counts:
                room_counts[agent.room_id] += 1

        new_densities: Dict[str, RoomDensity] = {}
        for room in cmap.rooms:
            count = room_counts.get(room.id, 0)
            area_sqm = round((room.width * room.height) / 100.0, 1)
            density = round(count / max(area_sqm, 1.0), 2)
            new_densities[room.id] = RoomDensity(
                room_id=room.id,
                room_name=room.name,
                occupant_count=count,
                area_sqm=area_sqm,
                density_people_sqm=density,
                is_congested=(density > 1.2)
            )

        # Detect Bottlenecks (Clusters of active agents waiting near exit doors)
        bottlenecks: List[BottleneckAlert] = []
        for idx, exit_obj in enumerate(cmap.exits):
            waiting = sum(
                1 for a in self._state.agents
                if not a.is_safe and math.hypot(a.x - exit_obj.x, a.y - exit_obj.y) < 60.0
            )
            if waiting >= 8:
                bottlenecks.append(
                    BottleneckAlert(
                        id=f"bn_{idx+1}",
                        location_name=exit_obj.name,
                        location_type="exit",
                        x=exit_obj.x,
                        y=exit_obj.y,
                        occupants_waiting=waiting,
                        severity="critical" if waiting > 25 else "warning"
                    )
                )

        self._state.room_densities = new_densities
        self._state.bottlenecks = bottlenecks
        self._state.summary = self._calculate_summary(self._state.agents, new_densities, bottlenecks)
        return self._state

    def reset_crowd(self) -> CrowdState:
        self._initialize_crowd()
        return self._state

    def _calculate_summary(
        self, agents: List[Agent], densities: Dict[str, RoomDensity], bottlenecks: List[BottleneckAlert]
    ) -> CrowdSummary:
        total = len(agents)
        calm = sum(1 for a in agents if a.state == "calm")
        evacuating = sum(1 for a in agents if a.state == "evacuating")
        panicked = sum(1 for a in agents if a.state == "panicked")
        trapped = sum(1 for a in agents if a.is_trapped or a.state == "trapped")
        safe_outside = sum(1 for a in agents if a.is_safe)
        vulnerable = sum(1 for a in agents if a.vulnerability != "standard")

        avg_panic = round(sum(a.panic_level for a in agents) / max(total, 1), 1)
        completion = round((safe_outside / max(total, 1)) * 100.0, 1)

        return CrowdSummary(
            total_occupants=total,
            calm_count=calm,
            evacuating_count=evacuating,
            panicked_count=panicked,
            trapped_count=trapped,
            safe_outside_count=safe_outside,
            vulnerable_count=vulnerable,
            average_panic_pct=avg_panic,
            active_bottlenecks_count=len(bottlenecks),
            evacuation_completion_pct=completion
        )

crowd_service = CrowdService()
