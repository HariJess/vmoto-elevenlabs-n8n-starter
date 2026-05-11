# VMOTO Voice

A premium, mobile-first voice-calling web app built with Next.js (App Router), TypeScript, Tailwind CSS, Firebase Authentication and ElevenLabs Conversational AI.

## Features

- Firebase Authentication (Google sign-in + email/password)
- Protected routes (unauthenticated users are redirected to `/login`)
- Premium voice-call screen with:
  - Animated waveform
  - Listening / speaking indicators
  - Mute toggle and live call timer
  - Connecting / connected / ending / error states
- Server-side ElevenLabs signed-URL flow — the API key never reaches the browser
- Hardened HTTP response headers (`X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, etc.)

## Tech stack

| Concern         | Choice                               |
| --------------- | ------------------------------------ |
| Framework       | Next.js 14 (App Router)              |
| Language        | TypeScript                           |
| Styling         | Tailwind CSS                         |
| Auth            | Firebase Authentication              |
| Voice           | ElevenLabs Conversational AI (`@elevenlabs/client`) |

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

| Variable | Where | Purpose |
| -------- | ----- | ------- |
| `NEXT_PUBLIC_FIREBASE_*` | Firebase console → Project settings → Your apps | Web SDK config |
| `ELEVENLABS_API_KEY` | ElevenLabs → Profile → API Keys | **Server-side only.** Never exposed to the browser. |
| `ELEVENLABS_AGENT_ID` | ElevenLabs → Conversational AI → Agent | Identifies which agent to call |
| `NEXT_PUBLIC_ELEVENLABS_AGENT_ID` | optional | If your agent is fully public, this allows a fallback without a signed URL |

In the Firebase console, enable **Google** and **Email/Password** sign-in providers under *Authentication → Sign-in method*.

### 3. Run the dev server

```bash
npm run dev
```

Open <http://localhost:3000>. You will be redirected to `/login`, and after signing in to `/call`.

## Project structure

```
src/
├── app/
│   ├── api/elevenlabs/signed-url/route.ts   server-only ElevenLabs token exchange
│   ├── call/page.tsx                        protected voice-call screen
│   ├── login/page.tsx                       Google + email/password sign-in
│   ├── layout.tsx, globals.css, page.tsx
├── components/
│   ├── AuthGuard.tsx, LoadingScreen.tsx
│   ├── VoiceCallScreen.tsx, Waveform.tsx, CallTimer.tsx
│   ├── icons.tsx, GoogleIcon.tsx
│   └── ui/Button.tsx, Input.tsx, Logo.tsx
└── lib/
    ├── env.ts                                runtime env helpers
    ├── firebase/client.ts                    lazy Firebase client init
    ├── firebase/auth-context.tsx             React auth provider
    └── elevenlabs/useVoiceCall.ts            voice-session hook
```

## Security notes

- The ElevenLabs **API key is server-side only**. The browser calls `/api/elevenlabs/signed-url`, which exchanges the key for a short-lived signed URL.
- Authentication state is observed client-side via Firebase; protected pages render `<AuthGuard>` which redirects unauthenticated users to `/login`.
- Strong default HTTP headers are configured in `next.config.mjs`.
- Microphone permission is requested only when the user explicitly starts a call.
- No secrets are baked into the bundle — only `NEXT_PUBLIC_*` variables (Firebase public config) ship to the client.

## Scripts

| Script | Purpose |
| ------ | ------- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript noEmit check |

## Customising the agent

The voice flow lives in two files:

- `src/lib/elevenlabs/useVoiceCall.ts` – owns the session lifecycle.
- `src/components/VoiceCallScreen.tsx` – owns the UI states.

Adjust the agent in the ElevenLabs dashboard — no code change required.
