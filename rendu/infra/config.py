"""
Configuration centralisée du backend TechCorp AI
"""
import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Serveur
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    DEBUG: bool = False

    # Ollama
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "phi3.5-financial"   # modèle créé depuis le Modelfile
    OLLAMA_TIMEOUT: int = 120

    # Paramètres d'inférence
    MAX_TOKENS: int = 2048
    TEMPERATURE: float = 0.7
    TOP_P: float = 0.9

    # System prompt financier
    SYSTEM_PROMPT: str = (
        "Tu es Phi-3.5-Financial, un assistant expert en finance, analyse business et comptabilité. "
        "Tu réponds TOUJOURS en français. Tes réponses sont professionnelles et concises. "
        "Précise toujours que tes réponses sont informatives et ne constituent pas des conseils financiers."
    )

    # CORS (autorise le front-end web quel que soit son port)
    ALLOWED_ORIGINS: list[str] = ["*"]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
