# BIGICO AI Android App

The Android client is a native Kotlin app in `app/`. It connects to the BIGICO AI backend for chat, conversation history, memory, and code workflows.

AI inference is performed by third-party hosted APIs configured on the backend (Groq, Google Gemini, OpenRouter, or other future providers). The APK does not contain or run llama.cpp and does not package GGUF model weights.

## Build

Use Android Studio or the repository's GitHub Actions workflow:

```bash
./gradlew --no-daemon assembleDebug
```

The debug APK is written to `app/build/outputs/apk/debug/app-debug.apk`.

## Configure

Open Settings in the app and set the HTTPS BIGICO AI backend URL and the legacy app-to-backend key. Third-party provider API keys must be configured only in the backend environment, never in the APK.
