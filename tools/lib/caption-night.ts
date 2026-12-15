// npx tsx tools/lib/caption-night.ts [--mode capture|autopilot] [--seeds 1,2,3] [--out FILE.json] [--ceiling TICKS] [--off]
// The caption measure over a scripted night (kit/09-QA-GAUNTLET.md, row 13, evidence: "The caption measure over a
// scripted night"; kit/07-QUALITY-BAR.md, Measures: "Captions over a scripted night"). Row 13's words: "On by
// default; inside the view; never over a man's face or the player's cards; in step with the voice or, for a line
// with no voice yet, with its silent timing; hidden by `captions.captureSwitch`".
// The night is the game's own (src/capture/worldtake.ts, startNight at "night.first", every system, the made-up
// player), stepped a tick at a time to its end. On EVERY tick, for every caption in world.ui.captions:
//   its rectangle on the view (src/ui/placer.ts rectOfPlacement, the view of the eyes that is drawn) must lie inside
//   the view, clear of each man's face (src/ui/system.ts faceBox: his head, his hair, what is in his mouth) and
//   clear of the player's cards (playerCardsBox). No margin is added and none is forgiven: boxes that touch pass.
// "In step": for every line the talk starts (world.talk.started, what "line"), the first tick its caption is in the
// world against the line's startTick, and the last tick against its end (cutTick, else endTick: the voice file's
// length, else the silent length). Both are printed as measures in ticks; a line said and never drawn fails.
// "Hidden by the switch" (--off): the night is started with captions off, as `captions=0` does in a capture
// (src/capture/worldtake.ts, o.captions); any caption in the world then is the fault.
// The boxes are the engine's own: that a face's box holds the face that is drawn is seen in the sheet of frames
// (node tools/nightsheet.mjs), not here. The reading test is a reader's and no part of this measure.
// Ticks are the game's own; no wall clock is read but to print how long the measure took. No browser, nothing drawn.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { config } from "../../src/core/config";
import type { Mode } from "../../src/core/world";
import type { ManName } from "../../src/game/events";
import { startNight } from "../../src/capture/worldtake";
import { eyesView, rectOfBox, rectOfPlacement, viewRect, type Rect } from "../../src/ui/placer";
import { faceBox, playerCardsBox } from "../../src/ui/system";

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];
/** The longest a night may run before it is called not ended, in ticks (two hours of the game's time). */
export const CEILING_TICKS = config.clock.tickHz * 60 * 120;

export interface Fault {
  ticks: number;
  first: { tick: number; lineId: string };
}
export interface CaptionNight {
  seed: number;
  mode: string;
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
  /** Keyed by the fault's words: "outside the view", "over Sal's face", "over the player's cards". */
  faults: Record<string, Fault>;
  /** The caption's first tick in the world less the line's startTick: the most it came late, the most it came early. */
  lateTicks: number;
  earlyTicks: number;
  /** The caption's last tick in the world less the line's end: the most it stayed on, the most it left early. */
  staysTicks: number;
  leavesEarlyTicks: number;
  wallSeconds: number;
  threw: string | null;
}
export const emptyNight = (seed: number, mode: string): CaptionNight => ({ seed, mode, switchedOff: false, ended: false, ticks: 0, onAtStart: false, linesSaid: 0, linesDrawn: 0, neverDrawn: [], captionTicks: 0, drawnTicks: 0, faults: {}, lateTicks: 0, earlyTicks: 0, staysTicks: 0, leavesEarlyTicks: 0, wallSeconds: 0, threw: null });

const over = (a: Rect, b: Rect): boolean => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
/** What is wrong with one drawn caption on one tick, in row 13's words. `rect` null: it is not in front of the eyes. */
export const faultsOf = (view: Rect, rect: Rect | null, faces: readonly { man: string; rect: Rect | null }[], cards: Rect | null): string[] => {
  if (!rect) return ["outside the view"];
  const out: string[] = [];
  if (rect.x0 < view.x0 || rect.x1 > view.x1 || rect.y0 < view.y0 || rect.y1 > view.y1) out.push("outside the view");
  for (const f of faces) if (f.rect && over(rect, f.rect)) out.push(`over ${f.man}'s face`);
  if (cards && over(rect, cards)) out.push("over the player's cards");
  return out;
};

export const measureNight = (seed: number, o: { mode?: Mode; ceiling?: number; captions?: boolean } = {}): CaptionNight => {
  const mode = o.mode ?? "capture";
  const r = emptyNight(seed, mode);
  r.switchedOff = o.captions === false;
  const began = Date.now();
  try {
    const night = startNight({ preset: "night.first", seed, mode, autoplay: true, ...(o.captions === false ? { captions: false } : {}) });
    const world = night.engine.world;
    r.onAtStart = world.ui.captionsOn;
    const ceiling = o.ceiling ?? CEILING_TICKS;
    // A line said: when it started, when it ends, and the first and last tick its caption was in the world.
    const lines = new Map<string, { lineId: string; start: number; end: number; first: number | null; last: number | null; drawn: boolean }>();
    const open = new Map<string, string>(); // lineId -> the key of its saying that is still open
    while (!world.game.over && r.ticks < ceiling) {
      night.engine.step(1);
      r.ticks++;
      for (const l of world.talk.started) {
        if (l.what !== "line") continue;
        const key = `${l.lineId}@${l.startTick}`;
        lines.set(key, { lineId: l.lineId, start: l.startTick, end: l.cutTick ?? l.endTick, first: null, last: null, drawn: false });
        open.set(l.lineId, key);
      }
      for (const l of world.talk.speaking) {
        const said = lines.get(`${l.lineId}@${l.startTick}`);
        if (said) said.end = l.cutTick ?? l.endTick;
      }
      const caps = world.ui.captions;
      if (caps.length === 0) continue;
      const view = eyesView(world.hands.head, config);
      const whole = viewRect(view);
      let faces: { man: string; rect: Rect | null }[] | null = null;
      let cards: Rect | null | undefined;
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
        faces ??= MEN.map((man) => ({ man, rect: rectOfBox(view, faceBox(world, man, config)) }));
        if (cards === undefined) {
          const box = playerCardsBox(world);
          cards = box ? rectOfBox(view, box) : null;
        }
        for (const kind of faultsOf(whole, rectOfPlacement(view, cap.place), faces, cards)) {
          const f = (r.faults[kind] ??= { ticks: 0, first: { tick: world.tick, lineId: cap.lineId } });
          f.ticks++;
        }
      }
    }
    r.ended = world.game.over;
    for (const l of lines.values()) {
      r.linesSaid++;
      if (l.drawn) r.linesDrawn++;
      else if (l.end <= world.tick) r.neverDrawn.push(l.lineId); // a line still being said when the measure stopped is not held against it
      else r.linesSaid--;
      if (l.first === null || l.last === null) continue;
      r.lateTicks = Math.max(r.lateTicks, l.first - l.start);
      r.earlyTicks = Math.max(r.earlyTicks, l.start - l.first);
      if (l.end <= world.tick) {
        r.staysTicks = Math.max(r.staysTicks, l.last - l.end);
        r.leavesEarlyTicks = Math.max(r.leavesEarlyTicks, l.end - l.last);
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
  const head = `${captionNightOk(n) ? "PASS" : "FAIL"}  seed ${n.seed}, ${n.mode}: `;
  if (n.threw) return `${head}threw: ${n.threw}`;
  const end = n.ended ? `the night ended at tick ${num(n.ticks)}` : `the night did NOT end in ${num(n.ticks)} ticks`;
  if (n.switchedOff) return `${head}${end}; with the capture switch (${config.captions.captureSwitch}) ${num(n.linesSaid)} lines were said and ${num(n.captionTicks)} caption-ticks were in the world`;
  const faults = Object.entries(n.faults).map(([kind, f]) => `${kind} in ${num(f.ticks)} ticks (first at tick ${f.first.tick}, ${f.first.lineId})`);
  return (
    `${head}${end}; captions ${n.onAtStart ? "on" : "OFF"} at the start; ${num(n.linesDrawn)} of ${num(n.linesSaid)} lines said had a drawn caption` +
    (n.neverDrawn.length ? ` (never drawn: ${n.neverDrawn.slice(0, 3).join(", ")}${n.neverDrawn.length > 3 ? ", ..." : ""})` : "") +
    `; ${num(n.drawnTicks)} of ${num(n.captionTicks)} caption-ticks drawn (${num(n.captionTicks - n.drawnTicks)} with no free place); ` +
    (faults.length ? faults.join("; ") : "0 outside the view, 0 over a man's face, 0 over the player's cards") +
    `; against the voice or the silent timing: on at most ${n.lateTicks} ticks late and ${n.earlyTicks} early, off at most ${n.staysTicks} ticks after the end and ${n.leavesEarlyTicks} before it`
  );
};

const main = () => {
  const arg = (name: string) => {
    const i = process.argv.indexOf(name);
    return i > 0 ? process.argv[i + 1] : undefined;
  };
  const mode = (arg("--mode") ?? "capture") as Mode;
  const seeds = (arg("--seeds") ?? String(config.seed ?? 1)).split(",").map(Number).filter(Number.isFinite);
  const ceiling = Number(arg("--ceiling") ?? CEILING_TICKS);
  const off = process.argv.includes("--off");
  const out = arg("--out");
  const nights = seeds.map((s) => measureNight(s, { mode, ceiling, ...(off ? { captions: false } : {}) }));
  for (const n of nights) console.log(`${captionLine(n)} [${n.wallSeconds} s]`);
  if (out) {
    mkdirSync(dirname(resolve(out)), { recursive: true });
    // The commit the measure is of, with "+changes" when the game's own files differ from it (as tools/nightsheet.mjs writes it).
    const git = (a: string[]) => (spawnSync("git", a, { encoding: "utf8" }).stdout || "").trim();
    const commit = `${git(["rev-parse", "--short=8", "HEAD"])}${git(["status", "--porcelain", "--", "src", "public", "config", "script"]) ? "+changes" : ""}`;
    writeFileSync(resolve(out), JSON.stringify({ what: "caption-night", commit, mode, switchedOff: off, tickHz: config.clock.tickHz, ceilingTicks: ceiling, nights: nights.map((n) => ({ ...n, ok: captionNightOk(n), line: captionLine(n) })) }, null, 1) + "\n");
  }
  process.exit(nights.length > 0 && nights.every(captionNightOk) ? 0 : 1);
};
if (process.argv[1] && /caption-night\.ts$/.test(process.argv[1])) main();
