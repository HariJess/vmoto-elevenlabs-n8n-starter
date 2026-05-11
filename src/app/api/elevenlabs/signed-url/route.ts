import { NextResponse } from "next/server";
import { serverEnv } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Returns a short-lived signed URL for an ElevenLabs Conversational AI agent.
 * The API key is never exposed to the browser.
 *
 * Docs: https://elevenlabs.io/docs/conversational-ai/authentication
 */
export async function GET() {
  let apiKey: string;
  let agentId: string;
  let branchId: string | null;
  try {
    apiKey = serverEnv.elevenLabs.apiKey();
    agentId = serverEnv.elevenLabs.agentId();
    branchId = serverEnv.elevenLabs.branchId();
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 }
    );
  }

  try {
    const params = new URLSearchParams({ agent_id: agentId });
    if (branchId) params.set("branch_id", branchId);

    const upstream = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?${params.toString()}`,
      {
        method: "GET",
        headers: { "xi-api-key": apiKey },
        cache: "no-store",
      }
    );

    if (!upstream.ok) {
      const text = await upstream.text();
      return NextResponse.json(
        { error: "Failed to obtain signed URL", details: text.slice(0, 500) },
        { status: upstream.status }
      );
    }

    const data = (await upstream.json()) as { signed_url?: string };
    if (!data.signed_url) {
      return NextResponse.json(
        { error: "Malformed response from ElevenLabs" },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { signedUrl: data.signed_url },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Unexpected error reaching ElevenLabs", details: (err as Error).message },
      { status: 502 }
    );
  }
}
