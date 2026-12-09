import fs from "node:fs";
import { fromSrc } from "/home/user/workspace/VR-Poker/tools/lib/src.mjs";
const { gainDbOf } = await fromSrc("sound", "levels.ts");
const cfg = JSON.parse(fs.readFileSync("config/showcase.json", "utf8"));
const rows = JSON.parse(fs.readFileSync("pipeline/sound/reports/levels/listed-peak-against-the-files.json", "utf8"));
const side = new Set(fs.readFileSync("/tmp/look/send/b2919/count-3-side-men-on-the-page.tsv", "utf8").split("\n").slice(1).filter(Boolean).map((l) => l.split("\t")[0]));
const one = (v) => Math.round(v * 10) / 10;
let all = 0, inSide = 0, min = 0;
for (const s of rows) {
  const a = gainDbOf("voice", { lufs: s.listedLufs, peakDb: s.listedPeakDb }, cfg.mix).gainDb;
  const b = gainDbOf("voice", { lufs: s.listedLufs, peakDb: one(s.opus.truePeakDb) }, cfg.mix).gainDb;
  if (Math.abs(a - b) > 1e-9) { all++; if (side.has(s.id)) inSide++; min = Math.min(min, b - a); }
}
console.log(JSON.stringify({ rows: rows.length, moved: all, ofTheSideMen: inSide, others: all - inSide, most: +min.toFixed(1) }));
