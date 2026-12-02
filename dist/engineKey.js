"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkEngineKey = checkEngineKey;
exports.rejectWithoutEngineKey = rejectWithoutEngineKey;
const crypto_1 = require("crypto");
function checkEngineKey(headers, expected = process.env.ENGINE_API_KEY) {
    if (!expected)
        return "not-configured";
    // HTTP APIs lower-case header names; REST APIs keep the caller's casing.
    const sent = Object.entries(headers ?? {}).find(([name]) => name.toLowerCase() === "x-api-key")?.[1];
    if (!sent)
        return "denied";
    const a = Buffer.from(sent);
    const b = Buffer.from(expected);
    return a.length === b.length && (0, crypto_1.timingSafeEqual)(a, b) ? "ok" : "denied";
}
/** The response for a call without the right key, or null when the call may go on. */
function rejectWithoutEngineKey(headers) {
    const check = checkEngineKey(headers);
    if (check === "ok")
        return null;
    if (check === "not-configured") {
        console.error("ENGINE_KEY_NOT_CONFIGURED: set ENGINE_API_KEY on this Lambda");
        return reply(500, { ok: false, error: "Engine key not configured" });
    }
    console.warn("ENGINE_KEY_DENIED");
    return reply(403, { ok: false, error: "Forbidden" });
}
function reply(statusCode, body) {
    return { statusCode, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}
