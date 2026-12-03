
import os
from datetime import datetime, timezone

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

APP_NAME = os.getenv("APP_NAME", "TravelNepal AI")
APP_VERSION = os.getenv("APP_VERSION", "1.0.0")

app = FastAPI(
    title=APP_NAME,
    description="AI and Machine Learning service for TravelNepal AI",
    version=APP_VERSION,
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {
        "success": True,
        "message": "Welcome to TravelNepal AI Service",
        "service": "FastAPI",
        "version": APP_VERSION,
    }


@app.get("/health")
async def health_check():
    return {
        "success": True,
        "service": APP_NAME + " AI Service",
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/v1/status")
async def service_status():
    return {
        "success": True,
        "message": "AI service is running",
        "status": "operational",
    }
