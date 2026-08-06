import { NextResponse } from "next/server";
import { getAnthropicClient, getAnthropicModel } from "@/lib/anthropic/client";
import { buildCvSystemPrompt } from "@/lib/cv/system-prompt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type ChatRequestBody = {
  messages: ChatMessage[];
};

const MAX_MESSAGES = 30;
const MAX_MESSAGE_CHARS = 4000;
const MAX_OUTPUT_TOKENS = 512;

function isValidBody(body: unknown): body is ChatRequestBody {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  if (!Array.isArray(b.messages) || b.messages.length === 0) return false;
  if (b.messages.length > MAX_MESSAGES) return false;
  return b.messages.every((m) => {
    if (!m || typeof m !== "object") return false;
    const msg = m as Record<string, unknown>;
    return (
      (msg.role === "user" || msg.role === "assistant") &&
      typeof msg.content === "string" &&
      msg.content.length > 0 &&
      msg.content.length <= MAX_MESSAGE_CHARS
    );
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!isValidBody(body)) {
    return NextResponse.json(
      { error: "Invalid request body. Expected { messages: [{role, content}] }" },
      { status: 400 }
    );
  }

  const { messages } = body;

  try {
    const client = getAnthropicClient();
    const response = await client.messages.create({
      model: getAnthropicModel(),
      max_tokens: MAX_OUTPUT_TOKENS,
      // Prompt caching: the CV system prompt is large and static, so we cache it.
      // Reduces cost by ~90% on the system tokens after the first request.
      system: [
        {
          type: "text",
          text: buildCvSystemPrompt(),
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    });

    const textBlock = response.content.find((c) => c.type === "text");
    const reply = textBlock && textBlock.type === "text" ? textBlock.text : "";

    return NextResponse.json(
      {
        reply,
        stopReason: response.stop_reason,
        usage: response.usage,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: "Claude API call failed", details: message.slice(0, 500) },
      { status: 502 }
    );
  }
}
