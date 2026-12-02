// THE EASE OUT OF A CUT ON THE BUILT SAL (src/scenes/sal/built/man.ts and played.ts, `easeAt`; the lead, B249 and
// B259: no part of him and no thing he holds may jump at a cut). Node, three.js, no drawing.
// THE BOUND (the lead's): no point moves further in one step than the same man's largest one-step move of that
// point inside a whole action. It is read here from the body's own file: every performance played alone from its
// first step to its last with a face that moves nothing. THE POINTS: the cigar's tip, each wrist (the bones
// `hand_L` and `hand_R`) and the head's mount (`sal_head_mount`).
// The built files are not in the repo: with none on this machine the tests are SKIPPED, and a skip is not a pass.
// The night's tests need the engine's fields `cut` and `cutOf` on his slice (src/core/CONTRACT.md, section K):
// on a tree without them they are SKIPPED by name, and the test on a slice written by hand still runs.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type ManState, type World } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import type { Face } from "../src/faces/types";
import { CIGAR, CUT_EASE_SECONDS, RIDE_IN_HAND, rideWeight, seatSal, type BuiltSal, type Shown } from "../src/scenes/sal/built/man";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { playMenNight } from "../src/scenes/sal/puppet/night";

const there = builtOnDisk("film");
/** True when the engine's slice carries the fields of a cut and the puppet exports the ease's length. */
const engineCuts = "cut" in emptyWorld(config, 1).men.Sal && "before" in emptyWorld(config, 1).men.Sal && CUT_EASE_SECONDS > 0;
const built = it.skipIf(!there);
const night = it.skipIf(!there || !engineCuts);
const K = config.clock.tickHz / config.clock.puppetStepHz;
const TICKS = 60 * 240;
/** The tests' night (the config's seed) and two more. */
const SEEDS = [config.seed, 2, 3];
const POINTS = ["cigar's tip", "left wrist", "right wrist", "head's mount"] as const;
type V = [number, number, number];
const dist = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (m: number): string => `${(m * 1000).toFixed(2)} mm`;
/**
 * ONE NUMBER HELD AS A CEILING, in millimetres, at what was MEASURED on Dec 2, 2026 (body ad2bc7af with the
 * head's mount at 1.18, head 3948d417, engine 58e3bfe0): the test fails if it grows (the lead, 2:22 PM MT). It
 * is not a bound and no bound is loosened for it.
 *  - change: the cigar's tip in the tick it changes between his mouth and a hand inside a performance, face
 *    live. It was 6.16 mm on engine c0aeb333 and 2.06 mm on engine 58e3bfe0 (body 6be2518d); since the hand
 *    takes the cigar from where it rides (man.ts, RIDE_IN_HAND) what is left is the face's own step.
 * TWO THAT STOOD ARE MENDED AND HAVE NO CEILING ANY MORE, each held at the bound like any other tick:
 *  - the face's look turned his head and shoulders in one tick (the cigar's tip 247.49 mm, seed 2 tick 4784,
 *    engine c0aeb333): the engine writes `lookFromEyes`, `lookFromPoint`, `lookFromShoulders` (58e3bfe0).
 *  - the engine's action ends before the performance drawn for it,
 * with no cut on the slice ("lean back" is 22 steps, sal.action.lean-back.1 is 42). It was 189.03 mm at the
 * head's mount with the live face and 228.41 mm with the face still on engine 47f366c7. The engine now writes
 * `before` at every start and he is eased out of the steps that were left (played.ts, easeAt): such a tick is
 * held at the bound like any other.
 */
const STANDS = { change: 0.78 } as const;
/** True when a move in metres, read to a hundredth of a millimetre, is no more than a ceiling in millimetres. */
const under = (m: number, ceiling: number): boolean => Math.round(m * 1e5) / 100 <= ceiling;

const stillFace = (): Face => {
  const face = structuredClone(faceAt({ man: "Sal", world: emptyWorld(config, 1), tick: 0, config }));
  face.head = { yaw: 0, pitch: 0, roll: 0 };
  face.shoulders = { yaw: 0 };
  face.breath = { ...face.breath, chest: 0 };
  return face;
};
const placeOf = (o: THREE.Object3D): V => {
  const v = o.getWorldPosition(new THREE.Vector3());
  return [v.x, v.y, v.z];
};
const pointsOf = (man: BuiltSal, tip: THREE.Vector3): V[] => [cigarTipNow(man.head, tip), placeOf(man.root.getObjectByName("hand_L")!), placeOf(man.root.getObjectByName("hand_R")!), placeOf(man.body.mount)];

interface Most {
  m: number;
  at: string;
}
/** The bound: the largest one-step move of each point inside a whole performance of the body's file, played alone. */
const boundsOf = (man: BuiltSal, tip: THREE.Vector3): Most[] => {
  const world = emptyWorld(config, 1);
  const still = stillFace();
  const most: Most[] = POINTS.map(() => ({ m: 0, at: "" }));
  for (const [name, clip] of man.clips) {
    let before: V[] | null = null;
    for (let step = 0; step < clip.steps; step++) {
      man.drawAt(world, 0, { play: { name, step }, face: still });
      const now = pointsOf(man, tip);
      if (before) for (let p = 0; p < POINTS.length; p++) if (dist(now[p]!, before[p]!) > most[p]!.m) most[p] = { m: dist(now[p]!, before[p]!), at: `${name} step ${step - 1} to ${step}` };
      before = now;
    }
  }
  return most;
};

interface Frame {
  tick: number;
  points: V[];
  shown: Pick<Shown, "now" | "cigar" | "ease" | "thingOut">;
  action: string;
  since: number;
  cut: boolean;
}
const playNight = async (seed: number, ease: boolean, face?: Face): Promise<Frame[]> => {
  const man = await joinFromDisk("film", { ease });
  seatSal(man, config);
  const tip = cigarTipOf(man.head)!;
  const frames: Frame[] = [];
  playMenNight({
    seed,
    maxTicks: TICKS,
    each: (world) => {
      const shown = man.drawAt(world, world.tick, face ? { face } : {});
      const s = world.men.Sal as ManState & { cut?: boolean };
      frames.push({ tick: world.tick, points: pointsOf(man, tip), shown: { now: shown.now, cigar: shown.cigar, ease: shown.ease, thingOut: shown.thingOut }, action: s.action, since: s.actionSince, cut: s.cut === true });
    },
  });
  return frames;
};
const say = (f: Frame): string => `${f.shown.now.as === "PLAYS" ? `${f.shown.now.name} step ${f.shown.now.step}` : "the home pose"}${f.shown.ease ? `, easing from ${f.shown.ease.from.as === "PLAYS" ? `${f.shown.ease.from.name} step ${f.shown.ease.from.step}` : "the home pose"} at ${f.shown.ease.w.toFixed(3)}` : ""} (action "${f.action}")`;
/** The largest move of each point from one tick to the next, with where it was. */
const largest = (frames: readonly Frame[]): Most[] => {
  const most: Most[] = POINTS.map(() => ({ m: 0, at: "" }));
  for (let i = 1; i < frames.length; i++) {
    for (let p = 0; p < POINTS.length; p++) {
      const d = dist(frames[i]!.points[p]!, frames[i - 1]!.points[p]!);
      if (d > most[p]!.m) most[p] = { m: d, at: `tick ${frames[i]!.tick}: ${say(frames[i - 1]!)} to ${say(frames[i]!)}` };
    }
  }
  return most;
};

describe("the built Sal: the ease out of a cut", () => {
  let man: BuiltSal;
  let tip: THREE.Vector3;
  let bounds: Most[] = [];
  /** Each night three times: with no ease, with it, and with it and a face that moves nothing (the poses alone). */
  const nights = new Map<number, { before: Frame[]; after: Frame[]; still: Frame[] }>();
  /** True where an action began with no cut while the performance drawn the tick before had steps left. */
  const ranOut = (f: readonly Frame[], i: number): boolean => {
    const was = f[i - 1]!.shown.now;
    return f[i]!.since === f[i]!.tick && !f[i]!.cut && was.as === "PLAYS" && was.step < man.clips.get(was.name)!.steps - 1;
  };
  /** True inside an ease (out of a cut, or out of a performance left with steps to go): from the start's own tick to the first tick after its last step. */
  const inEase = (f: readonly Frame[], i: number): boolean => f[i]!.shown.ease !== null || f[i - 1]!.shown.ease !== null;
  /** Every tick at which a point moved further than its bound. */
  const over = (f: readonly Frame[]): { i: number; p: number; d: number }[] => {
    const out: { i: number; p: number; d: number }[] = [];
    for (let i = 1; i < f.length; i++)
      for (let p = 0; p < POINTS.length; p++) {
        const d = dist(f[i]!.points[p]!, f[i - 1]!.points[p]!);
        if (d > bounds[p]!.m) out.push({ i, p, d });
      }
    return out;
  };
  beforeAll(async () => {
    if (!there) return;
    man = await joinFromDisk("film", { cutSeconds: CUT_EASE_SECONDS > 0 ? CUT_EASE_SECONDS : 0.6 });
    seatSal(man, config);
    tip = cigarTipOf(man.head)!;
    bounds = boundsOf(man, tip);
    if (engineCuts) for (const seed of SEEDS) nights.set(seed, { before: await playNight(seed, false), after: await playNight(seed, true), still: await playNight(seed, true, stillFace()) });
  }, 600_000);

  it(engineCuts ? "the engine's slice carries `cut` and `cutOf` and the puppet exports the ease's length: the night's tests below run" : "NO FIELD `cut` on the engine's slice of this tree, or no `CUT_MOVE_MOST_SECONDS` in the puppet: the night's tests below are SKIPPED, and a skip is not a pass", () => {
    expect(typeof engineCuts).toBe("boolean");
  });

  built("MEASURED the bound: each point's largest one-step move inside a whole performance of the body's file", () => {
    console.log(`MEASURED the bound, over ${man.clips.size} performances played alone with a face that moves nothing: ${POINTS.map((p, i) => `${p} ${mm(bounds[i]!.m)} (${bounds[i]!.at})`).join("; ")}`);
    for (const b of bounds) expect(b.m).toBeGreaterThan(0);
  });

  built("a sip cut at step 22 by an action with no performance (a slice written by hand): no point moves further than the bound on any step, the cigar is carried from his hand to his mouth, and it is in his mouth when the ease is over", () => {
    const steps = Math.round((CUT_EASE_SECONDS > 0 ? CUT_EASE_SECONDS : 0.6) * config.clock.puppetStepHz);
    const world = emptyWorld(config, 1) as World;
    const sal = world.men.Sal as ManState & { cut?: boolean; cutOf?: unknown };
    const sip = { action: "sip", variant: 1, actionSince: 1000, actionUntil: 1000 + 72 * K };
    const cutAt = 1000 + 22 * K;
    const still = stillFace();
    const frames: { tick: number; points: V[]; shown: Shown }[] = [];
    for (let tick = cutAt - 3 * K; tick < cutAt + (steps + 3) * K; tick++) {
      if (tick < cutAt) Object.assign(sal, sip, { cut: false, cutOf: null });
      else Object.assign(sal, { action: "take a fold", variant: 0, actionSince: cutAt, actionUntil: cutAt + 60 * K, cut: true, cutOf: { action: "sip", variant: 1, since: 1000, line: null, lineSince: 0 } });
      (world as { tick: number }).tick = tick;
      const shown = man.drawAt(world, tick, { face: still });
      frames.push({ tick, points: pointsOf(man, tip), shown });
    }
    const most: Most[] = POINTS.map(() => ({ m: 0, at: "" }));
    for (let i = 1; i < frames.length; i++)
      for (let p = 0; p < POINTS.length; p++) {
        const d = dist(frames[i]!.points[p]!, frames[i - 1]!.points[p]!);
        if (d > most[p]!.m) most[p] = { m: d, at: `step ${(frames[i]!.tick - cutAt) / K} of the ease` };
      }
    const first = frames.find((f) => f.tick === cutAt)!;
    const last = frames.find((f) => f.tick === cutAt + steps * K)!;
    console.log(`MEASURED a sip (sal.action.sip.2) cut at its step 22 by "take a fold", eased over ${steps} puppet steps, a face that moves nothing: ${POINTS.map((p, i) => `${p} ${mm(most[i]!.m)} at most (${most[i]!.at}), the bound ${mm(bounds[i]!.m)}`).join("; ")}`);
    expect(first.shown.ease?.from).toEqual({ name: "sal.action.sip.2", step: 22, as: "PLAYS" });
    expect(first.shown.ease?.w).toBe(0);
    expect(first.shown.ease?.cigarFrom).toBe("R");
    expect(first.shown.cigar).toBe("head");
    expect(last.shown.ease).toBeNull();
    for (let p = 0; p < POINTS.length; p++) expect(most[p]!.m, POINTS[p]).toBeLessThanOrEqual(bounds[p]!.m);
    // on the cut's own step the cigar is where his hand had it: the old performance's own step, no more
    man.drawAt(world, 0, { play: { name: "sal.action.sip.2", step: 22 }, face: still });
    expect(dist(cigarTipNow(man.head, tip), first.points[0]!)).toBeLessThan(1e-6);
    // and when the ease is over it is where the home pose draws it, in his mouth
    Object.assign(sal, { action: "idle", cut: false, cutOf: null });
    man.drawAt(world, 0, { face: still });
    expect(dist(cigarTipNow(man.head, tip), last.points[0]!)).toBeLessThan(1e-6);
  });

  built("the ease is a function of his slice and the tick alone: a frame drawn alone equals the same frame drawn in a run", async () => {
    const steps = Math.round((CUT_EASE_SECONDS > 0 ? CUT_EASE_SECONDS : 0.6) * config.clock.puppetStepHz);
    const world = emptyWorld(config, 1) as World;
    const cutAt = 1000 + 30 * K;
    Object.assign(world.men.Sal, { action: "take a fold", variant: 0, actionSince: cutAt, actionUntil: cutAt + 60 * K, cut: true, cutOf: { action: "sip", variant: 0, since: 1000, line: null, lineSince: 0 } });
    const still = stillFace();
    const run: V[][] = [];
    for (let step = 0; step <= steps; step++) (man.drawAt(world, cutAt + step * K, { face: still }), run.push(pointsOf(man, tip)));
    const fresh = await joinFromDisk("film", { cutSeconds: CUT_EASE_SECONDS > 0 ? CUT_EASE_SECONDS : 0.6 });
    seatSal(fresh, config);
    const freshTip = cigarTipOf(fresh.head)!;
    for (const step of [steps, 5, 0, 8, 3]) {
      fresh.drawAt(world, cutAt + step * K, { face: still });
      const alone = pointsOf(fresh, freshTip);
      for (let p = 0; p < POINTS.length; p++) expect(dist(alone[p]!, run[step]![p]!), `${POINTS[p]} at step ${step}`).toBeLessThan(1e-9);
    }
  });

  night(`in the tests' night and two more (seeds ${SEEDS.join(", ")}), at every tick, with a face that moves nothing: the cigar's tip, each wrist and the head's mount move no more than the bound, at a cut, over its ease, where an action ran out before the performance it drew, and everywhere else. No ceiling and no fault that stands in this test`, () => {
    const faults: string[] = [];
    let ran = 0;
    for (const seed of SEEDS) {
      const n = nights.get(seed)!;
      const before = largest(n.before);
      const after = largest(n.after);
      const still = largest(n.still);
      const cuts = n.after.filter((f, i) => i > 0 && f.cut && f.since === f.tick).length;
      for (let i = 1; i < n.still.length; i++) if (ranOut(n.before, i)) ran += 1;
      console.log(`MEASURED seed ${seed}, ${n.after.length} ticks, ${cuts} cuts of Sal. The largest move of each point in one tick:\n` + POINTS.map((p, i) => `  ${p}: the bound ${mm(bounds[i]!.m)}\n    with no ease, the face live: ${mm(before[i]!.m)} (${before[i]!.at})\n    with the ease, the face live: ${mm(after[i]!.m)} (${after[i]!.at})\n    with the ease, the face still: ${mm(still[i]!.m)} (${still[i]!.at})`).join("\n"));
      for (const o of over(n.still)) faults.push(`seed ${seed} tick ${n.still[o.i]!.tick}, ${POINTS[o.p]}: ${mm(o.d)} over the bound ${mm(bounds[o.p]!.m)}: ${say(n.still[o.i - 1]!)} to ${say(n.still[o.i]!)}`);
    }
    console.log(`MEASURED over ${SEEDS.length} nights: ${ran} starts with no cut left a performance with steps to go; with the ease and a face that moves nothing ${faults.length} ticks are over the bound`);
    expect(ran).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });

  night(`in the same nights with the live face: no tick is over the bound, inside an ease, where an action ran out before its performance, or where the face's look turns his head and shoulders`, () => {
    const faults: string[] = [];
    let eased = 0;
    for (const seed of SEEDS) {
      const n = nights.get(seed)!;
      for (let i = 1; i < n.after.length; i++) if (inEase(n.after, i)) eased += 1;
      const stillOver = new Set(over(n.still).map((o) => `${o.i} ${o.p}`));
      for (const o of over(n.after)) {
        const line = `seed ${seed} tick ${n.after[o.i]!.tick}, ${POINTS[o.p]}: ${mm(o.d)} over the bound ${mm(bounds[o.p]!.m)}: ${say(n.after[o.i - 1]!)} to ${say(n.after[o.i]!)}`;
        if (inEase(n.after, o.i)) faults.push(`inside an ease, ${line}`);
        else if (ranOut(n.before, o.i)) faults.push(`an action ran out before its performance, ${line}`);
        else if (!stillOver.has(`${o.i} ${o.p}`)) faults.push(`a turn of the look (under the bound with the face still), ${line}`);
        else faults.push(line);
      }
    }
    console.log(`MEASURED over ${SEEDS.length} nights: ${eased} ticks inside an ease, ${faults.filter((f) => f.startsWith("inside")).length} of them over the bound; ${faults.filter((f) => f.startsWith("a turn")).length} ticks over the bound at a turn of the look`);
    expect(faults).toEqual([]);
  });

  night("in the same nights `body.thingOut` is 0 at every tick the cigar is in his mouth; in his hand it is 1, but for the steps of RIDE_IN_HAND after the take and before the return, where it is 1 less the ride's weight of that step; it never steps from 0 to 1 in one tick", () => {
    const faults: string[] = [];
    let mouth = 0;
    let whole = 0;
    let between = 0;
    let step = { d: 0, at: "" };
    for (const seed of SEEDS) {
      const f = nights.get(seed)!.after;
      for (let i = 0; i < f.length; i++) {
        const sh = f[i]!.shown;
        const at = `seed ${seed} tick ${f[i]!.tick}: ${say(f[i]!)}`;
        if (sh.cigar === "head") {
          mouth += 1;
          if (sh.thingOut !== 0) faults.push(`${at}: in his mouth, thingOut ${sh.thingOut}`);
        } else {
          const row = sh.now.as === "PLAYS" ? CIGAR[sh.now.name] : undefined;
          const far = row && sh.now.as === "PLAYS" ? Math.min(sh.now.step - row.out, row.back - 1 - sh.now.step) : -1;
          const want = row && sh.now.as === "PLAYS" ? 1 - rideWeight(sh.now.step, row) : 1;
          if (Math.abs(sh.thingOut - want) > 1e-12) faults.push(`${at}: in his hand, thingOut ${sh.thingOut}, 1 less the weight is ${want}`);
          if (far >= RIDE_IN_HAND.easeSteps) {
            whole += 1;
            if (sh.thingOut !== 1) faults.push(`${at}: in his hand ${far} steps from the take and the return, thingOut ${sh.thingOut}`);
          } else between += 1;
        }
        if (i > 0 && !f[i]!.shown.ease && !f[i - 1]!.shown.ease) {
          const d = Math.abs(sh.thingOut - f[i - 1]!.shown.thingOut);
          if (d > step.d) step = { d, at };
        }
      }
    }
    console.log(`MEASURED over ${SEEDS.length} nights: thingOut is 0 at ${mouth} ticks with the cigar in his mouth, 1 at ${whole} ticks in his hand, between at ${between} ticks within ${RIDE_IN_HAND.easeSteps} steps of a take or a return; its largest change in one tick outside an ease out of a cut is ${step.d.toFixed(3)} (${step.at})`);
    expect(mouth).toBeGreaterThan(0);
    expect(whole).toBeGreaterThan(0);
    expect(step.d).toBeLessThan(0.5);
    expect(faults).toEqual([]);
  });

  night(`in the same nights no held thing leaves a hand or a mouth without a move that carries it: at a cut the cigar is carried over the ease; anywhere else its tip moves under 2 mm in the tick it changes hands with a face that moves nothing. Held at its measured ${STANDS.change} mm as a ceiling: the same move with the live face (the place in his hand is the performance's own, the place in his mouth rides the lips)`, () => {
    const faults: string[] = [];
    let changes = 0;
    let carried = 0;
    let live = { d: 0, at: "" };
    for (const seed of SEEDS) {
      const f = nights.get(seed)!.after;
      const g = nights.get(seed)!.still;
      for (let i = 1; i < f.length; i++) {
        expect(g[i]!.shown.cigar).toBe(f[i]!.shown.cigar);
        if (f[i]!.shown.cigar === f[i - 1]!.shown.cigar) continue;
        changes += 1;
        const d = dist(f[i]!.points[0]!, f[i - 1]!.points[0]!);
        const dStill = dist(g[i]!.points[0]!, g[i - 1]!.points[0]!);
        const ease = f[i]!.shown.ease;
        const at = `seed ${seed} tick ${f[i]!.tick}: ${say(f[i - 1]!)} to ${say(f[i]!)}`;
        if (ease && ease.step === 0 && ease.cigarFrom === f[i - 1]!.shown.cigar) {
          carried += 1;
          if (d > bounds[0]!.m) faults.push(`${at}: carried, but its tip moves ${mm(d)}`);
          continue;
        }
        if (dStill >= 0.002) faults.push(`${at}: the cigar goes to ${f[i]!.shown.cigar} with no ease and its tip moves ${mm(dStill)} with the face still`);
        if (!under(d, STANDS.change)) faults.push(`${at}: the cigar goes to ${f[i]!.shown.cigar} with no ease and its tip moves ${mm(d)} with the live face, over the ceiling ${STANDS.change} mm`);
        if (d > live.d) live = { d, at };
      }
    }
    console.log(`MEASURED over ${SEEDS.length} nights: the cigar changed between his mouth and a hand ${changes} times; ${carried} of them at a cut, carried over the ease. At the other ${changes - carried} its tip moved at most ${mm(live.d)} in the tick of the change with the live face (${live.at}): the place in his hand is the performance's own, the place in his mouth rides the lips`);
    expect(carried).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });

  night("the case by name: in the tests' night a sip Sal picked himself is cut by \"take a fold\" with the cigar in his right hand, and its tip no longer crosses to his mouth in one tick", () => {
    const n = nights.get(config.seed)!;
    const i = n.after.findIndex((f, j) => j > 0 && f.action === "take a fold" && f.cut && n.after[j - 1]!.action === "sip" && n.after[j - 1]!.shown.cigar !== "head");
    expect(i, "a tick where \"take a fold\" cuts a sip whose cigar is in his hand").toBeGreaterThan(0);
    const tick = n.after[i]!.tick;
    const before = dist(n.before[i]!.points[0]!, n.before[i - 1]!.points[0]!);
    let most = 0;
    let mostAt = 0;
    const steps = n.after[i]!.shown.ease!.steps;
    for (let j = i; j <= i + steps * K; j++) {
      const d = dist(n.after[j]!.points[0]!, n.after[j - 1]!.points[0]!);
      if (d > most) [most, mostAt] = [d, n.after[j]!.tick];
    }
    console.log(`MEASURED the case by name, seed ${config.seed}, tick ${tick}: ${say(n.after[i - 1]!)} to ${say(n.after[i]!)}. The cigar's tip in that one tick: ${mm(before)} with no ease, ${mm(dist(n.after[i]!.points[0]!, n.after[i - 1]!.points[0]!))} with it; the most in one tick over the ease's ${steps} steps ${mm(most)} (tick ${mostAt}); the bound ${mm(bounds[0]!.m)}`);
    expect(n.after[i]!.shown.ease?.cigarFrom).toBe("R");
    expect(before).toBeGreaterThan(bounds[0]!.m);
    expect(most).toBeLessThanOrEqual(bounds[0]!.m);
  });
});
