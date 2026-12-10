// THE PACE'S KEEP: A KEPT ANSWER IS A FRESH GOING-OVER, TO THE BIT (the lead's B5891, Dec 10, 2026; scratch, named to
// no one, laid nowhere). The rows are written and pushed before the build and run on the commit below it (the sure
// stop 23878801), where no keep stands.
//
// THE KEEP (the build): the read-back loop of the pace (`lookPaced`, src/scenes/men/sip.ts; the loop in the two men's
// man.ts and in src/scenes/men/headsum.ts) asks, on each drawing, what the band's turn of the shoulders was on up to
// 32 earlier steps of the action. The keep holds those answers by step from one drawing to the next and drops them
// whole where anything they were read under differs. `PACE_KEEP` (src/scenes/men/sip.ts) is its switch and its
// counts; these rows find it by name and read `undefined` on a commit that has none.
//
// "FRESH" in these rows: the drawing is made with `PACE_KEEP.on = false`: it reads nothing of the keep and writes
// nothing into it, which is the keep emptied first for that one drawing, and it leaves the night's keep standing as
// it is for the next drawing, so the keep is read as a night fills it and not as a refill of one step. On a commit
// with no keep both drawings are the same going-over and the equal rows read 0 by their make: they can be seen red
// only on a keep that answers wrongly. The first row below is the one that is red where no keep stands.
//
// THE ROWS (bars said before the build, none tuned after):
//  0. A keep stands and answers asks on the night of seed 3. RED on the commit below.
//  1. THE DRAW, six nights (night.first seeds 2, 1987, 1, 3, 4, 5, rough, every 4th tick, both men): each drawing
//     with the keep as it stands and again fresh: the shoulders' yaw and the head's yaw of the face drawn, and every
//     number handed to `lookPaced` (`from`, each turn, each pace, the step's pace: read by `PACE_KEEP.tap`), equal
//     to the bit. BAR: 0 differing of all.
//  2. THE HEAD'S SUM, the same six nights and ticks: every number of what `headDrawnAt` gives, kept against fresh,
//     equal to the bit. BAR: 0 differing of all.
//  3. BY HAND (a sip cut by "call", then "raise", as tests/men.secondturn makes its slices): the drawings in order,
//     out of order, with steps left out, and with each of five things of the slice changed in place between two
//     drawings: kept against fresh, equal to the bit. BAR: 0 differing of all.
//  4. THE DRAW MADE WITH THE KEEP EMPTY IN THE MIDDLE OF A PACE, by the same count as the four rows of
//     tests/men.walk (night.first seed 3 to tick 53,360, every 4th tick, WALKED.starts in one draw): NO DRAW WALKS
//     MORE THAN 10 STARTS FOR EACH START IN HIS LIST. Printed as it reads.
//  5. The keep's greatest size over a night, printed; no bar.
// Each night's rows have a limit of their own, 900 s (new rows; no limit of another file is touched).
import type * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { DONNIE } from "../src/scenes/donnie/character";
import { headDrawnAt as sumDonnie } from "../src/scenes/donnie/built/headdrawn";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import * as donnie from "../src/scenes/donnie/built/played";
import { WALKED } from "../src/scenes/men/drawn";
import * as sipModule from "../src/scenes/men/sip";
import { wayHomeOf, type SipRow } from "../src/scenes/men/sip";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { BEFORES_STEPS, beforesAfterStart } from "../src/scenes/sal/puppet/system";
import { VINCE } from "../src/scenes/vince/character";
import { headDrawnAt as sumVince } from "../src/scenes/vince/built/headdrawn";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import * as vince from "../src/scenes/vince/built/played";
import { readTheList } from "../src/sound/testing/listread";
import { seatMen } from "./men.reach.helpers";


type Played = typeof vince;
const MEN = [
  { who: "Vince", low: "vince", played: vince as Played, join: (b: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }, head: unknown, lines: unknown) => { const m = joinVince({ config, body: b.scene, animations: b.animations, tier: "rough", head, lines } as never); seatVince(m, config); return m as unknown; } },
  { who: "Donnie", low: "donnie", played: donnie as unknown as Played, join: (b: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }, head: unknown, lines: unknown) => { const m = joinDonnie({ config, body: b.scene, animations: b.animations, head, lines } as never); seatDonnie(m, config); return m as unknown; } },
] as const;
type Man = (typeof MEN)[number];
const K = Math.max(1, Math.round(config.clock.tickHz / config.clock.puppetStepHz));
const NIGHT_T0 = 4000;
const FIRST_CUTTER = "call";
const SECOND = "raise";
interface Start { action: string; variant: number; since: number; line: null; lineSince: number }
const startOf = (action: string, variant: number, since: number): Start => ({ action, variant, since, line: null, lineSince: 0 });
const keepOf = (P: unknown): number => (P === vince ? VINCE.beforesKeepSteps : DONNIE.beforesKeepSteps) ?? BEFORES_STEPS;
const beforesAt = (T: number, chain: readonly Start[], keep: number): Start[] => beforesAfterStart(chain, T, K, keep);
const short = (name: string): string => name.split(".").slice(-2).join(".");
const sipsOf = (P: Played): { variant: number; name: string }[] => {
  const sips: { variant: number; name: string }[] = [];
  for (let v = 0; v < 8; v++) {
    const name = P.playedFor("sip", v, P.CLIP_NAMES).name;
    if (name && !sips.some((s) => s.name === name)) sips.push({ variant: v, name });
  }
  return sips;
};
interface Shown { now: { name: string; step: number; as: string }; face: { shoulders: { yaw: number } } }
interface Built { drawAt(world: World, tick: number, options?: { paced?: false }): Shown; clips: Map<string, { steps: number }> }
const stages = new Map<string, Promise<{ man: Built; world: World }>>();
const stageOf = (who: Man): Promise<{ man: Built; world: World }> => {
  let made = stages.get(who.low);
  if (!made) {
    made = (async () => {
      await readTheList();
      const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
      night.engine.step(K);
      const held = new Map<string, unknown>();
      const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
      const b = await parseGlb(repoPath("public", "assets", "men", `${who.low}-body.rough.glb`));
      const h = await parseGlb(repoPath("public", "assets", "men", `${who.low}-head.rough.glb`));
      return { man: who.join(b as never, headOf(who.who, "rough", h.scene), lines) as Built, world: night.engine.world as World };
    })();
    stages.set(who.low, made);
  }
  return made;
};

// ---------------------------------------------------------------------------------------------------------------
interface Back { from: number; turns: readonly number[]; paces: readonly number[]; pace: number }
interface Keep { on: boolean; kept: number; fresh: number; drops: number; mostSteps: number; mostKeyChars: number; tap: Back[] | null; empty(): void }
const KEEP: Keep | null = (sipModule as unknown as { PACE_KEEP?: Keep }).PACE_KEEP ?? null;
interface Faced { face: { shoulders: { yaw: number }; head: { yaw: number } } }
const NAMES = ["Vince", "Donnie"] as const;
type Name = (typeof NAMES)[number];
const WALKS_A_START_MOST = 10;
const SEEDS = [2, 1987, 1, 3, 4, 5] as const;
const EVERY = 4;
const WALK_SEED = 3;
const WALK_LAST_TICK = 53360;
const LIMIT = 900_000;

/** How many numbers of `a` and `b` differ to the bit (every leaf walked; a leaf missing on one side counts); `n.all` counts the leaves. */
const differ = (a: unknown, b: unknown, n: { all: number }): number => {
  if (typeof a === "number" || typeof b === "number") { n.all++; return Object.is(a, b) ? 0 : 1; }
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") { n.all++; return a === b ? 0 : 1; }
  let d = 0;
  const keys = new Set([...Object.keys(a as object), ...Object.keys(b as object)]);
  for (const key of keys) d += differ((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key], n);
  return d;
};
const withKeep = <T>(on: boolean, f: () => T): { out: T; tap: Back[]; walks: number } => {
  const tap: Back[] = [];
  if (KEEP) { KEEP.on = on; KEEP.tap = tap; }
  WALKED.starts = 0;
  try {
    const out = f();
    return { out, tap, walks: WALKED.starts };
  } finally {
    if (KEEP) { KEEP.on = true; KEEP.tap = null; }
  }
};

interface Worst { over: number; overAt: string; most: number; mostAt: string }
const worst = (): Worst => ({ over: 0, overAt: "", most: 0, mostAt: "" });
const note = (w: Worst, walks: number, length: number, tick: number): void => {
  if (walks > w.most) { w.most = walks; w.mostAt = `${walks} walks with ${length} in the list, tick ${tick}`; }
  const share = walks / (WALKS_A_START_MOST * Math.max(1, length));
  if (share > w.over) { w.over = share; w.overAt = `${walks} walks with ${length} in the list (the bar there ${WALKS_A_START_MOST * Math.max(1, length)}), tick ${tick}`; }
};
interface Side { draws: number; numbers: number; differing: number; first: string; taps: number; sumNumbers: number; sumDiffering: number; sumFirst: string; empty: Worst; standing: Worst; emptySum: Worst }
interface Night { ticks: number; men: Record<Name, Side>; kept: number; fresh: number; drops: number; mostSteps: number; mostKeyChars: number }
let seatedMade: ReturnType<typeof seatMen> | null = null;
const nights = new Map<number, Promise<Night>>();
let last: Promise<unknown> = Promise.resolve();
const nightOf = (seed: number): Promise<Night> => {
  let made = nights.get(seed);
  if (!made) {
    const before = last;
    made = (async () => {
      await before.catch(() => undefined);
      await readTheList();
      const seated = await (seatedMade ??= seatMen("rough"));
      seated.enter();
      if (KEEP) { KEEP.empty(); KEEP.kept = 0; KEEP.fresh = 0; KEEP.drops = 0; KEEP.mostSteps = 0; KEEP.mostKeyChars = 0; }
      const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true });
      const side = (): Side => ({ draws: 0, numbers: 0, differing: 0, first: "", taps: 0, sumNumbers: 0, sumDiffering: 0, sumFirst: "", empty: worst(), standing: worst(), emptySum: worst() });
      const out: Night = { ticks: 0, men: { Vince: side(), Donnie: side() }, kept: 0, fresh: 0, drops: 0, mostSteps: 0, mostKeyChars: 0 };
      while (!(night.engine.world as World).game.over) {
        night.engine.step(1);
        const w = night.engine.world as World;
        out.ticks = w.tick;
        if (w.tick % EVERY !== 0) continue;
        for (const who of NAMES) {
          const o = out.men[who];
          const length = (w.men as unknown as Record<string, { befores?: unknown[] }>)[who]!.befores?.length ?? 0;
          const man = seated.men[who] as unknown as { drawAt(world: World, tick: number): Faced };
          const a = withKeep(true, () => man.drawAt(w, w.tick));
          const b = withKeep(false, () => man.drawAt(w, w.tick));
          const n = { all: 0 };
          const d = differ({ s: a.out.face.shoulders.yaw, h: a.out.face.head.yaw, tap: a.tap }, { s: b.out.face.shoulders.yaw, h: b.out.face.head.yaw, tap: b.tap }, n);
          o.draws++; o.numbers += n.all; o.differing += d; o.taps += a.tap.length;
          if (d > 0 && !o.first) o.first = `tick ${w.tick}, ${length} in the list: ${d} numbers differ; the shoulders' yaw kept ${a.out.face.shoulders.yaw} fresh ${b.out.face.shoulders.yaw} (${((a.out.face.shoulders.yaw - b.out.face.shoulders.yaw) * 180 / Math.PI).toFixed(6)} degrees); the walk's numbers kept ${JSON.stringify(a.tap).slice(0, 400)} fresh ${JSON.stringify(b.tap).slice(0, 400)}; his look: at ${JSON.stringify((w.men[who] as ManState).lookAt)} since ${(w.men[who] as ManState).lookSince}, the action ${(w.men[who] as ManState).action} since ${(w.men[who] as ManState).actionSince}`;
          if (seed === WALK_SEED && w.tick <= WALK_LAST_TICK) { note(o.standing, a.walks, length, w.tick); note(o.empty, b.walks, length, w.tick); }
          const sum = who === "Donnie" ? sumDonnie : sumVince;
          const sa = withKeep(true, () => sum(w, w.tick, config));
          const sb = withKeep(false, () => sum(w, w.tick, config));
          const m = { all: 0 };
          const sd = differ({ sum: sa.out, tap: sa.tap }, { sum: sb.out, tap: sb.tap }, m);
          o.sumNumbers += m.all; o.sumDiffering += sd;
          if (sd > 0 && !o.sumFirst) o.sumFirst = `tick ${w.tick}, ${length} in the list: ${sd} numbers differ; kept ${JSON.stringify(sa.out).slice(0, 300)} fresh ${JSON.stringify(sb.out).slice(0, 300)}`;
          if (seed === WALK_SEED && w.tick <= WALK_LAST_TICK) note(o.emptySum, sb.walks, length, w.tick);
        }
      }
      seated.leave();
      if (KEEP) { out.kept = KEEP.kept; out.fresh = KEEP.fresh; out.drops = KEEP.drops; out.mostSteps = KEEP.mostSteps; out.mostKeyChars = KEEP.mostKeyChars; }
      for (const who of NAMES) {
        const o = out.men[who];
        console.log(`PACEKEEP night.first seed ${seed}, ${who}, to tick ${out.ticks}: ${o.draws} drawings each made twice; THE DRAW ${o.differing} numbers differing of ${o.numbers} (${o.taps} walks handed to the pace)${o.first ? `; the first: ${o.first}` : ""}; THE HEAD'S SUM ${o.sumDiffering} differing of ${o.sumNumbers}${o.sumFirst ? `; the first: ${o.sumFirst}` : ""}`);
        if (seed === WALK_SEED) console.log(`PACEKEEP WALKS night.first seed ${seed} to tick ${WALK_LAST_TICK}, ${who}: with the keep EMPTY the most in one draw: ${o.empty.mostAt}; the furthest over: ${o.empty.overAt} (${o.empty.over.toFixed(2)} of the bar); the sum of his head with the keep empty: ${o.emptySum.mostAt}, the furthest over ${o.emptySum.overAt}; with the keep STANDING (a number, no bar; the first draw of a tick, one new step) the most: ${o.standing.mostAt}, the furthest over ${o.standing.overAt} (${o.standing.over.toFixed(2)} of the bar)`);
      }
      console.log(`PACEKEEP SIZE night.first seed ${seed}: ${KEEP ? `asks answered from the keep ${out.kept}, asked fresh ${out.fresh}, the keep dropped ${out.drops} times; the most steps held by one keeper ${out.mostSteps}, the longest key ${out.mostKeyChars} characters: at the most ${out.mostSteps * 16 + out.mostKeyChars * 2} bytes a keeper by sum (16 a step, 2 a character)` : "no keep stands on this commit"}`);
      return out;
    })();
    last = made;
    nights.set(seed, made);
  }
  return made;
};

describe("the pace's keep: a kept answer is a fresh going-over, to the bit (rough; the lead's B5891)", () => {
  it(`0. a keep stands and answers asks (night.first seed ${WALK_SEED})`, async () => {
    const r = await nightOf(WALK_SEED);
    expect(KEEP, "no PACE_KEEP in src/scenes/men/sip.ts").not.toBeNull();
    expect(r.kept).toBeGreaterThan(0);
  }, LIMIT);
  for (const seed of SEEDS) {
    it(`1. the draw, night.first seed ${seed}: the keep as it stands against fresh, 0 numbers differing`, async () => {
      const r = await nightOf(seed);
      for (const who of NAMES) {
        expect(r.men[who].draws).toBeGreaterThan(1000);
        expect(r.men[who].differing, `${who}: ${r.men[who].first}`).toBe(0);
      }
    }, LIMIT);
    it(`2. the head's sum, night.first seed ${seed}: the keep as it stands against fresh, 0 numbers differing`, async () => {
      const r = await nightOf(seed);
      for (const who of NAMES) expect(r.men[who].sumDiffering, `${who}: ${r.men[who].sumFirst}`).toBe(0);
    }, LIMIT);
  }
  for (const who of NAMES) {
    it(`4. ${who}: the draw made with the keep empty in the middle of a pace walks no more than ${WALKS_A_START_MOST} starts for each start in his list (night.first seed ${WALK_SEED} to tick ${WALK_LAST_TICK}, as tests/men.walk counts)`, async () => {
      const r = (await nightOf(WALK_SEED)).men[who];
      expect(r.empty.over, `the furthest over: ${r.empty.overAt}; the most in one draw: ${r.empty.mostAt}`).toBeLessThanOrEqual(1);
    }, LIMIT);
  }
  it("5. the keep's greatest size over a night is printed (no bar)", async () => {
    for (const seed of SEEDS) {
      const r = await nightOf(seed);
      expect(r.ticks).toBeGreaterThan(1000);
    }
  }, LIMIT);
});

// ---------------------------------------------------------------------------------------------------------------
// 3. BY HAND.
const ORDERS: Record<string, readonly number[]> = {
  "in order": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  "out of order": [9, 2, 7, 0, 11, 4, 4, 1, 10, 3, 8, 5],
  "steps left out": [0, 1, 2, 5, 6, 9, 11],
};
const CHANGES: Record<string, (s: ManState, T2: number) => void> = {
  "the action's variant": (s) => { s.variant = s.variant === 0 ? 1 : 0; },
  "the action's first tick": (s) => { s.actionSince -= K; },
  "a start of his list": (s) => { if (s.befores.length > 0) s.befores = [{ ...s.befores[0]!, since: s.befores[0]!.since - K }, ...s.befores.slice(1)]; },
  "the look's change": (s, T2) => { s.lookSince = T2 + 3 * K; },
  "where he looks": (s) => { s.lookAt = s.lookAt === "player" ? "Sal" : "player"; },
};
interface Hand { starts: number; drawings: number; numbers: number; differing: number; first: string }
const byHand = async (who: Man): Promise<Hand> => {
  const { man, world } = await stageOf(who);
  const P = who.played;
  const s = world.men[who.who] as ManState;
  const write = (o: object): void => { Object.assign(s, { lineId: null, lastLineId: null, lineAtStart: null, lineSinceAtStart: 0, carried: [], busyUntil: null }, o); };
  const stepsOf = (name: string): number => man.clips.get(name)?.steps ?? 0;
  const a1 = { action: FIRST_CUTTER, variant: 0, name: P.playedFor(FIRST_CUTTER, 0, P.CLIP_NAMES).name! };
  const a2 = { action: SECOND, variant: 0, name: P.playedFor(SECOND, 0, P.CLIP_NAMES).name! };
  const rest = startOf("idle", 0, NIGHT_T0 - 400);
  const out: Hand = { starts: 0, drawings: 0, numbers: 0, differing: 0, first: "" };
  const both = (T: number, where: string): void => {
    const draw = (): Faced => (man as unknown as { drawAt(w: World, t: number): Faced }).drawAt(world, T);
    const a = withKeep(true, draw);
    const b = withKeep(false, draw);
    const n = { all: 0 };
    const d = differ({ s: a.out.face.shoulders.yaw, h: a.out.face.head.yaw, tap: a.tap }, { s: b.out.face.shoulders.yaw, h: b.out.face.head.yaw, tap: b.tap }, n);
    out.drawings++; out.numbers += n.all; out.differing += d;
    if (d > 0 && !out.first) out.first = `${where}: ${d} numbers differ; the shoulders' yaw kept ${a.out.face.shoulders.yaw} fresh ${b.out.face.shoulders.yaw}`;
  };
  const sip = sipsOf(P)[0]!;
  const row = (P.SIPS as Record<string, SipRow>)[sip.name]!;
  const sipStart = startOf("sip", sip.variant, NIGHT_T0);
  for (let c = 0; c < row.steps - 1; c += 3) {
    const way = wayHomeOf(row, c);
    if (!way) continue;
    const since = NIGHT_T0 + (c + 1) * K;
    const c1 = startOf(a1.action, a1.variant, since);
    const until1 = since + stepsOf(a1.name) * K;
    const idle1 = startOf("idle", 0, until1);
    for (const e2 of [1, 6, way.length + 3]) {
      const T2 = since + e2 * K;
      const cutNow = T2 < until1 ? c1 : idle1;
      const second = (): object => ({ action: a2.action, variant: a2.variant, actionSince: T2, actionUntil: T2 + stepsOf(a2.name) * K, before: cutNow, befores: beforesAt(T2, T2 < until1 ? [c1, sipStart, rest] : [idle1, c1, sipStart, rest], keepOf(P)), cut: true, cutOf: cutNow, lookSince: 0 });
      out.starts++;
      for (const [name, order] of Object.entries(ORDERS)) {
        write(second());
        KEEP?.empty();
        for (const j of order) both(T2 + j * K, `${short(sip.name)} cut after step ${c}, ${short(a2.name)} ${e2} drawn steps later, ${name}, its drawn step ${j + 1}`);
      }
      for (const [name, change] of Object.entries(CHANGES)) {
        write(second());
        const lookAt = s.lookAt;
        KEEP?.empty();
        for (const j of [0, 1, 2, 3, 4, 5]) both(T2 + j * K, `${short(sip.name)} cut after step ${c}, ${short(a2.name)} ${e2} drawn steps later, before ${name} is changed, its drawn step ${j + 1}`);
        change(s, T2);
        for (const j of [6, 7, 8]) both(T2 + j * K, `${short(sip.name)} cut after step ${c}, ${short(a2.name)} ${e2} drawn steps later, after ${name} was changed in place, tick ${T2 + j * K}`);
        s.lookAt = lookAt;
      }
    }
  }
  return out;
};
describe("the pace's keep, by hand: in order, out of order, steps left out, the slice changed in place (rough; the lead's B5891)", () => {
  for (const who of MEN) {
    it(`3. ${who.who}: a sip cut by "${FIRST_CUTTER}" then "${SECOND}": the keep as it stands against fresh, 0 numbers differing`, async () => {
      const r = await byHand(who);
      console.log(`PACEKEEP BY HAND ${who.who}: ${r.starts} second starts, ${r.drawings} drawings each made twice, ${r.differing} numbers differing of ${r.numbers}${r.first ? `; the first: ${r.first}` : ""}; ${KEEP ? `asks answered from the keep so far ${KEEP.kept}, fresh ${KEEP.fresh}` : "no keep stands on this commit"}`);
      expect(r.drawings).toBeGreaterThan(100);
      expect(r.differing, r.first).toBe(0);
    }, LIMIT);
  }
});
