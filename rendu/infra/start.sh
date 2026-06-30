#!/bin/bash
# Lance le backend TechCorp AI en une commande
# Usage : ./start.sh

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "=== TechCorp AI — Backend ==="

# Vérifier Ollama
if ! command -v ollama &>/dev/null; then
    echo "[ERREUR] Ollama non installé. Installez-le : https://ollama.com/download"
    exit 1
fi

# Vérifier que Ollama tourne
if ! curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "[INFO] Démarrage d'Ollama en arrière-plan..."
    ollama serve &
    sleep 3
fi

# Créer/mettre à jour le modèle depuis le Modelfile
MODELFILE="../../ollama_server/Modelfile"
if [ -f "$MODELFILE" ]; then
    echo "[INFO] Création du modèle phi3.5-financial..."
    ollama create phi3.5-financial -f "$MODELFILE"
else
    echo "[INFO] Modelfile introuvable, utilisation de phi3.5 par défaut"
    # Fallback : s'assurer que phi3.5 est téléchargé
    ollama pull phi3.5
    # Mettre à jour le modèle dans .env
    echo "OLLAMA_MODEL=phi3.5" > .env
fi

# Installer les dépendances Python si nécessaire
if ! python3 -c "import fastapi" &>/dev/null; then
    echo "[INFO] Installation des dépendances..."
    pip3 install -r requirements.txt
fi

echo ""
echo "[OK] Serveur démarré sur http://0.0.0.0:8000"
echo "[OK] Docs : http://localhost:8000/docs"
echo "[OK] Health : http://localhost:8000/api/health"
echo ""

# Lancer le backend
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
