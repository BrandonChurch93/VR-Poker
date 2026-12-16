// THE 22 ROWS OF F1 WITH NO RECORDING, ONE BY ONE (the lead's B8293, B8481 and B8512, Dec 16, 2026).
// F1.07, F1.09 to F1.15, F1.17, F1.21, F1.28, F1.30, F1.36 to F1.44 and F1.46 have no voice file. This file is
// their whole account, by ticks, on two real nights (night.first, seeds 2 and 1987, capture, the made-up player,
// the list read from the disk, the engine alone) and on the men's own step:
//   1. PER ID, NO RECORDING: no item of the shipped list, no mp3 and no ogg on the disk; a face file of the right
//      man that says `silent`, 1.2 s long; what that file moves above the mouth is the class the table says.
//   2. PER ID, NO SOUND FABRICATED: on the whole night no sound row, no line of the talk and no row of any man's
//      body or face carries the id.
//   3. PER CLASS, what a man does for the row with no sound:
//      "cue"   F1.17: played whole (its own voice and face) as the script's cue D2.r04 on Vince's face.
//      "body"  the men's own business, counted on the night (an action begun, or a tell held).
//      "face"  F1.10, F1.11, F1.12, F1.21, F1.41 and F1.42: src/faces/acts.ts adds the file's brows, lids and
//              nose to his live face. Barred on every tick of both nights: the first tick adds nothing, no
//              shape of the mouth and no other part of the face (line, head, eyes, breath, blink) differs from
//              the same face with no act, and what the act adds never steps in one tick by more than its own
//              file steps plus its ease (a blink's own lids aside).
//              THE SPOKEN HANDOFF (B8512): the first row of his that begins in an act takes the face from it
//              over 12 ticks, for good: barred on the nights (after the 12 ticks the face is the face with no
//              act to the act's end), on a second row in the same act, on a row he was saying when the act
//              began, and on a tick asked for alone (a saved world, and a second night stepped there).
//      "mouth" the file moves the jaw alone: with no recording there is nothing to act (nothing is played).
// PRINTED, not barred: the counts and ticks. Nothing here says a row is finished for the eye.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type ManState, type World } from "../src/core/world";
import { ACT_SECONDS, BAD_BEAT_KINDS, FACE_ACTS, PUFF_ACTION, SLOW_PUFF_VARIANT, aboveTheMouth, actFileOf, faceActAt, faceActsAt, firstRowSince, forgetActFiles, giveActFile } from "../src/faces/acts";
import { faceAt } from "../src/faces/face";
import { liveOf } from "../src/faces/live";
import { isMouthShape } from "../src/faces/names";
import { readPerformance } from "../src/faces/performance";
import type { Face, FaceGame, FaceWorld, Performance } from "../src/faces/types";
import type { ManName } from "../src/game/events";
import { faceRowWorld } from "../src/scenes/men/facerow";
import { menSystems } from "../src/scenes/sal/puppet/night";
import { readTheList } from "../src/sound/testing/listread";

type Class = "cue" | "body" | "face" | "mouth";
interface Row { id: string; man: ManName; cls: Class; action?: string; tell?: string }
const ROWS: Row[] = [
  { id: "F1.07", man: "Sal", cls: "mouth" },
  { id: "F1.09", man: "Sal", cls: "mouth" },
  { id: "F1.10", man: "Sal", cls: "face" },
  { id: "F1.11", man: "Sal", cls: "face", action: PUFF_ACTION },
  { id: "F1.12", man: "Sal", cls: "face", action: PUFF_ACTION },
  { id: "F1.13", man: "Sal", cls: "body", action: PUFF_ACTION, tell: "sal_puffs_faster" },
  { id: "F1.14", man: "Sal", cls: "body", action: "sip" },
  { id: "F1.15", man: "Sal", cls: "body", action: "shuffle" },
  { id: "F1.17", man: "Vince", cls: "cue", action: "laugh" },
  { id: "F1.21", man: "Vince", cls: "face" },
  { id: "F1.28", man: "Vince", cls: "body", tell: "vince_toothpick_stops" },
  { id: "F1.30", man: "Vince", cls: "body", action: "sip" },
  { id: "F1.36", man: "Donnie", cls: "mouth" },
  { id: "F1.37", man: "Donnie", cls: "mouth" },
  { id: "F1.38", man: "Donnie", cls: "mouth" },
  { id: "F1.39", man: "Donnie", cls: "mouth" },
  { id: "F1.40", man: "Donnie", cls: "mouth" },
  { id: "F1.41", man: "Donnie", cls: "face" },
  { id: "F1.42", man: "Donnie", cls: "face" },
  { id: "F1.43", man: "Donnie", cls: "mouth" },
  { id: "F1.44", man: "Donnie", cls: "body", action: "drum the rail" },
  { id: "F1.46", man: "Donnie", cls: "mouth" },
];
const IDS = new Set(ROWS.map((r) => r.id));
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];
const root = process.cwd();
const json = (p: string) => JSON.parse(readFileSync(resolve(root, p), "utf8"));
const files = new Map<string, Performance | null>();
const fileOf = (id: string | null | undefined): Performance | null => {
  if (!id) return null;
  if (!files.has(id)) {
    const p = resolve(root, `public/faces/${id}.json`);
    files.set(id, existsSync(p) ? readPerformance(JSON.parse(readFileSync(p, "utf8")), () => {}) : null);
  }
  return files.get(id) ?? null;
};
const ACT_TICKS = Math.max(1, Math.round(ACT_SECONDS * config.clock.tickHz));
const EASE = Math.max(1, Math.round(liveOf(config).lineEaseSeconds * config.clock.tickHz));

/** His face as a drawer asks for it: his face's row, that row's file, the file of his last line. Smooth. */
const face = (world: Readonly<FaceWorld>, man: ManName, tick: number): Face => {
  const w = faceRowWorld(world as never, man) as Readonly<FaceWorld>;
  return faceAt({ man, world: w, tick, config, performance: fileOf(w.men[man].lineId), lastPerformance: fileOf(w.men[man].lastLineId), stepped: false });
};
/** The same face with no act file held, and the files given back. */
const faceWithNoAct = (world: Readonly<FaceWorld>, man: ManName, tick: number): Face => {
  forgetActFiles();
  const f = face(world, man, tick);
  for (const r of FACE_ACTS) giveActFile(fileOf(r.id));
  return f;
};
const mouthDiff = (a: Face, b: Face, man: ManName): string[] => Object.keys({ ...a.shapes, ...b.shapes }).filter((n) => isMouthShape(n, man, config) && (a.shapes[n] ?? 0) !== (b.shapes[n] ?? 0));
const raised = (a: Face, b: Face, names: string[]): string[] => names.filter((n) => (a.shapes[n] ?? 0) > (b.shapes[n] ?? 0) + 0.01);

/** The lids a blink moves by its own rule (src/faces/lids.ts): on a tick his blink changes, their step is the blink's. */
const LID = /^eye(Blink|Wide|LookDown)(Left|Right)$/;
/**
 * How far what an act adds may step in one tick: its file's largest step from one frame to the next, and its
 * ease on its file's largest value (a smoothstep over EASE ticks moves at most 1.5 / EASE a tick).
 */
const fileNumbers = (id: string): { step: number; peak: number; bound: number } => {
  const file = fileOf(id)!;
  const man = FACE_ACTS.find((r) => r.id === id)!.man;
  let step = 0;
  let peak = 0;
  let before: Record<string, number> | null = null;
  for (let f = 0; f < file.frames; f++) {
    const v = aboveTheMouth(file, f, man, config);
    for (const n in v) {
      peak = Math.max(peak, Math.abs(v[n]!));
      if (before) step = Math.max(step, Math.abs(v[n]! - (before[n] ?? 0)));
    }
    before = v;
  }
  return { step, peak, bound: step + (peak * 1.5) / EASE };
};
/** The frame and the shape a file is at its most on, above the mouth. */
const peakOf = (id: string): { frame: number; name: string } => {
  const file = fileOf(id)!;
  const man = FACE_ACTS.find((r) => r.id === id)!.man;
  let best = { frame: 0, name: "", v: 0 };
  for (let f = 0; f < file.frames; f++) { const v = aboveTheMouth(file, f, man, config); for (const n in v) if (Math.abs(v[n]!) > best.v) best = { frame: f, name: n, v: Math.abs(v[n]!) }; }
  return best;
};
const boundOf = (ids: string[]): number => ids.reduce((sum, id) => sum + fileNumbers(id).bound, 0);
/** What the act adds: every shape that differs from the same face with no act. */
const added = (f: Face, none: Face): Record<string, number> => {
  const d: Record<string, number> = {};
  for (const n of Object.keys({ ...f.shapes, ...none.shapes })) {
    const v = (f.shapes[n] ?? 0) - (none.shapes[n] ?? 0);
    if (v !== 0) d[n] = v;
  }
  return d;
};
const most = (d: Record<string, number>): { v: number; name: string } => {
  let v = 0;
  let name = "";
  for (const n in d) if (Math.abs(d[n]!) > v) (v = Math.abs(d[n]!)), (name = n);
  return { v, name };
};
/** Every part of a face but its shapes and the act's name. */
const rest = (f: Face): string => JSON.stringify({ ...f, shapes: null, act: null });
const mouthRow = (man: ManName) => `${man}.mouth`;
const rowsIn = (world: World, man: ManName, from: number, to: number): { tick: number; id: string }[] => {
  const out: { tick: number; id: string }[] = [];
  for (let i = world.sound.events.length - 1; i >= 0; i--) {
    const e = world.sound.events[i]!;
    if (e.tick < from) break;
    if (e.tick <= to && e.kind === "line" && e.action === "play" && e.source === mouthRow(man)) out.unshift({ tick: e.tick, id: e.id });
  }
  return out;
};

interface ActStat {
  begun: number;
  firsts: number[];
  due: number;
  /** Acts a row of his began in; with a second row in the same act; begun while he was saying a row; and both. */
  rows: number;
  second: number;
  busy: number;
  busyThenRow: number;
  maxStep: number;
  why: string;
  lidStepOnBlink: number;
  mouth: string[];
  other: string[];
  firstTick: string[];
  afterHandoff: string[];
  overBound: string[];
  /** The most an act held on the tick before a row of his was first read (what a cut in one tick would drop), and the largest one-tick step of the 12 ticks after. */
  cutPeak: number;
  cutWhy: string;
  handoffStep: number;
}
interface Snap { seed: number; tick: number; man: ManName; world: FaceWorld; shapes: Record<string, number>; act: Face["act"] }
interface Night {
  seed: number;
  ticks: number;
  heard: Set<string>;
  begun: Record<string, number>;
  tellTicks: Record<string, number>;
  puffsUnderTell: number;
  laughs: { since: number; rows: string[] }[];
  /** The cue D2.r04 on Vince's face: the tick it is first read, what his body does then, and whether its sound row was written on its first tick. */
  cues: { tick: number; since: number; action: string; sounded: boolean }[];
  acts: Record<string, ActStat>;
  /** A slow puff of Sal's with no row on his face, 36 ticks into F1.12. */
  f12snap: { men: Record<ManName, ManState>; since: number; until: number } | null;
  hits: number;
  /** Worlds saved 6 ticks into a handoff, with the face drawn then. */
  snaps: Snap[];
}
const nights: Record<number, Night> = {};
let night: Night;

const runNight = (seed: number): Night => {
  const n = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true } as never);
  const world = n.engine.world as World;
  const out: Night = { seed, ticks: 0, heard: new Set(), begun: {}, tellTicks: {}, puffsUnderTell: 0, laughs: [], cues: [], acts: {}, f12snap: null, hits: 0, snaps: [] };
  const stat = (id: string): ActStat => (out.acts[id] ??= { begun: 0, firsts: [], due: 0, rows: 0, second: 0, busy: 0, busyThenRow: 0, maxStep: 0, why: "", lidStepOnBlink: 0, mouth: [], other: [], firstTick: [], afterHandoff: [], overBound: [], cutPeak: 0, cutWhy: "", handoffStep: 0 });
  const note = (ids: string[], step: number, why: string) => {
    const bound = boundOf(ids);
    for (const id of ids) {
      const st = stat(id);
      if (step > st.maxStep) (st.maxStep = step), (st.why = why);
      if (step > bound + 1e-9) st.overBound.push(`${why}: ${step.toFixed(4)} over ${bound.toFixed(4)}`);
    }
  };
  const prev: Partial<Record<ManName, { tick: number; d: Record<string, number>; blink: number; ids: string[] }>> = {};
  const inst = new Map<string, { row: number | null; busy: boolean; second: boolean }>();
  let heard = 0;
  let lastHit: number | null = null;
  for (let i = 0; i < 400000 && !world.game.over; i++) {
    n.engine.step(1);
    const tick = world.tick;
    for (; heard < world.sound.events.length; heard++) {
      const e = world.sound.events[heard] as unknown as { id?: string; key?: string };
      for (const id of IDS) if (e.id === id || (e.id ?? "").startsWith(`${id}.`) || (e.key ?? "").includes(id)) out.heard.add(`sound ${id}`);
    }
    for (const l of world.talk.started) if (IDS.has(l.lineId)) out.heard.add(`talk ${l.lineId}`);
    for (const l of world.talk.speaking) if (IDS.has(l.lineId)) out.heard.add(`talk ${l.lineId}`);
    for (const m of MEN) {
      const s = world.men[m];
      for (const id of [s.lineId, s.faceLineId, s.lastLineId]) if (id && IDS.has(id)) out.heard.add(`${m} row ${id}`);
      if (s.actionSince === tick && s.action !== "idle") {
        out.begun[`${m} ${s.action}`] = (out.begun[`${m} ${s.action}`] ?? 0) + 1;
        if (m === "Sal" && s.action === PUFF_ACTION && s.tells.includes("sal_puffs_faster")) out.puffsUnderTell++;
        if (m === "Vince" && s.action === "laugh") out.laughs.push({ since: tick, rows: [] });
      }
      for (const t of s.tells) out.tellTicks[t] = (out.tellTicks[t] ?? 0) + 1;
    }
    const v = world.men.Vince;
    const lg = out.laughs[out.laughs.length - 1];
    if (lg && v.action === "laugh" && v.actionSince === lg.since && v.faceLineId && !lg.rows.includes(v.faceLineId)) lg.rows.push(v.faceLineId);
    if (v.faceLineId === "D2.r04" && typeof v.faceLineSince === "number" && out.cues[out.cues.length - 1]?.since !== v.faceLineSince) out.cues.push({ tick, since: v.faceLineSince, action: v.action, sounded: world.sound.events.some((e) => e.id === "D2.r04" && e.action === "play" && e.kind === "line" && e.source === "Vince.mouth" && e.tick === v.faceLineSince) });
    if (world.men.Donnie.startledAt != null && world.men.Donnie.startledAt !== lastHit) (lastHit = world.men.Donnie.startledAt), out.hits++;

    for (const m of MEN) {
      const acts = faceActsAt(world, m, tick, config);
      const p = prev[m];
      if (acts.length === 0) {
        // The tick after an act's last: what it still added goes to nothing.
        if (p && p.tick === tick - 1) { const last = most(p.d); note(p.ids, last.v, `seed ${seed} tick ${tick} ${m} ${last.name} to nothing after the act`); }
        delete prev[m];
        continue;
      }
      const w = faceRowWorld(world, m);
      const s = w.men[m];
      const f = face(world, m, tick);
      const none = faceWithNoAct(world, m, tick);
      const d = added(f, none);
      const ids = acts.map((a) => a.id);
      const before = p && p.tick === tick - 1 ? p.d : {};
      const blinkMoved = p !== undefined && p.tick === tick - 1 && p.blink !== f.blink;
      let step = 0;
      let why = "";
      let lid = 0;
      for (const name of Object.keys({ ...d, ...before })) {
        const x = Math.abs((d[name] ?? 0) - (before[name] ?? 0));
        if (blinkMoved && LID.test(name)) lid = Math.max(lid, x);
        else if (x > step) (step = x), (why = `seed ${seed} tick ${tick} ${m} ${name} ${(before[name] ?? 0).toFixed(4)} to ${(d[name] ?? 0).toFixed(4)}`);
      }
      note(ids, step, why);
      const mouth = mouthDiff(f, none, m);
      const same = rest(f) === rest(none);
      const named = f.act?.id === faceActAt(world, m, tick, config)?.id;
      for (const a of acts) {
        const st = stat(a.id);
        st.due++;
        st.lidStepOnBlink = Math.max(st.lidStepOnBlink, lid);
        const key = `${a.id}@${a.since}`;
        let it = inst.get(key);
        if (!it) {
          it = { row: null, busy: s.lineId != null && (s.lineUntil <= s.lineSince || tick < s.lineUntil), second: false };
          inst.set(key, it);
          st.begun++;
          st.firsts.push(a.since);
          if (it.busy) st.busy++;
        }
        const row = firstRowSince(w, m, a.since, tick);
        if (row !== null && it.row === null) {
          it.row = row;
          st.rows++;
          if (it.busy) st.busyThenRow++;
          // What the act held on the tick before the row is first read (a row written on tick R is read from the drawn tick R + 1).
          const held = most(p && p.tick === tick - 1 ? p.d : d);
          if (held.v > st.cutPeak) (st.cutPeak = held.v), (st.cutWhy = `seed ${seed} tick ${tick - 1} ${held.name}, before ${rowsIn(world, m, row, row)[0]?.id} of tick ${row}`);
        }
        if (row !== null && !it.second && rowsIn(world, m, a.since, tick).length > 1) (it.second = true), st.second++;
        if (row !== null && tick > row && tick <= row + EASE) st.handoffStep = Math.max(st.handoffStep, step);
        if (row !== null && tick >= row + EASE && acts.length === 1 && Object.keys(d).length > 0) st.afterHandoff.push(`seed ${seed} tick ${tick}: ${Object.keys(d).join(" ")}`);
        if (tick === a.since && acts.length === 1 && Object.keys(d).length > 0) st.firstTick.push(`seed ${seed} tick ${tick}: ${Object.keys(d).join(" ")}`);
        for (const name of mouth) st.mouth.push(`seed ${seed} tick ${tick}: ${name}`);
        if (!same) st.other.push(`seed ${seed} tick ${tick}: a part of the face that is not a shape differs`);
        if (!named) st.other.push(`seed ${seed} tick ${tick}: the face names ${f.act?.id}`);
        // A slow puff with no row on his face from 2 s before the act to here (a row eases out after its last tick).
        if (a.id === "F1.12" && !out.f12snap && tick === a.since + 36 && !s.lineId && !(world.men.Sal.lineUntil > a.since - 120) && !((world.men.Sal.faceLineUntil ?? 0) > a.since - 120)) out.f12snap = { men: structuredClone(world.men), since: a.since, until: a.until };
        if (row !== null && tick === row + 6 && out.snaps.length < 8) {
          const g = world.game as unknown as FaceGame;
          const saved: FaceWorld = {
            seed: world.seed,
            men: structuredClone(world.men),
            talk: { speaking: structuredClone(world.talk.speaking) },
            game: { view: JSON.parse(JSON.stringify(g.view)), pending: g.pending ? { actor: g.pending.actor, what: g.pending.what } : null, waitingSince: g.waitingSince },
            sound: { events: structuredClone(world.sound.events.filter((e) => e.tick >= tick - 600)) },
          };
          out.snaps.push({ seed, tick, man: m, world: saved, shapes: { ...f.shapes }, act: f.act });
        }
      }
      prev[m] = { tick, d, blink: f.blink, ids };
    }
  }
  out.ticks = world.tick;
  return out;
};

beforeAll(async () => {
  await readTheList();
  for (const r of FACE_ACTS) giveActFile(fileOf(r.id));
  for (const seed of [2, 1987]) {
    const out = (nights[seed] = runNight(seed));
    console.log(`[unvoiced] night.first seed ${seed}, ${out.ticks} ticks: heard of the 22 ${out.heard.size}; begun ${JSON.stringify(out.begun)}; tell ticks ${JSON.stringify(out.tellTicks)}; Sal puffs begun under sal_puffs_faster ${out.puffsUnderTell}; Vince laughs ${out.laughs.length}; the cue D2.r04 on Vince ${JSON.stringify(out.cues)}; things that hit Donnie ${out.hits}`);
    for (const r of FACE_ACTS) {
      const st = out.acts[r.id];
      const fn = fileNumbers(r.id);
      if (!st) { console.log(`[unvoiced] MEASURED seed ${seed} ${r.id} ${r.man}: begun 0`); continue; }
      console.log(`[unvoiced] MEASURED seed ${seed} ${r.id} ${r.man}: begun ${st.begun} at ${st.firsts.slice(0, 12).join(" ")}; ticks due ${st.due}; a row of his began in ${st.rows} (a second row in ${st.second}); he was saying a row at its first tick in ${st.busy} (and a row began in it in ${st.busyThenRow}); largest one-tick step ${st.maxStep.toFixed(4)} (${st.why}) under the bound ${fn.bound.toFixed(4)} (file step ${fn.step.toFixed(4)}, file peak ${fn.peak.toFixed(4)}); HANDOFF: the most held on the tick before a row ${st.cutPeak.toFixed(4)} (${st.cutWhy}), largest step of the 12 ticks after ${st.handoffStep.toFixed(4)}; a blink's own lid step ${st.lidStepOnBlink.toFixed(4)}`);
    }
  }
  night = nights[2]!;
}, 900_000);

describe("the 22 rows of F1 with no recording, one by one", () => {
  it("are 22, and the six face-only acts are rows of them, in the order of their ids", () => {
    expect(ROWS.length).toBe(22);
    expect(IDS.size).toBe(22);
    expect(FACE_ACTS.map((r) => r.id)).toEqual(["F1.10", "F1.11", "F1.12", "F1.21", "F1.41", "F1.42"]);
    for (const r of FACE_ACTS) expect(ROWS.find((x) => x.id === r.id && x.man === r.man)?.cls, r.id).toBe("face");
    expect(ROWS.filter((r) => r.cls === "face").map((r) => r.id)).toEqual(FACE_ACTS.map((r) => r.id));
    // One frame of a file is one tick: the bound on a one-tick step is read off the file's frames.
    for (const r of FACE_ACTS) expect(fileOf(r.id)!.hz, r.id).toBe(config.clock.tickHz);
    expect(ACT_TICKS).toBe(72);
    expect(EASE).toBe(12);
  });

  it.each(ROWS)("$id ($man, $cls): no recording on the disk or in the list; a silent face file of his, and what it moves", (r) => {
    const manifest = json("public/audio/manifest.json") as { items: Record<string, unknown> };
    expect(Object.keys(manifest.items).filter((k) => k === r.id || k.startsWith(`${r.id}.`)), "items of the list").toEqual([]);
    for (const dir of ["public/audio/mp3/voice", "public/audio/opus/voice"]) {
      expect(existsSync(resolve(root, dir)), dir).toBe(true);
      expect(readdirSync(resolve(root, dir)).filter((f) => f.startsWith(`${r.id}.`) || f.startsWith(`${r.id}_`)), dir).toEqual([]);
    }
    const file = fileOf(r.id);
    expect(file, "the face file").not.toBeNull();
    expect(file!.silent).toBe(true);
    expect(file!.man).toBe(r.man);
    expect(file!.seconds).toBe(ACT_SECONDS);
    const moved = new Set<string>();
    for (let f = 0; f < file!.frames; f++) { const v = aboveTheMouth(file!, f, r.man, config); for (const n in v) if (Math.abs(v[n]!) > 0.02) moved.add(n); }
    // "mouth" and "body": the file moves the mouth alone. "face" and the cue: brows, lids or nose move.
    if (r.cls === "mouth" || r.cls === "body") expect([...moved]).toEqual([]);
    else expect(moved.size).toBeGreaterThan(0);
    // Only the rows of the table are ever held as an act's file.
    giveActFile(file);
    expect(actFileOf(r.id) !== null).toBe(r.cls === "face");
  });

  it.each(ROWS)("$id: no sound, no line and no row of a body or a face carries it on the two whole nights", (r) => {
    for (const seed of [2, 1987]) {
      expect(nights[seed]!.ticks, `seed ${seed}`).toBeGreaterThan(10000);
      expect([...nights[seed]!.heard].filter((h) => h.endsWith(` ${r.id}`)), `seed ${seed}`).toEqual([]);
    }
  });

  it.each(ROWS.filter((r) => r.cls === "body"))("$id: the men's own business is done on the night", (r) => {
    if (r.id === "F1.13") expect(night.puffsUnderTell, "puffs begun under the tell").toBeGreaterThan(0);
    else if (r.action) expect(night.begun[`${r.man} ${r.action}`] ?? 0, r.action).toBeGreaterThan(0);
    if (r.tell) expect(night.tellTicks[r.tell] ?? 0, r.tell).toBeGreaterThan(0);
  });

  it("F1.17: the script's cue D2.r04 is played on Vince's face with its own voice and face file; a laugh of his body, where there is one, plays that row", () => {
    const cues = [...nights[2]!.cues, ...nights[1987]!.cues];
    // MEASURED on C 60f96dcea: Vince's body begins no laugh on either night; the cue is played once, on seed 1987.
    expect(cues.length).toBeGreaterThan(0);
    for (const c of cues) expect(c.sounded, `the cue at ${c.since}`).toBe(true);
    for (const seed of [2, 1987]) for (const l of nights[seed]!.laughs) expect(l.rows, `seed ${seed}: the laugh at ${l.since}`).toEqual(["D2.r04"]);
    const manifest = json("public/audio/manifest.json") as { items: Record<string, unknown> };
    expect(manifest.items["D2.r04"]).toBeDefined();
    expect(fileOf("D2.r04")?.silent ?? false).toBe(false);
    console.log(`[unvoiced] MEASURED F1.17 by its cue D2.r04: on Vince's face ${nights[2]!.cues.length} times on seed 2 and ${nights[1987]!.cues.length} on seed 1987 (${JSON.stringify(nights[1987]!.cues)}); laughs of Vince's body ${nights[2]!.laughs.length} and ${nights[1987]!.laughs.length}`);
  });

  it.each(ROWS.filter((r) => r.cls === "mouth"))("$id: nothing is played for it (no act of the face names it)", (r) => {
    expect(FACE_ACTS.some((a) => a.id === r.id)).toBe(false);
    expect(actFileOf(r.id)).toBeNull();
  });

  it.each(FACE_ACTS.filter((r) => r.id !== "F1.42"))("$id on the two nights: it is begun in play; its first tick adds nothing; his mouth and the rest of his face are as with no act; no step over its bound", (r) => {
    for (const seed of [2, 1987]) {
      const st = nights[seed]!.acts[r.id];
      expect(st, `seed ${seed}: begun`).toBeDefined();
      expect(st!.begun, `seed ${seed}`).toBeGreaterThan(0);
      expect(st!.firstTick, `seed ${seed}`).toEqual([]);
      expect(st!.mouth, `seed ${seed}`).toEqual([]);
      expect(st!.other, `seed ${seed}`).toEqual([]);
      expect(st!.overBound, `seed ${seed}`).toEqual([]);
      expect(st!.maxStep, `seed ${seed}`).toBeLessThanOrEqual(fileNumbers(r.id).bound + 1e-9);
      // A hard cut of what the file holds at its most is over the bound: the bar can tell one.
      expect(fileNumbers(r.id).peak).toBeGreaterThan(fileNumbers(r.id).bound);
    }
  });

  it("the spoken handoff on the two nights: a row of his that begins in an act takes the face over 12 ticks, for good, with no step over the bound", () => {
    let rows = 0;
    let busyThenRow = 0;
    let cut = 0;
    let after = 0;
    for (const seed of [2, 1987]) {
      for (const r of FACE_ACTS) {
        const st = nights[seed]!.acts[r.id];
        if (!st) continue;
        rows += st.rows;
        busyThenRow += st.busyThenRow;
        cut = Math.max(cut, st.cutPeak);
        after = Math.max(after, st.handoffStep);
        // From 12 ticks after the row's first tick to the act's last: the face is the face with no act.
        expect(st.afterHandoff, `seed ${seed} ${r.id}`).toEqual([]);
        expect(st.handoffStep, `seed ${seed} ${r.id}`).toBeLessThanOrEqual(fileNumbers(r.id).bound + 1e-9);
      }
    }
    expect(rows).toBeGreaterThan(0);
    // The successive rows of a night: he was saying one row at the act's first tick and the next began in the act
    // (seed 1987, F1.12 from tick 54292: A5.05 to 54308, D2.106 from 54309).
    expect(nights[1987]!.acts["F1.12"]!.busyThenRow).toBeGreaterThan(0);
    expect(nights[1987]!.acts["F1.12"]!.firsts).toContain(54292);
    console.log(`[unvoiced] MEASURED the spoken handoff, both nights: a row began in ${rows} acts (${busyThenRow} of them begun while he was saying another); the most an act held on the tick before a row ${cut.toFixed(4)} (a cut in one tick would drop that); the largest one-tick step of the 12 ticks after ${after.toFixed(4)}`);
  });

  it("the spoken handoff by its ticks: full to the row's first tick, gone 12 ticks later and to the act's end; a second row brings nothing back; a row before the act takes nothing", () => {
    const { men, since, until } = night.f12snap!;
    const ev = (tick: number, over: Partial<{ action: "play" | "stop"; kind: "line" | "sound"; source: string }> = {}) => ({ tick, action: over.action ?? ("play" as const), kind: over.kind ?? ("line" as const), source: over.source ?? "Sal.mouth" });
    const worldOf = (events: ReturnType<typeof ev>[] | null, sal: Partial<ManState> = {}): FaceWorld => ({ seed: 2, men: { ...structuredClone(men), Sal: { ...structuredClone(men.Sal), ...sal } }, talk: { speaking: [] }, ...(events ? { sound: { events } } : {}) });
    const brow = (w: FaceWorld, tick: number): number => (face(w, "Sal", tick).shapes.browInnerUp ?? 0) - (faceWithNoAct(w, "Sal", tick).shapes.browInnerUp ?? 0);
    const bound = fileNumbers("F1.12").bound;
    const free = worldOf([]);
    const R = since + 20;
    expect(brow(free, R)).toBeGreaterThan(0.05);

    // What does not count as a row of his beginning in the act.
    expect(firstRowSince(free, "Sal", since, until)).toBeNull();
    expect(firstRowSince(worldOf([ev(since - 1)]), "Sal", since, until), "a row begun before the act").toBeNull();
    expect(firstRowSince(worldOf([ev(R, { source: "Vince.mouth" })]), "Sal", since, until), "another man's row").toBeNull();
    expect(firstRowSince(worldOf([ev(R, { action: "stop" })]), "Sal", since, until), "a row's stop").toBeNull();
    expect(firstRowSince(worldOf([ev(R, { kind: "sound" })]), "Sal", since, until), "a sound that is not a row").toBeNull();
    expect(firstRowSince(worldOf([ev(R)]), "Sal", since, R - 1), "a row after the tick asked for").toBeNull();
    expect(firstRowSince(worldOf([ev(R)]), "Sal", since, R)).toBe(R);
    expect(firstRowSince(worldOf([ev(R), ev(R + 30)]), "Sal", since, until), "of two rows the first").toBe(R);

    // One row at R, and a second 30 ticks later (the first has ended, his state holds the second alone).
    const one = worldOf([ev(R)]);
    const two = worldOf([ev(R), ev(R + 30)], { lineSince: R + 30, lineUntil: R + 40 });
    let last = brow(free, R - 1);
    let step = 0;
    for (let tick = R - 1; tick < until + 2; tick++) {
      const w = tick < R + 30 ? one : two;
      const b = brow(w, tick);
      if (tick <= R) expect(b, `tick ${tick}: whole to the row's first tick`).toBe(brow(free, tick));
      if (tick > R && tick < R + EASE) expect(b, `tick ${tick}: going out`).toBeLessThan(brow(free, tick));
      // Gone: every shape of his face is as with no act, through the second row and to the act's end.
      if (tick >= R + EASE) expect(face(w, "Sal", tick).shapes, `tick ${tick}`).toEqual(faceWithNoAct(w, "Sal", tick).shapes);
      step = Math.max(step, Math.abs(b - last));
      last = b;
    }
    expect(step).toBeLessThanOrEqual(bound + 1e-9);
    // Asked for alone and out of order (a seek): each tick is what it was.
    expect(brow(two, R + 35)).toBe(0);
    expect(brow(one, R + 3)).toBe(brow(two, R + 3));
    expect(brow(one, R - 5)).toBe(brow(free, R - 5));
    // With no log (a bench, a viewer) the row of his state is read: the act goes out from its first tick.
    const bench = worldOf(null, { lineSince: R, lineUntil: R + 10 });
    expect(firstRowSince(bench, "Sal", since, until)).toBe(R);
    expect(brow(bench, R + EASE)).toBe(0);
    // A row he was already saying when the act began takes nothing from it: the act plays above it.
    const saying = worldOf([ev(since - 5)], { lineSince: since - 5, lineUntil: since + 30 });
    expect(firstRowSince(saying, "Sal", since, until)).toBeNull();
    expect(brow(saying, R)).toBeCloseTo(brow(free, R), 9);
    expect(mouthDiff(face(saying, "Sal", R), faceWithNoAct(saying, "Sal", R), "Sal")).toEqual([]);
    console.log(`[unvoiced] MEASURED the handoff by ticks (F1.12, act ${since}..${until - 1}, row at ${R}, second at ${R + 30}): browInnerUp added ${brow(free, R).toFixed(4)} on the row's first tick, ${brow(one, R + 6).toFixed(4)} 6 ticks later, ${brow(one, R + EASE)} 12 ticks later; largest one-tick step ${step.toFixed(4)} under the bound ${bound.toFixed(4)}`);
  });

  it("a tick asked for alone (a seek): a saved world gives the face it had, and a second night stepped to the tick with no face asked before gives it too", () => {
    const snaps = [...nights[2]!.snaps, ...nights[1987]!.snaps];
    expect(snaps.length).toBeGreaterThan(3);
    // The files forgotten and given again, then each saved world asked once, the last first.
    forgetActFiles();
    for (const r of FACE_ACTS) giveActFile(fileOf(r.id));
    for (const s of [...snaps].reverse()) {
      const f = face(s.world, s.man, s.tick);
      expect(f.act, `seed ${s.seed} tick ${s.tick}`).toEqual(s.act);
      expect(f.shapes, `seed ${s.seed} tick ${s.tick}`).toEqual(s.shapes);
    }
    const first = nights[2]!.snaps[0]!;
    const n = startNight({ preset: "night.first" as never, seed: 2, mode: "capture", autoplay: true } as never);
    const world = n.engine.world as World;
    while (world.tick < first.tick) n.engine.step(1);
    expect(world.tick).toBe(first.tick);
    const f = face(world, first.man, first.tick);
    expect(f.act).toEqual(first.act);
    expect(f.shapes).toEqual(first.shapes);
    console.log(`[unvoiced] MEASURED seek: ${snaps.length} worlds saved 6 ticks into a handoff (${snaps.map((s) => `${s.seed}:${s.tick} ${s.act?.id}`).join(", ")}) each give the face they had; a second night of seed 2 stepped to tick ${first.tick} gives it too`);
  });

  it("F1.12 by its ticks: none before the first, eased from nothing, on to the last, none after; none with no file; the same asked twice", () => {
    const { men, since, until } = night.f12snap!;
    const world: FaceWorld = { seed: 2, men, talk: { speaking: [] } };
    expect(until - since).toBe(ACT_TICKS);
    expect(men.Sal.action).toBe(PUFF_ACTION);
    expect(men.Sal.variant).toBe(SLOW_PUFF_VARIANT);
    expect(men.Sal.actionUntil).toBe(until);
    expect(faceActAt(world, "Sal", since - 1, config)).toBeNull();
    expect(faceActAt(world, "Sal", since, config)).toEqual({ id: "F1.12", since, until });
    expect(faceActAt(world, "Sal", until - 1, config)).toEqual({ id: "F1.12", since, until });
    expect(faceActAt(world, "Sal", until, config)).toBeNull();
    expect(faceActAt(world, "Vince", since + 10, config)).toBeNull();
    expect(faceActAt(world, "Donnie", since + 10, config)).toBeNull();
    // The first tick is the face with no act (eased from nothing); the tick after the last has no act.
    expect(face(world, "Sal", since).act).toEqual({ id: "F1.12", frame: 0 });
    expect(face(world, "Sal", since).shapes).toEqual(faceWithNoAct(world, "Sal", since).shapes);
    expect(face(world, "Sal", until).act).toBeUndefined();
    expect(face(world, "Sal", since - 1).act).toBeUndefined();
    const mid = face(world, "Sal", since + EASE + 6);
    const none = faceWithNoAct(world, "Sal", since + EASE + 6);
    expect(mid.act).toEqual({ id: "F1.12", frame: EASE + 6 });
    expect(raised(mid, none, ["browInnerUp"])).toEqual(["browInnerUp"]);
    expect(mouthDiff(mid, none, "Sal")).toEqual([]);
    expect(face(world, "Sal", since + EASE + 6)).toEqual(mid);
    // Another action gives none; another variant of the puff never gives this row.
    const other: FaceWorld = { seed: 2, men: structuredClone(men), talk: { speaking: [] } };
    other.men.Sal.variant = 0;
    expect(face(other, "Sal", since + 30).act?.id).not.toBe("F1.12");
    other.men.Sal.variant = SLOW_PUFF_VARIANT;
    other.men.Sal.action = "sip";
    other.men.Sal.before = null as never;
    expect(face(other, "Sal", since + 30).act).toBeUndefined();
    forgetActFiles();
    expect(face(world, "Sal", since + 30).act).toBeUndefined();
    for (const r of FACE_ACTS) giveActFile(fileOf(r.id));
  });

  it("F1.11 and F1.12 by the puff: variant 1 always F1.12; variants 0 and 2 the cough on about one puff in three, by the seed and the puff's first tick alone; a puff cut short takes its act out over 12 ticks", () => {
    const { men } = night.f12snap!;
    const BASE = night.f12snap!.until + 1000;
    const puff = (first: number, variant: number, seed = 2): FaceWorld => ({ seed, men: { ...structuredClone(men), Sal: { ...structuredClone(men.Sal), action: PUFF_ACTION, variant, actionSince: first, actionUntil: first + 180, before: null as never } }, talk: { speaking: [] } });
    let coughs = 0;
    for (let first = BASE; first < BASE + 300; first++) {
      const slow = faceActsAt(puff(first, SLOW_PUFF_VARIANT), "Sal", first + 150, config);
      expect(slow).toEqual([{ id: "F1.12", since: first + 180 - ACT_TICKS, until: first + 180 }]);
      const a = faceActsAt(puff(first, 0), "Sal", first + 150, config);
      // The same for variant 2, the same asked twice, and nothing of it before the last 72 ticks.
      expect(faceActsAt(puff(first, 2), "Sal", first + 150, config)).toEqual(a);
      expect(faceActsAt(puff(first, 0), "Sal", first + 170, config).map((x) => x.id)).toEqual(a.map((x) => x.id));
      expect(faceActsAt(puff(first, 0), "Sal", first + 180 - ACT_TICKS - 1, config)).toEqual([]);
      if (a.length > 0) { expect(a).toEqual([{ id: "F1.11", since: first + 180 - ACT_TICKS, until: first + 180 }]); coughs++; }
    }
    expect(coughs).toBeGreaterThan(60);
    expect(coughs).toBeLessThan(140);
    // No tell is read: the same puff under a tell coughs or not as without it.
    const first = BASE + [...Array(300).keys()].find((i) => faceActsAt(puff(BASE + i, 0), "Sal", BASE + i + 150, config).length > 0)!;
    const told = puff(first, 0);
    told.men.Sal.tells = ["sal_puffs_faster"];
    expect(faceActsAt(told, "Sal", first + 150, config).map((x) => x.id)).toEqual(["F1.11"]);
    // Cut short by another action on the frame the file is at its most: it goes out over the ease from the cut, then is none.
    const cutAt = first + 180 - ACT_TICKS + Math.max(EASE, peakOf("F1.11").frame);
    const cut: FaceWorld = { seed: 2, men: { ...structuredClone(men), Sal: { ...structuredClone(men.Sal), action: "sip", variant: 0, actionSince: cutAt, actionUntil: cutAt + 200, before: { action: PUFF_ACTION, variant: 0, since: first, span: 180 } as never } }, talk: { speaking: [] } };
    expect(faceActsAt(cut, "Sal", cutAt, config)).toEqual([{ id: "F1.11", since: first + 180 - ACT_TICKS, until: first + 180, fadeFrom: cutAt }]);
    expect(faceActsAt(cut, "Sal", cutAt + EASE - 1, config).length).toBe(1);
    expect(faceActsAt(cut, "Sal", cutAt + EASE, config)).toEqual([]);
    const whole = puff(first, 0);
    const add = (w: FaceWorld, tick: number) => most(added(face(w, "Sal", tick), faceWithNoAct(w, "Sal", tick))).v;
    expect(add(cut, cutAt)).toBeCloseTo(add(whole, cutAt), 9);
    let lastAdd = add(whole, cutAt - 1);
    let step = 0;
    for (let tick = cutAt; tick <= cutAt + EASE; tick++) { const a = add(cut, tick); step = Math.max(step, Math.abs(a - lastAdd)); lastAdd = a; }
    expect(lastAdd).toBe(0);
    expect(add(cut, cutAt)).toBeGreaterThan(fileNumbers("F1.11").bound);
    expect(step).toBeLessThanOrEqual(fileNumbers("F1.11").bound + 1e-9);
    console.log(`[unvoiced] MEASURED the cough: ${coughs} of 300 puffs of variant 0 (first ticks ${BASE}..${BASE + 299}, seed 2); a puff cut short at tick ${cutAt}: the act held ${add(cut, cutAt).toFixed(4)} there, largest one-tick step to nothing ${step.toFixed(4)} under the bound ${fileNumbers("F1.11").bound.toFixed(4)}`);
  });

  it("F1.10, F1.21 and F1.41 by what the game shows every seat: the 72 ticks from the tick after the wait began, and none on any other showing", () => {
    const { men } = night.f12snap!;
    const idle = (): Record<ManName, ManState> => { const m = structuredClone(men); m.Sal = { ...m.Sal, action: "idle", before: null as never }; return m; };
    const W = night.f12snap!.until + 600;
    const showdown = (over: Partial<{ endedBy: string; winners: string[]; shown: { seat: string; handKind: string }[] }> = {}) => ({ endedBy: over.endedBy ?? "showdown", winners: over.winners ?? ["Sal"], shown: over.shown ?? [{ seat: "Sal", handKind: "flush" }, { seat: "Donnie", handKind: "two_pair" }] });
    const game = (what: string, stage: string, sd: ReturnType<typeof showdown> | null, actor = "Sal"): FaceGame => ({ view: { stage, showdown: sd }, pending: { actor, what }, waitingSince: W } as unknown as FaceGame);
    const ids = (g: FaceGame | undefined, man: ManName, tick: number) => faceActsAt({ seed: 2, men: idle(), talk: { speaking: [] }, ...(g ? { game: g } : {}) }, man, tick, config).map((a) => `${a.id} ${a.since}..${a.until}`);
    const span = `${W + 1}..${W + 1 + ACT_TICKS}`;

    // F1.10: the game waits for Sal to name the pot at a showdown.
    const name = game("name_pot", "showdown", null);
    expect(ids(name, "Sal", W)).toEqual([]);
    expect(ids(name, "Sal", W + 1)).toEqual([`F1.10 ${span}`]);
    expect(ids(name, "Sal", W + ACT_TICKS)).toEqual([`F1.10 ${span}`]);
    expect(ids(name, "Sal", W + 1 + ACT_TICKS)).toEqual([]);
    expect(ids(name, "Vince", W + 10)).toEqual([]);
    expect(ids(name, "Donnie", W + 10)).toEqual([]);
    expect(ids(game("name_pot", "showdown", null, "Vince"), "Sal", W + 10), "another man names it").toEqual([]);
    expect(ids(game("name_pot", "pot", null), "Sal", W + 10), "not at a showdown").toEqual([]);
    expect(ids(game("end_hand", "showdown", null), "Sal", W + 10), "another wait").toEqual([]);
    expect(ids(undefined, "Sal", W + 10), "a caller with no game").toEqual([]);

    // F1.41: a showdown's pot ends that Donnie showed his cards in and lost. F1.21: Vince, when another man showed two pair or better and lost and Vince did not win.
    const pot = game("push_pot", "pot", showdown());
    expect(ids(pot, "Donnie", W)).toEqual([]);
    expect(ids(pot, "Donnie", W + 1)).toEqual([`F1.41 ${span}`]);
    expect(ids(pot, "Donnie", W + ACT_TICKS)).toEqual([`F1.41 ${span}`]);
    expect(ids(pot, "Donnie", W + 1 + ACT_TICKS)).toEqual([]);
    expect(ids(pot, "Vince", W + 1)).toEqual([`F1.21 ${span}`]);
    expect(ids(pot, "Vince", W + 1 + ACT_TICKS)).toEqual([]);
    expect(ids(pot, "Sal", W + 10)).toEqual([]);
    expect(ids(game("push_pot", "pot", showdown({ winners: ["Donnie"] })), "Donnie", W + 10), "Donnie won").toEqual([]);
    expect(ids(game("push_pot", "pot", showdown({ shown: [{ seat: "Sal", handKind: "flush" }] })), "Donnie", W + 10), "Donnie did not show").toEqual([]);
    expect(ids(game("push_pot", "pot", showdown({ endedBy: "everyone_folded" })), "Donnie", W + 10), "everyone folded").toEqual([]);
    expect(ids(game("push_pot", "pot", showdown({ endedBy: "everyone_folded" })), "Vince", W + 10), "everyone folded").toEqual([]);
    expect(ids(game("push_pot", "pot", showdown({ winners: ["Vince"] })), "Vince", W + 10), "Vince won").toEqual([]);
    expect(ids(game("push_pot", "pot", showdown({ shown: [{ seat: "Sal", handKind: "flush" }, { seat: "Donnie", handKind: "pair" }] })), "Vince", W + 10), "the loser showed less than two pair").toEqual([]);
    expect(ids(game("push_pot", "pot", showdown({ shown: [{ seat: "Sal", handKind: "flush" }, { seat: "Vince", handKind: "straight" }] })), "Vince", W + 10), "the only strong loser is Vince").toEqual([]);
    expect(ids(game("push_pot", "pot", null), "Donnie", W + 10), "no showdown shown").toEqual([]);
    expect(ids(game("end_hand", "pot", showdown()), "Donnie", W + 10), "another wait").toEqual([]);
    expect(ids(game("push_pot", "showdown", showdown()), "Vince", W + 10), "not the pot's end").toEqual([]);
    expect(ids(undefined, "Donnie", W + 10), "a caller with no game").toEqual([]);
    expect(BAD_BEAT_KINDS).toEqual(["two_pair", "three_of_a_kind", "straight", "flush", "full_house", "four_of_a_kind", "straight_flush"]);
    for (const kind of BAD_BEAT_KINDS) expect(ids(game("push_pot", "pot", showdown({ shown: [{ seat: "Sal", handKind: "straight_flush" }, { seat: "You", handKind: kind }] })), "Vince", W + 10), kind).toEqual([`F1.21 ${span}`]);

    // On his face: brows and lids of the file, his mouth as with no act.
    for (const [g, man, id] of [[name, "Sal", "F1.10"], [pot, "Vince", "F1.21"], [pot, "Donnie", "F1.41"]] as const) {
      const world: FaceWorld = { seed: 2, men: idle(), talk: { speaking: [] }, game: g };
      const at = Math.max(EASE, peakOf(id).frame);
      const f = face(world, man, W + 1 + at);
      const none = faceWithNoAct(world, man, W + 1 + at);
      expect(f.act, id).toEqual({ id, frame: at });
      expect(raised(f, none, [peakOf(id).name]), id).toEqual([peakOf(id).name]);
      expect(mouthDiff(f, none, man), id).toEqual([]);
      expect(face(world, man, W + 1).shapes, `${id}: the first tick adds nothing`).toEqual(faceWithNoAct(world, man, W + 1).shapes);
    }
  });

  it("F1.42 on the men's own step: a thing that hits Donnie opens his eyes for 72 ticks, his mouth as with no act; a hit on Sal does not", () => {
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers(config) };
    const world = emptyWorld(config, config.seed);
    const systems = menSystems();
    for (const s of systems) s.init(world, ctx);
    const HIT = 40;
    const seen: Record<number, { act: Face["act"]; wide: boolean; mouth: string[]; sal: Face["act"] }> = {};
    for (let tick = 0; tick < HIT + ACT_TICKS + 8; tick++) {
      world.things.happened = tick === HIT ? [{ what: "hit", id: "chip:1", at: [0, 1, 0], speed: 2, on: "Donnie" }] : tick === HIT + 4 ? [{ what: "hit", id: "chip:2", at: [0, 1, 0], speed: 2, on: "Sal" }, { what: "landed", id: "chip:3", at: [0, 1, 0], speed: 2, on: "Donnie" }] : [];
      for (const s of systems) s.step(world, stillInputs(tick, config), tick, ctx);
      world.tick = tick + 1;
      const f = face(world, "Donnie", tick);
      const none = faceWithNoAct(world, "Donnie", tick);
      seen[tick] = { act: f.act, wide: raised(f, none, ["eyeWideLeft", "eyeWideRight", "browInnerUp"]).length === 3, mouth: mouthDiff(f, none, "Donnie"), sal: face(world, "Sal", tick).act };
    }
    expect(world.men.Donnie.startledAt).toBe(HIT);
    expect(world.men.Sal.startledAt).toBe(HIT + 4);
    expect(seen[HIT - 1]!.act).toBeUndefined();
    expect(seen[HIT]!.act).toEqual({ id: "F1.42", frame: 0 });
    expect(seen[HIT]!.wide).toBe(false);
    expect(seen[HIT + EASE]!.act).toEqual({ id: "F1.42", frame: EASE });
    expect(seen[HIT + EASE]!.wide).toBe(true);
    expect(seen[HIT + ACT_TICKS - 1]!.act).toEqual({ id: "F1.42", frame: ACT_TICKS - 1 });
    expect(seen[HIT + ACT_TICKS]!.act).toBeUndefined();
    for (let tick = 0; tick < HIT + ACT_TICKS + 8; tick++) {
      expect(seen[tick]!.mouth, `mouth at ${tick}`).toEqual([]);
      expect(seen[tick]!.sal, `Sal at ${tick}`).toBeUndefined();
    }
    console.log(`[unvoiced] F1.42 on the men's step: hit at ${HIT}, act on ticks ${HIT}..${HIT + ACT_TICKS - 1}, eyes wide from tick ${Object.keys(seen).map(Number).find((t) => seen[t]!.wide)}; on the nights (no thing is thrown by the made-up player) hits on Donnie ${nights[2]!.hits} and ${nights[1987]!.hits}`);
  });
});
