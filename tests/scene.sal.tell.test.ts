// THE TELL'S ROW ON THE BUILT SAL (src/scenes/sal/built/played.ts, `tellAt` and `easeAt`; the lead, Dec 2, 2026,
// 3:25 PM MT; the engine's `tellSince`, src/core/CONTRACT.md, section M). Node, three.js, no drawing.
// The row `sal.action.his-tell.1` is drawn while `tells` holds the word `sal_puffs_faster` AND his action is
// `idle`, at the step floor((tick - tellSince.sal_puffs_faster) / 4), whole and once, eased in and out of like any
// row. THE CHECK is the one of tests/scene.sal.cut.test.ts: no point of four (the cigar's tip, each wrist, the
// head's mount) moves further in one tick than its largest one-step move inside a whole performance of the file.
// The built files are not in the repo: with none on this machine the tests with files are SKIPPED, and a skip is
// not a pass. Nothing here says how the row looks: no picture is read.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type ManState } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import type { Face } from "../src/faces/types";
import { CUT_EASE_SECONDS, seatSal, type BuiltSal, type Shown } from "../src/scenes/sal/built/man";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import { easeAt, HOME_PERFORMANCE, performanceAt, tellAt, TELL_PERFORMANCE, TELL_WORD } from "../src/scenes/sal/built/played";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { playMenNight } from "../src/scenes/sal/puppet/night";

const there = builtOnDisk("film");
/** True when the engine's slice carries `tellSince`. */
const engineTells = "tellSince" in emptyWorld(config, 1).men.Sal;
const built = it.skipIf(!there);
const night = it.skipIf(!there || !engineTells);
const K = config.clock.tickHz / config.clock.puppetStepHz;
const TICKS = 60 * 240;
const SEEDS = [config.seed, 2, 3];
const POINTS = ["cigar's tip", "left wrist", "right wrist", "head's mount"] as const;
type V = [number, number, number];
const dist = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (m: number): string => `${(m * 1000).toFixed(2)} mm`;
const STEPS = 37;
const names = new Set([TELL_PERFORMANCE, "sal.action.shuffle.1"]);
const stepsOf = (name: string): number | undefined => (name === TELL_PERFORMANCE ? STEPS : name === "sal.action.shuffle.1" ? 40 : undefined);
const hold = { name: HOME_PERFORMANCE, step: 0, as: "HOLD" };
type Slice = ManState & { tellSince?: Record<string, number> };
const slice = (over: Partial<Slice>): Slice => ({ ...(emptyWorld(config, 1).men.Sal as Slice), action: "idle", variant: 0, actionSince: 400, actionUntil: 0, ...over });

describe("the tell's row: when it is drawn (no file read)", () => {
  it("with the word in `tells`, a tick for it and the action idle, the row is drawn at the step floor((tick - tellSince) / 4), whole and once", () => {
    const s = slice({ tells: [TELL_WORD], tellSince: { [TELL_WORD]: 480 } });
    expect(performanceAt(s, 479, K, names, {}, stepsOf), "the tick before the word").toEqual(hold);
    for (let tick = 480; tick < 480 + STEPS * K; tick++) expect(performanceAt(s, tick, K, names, {}, stepsOf)).toEqual({ name: TELL_PERFORMANCE, step: Math.floor((tick - 480) / K), as: "PLAYS" });
    expect(performanceAt(s, 480 + STEPS * K, K, names, {}, stepsOf), "after its last step").toEqual(hold);
    expect(performanceAt(s, 480 + 400 * K, K, names, {}, stepsOf), "it is not played a second time").toEqual(hold);
  });
  it("it is NEVER drawn with the word absent, with no tick for the word, in an action that is not idle, with no such row in the file, or with the row's steps not known", () => {
    const on = { tells: [TELL_WORD], tellSince: { [TELL_WORD]: 480 } };
    const cases: [string, Slice, ReadonlySet<string>, typeof stepsOf | undefined][] = [
      ["the word absent, a tick left behind", slice({ tells: [], tellSince: { [TELL_WORD]: 480 } }), names, stepsOf],
      ["another word only", slice({ tells: ["another_word"], tellSince: { another_word: 480 } }), names, stepsOf],
      ["the word with no tick", slice({ tells: [TELL_WORD], tellSince: {} }), names, stepsOf],
      ["the word with no `tellSince` at all", slice({ tells: [TELL_WORD], tellSince: undefined }), names, stepsOf],
      ["a tick that is not a number", slice({ tells: [TELL_WORD], tellSince: { [TELL_WORD]: Number.NaN } }), names, stepsOf],
      ["an action that is not idle", slice({ ...on, action: "shuffle", variant: 0, actionUntil: 400 + 40 * K }), names, stepsOf],
      ["no such row in the file", slice(on), new Set(["sal.action.shuffle.1"]), stepsOf],
      ["the row's steps not known", slice(on), names, undefined],
    ];
    for (const [what, s, n, of] of cases)
      for (let tick = 400; tick < 480 + (STEPS + 4) * K; tick++) {
        expect(performanceAt(s, tick, K, n, {}, of).name, `${what}, tick ${tick}`).not.toBe(TELL_PERFORMANCE);
        expect(tellAt(s, tick, K, n, of), `${what}, tick ${tick}`).toBeNull();
        expect(easeAt(s, tick, K, n, {}, 9, of)?.from.name ?? null, `${what}, tick ${tick}: no ease out of the row`).not.toBe(TELL_PERFORMANCE);
      }
  });
  it("an idle that begins with the word already on comes into the row at the step it has reached, and not before the idle's first tick", () => {
    const s = slice({ tells: [TELL_WORD], tellSince: { [TELL_WORD]: 360 }, actionSince: 400 });
    expect(tellAt(s, 399, K, names, stepsOf)).toBeNull();
    expect(tellAt(s, 400, K, names, stepsOf)).toEqual({ name: TELL_PERFORMANCE, step: 10, as: "PLAYS" });
    // eased from the home pose from the idle's first tick (the action before had run out: no `before` on this slice)
    const e = easeAt(s, 400, K, names, {}, 9, stepsOf);
    expect(e && { from: e.from, step: e.step, steps: e.steps, w: e.w }).toEqual({ from: hold, step: 0, steps: 9, w: 0 });
    expect(easeAt(s, 400 + 9 * K, K, names, {}, 9, stepsOf), "the ease is over after its steps").toBeNull();
  });
  it("eased in: the word put on inside the idle is eased from the home pose over the ease's steps, w from 0 and never back", () => {
    const s = slice({ tells: [TELL_WORD], tellSince: { [TELL_WORD]: 480 } });
    expect(easeAt(s, 479, K, names, {}, 9, stepsOf)).toBeNull();
    let before = -1;
    for (let step = 0; step < 9; step++) {
      const e = easeAt(s, 480 + step * K, K, names, {}, 9, stepsOf)!;
      expect(e.from).toEqual(hold);
      expect(e.step).toBe(step);
      expect(e.w).toBeGreaterThan(before);
      expect(e.w).toBeLessThan(1);
      before = e.w;
    }
    expect(easeAt(s, 480, K, names, {}, 9, stepsOf)!.w).toBe(0);
    expect(easeAt(s, 480 + 9 * K, K, names, {}, 9, stepsOf)).toBeNull();
  });
});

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
/** The bound, as tests/scene.sal.cut.test.ts reads it: every performance played alone with a face that moves nothing. */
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
  now: Shown["now"];
  ease: Shown["ease"];
  action: string;
  since: number;
  word: boolean;
  wordSince: number | null;
}
const playNight = async (seed: number, face?: Face): Promise<Frame[]> => {
  const man = await joinFromDisk("film", { ease: true });
  seatSal(man, config);
  const tip = cigarTipOf(man.head)!;
  const frames: Frame[] = [];
  playMenNight({
    seed,
    maxTicks: TICKS,
    each: (world) => {
      const shown = man.drawAt(world, world.tick, face ? { face } : {});
      const s = world.men.Sal as Slice;
      frames.push({ tick: world.tick, points: pointsOf(man, tip), now: shown.now, ease: shown.ease, action: s.action, since: s.actionSince, word: s.tells.includes(TELL_WORD), wordSince: s.tellSince?.[TELL_WORD] ?? null });
    },
  });
  return frames;
};
/** True when the tell's row is on the man at this tick: drawn, or eased out of. */
const rowOn = (f: Frame): boolean => f.now.name === TELL_PERFORMANCE || f.ease?.from.name === TELL_PERFORMANCE;

describe("the built Sal: the tell's row in three nights", () => {
  let man: BuiltSal;
  let tip: THREE.Vector3;
  let bounds: Most[] = [];
  const nights = new Map<number, { live: Frame[]; still: Frame[] }>();
  beforeAll(async () => {
    if (!there) return;
    man = await joinFromDisk("film", { cutSeconds: CUT_EASE_SECONDS > 0 ? CUT_EASE_SECONDS : 0.6 });
    seatSal(man, config);
    tip = cigarTipOf(man.head)!;
    bounds = boundsOf(man, tip);
    if (engineTells) for (const seed of SEEDS) nights.set(seed, { live: await playNight(seed), still: await playNight(seed, stillFace()) });
  }, 600_000);

  it(engineTells ? "the engine's slice carries `tellSince`: the night's tests below run" : "NO FIELD `tellSince` on the engine's slice of this tree: the night's tests below are SKIPPED, and a skip is not a pass", () => {
    expect(typeof engineTells).toBe("boolean");
  });

  built("the file's row is the one the rule names, and MEASURED how far it stands from the home pose at its first step, its last step and its furthest step", () => {
    const clip = man.clips.get(TELL_PERFORMANCE);
    expect(clip, `${TELL_PERFORMANCE} in the body's file`).toBeDefined();
    const world = emptyWorld(config, 1);
    const still = stillFace();
    man.drawAt(world, 0, { play: { name: HOME_PERFORMANCE, step: 0 }, face: still });
    const home = pointsOf(man, tip);
    const far: Most[] = POINTS.map(() => ({ m: 0, at: "" }));
    const ends: string[] = [];
    for (let step = 0; step < clip!.steps; step++) {
      man.drawAt(world, 0, { play: { name: TELL_PERFORMANCE, step }, face: still });
      const now = pointsOf(man, tip);
      for (let p = 0; p < POINTS.length; p++) if (dist(now[p]!, home[p]!) > far[p]!.m) far[p] = { m: dist(now[p]!, home[p]!), at: `step ${step}` };
      if (step === 0 || step === clip!.steps - 1) ends.push(`step ${step}: ${POINTS.map((p, i) => `${p} ${mm(dist(now[i]!, home[i]!))}`).join(", ")}`);
    }
    console.log(`MEASURED ${TELL_PERFORMANCE}, ${clip!.steps} steps, against the home pose (${HOME_PERFORMANCE} step 0), a face that moves nothing. ${ends.join(" | ")} | furthest: ${POINTS.map((p, i) => `${p} ${mm(far[i]!.m)} (${far[i]!.at})`).join(", ")}. This is the most a point can move in the tick the row is left with no ease (its last step over, or the word taken off part way: the slice holds no tick for a word taken off). The bound: ${POINTS.map((p, i) => `${p} ${mm(bounds[i]!.m)}`).join(", ")}.`);
    // what is left with no ease is held under the bound, at the row's furthest step
    for (let p = 0; p < POINTS.length; p++) expect(far[p]!.m, `${POINTS[p]}: the row's furthest step from the home pose`).toBeLessThanOrEqual(bounds[p]!.m);
  });

  night("the row is never on him at a tick where `tells` does not hold the word; it is drawn only in the idle, at the step counted from the engine's tick; and it is drawn in these nights", () => {
    const said: string[] = [];
    let all = 0;
    for (const seed of SEEDS) {
      const f = nights.get(seed)!.live;
      let drawn = 0;
      let easedOut = 0;
      let wordTicks = 0;
      let idleWordTicks = 0;
      const starts = new Set<number>();
      for (const fr of f) {
        if (fr.word) wordTicks++;
        if (fr.word && fr.action === "idle") idleWordTicks++;
        if (!rowOn(fr)) continue;
        expect(fr.word, `seed ${seed} tick ${fr.tick}: the row is on him and tells does not hold the word`).toBe(true);
        expect(fr.wordSince, `seed ${seed} tick ${fr.tick}: the row is on him with no tick for the word`).not.toBeNull();
        if (fr.now.name === TELL_PERFORMANCE) {
          expect(fr.action, `seed ${seed} tick ${fr.tick}: the row is drawn in an action that is not idle`).toBe("idle");
          expect(fr.now.step, `seed ${seed} tick ${fr.tick}`).toBe(Math.floor((fr.tick - fr.wordSince!) / K));
          drawn++;
          starts.add(fr.wordSince!);
        } else easedOut++;
      }
      all += drawn;
      said.push(`seed ${seed}: the word is in tells on ${wordTicks} ticks (${idleWordTicks} of them in the idle); the row is drawn on ${drawn} ticks from ${starts.size} ticks of the word, and eased out of on ${easedOut} more`);
    }
    console.log(`MEASURED over ${SEEDS.length} nights of ${TICKS} ticks: ${said.join(" | ")}`);
    expect(all, "ticks with the tell's row drawn, over the three nights").toBeGreaterThan(0);
  });

  night("THE CHECK holds where the row is on him: no point moves further than the bound in a tick into, inside or out of the tell's row, the face live and the face still", () => {
    const faults: string[] = [];
    for (const which of ["live", "still"] as const) {
      const most: Most[] = POINTS.map(() => ({ m: 0, at: "" }));
      let ticks = 0;
      for (const seed of SEEDS) {
        const f = nights.get(seed)![which];
        for (let i = 1; i < f.length; i++) {
          if (!rowOn(f[i]!) && !rowOn(f[i - 1]!)) continue;
          ticks++;
          for (let p = 0; p < POINTS.length; p++) {
            const d = dist(f[i]!.points[p]!, f[i - 1]!.points[p]!);
            const at = `seed ${seed} tick ${f[i]!.tick} (${f[i - 1]!.now.name} step ${f[i - 1]!.now.step}${f[i - 1]!.ease ? " eased" : ""} to ${f[i]!.now.name} step ${f[i]!.now.step}${f[i]!.ease ? " eased" : ""}, action "${f[i]!.action}")`;
            if (d > most[p]!.m) most[p] = { m: d, at };
            if (d > bounds[p]!.m) faults.push(`${which}, ${POINTS[p]}: ${mm(d)} over ${mm(bounds[p]!.m)} at ${at}`);
          }
        }
      }
      console.log(`MEASURED the face ${which}, ${ticks} ticks into, inside and out of the tell's row over ${SEEDS.length} nights, the largest move in one tick: ${POINTS.map((p, i) => `${p} ${mm(most[i]!.m)} of ${mm(bounds[i]!.m)} allowed (${most[i]!.at})`).join("; ")}`);
    }
    expect(faults, faults.slice(0, 6).join(" | ")).toEqual([]);
  });
});
