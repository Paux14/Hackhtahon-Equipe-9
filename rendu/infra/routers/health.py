"""
Routes de santé et statut du serveur.
"""
from fastapi import APIRouter
from fastapi.responses import JSONResponse

from services.ollama_service import ollama_service
from config import settings

router = APIRouter(prefix="/api", tags=["Health"])


@router.get("/health", summary="Vérifier l'état du serveur")
async def health_check():
    """Retourne l'état du backend et la disponibilité d'Ollama."""
    ollama_ok = await ollama_service.is_available()
    return {
        "status": "ok",
        "backend": "FastAPI",
        "ollama": {
            "available": ollama_ok,
            "url": settings.OLLAMA_BASE_URL,
            "model": settings.OLLAMA_MODEL,
        },
    }


@router.get("/models", summary="Lister les modèles disponibles")
async def list_models():
    """Retourne la liste des modèles installés dans Ollama."""
    try:
        models = await ollama_service.list_models()
        return {"models": models}
    except Exception as e:
        return JSONResponse(
            status_code=503,
            content={"error": "Ollama indisponible", "detail": str(e)},
        )
