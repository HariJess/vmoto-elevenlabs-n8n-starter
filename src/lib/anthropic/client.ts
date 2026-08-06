import Anthropic from "@anthropic-ai/sdk";
import { serverEnv } from "@/lib/env";

let cached: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (cached) return cached;
  cached = new Anthropic({ apiKey: serverEnv.anthropic.apiKey() });
  return cached;
}

export function getAnthropicModel(): string {
  return serverEnv.anthropic.model();
}
