# VMOTO Voice

A premium, mobile-first voice-calling web app built with Next.js (App Router), TypeScript, Tailwind CSS, Firebase Authentication and a fully free voice stack (Claude + Kokoro TTS + Web Speech API).

## Features

- Firebase Authentication (Google sign-in + email/password)
- Protected routes (unauthenticated users are redirected to `/login`)
- Premium voice-call screen with:
  - Animated waveform
  - Listening / speaking indicators
  - Mute toggle and live call timer
  - Connecting / connected / ending / error states
- 100% free voice pipeline:
  - Browser-native STT (Web Speech API)
  - Claude for reasoning
  - Kokoro TTS hosted on Hugging Face Spaces (free forever)
- Server-side Claude API — the key never reaches the browser
- Hardened HTTP response headers (`X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, etc.)

## Tech stack

| Concern      | Choice                                                    |
| ------------ | --------------------------------------------------------- |
| Framework    | Next.js 15 (App Router)                                   |
| Language     | TypeScript                                                |
| Styling      | Tailwind CSS                                              |
| Auth         | Firebase Authentication                                   |
| LLM          | Claude (Anthropic API) via `@anthropic-ai/sdk`            |
| Speech-to-Text | Web Speech API (browser-native, free)                   |
| Text-to-Speech | Kokoro TTS on Hugging Face Spaces (free forever)        |
| Hosting      | Vercel                                                    |

## Getting started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

| Variable | Where | Purpose |
| -------- | ----- | ------- |
| `NEXT_PUBLIC_FIREBASE_*` | Firebase console → Project settings → Your apps | Web SDK config |
| `ANTHROPIC_API_KEY` | console.anthropic.com → API Keys | **Server-side only.** Never exposed to the browser. |
| `ANTHROPIC_MODEL` | e.g. `claude-sonnet-4-6` | Optional. Defaults to `claude-sonnet-4-6`. |
| `HF_SPACE_URL` | Your Hugging Face Kokoro Space URL | e.g. `https://user-vmoto-kokoro-tts.hf.space` |
| `HF_API_TOKEN` | huggingface.co/settings/tokens | Optional for public Spaces. |

In the Firebase console, enable **Google** and **Email/Password** sign-in providers under *Authentication → Sign-in method*.

### 3. Run the dev server

```bash
pnpm dev
```

Open <http://localhost:3000>. You will be redirected to `/login`, and after signing in to `/call`.

## Project structure

```
src/
├── app/
│   ├── api/chat/route.ts                    Claude API endpoint
│   ├── call/page.tsx                        protected voice-call screen
│   ├── login/page.tsx                       Google + email/password sign-in
│   ├── layout.tsx, globals.css, page.tsx
├── components/
│   ├── AuthGuard.tsx, LoadingScreen.tsx
│   ├── VoiceCallScreen.tsx, SonarRing.tsx, CallTimer.tsx
│   ├── icons.tsx, GoogleIcon.tsx
│   └── ui/Button.tsx, Input.tsx, Logo.tsx
├── data/
│   └── cv-data.json                          knowledge base for RAG
└── lib/
    ├── env.ts                                runtime env helpers
    ├── anthropic/client.ts                   Claude SDK singleton
    ├── firebase/client.ts                    lazy Firebase client init
    ├── firebase/auth-context.tsx             React auth provider
    └── voice/useVoiceCall.ts                 voice-session hook (WIP)
```

## Security notes

- The Claude **API key is server-side only**. The browser calls `/api/chat`, which forwards the request with the server-side key.
- Authentication state is observed client-side via Firebase; protected pages render `<AuthGuard>` which redirects unauthenticated users to `/login`.
- Strong default HTTP headers are configured in `next.config.mjs`.
- Microphone permission is requested only when the user explicitly starts a call.
- No secrets are baked into the bundle — only `NEXT_PUBLIC_*` variables (Firebase public config) ship to the client.

## Scripts

| Script | Purpose |
| ------ | ------- |
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript noEmit check |

## Customising the assistant

The voice flow lives in these files:

- `src/lib/voice/useVoiceCall.ts` – owns the session lifecycle (STT + TTS orchestration).
- `src/lib/anthropic/client.ts` – Claude SDK client.
- `src/app/api/chat/route.ts` – Claude endpoint (system prompt configurable).
- `src/components/VoiceCallScreen.tsx` – owns the UI states.
