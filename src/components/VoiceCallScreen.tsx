"use client";

import clsx from "clsx";
import { useMemo } from "react";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { SonarRing } from "@/components/SonarRing";
import { CallTimer } from "@/components/CallTimer";
import {
  EndCallIcon,
  LogoutIcon,
  MicIcon,
  MicOffIcon,
  PhoneIcon,
  SparkIcon,
} from "@/components/icons";
import { useVoiceCall } from "@/lib/elevenlabs/useVoiceCall";
import { useAuth } from "@/lib/firebase/auth-context";

function StatusPill({
  status,
  mode,
}: {
  status: ReturnType<typeof useVoiceCall>["status"];
  mode: ReturnType<typeof useVoiceCall>["mode"];
}) {
  const { dot, label } = useMemo(() => {
    switch (status) {
      case "idle":
        return { dot: "bg-white/30", label: "Ready" };
      case "connecting":
        return { dot: "bg-amber-300 animate-pulse", label: "Connecting…" };
      case "ending":
        return { dot: "bg-white/40 animate-pulse", label: "Ending…" };
      case "error":
        return { dot: "bg-rose-400", label: "Error" };
      case "connected":
        return {
          dot: "bg-emerald-300",
          label: mode === "speaking" ? "VMOTO is speaking" : "Listening to you",
        };
      default:
        return { dot: "bg-white/30", label: "" };
    }
  }, [status, mode]);

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white/80">
      <span className={clsx("h-1.5 w-1.5 rounded-full", dot)} />
      <span>{label}</span>
    </div>
  );
}

export function VoiceCallScreen() {
  const { user, signOut } = useAuth();
  const call = useVoiceCall();

  const isLive = call.status === "connected";
  const isBusy = call.status === "connecting" || call.status === "ending";
  const speaking = isLive && call.mode === "speaking";

  const greeting = useMemo(() => {
    const name =
      user?.displayName?.split(" ")[0] ??
      user?.email?.split("@")[0] ??
      "there";
    return name;
  }, [user]);

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-10 pt-6 sm:max-w-lg md:max-w-xl">
      <header className="flex items-center justify-between">
        <Logo />
        <button
          type="button"
          onClick={() => signOut()}
          className="inline-flex h-9 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 text-xs text-white/70 transition hover:bg-white/[0.08]"
          aria-label="Sign out"
        >
          <LogoutIcon className="h-4 w-4" />
          Sign out
        </button>
      </header>

      <section className="mt-10 text-center">
        <p className="text-[11px] uppercase tracking-[0.32em] text-white/40">
          Voice Assistant
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-gradient sm:text-5xl">
          Hi {greeting}.
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-white/55">
          {isLive
            ? "You're live with the VMOTO assistant. Speak naturally — it listens and responds in real time."
            : "Tap the call button below to start a private voice session."}
        </p>
        <div className="mt-5 flex justify-center">
          <StatusPill status={call.status} mode={call.mode} />
        </div>
      </section>

      <section className="relative mt-8 flex flex-1 items-center justify-center">
        <div className="relative h-36 w-36 sm:h-40 sm:w-40">
          <SonarRing active={isLive} intense={speaking} />

          <div
            className={clsx(
              "relative z-10 flex h-full w-full items-center justify-center rounded-full glass shadow-glow transition-transform duration-500",
              isLive && "animate-floaty",
              speaking && "scale-[1.04]"
            )}
          >
            {isLive ? (
              call.mode === "speaking" ? (
                <SparkIcon className="h-10 w-10 text-brand-100" />
              ) : (
                <MicIcon className="h-10 w-10 text-brand-100" />
              )
            ) : (
              <PhoneIcon className="h-10 w-10 text-brand-100" />
            )}
          </div>
        </div>
      </section>

      {call.error ? (
        <div className="mb-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-100">
          {call.error}
        </div>
      ) : null}

      <footer className="mt-6 space-y-4">
        <div className="flex items-center justify-center text-xs text-white/50">
          {isLive ? (
            <>
              <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-300" />
              <CallTimer startedAt={call.startedAt} />
            </>
          ) : (
            <span>End-to-end encrypted audio · powered by ElevenLabs</span>
          )}
        </div>

        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={call.toggleMute}
            disabled={!isLive}
            aria-label={call.isMuted ? "Unmute microphone" : "Mute microphone"}
            className={clsx(
              "flex h-14 w-14 items-center justify-center rounded-full border transition",
              call.isMuted
                ? "border-rose-400/40 bg-rose-500/15 text-rose-200"
                : "border-white/10 bg-white/[0.04] text-white/80 hover:bg-white/[0.08]",
              !isLive && "opacity-40"
            )}
          >
            {call.isMuted ? <MicOffIcon /> : <MicIcon />}
          </button>

          {isLive ? (
            <Button
              variant="danger"
              size="lg"
              onClick={call.stop}
              loading={call.status === "ending"}
              className="min-w-[180px]"
            >
              <span className="flex gap-3">
                <EndCallIcon className="h-5 w-5" />
                End call
              </span>
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={call.start}
              loading={isBusy}
              className="min-w-[180px]"
            >
              <span className="flex gap-3">
                <PhoneIcon className="h-5 w-5" />
                {call.status === "connecting" ? "Connecting…" : "Start call"}
              </span>
            </Button>
          )}

          <div className="h-14 w-14" aria-hidden="true" />
        </div>

        <p className="text-center text-[11px] text-white/35">
          Microphone access is requested only when a call starts.
        </p>
      </footer>
    </main>
  );
}
