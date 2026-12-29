from fastapi import APIRouter
from typing import List
from models.report_model import (
    WhatIfRequest, WhatIfResult, CVFeedFrame, IncidentReport
)
from services.report_service import report_service

router = APIRouter(prefix="/reports", tags=["Reports, What-If Sandbox & CV Feeds"])

@router.post("/what-if", response_model=WhatIfResult)
def run_what_if_sandbox(req: WhatIfRequest):
    """Run hypothetical What-If scenario sandbox simulation."""
    return report_service.run_what_if_simulation(req)

@router.get("/cv-feeds", response_model=List[CVFeedFrame])
def get_cv_camera_feeds():
    """Retrieve simulated live Computer Vision camera stream frames with detection bounding boxes."""
    return report_service.get_cv_feeds()

@router.post("/generate", response_model=IncidentReport)
def generate_post_incident_report():
    """Generate comprehensive post-incident analysis report."""
    return report_service.generate_incident_report()

@router.get("/latest", response_model=IncidentReport)
def get_latest_report():
    """Retrieve latest generated incident report."""
    return report_service.generate_incident_report()
