"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  getSpeechRecognitionCtor,
  type SpeechRecognitionInstance,
} from "@/lib/voice/speech-types";

export type CallStatus = "idle" | "connecting" | "connected" | "ending" | "error";
export type CallMode = "listening" | "speaking";

interface Message {
  role: "user" | "assistant";
  content: string;
}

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

const RECOGNITION_LANG = "fr-FR";
const TTS_VOICE = "ff_siwis";

export function useVoiceCall(): UseVoiceCallReturn {
  const [status, setStatus] = useState<CallStatus>("idle");
  const [mode, setMode] = useState<CallMode>("listening");
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const messagesRef = useRef<Message[]>([]);
  const isActiveRef = useRef(false);
  const isProcessingRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const transcriptRef = useRef("");
  const mutedRef = useRef(false);

  const stopRecognitionSilently = useCallback(() => {
    const rec = recognitionRef.current;
    if (!rec) return;
    try {
      rec.abort();
    } catch {
      // ignore
    }
  }, []);

  const startRecognitionSilently = useCallback(() => {
    const rec = recognitionRef.current;
    if (!rec) return;
    try {
      rec.start();
    } catch {
      // already running or not ready — safe to ignore
    }
  }, []);

  const cleanupAll = useCallback(() => {
    isActiveRef.current = false;
    isProcessingRef.current = false;

    stopRecognitionSilently();
    recognitionRef.current = null;

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }

    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }

    messagesRef.current = [];
    transcriptRef.current = "";
    mutedRef.current = false;

    setMode("listening");
    setIsMuted(false);
    setStartedAt(null);
  }, [stopRecognitionSilently]);

  const failWith = useCallback(
    (message: string) => {
      setError(message);
      setStatus("error");
      cleanupAll();
    },
    [cleanupAll]
  );

  const processUtterance = useCallback(
    async (transcript: string) => {
      if (!isActiveRef.current) return;

      isProcessingRef.current = true;
      setMode("speaking");

      messagesRef.current.push({ role: "user", content: transcript });

      abortRef.current?.abort();
      abortRef.current = new AbortController();
      const signal = abortRef.current.signal;

      // 1) Ask Claude
      let reply = "";
      try {
        const chatRes = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal,
          body: JSON.stringify({
            messages: messagesRef.current,
          }),
        });

        if (!chatRes.ok) {
          const errBody = await chatRes.json().catch(() => ({}));
          throw new Error(
            (errBody as { error?: string }).error ?? `Claude API returned ${chatRes.status}`
          );
        }

        const data = (await chatRes.json()) as { reply?: string };
        reply = (data.reply ?? "").trim();

        if (!reply) {
          throw new Error("Claude returned an empty reply.");
        }

        messagesRef.current.push({ role: "assistant", content: reply });
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        failWith(`Claude: ${(err as Error).message}`);
        return;
      }

      if (!isActiveRef.current) return;

      // 2) Ask Kokoro for audio
      let audioBlob: Blob;
      try {
        const ttsRes = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal,
          body: JSON.stringify({ text: reply, voice: TTS_VOICE }),
        });

        if (!ttsRes.ok) {
          const errBody = await ttsRes.json().catch(() => ({}));
          throw new Error(
            (errBody as { error?: string }).error ?? `Kokoro TTS returned ${ttsRes.status}`
          );
        }

        audioBlob = await ttsRes.blob();
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        failWith(`Voix Kokoro: ${(err as Error).message}`);
        return;
      }

      if (!isActiveRef.current) return;

      // 3) Play audio
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      const cleanupAfterPlayback = () => {
        URL.revokeObjectURL(audioUrl);
        if (audioRef.current === audio) {
          audioRef.current = null;
        }
        isProcessingRef.current = false;

        if (!isActiveRef.current) return;

        setMode("listening");
        if (!mutedRef.current) {
          startRecognitionSilently();
        }
      };

      audio.onended = cleanupAfterPlayback;
      audio.onerror = cleanupAfterPlayback;

      try {
        await audio.play();
      } catch {
        // Autoplay blocked or aborted — reset state so user can try again
        cleanupAfterPlayback();
      }
    },
    [failWith, startRecognitionSilently]
  );

  const start = useCallback(async () => {
    setError(null);
    setStatus("connecting");

    const RecognitionCtor = getSpeechRecognitionCtor();
    if (!RecognitionCtor) {
      failWith(
        "Ton navigateur ne supporte pas la reconnaissance vocale. Utilise Chrome, Edge ou Safari."
      );
      return;
    }

    // Ask microphone permission upfront to fail fast if refused.
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Microphone access is not available.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
    } catch (err) {
      const raw = err instanceof Error ? err.message : "";
      const message =
        /Permission|NotAllowed|denied/i.test(raw)
          ? "L'accès au microphone est requis pour démarrer un appel."
          : "Impossible d'accéder au microphone.";
      failWith(message);
      return;
    }

    const recognition = new RecognitionCtor();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = RECOGNITION_LANG;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      transcriptRef.current = transcript;
    };

    recognition.onerror = (event) => {
      if (event.error === "no-speech" || event.error === "aborted") {
        return;
      }
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        failWith("L'accès au microphone a été refusé.");
        return;
      }
      failWith(`Reconnaissance vocale : ${event.error}`);
    };

    recognition.onend = () => {
      const transcript = transcriptRef.current.trim();
      transcriptRef.current = "";

      if (!isActiveRef.current || mutedRef.current) return;

      if (transcript && !isProcessingRef.current) {
        void processUtterance(transcript);
        return;
      }

      // Empty result — keep listening if we're still idle
      if (!isProcessingRef.current) {
        startRecognitionSilently();
      }
    };

    recognitionRef.current = recognition;
    isActiveRef.current = true;

    setStatus("connected");
    setMode("listening");
    setStartedAt(Date.now());

    startRecognitionSilently();
  }, [failWith, processUtterance, startRecognitionSilently]);

  const stop = useCallback(async () => {
    if (status === "idle") return;
    setStatus("ending");
    cleanupAll();
    setStatus("idle");
  }, [cleanupAll, status]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      mutedRef.current = next;

      if (next) {
        stopRecognitionSilently();
      } else if (isActiveRef.current && !isProcessingRef.current) {
        startRecognitionSilently();
      }
      return next;
    });
  }, [startRecognitionSilently, stopRecognitionSilently]);

  useEffect(() => {
    return () => {
      cleanupAll();
    };
  }, [cleanupAll]);

  return { status, mode, isMuted, error, startedAt, start, stop, toggleMute };
}
