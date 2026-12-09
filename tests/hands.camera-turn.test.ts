// THE HAND TURNS A HELD CAMERA IN THE GRIP (the lead's B5342 (3), B5363 B (1); bars (C12), (C14), (C15) of
// pipeline/look/bench/hands_tools/camera_script/BARS.md).
//
// A thing that is not flat and not wrapped keeps in the hand the turn it had when taken. The camera as bought stands
// with its lens toward the player, so taken it lies with its lens along the forearm, and MEASURED by sums no place
// of the wrist inside the arm's bars (reach 0.54 m, the wrist's bend 75 degrees) then points it at a man with the
// print falling on clear felt: 0 of 44 places for either hand. So, as the fingers settle, a camera whose hold a
// SCRIPT names (HandInput.byScript) turns in the hand about its own up alone until its lens, the part of it across
// that up, lies along the hand's own +x (src/hands/grips.ts, lensAcross). No other source's hold turns it.
//
// THE ROWS, on night.later, the camera bought by the shop's own press, taken and held up for two seconds:
//   (R1) each seed of SEEDS, the right hand: from the tick the grip is whole to the let-go, the lens' part across the
//        camera's up lies within LENS_DEG of the hand's +x part across it
//   (R2) the camera's up in the hand stays within UP_DEG of where it was on the first held tick, on every held tick
//   (R3) the camera's middle in the hand is where the same hold WITHOUT the field has it, tick for tick, within
//        MIDDLE_MM, and that hold without the field keeps the turn it had when taken within KEPT_DEG ((C15): a
//        source that names its hold and is no script, as a mouse's)
//   (R4) the turn rises with the grip's blend and by no other clock: on every held tick the camera is turned from
//        where the hold without the field has it by the whole turn (that hold's lens to the hand's +x, about the
//        up) times the grip's blend smoothed, within STEP_SLACK_DEG; and no tick turns it back
//   (R5) printed, with (R1)'s bar: the left hand on the first seed (the turn is not a quarter there)
//   (R6) a camera set down after the turn and taken again is turned no more than AGAIN_DEG in the hand, and its lens
//        lies again within LENS_DEG
//   (R7) A GUARD AND NO MORE (the lead's B5437 (3); bar (C17)): on each seed of SEEDS, the right hand, no one tick
//        turns the camera in the hand further than STACK_FASTEST_DEG, the fastest turn of a held thing in a hand
//        that already stands in the game (the banded stack's in the play-through). It holds the camera to that and
//        says NOTHING of whether the turn reads as a hand's: a reader says that, from the strip of the turn on film.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Quat, Vec3 } from "../src/core/world";
import { cross, dist, dot, norm, qConj, qMul, rot, scale, smooth, sub } from "../src/hands/math";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";

const SEEDS = [1987, 2, 5, 9];
/** (R1) the lens across the hand, degrees (mine, in BARS.md before the build). */
const LENS_DEG = 1;
/** (R2) the camera's up in the hand, degrees. */
const UP_DEG = 0.1;
/** (R3) the camera's middle in the hand against the hold without the field, mm; and that hold's kept turn, degrees. */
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
const FIELD = "byScript";

const deg = (a: Vec3, b: Vec3): number => (Math.acos(Math.max(-1, Math.min(1, dot(norm(a), norm(b))))) * 180) / Math.PI;
const acrossOf = (v: Vec3, up: Vec3): Vec3 => sub(v, scale(up, dot(v, up)));
/** The signed angle about `up` from a to b, both taken across it, degrees. */
const about = (a: Vec3, b: Vec3, up: Vec3): number => {
  const x = norm(acrossOf(a, up));
  const y = norm(acrossOf(b, up));
  return (Math.atan2(dot(cross(x, y), up), dot(x, y)) * 180) / Math.PI;
};

interface Tick {
  blend: number;
  /** The camera in the hand: its middle, its lens, its up. */
  p: Vec3;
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
      holds[holds.length - 1]!.ticks.push({ blend: h.gripBlend, p: rot(qConj(h.wrist.q as Quat), sub(c.p as Vec3, h.wrist.p as Vec3)), lens: rot(q, [0, 0, 1]), up: rot(q, [0, 1, 0]) });
    }
    held = h.holds === thing;
  }
  expect(hands.skipped).toEqual([]);
  return holds;
};
const show = (side: HandSide) => (): ScriptStep[] => [{ do: "show", hand: side, seconds: 2 }];
/** Of one hold: how far the lens lies from the hand's +x across the up once the grip is whole, the up's greatest move, the turn from the first held tick to the last, the greatest step of a tick and the greatest step back. */
const read = (hold: Hold) => {
  const first = hold.ticks[0]!;
  const whole = hold.ticks.filter((t) => t.blend === 1);
  let lens = 0;
  let up = 0;
  let most = 0;
  let back = 0;
  const all = about(first.lens, hold.ticks[hold.ticks.length - 1]!.lens, first.up);
  for (const t of whole) lens = Math.max(lens, Math.abs(about(t.lens, [1, 0, 0], t.up)));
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

describe("a camera whose hold a script names turns in the hand until its lens lies across it (rulings B5342, B5363)", () => {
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
      const full = about(kept[0]!.ticks[0]!.lens, [1, 0, 0], kept[0]!.ticks[0]!.up);
      for (let i = 0; i < n; i++) {
        const t = turned[0]!.ticks[i]!;
        const was = kept[0]!.ticks[i]!;
        middle = Math.max(middle, dist(t.p, was.p) * 1000);
        off = Math.max(off, Math.abs(about(was.lens, t.lens, was.up) - full * smooth(t.blend)));
      }
      console.log(
        `seed ${seed}, right: held ${r.held} ticks (${r.whole} with the grip whole); the lens from the hand's +x across the up ${r.lens.toFixed(3)} deg at the most; the up's move ${r.up.toFixed(4)} deg; the turn from the first held tick ${r.all.toFixed(2)} deg, the greatest step of a tick ${r.most.toFixed(3)} deg, the greatest step back ${r.back.toFixed(4)}; the whole turn by the hold without the field ${full.toFixed(2)} deg, off the blend's own share of it ${off.toFixed(4)} deg at the most; the middle against the hold without the field ${middle.toFixed(4)} mm over ${n} ticks. ` +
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
    const r = read(turned[0]!);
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
    console.log(`taken again: the first hold's turn ${a.all.toFixed(2)} deg, the second hold's ${b.all.toFixed(2)} deg; the lens from the hand's +x at the second ${b.lens.toFixed(3)} deg`);
    expect(Math.abs(b.all)).toBeLessThanOrEqual(AGAIN_DEG);
    expect(b.lens).toBeLessThanOrEqual(LENS_DEG);
  });
});
