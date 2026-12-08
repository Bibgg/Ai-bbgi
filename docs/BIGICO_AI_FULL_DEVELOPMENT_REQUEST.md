# BIGICO AI — Full Product Development Request

Repository: `Bibgg/Ai-bbgi`
PR: #3
Branch: `feature/puterjs-bigico-ai`
Platforms: Android and Web

## Objective
Build BIGICO AI as a premium, secure, multi-model AI assistant. Hosted AI providers must be called through the central backend. Ordinary users must never enter API keys, backend URLs, localhost addresses, or database settings.

## Product experience
1. Users sign in.
2. Users start conversations immediately.
3. Conversation history persists and syncs across Android and Web.
4. Available AI capabilities are clearly shown and genuinely functional.
5. No fake buttons, sample responses presented as real AI, or misleading capability claims.

## Premium UI
- Modern, responsive, mobile-first design with consistent BIGICO AI branding.
- Premium dark theme, elegant violet/teal accents, accessible contrast.
- Conversation sidebar/history, new chat, polished message bubbles, composer, code formatting.
- Loading, empty, offline, rate-limit, and error states.
- Lightweight animations suitable for modest Android devices.
- Keep Android and Web behavior consistent.

## Hosted multi-model AI
Build modular server-side integrations for:
- Google Gemini.
- OpenRouter and compatible hosted open-weight models.
- Optional providers such as Groq only when explicitly enabled and cost/terms are understood.

Requirements:
- Keep provider credentials exclusively in server-side environment variables.
- Never bundle provider secrets in Android or Web builds.
- Provider/model capability metadata and availability checks.
- Configurable model selection and routing.
- Automatic fallback for eligible transient provider failures.
- Respect provider rate limits, usage terms, and pricing.
- Do not label a model or capability free unless current limits and terms have been verified.

## Authentication and accounts
- Implement real account authentication and secure session handling.
- Guest access may be offered only as a clearly defined optional mode.
- Use server-side authorization on every user-specific resource.
- Keep each user's data isolated.
- Do not claim Google sign-in or any other login method works until tested end-to-end.

## Chat and history
- Create, rename, delete, and restore conversations.
- Persist messages in MongoDB and sync between Android and Web.
- Initial configurable target: 50 conversations per user.
- Conversation message length/retention must be configurable independently from conversation count.
- Never silently delete user data; explain limits and deletion behavior.
- Preserve existing database name and existing data unless a deliberate migration is reviewed and approved.

## Image understanding
- Android camera/gallery and Web image selection.
- Preview before sending, upload progress, cancel/retry, and clear errors.
- Route only to models that support vision.
- Validate MIME type, actual file content, and size on the backend.
- Store files securely and use access-controlled URLs.
- Explain unsupported image formats and model limitations.

## Voice
- Add speech-to-text and text-to-speech using compatible hosted services.
- Microphone permission flow, start/stop controls, playback controls, language support where available.
- Display recording and privacy indicators.
- Handle network failures and usage limits honestly.
- Do not record or retain audio without clear user consent.

## PDFs and files
- PDF upload, extraction, summarization, and question answering.
- Support selected text/code document formats.
- Validate file type and size server-side.
- Process files safely; prevent path traversal and unsafe content execution.
- Clearly report scanned PDFs or unsupported formats when OCR is unavailable.

## Coding assistant
- Explain, generate, review, and debug code.
- Support common programming languages.
- Syntax-highlighted code blocks and copy controls.
- Preserve whitespace and formatting.
- Never execute user-submitted code on the production backend without a separate sandboxed execution design.

## Web search
- Integrate a real search provider.
- Show source titles and clickable links.
- Cite sourced claims and distinguish retrieved facts from model-generated content.
- Show search failure or unavailable status rather than inventing sources.

## Tools and integrations
- Design a modular, permissioned tool/MCP integration layer for future GitHub, file, productivity, and automation integrations.
- Require explicit user authorization for connected accounts and consequential actions.
- Show which tool is being used and what data/action it accesses.
- Do not advertise integrations until implemented and tested.

## Backend and data
The backend is the central gateway for authentication, model routing, chat, history, uploads, tools, usage limits, and audit/error handling.
- Use MongoDB for persistent user and conversation data.
- Keep secrets in deployment environment variables/secret storage.
- Configure production CORS allowlists, HTTPS, request validation, rate limits, and safe logging.
- Use a verified production API endpoint; do not assume a placeholder or unverified hosting URL is live.
- Do not expose internal configuration controls to ordinary users.

## Security and privacy
- Secure authentication and token lifecycle.
- Per-user authorization and data isolation.
- Input validation and rate limiting.
- Secure upload validation and storage.
- HTTPS in production.
- No credentials, tokens, or sensitive prompts in logs.
- Define retention and deletion behavior.
- Do not claim end-to-end encryption unless it is implemented and independently verified.

## Delivery phases
### Phase 1 — Stable foundation
- Complete and verify premium Android/Web UI.
- Remove ordinary-user backend URL/API key configuration.
- Verify real authentication and persistent chat.
- Verify a hosted provider request against a deployed backend.
- Pass Web/backend checks and Android APK build.

### Phase 2 — Models and files
- Gemini and additional hosted model integrations.
- Provider fallback and model capability checks.
- Image understanding, PDF and file processing.

### Phase 3 — Advanced assistant
- Voice conversations.
- Coding assistant.
- Web search with citations.

### Phase 4 — Connected tools
- Permissioned MCP/tool integrations.
- Usage management and production security audit.

## Required validation and acceptance
For each phase:
1. Audit existing code and preserve working features.
2. Implement real functionality, not placeholders.
3. Run relevant unit/integration checks.
4. Run Web production build and backend syntax/API tests.
5. Build Android APK and inspect CI logs.
6. Test real backend connectivity and cross-device history where applicable.
7. Record unimplemented features and deployment prerequisites honestly.

Do not mark a feature complete unless its tests pass. Do not claim the service is live unless the deployed endpoint has been checked. Work only in this existing repository/PR branch; do not create another repository or branch. Do not merge PR #3 without explicit approval.

**Priority:** Deliver a stable, secure foundation first. Never replace working functionality with dummy implementations.
