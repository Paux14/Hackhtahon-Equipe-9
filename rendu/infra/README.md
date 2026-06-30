# TechCorp AI — Backend INFRA

Backend FastAPI servant Phi-3.5-Financial via Ollama.

## Lancement rapide (1 commande)

```bash
cd rendu/infra
chmod +x start.sh
./start.sh
```

Le script installe les dépendances, crée le modèle Ollama et lance le serveur.

---

## Lancement manuel

```bash
# 1. Installer les dépendances
pip3 install -r requirements.txt

# 2. Lancer Ollama
ollama serve                                              # dans un terminal
ollama create phi3.5-financial -f ../../ollama_server/Modelfile  # dans un autre

# 3. Lancer le backend
cd rendu/infra
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

---

## Routes API

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/health` | État du serveur + Ollama |
| GET | `/api/models` | Modèles installés dans Ollama |
| POST | `/api/chat` | Chat complet (JSON) |
| POST | `/api/chat/stream` | Chat streamé (SSE) |
| GET | `/docs` | Swagger UI interactif |

---

## Exemple — Chat

```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages": [{"role": "user", "content": "Analyse le titre AAPL"}]}'
```

Réponse :
```json
{
  "content": "Apple Inc. (AAPL) est...",
  "model": "phi3.5-financial",
  "prompt_tokens": 45,
  "completion_tokens": 312,
  "total_tokens": 357
}
```

---

## Exemple — Streaming (JavaScript)

```javascript
const res = await fetch("http://localhost:8000/api/chat/stream", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    messages: [{ role: "user", content: "Analyse AAPL" }]
  })
});

const reader = res.body.getReader();
const decoder = new TextDecoder();
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  const lines = decoder.decode(value).split("\n");
  for (const line of lines) {
    if (line.startsWith("data: ")) {
      const token = line.slice(6);
      if (token === "[DONE]") return;
      document.getElementById("output").innerText += token;
    }
  }
}
```

---

## URL pour l'équipe DEV WEB

```
Backend  : http://localhost:8000
Chat     : POST http://localhost:8000/api/chat
Stream   : POST http://localhost:8000/api/chat/stream
Health   : GET  http://localhost:8000/api/health
```

CORS configuré pour accepter toutes les origines.

---

## Structure

```
rendu/infra/
├── main.py               # Application FastAPI
├── config.py             # Configuration (Ollama URL, modèle, etc.)
├── routers/
│   ├── chat.py           # POST /api/chat et /api/chat/stream
│   └── health.py         # GET /api/health et /api/models
├── services/
│   └── ollama_service.py # Client Ollama (chat + streaming)
├── requirements.txt
├── start.sh              # Script de lancement unique
└── README.md
```
