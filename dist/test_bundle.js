"use strict";
// @ts-nocheck
Object.defineProperty(exports, "__esModule", { value: true });
const handler_1 = require("./handler");
const fs_1 = require("fs");
async function main() {
    // Generate 200 keys (repeat known-valid ones)
    const keys = [];
    for (let i = 0; i < 50; i++) {
        keys.push("natal-chart/ascendant/ascendant_general.json");
        keys.push("natal-chart/moon_phases/full.json");
        keys.push("natal-chart/planets/aspects/sun_sextile_mc.json");
        keys.push("natal-chart/planets/sign/moon_libra.json");
    }
    console.log(`Fetching ${keys.length} files in parallel...`);
    const start = Date.now();
    const result = await (0, handler_1.handler)({ keys });
    const end = Date.now();
    console.log(`Done in ${end - start}ms`);
    // Write the entire bundle to disk
    (0, fs_1.writeFileSync)("bundle-output.json", JSON.stringify(result, null, 2));
    console.log("Bundle written to bundle-output.json");
}
main().catch(console.error);
