import { NextResponse } from "next/server";
import { Client } from "@gradio/client";
import { serverEnv } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type TtsBody = {
  text: string;
  voice?: string;
  speed?: number;
};

const MAX_TEXT_CHARS = 2000;
const DEFAULT_VOICE = "ff_siwis";
const DEFAULT_SPEED = 1.0;

function isValidBody(body: unknown): body is TtsBody {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  if (typeof b.text !== "string" || b.text.length === 0 || b.text.length > MAX_TEXT_CHARS) {
    return false;
  }
  if (b.voice !== undefined && typeof b.voice !== "string") return false;
  if (b.speed !== undefined) {
    if (typeof b.speed !== "number" || b.speed < 0.5 || b.speed > 2.0) return false;
  }
  return true;
}

type GradioAudioResult = {
  url?: string;
  path?: string;
};

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!isValidBody(body)) {
    return NextResponse.json(
      {
        error:
          "Invalid request body. Expected { text: string (<=2000 chars), voice?: string, speed?: 0.5-2.0 }",
      },
      { status: 400 }
    );
  }

  const { text, voice = DEFAULT_VOICE, speed = DEFAULT_SPEED } = body;

  let spaceRef: string;
  try {
    spaceRef = serverEnv.huggingface.kokoroSpace();
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }

  const token = serverEnv.huggingface.token();

  try {
    const client = await Client.connect(
      spaceRef,
      token ? { hf_token: token as `hf_${string}` } : {}
    );

    const result = await client.predict("/tts", {
      text,
      voice,
      speed,
    });

    const audioResult = Array.isArray(result.data)
      ? (result.data[0] as GradioAudioResult | null)
      : null;

    if (!audioResult || !audioResult.url) {
      return NextResponse.json(
        { error: "Kokoro Space returned no audio" },
        { status: 502 }
      );
    }

    const audioRes = await fetch(audioResult.url);
    if (!audioRes.ok) {
      return NextResponse.json(
        { error: "Failed to fetch generated audio" },
        { status: 502 }
      );
    }

    const audioBuffer = await audioRes.arrayBuffer();
    const contentType = audioRes.headers.get("content-type") ?? "audio/wav";

    return new Response(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: "TTS call failed", details: message.slice(0, 500) },
      { status: 502 }
    );
  }
}
