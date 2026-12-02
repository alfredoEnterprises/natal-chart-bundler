"use strict";
// @ts-nocheck
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs = __importStar(require("fs"));
const node_fetch_1 = __importDefault(require("node-fetch")); // npm install node-fetch@2
const LAMBDA_URL = "https://rhy8xmiv8i.execute-api.us-east-1.amazonaws.com/bundle";
async function main() {
    // 200 keys (repeat a few known-valid ones)
    const keys = [];
    for (let i = 0; i < 50; i++) {
        keys.push("natal-chart/ascendant/ascendant_general.json");
        keys.push("natal-chart/moon_phases/full.json");
        keys.push("natal-chart/planets/aspects/sun_sextile_mc.json");
        keys.push("natal-chart/planets/sign/moon_libra.json");
    }
    console.log(`Testing ${keys.length} parallel S3 fetches via LIVE Lambda...`);
    const start = Date.now();
    const response = await (0, node_fetch_1.default)(LAMBDA_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": process.env.ENGINE_API_KEY ?? "" },
        body: JSON.stringify({ keys })
    });
    const json = await response.json();
    console.log("RAW RESPONSE:", json);
    const end = Date.now();
    const duration = end - start;
    console.log(`Fetched ${json.sections.length} files in ${duration}ms`);
    // Save to local file
    fs.writeFileSync("bundle-output.json", JSON.stringify(json, null, 2));
    console.log("Saved response to bundle-output.json");
}
main().catch(console.error);
