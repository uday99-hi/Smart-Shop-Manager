from fastapi.middleware.cors import CORSMiddleware
from fastapi import Depends

from firebase_config import db
from security import require_owner

from fastapi import FastAPI

from reports_api import router as reports_router

app = FastAPI(
    title="Nisarga Enterprises API",
    description="Backend API for Smart Shop Manager",
    version="1.0.0"
)

app.include_router(reports_router)

# ALLOW FRONTEND TO COMMUNICATE WITH BACKEND

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["Authorization"]
)


@app.get("/")
def home():
    return {
        "application": "Nisarga Enterprises Smart Shop Manager",
        "backend": "FastAPI",
        "status": "Running"
    }

@app.get("/api/auth-check")
def check_owner(user=Depends(require_owner)):

    return {
        "authorized": True,
        "role": "owner"
    }