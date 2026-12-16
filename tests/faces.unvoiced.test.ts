// THE 22 ROWS OF F1 WITH NO RECORDING, ONE BY ONE (the lead's B8293, Dec 16, 2026).
// F1.07, F1.09 to F1.15, F1.17, F1.21, F1.28, F1.30, F1.36 to F1.44 and F1.46 have no voice file. This file is
// their whole account, by ticks, on a real night (night.first, seed 2, capture, the made-up player, the list read
// from the disk, the engine alone) and on the men's own step:
//   1. PER ID, NO RECORDING: no item of the shipped list, no mp3 and no ogg on the disk; a face file of the right
//      man that says `silent`, 1.2 s long; what that file moves above the mouth is the class the table says.
//   2. PER ID, NO SOUND FABRICATED: on the whole night no sound row, no line of the talk and no row of any man's
//      body or face carries the id.
//   3. PER CLASS, what a man does for the row with no sound:
//      "cue"   F1.17: played whole (its own voice and face) as the script's cue D2.r04 on Vince's laugh.
//      "body"  the men's own business, counted on the night (an action begun, or a tell held).
//      "face"  F1.12 and F1.42: src/faces/acts.ts adds the file's brows, lids and nose to his live face. Barred:
//              the first tick and the tick after the last, no shape of the mouth differs from the same face with
//              no act, none while a row plays on his face, none with no file, the same face asked for twice.
//      "mouth" the file moves the jaw alone: with no recording there is nothing to act (nothing is played).
//      "open"  the file has a face above the mouth and no trigger yet that the world gives: nothing is played.
// PRINTED, not barred: the counts and ticks. Nothing here says a row is finished for the eye.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type ManState, type World } from "../src/core/world";
import { ACT_SECONDS, FACE_ACTS, PUFF_ACTION, SLOW_PUFF_VARIANT, aboveTheMouth, actFileOf, faceActAt, forgetActFiles, giveActFile } from "../src/faces/acts";
import { faceAt } from "../src/faces/face";
import { liveOf } from "../src/faces/live";
import { isMouthShape } from "../src/faces/names";
import { readPerformance } from "../src/faces/performance";
import type { Face, FaceWorld, Performance } from "../src/faces/types";
import type { ManName } from "../src/game/events";
import { faceRowWorld } from "../src/scenes/men/facerow";
import { menSystems } from "../src/scenes/sal/puppet/night";
import { readTheList } from "../src/sound/testing/listread";

type Class = "cue" | "body" | "face" | "mouth" | "open";
interface Row { id: string; man: ManName; cls: Class; action?: string; tell?: string }
const ROWS: Row[] = [
  { id: "F1.07", man: "Sal", cls: "mouth" },
  { id: "F1.09", man: "Sal", cls: "mouth" },
  { id: "F1.10", man: "Sal", cls: "open" },
  { id: "F1.11", man: "Sal", cls: "open" },
  { id: "F1.12", man: "Sal", cls: "face", action: PUFF_ACTION },
  { id: "F1.13", man: "Sal", cls: "body", action: PUFF_ACTION, tell: "sal_puffs_faster" },
  { id: "F1.14", man: "Sal", cls: "body", action: "sip" },
  { id: "F1.15", man: "Sal", cls: "body", action: "shuffle" },
  { id: "F1.17", man: "Vince", cls: "cue", action: "laugh" },
  { id: "F1.21", man: "Vince", cls: "open" },
  { id: "F1.28", man: "Vince", cls: "body", tell: "vince_toothpick_stops" },
  { id: "F1.30", man: "Vince", cls: "body", action: "sip" },
  { id: "F1.36", man: "Donnie", cls: "mouth" },
  { id: "F1.37", man: "Donnie", cls: "mouth" },
  { id: "F1.38", man: "Donnie", cls: "mouth" },
  { id: "F1.39", man: "Donnie", cls: "mouth" },
  { id: "F1.40", man: "Donnie", cls: "mouth" },
  { id: "F1.41", man: "Donnie", cls: "open" },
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

interface Night {
  ticks: number;
  heard: Set<string>;
  begun: Record<string, number>;
  tellTicks: Record<string, number>;
  puffsUnderTell: number;
  laughs: { since: number; rows: string[] }[];
  /** F1.12 on Sal's face: ticks an act was due, shown, held back under a row; mouth shapes that differed; one snap. */
  f12: { puffs: number; due: number; shown: number; under: number; shownUnder: number; mouth: string[]; raised: number; snap: { men: Record<ManName, ManState>; since: number; until: number } | null };
  f42: { hits: number };
}
let night: Night;

beforeAll(async () => {
  await readTheList();
  for (const r of FACE_ACTS) giveActFile(fileOf(r.id));
  const n = startNight({ preset: "night.first" as never, seed: 2, mode: "capture", autoplay: true } as never);
  const world = n.engine.world as World;
  const out: Night = { ticks: 0, heard: new Set(), begun: {}, tellTicks: {}, puffsUnderTell: 0, laughs: [], f12: { puffs: 0, due: 0, shown: 0, under: 0, shownUnder: 0, mouth: [], raised: 0, snap: null }, f42: { hits: 0 } };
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
        if (m === "Sal" && s.action === PUFF_ACTION && s.variant === SLOW_PUFF_VARIANT) out.f12.puffs++;
        if (m === "Vince" && s.action === "laugh") out.laughs.push({ since: tick, rows: [] });
      }
      for (const t of s.tells) out.tellTicks[t] = (out.tellTicks[t] ?? 0) + 1;
    }
    const v = world.men.Vince;
    const lg = out.laughs[out.laughs.length - 1];
    if (lg && v.action === "laugh" && v.actionSince === lg.since && v.faceLineId && !lg.rows.includes(v.faceLineId)) lg.rows.push(v.faceLineId);
    if (world.men.Donnie.startledAt != null && world.men.Donnie.startledAt !== lastHit) (lastHit = world.men.Donnie.startledAt), out.f42.hits++;
    const act = faceActAt(world, "Sal", tick, config);
    if (act) {
      out.f12.due++;
      const f = face(world, "Sal", tick);
      const none = faceWithNoAct(world, "Sal", tick);
      const row = faceRowWorld(world, "Sal").men.Sal.lineId;
      if (row) out.f12.under++;
      if (f.act) {
        out.f12.shown++;
        if (row) out.f12.shownUnder++;
        if (f.act.id !== "F1.12") out.f12.mouth.push(`tick ${tick}: act ${f.act.id}`);
        for (const name of mouthDiff(f, none, "Sal")) out.f12.mouth.push(`tick ${tick}: ${name}`);
        if (raised(f, none, ["browInnerUp"]).length > 0) out.f12.raised++;
        // A puff with no row on his face from 2 s before the act to here (a row eases out after its last tick).
        if (!out.f12.snap && tick === act.since + 36 && !row && !(world.men.Sal.lineUntil > act.since - 120) && !((world.men.Sal.faceLineUntil ?? 0) > act.since - 120)) out.f12.snap = { men: structuredClone(world.men), since: act.since, until: act.until };
      } else if (JSON.stringify(f.shapes) !== JSON.stringify(none.shapes)) out.f12.mouth.push(`tick ${tick}: no act named and the face differs`);
    }
  }
  out.ticks = world.tick;
  night = out;
  console.log(`[unvoiced] night.first seed 2, ${out.ticks} ticks: heard of the 22 ${out.heard.size}; begun ${JSON.stringify(out.begun)}; tell ticks ${JSON.stringify(out.tellTicks)}; Sal puffs begun under sal_puffs_faster ${out.puffsUnderTell}; Vince laughs ${JSON.stringify(out.laughs)}; F1.12 slow puffs ${out.f12.puffs}, ticks due ${out.f12.due}, shown ${out.f12.shown}, under a row of his face ${out.f12.under}, brow raised on ${out.f12.raised}; things that hit Donnie ${out.f42.hits}`);
}, 900_000);

describe("the 22 rows of F1 with no recording, one by one", () => {
  it("are 22, and the two face-only acts are rows of them", () => {
    expect(ROWS.length).toBe(22);
    expect(IDS.size).toBe(22);
    for (const r of FACE_ACTS) expect(ROWS.find((x) => x.id === r.id && x.man === r.man)?.cls, r.id).toBe("face");
    expect(ROWS.filter((r) => r.cls === "face").map((r) => r.id)).toEqual(FACE_ACTS.map((r) => r.id));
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
    // "mouth" and "body": the file moves the mouth alone. "face", "open" and the cue: brows, lids or nose move.
    if (r.cls === "mouth" || r.cls === "body") expect([...moved]).toEqual([]);
    else expect(moved.size).toBeGreaterThan(0);
    // Only the rows of the table are ever held as an act's file.
    giveActFile(file);
    expect(actFileOf(r.id) !== null).toBe(r.cls === "face");
  });

  it.each(ROWS)("$id: no sound, no line and no row of a body or a face carries it on the whole night", (r) => {
    expect(night.ticks).toBeGreaterThan(10000);
    expect([...night.heard].filter((h) => h.endsWith(` ${r.id}`))).toEqual([]);
  });

  it.each(ROWS.filter((r) => r.cls === "body"))("$id: the men's own business is done on the night", (r) => {
    if (r.id === "F1.13") expect(night.puffsUnderTell, "puffs begun under the tell").toBeGreaterThan(0);
    else if (r.action) expect(night.begun[`${r.man} ${r.action}`] ?? 0, r.action).toBeGreaterThan(0);
    if (r.tell) expect(night.tellTicks[r.tell] ?? 0, r.tell).toBeGreaterThan(0);
  });

  it("F1.17: every laugh of Vince's plays the cue D2.r04 on his face, a row with its own voice and face file", () => {
    expect(night.laughs.length).toBeGreaterThan(0);
    for (const l of night.laughs) expect(l.rows, `the laugh at ${l.since}`).toEqual(["D2.r04"]);
    const manifest = json("public/audio/manifest.json") as { items: Record<string, unknown> };
    expect(manifest.items["D2.r04"]).toBeDefined();
    expect(fileOf("D2.r04")?.silent ?? false).toBe(false);
  });

  it.each(ROWS.filter((r) => r.cls === "mouth" || r.cls === "open"))("$id: nothing is played for it (no act of the face names it)", (r) => {
    expect(FACE_ACTS.some((a) => a.id === r.id)).toBe(false);
    expect(actFileOf(r.id)).toBeNull();
  });

  it("F1.12 on the night: Sal's slow puffs end on the act; never under a row of his face; his mouth is as with no act", () => {
    const f = night.f12;
    expect(f.puffs).toBeGreaterThan(0);
    expect(f.shown).toBeGreaterThan(0);
    expect(f.shownUnder).toBe(0);
    expect(f.mouth).toEqual([]);
    expect(f.raised).toBeGreaterThan(0);
    expect(f.snap, "a slow puff with no row on his face, 36 ticks into the act").not.toBeNull();
  });

  it("F1.12 by its ticks: none before the first, eased from nothing, on to the last, none after; none with no file; the same asked twice", () => {
    const { men, since, until } = night.f12.snap!;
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
    // Another variant of the puff, and another action, give none.
    const other: FaceWorld = { seed: 2, men: structuredClone(men), talk: { speaking: [] } };
    other.men.Sal.variant = 0;
    expect(face(other, "Sal", since + 30).act).toBeUndefined();
    other.men.Sal.variant = SLOW_PUFF_VARIANT;
    other.men.Sal.action = "sip";
    expect(face(other, "Sal", since + 30).act).toBeUndefined();
    forgetActFiles();
    expect(face(world, "Sal", since + 30).act).toBeUndefined();
    for (const r of FACE_ACTS) giveActFile(fileOf(r.id));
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
    console.log(`[unvoiced] F1.42 on the men's step: hit at ${HIT}, act on ticks ${HIT}..${HIT + ACT_TICKS - 1}, eyes wide from tick ${Object.keys(seen).map(Number).find((t) => seen[t]!.wide)}; on the night (no thing is thrown by the made-up player) hits on Donnie ${night.f42.hits}`);
  });
});
