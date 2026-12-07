#!/usr/bin/env node
// node pipeline/look/bench/hands_tools/stroke_stills.mjs --out <folder> [--tier rough] [--thing stack.You.0] [--to "0,-0.44"] [--preset hand.before-draw] [--seed 1987]
// The page's own code in live play (mouse hands), the bound's flag asked in the page's address (?handsBound=1):
// the pointer is put on a thing of his own, the button is pressed and held, the pointer is put on a place of the
// far felt, the hand waits, the button comes up and the last stroke sends the thing. Three stills from the eyes,
// nothing of the page changed, hidden or moved:
//   <folder>/a_<tier>.jpg  the tick the button comes up: the hand where it waits, the thing in it
//   <folder>/b_<tier>.jpg  the tick the wrist's step is largest (the last of them where several are equal)
//   <folder>/c_<tier>.jpg  the first tick from which the thing lies still to the end of the reading
// The ticks are found on a first page (rough tier, stepped tick by tick); the stills are drawn on a second page
// given the same events at the same ticks, and the wrist there is checked against the first at each still.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, unlinkSync } from "node:fs";
import { resolve } from "node:path";
import { args, openPage, pngOf, record } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const out = resolve(a.flag("out", "out/work/stroke_stills"));
const tier = a.flag("tier", "rough");
const thing = a.flag("thing", "stack.You.0");
const to = a.flag("to", "0,-0.44").split(",").map(Number);
const preset = a.flag("preset", "hand.before-draw");
// The night's seed is named: live play with none named draws one from the browser, and no two runs are then one night.
const seed = Number(a.flag("seed", "1987"));
const READ = 300;
// The place is on the felt: the pointer is put where that point of the felt is seen (as the bench of
// tests/hands.mouse-reach.test.ts puts it), not where a point at the held thing's height over it is seen.
const feltY = JSON.parse(readFileSync(resolve(root, "config/showcase.json"), "utf8")).seat.tableHeightM;
const dirty = execFileSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }).trim();
const made = { ...record({}), commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim() + (dirty ? "+changes" : "") };
mkdirSync(out, { recursive: true });
const query = { mode: "live", preset, handsBound: "1" };

/** In the page: sit, take the thing, hold it over the far place, wait; then the button up and `stops` ticks after it, a still at each when `draw`. */
const play = async (page, stops, draw) =>
  page.evaluate(async ({ thing, to, stops, draw, READ, feltY }) => {
    const v = window.vrPoker;
    await v.ready;
    v.sit();
    const settle = (most) => {
      let ticks = 0, last = null;
      for (; ticks < most; ticks++) {
        const w = v.step(1);
        const now = [...w.hands.left.wrist.p, ...w.hands.right.wrist.p];
        const still = last && now.every((n, i) => Math.abs(n - last[i]) < 1e-6);
        last = now;
        if (ticks > 60 && still) break;
      }
      return ticks;
    };
    const t0 = settle(600);
    const at = v.state().things.list.find((t) => t.id === thing);
    if (!at) return { error: `no thing ${thing}` };
    // (a copy: the page's world moves the thing's place in the same array)
    const lay = [...at.p];
    const xy = v.mouseAt(lay);
    v.mouse({ type: "move", x: xy[0], y: xy[1] });
    const t1 = settle(600);
    v.mouse({ type: "down" });
    const t2 = settle(600);
    const place = [to[0], feltY, to[1]];
    const far = v.mouseAt(place);
    v.mouse({ type: "move", x: far[0], y: far[1] });
    const t3 = settle(900);
    const w0 = v.state();
    const side = w0.hands.left.holds === thing ? "left" : w0.hands.right.holds === thing ? "right" : null;
    if (!side) return { error: `the thing is in no hand after the wait (left ${w0.hands.left.holds}, right ${w0.hands.right.holds})` };
    const where = (w) => w.things.list.find((x) => x.id === thing);
    const row = (w, after, before) => {
      const t = where(w);
      // (copies: the page's world moves a free thing's place in the same array from tick to tick)
      return { after, tick: w.tick, wrist: [...w.hands[side].wrist.p], stepMm: before ? Math.hypot(...w.hands[side].wrist.p.map((n, i) => n - before[i])) * 1000 : 0, holds: w.hands[side].holds, thing: t ? [...t.p] : null, kind: t ? t.kind : null, where: t ? (t.where ?? null) : null };
    };
    v.mouse({ type: "up" });
    const read = [row(w0, 0, null)];
    const stills = [];
    if (draw && stops.includes(0)) stills.push({ after: 0, wrist: [...w0.hands[side].wrist.p], png: v.still("eyes") });
    let w = w0;
    const n = draw ? Math.max(...stops) : READ;
    for (let i = 1; i <= n; i++) {
      const before = [...w.hands[side].wrist.p];
      w = v.step(1);
      read.push(row(w, i, before));
      if (draw && stops.includes(i)) stills.push({ after: i, wrist: [...w.hands[side].wrist.p], png: v.still("eyes") });
    }
    return { side, lay, place, pointer: far, settledAfter: [t0, t1, t2, t3], read: draw ? [] : read, stills };
  }, { thing, to, stops, draw, READ, feltY });

let code = 0;
try {
  // first page: the reading
  const one = await openPage({ width: 1280, height: 720, tier: "rough", seed, query });
  let first;
  try { first = await play(one.page, [], false); } finally { await one.close(); }
  if (first.error) throw new Error(first.error);
  let fastest = first.read[1];
  // (the stroke's steps are equal: of the ticks with the largest step, the last)
  for (const r of first.read) if (r.stepMm > fastest.stepMm - 1e-6) fastest = r;
  const moved = (p, q) => Math.hypot(...p.map((n, i) => n - q[i]));
  let rest = first.read.length - 1;
  while (rest > 0 && first.read[rest - 1].thing && moved(first.read[rest - 1].thing, first.read[rest].thing) < 1e-6) rest--;
  const end = first.read[rest];
  const last = first.read[first.read.length - 1];
  const letGo = first.read.find((r) => r.holds === null);
  const offMm = Math.hypot(last.thing[0] - first.place[0], last.thing[2] - first.place[2]) * 1000;
  const reading = {
    seed, thing, layAt: first.lay, hand: first.side, place: first.place, pointer: first.pointer, settledAfter: first.settledAfter,
    buttonUpAtTick: first.read[0].tick, fastest: { after: fastest.after, stepMm: fastest.stepMm, wrist: fastest.wrist },
    firstTickNotHolding: letGo ? letGo.after : null, atRest: { after: end.after, thing: end.thing, kind: end.kind },
    stillLyingStillAtTheEndOf: READ, fromThePlaceAcrossTheFeltMm: offMm,
    wristStepsMm: first.read.slice(1, Math.max(end.after, fastest.after) + 1).map((r) => Number(r.stepMm.toFixed(3))),
    rows: first.read.filter((r) => r.after <= 12 || r.after % 20 === 0).map((r) => ({ after: r.after, holds: r.holds, where: r.where, stepMm: Number(r.stepMm.toFixed(3)), wrist: r.wrist.map((n) => Number(n.toFixed(4))), thing: r.thing ? r.thing.map((n) => Number(n.toFixed(4))) : null })),
  };
  // second page: the three stills
  const stops = [0, fastest.after, end.after];
  const two = await openPage({ width: 1280, height: 720, tier, seed, query });
  try {
    const drawn = await play(two.page, stops, true);
    if (drawn.error) throw new Error(drawn.error);
    const names = ["a", "b", "c"];
    const what = ["the tick the button comes up: the hand where it waits, the thing in it", "the tick the wrist's step is largest (the last of them where several are equal)", "the first tick from which the thing lies still to the end of the reading"];
    drawn.stills.forEach((s, i) => {
      const want = first.read[s.after].wrist;
      const same = s.wrist.every((n, k) => Math.abs(n - want[k]) < 1e-9);
      if (!same) code = 2;
      const png = `${out}/${names[i]}_${tier}.png`;
      const jpg = `${out}/${names[i]}_${tier}.jpg`;
      writeFileSync(png, pngOf(s.png));
      execFileSync("python3", ["-c", "import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert('RGB').save(sys.argv[2], quality=90)", png, jpg]);
      unlinkSync(png);
      writeFileSync(`${jpg}.record.json`, JSON.stringify({ ...made, what: `live play, ?handsBound=1: a thing of his own taken, held over a place of the far felt, the button let up; one still from the eyes at ${what[i]}`, tier, preset, format: "1280x720", jpegQuality: 90, ticksAfterTheButtonUp: s.after, sameWristAsTheReading: same, reading }, null, 2) + "\n");
    });
    console.log(`tier ${tier}, ${thing} by the ${first.side} hand to (${to[0]}, ${to[1]}): stills at ${stops.join(", ")} ticks after the button up; largest wrist step ${fastest.stepMm.toFixed(2)} mm; let go at ${reading.firstTickNotHolding}; at rest at ${end.after}, ${offMm.toFixed(1)} mm from the place, kind ${end.kind}; same wrists ${code === 0}`);
  } finally { await two.close(); }
} catch (e) { console.error(String(e).slice(0, 400)); code = 1; }
process.exit(code);
