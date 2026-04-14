// @ts-nocheck


import { handler } from "./handler";
import { writeFileSync } from "fs";

async function main() {
  // Generate 200 keys (repeat known-valid ones)
  const keys: string[] = [];

  for (let i = 0; i < 50; i++) {
    keys.push("natal-chart/ascendant/ascendant_general.json");
    keys.push("natal-chart/moon_phases/full.json");
    keys.push("natal-chart/planets/aspects/sun_sextile_mc.json");
    keys.push("natal-chart/planets/sign/moon_libra.json");
  }

  console.log(`Fetching ${keys.length} files in parallel...`);

  const start = Date.now();
  const result = await handler({ keys });
  const end = Date.now();

  console.log(`Done in ${end - start}ms`);

  // Write the entire bundle to disk
  writeFileSync("bundle-output.json", JSON.stringify(result, null, 2));

  console.log("Bundle written to bundle-output.json");
}

main().catch(console.error);
