// Brow search boxes (symmetric, temple/sideburn excluded): L x=165..275, R x=360..475
// B3559 #2b red-first row: brow colour (grey arched brow vs dark red-brown block).
// Copy F1 reads mean R-B = 28.9 / 40.6, sat = 0.35 / 0.36 (mean RGB ~ [86, 62, 57]).
// Pass bar from Copy F1's own px: both L and R have (R - B) <= 44.0 AND sat <= 0.45.
import { execFileSync } from "node:child_process";
const args = process.argv.slice(2);
if (!args.length) { console.error("Usage: node b3559-brow-colour-row.mjs [copy:]<png> [...]"); process.exit(2); }
const rows = JSON.parse(execFileSync("python3", ["/dev/shm/brandon_sal/b3530/b3559-eye-and-brow-metrics.py", "json", ...args], { encoding: "utf8" }));
let anyFail = false;
for (const r of rows) {
  const Lrb = r.L?.brow_R_minus_B ?? 999, Rrb = r.R?.brow_R_minus_B ?? 999;
  const Ls = r.L?.brow_sat ?? 1, Rs = r.R?.brow_sat ?? 1;
  const ok = Lrb <= 44.0 && Rrb <= 44.0 && Ls <= 0.45 && Rs <= 0.45;
  if (!ok) anyFail = true;
  console.log(`${ok ? "PASS" : "RED "} R-B L=${Lrb.toFixed(1)} R=${Rrb.toFixed(1)} | sat L=${Ls.toFixed(3)} R=${Rs.toFixed(3)} | RGB_L=${JSON.stringify(r.L?.brow_rgb)}  ${r.file}`);
}
process.exit(anyFail ? 1 : 0);
