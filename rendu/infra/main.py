"""
TechCorp AI — Backend FastAPI
Serveur d'inférence pour Phi-3.5-Financial via Ollama.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from routers import chat, health

app = FastAPI(
    title="TechCorp AI — Phi-3.5-Financial API",
    description="Backend d'inférence pour Phi-3.5-Financial. Expose une API REST pour les interfaces de chat.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(chat.router)


@app.get("/", include_in_schema=False)
async def root():
    return {
        "name": "TechCorp AI Backend",
        "docs": "/docs",
        "health": "/api/health",
    }
