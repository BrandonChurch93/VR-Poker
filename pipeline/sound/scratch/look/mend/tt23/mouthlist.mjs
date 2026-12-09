// Reads the three kept mouths' records (no draw, no write unless --out): the rows whose jaw leaves rest more than 2
// ticks after the first word, and the rows whose jaw is off rest before the row sounds, by seed.
import fs from "node:fs";
const seeds = [2, 3, 1987];
const rec = Object.fromEntries(seeds.map((s) => [s, JSON.parse(fs.readFileSync(`pipeline/sound/reports/mouths/night-first-s${s}-jaw.json`, "utf8"))]));
const late = new Map(), before = new Map();
for (const s of seeds) for (const p of rec[s].starts) {
  if (typeof p.afterFirstWordTicks === "number" && p.afterFirstWordTicks > 2) { const e = late.get(p.id) ?? { id: p.id, man: p.man, by: {} }; const b = e.by[s] ?? { plays: 0, most: 0, least: Infinity }; b.plays++; b.most = Math.max(b.most, p.afterFirstWordTicks); b.least = Math.min(b.least, p.afterFirstWordTicks); e.by[s] = b; late.set(p.id, e); }
  if (typeof p.afterSoundingTicks === "number" && p.afterSoundingTicks < 0) { const e = before.get(p.id) ?? { id: p.id, man: p.man, by: {}, most: 0 }; e.by[s] = (e.by[s] ?? 0) + 1; e.most = Math.min(e.most, p.afterSoundingTicks); before.set(p.id, e); }
}
const playsOf = (s, id) => rec[s].starts.filter((p) => p.id === id).length;
const most = (e) => Math.max(...seeds.map((s) => e.by[s]?.most ?? 0));
const L = [];
L.push("seed | row plays | with sound | late plays (>2 ticks after first word) | different rows late | of rows with a first word | plays off rest before the row sounds | frames drawn");
for (const s of seeds) { const j = rec[s]; L.push(`${s} | ${j.rowPlays} | ${j.rowPlaysWithSound} | ${j.jawLeavesRestMoreThan2TicksAfterTheFirstWord.rowPlays} | ${j.jawLeavesRestMoreThan2TicksAfterTheFirstWord.differentRows} | ${j.jawLeavesRestMoreThan2TicksAfterTheFirstWord.ofDifferentRowsWithAFirstWord} | ${j.jawLeavesRestBeforeTheRowFirstSounds} | ${j.source.framesDrawn}`); }
L.push("", `LATE ROWS (${late.size} different rows over the three seeds), the longest first. For each seed: late plays of the row's plays in that night, least to most ticks after the first word ("-": the row was not late in that seed; "np": not played).`);
L.push("row | man | seed 2 | seed 3 | seed 1987");
for (const e of [...late.values()].sort((a, b) => most(b) - most(a) || a.id.localeCompare(b.id, "en", { numeric: true }))) L.push(`${e.id} | ${e.man} | ${seeds.map((s) => { const n = playsOf(s, e.id); const b = e.by[s]; return !n ? "np" : !b ? `- of ${n}` : `${b.plays} of ${n}, ${b.least === b.most ? `+${b.most}` : `+${b.least} to +${b.most}`}`; }).join(" | ")}`);
L.push("", `ROWS WHOSE JAW LEAVES REST BEFORE THE ROW FIRST SOUNDS (${before.size} different rows): plays so, of the row's plays, by seed; then the most ticks before the sound over the three seeds. The sound's begin is the first slice within 30 dB of the file's peak (the sound owner's number).`);
L.push("row | man | seed 2 | seed 3 | seed 1987 | most ticks before");
for (const e of [...before.values()].sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }))) L.push(`${e.id} | ${e.man} | ${seeds.map((s) => { const n = playsOf(s, e.id); return !n ? "np" : `${e.by[s] ?? 0} of ${n}`; }).join(" | ")} | ${e.most}`);
const text = L.join("\n") + "\n";
const out = process.argv.indexOf("--out");
if (out > 0) fs.writeFileSync(process.argv[out + 1], text); else process.stdout.write(text);
