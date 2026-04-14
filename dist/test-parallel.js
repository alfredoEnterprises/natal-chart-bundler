"use strict";
// @ts-nocheck
Object.defineProperty(exports, "__esModule", { value: true });
const handler_1 = require("./handler");
async function main() {
    // 200 keys (repeat a few known-valid ones)
    const keys = [];
    for (let i = 0; i < 50; i++) {
        keys.push("natal-chart/ascendant/ascendant_general.json");
        keys.push("natal-chart/moon_phases/full.json");
        keys.push("natal-chart/planets/aspects/sun_sextile_mc.json");
        keys.push("natal-chart/planets/sign/moon_libra.json");
    }
    console.log(`Testing ${keys.length} parallel S3 fetches...`);
    const start = Date.now();
    const result = await (0, handler_1.handler)({ keys });
    const end = Date.now();
    const duration = end - start;
    console.log(`Fetched ${result.sections.length} files in ${duration}ms`);
}
main().catch(console.error);
