// The lot of B1906 (3): 30 voiced rows a man. Run in the tree whose script and manifest are read.
import { readFileSync, existsSync, writeFileSync } from "node:fs";
const seed = 1906;
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const lines = JSON.parse(readFileSync("script/lines.json", "utf8")), man = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const rand = mulberry32(seed), out = { seed, rule: "mulberry32(seed); for Sal, then Vince, then Donnie: the man's rows of script/lines.json with a voice file on the tree (public/audio/opus/voice/<row>.ogg) and an item in public/audio/manifest.json, in the script's order, shuffled Fisher-Yates from the end, the first 30 taken", pool: {}, rows: [] };
for (const who of ["Sal", "Vince", "Donnie"]) {
  const pool = lines.filter((r) => r.speaker === who && man.items?.[r.id] && existsSync(`public/audio/opus/voice/${r.id}.ogg`));
  out.pool[who] = pool.length;
  const a = pool.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  for (const r of a.slice(0, 30)) { const it = man.items[r.id]; const secs = (it.pieces ?? []).reduce((s, p) => s + p.seconds, 0); let ticks = Math.ceil(secs * 60); if (ticks % 2) ticks++; out.rows.push({ row: r.id, man: who, kind: r.kind, fileSeconds: secs, soundTo: it.timing?.sound?.to ?? null, ticks, pieces: (it.pieces ?? []).length }); }
}
writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(JSON.stringify(out.pool), out.rows.length, "rows;", out.rows.reduce((s, r) => s + r.ticks / 2, 0), "frames; kinds", JSON.stringify(out.rows.reduce((m, r) => (m[r.man + " " + r.kind] = (m[r.man + " " + r.kind] || 0) + 1, m), {})), "pieces>1:", out.rows.filter((r) => r.pieces !== 1).length);
