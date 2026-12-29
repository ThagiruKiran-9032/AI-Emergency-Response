from datetime import datetime
from typing import List, Optional, Dict, Any
from models.map_model import CampusMap
from models.simulation_model import SimulationState
from models.crowd_model import CrowdState
from models.iot_model import (
    IoTSensor, HVACState, SimulationSnapshot, ReplayState
)
from services.map_service import map_service
from services.simulation_service import simulation_service
from services.crowd_service import crowd_service

class IoTService:
    def __init__(self):
        self._hvac_state = HVACState()
        self._snapshots: List[SimulationSnapshot] = []

    def get_sensors(self) -> List[IoTSensor]:
        cmap: CampusMap = map_service.get_default_campus_map()
        sim_state: SimulationState = simulation_service.get_state()
        c_state: CrowdState = crowd_service.get_state()

        sensors: List[IoTSensor] = []

        # 1. Thermal Sensor - Physics Lab A-101
        a101_h = sim_state.room_states.get("room_a101")
        a101_temp = a101_h.temperature_c if a101_h else 22.0
        sensors.append(
            IoTSensor(
                id="sn_th_01",
                code="SN-TH-01",
                sensor_type="THERMAL",
                room_id="room_a101",
                location_name="Physics Lab A-101",
                x=165.0,
                y=150.0,
                current_reading=round(a101_temp, 1),
                unit="°C",
                status="CRITICAL" if a101_temp > 100 else ("WARNING" if a101_temp > 35 else "ONLINE")
            )
        )

        # 2. Optical Smoke Sensor - Chem Lab A-102
        a102_h = sim_state.room_states.get("room_a102")
        a102_smoke = a102_h.smoke_density_pct if a102_h else 0.0
        sensors.append(
            IoTSensor(
                id="sn_sm_01",
                code="SN-SM-01",
                sensor_type="OPTICAL_SMOKE",
                room_id="room_a102",
                location_name="Chem Lab A-102",
                x=315.0,
                y=150.0,
                current_reading=round(a102_smoke, 1),
                unit="%",
                status="CRITICAL" if a102_smoke > 50 else ("WARNING" if a102_smoke > 15 else "ONLINE")
            )
        )

        # 3. Toxic Gas Sensor - Server Room B-102
        b102_h = sim_state.room_states.get("room_b102")
        b102_gas = 450.0 if (b102_h and b102_h.hazard_type == "gas") else 12.0
        sensors.append(
            IoTSensor(
                id="sn_gs_01",
                code="SN-GS-01",
                sensor_type="TOXIC_GAS",
                room_id="room_b102",
                location_name="Server Room B-102",
                x=685.0,
                y=150.0,
                current_reading=round(b102_gas, 1),
                unit="PPM",
                status="CRITICAL" if b102_gas > 200 else ("WARNING" if b102_gas > 50 else "ONLINE")
            )
        )

        # 4. Occupancy Radar Sensor - Main Auditorium C-101
        c101_d = c_state.room_densities.get("room_c101")
        c101_count = c101_d.occupant_count if c101_d else 120
        sensors.append(
            IoTSensor(
                id="sn_rd_01",
                code="SN-RD-01",
                sensor_type="OCCUPANCY_RADAR",
                room_id="room_c101",
                location_name="Auditorium C-101",
                x=990.0,
                y=160.0,
                current_reading=float(c101_count),
                unit="Occupants",
                status="ONLINE"
            )
        )

        # 5. Thermal Sensor - Library C-102
        c102_h = sim_state.room_states.get("room_c102")
        c102_temp = c102_h.temperature_c if c102_h else 22.0
        sensors.append(
            IoTSensor(
                id="sn_th_02",
                code="SN-TH-02",
                sensor_type="THERMAL",
                room_id="room_c102",
                location_name="Library C-102",
                x=990.0,
                y=320.0,
                current_reading=round(c102_temp, 1),
                unit="°C",
                status="CRITICAL" if c102_temp > 100 else ("WARNING" if c102_temp > 35 else "ONLINE")
            )
        )

        # 6. Occupancy Radar - Main Exit Gate
        sensors.append(
            IoTSensor(
                id="sn_rd_02",
                code="SN-RD-02",
                sensor_type="OCCUPANCY_RADAR",
                room_id=None,
                location_name="Main Exit Gate",
                x=600.0,
                y=640.0,
                current_reading=float(c_state.summary.safe_outside_count),
                unit="Evacuated",
                status="ONLINE"
            )
        )

        return sensors

    def get_hvac_state(self) -> HVACState:
        return self._hvac_state

    def update_hvac_controls(
        self, exhaust_fans: Optional[bool] = None, fan_speed: Optional[int] = None, fire_doors: Optional[bool] = None
    ) -> HVACState:
        if exhaust_fans is not None:
            self._hvac_state.exhaust_fans_active = exhaust_fans
            self._hvac_state.fan_speed_pct = 100 if exhaust_fans else 0
        if fan_speed is not None:
            self._hvac_state.fan_speed_pct = max(0, min(100, fan_speed))
            self._hvac_state.exhaust_fans_active = self._hvac_state.fan_speed_pct > 0
        if fire_doors is not None:
            self._hvac_state.fire_doors_sealed = fire_doors

        # If HVAC exhaust fans active, reduce smoke in simulation
        if self._hvac_state.exhaust_fans_active:
            sim_state = simulation_service.get_state()
            for rstate in sim_state.room_states.values():
                rstate.smoke_density_pct = max(0.0, rstate.smoke_density_pct - 15.0)

        return self._hvac_state

    def record_snapshot(self):
        sim_state = simulation_service.get_state()
        c_state = crowd_service.get_state()

        snapshot = SimulationSnapshot(
            step_sec=sim_state.simulation_time_sec,
            timestamp=datetime.now().strftime("%H:%M:%S"),
            simulation_state={
                "time": sim_state.simulation_time_sec,
                "highest_temp": sim_state.risk_summary.highest_temperature_c,
                "active_fires": sim_state.risk_summary.active_fires_count
            },
            crowd_summary={
                "evacuated": c_state.summary.safe_outside_count,
                "trapped": c_state.summary.trapped_count,
                "panic": c_state.summary.average_panic_pct
            },
            threat_level="CRITICAL" if sim_state.risk_summary.active_fires_count > 0 else "LOW"
        )
        self._snapshots.append(snapshot)

    def get_replay_history(self) -> ReplayState:
        sim_state = simulation_service.get_state()
        return ReplayState(
            snapshots=self._snapshots,
            max_step_sec=sim_state.simulation_time_sec,
            current_scrub_sec=sim_state.simulation_time_sec
        )

iot_service = IoTService()
