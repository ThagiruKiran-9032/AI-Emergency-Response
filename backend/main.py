from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from routers import (
    map_router, simulation_router, crowd_router, routing_router, ai_router, report_router, iot_router, dispatch_router, analytics_router, drone_router, blueprint_router, facility_router
)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Full-stack AI Emergency Response & Disaster Simulation Platform Backend"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include All Routers (Master Blueprint Pipeline + Simulation Ecosystem)
app.include_router(facility_router.router, prefix=settings.API_V1_STR)
app.include_router(blueprint_router.router, prefix=settings.API_V1_STR)
app.include_router(map_router.router, prefix=settings.API_V1_STR)
app.include_router(simulation_router.router, prefix=settings.API_V1_STR)
app.include_router(crowd_router.router, prefix=settings.API_V1_STR)
app.include_router(routing_router.router, prefix=settings.API_V1_STR)
app.include_router(ai_router.router, prefix=settings.API_V1_STR)
app.include_router(report_router.router, prefix=settings.API_V1_STR)
app.include_router(iot_router.router, prefix=settings.API_V1_STR)
app.include_router(dispatch_router.router, prefix=settings.API_V1_STR)
app.include_router(analytics_router.router, prefix=settings.API_V1_STR)
app.include_router(drone_router.router, prefix=settings.API_V1_STR)

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "phase": "Master Pipeline: AI Blueprint Understanding & Emergency Simulation Platform"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=settings.HOST, port=settings.PORT, reload=True)
