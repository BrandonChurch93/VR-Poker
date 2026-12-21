// THE 22 ORIGINALLY SILENT ROWS OF F1 (the lead's B8293, B8481 and B8512, Dec 16, 2026).
// F1.07, F1.09 to F1.15, F1.17, F1.21, F1.28, F1.30, F1.36 to F1.44 and F1.46 retain silent acts. This file is
// their whole account, by ticks, on two real nights (night.first, seeds 2 and 1987, capture, the made-up player,
// the list read from the disk, the engine alone) and on the men's own step:
//   1. PER ID: only approved aliases or the exact private pair can have a recording; a face file of the right
//      man that says `silent`, 1.2 s long; what that file moves above the mouth is the class the table says.
//   2. PER ID, NO SOUND FABRICATED: on the whole night no sound row, no line of the talk and no row of any man's
//      body or face carries the id.
//   3. PER CLASS, what a man does for the row with no sound:
//      (F1.17 was "cue" till the lead's B8576: the script's cue D2.r04 is the same breath WITH its voice and
//      is the talk's row. The row with no recording is now a face-only act, on Vince's silent reaction.)
//      "body"  the men's own business, counted on the night (an action begun, or a tell held).
//      "face"  F1.10, F1.11, F1.12, F1.17, F1.21, F1.41 and F1.42: src/faces/acts.ts adds the file's brows, lids and
//              nose to his live face. Barred on every tick of both nights: the first tick adds nothing, no
//              shape of the mouth and no other part of the face (line, head, eyes, breath, blink) differs from
//              the same face with no act, and what the act adds never steps in one tick by more than its own
//              file steps plus its ease (a blink's own lids aside).
//              THE SPOKEN HANDOFF (B8512): the first row of his that begins in an act takes the face from it
//              over 12 ticks, for good: barred on the nights (after the 12 ticks the face is the face with no
//              act to the act's end), on a second row in the same act, on a row he was saying when the act
//              began, and on a tick asked for alone (a saved world, and a second night stepped there).
//      "witness" nine files played above the mouth on public observer markers (faces.witness).
//              The six body files follow the action clocks (faces.body-act). The original seven
//              are also measured in isolation, so their step and handoff bounds stay specific.
//   4. F1.42 HIT AGAIN IN THE GASP (the lead's B8567 and B8588): by the table's own last hit of each thing the
//      gasp he is in plays on and the new one comes in under it: on the men's own step with the table's rows
//      written by hand, and on a night by the hands (two dice and a lighter thrown at him, three real hits).
//      One thing that hits him twice, or hits him and then the table, is kept by the men's step (the lead's
//      B8602 and B8611, `startledBefore`: a list, pruned on a hit, bounded, gone at a night's start, read by
//      no body). The miss that stays is printed: more hits on different ticks than the list keeps.
//   5. F1.17 (the lead's B8570 and B8576): Vince's nose on his silent reaction ("lean back", "pleased") and on
//      nothing else; counted on the nights beside the story row D2.r04; cut by another action it is gone on
//      that tick and the drop is printed (a cut made by hand at 16, 20 and 24 ticks, and every cut of the nights).
// PRINTED, not barred: the counts and ticks. Nothing here says a row is finished for the eye.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { stems } from "./B16829/inventory";
import { bindPrivateList, privateFaces, privateList } from "../src/sound/gesture-private";
import { readManifest } from "../src/sound/manifest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type ManState, type World } from "../src/core/world";
import { SILENT_REACTION } from "../src/faces/silent-reaction";
import { HIT_WINDOW_SECONDS, HITS_KEPT_MOST } from "../src/faces/hit-window";
import { ACT_SECONDS, ALL_ACTS, BAD_BEAT_KINDS, BODY_ACTS, FACE_ACTS, PUFF_ACTION, SLOW_PUFF_VARIANT, WITNESS_ACTS, aboveTheMouth, actFileOf, faceActAt, faceActsAt, firstRowSince, forgetActFiles, giveActFile, hitsKnown } from "../src/faces/acts";
import { faceAt } from "../src/faces/face";
import { liveOf } from "../src/faces/live";
import { isMouthShape } from "../src/faces/names";
import { readPerformance } from "../src/faces/performance";
import type { Face, FaceGame, FaceWorld, Performance } from "../src/faces/types";
import type { ManName } from "../src/game/events";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { faceRowWorld } from "../src/scenes/men/facerow";
import { menSystems } from "../src/scenes/sal/puppet/night";
import { readTheList } from "../src/sound/testing/listread";
import { LINE } from "../src/talk/data";

type Class = "body" | "face" | "witness";
interface Row { id: string; man: ManName; cls: Class; action?: string; tell?: string }
const ROWS: Row[] = [
  { id: "F1.07", man: "Sal", cls: "witness" },
  { id: "F1.09", man: "Sal", cls: "witness" },
  { id: "F1.10", man: "Sal", cls: "face" },
  { id: "F1.11", man: "Sal", cls: "face", action: PUFF_ACTION },
  { id: "F1.12", man: "Sal", cls: "face", action: PUFF_ACTION },
  { id: "F1.13", man: "Sal", cls: "body", action: PUFF_ACTION, tell: "sal_puffs_faster" },
  { id: "F1.14", man: "Sal", cls: "body", action: "sip" },
  { id: "F1.15", man: "Sal", cls: "body", action: "shuffle" },
  { id: "F1.17", man: "Vince", cls: "face" },
  { id: "F1.21", man: "Vince", cls: "face" },
  { id: "F1.28", man: "Vince", cls: "body", tell: "vince_toothpick_stops" },
  { id: "F1.30", man: "Vince", cls: "body", action: "sip" },
  { id: "F1.36", man: "Donnie", cls: "witness" },
  { id: "F1.37", man: "Donnie", cls: "witness" },
  { id: "F1.38", man: "Donnie", cls: "witness" },
  { id: "F1.39", man: "Donnie", cls: "witness" },
  { id: "F1.40", man: "Donnie", cls: "witness" },
  { id: "F1.41", man: "Donnie", cls: "face" },
  { id: "F1.42", man: "Donnie", cls: "face" },
  { id: "F1.43", man: "Donnie", cls: "witness" },
  { id: "F1.44", man: "Donnie", cls: "body", action: "drum the rail" },
  { id: "F1.46", man: "Donnie", cls: "witness" },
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
  /** Vince's silent reaction: the ticks it began on, and each one another action took before its 72 ticks were out (what the nose held on the tick before). */
  pleased: number[];
  cut17: { since: number; at: number; by: string; held: number }[];
  acts: Record<string, ActStat>;
  /** The two different rows separated by a handoff, tied to the same act instance. */
  handoffs: { act: string; since: number; from: string; to: string; at: number }[];
  /** Actual frames of each slow puff, including any fade after another action cuts it. */
  puffs: Map<number, { tick: number; end: number; playing: string | null; held: number }[]>;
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
  const out: Night = { seed, ticks: 0, heard: new Set(), begun: {}, tellTicks: {}, puffsUnderTell: 0, laughs: [], cues: [], pleased: [], cut17: [], acts: {}, handoffs: [], puffs: new Map(), f12snap: null, hits: 0, snaps: [] };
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
  const inst = new Map<string, { row: number | null; busy: string | null; second: boolean }>();
  let heard = 0;
  let lastHit: number | null = null;
  let on17: { since: number; until: number; tick: number; held: number } | null = null;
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
        if (m === "Vince" && s.action === SILENT_REACTION.action && s.args?.[0] === SILENT_REACTION.arg) out.pleased.push(tick);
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
      if (m === "Vince") {
        const a17 = acts.find((a) => a.id === "F1.17");
        if (!a17 && on17 && on17.tick === tick - 1 && tick < on17.until) out.cut17.push({ since: on17.since, at: tick, by: world.men.Vince.action, held: on17.held });
        on17 = a17 ? { since: a17.since, until: a17.until, tick, held: 0 } : null;
      }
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
      if (m === "Vince" && on17) on17.held = Math.max(0, ...Object.values(d).map((x) => Math.abs(x)));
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
        if (a.id === "F1.12") {
          const frames = out.puffs.get(a.since) ?? [];
          const end = a.fadeFrom === undefined ? a.until : Math.min(a.until, a.fadeFrom + EASE);
          // Require the face and a real play on this man's mouth, not just a retained body row.
          const playing = f.line.state === "playing" && !f.line.silent && s.lineSince <= tick &&
            rowsIn(world, m, s.lineSince, s.lineSince).some(e => e.id === f.line.id) ? f.line.id : null;
          frames.push({ tick, end, playing, held: most(d).v });
          out.puffs.set(a.since, frames);
        }
        let it = inst.get(key);
        if (!it) {
          it = { row: null, busy: s.lineId != null && (s.lineUntil <= s.lineSince || tick < s.lineUntil) ? s.lineId : null, second: false };
          inst.set(key, it);
          st.begun++;
          st.firsts.push(a.since);
          if (it.busy) st.busy++;
        }
        const row = firstRowSince(w, m, a.since, tick);
        if (row !== null && it.row === null) {
          it.row = row;
          st.rows++;
          if (it.busy) {
            st.busyThenRow++;
            const to = rowsIn(world, m, row, row)[0]?.id;
            if (to && to !== it.busy) out.handoffs.push({ act: a.id, since: a.since, from: it.busy, to, at: row });
          }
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
  expect(world.game.over, `seed ${seed}: completed the night before the safety limit`).toBeTruthy();
  out.ticks = world.tick;
  return out;
};

beforeAll(async () => {
  await readTheList();
  for (const r of FACE_ACTS) giveActFile(fileOf(r.id));
  for (const seed of [2, 1987]) {
    const out = (nights[seed] = runNight(seed));
    console.log(`[unvoiced] MEASURED seed ${seed} same-act handoffs: ${JSON.stringify(out.handoffs)}`);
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

describe("the 22 originally silent rows of F1, one by one", () => {
  it("are 22, and the seven face-only acts are rows of them, in the order of their ids", () => {
    expect(ROWS.length).toBe(22);
    expect(IDS.size).toBe(22);
    const owners = (cls?: Class) => ROWS.filter(r => !cls || r.cls === cls).map(({id, man}) => ({id, man}));
    expect(ALL_ACTS.map(({id, man}) => ({id, man}))).toEqual(owners());
    expect(WITNESS_ACTS).toEqual(owners("witness"));
    expect(BODY_ACTS).toEqual(owners("body"));
    expect(FACE_ACTS.map((r) => r.id)).toEqual(["F1.10", "F1.11", "F1.12", "F1.17", "F1.21", "F1.41", "F1.42"]);
    for (const r of FACE_ACTS) expect(ROWS.find((x) => x.id === r.id && x.man === r.man)?.cls, r.id).toBe("face");
    expect(ROWS.filter((r) => r.cls === "face").map((r) => r.id)).toEqual(FACE_ACTS.map((r) => r.id));
    // One frame of a file is one tick: the bound on a one-tick step is read off the file's frames.
    for (const r of ALL_ACTS) expect(fileOf(r.id)!.hz, r.id).toBe(config.clock.tickHz);
    expect(ACT_TICKS).toBe(72);
    expect(EASE).toBe(12);
  });

  it.each(ROWS)("$id ($man, $cls): no unexpected recording; a silent face file of his, and what it moves", async (r) => {
    const manifest = json("public/audio/manifest.json") as { items: Record<string, unknown> };
    let stem = stems.get(r.id);
    const candidate = privateFaces.find(a => a.id === r.id);
    if (candidate && manifest.items[r.id] && !stem) {
      const read = readManifest(manifest);
      expect(read.problems).toEqual([]);
      expect(manifest).toHaveProperty("record.voice");
      bindPrivateList(read.manifest, manifest);
      expect(await privateList(read.manifest)).toBe(true);
      stem = candidate.alias;
    }
    expect(Object.keys(manifest.items).filter((k) => k === r.id || k.startsWith(`${r.id}.`)), "items of the list").toEqual(stem ? [r.id] : []);
    for (const dir of ["public/audio/mp3/voice", "public/audio/opus/voice"]) {
      expect(existsSync(resolve(root, dir)), dir).toBe(true);
      const ext = dir.includes("/mp3/") ? ".mp3" : ".ogg";
      expect(readdirSync(resolve(root, dir)).filter((f) => f.startsWith(`${r.id}.`) || f.startsWith(`${r.id}_`)).sort(), dir)
        .toEqual(stem ? [stem + ".json", stem + ext].sort() : []);
    }
    const file = fileOf(r.id);
    expect(file, "the face file").not.toBeNull();
    expect(file!.silent).toBe(true);
    expect(file!.man).toBe(r.man);
    expect(file!.seconds).toBe(ACT_SECONDS);
    const moved = new Set<string>();
    for (let f = 0; f < file!.frames; f++) { const v = aboveTheMouth(file!, f, r.man, config); for (const n in v) if (Math.abs(v[n]!) > 0.02) moved.add(n); }
    expect(moved.size).toBeGreaterThan(0);
    giveActFile(file);
    expect(actFileOf(r.id)).toBe(file);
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

  it("F1.17 on the two nights: every silent reaction of Vince's (lean back, pleased) begins it and nothing else does; the story row D2.r04, the same breath with its voice, is the talk's and is not the act; every cut by another action is printed", () => {
    const manifest = json("public/audio/manifest.json") as { items: Record<string, unknown> };
    expect(manifest.items["D2.r04"]).toBeDefined();
    expect(fileOf("D2.r04")?.silent ?? false).toBe(false);
    // The same nine values of the nose in the two files: the act shows what the story row shows, with no voice.
    const nose = (id: string): number[] => {
      const file = fileOf(id)!;
      const out: number[] = [];
      for (let f = 0; f < file.frames; f++) { const v = aboveTheMouth(file, f, "Vince", config).noseSneerLeft ?? 0; if (v > 0) out.push(Math.round(v * 255)); }
      return out;
    };
    expect(nose("F1.17")).toEqual([7, 19, 26, 24, 20, 15, 10, 5, 1]);
    expect(nose("D2.r04")).toEqual(nose("F1.17"));
    const cuts: string[] = [];
    for (const seed of [2, 1987]) {
      const n = nights[seed]!;
      expect(n.pleased.length, `seed ${seed}`).toBeGreaterThan(0);
      expect(n.acts["F1.17"]!.firsts, `seed ${seed}`).toEqual(n.pleased);
      // A laugh of his body, where there is one, plays the story row; the row sounds where it is on his face.
      for (const l of n.laughs) expect(l.rows, `seed ${seed}: the laugh at ${l.since}`).toEqual(["D2.r04"]);
      for (const c of n.cues) expect(c.sounded, `seed ${seed}: the cue at ${c.since}`).toBe(true);
      // The story row never plays inside the act (the reaction is what he does when no laugh of his may sound).
      for (const c of n.cues) for (const since of n.pleased) expect(c.since >= since && c.since < since + ACT_TICKS, `seed ${seed}: the cue at ${c.since} in the act of ${since}`).toBe(false);
      for (const c of n.cut17) cuts.push(`seed ${seed} the act of ${c.since} cut at ${c.at} (${c.at - c.since} ticks in) by "${c.by}", the nose held ${c.held.toFixed(4)}`);
    }
    console.log(`[unvoiced] MEASURED F1.17 on Vince's silent reaction: begun ${nights[2]!.pleased.length} times on seed 2 (${nights[2]!.pleased.join(", ")}) and ${nights[1987]!.pleased.length} on seed 1987 (${nights[1987]!.pleased.join(", ")}); the story row D2.r04 on his face ${nights[2]!.cues.length} and ${nights[1987]!.cues.length} times (${JSON.stringify(nights[1987]!.cues)}); begun while he was saying a line ${nights[2]!.acts["F1.17"]!.busy} and ${nights[1987]!.acts["F1.17"]!.busy}; a row of his began in the act ${nights[2]!.acts["F1.17"]!.rows} and ${nights[1987]!.acts["F1.17"]!.rows}; cut by another action before its 72 ticks ${cuts.length} (${cuts.join("; ") || "none"}); largest one-tick step ${Math.max(nights[2]!.acts["F1.17"]!.maxStep, nights[1987]!.acts["F1.17"]!.maxStep).toFixed(4)} under ${fileNumbers("F1.17").bound.toFixed(4)}`);
  });

  it("F1.17 cut by hand: another action 16, 20 and 24 ticks into the reaction takes his face on that tick (the incoming action wins); a lean back that is not pleased and another man's pleased lean back show no nose", () => {
    const worldOf = (man: ManName, over: Partial<ManState>): World => {
      const w = emptyWorld(config, config.seed);
      Object.assign(w.men[man], over);
      return w;
    };
    const SINCE = 100;
    const on = { action: SILENT_REACTION.action, args: [SILENT_REACTION.arg], actionSince: SINCE, actionUntil: SINCE + 90 } as unknown as Partial<ManState>;
    const noseAt = (w: World, man: ManName, tick: number): number => (face(w, man, tick).shapes.noseSneerLeft ?? 0) - (faceWithNoAct(w, man, tick).shapes.noseSneerLeft ?? 0);
    const whole = worldOf("Vince", on);
    // Whole: nothing on its first tick, the file's nine values of the nose on nine ticks running, nothing after to its last, gone at 72.
    expect(faceActsAt(whole, "Vince", SINCE - 1, config)).toEqual([]);
    expect(faceActsAt(whole, "Vince", SINCE, config).map((a) => a.id)).toEqual(["F1.17"]);
    expect(noseAt(whole, "Vince", SINCE)).toBe(0);
    const pulse: number[] = [];
    for (let t = SINCE; t < SINCE + ACT_TICKS; t++) if (noseAt(whole, "Vince", t) > 0) pulse.push(t - SINCE);
    expect(pulse.length).toBe(9);
    expect(pulse[8]! - pulse[0]!).toBe(8);
    expect(pulse[0]!).toBeGreaterThanOrEqual(EASE);
    expect(pulse.map((t) => Math.round(noseAt(whole, "Vince", SINCE + t) * 255))).toEqual([7, 19, 26, 24, 20, 15, 10, 5, 1]);
    const PEAK = SINCE + pulse[2]!;
    expect(faceActsAt(whole, "Vince", SINCE + ACT_TICKS - 1, config).map((a) => a.id)).toEqual(["F1.17"]);
    expect(faceActsAt(whole, "Vince", SINCE + ACT_TICKS, config)).toEqual([]);
    expect(mouthDiff(face(whole, "Vince", PEAK), faceWithNoAct(whole, "Vince", PEAK), "Vince")).toEqual([]);
    expect(rest(face(whole, "Vince", PEAK))).toBe(rest(faceWithNoAct(whole, "Vince", PEAK)));
    const drops: string[] = [];
    for (const into of [16, 20, 24]) {
      const cut = SINCE + into;
      const held = noseAt(whole, "Vince", cut - 1);
      // The action that comes in, as the men's step writes it: his own since, the reaction kept as `before`.
      const after = worldOf("Vince", { action: "sip", args: [], actionSince: cut, actionUntil: cut + 240, before: { action: SILENT_REACTION.action, since: SINCE, span: 90, variant: 0 } } as unknown as Partial<ManState>);
      for (let t = cut; t < SINCE + ACT_TICKS; t++) {
        expect(faceActsAt(after, "Vince", t, config), `cut ${into}, tick ${t}`).toEqual([]);
        expect(noseAt(after, "Vince", t), `cut ${into}, tick ${t}`).toBe(0);
      }
      drops.push(`${into} ticks in ${held.toFixed(4)} to 0.0000`);
    }
    // The worst a cut can drop is the file's most; a cut after the last tick of the nose drops nothing.
    expect(noseAt(whole, "Vince", PEAK)).toBeCloseTo(fileNumbers("F1.17").peak, 6);
    expect(noseAt(whole, "Vince", SINCE + pulse[8]! + 1)).toBe(0);
    // Not the reaction: a lean back with no argument (a lost bet), the pleased one of another man, another action with the argument.
    expect(faceActsAt(worldOf("Vince", { ...on, args: [] } as Partial<ManState>), "Vince", PEAK, config)).toEqual([]);
    expect(faceActsAt(worldOf("Vince", { ...on, args: ["You"] } as unknown as Partial<ManState>), "Vince", PEAK, config)).toEqual([]);
    expect(faceActsAt(worldOf("Vince", { ...on, action: "lean in" } as Partial<ManState>), "Vince", PEAK, config)).toEqual([]);
    for (const m of ["Sal", "Donnie"] as const) expect(faceActsAt(worldOf(m, on), m, PEAK, config).filter((a) => a.id === "F1.17"), m).toEqual([]);
    console.log(`[unvoiced] MEASURED F1.17 cut by hand (another action takes him): ${drops.join("; ")}; the nose on ticks ${pulse[0]} to ${pulse[8]} of the reaction; the file's most ${fileNumbers("F1.17").peak.toFixed(4)}, its bound ${fileNumbers("F1.17").bound.toFixed(4)}`);
  });

  it.each(ROWS)("$id: a recording, another man's file and an unknown id never enter the silent registry", (r) => {
    const file = fileOf(r.id)!;
    try {
      forgetActFiles();
      giveActFile({ ...file, silent: false });
      giveActFile({ ...file, man: r.man === "Vince" ? "Sal" : "Vince" });
      giveActFile({ ...file, id: "not-a-row" });
      expect(actFileOf(r.id)).toBeNull();
      expect(actFileOf("not-a-row")).toBeNull();
    } finally {
      for (const row of FACE_ACTS) giveActFile(fileOf(row.id));
    }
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
    // B16930: both nights still exercise the fade. Only seed 2 currently begins a slow
    // puff during one spoken line and takes another in that very puff. Do not pin the deal clock.
    for (const seed of [2, 1987]) expect(nights[seed]!.acts["F1.12"]!.rows, `seed ${seed}`).toBeGreaterThan(0);
    const live = nights[2]!;
    expect(live.acts["F1.12"]!.busyThenRow).toBeGreaterThan(0);
    const overlap = live.handoffs.find(h => h.act === "F1.12" && h.from === "A3.02" && h.to === "B1.01");
    expect(overlap, JSON.stringify(live.handoffs)).toBeDefined();
    const { since, from, to, at } = overlap!;
    for (const id of [from, to]) expect(LINE.get(id)).toMatchObject({ speaker: "Sal", kind: "line" });
    const frames = live.puffs.get(since)!;
    const end = frames.at(-1)!.end;
    expect(frames.map(f => f.tick)).toEqual(Array.from({ length: end - since }, (_, i) => since + i));
    expect(frames[0]).toMatchObject({ playing: from, held: 0 });
    expect(at).toBeGreaterThan(since);
    expect(at + EASE).toBeLessThan(end);
    // Talk steps after the men: the sound log leads the face. Require the incoming
    // performance during the fade, not on the tick that wrote the play.
    expect(frames[at - since]!.held).toBeGreaterThan(0);
    expect(frames.slice(at - since + 1, at - since + EASE).some(f => f.playing === to)).toBe(true);
    expect(frames.slice(at - since + EASE).every(f => f.held === 0)).toBe(true);
    console.log(`[unvoiced] MEASURED live Sal ${from} → ${to}, F1.12 ${since}..${end - 1}, row ${at}, clear ${at + EASE} through last tick`);
    console.log(`[unvoiced] MEASURED the spoken handoff, both nights: a row began in ${rows} acts (${busyThenRow} of them begun while he was saying another); the most an act held on the tick before a row ${cut.toFixed(4)} (a cut in one tick would drop that); the largest one-tick step of the 12 ticks after ${after.toFixed(4)}`);
  });

  it("B10196 controlled replay: Sal's A3.01 → B1.01 in the slow puff at 101020, new row at 101054", () => {
    // Historical act and incoming tick, not a claim about today's seed 1987. Place the
    // files back to back for this control; the original outgoing start was not recorded.
    const since = 101020, at = 101054, until = since + ACT_TICKS;
    const w = emptyWorld(config, 1987);
    const span = (id: string) => Math.round(fileOf(id)!.seconds * config.clock.tickHz);
    const play = (id: string, tick: number) => ({ id, tick, action: "play" as const, kind: "line" as const, source: "Sal.mouth" });
    const events = [play("A3.01", at - span("A3.01")), play("B1.01", at)];
    const control: FaceWorld = { seed: w.seed, men: w.men, talk: { speaking: [] }, sound: { events } };
    const puff = night.f12snap!.men.Sal;
    Object.assign(w.men.Sal, { action: PUFF_ACTION, variant: SLOW_PUFF_VARIANT,
      actionSince: until - (puff.actionUntil - puff.actionSince), actionUntil: until });
    expect(faceActAt(control, "Sal", since - 1, config)).toBeNull();
    expect(faceActAt(control, "Sal", until, config)).toBeNull();
    let previous = 0;
    const bound = fileNumbers("F1.12").bound;
    for (let t = since; t < until; t++) {
      const { id, tick } = events[t < at ? 0 : 1]!;
      Object.assign(w.men.Sal, { lineId: id, lastLineId: id, lineSince: tick, lineUntil: tick + span(id) });
      const f = face(control, "Sal", t), none = faceWithNoAct(control, "Sal", t);
      expect(f.line).toMatchObject({ id, state: "playing", silent: false });
      expect(f.act).toEqual({ id: "F1.12", frame: t - since });
      expect(firstRowSince(control, "Sal", since, t)).toBe(t < at ? null : at);
      expect(mouthDiff(f, none, "Sal")).toEqual([]);
      const d = added(f, none);
      const brow = d.browInnerUp ?? 0;
      expect(Math.abs(brow - previous)).toBeLessThanOrEqual(bound + 1e-9);
      previous = brow;
      if (t === since || t >= at + EASE) expect(d, `tick ${t}`).toEqual({});
      if (t >= at && t < at + EASE) {
        const full = aboveTheMouth(fileOf("F1.12")!, t - since, "Sal", config).browInnerUp!;
        const k = 1 - (t - at) / EASE;
        expect(full).toBeGreaterThan(0);
        expect(brow, `tick ${t}`).toBeCloseTo(full * k * k * (3 - 2 * k), 8);
      }
    }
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

  /** F1.42's eye wide: the least and the most of its file, and what the act adds to his face at a tick. */
  const wideOfFile = (): { least: number; most: number } => {
    const file = fileOf("F1.42")!;
    let least = 1;
    let mostV = 0;
    for (let f = 0; f < file.frames; f++) { const v = aboveTheMouth(file, f, "Donnie", config).eyeWideLeft ?? 0; least = Math.min(least, v); mostV = Math.max(mostV, v); }
    return { least, most: mostV };
  };

  it("F1.42 hit again in the gasp, on the men's own step with the table's rows by hand: the first gasp plays on, the next comes in under it, nothing adds up, it ends 72 ticks after the last hit; one thing that hits him again, or hits him and then the table, plays on too (his earlier hits are kept, a bounded list); more hits than are kept is the miss that stays", () => {
    const H1 = 40;
    const H2 = H1 + 24;
    const H3 = H2 + 40;
    const END = H3 + ACT_TICKS;
    // The table's own writing (src/scenes/table/things.ts, sayImpact): one row of `happened` on the tick, and the thing keeps its last hit.
    const run = (hits: { tick: number; id: string; on: ManName }[], strip = false) => {
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers(config) };
      const world = emptyWorld(config, config.seed);
      const systems = menSystems();
      for (const s of systems) s.init(world, ctx);
      const rows: string[] = [];
      let longest = 0;
      const seen: Record<number, { acts: number[]; wide: number; mouth: string[]; same: boolean; frame: number | undefined }> = {};
      for (let tick = 0; tick < END + 8; tick++) {
        const now = hits.filter((h) => h.tick === tick);
        world.things.happened = now.map((h) => ({ what: "hit" as const, id: h.id, at: [0, 1, 0] as [number, number, number], speed: 2, on: h.on }));
        for (const h of now) {
          let t = world.things.list.find((x) => x.id === h.id);
          if (!t) world.things.list.push((t = { id: h.id, kind: "die", data: {} } as never));
          t!.data.lastHitTick = tick;
          t!.data.lastHitOn = h.on;
        }
        for (const s of systems) s.step(world, stillInputs(tick, config), tick, ctx);
        world.tick = tick + 1;
        longest = Math.max(longest, world.men.Donnie.startledBefore?.length ?? 0);
        // With the list taken away after every step (`strip`), all else the men's step writes must be the same.
        if (strip) delete world.men.Donnie.startledBefore;
        rows.push(JSON.stringify([MEN.map((m) => ({ ...world.men[m], startledBefore: undefined })), world.sound.events.length, world.talk.started, world.talk.speaking]));
        if (strip) continue;
        const f = face(world, "Donnie", tick);
        const none = faceWithNoAct(world, "Donnie", tick);
        seen[tick] = { acts: faceActsAt(world, "Donnie", tick, config).map((x) => x.since), wide: (f.shapes.eyeWideLeft ?? 0) - (none.shapes.eyeWideLeft ?? 0), mouth: mouthDiff(f, none, "Donnie"), same: rest(f) === rest(none), frame: f.act?.frame };
      }
      return { seen, world, rows, longest, again: () => { for (const x of systems) x.init(world, ctx); return world; } };
    };
    const file = wideOfFile();
    const bound = fileNumbers("F1.42").bound;
    // Three things, one hit each: 40, 64 (24 ticks into the first gasp), 104 (the last).
    const { seen, world } = run([{ tick: H1, id: "die:a", on: "Donnie" }, { tick: H2, id: "die:b", on: "Donnie" }, { tick: H2 + 2, id: "die:s", on: "Sal" }, { tick: H3, id: "die:c", on: "Donnie" }]);
    expect(world.men.Donnie.startledAt).toBe(H3);
    expect(seen[H1 - 1]!.acts).toEqual([]);
    expect(seen[H2 - 1]!.acts).toEqual([H1]);
    expect(seen[H2]!.acts).toEqual([H1, H2]);
    expect(seen[H3]!.acts).toEqual([H1, H2, H3]);
    expect(seen[H1 + ACT_TICKS - 1]!.acts).toEqual([H1, H2, H3]);
    expect(seen[H1 + ACT_TICKS]!.acts).toEqual([H2, H3]);
    expect(seen[H2 + ACT_TICKS]!.acts).toEqual([H3]);
    expect(seen[END - 1]!.acts).toEqual([H3]);
    expect(seen[END - 1]!.frame).toBe(ACT_TICKS - 1);
    expect(seen[END]!.acts).toEqual([]);
    expect(seen[END]!.wide).toBe(0);
    // The stronger response is kept: on the tick of a hit and after it the gasp he is in is whole.
    expect(seen[H2]!.wide).toBeGreaterThanOrEqual(file.least - 1e-9);
    expect(seen[H3]!.wide).toBeGreaterThanOrEqual(file.least - 1e-9);
    let least = 1;
    let mostWide = 0;
    let step = 0;
    for (let tick = H1; tick <= END; tick++) {
      const w = seen[tick]!.wide;
      if (tick >= H1 + EASE && tick <= END - EASE) least = Math.min(least, w);
      mostWide = Math.max(mostWide, w);
      step = Math.max(step, Math.abs(w - seen[tick - 1]!.wide));
      expect(seen[tick]!.mouth, `mouth at ${tick}`).toEqual([]);
      expect(seen[tick]!.same, `the rest of his face at ${tick}`).toBe(true);
    }
    expect(least).toBeGreaterThanOrEqual(file.least - 1e-9);
    expect(mostWide).toBeLessThanOrEqual(file.most + 1e-9);
    expect(step).toBeLessThanOrEqual(bound + 1e-9);
    // The handover: the next hit 56 ticks in, as the first gasp is about to go out. The face does not sink between
    // them. And 66 ticks in, with the first half gone out: it holds there (half of the file, no less) and rises.
    const over: string[] = [];
    for (const [gap, floor] of [[56, 1], [60, 1], [66, 0.5]] as const) {
      const two = run([{ tick: H1, id: "die:a", on: "Donnie" }, { tick: H1 + gap, id: "die:b", on: "Donnie" }]).seen;
      let low = 1;
      let lowAt = 0;
      let high = 0;
      let jump = 0;
      for (let tick = H1; tick <= H1 + gap + ACT_TICKS; tick++) {
        const w = two[tick]!.wide;
        if (tick >= H1 + EASE && tick <= H1 + gap + ACT_TICKS - EASE && w < low) [low, lowAt] = [w, tick];
        high = Math.max(high, w);
        jump = Math.max(jump, Math.abs(w - two[tick - 1]!.wide));
      }
      expect(low, `gap ${gap}`).toBeGreaterThanOrEqual(file.least * floor - 1e-9);
      expect(high, `gap ${gap}`).toBeLessThanOrEqual(file.most + 1e-9);
      expect(jump, `gap ${gap}`).toBeLessThanOrEqual(bound + 1e-9);
      expect(two[H1 + gap + ACT_TICKS]!.wide).toBe(0);
      over.push(`${gap} ticks apart least ${low.toFixed(4)} at ${lowAt}, step ${jump.toFixed(4)}`);
    }
    console.log(`[unvoiced] MEASURED F1.42 handover (two things, the second as the first goes out): ${over.join("; ")}; the file's least ${file.least.toFixed(4)}`);
    // A hit of Sal's, a hit later than the tick asked for and a hit 72 ticks old are no hit of his at that tick.
    expect(hitsKnown(world, "Donnie", H3 - 1, ACT_TICKS)).toEqual([H1, H2]);
    expect(hitsKnown(world, "Donnie", H1 + ACT_TICKS, ACT_TICKS)).toEqual([H2, H3]);
    expect(hitsKnown(world, "Sal", H3, ACT_TICKS)).toEqual([H2 + 2]);
    expect(hitsKnown(world, "Donnie", END, ACT_TICKS)).toEqual([]);
    // ONE AND THE SAME THING hits him at 40 and at 64 (the lead's B8602): the table keeps its last hit alone, the
    // men's step keeps the hit before his last (`startledBefore`), and the gasp he is in plays on.
    const twice = run([{ tick: H1, id: "die:a", on: "Donnie" }, { tick: H2, id: "die:a", on: "Donnie" }]);
    expect(twice.world.men.Donnie.startledAt).toBe(H2);
    expect(twice.world.men.Donnie.startledBefore).toEqual([H1]);
    expect(twice.seen[H2 - 1]!.acts).toEqual([H1]);
    expect(twice.seen[H2]!.acts).toEqual([H1, H2]);
    expect(twice.seen[H2]!.wide).toBeGreaterThanOrEqual(file.least - 1e-9);
    expect(Math.abs(twice.seen[H2]!.wide - twice.seen[H2 - 1]!.wide)).toBeLessThanOrEqual(bound + 1e-9);
    expect(twice.seen[H2 + ACT_TICKS - 1]!.acts).toEqual([H2]);
    expect(twice.seen[H2 + ACT_TICKS]!.wide).toBe(0);
    // A THING THAT HIT HIM AND THEN THE TABLE (its own last hit is the table's from then on), and another thing after.
    const bounced = run([{ tick: H1, id: "die:a", on: "Donnie" }, { tick: H1 + 6, id: "die:a", on: "table" as ManName }, { tick: H2, id: "die:b", on: "Donnie" }]);
    expect(bounced.seen[H2 - 1]!.acts).toEqual([H1]);
    expect(bounced.seen[H2]!.acts).toEqual([H1, H2]);
    expect(bounced.seen[H2]!.wide).toBeGreaterThanOrEqual(file.least - 1e-9);
    // One hit alone writes no second field: the state of a night with no second hit is as it was.
    const once = run([{ tick: H1, id: "die:a", on: "Donnie" }]);
    expect("startledBefore" in once.world.men.Donnie).toBe(false);
    expect("startledBefore" in once.world.men.Sal).toBe(false);
    // ONE AND THE SAME THING THREE TIMES (40, 52, 64), and another thing on the tick of the second (two hits on one
    // tick are one tick of the list): all three gasps are known at 64 and none begins again.
    const three = [{ tick: H1, id: "die:a", on: "Donnie" as ManName }, { tick: H1 + 12, id: "die:a", on: "Donnie" as ManName }, { tick: H1 + 12, id: "die:b", on: "Donnie" as ManName }, { tick: H2, id: "die:a", on: "Donnie" as ManName }];
    const thrice = run(three);
    expect(thrice.world.men.Donnie.startledAt).toBe(H2);
    expect(thrice.world.men.Donnie.startledBefore).toEqual([H1, H1 + 12]);
    expect(thrice.seen[H1 + 12]!.acts).toEqual([H1, H1 + 12]);
    expect(thrice.seen[H2 - 1]!.acts).toEqual([H1, H1 + 12]);
    expect(thrice.seen[H2]!.acts).toEqual([H1, H1 + 12, H2]);
    expect(thrice.seen[H2]!.wide).toBeGreaterThanOrEqual(file.least - 1e-9);
    let stepThrice = 0;
    for (let tick = H1; tick <= H2 + ACT_TICKS; tick++) stepThrice = Math.max(stepThrice, Math.abs(thrice.seen[tick]!.wide - thrice.seen[tick - 1]!.wide));
    expect(stepThrice).toBeLessThanOrEqual(bound + 1e-9);
    expect(thrice.seen[H2 + ACT_TICKS - 1]!.acts).toEqual([H2]);
    expect(thrice.seen[H2 + ACT_TICKS]!.wide).toBe(0);
    const keptThrice = JSON.stringify(thrice.world.men.Donnie.startledBefore);
    // NO NEW CUE OR MOVEMENT: the same hits with the list taken away after every step. Every man's state but the
    // list, the count of the sound's rows and the talk are the same on every tick: nothing of the body reads it.
    const stripped = run(three, true);
    expect(stripped.rows.length).toBe(thrice.rows.length);
    expect(stripped.rows.filter((r, n) => r !== thrice.rows[n]).length).toBe(0);
    // A NIGHT'S START (the men's own init on the same world): no earlier hit is carried over.
    expect("startledBefore" in thrice.again().men.Donnie).toBe(false);
    // PRUNED ON A HIT: a hit after the gasp is over (72 ticks or more after the last) leaves no list at all.
    const late = run([{ tick: 4, id: "die:a", on: "Donnie" }, { tick: 16, id: "die:a", on: "Donnie" }, { tick: 16 + ACT_TICKS, id: "die:a", on: "Donnie" }]);
    expect(late.longest).toBe(1);
    expect("startledBefore" in late.world.men.Donnie).toBe(false);
    expect(late.seen[16 + ACT_TICKS]!.acts).toEqual([16 + ACT_TICKS]);
    // BOUNDED: twelve hits of one thing on twelve ticks running (the table itself lets a thing hit once in 3 ticks).
    // The list never holds more than HITS_KEPT_MOST, the latest. THE MISS THAT STAYS: the oldest are known no longer.
    const many = run(Array.from({ length: 12 }, (_, n) => ({ tick: H1 + n, id: "die:a", on: "Donnie" as ManName })));
    expect(many.longest).toBe(HITS_KEPT_MOST);
    expect(many.world.men.Donnie.startledBefore).toEqual(Array.from({ length: HITS_KEPT_MOST }, (_, n) => H1 + 11 - HITS_KEPT_MOST + n));
    expect(many.seen[H1 + 11]!.acts.length).toBe(HITS_KEPT_MOST + 1);
    let stepMany = 0;
    for (let tick = H1; tick <= H1 + 11 + ACT_TICKS; tick++) stepMany = Math.max(stepMany, Math.abs(many.seen[tick]!.wide - many.seen[tick - 1]!.wide));
    // Many gasps at once come in no faster than one alone.
    expect(stepMany).toBeLessThanOrEqual(bound + 1e-9);
    expect(ACT_SECONDS).toBe(HIT_WINDOW_SECONDS);
    console.log(`[unvoiced] MEASURED F1.42 hit again (men's step, three things at ${H1}, ${H2}, ${H3}): eye wide added ${seen[H2 - 1]!.wide.toFixed(4)} at ${H2 - 1}, ${seen[H2]!.wide.toFixed(4)} at ${H2}, ${seen[H3 - 1]!.wide.toFixed(4)} at ${H3 - 1}, ${seen[H3]!.wide.toFixed(4)} at ${H3}; least ${least.toFixed(4)} on ${H1 + EASE}..${END - EASE} (the file's least ${file.least.toFixed(4)}), most ${mostWide.toFixed(4)} (the file's most ${file.most.toFixed(4)}), largest one-tick step ${step.toFixed(4)} under ${bound.toFixed(4)}; last act tick ${END - 1}, nothing at ${END}. One thing twice (${H1}, ${H2}): ${twice.seen[H2 - 1]!.wide.toFixed(4)} at ${H2 - 1}, ${twice.seen[H2]!.wide.toFixed(4)} at ${H2}. One thing three times (${H1}, ${H1 + 12}, ${H2}), two things on ${H1 + 12}: ${thrice.seen[H2 - 1]!.wide.toFixed(4)} at ${H2 - 1}, ${thrice.seen[H2]!.wide.toFixed(4)} at ${H2}, largest step ${stepThrice.toFixed(4)}, earlier hits kept ${keptThrice}; with the list taken away ${stripped.rows.filter((r, n) => r !== thrice.rows[n]).length} of ${thrice.rows.length} ticks differ in the men's state, the sound's rows or the talk. MISS: one thing twelve times on twelve ticks: ${many.longest} earlier hits kept at most, largest one-tick step ${stepMany.toFixed(4)} (bound ${bound.toFixed(4)})`);
  });

  it("F1.42 on a night by the hands: two dice and a lighter thrown at Donnie hit him three times; the gasp is not begun again, ends 72 ticks after the last hit; his mouth, the talk and the captions are as with no act file", () => {
    // The way of tests/shop.by-hands.test.ts (roomsThrownAt): real things of the room, taken and thrown by the scripted hands.
    const thrown = (withFiles: boolean) => {
      if (!withFiles) forgetActFiles();
      const n = startNight({ preset: "night.later" as never, seed: 1987 } as never);
      const world = n.engine.world as World;
      const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []);
      n.setSource(hands as never);
      n.engine.step(30);
      const eyes = tablePort.layout(world).menEyes.Donnie;
      hands.add([{ do: "take", hand: "left", thing: "dice.0" }, { do: "take", hand: "right", thing: "lighter" }]);
      n.engine.step(200);
      hands.add([{ do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "toss", hand: "right", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }, { do: "rest", hand: "right" }]);
      const hits: { tick: number; id: string }[] = [];
      const startled: number[] = [];
      let row: number | null = null;
      const captions: string[] = [];
      const said: string[] = [];
      const seen: Record<number, { acts: number[]; wide: number; mouth: string[]; same: boolean; frame: number | undefined }> = {};
      for (let i = 0; i < 300; i++) {
        n.engine.step(1);
        const tick = world.tick - 1;
        for (const h of world.things.happened) if (h.what === "hit" && h.on === "Donnie") hits.push({ tick, id: h.id });
        const at = world.men.Donnie.startledAt;
        if (typeof at === "number" && startled[startled.length - 1] !== at) startled.push(at);
        captions.push(JSON.stringify(world.ui.captions));
        for (const l of world.talk.started) said.push(`${l.lineId}@${l.startTick}`);
        if (withFiles) {
          const f = face(world, "Donnie", tick);
          const none = faceWithNoAct(world, "Donnie", tick);
          const on = faceActsAt(world, "Donnie", tick, config);
          if (on.length > 0 && row === null) row = firstRowSince(world, "Donnie", on[0]!.since, tick);
          seen[tick] = { acts: on.map((x) => x.since), wide: (f.shapes.eyeWideLeft ?? 0) - (none.shapes.eyeWideLeft ?? 0), mouth: mouthDiff(f, none, "Donnie"), same: rest(f) === rest(none), frame: f.act?.frame };
        }
      }
      if (!withFiles) for (const r of FACE_ACTS) giveActFile(fileOf(r.id));
      return { hits, startled, captions, said, seen, row, first: world.tick - 300 };
    };
    const a = thrown(true);
    const file = wideOfFile();
    const bound = fileNumbers("F1.42").bound;
    // Three real hits: the two dice of the left hand (one tick or a few apart, or on one tick), then the lighter in the middle of the gasp.
    expect(a.hits.map((h) => h.id).sort()).toEqual(["dice.0", "dice.1", "lighter"]);
    expect(a.hits[2]!.id).toBe("lighter");
    const ticksHit = [...new Set(a.hits.map((h) => h.tick))];
    expect(a.startled).toEqual(ticksHit);
    const h1 = ticksHit[0]!;
    const h3 = ticksHit[ticksHit.length - 1]!;
    const hPrev = ticksHit[ticksHit.length - 2]!;
    expect(hPrev - h1).toBeLessThan(EASE);
    expect(h3 - hPrev).toBeGreaterThan(EASE);
    expect(h3 - h1).toBeLessThan(ACT_TICKS);
    const END = h3 + ACT_TICKS;
    expect(a.seen[h1 - 1]!.acts).toEqual([]);
    expect(a.seen[hPrev]!.acts).toEqual(ticksHit.slice(0, -1));
    // A die that hit him and then the table is the table's hit from then on: that hit of his is known while it
    // is his last and no longer (said in src/faces/acts.ts). The first hit and the last are always there.
    for (const t of [h3 - 1, h3]) for (const since of a.seen[t]!.acts) expect(ticksHit).toContain(since);
    expect(a.seen[h3 - 1]!.acts[0]).toBe(h1);
    expect(a.seen[h3 - 1]!.acts).not.toContain(h3);
    expect(a.seen[h3]!.acts[0]).toBe(h1);
    expect(a.seen[h3]!.acts[a.seen[h3]!.acts.length - 1]).toBe(h3);
    expect(a.seen[END - 1]!.acts).toEqual([h3]);
    expect(a.seen[END - 1]!.frame).toBe(ACT_TICKS - 1);
    expect(a.seen[END]!.acts).toEqual([]);
    expect(a.seen[END]!.wide).toBe(0);
    // His own line (the night's, not asked for here) may begin in the gasp: it takes his face over the ease, for
    // good, and the talk is not cut. A thing that hits him after that opens his eyes over the line, the mouth the line's.
    const R = a.row;
    const before = R === null ? h3 : ticksHit.filter((h) => h <= R).pop()!;
    const whole = (tick: number): boolean => (R === null ? tick >= h1 + EASE && tick <= END - EASE : (tick >= h1 + EASE && tick <= Math.min(R, before + ACT_TICKS - EASE)) || (h3 > R && tick >= h3 + EASE && tick <= END - EASE));
    if (R !== null && h3 >= R + EASE) for (let tick = R + EASE; tick < h3; tick++) expect(a.seen[tick]!.wide, `the line has his face at ${tick}`).toBe(0);
    // Not begun again: on the tick of the second hit and the tick after it the gasp he is in goes on as it was.
    expect(a.seen[hPrev]!.wide).toBeGreaterThanOrEqual(a.seen[hPrev - 1]!.wide - bound);
    let least = 1;
    let mostWide = 0;
    let step = 0;
    for (let tick = h1; tick <= END; tick++) {
      const w = a.seen[tick]!.wide;
      if (whole(tick)) least = Math.min(least, w);
      mostWide = Math.max(mostWide, w);
      step = Math.max(step, Math.abs(w - a.seen[tick - 1]!.wide));
    }
    expect(least).toBeGreaterThanOrEqual(file.least - 1e-9);
    expect(mostWide).toBeLessThanOrEqual(file.most + 1e-9);
    expect(step).toBeLessThanOrEqual(bound + 1e-9);
    for (const t of Object.keys(a.seen).map(Number)) {
      expect(a.seen[t]!.mouth, `mouth at ${t}`).toEqual([]);
      expect(a.seen[t]!.same, `the rest of his face at ${t}`).toBe(true);
    }
    // The same night with no act file held: the same hits, the same rows said on the same ticks, the same captions on every tick.
    const b = thrown(false);
    expect(b.hits).toEqual(a.hits);
    expect(b.said).toEqual(a.said);
    expect(b.captions.filter((c, i) => c !== a.captions[i]).length).toBe(0);
    console.log(`[unvoiced] MEASURED F1.42 by the hands (night.later seed 1987, ticks ${a.first}..${a.first + 299}): hits on Donnie ${a.hits.map((h) => `${h.id} ${h.tick}`).join(", ")}; eye wide added ${a.seen[h3 - 1]!.wide.toFixed(4)} at ${h3 - 1}, ${a.seen[h3]!.wide.toFixed(4)} at ${h3}, ${a.seen[h3 + 1]!.wide.toFixed(4)} at ${h3 + 1}; least ${least.toFixed(4)} where the gasp has his face (${R === null ? `${h1 + EASE}..${END - EASE}, no line of his begun in it` : `${h1 + EASE}..${Math.min(R, before + ACT_TICKS - EASE)} and ${h3 + EASE}..${END - EASE}; his own line begins at ${R} and has his face from ${R + EASE}, eye wide added ${a.seen[R + EASE]!.wide.toFixed(4)} there`}), most ${mostWide.toFixed(4)}, largest one-tick step ${step.toFixed(4)} under ${bound.toFixed(4)}; last act tick ${END - 1}; rows said in the 300 ticks ${a.said.length} (${a.said.join(" ")}), captions differing from the night with no act file on 0 of 300 ticks`);
  });
});
