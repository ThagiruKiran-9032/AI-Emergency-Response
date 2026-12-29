import math
import networkx as nx
from typing import Dict, List, Set, Tuple, Optional
from models.map_model import CampusMap, Room, Exit, GraphNode, GraphEdge
from models.simulation_model import SimulationState
from models.crowd_model import CrowdState
from models.routing_model import (
    EvacuationPath, RouteNodePoint, SafestExitRank, RoutingResponse
)
from services.map_service import map_service
from services.simulation_service import simulation_service
from services.crowd_service import crowd_service

class RoutingService:
    def __init__(self):
        pass

    def calculate_all_routes(self) -> RoutingResponse:
        cmap: CampusMap = map_service.get_default_campus_map()
        sim_state: SimulationState = simulation_service.get_state()
        c_state: CrowdState = crowd_service.get_state()

        # Build NetworkX weighted graph
        G = nx.Graph()
        node_lookup: Dict[str, GraphNode] = {n.id: n for n in cmap.nodes}
        blocked_nodes: Set[str] = set(sim_state.blocked_node_ids)

        for node in cmap.nodes:
            G.add_node(node.id, data=node)

        # Inject dynamic edge weights based on distance, hazard risk, structural damage & crowd congestion
        for edge in cmap.edges:
            src_node = node_lookup.get(edge.from_node)
            dst_node = node_lookup.get(edge.to_node)

            if not src_node or not dst_node:
                continue

            base_dist = edge.distance
            is_blocked = edge.is_blocked or (edge.from_node in blocked_nodes) or (edge.to_node in blocked_nodes)

            if is_blocked:
                weight = 999999.0
            else:
                hazard_mult = 1.0
                if src_node.room_id and src_node.room_id in sim_state.room_states:
                    r_h = sim_state.room_states[src_node.room_id]
                    hazard_mult += (r_h.temperature_c / 50.0) + (r_h.smoke_density_pct / 20.0) + (r_h.risk_index * 2.0)

                if dst_node.room_id and dst_node.room_id in sim_state.room_states:
                    r_h = sim_state.room_states[dst_node.room_id]
                    hazard_mult += (r_h.temperature_c / 50.0) + (r_h.smoke_density_pct / 20.0) + (r_h.risk_index * 2.0)

                c_mult = 1.0
                if src_node.room_id and src_node.room_id in c_state.room_densities:
                    c_d = c_state.room_densities[src_node.room_id]
                    if c_d.is_congested:
                        c_mult += c_d.density_people_sqm

                weight = base_dist * hazard_mult * c_mult

            G.add_edge(edge.from_node, edge.to_node, weight=weight, distance=base_dist, is_blocked=is_blocked)

        # Rank Safest Exits
        safest_exits = self._rank_exits(cmap, sim_state, c_state)
        best_exit = next((ex for ex in safest_exits if not ex.is_blocked), safest_exits[0])
        sec_exit = next((ex for ex in safest_exits if ex.exit_id != best_exit.exit_id and not ex.is_blocked), None)
        third_exit = next((ex for ex in safest_exits if ex.exit_id not in [best_exit.exit_id, getattr(sec_exit, 'exit_id', None)]), None)

        primary_paths: List[EvacuationPath] = []
        alternate_paths: List[EvacuationPath] = []
        fallback_paths: List[EvacuationPath] = []

        for room in cmap.rooms:
            start_node_id = next((n.id for n in cmap.nodes if n.room_id == room.id), None)
            if not start_node_id:
                continue

            # Primary Route
            prim_path = self._compute_path_for_room(
                G, room, start_node_id, best_exit.exit_id, cmap, sim_state, route_type="primary"
            )
            primary_paths.append(prim_path)

            # Alternate Route
            if sec_exit:
                alt_path = self._compute_path_for_room(
                    G, room, start_node_id, sec_exit.exit_id, cmap, sim_state, route_type="alternate"
                )
                alternate_paths.append(alt_path)

            # Fallback Route
            fallback_target = third_exit.exit_id if third_exit else (sec_exit.exit_id if sec_exit else best_exit.exit_id)
            fb_path = self._compute_path_for_room(
                G, room, start_node_id, fallback_target, cmap, sim_state, route_type="fallback"
            )
            fallback_paths.append(fb_path)

        return RoutingResponse(
            primary_paths=primary_paths,
            alternate_paths=alternate_paths,
            fallback_paths=fallback_paths,
            safest_exits=safest_exits,
            recommended_global_exit=best_exit.exit_name
        )

    def calculate_room_route(self, room_id: str) -> Dict[str, Optional[EvacuationPath]]:
        all_routes = self.calculate_all_routes()
        prim = next((p for p in all_routes.primary_paths if p.room_id == room_id), None)
        alt = next((p for p in all_routes.alternate_paths if p.room_id == room_id), None)
        fb = next((p for p in all_routes.fallback_paths if p.room_id == room_id), None)
        return {"primary": prim, "alternate": alt, "fallback": fb}

    def _compute_path_for_room(
        self,
        G: nx.Graph,
        room: Room,
        start_node_id: str,
        target_exit_id: str,
        cmap: CampusMap,
        sim_state: SimulationState,
        route_type: str = "primary"
    ) -> EvacuationPath:
        target_exit_obj = next((e for e in cmap.exits if e.id == target_exit_id), None)
        exit_name = target_exit_obj.name if target_exit_obj else target_exit_id
        target_node_id = f"node_{target_exit_id}"

        node_lookup = {n.id: n for n in cmap.nodes}

        try:
            path_node_ids = nx.dijkstra_path(G, source=start_node_id, target=target_node_id, weight="weight")
            path_weight = nx.dijkstra_path_length(G, source=start_node_id, target=target_node_id, weight="weight")

            is_blocked = path_weight >= 99999.0
            total_dist = 0.0
            route_points: List[RouteNodePoint] = []

            for i in range(len(path_node_ids)):
                nid = path_node_ids[i]
                node_obj = node_lookup[nid]
                r_h = sim_state.room_states.get(node_obj.room_id) if node_obj.room_id else None
                h_level = (r_h.temperature_c / 500.0) if r_h else 0.0

                route_points.append(
                    RouteNodePoint(
                        node_id=nid,
                        label=node_obj.label,
                        x=node_obj.x,
                        y=node_obj.y,
                        is_blocked=(nid in sim_state.blocked_node_ids),
                        hazard_level=min(1.0, round(h_level, 2))
                    )
                )

                if i > 0:
                    prev_nid = path_node_ids[i - 1]
                    edge_data = G.get_edge_data(prev_nid, nid)
                    if edge_data:
                        total_dist += edge_data.get("distance", 10.0)

            est_time_sec = round((total_dist / 20.0) / 1.3, 1)

            return EvacuationPath(
                room_id=room.id,
                room_name=room.name,
                block_id=room.block_id,
                target_exit_id=target_exit_id,
                target_exit_name=exit_name,
                route_type=route_type,
                is_blocked=is_blocked,
                total_distance_m=round(total_dist / 20.0, 1),
                total_risk_score=round(min(100.0, path_weight / 50.0), 1),
                est_evacuation_time_sec=max(5.0, est_time_sec),
                path_nodes=route_points
            )

        except (nx.NetworkXNoPath, nx.NodeNotFound):
            return EvacuationPath(
                room_id=room.id,
                room_name=room.name,
                block_id=room.block_id,
                target_exit_id=target_exit_id,
                target_exit_name=exit_name,
                route_type=route_type,
                is_blocked=True,
                total_distance_m=999.0,
                total_risk_score=100.0,
                est_evacuation_time_sec=999.0,
                path_nodes=[]
            )

    def _rank_exits(
        self, cmap: CampusMap, sim_state: SimulationState, c_state: CrowdState
    ) -> List[SafestExitRank]:
        ranked: List[SafestExitRank] = []

        fire_coords = []
        for room_id, rstate in sim_state.room_states.items():
            if rstate.is_on_fire or rstate.hazard_status == "danger":
                rm = next((r for r in cmap.rooms if r.id == room_id), None)
                if rm:
                    fire_coords.append((rm.x + rm.width / 2.0, rm.y + rm.height / 2.0))

        for exit_obj in cmap.exits:
            is_blocked = exit_obj.is_blocked or (f"node_{exit_obj.id}" in sim_state.blocked_node_ids) or (exit_obj.id in sim_state.blocked_exit_ids)

            if fire_coords:
                min_fire_dist_px = min(math.hypot(exit_obj.x - fx, exit_obj.y - fy) for fx, fy in fire_coords)
                fire_dist_m = round(min_fire_dist_px / 20.0, 1)
            else:
                fire_dist_m = 999.0

            bn = next((b for b in c_state.bottlenecks if b.location_name == exit_obj.name), None)
            queue_count = bn.occupants_waiting if bn else 0

            if is_blocked:
                safety_score = 0.0
            else:
                dist_factor = min(1.0, fire_dist_m / 100.0) if fire_coords else 1.0
                queue_factor = max(0.2, 1.0 - (queue_count / 30.0))
                safety_score = round(100.0 * dist_factor * queue_factor, 1)

            ranked.append(
                SafestExitRank(
                    exit_id=exit_obj.id,
                    exit_name=exit_obj.name,
                    exit_code=exit_obj.code,
                    block_id=exit_obj.block_id,
                    is_blocked=is_blocked,
                    capacity_per_min=exit_obj.capacity_per_min,
                    safety_score_pct=max(0.0, safety_score),
                    distance_from_fire_m=fire_dist_m,
                    active_queue_count=queue_count
                )
            )

        ranked.sort(key=lambda ex: ex.safety_score_pct, reverse=True)
        return ranked

routing_service = RoutingService()
