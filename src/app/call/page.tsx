"use client";

import { AuthGuard } from "@/components/AuthGuard";
import { VoiceCallScreen } from "@/components/VoiceCallScreen";

export default function CallPage() {
  return (
    <AuthGuard>
      <VoiceCallScreen />
    </AuthGuard>
  );
}
