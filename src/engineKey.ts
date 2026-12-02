import { timingSafeEqual } from "crypto";
import type { APIGatewayProxyResult } from "aws-lambda";

// Every caller sends the shared engine key in the x-api-key header. The Lambda's
// ENGINE_API_KEY environment variable holds the expected value; without it the engine
// answers nobody (fails closed), so a lost setting shows up at once instead of opening the engine.
export type EngineKeyCheck = "ok" | "denied" | "not-configured";

type Headers = Record<string, string | undefined> | null | undefined;

export function checkEngineKey(headers: Headers, expected: string | undefined = process.env.ENGINE_API_KEY): EngineKeyCheck {
  if (!expected) return "not-configured";
  // HTTP APIs lower-case header names; REST APIs keep the caller's casing.
  const sent = Object.entries(headers ?? {}).find(([name]) => name.toLowerCase() === "x-api-key")?.[1];
  if (!sent) return "denied";
  const a = Buffer.from(sent);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b) ? "ok" : "denied";
}

/** The response for a call without the right key, or null when the call may go on. */
export function rejectWithoutEngineKey(headers: Headers): APIGatewayProxyResult | null {
  const check = checkEngineKey(headers);
  if (check === "ok") return null;
  if (check === "not-configured") {
    console.error("ENGINE_KEY_NOT_CONFIGURED: set ENGINE_API_KEY on this Lambda");
    return reply(500, { ok: false, error: "Engine key not configured" });
  }
  console.warn("ENGINE_KEY_DENIED");
  return reply(403, { ok: false, error: "Forbidden" });
}

function reply(statusCode: number, body: unknown): APIGatewayProxyResult {
  return { statusCode, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}
