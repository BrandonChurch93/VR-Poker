// THE PAGE'S TAKE AND NODE'S TAKE OF ONE PRESET, SIDE BY SIDE (the lead's B8035 (3), Dec 15, 2026).
// Reads no network and pays nothing. Two steps, so that two takes of 240 MB are never built in one process:
//   node pipeline/sound/scratch/look/finish/taketwo.mjs --make  out/work/takes/review.hand.s27.node.take.json
//       makes the take of review.hand in Node with the sound's list read as the page reads it (readTheList).
//   node --max-old-space-size=6000 pipeline/sound/scratch/look/finish/taketwo.mjs --part <page take> <node take>
//       prints the first place where the two part: the head's keys, the sound log, and each slice by tick.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../..");
const sha = (text) => createHash("sha256").update(text).digest("hex");
/** The first path at which two values differ, depth first in a's key order: { path, a, b } or null. */
const firstDiff = (a, b, path = "") => {
  if (a === b) return null;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null || Array.isArray(a) !== Array.isArray(b)) return { path, a, b };
  const keys = Array.isArray(a) ? Array.from({ length: Math.max(a.length, b.length) }, (_, i) => i) : [...new Set([...Object.keys(a), ...Object.keys(b)])];
  for (const k of keys) {
    const d = firstDiff(a[k], b[k], path ? `${path}.${k}` : String(k));
    if (d) return d;
  }
  return null;
};
const short = (v) => { const s = JSON.stringify(v); return s === undefined ? "nothing" : s.length > 160 ? `${s.slice(0, 160)}...` : s; };

const [how, one, two] = process.argv.slice(2);
if (how === "--make") {
  const { register } = await import("tsx/esm/api");
  register();
  const at = (...p) => pathToFileURL(join(root, ...p)).href;
  const { readTheList } = await import(at("src", "sound", "testing", "listread.ts"));
  const { makeWorldTake, worldTakeText } = await import(at("src", "capture", "worldtake.ts"));
  console.log((await readTheList()).said);
  const text = worldTakeText(makeWorldTake({ preset: "review.hand" }));
  writeFileSync(one, text);
  console.log(`Node's take: ${one}, ${text.length} characters, sha256 ${sha(text)}`);
} else if (how === "--part") {
  const texts = [one, two].map((f) => readFileSync(f, "utf8"));
  console.log(`page: ${one}, ${texts[0].length} characters, sha256 ${sha(texts[0])}`);
  console.log(`node: ${two}, ${texts[1].length} characters, sha256 ${sha(texts[1])}`);
  const [page, node] = texts.map((t) => JSON.parse(t));
  texts.length = 0;
  const places = [];
  for (const k of Object.keys(page)) {
    if (k === "slices" || k === "sound") continue;
    const d = firstDiff(page[k], node[k], k);
    console.log(`head ${k}: ${d ? `PARTS at ${d.path}: page ${short(d.a)}, node ${short(d.b)}` : "the same"}`);
  }
  const s = firstDiff(page.sound, node.sound);
  if (s) {
    const i = Number(s.path.split(".")[0]);
    console.log(`sound: ${page.sound.length} rows on the page, ${node.sound.length} in Node; PARTS at row ${s.path}: page ${short(s.a)}, node ${short(s.b)}\n  page row ${short(page.sound[i])}\n  node row ${short(node.sound[i])}`);
    places.push({ what: "sound", tick: (page.sound[i]?.tick ?? node.sound[i]?.tick) - page.startTick, path: s.path });
  } else console.log(`sound: ${page.sound.length} rows, the same`);
  for (const name of Object.keys(page.slices)) {
    const a = page.slices[name];
    const b = node.slices[name];
    let same = 0;
    let d = null;
    for (let i = 0; i < Math.max(a.length, b.length) && !d; i++) {
      d = firstDiff(a[i], b[i]);
      if (d) d.i = i; else same++;
    }
    if (!d) { console.log(`slice ${name}: ${a.length} states, the same`); continue; }
    const tick = Math.min(a[d.i]?.[0] ?? Infinity, b[d.i]?.[0] ?? Infinity);
    console.log(`slice ${name}: ${a.length} states on the page, ${b.length} in Node; the first ${same} the same; PARTS at state ${d.i}, ${tick} ticks into the take (tick ${tick + page.startTick} of the night), at ${d.path}: page ${short(d.a)}, node ${short(d.b)}`);
    places.push({ what: `slice ${name}`, tick, path: d.path });
    // How far the two are apart in this slice: every number that differs, the largest step, and which things.
    let count = 0, most = 0, other = 0, states = 0;
    const ids = new Map();
    const walk = (x, y, id) => {
      if (x === y) return;
      if (typeof x === "number" && typeof y === "number") { count++; most = Math.max(most, Math.abs(x - y)); if (id) ids.set(id, (ids.get(id) ?? 0) + 1); return; }
      if (typeof x !== "object" || typeof y !== "object" || x === null || y === null) { other++; return; }
      for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], id ?? (typeof x.id === "string" ? x.id : null));
    };
    for (let i = 0; i < Math.max(a.length, b.length); i++) { const before = count + other; walk(a[i], b[i], null); if (count + other > before) states++; }
    const first = d.path.split(".").slice(0, 3).reduce((v, k) => v?.[k], a[d.i]);
    console.log(`  the place: ${short({ id: first?.id, kind: first?.kind, where: first?.where })}; in this slice ${states} of ${a.length} states differ: ${count} numbers, the largest step ${most.toExponential(3)}; ${other} places that are not two numbers; by thing: ${[...ids].sort((x, y) => y[1] - x[1]).slice(0, 12).map(([id, n]) => `${id} ${n}`).join(", ")}${ids.size > 12 ? `, and ${ids.size - 12} more` : ""}`);
  }
  places.sort((x, y) => x.tick - y.tick);
  console.log(places.length ? `THE FIRST PLACE: ${places[0].what}, ${places[0].tick} ticks into the take, at ${places[0].path}` : "THE TWO TAKES ARE ONE TAKE.");
} else {
  console.log("Give --make <file> or --part <page take> <node take>.");
  process.exit(2);
}
