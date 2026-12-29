import math
from typing import List, Optional
from models.map_model import CampusMap, Block, Room, Door, Exit, GraphNode, GraphEdge
from models.blueprint_model import StructuredBuildingModel
from models.facility_model import FacilityProfile, FacilityHazardAnalysisResponse

class MapService:
    def __init__(self):
        self._cached_map: Optional[CampusMap] = None

    def apply_facility_context(self, profile: FacilityProfile, analysis: Optional[FacilityHazardAnalysisResponse] = None) -> CampusMap:
        """Dynamically transform room names, codes, capacities, building titles, and block labels to match configured facility context."""
        cmap = self.get_default_campus_map()

        purpose = profile.facility_purpose.lower()

        if "hospital" in purpose or "clinic" in purpose or "medical" in purpose:
            b_code = "Hospital Facility"
            room_configs = [
                {"id": "R001", "name": "ICU Ward A", "code": "ICU-01", "capacity": 24, "type": "ward", "color": "#1e40af"},
                {"id": "R002", "name": "Pharmacy & Chem Storage", "code": "PHARM-01", "capacity": 15, "type": "lab", "color": "#0284c7"},
                {"id": "R003", "name": "Emergency Surgery Suite", "code": "SURG-01", "capacity": 32, "type": "surgery", "color": "#3b82f6"},
                {"id": "R004", "name": "Central Reception Lobby", "code": "LOBBY-01", "capacity": 80, "type": "corridor", "color": "#059669"},
                {"id": "R005", "name": "Oxygen & Medical Gas Plant", "code": "GAS-01", "capacity": 12, "type": "utility", "color": "#4338ca"},
                {"id": "R006", "name": "Inpatient Recovery Wing", "code": "WING-B", "capacity": 45, "type": "ward", "color": "#1d4ed8"},
            ]
        elif "office" in purpose or "corporate" in purpose or "it park" in purpose:
            b_code = "Office Building"
            room_configs = [
                {"id": "R001", "name": "Server Room & IT Data Center", "code": "SRV-01", "capacity": 12, "type": "server_room", "color": "#1e40af"},
                {"id": "R002", "name": "Executive Boardroom", "code": "CONF-01", "capacity": 28, "type": "office", "color": "#0284c7"},
                {"id": "R003", "name": "Finance & Accounting Suite", "code": "FIN-01", "capacity": 40, "type": "office", "color": "#3b82f6"},
                {"id": "R004", "name": "Open Workstation Floor", "code": "WORK-01", "capacity": 95, "type": "corridor", "color": "#059669"},
                {"id": "R005", "name": "HVAC & Utility Gas Plant", "code": "UTIL-01", "capacity": 10, "type": "utility", "color": "#4338ca"},
                {"id": "R006", "name": "Cafeteria & Employee Lounge", "code": "CAFE-01", "capacity": 60, "type": "lounge", "color": "#1d4ed8"},
            ]
        elif "mall" in purpose or "shopping" in purpose or "supermarket" in purpose or "retail" in purpose:
            b_code = "Commercial Mall"
            room_configs = [
                {"id": "R001", "name": "Food Court Kitchens", "code": "FOOD-01", "capacity": 50, "type": "kitchen", "color": "#1e40af"},
                {"id": "R002", "name": "Anchor Department Store", "code": "STORE-01", "capacity": 120, "type": "retail", "color": "#0284c7"},
                {"id": "R003", "name": "Cinema Multiplex Hall", "code": "CINE-01", "capacity": 180, "type": "theater", "color": "#3b82f6"},
                {"id": "R004", "name": "Central Galleria Atrium", "code": "ATR-01", "capacity": 220, "type": "corridor", "color": "#059669"},
                {"id": "R005", "name": "Electrical Substation & Gas Line", "code": "SUB-01", "capacity": 8, "type": "utility", "color": "#4338ca"},
                {"id": "R006", "name": "Fashion Outlets Wing", "code": "WING-A", "capacity": 75, "type": "retail", "color": "#1d4ed8"},
            ]
        else:
            b_code = "Academic Facility"
            room_configs = [
                {"id": "R001", "name": "Physics Laboratory", "code": "A-101", "capacity": 38, "type": "lab", "color": "#3b82f6"},
                {"id": "R002", "name": "Chemistry Laboratory", "code": "A-102", "capacity": 33, "type": "lab", "color": "#2563eb"},
                {"id": "R003", "name": "Main Auditorium", "code": "C-101", "capacity": 52, "type": "auditorium", "color": "#4f46e5"},
                {"id": "R004", "name": "Central Corridor & Lounge", "code": "C-102", "capacity": 64, "type": "corridor", "color": "#059669"},
                {"id": "R005", "name": "Gas Utility & Server Room", "code": "B-102", "capacity": 20, "type": "server_room", "color": "#0369a1"},
                {"id": "R006", "name": "Faculty Conference Hall", "code": "B-103", "capacity": 32, "type": "office", "color": "#075985"},
            ]

        # Update Map Name & Block Title
        cmap.name = profile.facility_name
        for block in cmap.blocks:
            block.name = profile.facility_name
            block.code = b_code

        # Map Room Updates
        rc_map = {rc["id"]: rc for rc in room_configs}

        fallback_id_map = {
            "room_a101": "R001",
            "room_a102": "R002",
            "room_a103": "R004",
            "room_a104": "R003",
            "room_b101": "R002",
            "room_b102": "R005",
            "room_b103": "R006",
            "room_c101": "R003",
            "room_c102": "R004"
        }

        for rm in cmap.rooms:
            target_cfg_id = rc_map.get(rm.id, rc_map.get(fallback_id_map.get(rm.id, "R001")))
            if target_cfg_id:
                rm.name = target_cfg_id["name"]
                rm.code = target_cfg_id["code"]
                rm.capacity = target_cfg_id["capacity"]
                rm.current_occupancy = int(target_cfg_id["capacity"] * 0.7)
                rm.color = target_cfg_id["color"]

        # Update Graph Node Labels
        for n in cmap.nodes:
            if n.room_id:
                target_cfg = rc_map.get(n.room_id, rc_map.get(fallback_id_map.get(n.room_id, "R001")))
                if target_cfg:
                    n.label = target_cfg["name"]

        self._cached_map = cmap
        return cmap

    def sync_custom_blueprint_model(self, model: StructuredBuildingModel) -> CampusMap:
        """Convert custom extracted blueprint JSON model into CampusMap & NetworkX building graph."""
        blocks = [
            Block(
                id="blueprint_block",
                name=model.building_name,
                code="Extracted Building",
                floors=model.floors_count,
                description="Automatically extracted building blueprint model via Computer Vision.",
                x=40,
                y=40,
                width=max(720, model.width_px - 80),
                height=max(500, model.height_px - 80),
                color="#1e293b",
                rooms=[r.id for r in model.rooms]
            )
        ]

        rooms: List[Room] = []
        nodes: List[GraphNode] = []
        node_map = {}

        color_palette = {
            "lab": "#2563eb",
            "classroom": "#3b82f6",
            "office": "#0284c7",
            "corridor": "#059669",
            "conference": "#4f46e5",
            "restroom": "#64748b"
        }

        for r in model.rooms:
            door_objs = []
            for d in model.doors:
                if r.id in d.connects:
                    door_objs.append(
                        Door(
                            id=d.id,
                            name=f"Door {d.id}",
                            x=int(d.location.x),
                            y=int(d.location.y),
                            connects_to_node=f"node_{r.id}"
                        )
                    )

            r_color = color_palette.get(r.type, "#1d4ed8")

            rooms.append(
                Room(
                    id=r.id,
                    name=r.name,
                    code=r.id,
                    block_id="blueprint_block",
                    floor=r.floor,
                    x=int(r.bounds.x),
                    y=int(r.bounds.y),
                    width=int(r.bounds.width),
                    height=int(r.bounds.height),
                    capacity=int(r.area_sqm * 0.8),
                    current_occupancy=max(5, int(r.area_sqm * 0.5)),
                    doors=door_objs,
                    color=r_color
                )
            )

            r_node = GraphNode(
                id=f"node_{r.id}",
                label=r.name,
                node_type="corridor" if r.type == "corridor" else "room",
                x=int(r.center.x),
                y=int(r.center.y),
                floor=r.floor,
                block_id="blueprint_block",
                room_id=r.id
            )
            nodes.append(r_node)
            node_map[r.id] = r_node

        exits: List[Exit] = []
        for ex in model.exits:
            exits.append(
                Exit(
                    id=ex.id,
                    name=f"Emergency Exit {ex.id}",
                    code=f"EXIT_{ex.id}",
                    x=int(ex.location.x),
                    y=int(ex.location.y),
                    capacity_per_min=180,
                    is_blocked=False,
                    block_id="blueprint_block"
                )
            )

            ex_node = GraphNode(
                id=f"node_{ex.id}",
                label=f"Exit {ex.id}",
                node_type="exit",
                x=int(ex.location.x),
                y=int(ex.location.y),
                floor=ex.floor,
                block_id="blueprint_block"
            )
            nodes.append(ex_node)
            node_map[ex.id] = ex_node

        edges: List[GraphEdge] = []
        edge_idx = 1

        for d in model.doors:
            if len(d.connects) >= 2:
                n1_id = f"node_{d.connects[0]}"
                n2_id = f"node_{d.connects[1]}"

                n1 = next((n for n in nodes if n.id == n1_id), None)
                n2 = next((n for n in nodes if n.id == n2_id), None)

                if n1 and n2:
                    dist_m = math.hypot(n1.x - n2.x, n1.y - n2.y)
                    edges.append(
                        GraphEdge(
                            id=f"edge_{edge_idx}",
                            from_node=n1.id,
                            to_node=n2.id,
                            distance=round(dist_m, 2),
                            is_blocked=False,
                            risk_weight=1.0
                        )
                    )
                    edge_idx += 1

        for r_node in nodes:
            if r_node.node_type == "room":
                for ex_node in nodes:
                    if ex_node.node_type == "exit":
                        dist_m = math.hypot(r_node.x - ex_node.x, r_node.y - ex_node.y)
                        if dist_m < 350.0:
                            edges.append(
                                GraphEdge(
                                    id=f"edge_{edge_idx}",
                                    from_node=r_node.id,
                                    to_node=ex_node.id,
                                    distance=round(dist_m, 2),
                                    is_blocked=False,
                                    risk_weight=1.0
                                )
                            )
                            edge_idx += 1

        new_map = CampusMap(
            id="custom_blueprint_map",
            name=model.building_name,
            width=model.width_px,
            height=model.height_px,
            blocks=blocks,
            rooms=rooms,
            exits=exits,
            nodes=nodes,
            edges=edges
        )

        self._cached_map = new_map
        return new_map

    def get_default_campus_map(self) -> CampusMap:
        if self._cached_map:
            return self._cached_map

        blocks = [
            Block(
                id="block_a",
                name="Block A — Academic & Labs",
                code="Block A",
                floors=3,
                description="Primary building containing rooms, halls, and offices.",
                x=80,
                y=100,
                width=320,
                height=260,
                color="#1e293b",
                rooms=["room_a101", "room_a102", "room_a103", "room_a104", "room_a105"]
            ),
            Block(
                id="block_b",
                name="Block B — Services & Administration",
                code="Block B",
                floors=2,
                description="Administrative hub, server rooms, and utility offices.",
                x=480,
                y=100,
                width=280,
                height=260,
                color="#0f172a",
                rooms=["room_b101", "room_b102", "room_b103", "room_b104"]
            ),
            Block(
                id="block_c",
                name="Block C — Assembly & Library",
                code="Block C",
                floors=2,
                description="Assembly areas, auditorium, and cafeteria.",
                x=840,
                y=100,
                width=300,
                height=260,
                color="#1e1b4b",
                rooms=["room_c101", "room_c102", "room_c103"]
            ),
            Block(
                id="courtyard",
                name="Central Plaza & Courtyard",
                code="Courtyard",
                floors=1,
                description="Open central gathering courtyard.",
                x=80,
                y=420,
                width=1060,
                height=160,
                color="#064e3b",
                rooms=["courtyard_open"]
            )
        ]

        rooms = [
            Room(
                id="room_a101",
                name="Physics Lab A-101",
                code="A-101",
                block_id="block_a",
                floor=1,
                x=100,
                y=120,
                width=130,
                height=100,
                capacity=40,
                current_occupancy=25,
                doors=[Door(id="door_a101", name="Exit Door A-101", x=165, y=220, connects_to_node="node_a101")],
                color="#3b82f6"
            ),
            Room(
                id="room_a102",
                name="Chemistry Lab A-102",
                code="A-102",
                block_id="block_a",
                floor=1,
                x=250,
                y=120,
                width=130,
                height=100,
                capacity=35,
                current_occupancy=20,
                doors=[Door(id="door_a102", name="Exit Door A-102", x=315, y=220, connects_to_node="node_a102")],
                color="#2563eb"
            ),
            Room(
                id="room_a103",
                name="Lecture Hall A-103",
                code="A-103",
                block_id="block_a",
                floor=1,
                x=100,
                y=240,
                width=130,
                height=100,
                capacity=60,
                current_occupancy=45,
                doors=[Door(id="door_a103", name="Exit Door A-103", x=165, y=240, connects_to_node="node_a103")],
                color="#1d4ed8"
            ),
            Room(
                id="room_a104",
                name="Computer Lab A-104",
                code="A-104",
                block_id="block_a",
                floor=1,
                x=250,
                y=240,
                width=130,
                height=100,
                capacity=50,
                current_occupancy=30,
                doors=[Door(id="door_a104", name="Exit Door A-104", x=315, y=240, connects_to_node="node_a104")],
                color="#1e40af"
            ),
            Room(
                id="room_b101",
                name="Dean Office B-101",
                code="B-101",
                block_id="block_b",
                floor=1,
                x=500,
                y=120,
                width=110,
                height=100,
                capacity=15,
                current_occupancy=8,
                doors=[Door(id="door_b101", name="Exit Door B-101", x=555, y=220, connects_to_node="node_b101")],
                color="#0284c7"
            ),
            Room(
                id="room_b102",
                name="Server Room B-102",
                code="B-102",
                block_id="block_b",
                floor=1,
                x=630,
                y=120,
                width=110,
                height=100,
                capacity=10,
                current_occupancy=3,
                doors=[Door(id="door_b102", name="Exit Door B-102", x=685, y=220, connects_to_node="node_b102")],
                color="#0369a1"
            ),
            Room(
                id="room_b103",
                name="Student Affairs B-103",
                code="B-103",
                block_id="block_b",
                floor=1,
                x=500,
                y=240,
                width=240,
                height=100,
                capacity=45,
                current_occupancy=28,
                doors=[Door(id="door_b103", name="Exit Door B-103", x=620, y=240, connects_to_node="node_b103")],
                color="#075985"
            ),
            Room(
                id="room_c101",
                name="Main Auditorium C-101",
                code="C-101",
                block_id="block_c",
                floor=1,
                x=860,
                y=120,
                width=260,
                height=130,
                capacity=150,
                current_occupancy=90,
                doors=[Door(id="door_c101", name="Auditorium Main Door", x=990, y=250, connects_to_node="node_c101")],
                color="#4f46e5"
            ),
            Room(
                id="room_c102",
                name="Central Library C-102",
                code="C-102",
                block_id="block_c",
                floor=1,
                x=860,
                y=270,
                width=260,
                height=70,
                capacity=70,
                current_occupancy=40,
                doors=[Door(id="door_c102", name="Library Door", x=990, y=270, connects_to_node="node_c102")],
                color="#4338ca"
            ),
            Room(
                id="courtyard_open",
                name="Central Assembly Plaza",
                code="Plaza",
                block_id="courtyard",
                floor=1,
                x=100,
                y=440,
                width=1020,
                height=120,
                capacity=500,
                current_occupancy=60,
                doors=[],
                color="#059669"
            )
        ]

        exits = [
            Exit(
                id="exit_main",
                name="Main Campus Exit Gate",
                code="EXIT_MAIN",
                x=600,
                y=660,
                capacity_per_min=200,
                is_blocked=False,
                block_id="courtyard"
            ),
            Exit(
                id="exit_north",
                name="North Emergency Exit (Block A)",
                code="EXIT_NORTH",
                x=240,
                y=40,
                capacity_per_min=120,
                is_blocked=False,
                block_id="block_a"
            ),
            Exit(
                id="exit_east",
                name="East Emergency Exit (Block C)",
                code="EXIT_EAST",
                x=1160,
                y=230,
                capacity_per_min=120,
                is_blocked=False,
                block_id="block_c"
            )
        ]

        nodes = [
            GraphNode(id="node_a101", label="Physics Lab A-101", node_type="room", x=165, y=170, floor=1, block_id="block_a", room_id="room_a101"),
            GraphNode(id="node_a102", label="Chem Lab A-102", node_type="room", x=315, y=170, floor=1, block_id="block_a", room_id="room_a102"),
            GraphNode(id="node_a103", label="Lecture A-103", node_type="room", x=165, y=290, floor=1, block_id="block_a", room_id="room_a103"),
            GraphNode(id="node_a104", label="Comp Lab A-104", node_type="room", x=315, y=290, floor=1, block_id="block_a", room_id="room_a104"),
            GraphNode(id="node_corr_a_north", label="Block A North Corridor", node_type="corridor", x=240, y=80, floor=1, block_id="block_a"),
            GraphNode(id="node_corr_a_mid", label="Block A Central Corridor", node_type="corridor", x=240, y=230, floor=1, block_id="block_a"),
            GraphNode(id="node_corr_a_south", label="Block A South Exit Lobby", node_type="corridor", x=240, y=380, floor=1, block_id="block_a"),
            GraphNode(id="node_b101", label="Dean Office B-101", node_type="room", x=555, y=170, floor=1, block_id="block_b", room_id="room_b101"),
            GraphNode(id="node_b102", label="Server Room B-102", node_type="room", x=685, y=170, floor=1, block_id="block_b", room_id="room_b102"),
            GraphNode(id="node_b103", label="Student Affairs B-103", node_type="room", x=620, y=290, floor=1, block_id="block_b", room_id="room_b103"),
            GraphNode(id="node_corr_b_mid", label="Block B Central Lobby", node_type="corridor", x=620, y=230, floor=1, block_id="block_b"),
            GraphNode(id="node_corr_b_south", label="Block B South Exit Lobby", node_type="corridor", x=620, y=380, floor=1, block_id="block_b"),
            GraphNode(id="node_c101", label="Auditorium C-101", node_type="room", x=990, y=185, floor=1, block_id="block_c", room_id="room_c101"),
            GraphNode(id="node_c102", label="Library C-102", node_type="room", x=990, y=305, floor=1, block_id="block_c", room_id="room_c102"),
            GraphNode(id="node_corr_c_mid", label="Block C Main Foyer", node_type="corridor", x=990, y=260, floor=1, block_id="block_c"),
            GraphNode(id="node_corr_c_south", label="Block C South Exit Lobby", node_type="corridor", x=990, y=380, floor=1, block_id="block_c"),
            GraphNode(id="node_court_west", label="Courtyard West Walkway", node_type="corridor", x=240, y=490, floor=1, block_id="courtyard"),
            GraphNode(id="node_court_mid", label="Courtyard Main Square", node_type="corridor", x=620, y=490, floor=1, block_id="courtyard"),
            GraphNode(id="node_court_east", label="Courtyard East Walkway", node_type="corridor", x=990, y=490, floor=1, block_id="courtyard"),
            GraphNode(id="node_court_south", label="Main Gate Approach", node_type="corridor", x=620, y=600, floor=1, block_id="courtyard"),
            GraphNode(id="node_exit_main", label="Main Exit Gate", node_type="exit", x=600, y=660, floor=1, block_id="courtyard"),
            GraphNode(id="node_exit_north", label="North Emergency Exit", node_type="exit", x=240, y=40, floor=1, block_id="block_a"),
            GraphNode(id="node_exit_east", label="East Emergency Exit", node_type="exit", x=1160, y=230, floor=1, block_id="block_c")
        ]

        node_dict = {n.id: n for n in nodes}

        def dist(n1_id: str, n2_id: str) -> float:
            n1 = node_dict[n1_id]
            n2 = node_dict[n2_id]
            return math.hypot(n1.x - n2.x, n1.y - n2.y)

        edge_tuples = [
            ("node_a101", "node_corr_a_mid"),
            ("node_a102", "node_corr_a_mid"),
            ("node_a103", "node_corr_a_mid"),
            ("node_a104", "node_corr_a_mid"),
            ("node_corr_a_mid", "node_corr_a_north"),
            ("node_corr_a_mid", "node_corr_a_south"),
            ("node_corr_a_north", "node_exit_north"),
            ("node_b101", "node_corr_b_mid"),
            ("node_b102", "node_corr_b_mid"),
            ("node_b103", "node_corr_b_mid"),
            ("node_corr_b_mid", "node_corr_b_south"),
            ("node_c101", "node_corr_c_mid"),
            ("node_c102", "node_corr_c_mid"),
            ("node_corr_c_mid", "node_corr_c_south"),
            ("node_corr_c_mid", "node_exit_east"),
            ("node_corr_a_mid", "node_corr_b_mid"),
            ("node_corr_b_mid", "node_corr_c_mid"),
            ("node_corr_a_south", "node_court_west"),
            ("node_corr_b_south", "node_court_mid"),
            ("node_corr_c_south", "node_court_east"),
            ("node_court_west", "node_court_mid"),
            ("node_court_mid", "node_court_east"),
            ("node_court_mid", "node_court_south"),
            ("node_court_south", "node_exit_main")
        ]

        edges = []
        for idx, (src, dst) in enumerate(edge_tuples):
            d = dist(src, dst)
            edges.append(
                GraphEdge(
                    id=f"edge_{idx+1}",
                    from_node=src,
                    to_node=dst,
                    distance=round(d, 2),
                    is_blocked=False,
                    risk_weight=1.0
                )
            )

        self._cached_map = CampusMap(
            id="campus_01",
            name="Apex Institute of Technology Campus",
            width=1280,
            height=720,
            blocks=blocks,
            rooms=rooms,
            exits=exits,
            nodes=nodes,
            edges=edges
        )

        return self._cached_map

map_service = MapService()
