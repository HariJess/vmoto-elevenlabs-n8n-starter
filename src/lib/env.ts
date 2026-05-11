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
  elevenLabsPublicAgentId: process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID ?? "",
};

export const serverEnv = {
  elevenLabs: {
    apiKey: () => required("ELEVENLABS_API_KEY", process.env.ELEVENLABS_API_KEY),
    agentId: () => required("ELEVENLABS_AGENT_ID", process.env.ELEVENLABS_AGENT_ID),
    /** Optional — pin the conversation to a specific (unpublished) agent branch. */
    branchId: (): string | null => process.env.ELEVENLABS_BRANCH_ID?.trim() || null,
  },
};

export function firebaseConfigured(): boolean {
  const f = publicEnv.firebase;
  return Boolean(f.apiKey && f.authDomain && f.projectId && f.appId);
}
