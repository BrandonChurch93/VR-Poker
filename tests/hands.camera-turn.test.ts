// THE CAMERA IN THE HAND OF A SCRIPT (the lead's B5342 (3), B5363 B (1), B5463 (3), B5483 (3), B5496; bars (C12),
// (C14), (C15), (C17), (W1) of pipeline/look/bench/hands_tools/camera_script/BARS.md).
//
// THE RIGHT HAND WRAPS IT. The bought camera stands with its back to the player (B5496 (1); the table's to lay). The
// right hand of a SCRIPT (HandInput.byScript) slides to its right end with the fingers forward and closes there, in
// the wrap's own place (src/hands/grips.ts, CAMERA_WRAP: the right end in the palm, the thumb behind the back face,
// the index on top, the three others before the housing). It is in that place from the first held tick: nothing
// turns in the hand. No other source's hold is changed: a hold that names itself and is no script is the generic
// fist's and keeps the turn it had when taken.
// THE LEFT HAND is as it was (B5312 (3): the right hand is the camera's): as its fingers settle the camera turns
// about its own up alone until its lens, the part of it across that up, lies along the hand's own +x (lensAcross).
//
// THE ROWS, on night.later, the camera bought by the shop's own press, taken and held up for two seconds:
//   (R1) each seed of SEEDS, the right hand: from the tick the grip is whole to the let-go, the lens lies within
//        LENS_DEG of where the wrap has it in the hand (CAMERA_WRAP's turn: along the fingers)
//        [the words before the wrap: "the lens' part across the camera's up lies within LENS_DEG of the hand's +x
//        part across it"; the left hand's (R5) keeps them]
//   (R2) the camera's up in the hand stays within UP_DEG of where it was on the first held tick, on every held tick
//        [unchanged]
//   (R3) the camera's middle in the hand is where the wrap has it (CAMERA_WRAP's place), on every held tick, within
//        MIDDLE_MM; and the same hold WITHOUT the field keeps the turn it had when taken within KEPT_DEG ((C15): a
//        source that names its hold and is no script, as a mouse's)
//        [the words before the wrap: "the camera's middle in the hand is where the same hold WITHOUT the field has
//        it, tick for tick, within MIDDLE_MM, and that hold without the field keeps the turn it had when taken
//        within KEPT_DEG"]
//   (R4) the turn rises with the grip's blend and by no other clock: on every held tick the camera is turned from
//        where the hold without the field has it by the whole turn (that hold's turn to the wrap's) times the
//        grip's blend smoothed, within STEP_SLACK_DEG; and no tick turns it back
//        [before the wrap the whole turn was "that hold's lens to the hand's +x, about the up"]
//   (R5) printed, with the bar and the words (R1) had before the wrap: the left hand on the first seed (the turn is
//        not a quarter there)
//   (R6) a camera set down and taken again is turned no more than AGAIN_DEG in the hand, and its lens lies again
//        within LENS_DEG of the wrap's
//   (R7) A GUARD AND NO MORE (the lead's B5437 (3); bar (C17)): on each seed of SEEDS, the right hand, no one tick
//        turns the camera in the hand further than STACK_FASTEST_DEG, the fastest turn of a held thing in a hand
//        that already stands in the game (the banded stack's in the play-through). It holds the camera to that and
//        says NOTHING of whether the turn reads as a hand's: a reader says that, from the strip of the turn on film.
//   (R8) THE CAMERA GOES WITH THE HAND ((W1), the lead's B5483 (4) (i)): on each seed of SEEDS, the right hand, from
//        the first held tick to the let-go the camera's turn in the hand's own frame changes by no more than
//        WITH_STEP_DEG from one tick to the next and WITH_ALL_DEG in all (from the first held tick to any other),
//        and its middle there by no more than WITH_STEP_MM from one tick to the next
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Pose, Quat, Vec3 } from "../src/core/world";
import { CAMERA_WRAP } from "../src/hands/grips";
import { cross, dist, dot, norm, qAxis, qConj, qMul, rot, scale, smooth, sub } from "../src/hands/math";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";

const SEEDS = [1987, 2, 5, 9];
/** (R1) the lens off the wrap's (the right hand) or across the hand (the left), degrees (mine, in BARS.md before the build). */
const LENS_DEG = 1;
/** (R2) the camera's up in the hand, degrees. */
const UP_DEG = 0.1;
/** (R3) the camera's middle in the hand against the wrap's place, mm; and the kept turn of the hold without the field, degrees. */
const MIDDLE_MM = 0.1;
const KEPT_DEG = 0.001;
/** (R4) off the blend's own share of the whole turn, degrees. */
const STEP_SLACK_DEG = 0.01;
/** (R6) the turn at a second take, degrees. */
const AGAIN_DEG = 5;
/**
 * (R7) the fastest turn of a held thing IN THE HAND in one tick that stands in the play-through, degrees: the banded
 * stack's, MEASURED on K7 b5f8ba4b by stepping the made-up player's night (hand.whole, 6,840 ticks) and reading each
 * held thing's turn against the wrist tick by tick: 23.65, 23.68, 23.72 and 23.72 degrees on seeds 1987, 2, 5 and 9
 * (a card's 20.42, 29.35, 29.35, 29.35 is not taken: a card is flat and is flicked). The camera's own steps on K7:
 * 2.08, 10.84, 19.92, 23.58, 19.92, 10.84, 2.08 degrees (the first of the seven is made on the first held tick and
 * is not seen by this row, which reads from that tick on; it is the least of them). A number read once, not read
 * again by this row: if the stack's turn is slowed, this bar is read again by hand.
 */
const STACK_FASTEST_DEG = 23.72;
/** (R8), (W1): the camera's turn in the hand from one tick to the next and in all, degrees; its middle's move from one tick to the next, mm (mine, to the lead before the build; taken in B5483, B5496). */
const WITH_STEP_DEG = 3;
const WITH_ALL_DEG = 15;
const WITH_STEP_MM = 3;
const FIELD = "byScript";

const deg = (a: Vec3, b: Vec3): number => (Math.acos(Math.max(-1, Math.min(1, dot(norm(a), norm(b))))) * 180) / Math.PI;
const unit = (q: Quat): Quat => {
  const n = Math.hypot(q[0], q[1], q[2], q[3]);
  return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
};
/**
 * The angle of the turn from one turn to another, degrees. THE INSTRUMENT (the lead's B5524 (B)): both quaternions
 * are divided by their lengths first and the turn is read by the vector part of their difference against its
 * fourth number (an arctangent). Before, it was twice the arccosine of that fourth number with nothing divided: the
 * world's turns are rounded to 1e-7, so two quaternions of the same turn 0.99999997 long read 0.02 to 0.06 degrees
 * apart (MEASURED on the wrap's trial: 35 ticks of the four seeds, on each of which this read gives 0.00000). No bar
 * and no word of (R1) to (R8) is changed by it; the row "the instrument" below reads it against made turns.
 */
const turnDeg = (a: Quat, b: Quat): number => {
  const d = qMul(qConj(unit(a)), unit(b));
  return (2 * Math.atan2(Math.hypot(d[0], d[1], d[2]), Math.abs(d[3])) * 180) / Math.PI;
};
/** The read as it was before B5524 (B), kept for the instrument's row alone: printed there, bound by nothing. */
const turnDegByArccos = (a: Quat, b: Quat): number => {
  const d = qMul(qConj(a), b);
  return (2 * Math.acos(Math.min(1, Math.abs(d[3]))) * 180) / Math.PI;
};
/** A quaternion as the world keeps one: each number rounded to 1e-7 (src/hands/math.ts, tidy). */
const rounded = (q: Quat): Quat => [Math.round(q[0] * 1e7) / 1e7, Math.round(q[1] * 1e7) / 1e7, Math.round(q[2] * 1e7) / 1e7, Math.round(q[3] * 1e7) / 1e7];
/** Where the wrap has the lens in the hand. */
const WRAP_LENS: Vec3 = rot(CAMERA_WRAP.q, [0, 0, 1]);
const acrossOf = (v: Vec3, up: Vec3): Vec3 => sub(v, scale(up, dot(v, up)));
/** The signed angle about `up` from a to b, both taken across it, degrees. */
const about = (a: Vec3, b: Vec3, up: Vec3): number => {
  const x = norm(acrossOf(a, up));
  const y = norm(acrossOf(b, up));
  return (Math.atan2(dot(cross(x, y), up), dot(x, y)) * 180) / Math.PI;
};

interface Tick {
  blend: number;
  /** The camera in the hand: its middle, its turn, its lens, its up. */
  p: Vec3;
  q: Quat;
  lens: Vec3;
  up: Vec3;
}
interface Hold {
  ticks: Tick[];
  skipped: string[];
}
/** The bought camera taken by `side` with the given lines after the take; every held tick of each hold, in order. */
const take = (seed: number, side: HandSide, withField: boolean, after: (stood: Vec3, thing: string) => ScriptStep[]): Hold[] => {
  const run = startNight({ preset: "night.later", seed });
  const world = run.engine.world;
  const hands = scriptedHands(config, tablePort, run.engine.ctx.random, []);
  let n = 0;
  run.setSource({
    name: "scripted",
    at(tick, w) {
      const inputs = hands.at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:camera");
      n++;
      if (withField) return inputs;
      const h = { ...inputs.hands[side] };
      delete (h as unknown as Record<string, unknown>)[FIELD];
      return { ...inputs, hands: { ...inputs.hands, [side]: h } };
    },
  });
  const before = new Set(world.things.list.map((t) => t.id));
  let thing: string | null = null;
  for (let i = 0; i < 2400 && thing === null; i++) {
    run.engine.step(1);
    const made = world.things.list.find((t) => !before.has(t.id) && t.id.startsWith("bought"));
    if (made && made.asleep) thing = made.id;
  }
  expect(thing).not.toBeNull();
  run.engine.step(120);
  const cam = () => world.things.list.find((t) => t.id === thing)!;
  const stood: Vec3 = [...cam().p] as Vec3;
  hands.add([{ do: "take", hand: side, thing: thing! }, ...after(stood, thing!)]);
  const holds: Hold[] = [];
  let held = false;
  for (let i = 0; i < 3000 && !(hands.idle() && i > 0); i++) {
    run.engine.step(1);
    const h = world.hands[side];
    if (h.holds === thing) {
      if (!held) holds.push({ ticks: [], skipped: [] });
      const c = cam();
      const q = qMul(qConj(h.wrist.q as Quat), c.q as Quat);
      holds[holds.length - 1]!.ticks.push({ blend: h.gripBlend, q, p: rot(qConj(h.wrist.q as Quat), sub(c.p as Vec3, h.wrist.p as Vec3)), lens: rot(q, [0, 0, 1]), up: rot(q, [0, 1, 0]) });
    }
    held = h.holds === thing;
  }
  expect(hands.skipped).toEqual([]);
  return holds;
};
const show = (side: HandSide) => (): ScriptStep[] => [{ do: "show", hand: side, seconds: 2 }];

/**
 * (R9) AN UNSCRIPTED SOURCE'S EMPTY RIGHT HAND AT THE WRAP'S PLACE (the lead's B5524): "A tracked hand, a
 * controller's and a mouse's empty hand are never changed by a camera's nearness." A source that is no script
 * brings the open right hand over the place the wrap has the wrist in (30 mm clear of the camera's top), straight
 * down into it, rests there and rises, naming no hold and closing nothing: once with the bought camera standing
 * there, once on the same night with no camera bought, the wrist asked the same on every tick. The hand's fingers as
 * the system gives them (the pinch, the five curls, the thumb's way round, the grip's blend, what is held) are read
 * on every tick of both.
 */
const COME = { overM: 0.097, overTicks: 40, downTicks: 16, restTicks: 20, upTicks: 16 };
interface Fingers {
  pinch: number;
  curl: number[];
  around: number;
  blend: number;
  holds: string | null;
}
const unscripted = (seed: number, given: { seat: Pose; waited: number } | null): { seat: Pose; waited: number; ticks: Fingers[]; moved: number } => {
  const run = startNight({ preset: "night.later", seed });
  const world = run.engine.world;
  const hands = scriptedHands(config, tablePort, run.engine.ctx.random, []);
  let n = 0;
  let path: { from: Pose; seat: Pose; at: number } | null = null;
  run.setSource({
    name: "controllers",
    at(tick, w) {
      const inputs = hands.at(tick, w);
      if (given === null && n === 30) inputs.presses.push("shop.buy:camera");
      n++;
      if (path === null) return inputs;
      const i = n - path.at;
      const over: Vec3 = [path.seat.p[0], path.seat.p[1] + COME.overM, path.seat.p[2]];
      const mix = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
      const down = COME.overTicks + COME.downTicks;
      const up = down + COME.restTicks;
      const p = i <= COME.overTicks ? mix(path.from.p, over, smooth(i / COME.overTicks)) : i <= down ? mix(over, path.seat.p, smooth((i - COME.overTicks) / COME.downTicks)) : i <= up ? path.seat.p : mix(path.seat.p, over, smooth(Math.min(1, (i - up) / COME.upTicks)));
      // the turn is the seat's from half way over, so the hand comes down as the wrap has it
      const k = smooth(Math.min(1, i / (COME.overTicks / 2)));
      const q = unit([path.from.q[0] + (path.seat.q[0] * sign - path.from.q[0]) * k, path.from.q[1] + (path.seat.q[1] * sign - path.from.q[1]) * k, path.from.q[2] + (path.seat.q[2] * sign - path.from.q[2]) * k, path.from.q[3] + (path.seat.q[3] * sign - path.from.q[3]) * k]);
      return { ...inputs, hands: { ...inputs.hands, right: { tracked: true, wrist: { p, q }, pinch: 0, curl: [0, 0, 0, 0, 0], joints: null } } };
    },
  });
  let sign = 1;
  let seat: Pose;
  let waited: number;
  let stood: Vec3 | null = null;
  let thing: string | null = null;
  if (given === null) {
    const before = new Set(world.things.list.map((t) => t.id));
    waited = 0;
    for (let i = 0; i < 2400 && thing === null; i++) {
      run.engine.step(1);
      waited++;
      const made = world.things.list.find((t) => !before.has(t.id) && t.id.startsWith("bought"));
      if (made && made.asleep) thing = made.id;
    }
    expect(thing).not.toBeNull();
    run.engine.step(120);
    waited += 120;
    const c = world.things.list.find((t) => t.id === thing)!;
    stood = [...c.p] as Vec3;
    const q = qMul(c.q as Quat, qConj(CAMERA_WRAP.q));
    seat = { p: sub(c.p as Vec3, rot(q, CAMERA_WRAP.p)), q };
  } else {
    seat = given.seat;
    waited = given.waited;
    run.engine.step(waited);
    expect(world.things.list.some((t) => t.id.startsWith("bought"))).toBe(false);
  }
  const from = { p: [...world.hands.right.wrist.p] as Vec3, q: [...world.hands.right.wrist.q] as Quat };
  sign = from.q[0] * seat.q[0] + from.q[1] * seat.q[1] + from.q[2] * seat.q[2] + from.q[3] * seat.q[3] < 0 ? -1 : 1;
  path = { from, seat, at: n };
  const ticks: Fingers[] = [];
  for (let i = 0; i < COME.overTicks + COME.downTicks + COME.restTicks + COME.upTicks; i++) {
    run.engine.step(1);
    const h = world.hands.right;
    ticks.push({ pinch: h.pinch, curl: [...h.curl], around: world.hands.more?.right?.around ?? 0, blend: h.gripBlend, holds: h.holds });
  }
  const now = thing === null ? null : world.things.list.find((t) => t.id === thing)!;
  return { seat, waited, ticks, moved: now && stood ? dist(now.p as Vec3, stood) * 1000 : 0 };
};
/** Of one hold: how far the lens lies from the wrap's (the right hand) or from the hand's +x across the up (the left) once the grip is whole, the up's greatest move, the turn from the first held tick to the last, the greatest step of a tick and the greatest step back. */
const read = (hold: Hold, side: HandSide = "right") => {
  const first = hold.ticks[0]!;
  const whole = hold.ticks.filter((t) => t.blend === 1);
  let lens = 0;
  let up = 0;
  let most = 0;
  let back = 0;
  const all = about(first.lens, hold.ticks[hold.ticks.length - 1]!.lens, first.up);
  for (const t of whole) lens = Math.max(lens, side === "right" ? deg(t.lens, WRAP_LENS) : Math.abs(about(t.lens, [1, 0, 0], t.up)));
  for (let i = 0; i < hold.ticks.length; i++) {
    const t = hold.ticks[i]!;
    up = Math.max(up, deg(t.up, first.up));
    if (i === 0) continue;
    const was = hold.ticks[i - 1]!;
    const step = about(was.lens, t.lens, first.up) * Math.sign(all || 1);
    most = Math.max(most, step);
    back = Math.min(back, step);
  }
  return { held: hold.ticks.length, whole: whole.length, lens, up, all, most, back };
};

describe("the instrument: a turn between two quaternions, read by the vector part (the lead's B5524 (B))", () => {
  it("two rounded quaternions of the same turn read 0.0000 degrees; a made turn of 0.01 degree and one of 1 degree read within 0.001 degree", () => {
    const rows: string[] = [];
    // turns as the hold has them: the wrap's own, and three made about other axes
    const turns: Quat[] = [CAMERA_WRAP.q, qAxis(norm([1, 2, 3]), 0.7), qAxis(norm([-2, 1, 0.5]), 2.9), qAxis([0, 1, 0], Math.PI)];
    let same = 0;
    let sameBefore = 0;
    let offSmall = 0;
    let offOne = 0;
    for (const q of turns) {
      for (const long of [1, 0.99999997, 0.99999989, 1.00000004]) {
        // the same turn twice: once as it is, once that long, each rounded as the world rounds
        const a = rounded(q);
        const b = rounded([q[0] * long, q[1] * long, q[2] * long, q[3] * long]);
        same = Math.max(same, turnDeg(a, b));
        sameBefore = Math.max(sameBefore, turnDegByArccos(a, b));
        for (const axis of [[1, 0, 0], [0, 1, 0], [0, 0, 1], norm([1, -1, 2])] as Vec3[]) {
          const small = rounded(qMul(b, qAxis(axis, (0.01 * Math.PI) / 180)));
          const one = rounded(qMul(b, qAxis(axis, Math.PI / 180)));
          offSmall = Math.max(offSmall, Math.abs(turnDeg(a, small) - 0.01));
          offOne = Math.max(offOne, Math.abs(turnDeg(a, one) - 1));
        }
      }
    }
    rows.push(`the same turn, rounded, at four lengths, four turns: ${same.toFixed(6)} deg at the most (by the arccosine as it was read before: ${sameBefore.toFixed(4)} deg at the most)`);
    rows.push(`a made turn of 0.01 deg about four axes: off by ${offSmall.toFixed(6)} deg at the most; of 1 deg: off by ${offOne.toFixed(6)} deg at the most`);
    console.log(`the instrument:\n  ${rows.join("\n  ")}`);
    expect(same).toBeLessThan(0.00005);
    expect(offSmall).toBeLessThanOrEqual(0.001);
    expect(offOne).toBeLessThanOrEqual(0.001);
  });
});

describe("a camera whose hold a script names: the right hand wraps it and nothing turns in the hand; the left turns it across (rulings B5342, B5363, B5463, B5496)", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}, the right hand: (R1) to (R4)`, { timeout: 60_000 }, () => {
      const turned = take(seed, "right", true, show("right"));
      const kept = take(seed, "right", false, show("right"));
      expect(turned).toHaveLength(1);
      expect(kept).toHaveLength(1);
      const r = read(turned[0]!);
      const k = read(kept[0]!);
      let middle = 0;
      let off = 0;
      const n = Math.min(turned[0]!.ticks.length, kept[0]!.ticks.length);
      const full = turnDeg(kept[0]!.ticks[0]!.q, CAMERA_WRAP.q);
      for (let i = 0; i < n; i++) {
        const t = turned[0]!.ticks[i]!;
        const was = kept[0]!.ticks[i]!;
        middle = Math.max(middle, dist(t.p, CAMERA_WRAP.p) * 1000);
        off = Math.max(off, Math.abs(turnDeg(was.q, t.q) - full * smooth(t.blend)));
      }
      console.log(
        `seed ${seed}, right: held ${r.held} ticks (${r.whole} with the grip whole); the lens from the wrap's ${r.lens.toFixed(3)} deg at the most; the up's move ${r.up.toFixed(4)} deg; the turn from the first held tick ${r.all.toFixed(2)} deg, the greatest step of a tick ${r.most.toFixed(3)} deg, the greatest step back ${r.back.toFixed(4)}; the whole turn by the hold without the field ${full.toFixed(2)} deg, off the blend's own share of it ${off.toFixed(4)} deg at the most; the middle against the hold without the field ${middle.toFixed(4)} mm over ${n} ticks. ` +
          `Without the field: held ${k.held} ticks, the whole turn ${k.all.toFixed(4)} deg, the lens from the hand's +x ${k.lens.toFixed(2)} deg`,
      );
      expect(r.whole).toBeGreaterThan(30);
      expect(r.lens).toBeLessThanOrEqual(LENS_DEG);
      expect(r.up).toBeLessThanOrEqual(UP_DEG);
      expect(turned[0]!.ticks.length).toBe(kept[0]!.ticks.length);
      expect(middle).toBeLessThanOrEqual(MIDDLE_MM);
      expect(Math.abs(k.all)).toBeLessThanOrEqual(KEPT_DEG);
      expect(k.up).toBeLessThanOrEqual(KEPT_DEG);
      expect(r.back).toBeGreaterThanOrEqual(-STEP_SLACK_DEG);
      expect(off).toBeLessThanOrEqual(STEP_SLACK_DEG);
    });
  }

  it(`an unscripted source's empty right hand on seeds ${SEEDS.join(", ")}: (R9) at the wrap's place it reads the same fingers with the camera there and without it`, { timeout: 60_000 }, () => {
    const rows: string[] = [];
    let worst = 0;
    for (const seed of SEEDS) {
      const withIt = unscripted(seed, null);
      const without = unscripted(seed, { seat: withIt.seat, waited: withIt.waited });
      expect(without.ticks).toHaveLength(withIt.ticks.length);
      let pinch = 0;
      let curl = 0;
      let around = 0;
      let blend = 0;
      let held = 0;
      let first = -1;
      for (let i = 0; i < withIt.ticks.length; i++) {
        const a = withIt.ticks[i]!;
        const b = without.ticks[i]!;
        pinch = Math.max(pinch, Math.abs(a.pinch - b.pinch));
        for (let f = 0; f < 5; f++) curl = Math.max(curl, Math.abs(a.curl[f]! - b.curl[f]!));
        if (first < 0 && Math.abs(a.around - b.around) > 1e-9) first = i + 1;
        around = Math.max(around, Math.abs(a.around - b.around));
        blend = Math.max(blend, Math.abs(a.blend - b.blend));
        if (a.holds !== null || b.holds !== null) held++;
      }
      worst = Math.max(worst, pinch, curl, around, blend, held);
      rows.push(
        `seed ${seed}: ${withIt.ticks.length} ticks; with the camera against without it, at the most: the pinch ${pinch.toFixed(4)}, a curl ${curl.toFixed(4)}, the thumb's way round ${around.toFixed(4)}${first < 0 ? "" : ` (first on tick ${first} of the way)`}, the grip's blend ${blend.toFixed(4)}; ticks on which either holds a thing ${held}; ` +
          `the thumb's way round at the most ${Math.max(...withIt.ticks.map((t) => t.around)).toFixed(4)} with the camera, ${Math.max(...without.ticks.map((t) => t.around)).toFixed(4)} without; the camera moved ${withIt.moved.toFixed(1)} mm`,
      );
    }
    console.log(`(R9) an unscripted source's empty right hand brought to the wrap's place, the same asked wrist with the camera there and with none bought:\n  ${rows.join("\n  ")}`);
    expect(worst, rows.join("\n")).toBeLessThanOrEqual(1e-9);
  });

  it(`the right hand on seeds ${SEEDS.join(", ")}: (R7) no tick turns the camera in the hand further than the stack's fastest turn in a hand`, { timeout: 60_000 }, () => {
    const rows: string[] = [];
    const most: number[] = [];
    for (const seed of SEEDS) {
      const turned = take(seed, "right", true, show("right"));
      expect(turned).toHaveLength(1);
      const ticks = turned[0]!.ticks;
      const steps: number[] = [];
      for (let i = 1; i < ticks.length; i++) steps.push(Math.abs(about(ticks[i - 1]!.lens, ticks[i]!.lens, ticks[0]!.up)));
      const moved = steps.filter((d) => d > 0.001);
      let two = 0;
      for (let i = 1; i < steps.length; i++) two = Math.max(two, steps[i - 1]! + steps[i]!);
      most.push(Math.max(...steps));
      rows.push(`seed ${seed}: ${moved.length} ticks turn it: ${moved.map((d) => d.toFixed(2)).join(", ")} deg; the greatest ${Math.max(...steps).toFixed(3)}, over two ticks ${two.toFixed(2)}`);
    }
    console.log(`(R7) the camera's turn in the hand tick by tick, against ${STACK_FASTEST_DEG} deg (the stack's fastest in a hand):\n  ${rows.join("\n  ")}`);
    SEEDS.forEach((seed, i) => expect(most[i]!, `seed ${seed}: the camera's greatest turn in the hand in one tick, degrees`).toBeLessThanOrEqual(STACK_FASTEST_DEG));
  });

  it(`seed ${SEEDS[0]}, the left hand: (R5)`, { timeout: 60_000 }, () => {
    const turned = take(SEEDS[0]!, "left", true, show("left"));
    expect(turned).toHaveLength(1);
    const r = read(turned[0]!, "left");
    console.log(`seed ${SEEDS[0]}, left: held ${r.held} ticks (${r.whole} with the grip whole); the lens from the hand's +x across the up ${r.lens.toFixed(3)} deg at the most; the up's move ${r.up.toFixed(4)} deg; the whole turn ${r.all.toFixed(2)} deg`);
    expect(r.whole).toBeGreaterThan(30);
    expect(r.lens).toBeLessThanOrEqual(LENS_DEG);
    expect(r.up).toBeLessThanOrEqual(UP_DEG);
  });

  it(`seed ${SEEDS[0]}, the right hand: (R6) set down and taken again`, { timeout: 60_000 }, () => {
    const holds = take(SEEDS[0]!, "right", true, (stood, thing) => [
      { do: "show", hand: "right", seconds: 1 },
      { do: "put", hand: "right", at: [stood[0], stood[2]] },
      { do: "rest", hand: "right" },
      { do: "wait", seconds: 1 },
      { do: "take", hand: "right", thing },
      { do: "show", hand: "right", seconds: 1 },
    ]);
    expect(holds).toHaveLength(2);
    const a = read(holds[0]!);
    const b = read(holds[1]!);
    console.log(`taken again: the first hold's turn ${a.all.toFixed(2)} deg, the second hold's ${b.all.toFixed(2)} deg; the lens from the wrap's at the second ${b.lens.toFixed(3)} deg`);
    expect(Math.abs(b.all)).toBeLessThanOrEqual(AGAIN_DEG);
    expect(b.lens).toBeLessThanOrEqual(LENS_DEG);
  });

  it(`the right hand on seeds ${SEEDS.join(", ")}: (R8), (W1) the camera goes with the hand from the first held tick to the let-go`, { timeout: 60_000 }, () => {
    const rows: string[] = [];
    const read8: { seed: number; step: number; all: number; moved: number }[] = [];
    for (const seed of SEEDS) {
      const turned = take(seed, "right", true, show("right"));
      expect(turned).toHaveLength(1);
      const ticks = turned[0]!.ticks;
      let step = 0;
      let all = 0;
      let moved = 0;
      for (let i = 1; i < ticks.length; i++) {
        step = Math.max(step, turnDeg(ticks[i - 1]!.q, ticks[i]!.q));
        all = Math.max(all, turnDeg(ticks[0]!.q, ticks[i]!.q));
        moved = Math.max(moved, dist(ticks[i - 1]!.p, ticks[i]!.p) * 1000);
      }
      read8.push({ seed, step, all, moved });
      rows.push(`seed ${seed}: ${ticks.length} held ticks; the greatest turn in the hand in one tick ${step.toFixed(3)} deg, in all ${all.toFixed(3)} deg; the middle's greatest move in one tick ${moved.toFixed(3)} mm`);
    }
    console.log(`(R8), (W1) the camera in the hand's own frame, against ${WITH_STEP_DEG} deg a tick, ${WITH_ALL_DEG} deg in all, ${WITH_STEP_MM} mm a tick:\n  ${rows.join("\n  ")}`);
    for (const r of read8) {
      expect(r.step, `seed ${r.seed}: the camera's greatest turn in the hand in one tick, degrees`).toBeLessThanOrEqual(WITH_STEP_DEG);
      expect(r.all, `seed ${r.seed}: the camera's turn in the hand in all, degrees`).toBeLessThanOrEqual(WITH_ALL_DEG);
      expect(r.moved, `seed ${r.seed}: the camera's middle's greatest move in the hand in one tick, mm`).toBeLessThanOrEqual(WITH_STEP_MM);
    }
  });
});
