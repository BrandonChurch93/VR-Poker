// npx tsx tools/lib/caption-night.ts [--mode capture|autopilot] [--seeds 1,2,3] [--out FILE.json] [--ceiling TICKS] [--off]
// The caption measure over a scripted night (kit/09-QA-GAUNTLET.md, row 13, evidence: "The caption measure over a
// scripted night"; kit/07-QUALITY-BAR.md, Measures: "Captions over a scripted night"). Row 13's words: "On by
// default; inside the view; never over a man's face or the player's cards; in step with the voice or, for a line
// with no voice yet, with its silent timing; hidden by `captions.captureSwitch`".
// The night is the game's own (src/capture/worldtake.ts, startNight at "night.first", every system, the made-up
// player), stepped a tick at a time to its end. On EVERY tick, for every caption in world.ui.captions:
//   its rectangle on the view (src/ui/placer.ts rectOfPlacement, the view of the eyes that is drawn) must lie inside
//   the view, clear of each man's face and clear of each of the player's cards. No margin is added and none is
//   forgiven: boxes that touch pass.
//   A face: the men's own box around "his head, his hair and what he has in his mouth" (src/ui/system.ts faceBox)
//   is a cube half a metre a side for a man whose head is not built, and from the seat its far corners are seen
//   well wide of the head. So the fault is read against the ROUND that fills that box, an ellipsoid touching its
//   six sides: the rays of the caption's rectangle must pass outside it (roundReach). A caption over the box's
//   rectangle alone is counted and printed (faceBoxTicks), not failed: a corner of the box holds air.
//   A card: the card's place with the ui's own pad about it (ui.cardPadM). The engine's one box around ALL his
//   cards (playerCardsBox) holds the air between a card in his hand and a card on its way to him: a caption over
//   that box is counted and printed (cardsBoxTicks), not failed; a caption over a card is.
// "In step": for every line the talk starts (world.talk.started, what "line"), the first tick its caption is in the
// world against the line's startTick, and the last tick against its end (the tick it was cut, else endTick: the
// voice file's length, else the silent length). Both are printed as measures in ticks, with the line each was read from; a line
// said and never drawn fails. A fault is printed with how deep it went: for a card in degrees of the view, for a
// face as how far in from the edge of the head's round toward its middle the caption reached.
// "Hidden by the switch" (--off): the night is started with captions off, as `captions=0` does in a capture
// (src/capture/worldtake.ts, o.captions); any caption in the world then is the fault.
// The boxes are the engine's own: that a head's box holds the head that is drawn is seen in the sheet of frames
// (node tools/nightsheet.mjs), not here; a round head's edge may be hair, not face, and the depth says how far in. The reading test is a reader's and no part of this measure.
// Ticks are the game's own; no wall clock is read but to print how long the measure took. No browser, nothing drawn.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { config } from "../../src/core/config";
import type { Mode } from "../../src/core/world";
import type { ManName } from "../../src/game/events";
import { startNight } from "../../src/capture/worldtake";
import { countTimed, readTheList, silentLengths, LIST_READ, SILENT_LENGTHS } from "../../src/sound/testing/listread";
import { eyesView, rectOfBox, rectOfPlacement, turn, viewRect, type Box, type Rect, type SeatView } from "../../src/ui/placer";
import { faceBox, playerCardsBox } from "../../src/ui/system";
import { ui } from "../../src/ui/tuning";
import { wordTimesOf } from "../../src/talk/captions";

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];
/** The longest a night may run before it is called not ended, in ticks (two hours of the game's time). */
export const CEILING_TICKS = config.clock.tickHz * 60 * 120;

export interface Fault {
  ticks: number;
  first: { tick: number; lineId: string };
  /** The most the caption's box was over the other box (or out of the view), in degrees of the view: the lesser side of what the two share. */
  deepestDegrees: number;
  /** For a face: how far in from the edge of the head's round toward its middle the caption reached at its deepest, 0 to 1. */
  deepestPart?: number;
}
export interface CaptionNight {
  seed: number;
  mode: string;
  /** How the night's lines were timed: "the list read" (the page's night: a line lasts its voice file's length) or
   *  "silent lengths" (Node's old night, no list read: another night, with other ticks). src/sound/testing/listread.ts. */
  timed: string;
  /** Lines of the script that last a voice file's length in this process (0 with silent lengths). */
  linesTimed: number;
  /** True when the night was started with the capture switch (captions off). */
  switchedOff: boolean;
  ended: boolean;
  ticks: number;
  /** world.ui.captionsOn before the first step: "On by default". */
  onAtStart: boolean;
  /** Lines (rows with a caption) the talk started. */
  linesSaid: number;
  /** Of them, those whose caption had a place on at least one tick. */
  linesDrawn: number;
  neverDrawn: string[];
  /** Caption-ticks: one for every caption in the world on every tick. */
  captionTicks: number;
  /** Of them, those with a place (drawn). The rest had no free place that tick and were not drawn. */
  drawnTicks: number;
  /** Caption-ticks over the rectangle of a man's whole face box (corners and all): a measure, not the fault. */
  faceBoxTicks: number;
  /** Caption-ticks over the engine's one box around all the player's cards (playerCardsBox): a measure, not the fault. */
  cardsBoxTicks: number;
  /** Keyed by the fault's words: "outside the view", "over Sal's face", "over the player's cards". */
  faults: Record<string, Fault>;
  /** The caption's first tick in the world less the line's startTick: the most it came late, the most it came early. */
  lateTicks: number;
  earlyTicks: number;
  /** The caption's last tick in the world less the line's end: the most it stayed on, the most it left early. */
  staysTicks: number;
  leavesEarlyTicks: number;
  /** The line each of the four was read from, with the tick of its caption: "late", "early", "stays", "leavesEarly". */
  outOfStep: Record<string, { lineId: string; tick: number }>;
  wallSeconds: number;
  threw: string | null;
}
export const emptyNight = (seed: number, mode: string): CaptionNight => ({ seed, mode, timed: SILENT_LENGTHS, linesTimed: 0, switchedOff: false, ended: false, ticks: 0, onAtStart: false, linesSaid: 0, linesDrawn: 0, neverDrawn: [], captionTicks: 0, drawnTicks: 0, faceBoxTicks: 0, cardsBoxTicks: 0, faults: {}, lateTicks: 0, earlyTicks: 0, staysTicks: 0, leavesEarlyTicks: 0, outOfStep: {}, wallSeconds: 0, threw: null });

const over = (a: Rect, b: Rect): boolean => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
const degrees = (tangent: number) => (Math.atan(tangent) * 180) / Math.PI;
/** How far a is over b: the lesser side of the rectangle they share, in degrees of the view; 0 when they share none. */
export const overlapDegrees = (a: Rect, b: Rect): number => {
  if (!over(a, b)) return 0;
  return Math.min(degrees(Math.min(a.x1, b.x1)) - degrees(Math.max(a.x0, b.x0)), degrees(Math.min(a.y1, b.y1)) - degrees(Math.max(a.y0, b.y0)));
};
/** How far a leaves the view by its worst edge, in degrees. */
const outsideDegrees = (a: Rect, view: Rect): number => Math.max(0, degrees(view.x0) - degrees(a.x0), degrees(a.x1) - degrees(view.x1), degrees(view.y0) - degrees(a.y0), degrees(a.y1) - degrees(view.y1));
type V3 = [number, number, number];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const less = (a: V3, b: V3, t: number): V3 => [a[0] - b[0] * t, a[1] - b[1] * t, a[2] - b[2] * t];
/**
 * How near the rays of a rectangle of the view pass the middle of the round that fills a box (the ellipsoid that
 * touches its six sides), in half-sizes of that round: 0 when a ray goes through the middle, under 1 when the rays
 * cut the round, 1 when they graze it, over 1 when they pass it. Exact: the room is scaled so the round is a ball
 * of radius 1 about the origin (rays stay straight), and the distance is taken from the origin to the solid
 * four-sided cone of the rectangle's rays.
 */
export const roundReach = (view: SeatView, rect: Rect, box: Box): number => {
  const h: V3 = [(box.max[0] - box.min[0]) / 2, (box.max[1] - box.min[1]) / 2, (box.max[2] - box.min[2]) / 2];
  if (!(h[0] > 0 && h[1] > 0 && h[2] > 0)) return Infinity;
  const scaled = (v: readonly number[]): V3 => [v[0]! / h[0], v[1]! / h[1], v[2]! / h[2]];
  // From the cone's point (the eyes) to the middle of the round, in the scaled room.
  const p = scaled([(box.min[0] + box.max[0]) / 2 - view.eye[0], (box.min[1] + box.max[1]) / 2 - view.eye[1], (box.min[2] + box.max[2]) / 2 - view.eye[2]]);
  const rays = ([[rect.x0, rect.y0], [rect.x1, rect.y0], [rect.x1, rect.y1], [rect.x0, rect.y1]] as const).map(([x, y]) => scaled(turn([x, y, -1], view.q)));
  const middle: V3 = [rays[0]![0] + rays[1]![0] + rays[2]![0] + rays[3]![0], rays[0]![1] + rays[1]![1] + rays[2]![1] + rays[3]![1], rays[0]![2] + rays[1]![2] + rays[2]![2] + rays[3]![2]];
  const toRay = (d: V3) => {
    const t = Math.max(0, dot(p, d) / dot(d, d));
    const off = less(p, d, t);
    return Math.sqrt(dot(off, off));
  };
  let inside = true;
  let nearest = Infinity;
  for (let i = 0; i < 4; i++) {
    const a = rays[i]!;
    const b = rays[(i + 1) % 4]!;
    const n = cross(a, b);
    if (dot(n, p) * Math.sign(dot(n, middle)) < 0) inside = false;
    // The nearest point of the side between rays a and b: on the flat between them, else on one of the two rays.
    const aa = dot(a, a), ab = dot(a, b), bb = dot(b, b), pa = dot(p, a), pb = dot(p, b);
    const det = aa * bb - ab * ab;
    const s = det > 0 ? (pa * bb - pb * ab) / det : -1;
    const t = det > 0 ? (pb * aa - pa * ab) / det : -1;
    let d: number;
    if (s >= 0 && t >= 0) {
      const off = less(less(p, a, s), b, t);
      d = Math.sqrt(dot(off, off));
    } else d = Math.min(toRay(a), toRay(b));
    if (d < nearest) nearest = d;
  }
  return inside ? 0 : nearest;
};

/** What is wrong with one drawn caption on one tick, in row 13's words. `rect` null: it is not in front of the eyes. */
export const faultsOf = (view: Rect, rect: Rect | null, faces: readonly { man: string; rect: Rect | null }[], cards: Rect | readonly (Rect | null)[] | null): string[] => {
  if (!rect) return ["outside the view"];
  const out: string[] = [];
  if (rect.x0 < view.x0 || rect.x1 > view.x1 || rect.y0 < view.y0 || rect.y1 > view.y1) out.push("outside the view");
  for (const f of faces) if (f.rect && over(rect, f.rect)) out.push(`over ${f.man}'s face`);
  const each: readonly (Rect | null)[] = cards === null ? [] : Array.isArray(cards) ? cards : [cards as Rect];
  if (each.some((card) => card && over(rect, card))) out.push("over the player's cards");
  return out;
};

/**
 * The tick a line's caption is owed from. "In step with the voice": the tick the line's first word starts in its
 * voice file, where the sound gives checked word times (a sneeze or a laugh may sound before the word); "with its
 * silent timing": the tick the line starts. Never after the line's end. Pure.
 */
export const owedTick = (startTick: number, endTick: number, firstWordSeconds: number | null, tickHz: number): number =>
  firstWordSeconds === null ? startTick : Math.min(endTick, startTick + Math.round(firstWordSeconds * tickHz));

export const measureNight = (seed: number, o: { mode?: Mode; ceiling?: number; captions?: boolean } = {}): CaptionNight => {
  const mode = o.mode ?? "capture";
  const r = emptyNight(seed, mode);
  r.switchedOff = o.captions === false;
  // Which night this is, read from the sound itself and not from what was asked.
  r.linesTimed = countTimed().linesTimed;
  r.timed = r.linesTimed ? LIST_READ : SILENT_LENGTHS;
  const began = Date.now();
  try {
    const night = startNight({ preset: "night.first", seed, mode, autoplay: true, ...(o.captions === false ? { captions: false } : {}) });
    const world = night.engine.world;
    r.onAtStart = world.ui.captionsOn;
    const ceiling = o.ceiling ?? CEILING_TICKS;
    // A line said: when it started, when it ends, and the first and last tick its caption was in the world.
    const lines = new Map<string, { lineId: string; start: number; owed: number; end: number; first: number | null; last: number | null; drawn: boolean; spoken: number }>();
    const open = new Map<string, string>(); // lineId -> the key of its saying that is still open
    while (!world.game.over && r.ticks < ceiling) {
      night.engine.step(1);
      r.ticks++;
      for (const l of world.talk.started) {
        if (l.what !== "line") continue;
        const key = `${l.lineId}@${l.startTick}`;
        lines.set(key, { lineId: l.lineId, start: l.startTick, owed: owedTick(l.startTick, l.endTick, wordTimesOf(l.lineId)?.[0]?.start ?? null, config.clock.tickHz), end: l.cutTick ?? l.endTick, first: null, last: null, drawn: false, spoken: l.startTick });
        open.set(l.lineId, key);
      }
      // A line that another line cuts leaves world.talk.speaking on the tick of the cut: its end is then the last
      // tick it was being said, not the end it was started with.
      for (const l of world.talk.speaking) {
        const said = lines.get(`${l.lineId}@${l.startTick}`);
        if (!said) continue;
        said.end = l.cutTick ?? l.endTick;
        said.spoken = world.tick;
      }
      const caps = world.ui.captions;
      if (caps.length === 0) continue;
      const view = eyesView(world.hands.head, config);
      const whole = viewRect(view);
      let faces: { man: string; box: Box; rect: Rect | null }[] | null = null;
      let cards: (Rect | null)[] | undefined;
      let cardsBox: Rect | null = null;
      for (const cap of caps) {
        r.captionTicks++;
        const said = lines.get(open.get(cap.lineId) ?? "");
        if (said) {
          if (said.first === null) said.first = world.tick;
          said.last = world.tick;
        }
        if (!cap.place) continue;
        r.drawnTicks++;
        if (said) said.drawn = true;
        faces ??= MEN.map((man) => {
          const box = faceBox(world, man, config);
          return { man, box, rect: rectOfBox(view, box) };
        });
        if (cards === undefined) {
          const pad = ui.cardPadM;
          cards = world.things.list.filter((t) => t.kind === "card" && t.owner === "You" && t.where !== "away").map((t) => rectOfBox(view, { min: [t.p[0] - pad, t.p[1] - pad, t.p[2] - pad], max: [t.p[0] + pad, t.p[1] + pad, t.p[2] + pad] }));
          const box = playerCardsBox(world);
          cardsBox = box ? rectOfBox(view, box) : null;
        }
        const rect = rectOfPlacement(view, cap.place);
        if (rect && cardsBox && over(rect, cardsBox)) r.cardsBoxTicks++;
        // A face is in the caption's way only when the caption's rays cut the round of the head (see the top).
        const reach = new Map<string, number>();
        const inWay = faces.map((face) => {
          if (!rect || !face.rect || !over(rect, face.rect)) return { man: face.man, rect: null };
          r.faceBoxTicks++;
          const near = roundReach(view, rect, face.box);
          reach.set(`over ${face.man}'s face`, near);
          return { man: face.man, rect: near < 1 ? face.rect : null };
        });
        for (const kind of faultsOf(whole, rect, inWay, cards)) {
          const f = (r.faults[kind] ??= { ticks: 0, first: { tick: world.tick, lineId: cap.lineId }, deepestDegrees: 0 });
          f.ticks++;
          if (reach.has(kind)) {
            const part = +(1 - reach.get(kind)!).toFixed(3);
            if (part > (f.deepestPart ?? 0)) f.deepestPart = part;
            continue;
          }
          const deep = !rect ? 0 : kind === "outside the view" ? outsideDegrees(rect, whole) : Math.max(0, ...cards.map((o) => (o ? overlapDegrees(rect, o) : 0)));
          if (deep > f.deepestDegrees) f.deepestDegrees = +deep.toFixed(2);
        }
      }
    }
    r.ended = world.game.over;
    for (const l of lines.values()) {
      if (l.spoken < l.end && l.spoken < world.tick) l.end = l.spoken; // cut
      r.linesSaid++;
      if (l.drawn) r.linesDrawn++;
      else if (l.end <= world.tick) r.neverDrawn.push(l.lineId); // a line still being said when the measure stopped is not held against it
      else r.linesSaid--;
      if (l.first === null || l.last === null) continue;
      const most = (name: "lateTicks" | "earlyTicks" | "staysTicks" | "leavesEarlyTicks", by: number, tick: number) => {
        if (by <= r[name]) return;
        r[name] = by;
        r.outOfStep[name.replace(/Ticks$/, "")] = { lineId: l.lineId, tick };
      };
      most("lateTicks", l.first - l.owed, l.first);
      most("earlyTicks", l.owed - l.first, l.first);
      if (l.end <= world.tick) {
        most("staysTicks", l.last - l.end, l.last);
        most("leavesEarlyTicks", l.end - l.last, l.last);
      }
    }
  } catch (e) {
    r.threw = (e as Error).message.split("\n")[0]!.slice(0, 300);
  }
  r.wallSeconds = +((Date.now() - began) / 1000).toFixed(1);
  return r;
};

export const captionNightOk = (n: CaptionNight): boolean => {
  if (n.threw !== null || !n.ended) return false;
  // With the switch: lines were said and not one caption was in the world.
  if (n.switchedOff) return n.linesSaid > 0 && n.captionTicks === 0;
  return n.onAtStart && n.linesSaid > 0 && n.drawnTicks > 0 && n.neverDrawn.length === 0 && Object.keys(n.faults).length === 0;
};

const num = (n: number) => n.toLocaleString("en-US");
export const captionLine = (n: CaptionNight): string => {
  const head = `${captionNightOk(n) ? "PASS" : "FAIL"}  seed ${n.seed}, ${n.mode}, ${n.timed}: `;
  if (n.threw) return `${head}threw: ${n.threw}`;
  const end = n.ended ? `the night ended at tick ${num(n.ticks)}` : `the night did NOT end in ${num(n.ticks)} ticks`;
  if (n.switchedOff) return `${head}${end}; with the capture switch (${config.captions.captureSwitch}) ${num(n.linesSaid)} lines were said and ${num(n.captionTicks)} caption-ticks were in the world`;
  const at = (name: string) => (n.outOfStep[name] ? ` (${n.outOfStep[name]!.lineId}, tick ${n.outOfStep[name]!.tick})` : "");
  const faults = Object.entries(n.faults).map(([kind, f]) => `${kind} in ${num(f.ticks)} ticks (first at tick ${f.first.tick}, ${f.first.lineId}; ${f.deepestPart !== undefined ? `at most ${Math.round(f.deepestPart * 100)}% of the way in from the edge of his head's round to its middle` : `by at most ${f.deepestDegrees.toFixed(1)} degrees`})`);
  return (
    `${head}${end}; captions ${n.onAtStart ? "on" : "OFF"} at the start; ${num(n.linesDrawn)} of ${num(n.linesSaid)} lines said had a drawn caption` +
    (n.neverDrawn.length ? ` (never drawn: ${n.neverDrawn.slice(0, 3).join(", ")}${n.neverDrawn.length > 3 ? ", ..." : ""})` : "") +
    `; ${num(n.drawnTicks)} of ${num(n.captionTicks)} caption-ticks drawn (${num(n.captionTicks - n.drawnTicks)} with no free place); ` +
    (faults.length ? faults.join("; ") : "0 outside the view, 0 over a man's face, 0 over the player's cards") +
    `; measures, not faults: over the rectangle of a man's whole face box, corners and all, in ${num(n.faceBoxTicks)} ticks; over the one box around all the player's cards, air and all, in ${num(n.cardsBoxTicks)} ticks` +
    `; against the voice (owed from the tick the line's first word starts in its file) or the silent timing: on at most ${n.lateTicks} ticks late${at("late")} and ${n.earlyTicks} early${at("early")}, off at most ${n.staysTicks} ticks after the end${at("stays")} and ${n.leavesEarlyTicks} before it${at("leavesEarly")}`
  );
};

const main = async () => {
  const arg = (name: string) => {
    const i = process.argv.indexOf(name);
    return i > 0 ? process.argv[i + 1] : undefined;
  };
  const mode = (arg("--mode") ?? "capture") as Mode;
  const seeds = (arg("--seeds") ?? String(config.seed ?? 1)).split(",").map(Number).filter(Number.isFinite);
  const ceiling = Number(arg("--ceiling") ?? CEILING_TICKS);
  const off = process.argv.includes("--off");
  const out = arg("--out");
  // The page reads the sound's list before a night, so the page's night is the list-read one; --timed silent asks
  // for Node's old night (every line its silent length: "with no voice yet, with its silent timing").
  const timedAsked = arg("--timed") ?? "list";
  if (timedAsked !== "list" && timedAsked !== "silent") {
    console.error("--timed is list (the page's night, the default) or silent.");
    process.exit(2);
  }
  const read = timedAsked === "list" ? await readTheList() : silentLengths();
  console.log(read.said);
  const nights = seeds.map((s) => measureNight(s, { mode, ceiling, ...(off ? { captions: false } : {}) }));
  for (const n of nights) console.log(`${captionLine(n)} [${n.wallSeconds} s]`);
  if (out) {
    mkdirSync(dirname(resolve(out)), { recursive: true });
    // The commit the measure is of, with "+changes" when the game's own files differ from it (as tools/nightsheet.mjs writes it).
    const git = (a: string[]) => (spawnSync("git", a, { encoding: "utf8" }).stdout || "").trim();
    const commit = `${git(["rev-parse", "--short=8", "HEAD"])}${git(["status", "--porcelain", "--", "src", "public", "config", "script"]) ? "+changes" : ""}`;
    writeFileSync(resolve(out), JSON.stringify({ what: "caption-night", commit, mode, timed: read.timed, listRead: read.said, switchedOff: off, tickHz: config.clock.tickHz, ceilingTicks: ceiling, nights: nights.map((n) => ({ ...n, ok: captionNightOk(n), line: captionLine(n) })) }, null, 1) + "\n");
  }
  process.exit(nights.length > 0 && nights.every(captionNightOk) ? 0 : 1);
};
if (process.argv[1] && /caption-night\.ts$/.test(process.argv[1])) void main();
