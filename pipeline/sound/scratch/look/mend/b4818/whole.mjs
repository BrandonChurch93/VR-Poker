// usage: node whole.mjs <dirA> <dirB> ; says which paths of world.game differ on the named ticks
import { readFileSync } from "node:fs";
const [A, B] = process.argv.slice(2);
const walk = (a, b, p, out) => {
  if (JSON.stringify(a) === JSON.stringify(b)) return;
  if (a && b && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b)) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of keys) walk(a[k], b[k], p ? `${p}.${k}` : k, out);
  } else out.push(`${p}: ${JSON.stringify(a)?.slice(0, 220)}  ->  ${JSON.stringify(b)?.slice(0, 220)}`);
};
for (const seed of [2, 3, 1987]) {
  const ra = readFileSync(`${A}/game.s${seed}.whole.jsonl`, "utf8").trim().split("\n").map((l) => JSON.parse(l));
  const rb = readFileSync(`${B}/game.s${seed}.whole.jsonl`, "utf8").trim().split("\n").map((l) => JSON.parse(l));
  console.log(`== seed ${seed}: ticks dumped ${ra.map((r) => r.tick).join(",")}`);
  for (let i = 0; i < ra.length; i++) {
    const out = []; walk(ra[i].game, rb[i].game, "", out);
    console.log(` tick ${ra[i].tick}: ${out.length} paths differ`);
    for (const o of out.slice(0, 14)) console.log(`    ${o}`);
    if (out.length > 14) console.log(`    ... ${out.length - 14} more`);
  }
}
