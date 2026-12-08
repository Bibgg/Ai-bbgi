# BIGICO AI

**A multi-provider AI chat platform for Web and Android.**

BIGICO AI owns the product experience, chat interface, conversation history, backend routing, and brand. Model inference is supplied by third-party AI providers through server-side APIs. BIGICO AI does not claim to own or train the underlying models.

## Architecture

- `web/`: responsive Vite web client
- `app/`: native Android client
- `backend/`: Node.js API, MongoDB chat history, guest auth, provider router
- `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`: provider secrets configured on the backend only

## Run the web app

```bash
cd web
npm install
npm run dev
```

Configure the backend URL in the web app settings. The web app creates a signed guest session and never asks for provider API keys.

## Run the backend

See [backend/README.md](backend/README.md) and [backend/.env.example](backend/.env.example).

## Android

Open the repository in Android Studio and use the existing native Android module. Configure the BIGICO AI backend URL and legacy app key in Settings. The Android chat now calls the server-side multi-provider router; it no longer starts llama.cpp or loads GGUF models.

## Important

Free-tier quotas, model availability, provider terms, and data policies change. Configure multiple providers for fallback, monitor usage, and never put provider API keys in the client app or public repository.
