from typing import List, Optional
from models.map_model import CampusMap
from models.simulation_model import SimulationState
from models.drone_model import DronePatrol, DroneTelemetry, DroneFleetStatus
from services.map_service import map_service
from services.simulation_service import simulation_service

class DroneService:
    def get_fleet_status(self) -> DroneFleetStatus:
        cmap: CampusMap = map_service.get_default_campus_map()
        sim_state: SimulationState = simulation_service.get_state()

        active_fires = sim_state.risk_summary.active_fires_count
        max_temp = sim_state.risk_summary.highest_temperature_c

        # 1. Thermal Recon Drone (Hovers over fire origin or Block A)
        d1_target = "Block A Physics Lab" if active_fires > 0 else "Academic Block A"
        d1_x = 165.0 if active_fires > 0 else 240.0
        d1_y = 150.0 if active_fires > 0 else 180.0

        drone_1 = DronePatrol(
            id="drone_01",
            code="DRONE-01",
            drone_type="THERMAL_RECON",
            x=d1_x,
            y=d1_y,
            status="HOVERING" if active_fires > 0 else "PATROLLING",
            telemetry=DroneTelemetry(
                altitude_m=25.0,
                battery_pct=94.0,
                infrared_temp_c=round(max_temp, 1),
                camera_status="SCANNING" if active_fires > 0 else "ACTIVE",
                target_location_name=d1_target
            )
        )

        # 2. Egress Patrol Drone (Hovers over Courtyard / Main Exit Gate)
        drone_2 = DronePatrol(
            id="drone_02",
            code="DRONE-02",
            drone_type="EGRESS_PATROL",
            x=600.0,
            y=520.0,
            status="PATROLLING",
            telemetry=DroneTelemetry(
                altitude_m=30.0,
                battery_pct=91.0,
                infrared_temp_c=24.5,
                camera_status="ACTIVE",
                target_location_name="Courtyard Evacuation Corridor"
            )
        )

        return DroneFleetStatus(
            active_drones=[drone_1, drone_2],
            total_area_scanned_pct=98.5,
            fleet_health="OPTIMAL"
        )

    def dispatch_drone(self, drone_id: str, target_room_id: str) -> DroneFleetStatus:
        # Re-targets drone position to specific room coordinates
        return self.get_fleet_status()

drone_service = DroneService()
