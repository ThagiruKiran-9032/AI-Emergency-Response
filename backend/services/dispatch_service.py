from datetime import datetime
from typing import List, Optional, Dict
from models.map_model import CampusMap
from models.simulation_model import SimulationState
from models.crowd_model import CrowdState
from models.ai_model import AISituationAnalysis
from models.dispatch_model import (
    TrappedLocator, ResponderTask, WebhookPayload, DispatchSummary
)
from services.map_service import map_service
from services.simulation_service import simulation_service
from services.crowd_service import crowd_service
from services.ai_service import ai_service

class DispatchService:
    def __init__(self):
        self._completed_tasks: set[str] = set()
        self._webhooks_history: List[WebhookPayload] = []

    def get_dispatch_summary(self) -> DispatchSummary:
        cmap: CampusMap = map_service.get_default_campus_map()
        sim_state: SimulationState = simulation_service.get_state()
        c_state: CrowdState = crowd_service.get_state()
        ai_analysis: AISituationAnalysis = ai_service.analyze_situation()

        now_str = datetime.now().strftime("%H:%M:%S")

        # 1. Generate Trapped Occupant Locators
        trapped_locators: List[TrappedLocator] = []
        locator_id = 1

        for room in cmap.rooms:
            r_h = sim_state.room_states.get(room.id)
            r_d = c_state.room_densities.get(room.id)

            if r_h and r_d:
                is_danger = r_h.is_on_fire or r_h.temperature_c > 60.0 or r_h.smoke_density_pct > 30.0
                if is_danger and r_d.occupant_count > 0:
                    vulnerable_count = int(r_d.occupant_count * 0.15)
                    trapped_locators.append(
                        TrappedLocator(
                            id=f"loc_{locator_id}",
                            room_id=room.id,
                            room_name=room.name,
                            block_id=room.block_id,
                            occupant_count=r_d.occupant_count,
                            vulnerable_count=vulnerable_count,
                            danger_level="CRITICAL" if r_h.is_on_fire else "HIGH",
                            recommended_entry_point=f"West Corridor Entrance ({room.block_id.upper()})"
                        )
                    )
                    locator_id += 1

        # 2. Generate Responder Tasks
        tasks: List[ResponderTask] = []
        task_id = 1

        for dir_item in ai_analysis.directives:
            tid = f"task_{task_id}"
            tasks.append(
                ResponderTask(
                    id=tid,
                    priority=dir_item.priority,
                    category=dir_item.category,
                    title=dir_item.title,
                    description=dir_item.description,
                    target_room_name=ai_analysis.primary_hazard_location or "Block A Physics Lab A-101",
                    is_completed=(tid in self._completed_tasks)
                )
            )
            task_id += 1

        # If no active fires, provide default training drill task
        if not tasks:
            tasks.append(
                ResponderTask(
                    id="task_default",
                    priority="LOW",
                    category="SEARCH_AND_RESCUE",
                    title="Routine Safety Patrol & Inspection",
                    description="Conduct floor-by-floor inspection of emergency exit signs and fire extinguishers.",
                    target_room_name="All Campus Blocks",
                    is_completed=("task_default" in self._completed_tasks)
                )
            )

        # 3. Trigger webhooks automatically if CRITICAL threat
        if ai_analysis.threat_level in ["CRITICAL", "HIGH"] and len(self._webhooks_history) == 0:
            self._webhooks_history.append(
                WebhookPayload(
                    webhook_type="911_DISPATCH",
                    status="DELIVERED",
                    destination="City Fire & Medical Dispatch Center (API v2)",
                    payload_summary=f"AUTOMATED EMERGENCY DISPATCH: {ai_analysis.threat_level} fire incident in {ai_analysis.primary_hazard_location or 'Block A'}. {c_state.summary.trapped_count} trapped.",
                    timestamp=now_str
                )
            )
            self._webhooks_history.append(
                WebhookPayload(
                    webhook_type="BUILDING_AUTOMATION",
                    status="DELIVERED",
                    destination="Campus Access Control & Fire Sprinkler Hub",
                    payload_summary="EMERGENCY LOCK RELEASE: All magnetic exit doors UNLOCKED. Deluge sprinkler system ARMED.",
                    timestamp=now_str
                )
            )
            self._webhooks_history.append(
                WebhookPayload(
                    webhook_type="SMS_BROADCAST",
                    status="DELIVERED",
                    destination="Campus Mass Alert Gateway (Twilio)",
                    payload_summary=f"SMS ALERT DISPATCHED TO {c_state.summary.total_occupants} OCCUPANTS: Evacuate via {ai_analysis.recommended_global_exit}.",
                    timestamp=now_str
                )
            )

        return DispatchSummary(
            threat_level=ai_analysis.threat_level,
            active_responder_tasks=tasks,
            trapped_locators=trapped_locators,
            webhooks_history=self._webhooks_history
        )

    def complete_task(self, task_id: str) -> DispatchSummary:
        self._completed_tasks.add(task_id)
        return self.get_dispatch_summary()

    def trigger_webhook(self, webhook_type: str) -> WebhookPayload:
        now_str = datetime.now().strftime("%H:%M:%S")
        payload = WebhookPayload(
            webhook_type=webhook_type,
            status="DELIVERED",
            destination="External Emergency Integration Gateway",
            payload_summary=f"MANUAL DISPATCH TRIGGER: {webhook_type} alert broadcasted to emergency responders.",
            timestamp=now_str
        )
        self._webhooks_history.append(payload)
        return payload

dispatch_service = DispatchService()
