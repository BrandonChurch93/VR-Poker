#!/usr/bin/env node
// The table of B1906 (3), sorted from the worst: most seconds voiced with the jaw at rest first; ties by the longest such rest, then the lower correlation.
import { readFileSync, writeFileSync } from "node:fs";
const dir = "/tmp/look/mend/b1906", lot = JSON.parse(readFileSync(`${dir}/lot.json`, "utf8"));
const R = readFileSync(`${dir}/results.jsonl`, "utf8").trim().split("\n").map((l) => JSON.parse(l));
const ok = R.filter((r) => !r.failed), bad = R.filter((r) => r.failed);
const worstFirst = (a, b) => b.restWhileSoundsSeconds - a.restWhileSoundsSeconds || b.longestRestWhileSoundsSeconds - a.longestRestWhileSoundsSeconds || (a.correlation ?? -2) - (b.correlation ?? -2);
ok.sort(worstFirst);
const pad = (s, n) => String(s).padEnd(n);
const lines = [`${pad("#", 3)}${pad("row", 9)}${pad("man", 7)}${pad("kind", 6)}${pad("frames", 7)}${pad("sounds s", 9)}${pad("at rest s", 10)}${pad("share", 6)}${pad("longest s", 10)}${pad("corr", 6)}widest jaw`];
ok.forEach((r, i) => lines.push(`${pad(i + 1, 3)}${pad(r.row, 9)}${pad(r.man, 7)}${pad(r.kind, 6)}${pad(r.framesDrawn, 7)}${pad(r.soundsSeconds.toFixed(2), 9)}${pad(r.restWhileSoundsSeconds.toFixed(2), 10)}${pad(r.soundsSeconds ? (r.restWhileSoundsSeconds / r.soundsSeconds).toFixed(2) : "-", 6)}${pad(r.longestRestWhileSoundsSeconds.toFixed(2), 10)}${pad(r.correlation === null ? "none" : r.correlation.toFixed(2), 6)}${r.widest.jaw}`));
const by = {};
for (const man of ["Sal", "Vince", "Donnie"]) {
  const m = ok.filter((r) => r.man === man), sum = (f) => m.reduce((s, r) => s + f(r), 0), sorted = (f) => m.map(f).sort((a, b) => a - b);
  const corr = sorted((r) => r.correlation ?? NaN).filter((x) => !Number.isNaN(x));
  by[man] = { rows: m.length, soundsSeconds: +sum((r) => r.soundsSeconds).toFixed(2), restWhileSoundsSeconds: +sum((r) => r.restWhileSoundsSeconds).toFixed(2), share: +(sum((r) => r.restWhileSoundsSeconds) / sum((r) => r.soundsSeconds)).toFixed(3), longestRestSeconds: Math.max(...m.map((r) => r.longestRestWhileSoundsSeconds)), correlation: { least: corr[0], median: corr[corr.length >> 1], most: corr[corr.length - 1] }, worst: m[0]?.row, rowsWithRestOver: { "0.20 s": m.filter((r) => r.longestRestWhileSoundsSeconds > 0.2).length } };
}
writeFileSync(`${dir}/table.txt`, lines.join("\n") + "\n");
writeFileSync(`${dir}/table.json`, JSON.stringify({ seed: lot.seed, rule: lot.rule, pool: lot.pool, order: "most seconds sounding with the jaw at rest first; ties by the longest such rest, then the lower correlation", byMan: by, rows: ok, failed: bad }, null, 1));
console.log(lines.slice(0, Number(process.argv[2] ?? 12)).join("\n")); console.log(JSON.stringify(by)); console.log("failed:", bad.map((r) => r.row + " " + r.failed).join("; ") || "none", "| rows", R.length);
