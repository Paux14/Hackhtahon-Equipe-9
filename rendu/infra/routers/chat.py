"""
Routes de chat : conversation avec Phi-3.5-Financial.
"""
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from services.ollama_service import ollama_service
from config import settings

router = APIRouter(prefix="/api/chat", tags=["Chat"])


# ------------------------------------------------------------------
# Schémas
# ------------------------------------------------------------------

class Message(BaseModel):
    role: str = Field(..., description="'user', 'assistant' ou 'system'")
    content: str = Field(..., description="Contenu du message")


class ChatRequest(BaseModel):
    messages: list[Message] = Field(..., description="Historique de la conversation")
    model: str | None = Field(None, description="Modèle Ollama à utiliser (optionnel)")
    temperature: float | None = Field(None, ge=0.0, le=2.0)
    max_tokens: int | None = Field(None, ge=1, le=8192)


class ChatResponse(BaseModel):
    content: str
    model: str
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int


# ------------------------------------------------------------------
# Helper : injecter le system prompt si absent
# ------------------------------------------------------------------

def _build_messages(messages: list[Message]) -> list[dict]:
    raw = [m.model_dump() for m in messages]
    if not raw or raw[0]["role"] != "system":
        raw.insert(0, {"role": "system", "content": settings.SYSTEM_PROMPT})
    return raw


# ------------------------------------------------------------------
# POST /api/chat  — réponse complète
# ------------------------------------------------------------------

@router.post("", response_model=ChatResponse, summary="Chat (réponse complète)")
async def chat(request: ChatRequest):
    """
    Envoie la conversation à Phi-3.5-Financial et retourne la réponse complète.

    ```json
    {
        "messages": [{"role": "user", "content": "Analyse le titre AAPL"}]
    }
    ```
    """
    if not await ollama_service.is_available():
        raise HTTPException(
            status_code=503,
            detail="Ollama indisponible. Lancez `ollama serve` puis `ollama run phi3.5-financial`.",
        )
    try:
        result = await ollama_service.chat(
            messages=_build_messages(request.messages),
            model=request.model,
            temperature=request.temperature,
            max_tokens=request.max_tokens,
        )
        return ChatResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ------------------------------------------------------------------
# POST /api/chat/stream  — streaming SSE token par token
# ------------------------------------------------------------------

@router.post("/stream", summary="Chat (streaming SSE)")
async def chat_stream(request: ChatRequest):
    """
    Réponse streamée token par token via Server-Sent Events.

    Chaque ligne : `data: <token>`
    Fin du flux : `data: [DONE]`
    """
    if not await ollama_service.is_available():
        raise HTTPException(status_code=503, detail="Ollama indisponible.")

    messages = _build_messages(request.messages)

    async def generator():
        try:
            async for token in ollama_service.chat_stream(
                messages=messages,
                model=request.model,
                temperature=request.temperature,
                max_tokens=request.max_tokens,
            ):
                yield f"data: {token}\n\n"
            yield "data: [DONE]\n\n"
        except Exception as e:
            yield f"data: [ERROR] {str(e)}\n\n"

    return StreamingResponse(
        generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
