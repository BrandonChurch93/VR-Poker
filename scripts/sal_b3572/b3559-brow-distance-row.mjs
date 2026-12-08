// Brow search boxes (symmetric, temple/sideburn excluded): L x=165..275, R x=360..475
// B3559 #2a red-first row: brow-to-opening distance in eye widths (brow_dist / W).
// Rule: ka7_m211 DETAILS A & F (least vertical px from brow lower edge to eye opening upper edge over eye columns, / W).
// Copy F1 reads ~0.62 / 0.74 W (ka7_m211). Pass bar from Copy F1: both L and R >= 0.55 W.
import { execFileSync } from "node:child_process";
const args = process.argv.slice(2);
if (!args.length) { console.error("Usage: node b3559-brow-distance-row.mjs [copy:]<png> [...]"); process.exit(2); }
const rows = JSON.parse(execFileSync("python3", ["/dev/shm/brandon_sal/b3530/b3559-eye-and-brow-metrics.py", "json", ...args], { encoding: "utf8" }));
let anyFail = false;
for (const r of rows) {
  const L = r.L?.brow_dist_W ?? -1, R = r.R?.brow_dist_W ?? -1;
  const ok = L >= 0.55 && R >= 0.55;
  if (!ok) anyFail = true;
  console.log(`${ok ? "PASS" : "RED "} browDist/W L=${L.toFixed(3)} (${r.L?.brow_dist_px}px)  R=${R.toFixed(3)} (${r.R?.brow_dist_px}px)  ${r.file}`);
}
process.exit(anyFail ? 1 : 0);
