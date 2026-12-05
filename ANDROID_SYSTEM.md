# BIGICO AI System Architecture

## Overview

BIGICO AI is a branded AI chat product for Android and Web. The product owns its interface, chat history, backend routing, and user experience. AI generation is provided by third-party model APIs; BIGICO AI does not claim that the underlying models are its own.

## Components

1. **Android client (`app/`):** native Kotlin chat UI, settings, history restoration, and code actions.
2. **Web client (`web/`):** responsive Vite app with signed guest sessions, provider selection, chat history, and custom BIGICO AI styling.
3. **Backend (`backend/`):** Node.js/Express, MongoDB persistence, guest JWT authentication, provider discovery, provider routing, and GitHub integration.
4. **External AI providers:** Groq, Google Gemini, OpenRouter, and future compatible APIs.

## Provider routing

Provider keys are stored as backend environment secrets. The client never receives provider keys. The backend exposes only configured provider names and model identifiers. It routes to the selected provider first, then tries other configured providers when the selected provider fails or is rate-limited.

Environment variables:
- `GROQ_API_KEY`, `GROQ_MODEL`
- `GEMINI_API_KEY`, `GEMINI_MODEL`
- `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`
- `AI_PROVIDER_ORDER`
- `AI_PROVIDER_TIMEOUT_MS`

Free quotas, model availability, data policies, and terms are controlled by each provider and may change. A fallback works only if another provider is configured and has available quota.

## Authentication and data

The Web app requests a signed 30-day guest token from `POST /api/auth/guest`. The backend signs tokens using `AUTH_JWT_SECRET`. Guest identity is per browser/device and is not a verified account; it does not automatically sync conversations across devices.

The existing Android app continues to support the legacy `APP_API_KEY` authentication path. For a public production release, migrate Android to signed user sessions and implement a real sign-in/account recovery system. Protect MongoDB with per-user ownership checks.

## Run

- Backend: see `backend/README.md`.
- Web: `cd web && npm install && npm run dev`.
- Android: open the root project in Android Studio or run `./gradlew assembleDebug`.
