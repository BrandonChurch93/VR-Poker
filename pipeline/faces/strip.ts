// pipeline/faces/strip.ts: WHAT THE FACE PLAYER SHOWS, AS NUMBERS AND AS A LIST OF STILLS TO DRAW.
// It asks the face player itself (src/faces, faceAt, smooth, no seat, no blink) for Sal's shapes and
// writes a job for strip_stills.py (Blender draws the built head in each mix) and a table of the values.
//
//   npx tsx pipeline/faces/strip.ts --row D1.r03 --name s1 [--faces public/faces] [--stills 10] [--out out/work/faces/strips] [--at 0.2,0.417]
//       one still at each peak and each trough of the row's jaw, in time order
//   npx tsx pipeline/faces/strip.ts --smile 0,0.25,0.5,0.75,1 --name s4 [--views player,front]
//       the face at rest with the scene's body.smile at each value (no line)
//   npx tsx pipeline/faces/strip.ts --poses poses.json --name s5 [--views player,front]
//       any mixes: {"stills": [{"what": "...", "shapes": {...}, "cigar": "in" | "out"}]}
//   --cigar out   the cigar is not drawn and sal_cigarClench is 0 (the hand has it)
// Then: .tools/blender/blender --background --factory-startup --python pipeline/faces/strip_stills.py -- <out>/<name>.job.json
//       python3 pipeline/faces/strip_sheet.py <out>/<name>.job.json [--beside out/work/look/ref/F1.png]
// It writes under out/work/ only. It reads no file under references/approved/. No paid call.
import fs from "node:fs";
import path from "node:path";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { faceAt, readPerformance, restOf } from "../../src/faces";
import type { Performance } from "../../src/faces";

const args: Record<string, string> = {};
for (let i = 2; i < process.argv.length; i++) if (process.argv[i]!.startsWith("--")) args[process.argv[i]!.slice(2)] = process.argv[i + 1] && !process.argv[i + 1]!.startsWith("--") ? process.argv[++i]! : "1";
const out = args.out ?? "out/work/faces/strips";
const name = args.name ?? "strip";
const head = args.head ?? "out/work/look/ict_facekit/sal-head.film.glb";
const views = (args.views ?? "player").split(",");
const cigarOut = args.cigar === "out";
const r3 = (v: number) => Math.round(v * 1000) / 1000;
const hz = config.clock.tickHz;
const LETTERS = "abcdefghijklmnopqrstuvwxyz";

interface Still { letter: string; what: string; seconds: number | null; shapes: Record<string, number>; cigar: "in" | "out"; beat?: number }
const stills: Still[] = [];
const shown = (shapes: Record<string, number>): Record<string, number> => {
  const o: Record<string, number> = {};
  for (const [k, v] of Object.entries(shapes)) if (v > 0.0005 && !k.startsWith("eyeLook") && !k.startsWith("eyeBlink")) o[k] = r3(v);
  if (cigarOut) delete o.sal_cigarClench;
  return o;
};
const world = () => emptyWorld(config, 7);
let title = "";

if (args.row) {
  const dir = args.faces ?? "public/faces";
  const p = readPerformance(JSON.parse(fs.readFileSync(path.join(dir, `${args.row}.json`), "utf8"))) as Performance;
  const w = world();
  const m = w.men.Sal as any;
  const since = 600;
  m.lineId = p.id; m.lineSince = since; m.lineUntil = since + Math.ceil((p.frames * hz) / p.hz);
  const at = (frame: number) => faceAt({ man: "Sal", world: w, tick: since + Math.round((frame * hz) / p.hz), config, performance: p, stepped: false });
  const jaw: number[] = [];
  for (let f = 0; f < p.frames; f++) jaw.push(at(f).shapes.jawOpen ?? 0);
  // Peaks and troughs of the jaw: every turn of the curve, the small ripples (under 0.03) left out.
  const turns: { f: number; kind: "peak" | "trough" }[] = [];
  let dir0 = 0, lastF = 0;
  for (let f = 1; f < p.frames; f++) {
    const d = jaw[f]! - jaw[f - 1]!;
    const s = d > 1e-6 ? 1 : d < -1e-6 ? -1 : 0;
    if (s !== 0 && dir0 !== 0 && s !== dir0) turns.push({ f: lastF, kind: dir0 > 0 ? "peak" : "trough" });
    if (s !== 0) { dir0 = s; lastF = f; }
  }
  let list = [{ f: 0, kind: "trough" as const }, ...turns, { f: p.frames - 1, kind: "trough" as const }];
  const want = Number(args.stills ?? 10);
  // Too many turns: drop the pair of neighbours whose jaw differs least, until the count fits.
  while (list.length > want) {
    let best = 1, least = Infinity;
    for (let i = 1; i < list.length - 2; i++) { const d = Math.abs(jaw[list[i]!.f]! - jaw[list[i + 1]!.f]!); if (d < least) { least = d; best = i; } }
    list.splice(best, 2);
  }
  // A long stretch with no turn of the jaw gets a still in its middle.
  for (let i = list.length - 1; i > 0; i--) if ((list[i]!.f - list[i - 1]!.f) / p.hz > 0.6) list.splice(i, 0, { f: Math.round((list[i]!.f + list[i - 1]!.f) / 2), kind: "between" as any });
  // --at 0.2,0.417: stills at these seconds and no others (the same moments of one row out of two bakes)
  if (args.at) list = args.at.split(",").map((s) => ({ f: Math.min(p.frames - 1, Math.max(0, Math.round(Number(s) * p.hz))), kind: "asked" as any }));
  list.forEach((t, i) => {
    const face = at(t.f);
    stills.push({ letter: LETTERS[i]!, what: (t.kind as string) === "asked" ? "a moment asked for by its second" : i === 0 ? "the row's first frame" : i === list.length - 1 ? "the row's last frame" : t.kind === "peak" ? "a peak of the jaw" : (t.kind as string) === "between" ? "the middle of a stretch with no turn of the jaw" : "a trough of the jaw", seconds: r3(t.f / p.hz), shapes: shown(face.shapes), cigar: cigarOut ? "out" : "in", beat: r3(face.breath.beat) });
  });
  title = `row ${p.id} (${p.kind}, ${p.silent ? "silent" : "voiced"}, ${p.seconds} s), files from ${dir}, the face player smooth`;
} else if (args.smile) {
  const rest = args.rest ? JSON.parse(fs.readFileSync(args.rest, "utf8")) : undefined;
  // --live <file.json>: numbers laid over faces.live for a trial (a key the config does not have yet); the config file is not touched.
  const trial = args.live ? ({ ...config, faces: { ...config.faces, live: { ...config.faces.live, ...JSON.parse(fs.readFileSync(args.live, "utf8")) } } } as typeof config) : config;
  args.smile.split(",").map(Number).forEach((s, i) => {
    const face = faceAt({ man: "Sal", world: world(), tick: 600, config: trial, stepped: false, body: { smile: s }, rest });
    stills.push({ letter: LETTERS[i]!, what: `at rest, body.smile ${s}`, seconds: null, shapes: shown(face.shapes), cigar: cigarOut ? "out" : "in" });
  });
  title = "no line, the scene's body.smile, the face player smooth" + (args.live ? `, faces.live laid over by ${args.live}` : "");
} else if (args.poses) {
  const j = JSON.parse(fs.readFileSync(args.poses, "utf8"));
  j.stills.forEach((s: any, i: number) => stills.push({ letter: LETTERS[i]!, what: s.what, seconds: s.seconds ?? null, shapes: s.cigar === "out" ? Object.fromEntries(Object.entries(s.shapes as Record<string, number>).filter(([k]) => k !== "sal_cigarClench")) : s.shapes, cigar: s.cigar ?? "in" }));
  title = j.title ?? args.poses;
} else throw new Error("say --row <id>, --smile <values> or --poses <file>");

fs.mkdirSync(out, { recursive: true });
const job = { name, title, head, views, size: [Number(args.width ?? 784), Number(args.height ?? 940)], acrossM: Number(args.across ?? 0.18), samples: Number(args.samples ?? 12), folder: path.join(out, name), restOfSal: restOf("Sal", config), stills };
fs.writeFileSync(path.join(out, `${name}.job.json`), JSON.stringify(job, null, 1));
// The table: every shape that is over 0 in any still, one column a still.
const names = [...new Set(stills.flatMap((s) => Object.keys(s.shapes)))].sort();
const lines = [`${name}: ${title}. Head: ${head}.`, "", `| shape | ${stills.map((s) => s.letter + (s.seconds === null ? "" : ` ${s.seconds} s`)).join(" | ")} |`, `| --- | ${stills.map(() => "---").join(" | ")} |`];
lines.push(`| (what) | ${stills.map((s) => s.what + (s.cigar === "out" ? ", cigar out" : "")).join(" | ")} |`);
if (stills.some((s) => s.beat !== undefined)) lines.push(`| breath.beat (sent to the body) | ${stills.map((s) => s.beat ?? "").join(" | ")} |`);
for (const n of names) lines.push(`| ${n} | ${stills.map((s) => s.shapes[n] ?? 0).join(" | ")} |`);
fs.writeFileSync(path.join(out, `${name}.table.md`), lines.join("\n") + "\n");
console.log(lines.join("\n"));
