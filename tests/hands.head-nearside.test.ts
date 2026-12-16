// THE NEAR SIDE OF A DRAWN HEAD (the lead's B8337, Dec 16, 2026: "repair the near-side path ... Test both heads,
// rapid reversals and retreat, no teleport, no collision and no retained offset after clearing ... measure the
// exit"). A night of the page's own systems (startNight, the preset hand.before-draw, the seed of the config,
// nobody playing for the player); the right hand, open and empty, by a script of inputs; each man's head as the
// world says it on each tick (world.men.<man>.headDrawn). Every bar is read per tick; nothing here reads a clock.
//   NO TELEPORT    no step of the solid wrist over the catch-up's (T.catchUpMetresPerSecond a tick, 50 mm at 60 Hz)
//                  while the script's own step in that tick is under it; with a script that goes faster, none
//                  over the two together.
//   NO COLLISION   no fingertip's ball, knuckle's middle or wrist's middle deeper than SKIN_M in the head the hands'
//                  step met on that tick (headDrawn.next as it stood before the step, src/hands/head-ball.ts). The
//                  depth in the head as the world says it after the step is printed beside it, no bar.
//   NO RETAINED OFFSET   at the end the solid wrist stands where the script has it.
//   THE EXIT       printed, no bar: the largest lag, the last tick a man holds the hand back, and how many ticks
//                  after the script stands still the hand is on it again.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource, type ScriptRow } from "../src/core/inputs";
import type { FiveFingers, Quat, Vec3 } from "../src/core/world";
import { eggDepth } from "../src/hands/egg";
import { headDrawnMiddle, headDrawnOf, headDrawnTurn } from "../src/hands/head-ball";
import { HAND, handPoints } from "../src/hands/skeleton";
import { handsTuning } from "../src/hands/tuning";
import { readTheList } from "../src/sound/testing/listread";

type Man = "Sal" | "Vince" | "Donnie";
type Drawn = { p: Vec3; q: Quat; halfM: Vec3 };
/** The catch-up's step in a tick, metres. */
const MOST = handsTuning.catchUpMetresPerSecond / config.clock.tickHz;
/** A point is in a head when it is deeper than this in its skin, metres: what eight passes of the keep-out may leave. */
const SKIN_M = 0.0001;
const LEAD = 80;
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const between = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const OUT: Vec3 = [0, 0, 1];

/** One carry: `way(from, middle)` gives the wrist's places tick by tick after the hand stands at `from`; then it stands still `after` ticks. */
const carry = (man: Man, way: (from: Vec3, middle: Vec3) => Vec3[], after = 60) => {
  const n = startNight({ preset: "hand.before-draw", seed: config.seed, mode: "capture", autoplay: false });
  const world = n.engine.world;
  const head = (): Drawn | undefined => (world.men[man] as unknown as { headDrawn?: Drawn }).headDrawn;
  const d0 = head();
  if (!d0) return null;
  const middle: Vec3 = [d0.p[0], d0.p[1], d0.p[2]];
  const from: Vec3 = [middle[0] < -0.3 ? -0.2 : middle[0] > 0.3 ? 0.2 : 0, 1.3, 0.25];
  const places = way(from, middle);
  const t0 = world.tick;
  const rows: ScriptRow[] = [];
  const asked: Vec3[] = [];
  const hand = (tick: number, p: Vec3) => {
    asked[tick] = p;
    rows.push({ tick: t0 + tick, right: { tracked: true, wrist: { p, q: [0, 0, 0, 1] }, pinch: 0 } });
  };
  const start: Vec3 = [0.25, 1.1, 0.55];
  hand(0, start);
  for (let i = 1; i <= 30; i++) hand(10 + i, between(start, from, i / 30));
  places.forEach((p, i) => hand(LEAD + 1 + i, p));
  n.setSource(scriptedSource(rows, config));
  const end = LEAD + places.length + after;
  let want: Vec3 = start;
  let wasWant: Vec3 = start;
  let wasWrist: Vec3 | null = null;
  let overStep = 0;
  let mostStep = 0;
  let mostStepAt = -1;
  let deepest = -Infinity;
  let deepestAt = -1;
  let deepestNow = -Infinity;
  let mostLag = 0;
  let lastHeld = -1;
  let heldTicks = 0;
  let onAgain = -1;
  for (let i = 1; i <= end; i++) {
    const before = headDrawnOf(world.men[man]);
    const met: Drawn | null = before && before.q && before.halfM ? { p: [...headDrawnMiddle(before)] as Vec3, q: [...(headDrawnTurn(before) ?? before.q)] as Quat, halfM: [...before.halfM] as Vec3 } : null;
    n.engine.step(1);
    wasWant = want;
    want = asked[i - 1] ?? want;
    const st = world.hands.right;
    const w: Vec3 = [st.wrist.p[0], st.wrist.p[1], st.wrist.p[2]];
    const more = (world.hands as unknown as { more?: { right?: { blockedBy?: { man: string } | null } } }).more?.right;
    const lag = far(w, want);
    if (i > LEAD) {
      if (wasWrist) {
        const step = far(w, wasWrist);
        if (step > mostStep) { mostStep = step; mostStepAt = i; }
        const own = far(want, wasWant);
        if (step > (own < MOST ? MOST : MOST + own) + 1e-6) overStep++;
      }
      const d = head();
      if (d && met) {
        const pts = handPoints("right", { p: w, q: st.wrist.q }, st.pinch, st.curl as FiveFingers);
        const all: [Vec3, number][] = [...pts.tips.map((p): [Vec3, number] => [p, HAND.tipRadius]), ...pts.knuckles.map((p): [Vec3, number] => [p, 0]), [w, 0]];
        for (const [p, r] of all) {
          const depth = eggDepth(met.p, met.q, met.halfM, p, r, OUT);
          if (depth > deepest) { deepest = depth; deepestAt = i; }
          const now = eggDepth(d.p, d.q, d.halfM, p, r, OUT);
          if (now > deepestNow) deepestNow = now;
        }
      }
      if (lag > mostLag) mostLag = lag;
      if (more?.blockedBy?.man === man) { lastHeld = i; heldTicks++; }
      if (i > LEAD + places.length && onAgain < 0 && lag < 1e-6) onAgain = i - LEAD - places.length;
    }
    wasWrist = w;
  }
  const w = world.hands.right.wrist.p;
  return { overStep, mostStep, mostStepAt, deepest, deepestAt, deepestNow, mostLag, lastHeld, heldTicks, onAgain, endLag: far(w, want), scriptEnds: LEAD + places.length };
};

/** Straight from `from` through the head's middle and `past` on, `speed` a tick. */
const through = (speed: number, past: number) => (from: Vec3, middle: Vec3): Vec3[] => {
  const len = far(from, middle);
  const to = between(from, middle, (len + past) / len);
  const steps = Math.max(1, Math.ceil(far(from, to) / speed));
  return Array.from({ length: steps }, (_, i) => between(from, to, (i + 1) / steps));
};
/** To the head's middle at `speed` a tick, `stay` ticks there, and back the way it came. */
const retreat = (speed: number, stay: number) => (from: Vec3, middle: Vec3): Vec3[] => {
  const steps = Math.max(1, Math.ceil(far(from, middle) / speed));
  const inn = Array.from({ length: steps }, (_, i) => between(from, middle, (i + 1) / steps));
  return [...inn, ...Array.from({ length: stay }, () => middle), ...inn.slice(0, -1).reverse(), from];
};
/** To `reach` before the head's middle at 20 mm a tick; then `legs` legs through the middle to `reach` past it and back, `ticks` each; then from where the last leg ends straight back to `from` at 40 mm a tick. */
const reversals = (reach: number, legs: number, ticks: number) => (from: Vec3, middle: Vec3): Vec3[] => {
  const len = far(from, middle);
  const a = between(from, middle, (len - reach) / len);
  const b = between(from, middle, (len + reach) / len);
  const steps = Math.max(1, Math.ceil(far(from, a) / 0.02));
  const out = Array.from({ length: steps }, (_, i) => between(from, a, (i + 1) / steps));
  for (let k = 0; k < legs; k++) for (let i = 1; i <= ticks; i++) out.push(k % 2 === 0 ? between(a, b, i / ticks) : between(b, a, i / ticks));
  const last = legs % 2 === 0 ? a : b;
  const back = Math.max(1, Math.ceil(far(last, from) / 0.04));
  for (let i = 1; i <= back; i++) out.push(between(last, from, i / back));
  return out;
};

const MEN: Man[] = ["Vince", "Donnie", "Sal"];
const CASES: { said: string; way: (from: Vec3, middle: Vec3) => Vec3[] }[] = [
  { said: "through the middle and 0.35 m past, 20 mm a tick", way: through(0.02, 0.35) },
  { said: "through the middle and 0.35 m past, 40 mm a tick", way: through(0.04, 0.35) },
  { said: "to the middle at 20 mm a tick, 10 ticks there, and back the way it came", way: retreat(0.02, 10) },
  { said: "to the middle at 40 mm a tick, 2 ticks there, and back the way it came", way: retreat(0.04, 2) },
  { said: "six legs through the middle, 0.25 m before it to 0.25 m past it, 6 ticks a leg, then led away from before it", way: reversals(0.25, 6, 6) },
  { said: "five legs through the middle, 0.25 m before it to 0.25 m past it, 6 ticks a leg, then led away from past it", way: reversals(0.25, 5, 6) },
  { said: "eight legs into the middle, 0.12 m before it to 0.12 m past it, 3 ticks a leg, then led away from before it", way: reversals(0.12, 8, 3) },
];

describe("the near side of a drawn head: through it, back out of it and to and fro (B8337)", () => {
  beforeAll(async () => {
    await readTheList();
  });
  for (const man of MEN) {
    it(`${man}: the open hand through his head's middle, back out of it and to and fro goes round it by no step over the catch-up's while the script is slower, is in his head on no tick, and stands on the script at the end`, () => {
      const lines: string[] = [];
      const got: { said: string; g: NonNullable<ReturnType<typeof carry>> }[] = [];
      for (const c of CASES) {
        const g = carry(man, c.way);
        expect(g, `${c.said}: the world says ${man}'s drawn head`).not.toBeNull();
        if (!g) continue;
        got.push({ said: c.said, g });
        lines.push(`${c.said}: held back by him on ${g.heldTicks} ticks, the last ${g.lastHeld < 0 ? "none" : `tick ${g.lastHeld} (the script ends on ${g.scriptEnds})`}; the largest lag ${(g.mostLag * 1000).toFixed(1)} mm; the wrist's largest step ${(g.mostStep * 1000).toFixed(2)} mm (tick ${g.mostStepAt}), over the bar on ${g.overStep} ticks; deepest in the head its step met ${(g.deepest * 1000).toFixed(3)} mm (tick ${g.deepestAt}), in his head as the world says it after the step ${(g.deepestNow * 1000).toFixed(3)} mm; on the script again ${g.onAgain < 0 ? "never" : `${g.onAgain} ticks after it stands still`}; ${(g.endLag * 1000).toFixed(3)} mm from it at the end`);
      }
      console.log(`MEASURED [head-nearside] ${man}, a night of the page's own systems (hand.before-draw, seed ${config.seed}), the open right hand by a script of inputs:\n  ${lines.join("\n  ")}`);
      for (const { said, g } of got) {
        expect(g.heldTicks, `${said}: ticks on which ${man} holds the hand back`).toBeGreaterThan(0);
        expect(g.overStep, `${said}: ticks with the wrist's step over the catch-up's ${(MOST * 1000).toFixed(1)} mm, or over it and the script's own where the script goes faster (the largest ${(g.mostStep * 1000).toFixed(2)} mm, tick ${g.mostStepAt})`).toBe(0);
        expect(g.deepest, `${said}: the hand's deepest point in the head its step met, metres (tick ${g.deepestAt})`).toBeLessThanOrEqual(SKIN_M);
        expect(g.endLag, `${said}: the solid wrist from the script's at the end, metres`).toBeLessThan(1e-6);
      }
    }, 240000);
  }
});
