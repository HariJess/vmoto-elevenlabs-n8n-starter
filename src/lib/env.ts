function required(name: string, value: string | undefined): string {
  if (!value || value.length === 0) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const publicEnv = {
  firebase: {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
  },
};

export const serverEnv = {
  anthropic: {
    apiKey: () => required("ANTHROPIC_API_KEY", process.env.ANTHROPIC_API_KEY),
    model: () => process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6",
  },
  huggingface: {
    // Accepts either a full URL ("https://user-space.hf.space") or a Space ID ("User/space-name").
    // @gradio/client resolves both.
    kokoroSpace: () =>
      required(
        "HF_KOKORO_SPACE",
        process.env.HF_KOKORO_SPACE ?? process.env.HF_SPACE_ID ?? process.env.HF_SPACE_URL
      ),
    token: () => process.env.HF_API_TOKEN ?? "",
  },
};

export function firebaseConfigured(): boolean {
  const f = publicEnv.firebase;
  return Boolean(f.apiKey && f.authDomain && f.projectId && f.appId);
}
