"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchManyFromS3 = fetchManyFromS3;
const client_s3_1 = require("@aws-sdk/client-s3");
const s3 = new client_s3_1.S3Client({});
async function fetchManyFromS3(bucket, keys) {
    const promises = keys.map(async (Key) => {
        const res = await s3.send(new client_s3_1.GetObjectCommand({ Bucket: bucket, Key }));
        if (!res.Body) {
            throw new Error(`Empty S3 body for key: ${Key}`);
        }
        const text = await streamToString(res.Body);
        return {
            key: Key,
            raw: text,
            json: safeJsonParse(text, Key)
        };
    });
    return Promise.all(promises);
}
function safeJsonParse(text, key) {
    try {
        return JSON.parse(text);
    }
    catch {
        console.warn(`Warning: S3 object ${key} is not valid JSON`);
        return null;
    }
}
async function streamToString(stream) {
    if (typeof stream.transformToString === "function") {
        return stream.transformToString();
    }
    return await new Promise((resolve, reject) => {
        const chunks = [];
        stream.on("data", (chunk) => chunks.push(chunk));
        stream.on("error", (err) => reject(err));
        stream.on("end", () => resolve(Buffer.concat(chunks).toString("utf-8")));
    });
}
