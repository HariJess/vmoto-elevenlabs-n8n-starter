"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Logo } from "@/components/ui/Logo";
import { GoogleIcon } from "@/components/GoogleIcon";
import { friendlyAuthError, useAuth } from "@/lib/firebase/auth-context";

type Mode = "signin" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const { status, configured, signInWithGoogle, signInWithEmail, signUpWithEmail } = useAuth();

  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<"google" | "email" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "authenticated") router.replace("/call");
  }, [status, router]);

  const submitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setError(null);
    setBusy("email");
    try {
      if (mode === "signin") await signInWithEmail(email, password);
      else await signUpWithEmail(email, password);
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setBusy(null);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setBusy("google");
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-5 py-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-1/3 h-80 w-80 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="absolute -right-32 bottom-10 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex items-center justify-center">
          <Logo />
        </div>

        <div className="glass rounded-3xl p-7 shadow-ring">
          <div className="mb-7 text-center">
            <h1 className="text-3xl font-semibold tracking-tight text-gradient">
              {mode === "signin" ? "Welcome back" : "Create your account"}
            </h1>
            <p className="mt-2 text-sm text-white/55">
              {mode === "signin"
                ? "Sign in to start a voice session."
                : "Get instant access to the VMOTO voice assistant."}
            </p>
          </div>

          {!configured && (
            <div className="mb-5 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-amber-100">
              Firebase is not configured yet. Add your <code>NEXT_PUBLIC_FIREBASE_*</code> values to{" "}
              <code>.env.local</code> and restart the dev server.
            </div>
          )}

          <Button
            variant="ghost"
            size="lg"
            fullWidth
            onClick={handleGoogle}
            loading={busy === "google"}
            disabled={!configured || busy !== null}
          >
            <span className="flex gap-3">
              <GoogleIcon className="-ml-1 my-auto" />
              Continue with Google
            </span>
          </Button>

          <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-white/35">
            <span className="h-px flex-1 bg-white/10" />
            or
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <form onSubmit={submitEmail} className="space-y-3">
            <Input
              label="Email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@vmoto.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!configured || busy !== null}
              required
            />
            <Input
              label="Password"
              type="password"
              name="password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={!configured || busy !== null}
              required
              minLength={6}
            />

            {error ? (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                {error}
              </div>
            ) : null}

            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={busy === "email"}
              disabled={!configured || busy !== null}
              className="mt-2"
            >
              {mode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-white/45">
            {mode === "signin" ? "New to VMOTO?" : "Already have an account?"}{" "}
            <button
              type="button"
              className="font-medium text-brand-200 transition hover:text-white"
              onClick={() => {
                setError(null);
                setMode(mode === "signin" ? "signup" : "signin");
              }}
            >
              {mode === "signin" ? "Create one" : "Sign in"}
            </button>
          </p>
        </div>

        <p className="mt-6 text-center text-[11px] text-white/30">
          Protected by Firebase Authentication. Voice powered by Claude + Kokoro.
        </p>
      </div>
    </main>
  );
}
