# BIGICO AI Backend

Node.js 22 + Express + Mongoose backend for BIGICO AI. AI inference is provided by third-party hosted APIs; this backend does not run or download local models.

## Local run

```bash
cd backend
cp .env.example .env
npm install
npm run check
npm start
```

Set `MONGODB_URI`, `AUTH_JWT_SECRET` (a long random secret), and at least one provider API key before using chat. `APP_API_KEY` is retained for the existing Android client. Browser clients use short-lived signed guest tokens and do not receive provider keys or the Android app key.

## Third-party AI providers

Add provider keys as backend environment secrets only:

- `GROQ_API_KEY` / `GROQ_MODEL` (also set `ENABLE_GROQ_PROVIDER=true`; disabled by default because this API may be billable)
- `GEMINI_API_KEY` / `GEMINI_MODEL`
- `OPENROUTER_API_KEY` / `OPENROUTER_MODEL`

Default routing order is `openrouter,gemini,groq`; change `AI_PROVIDER_ORDER` to reorder it. Groq is excluded unless `ENABLE_GROQ_PROVIDER=true` is explicitly set. If the selected provider is unavailable or rate-limited, BIGICO AI tries the next configured provider. The API response identifies the actual provider and model. Client requests cannot supply arbitrary model IDs, so the backend owner controls which models may incur usage.

Free-tier availability, quotas, model IDs, and terms are controlled by each provider and can change without notice. A fallback is only possible when another provider key is configured and has remaining quota. Do not promise uninterrupted free access.

## Render deployment

Create a Node web service with root directory `backend`, build command `npm install`, start command `npm start`, and health check `/health`. Or use `render.yaml`.

Set:
- `MONGODB_URI`: MongoDB Atlas connection string
- `AUTH_JWT_SECRET`: long random signing secret (at least 32 random bytes)
- `APP_API_KEY`: legacy Android app-to-backend key
- At least one of `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`
- `CORS_ORIGINS`: comma-separated exact production web origins

Keep provider keys out of GitHub, Android builds, browser storage, and logs.

## API

- `POST /api/auth/guest` body: `{ "clientId": "stable-random-device-id" }` — returns a signed guest token (30-day expiry)
- All other `/api/*` routes require a bearer token. Existing Android builds may still use `APP_API_KEY`.
- `GET /api/models` — lists only providers configured on the server
- `POST /api/chat` body: `{ "message": "...", "sessionId": "...", "provider": "auto|groq|gemini|openrouter" }`
- `POST /api/sessions`, `GET /api/sessions`
- `GET /api/sessions/:sessionId/messages`, `POST /api/sessions/:sessionId/messages`
- `GET /api/memory`, `PUT /api/memory`
- `GET /api/code`, `POST /api/code`
- `POST /api/github/push`
- `GET /health` (public status; provider names/models only, never secrets)

Guest workspaces are anonymous device identities, not verified user accounts. Add a real sign-in provider before relying on cross-device identity or account recovery.
