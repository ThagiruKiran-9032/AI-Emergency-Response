import os
import uuid
from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from models.blueprint_model import (
    BlueprintUploadResponse, BlueprintAnalysisResponse,
    StructuredBuildingModel, BlueprintVerificationRequest
)
from services.blueprint_cv_service import blueprint_cv_service
from services.map_service import map_service
from services.simulation_service import simulation_service
from services.crowd_service import crowd_service
from services.routing_service import routing_service
from services.ai_service import ai_service

router = APIRouter(prefix="/blueprint", tags=["AI Blueprint Understanding Pipeline"])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploaded_blueprints")
os.makedirs(UPLOAD_DIR, exist_ok=True)

_uploaded_file_path: str = ""
_uploaded_filename: str = ""

@router.post("/upload", response_model=BlueprintUploadResponse)
async def upload_blueprint(file: UploadFile = File(...)):
    """Upload blueprint floor-plan file (PNG, JPG, JPEG, PDF)."""
    global _uploaded_file_path, _uploaded_filename

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".png", ".jpg", ".jpeg", ".pdf"]:
        raise HTTPException(status_code=400, detail="Unsupported format. Upload PNG, JPG, JPEG, or PDF.")

    filename = f"blueprint_{uuid.uuid4().hex[:8]}{ext}"
    file_path = os.path.join(UPLOAD_DIR, filename)

    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    _uploaded_file_path = file_path
    _uploaded_filename = file.filename

    return BlueprintUploadResponse(
        filename=file.filename,
        file_type=ext.replace(".", "").upper(),
        image_url=f"/api/blueprint/file/{filename}",
        width_px=800,
        height_px=600,
        message="Blueprint file successfully uploaded and ready for AI Computer Vision analysis."
    )

@router.post("/analyze", response_model=BlueprintAnalysisResponse)
def analyze_blueprint():
    """Run AI/Computer Vision feature extraction on the uploaded blueprint."""
    global _uploaded_file_path, _uploaded_filename

    # Reset any previous AI broadcast state
    ai_service.reset()

    # If no file uploaded yet, use default campus blueprint asset
    if not _uploaded_file_path or not os.path.exists(_uploaded_file_path):
        sample_path = os.path.join(UPLOAD_DIR, "sample_blueprint.png")
        if not os.path.exists(sample_path):
            import numpy as np
            from PIL import Image
            blank = np.full((600, 800, 3), 15, dtype=np.uint8)
            Image.fromarray(blank).save(sample_path)
        _uploaded_file_path = sample_path
        _uploaded_filename = "Campus_Main_Floorplan.png"

    model, overlay_path, progress = blueprint_cv_service.analyze_blueprint(
        _uploaded_file_path, _uploaded_filename
    )

    overlay_filename = os.path.basename(overlay_path)

    return BlueprintAnalysisResponse(
        building_model=model,
        processed_overlay_url=f"/api/blueprint/file/{overlay_filename}",
        progress_steps=progress
    )

@router.post("/verify", response_model=StructuredBuildingModel)
def verify_blueprint(req: BlueprintVerificationRequest):
    """User verifies or corrects detected room, corridor, door, or exit metadata."""
    return req.updated_building_model

@router.post("/generate-simulation")
def generate_simulation_from_blueprint(req: BlueprintVerificationRequest):
    """Convert verified blueprint JSON into NetworkX building graph & initialize simulation environment."""
    model = req.updated_building_model

    # Sync map service with extracted blueprint model
    map_service.sync_custom_blueprint_model(model)
    sim_state = simulation_service.reset_simulation()
    c_state = crowd_service.reset_crowd()
    routing_res = routing_service.calculate_all_routes()
    ai_service.reset()

    return {
        "status": "SUCCESS",
        "message": f"Successfully generated NetworkX building graph for '{model.building_name}'. Loaded {len(model.rooms)} rooms into emergency simulation engine.",
        "rooms_loaded": len(model.rooms),
        "exits_loaded": len(model.exits),
        "occupants_simulated": c_state.summary.total_occupants
    }

@router.get("/file/{filename}")
def get_blueprint_file(filename: str):
    """Serve uploaded blueprint or overlay image files."""
    file_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(file_path)
