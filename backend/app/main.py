
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.diagnostics import router as diagnostic_router
from app.api.stations import router as stations_router

app = FastAPI(
    title="GridMedic AI",
    description="Intelligent EV Charging Station Diagnostics",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://localhost",
    "http://127.0.0.1"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def root():
    return {
        "message": "Welcome to GridMedic AI",
        "status": "running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "GridMedic Backend"
    }


app.include_router(diagnostic_router)
app.include_router(stations_router)
