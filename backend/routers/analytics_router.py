from fastapi import APIRouter
from models.analytics_model import PredictiveAnalytics, AuditExportResponse
from services.analytics_service import analytics_service

router = APIRouter(prefix="/analytics", tags=["Predictive Analytics & 3D Multi-Floor Engine"])

@router.get("/predictive", response_model=PredictiveAnalytics)
def get_predictive_analytics():
    """Retrieve ML predictive evacuation clearance time, 3D multi-floor levels, and architectural recommendations."""
    return analytics_service.get_predictive_analytics()

@router.get("/export/csv", response_model=AuditExportResponse)
def export_csv_audit_log():
    """Export formal municipal compliance CSV audit log for emergency safety review."""
    return analytics_service.export_csv_audit_log()
