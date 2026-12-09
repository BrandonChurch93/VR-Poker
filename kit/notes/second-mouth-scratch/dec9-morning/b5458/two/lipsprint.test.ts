// SCRATCH (B5458's follow-up, the lead's mail of 4:27 PM): a READ, no build. What measureLips reads for Donnie now, beside what lips.measured.json holds, written to $OUT.<set>.json.
import { readFileSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import { glassFileOf, LIPS_FILE, measureLips, type FileSet } from "../src/scenes/men/holds.tool";
it("scratch: Donnie's lips as read now beside the file", async () => {
  const rows = JSON.parse(readFileSync(glassFileOf("Donnie"), "utf8")).performances;
  for (const set of ["rough", "film"] as FileSet[]) {
    const now = JSON.parse(JSON.stringify(await measureLips("Donnie", set, rows)));
    writeFileSync(`${process.env.OUT}.${set}.json`, JSON.stringify({ now, onDisk: JSON.parse(readFileSync(LIPS_FILE, "utf8")).Donnie[set] }, null, 1));
  }
}, 120000);
