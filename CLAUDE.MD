# Project Instructions

You are building a small responsive web app for VMOTO.

## Tech stack
- Next.js (App Router)
- Tailwind CSS
- Firebase Authentication
  - Google sign-in
  - Email/password sign-in
- Voice pipeline (100% free): Web Speech API (STT) + Claude (LLM) + Kokoro TTS on Hugging Face Spaces
- TypeScript
- Security-first implementation

## Goal
Create a clean, modern, responsive interface that:
1. Lets the user sign in with Firebase
2. After login, shows a simple VMOTO voice-calling interface
3. Uses Web Speech API for speech-to-text, Claude for reasoning, and Kokoro (HF Spaces) for text-to-speech
4. Looks like a polished voice assistant / calling app
5. Works well on mobile and desktop

## UI requirements
- Minimal and premium look
- Responsive layout
- Clear call screen
- Large primary action button for launching a call
- Microphone / speaking / listening states
- Audio waveform or subtle voice indicator
- Simple connection status
- Error and loading states
- Smooth transitions
- No clutter
- Focus on usability and trust

## Functional requirements
- Firebase auth must be fully working
- Protect authenticated routes
- Redirect unauthenticated users to login
- Keep the voice flow simple and obvious
- Handle turn-based voice exchange (user speaks → app transcribes → Claude replies → Kokoro speaks)
- Handle loading, success, and error states cleanly

## Security requirements
- Never expose secrets in the client
- Use environment variables for all API keys
- Validate inputs before sending requests
- Protect private routes
- Follow secure Firebase auth patterns
- Keep API calls server-side when needed
- Do not hardcode sensitive data

## Development rules
- Build step by step
- Prefer simple, reliable solutions
- Use reusable components
- Keep code organized and readable
- If a feature is unclear, choose the safest implementation
- Do not add unnecessary complexity

## Deliverables
- Login page
- Authenticated dashboard
- Voice call screen
- Firebase auth setup
- Claude API integration (server-side)
- Kokoro TTS integration via Hugging Face Spaces
- Web Speech API integration for STT
- Responsive and production-ready UI

## Design direction
Think: modern voice assistant, premium SaaS, clean call center interface, elegant mobile-first experience.