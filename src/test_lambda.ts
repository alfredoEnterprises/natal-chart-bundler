// @ts-nocheck

import * as fs from "fs";
import fetch from "node-fetch"; // npm install node-fetch@2

const LAMBDA_URL = "https://rhy8xmiv8i.execute-api.us-east-1.amazonaws.com/bundle";

async function main() {
  // 200 keys (repeat a few known-valid ones)
  const keys: string[] = [];

  for (let i = 0; i < 50; i++) {
    keys.push("natal-chart/ascendant/ascendant_general.json");
    keys.push("natal-chart/moon_phases/full.json");
    keys.push("natal-chart/planets/aspects/sun_sextile_mc.json");
    keys.push("natal-chart/planets/sign/moon_libra.json");
  }

  console.log(`Testing ${keys.length} parallel S3 fetches via LIVE Lambda...`);

  const start = Date.now();

  const response = await fetch(LAMBDA_URL, {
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