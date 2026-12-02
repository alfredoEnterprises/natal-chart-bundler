"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const p_limit_1 = __importDefault(require("p-limit"));
const engineKey_1 = require("./engineKey");
const s3 = new client_s3_1.S3Client({ region: "us-east-1" });
const limit = (0, p_limit_1.default)(30); // ⭐ SAFE CONCURRENCY LIMIT
async function fetchFromS3(key) {
    const start = Date.now();
    try {
        const res = await s3.send(new client_s3_1.GetObjectCommand({
            Bucket: process.env.BUCKET,
            Key: key
        }));
        const body = await res.Body.transformToString();
        const duration = Date.now() - start;
        console.log(JSON.stringify({
            level: "info",
            msg: "S3_FETCH_SUCCESS",
            key,
            duration
        }));
        return { key, content: JSON.parse(body) };
    }
    catch (err) {
        const duration = Date.now() - start;
        console.error(JSON.stringify({
            level: "error",
            msg: "S3_FETCH_ERROR",
            key,
            duration,
            error: err.message,
            name: err.name,
            stack: err.stack
        }));
        // Return a structured error so the whole Lambda doesn't crash
        return { key, error: err.message };
    }
}
const handler = async (event) => {
    const rejected = (0, engineKey_1.rejectWithoutEngineKey)(event.headers);
    if (rejected)
        return rejected;
    console.log("EVENT_RECEIVED", {
        hasBody: !!event.body,
        bodyLength: event.body?.length,
        memoryStart: process.memoryUsage()
    });
    let keys = [];
    try {
        const parsed = typeof event.body === "string"
            ? JSON.parse(event.body)
            : event.body;
        keys = parsed.keys;
        console.log("BODY_PARSED", {
            keyCount: keys.length
        });
    }
    catch (err) {
        console.error("JSON_PARSE_ERROR", err);
        return {
            statusCode: 400,
            body: JSON.stringify({ error: "Invalid JSON body" })
        };
    }
    const startAll = Date.now();
    console.log("START_S3_FETCH", {
        keyCount: keys.length,
        concurrencyLimit: 20
    });
    const results = await Promise.all(keys.map(key => limit(() => fetchFromS3(key))));
    const durationAll = Date.now() - startAll;
    console.log("FINISH_S3_FETCH", {
        totalDuration: durationAll,
        memoryEnd: process.memoryUsage()
    });
    return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            ok: true,
            sections: results,
            durationMs: durationAll
        })
    };
};
exports.handler = handler;
