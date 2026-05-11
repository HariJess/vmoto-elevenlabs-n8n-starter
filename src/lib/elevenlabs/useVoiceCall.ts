"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CallStatus = "idle" | "connecting" | "connected" | "ending" | "error";
export type CallMode = "listening" | "speaking";

interface UseVoiceCallReturn {
  status: CallStatus;
  mode: CallMode;
  isMuted: boolean;
  error: string | null;
  startedAt: number | null;
  start: () => Promise<void>;
  stop: () => Promise<void>;
  toggleMute: () => void;
}

interface ConversationInstance {
  endSession: () => Promise<void>;
  setMicMuted?: (muted: boolean) => void;
  setVolume?: (opts: { volume: number }) => void;
}

interface ConversationCtor {
  startSession: (opts: Record<string, unknown>) => Promise<ConversationInstance>;
}

interface DisconnectDetails {
  reason: "user" | "agent" | "error";
  message?: string;
  closeCode?: number;
  closeReason?: string;
}

const DEV = process.env.NODE_ENV !== "production";

function diagnoseDisconnect(d: DisconnectDetails): string {
  const code = d.closeCode;
  const text = d.closeReason ?? d.message;

  if (code === 1008 || code === 4001 || code === 4003) {
    return "Authentication refused by ElevenLabs. Check that your API key is valid and that the agent's authentication setting matches the flow you're using.";
  }
  if (code === 1011) {
    return "The agent crashed on start. The most common cause is a misconfigured tool/webhook — e.g. an n8n URL that ElevenLabs cannot reach (localhost, wrong path, auth missing).";
  }
  if (code === 1006) {
    return "The connection dropped abnormally before the agent could respond. Check your network and the agent's tools/webhooks.";
  }
  if (d.reason === "agent") {
    return `The agent closed the connection${text ? `: ${text}` : ""}${code ? ` (code ${code})` : ""}.`;
  }
  return text ?? "The voice session ended unexpectedly.";
}

function humanizeStartError(raw: string): string {
  if (/Permission|NotAllowed|denied/i.test(raw)) {
    return "Microphone permission is required to start a call.";
  }
  if (/WebSocket.*(CLOSING|CLOSED)/i.test(raw)) {
    return "The ElevenLabs agent closed the connection before it could speak. Most common cause: an agent tool (n8n webhook) that isn't reachable from ElevenLabs' servers. Open your agent in the ElevenLabs dashboard and verify every tool URL is publicly reachable (no localhost, no private VPN).";
  }
  return raw;
}

/**
 * Thin wrapper around @elevenlabs/client's Conversation API.
 * - Asks the browser for mic permission
 * - Fetches a signed URL from /api/elevenlabs/signed-url (server-side key)
 * - Exposes mode (listening/speaking), status, and controls
 *
 * Falls back to NEXT_PUBLIC_ELEVENLABS_AGENT_ID if the signed-URL flow is
 * not configured (only safe for fully public agents).
 */
export function useVoiceCall(): UseVoiceCallReturn {
  const [status, setStatus] = useState<CallStatus>("idle");
  const [mode, setMode] = useState<CallMode>("listening");
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);

  const convoRef = useRef<ConversationInstance | null>(null);

  const cleanup = useCallback(() => {
    convoRef.current = null;
    setMode("listening");
    setStartedAt(null);
    setIsMuted(false);
  }, []);

  const stop = useCallback(async () => {
    if (!convoRef.current) {
      setStatus("idle");
      cleanup();
      return;
    }
    setStatus("ending");
    try {
      await convoRef.current.endSession();
    } catch {
      // ignore – we are tearing down anyway
    }
    cleanup();
    setStatus("idle");
  }, [cleanup]);

  const start = useCallback(async () => {
    setError(null);
    setStatus("connecting");
    try {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        throw new Error("Microphone access is not available in this browser.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // We only needed the permission; the SDK will manage its own track.
      stream.getTracks().forEach((t) => t.stop());

      const mod = await import("@elevenlabs/client");
      const Conversation = (mod as unknown as { Conversation: ConversationCtor }).Conversation;
      if (!Conversation) {
        throw new Error("ElevenLabs SDK is not available.");
      }

      const publicAgentId = process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID ?? "";

      let sessionOpts: Record<string, unknown>;
      try {
        const res = await fetch("/api/elevenlabs/signed-url", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as { signedUrl?: string };
          if (!data.signedUrl) throw new Error("Missing signed URL");
          sessionOpts = { signedUrl: data.signedUrl };
        } else if (publicAgentId) {
          sessionOpts = { agentId: publicAgentId };
        } else {
          const detail = await res.json().catch(() => ({}));
          throw new Error(
            (detail as { error?: string }).error ?? "Could not get a signed URL for the agent."
          );
        }
      } catch (e) {
        if (publicAgentId) {
          sessionOpts = { agentId: publicAgentId };
        } else {
          throw e;
        }
      }

      const conversation = await Conversation.startSession({
        ...sessionOpts,
        onConnect: () => {
          if (DEV) console.log("[ElevenLabs] connected");
          setStatus("connected");
          setStartedAt(Date.now());
        },
        onDisconnect: (details: DisconnectDetails) => {
          if (DEV) console.log("[ElevenLabs] disconnect", details);
          if (details?.reason && details.reason !== "user") {
            setError(diagnoseDisconnect(details));
            setStatus("error");
          } else {
            setStatus("idle");
          }
          cleanup();
        },
        onError: (message: string, context?: unknown) => {
          if (DEV) console.error("[ElevenLabs] error", message, context);
          setError(message || "Voice session error.");
          setStatus("error");
        },
        onModeChange: (m: { mode?: string }) => {
          if (m?.mode === "speaking" || m?.mode === "listening") {
            setMode(m.mode);
          }
        },
      });

      convoRef.current = conversation;
    } catch (err) {
      const raw =
        err instanceof Error ? err.message : "Could not start the voice session.";
      if (DEV) console.error("[ElevenLabs] start failed", err);
      setError(humanizeStartError(raw));
      setStatus("error");
      cleanup();
    }
  }, [cleanup]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      try {
        convoRef.current?.setMicMuted?.(next);
      } catch {
        // SDK may not support; UI state is still useful as a visual cue.
      }
      return next;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (convoRef.current) {
        convoRef.current.endSession().catch(() => undefined);
        convoRef.current = null;
      }
    };
  }, []);

  return { status, mode, isMuted, error, startedAt, start, stop, toggleMute };
}
