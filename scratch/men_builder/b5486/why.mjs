import { readFileSync } from "node:fs";
const d = JSON.parse(readFileSync(process.argv[2], "utf8"));
const T = Number(process.argv[3]); const lo = Number(process.argv[4] ?? T - 4), hi = Number(process.argv[5] ?? T + 4);
for (const l of d.logs) { if (l.worldTick < lo || l.worldTick > hi) continue; console.log(JSON.stringify(l)); }
