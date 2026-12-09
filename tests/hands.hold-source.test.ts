// WHO NAMES A HOLD (the lead's B5363 B (2), (3)).
//
// The hands' system could not tell a scripted hand's hold from a mouse's: both name the thing in `HandInput.holds`,
// and `HandInput` carried no word of the source. ONE optional field in `HandInput` (src/core/world.ts) names the
// script as the source of a hold. A scripted hand's hold carries it; a mouse's, a controller's and a tracked hand's
// do not. Left out, the hands' system does with a hold what it did before the field was.
//
// THE ROWS, each read on the source's own inputs, tick by tick, while the hand takes a set of keys off the felt:
//   (S1) a scripted hand: the field stands, true, on every tick its input names a hold, and on no other tick
//   (S2) a scripted hand that gives fingers only (no named hold): the field stands on no tick
//   (S3) a mouse's hand: its input names the hold on one tick or more, and the field stands on no tick
//   (S4) a controller's hand that shuts on the keys: the hands' system holds them, and the field stands on no tick
//   (S5) a tracked hand's input, made from joints: no named hold and no field
//
// WHAT READS THE FIELD (ruling B5363 B (4)): a hand that holds by the fist draws its index and thumb by the input's
// own pinch (the one line of a306e2a7, for the press on a held camera) only when the hold carries the field. On
// night.later, the camera bought by the shop's own press and held settled in the right hand, the input's pinch is
// set to PRESS for PRESS_TICKS:
//   (S6) the hold as the script gives it (the field stands): the drawn pinch rises to PRESS
//   (S7) the same hold with the field taken off the input (a source that names its hold and is no script, as a
//        mouse's does): the drawn pinch stays what the grip gives, to the last number
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandInput, HandSide, Inputs, InputSource, World } from "../src/core/world";
import { handsBench, type Bench } from "../src/hands/bench";
import { rot, sub } from "../src/hands/math";
import { GRIP_TO_WRIST, controllerHands, type ControllersFrame } from "../src/hands/sources/controllers";
import { mouseHands } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { trackedHand } from "../src/hands/sources/tracked";
import { tablePort } from "../src/hands/table-port";

/** The field's name in `HandInput`. */
const FIELD = "byScript";
const SEED = 5;
const KEYS_AT: [number, number] = [0.2, 0.42];
const hz = config.clock.tickHz;
const SIDES: HandSide[] = ["left", "right"];

const fieldOf = (h: HandInput): unknown => (h as unknown as Record<string, unknown>)[FIELD];
const hasField = (h: HandInput): boolean => FIELD in (h as unknown as Record<string, unknown>);

interface Seen {
  /** Ticks on which a hand's input names a hold. */
  named: number;
  /** Of those, the ticks on which the field stands and is true. */
  namedWithField: number;
  /** Ticks on which a hand's input names no hold and the field stands all the same. */
  fieldAlone: number;
  /** Ticks on which the hands' system holds the keys. */
  held: number;
  /** Of those, the ticks on which the holding hand's input carries the field. */
  heldWithField: number;
}
const watch = (bench: Bench, source: InputSource, ticks: number, until?: (w: World, n: number) => boolean): Seen => {
  const seen: Seen = { named: 0, namedWithField: 0, fieldAlone: 0, held: 0, heldWithField: 0 };
  let last: Inputs | null = null;
  bench.engine.setSource({ name: source.name, at: (tick, world) => (last = source.at(tick, world)) });
  for (let i = 0; i < ticks; i++) {
    const world = bench.tick();
    for (const side of SIDES) {
      const h = last!.hands[side];
      if (typeof h.holds === "string") {
        seen.named++;
        if (fieldOf(h) === true) seen.namedWithField++;
      } else if (hasField(h)) seen.fieldAlone++;
      if (world.hands[side].holds === KEYS) {
        seen.held++;
        if (hasField(h)) seen.heldWithField++;
      }
    }
    if (until?.(world, i)) break;
  }
  return seen;
};
/** The keys' own name on the bench's table. */
let KEYS = "";
const benchWithKeys = (): Bench => {
  const bench = handsBench({ seed: SEED });
  KEYS = bench.table.put(bench.world, "keys", KEYS_AT[0], KEYS_AT[1], {}, "You").id;
  return bench;
};
const say = (name: string, s: Seen) =>
  console.log(`${name}: ticks with a named hold ${s.named}, of them with the field ${s.namedWithField}; ticks with the field and no named hold ${s.fieldAlone}; ticks the hand holds the keys ${s.held}, of them with the field ${s.heldWithField}`);

describe("one field in HandInput names the script as the source of a hold (ruling B5363)", () => {
  it("(S1) a scripted hand's named hold carries the field on every tick, and no other tick does", () => {
    const bench = benchWithKeys();
    const hands = scriptedHands(config, bench.table.port, bench.engine.ctx.random, [{ do: "take", hand: "right", thing: KEYS }, { do: "show", hand: "right", seconds: 1 }]);
    const s = watch(bench, hands, 6 * hz);
    say("scripted", s);
    expect(s.held).toBeGreaterThan(hz / 2);
    expect(s.named).toBeGreaterThan(hz / 2);
    expect(s.namedWithField).toBe(s.named);
    expect(s.fieldAlone).toBe(0);
  });

  it("(S2) a scripted hand that gives fingers only carries no field", () => {
    const bench = benchWithKeys();
    const hands = scriptedHands(config, bench.table.port, bench.engine.ctx.random, [{ do: "take", hand: "right", thing: KEYS }, { do: "show", hand: "right", seconds: 1 }], { fingersOnly: true });
    const s = watch(bench, hands, 6 * hz);
    say("scripted, fingers only", s);
    expect(s.named).toBe(0);
    expect(s.fieldAlone).toBe(0);
    expect(s.heldWithField).toBe(0);
  });

  it("(S3) a mouse's hand names its hold and carries no field", () => {
    const bench = benchWithKeys();
    bench.world.ui.screen = "seated";
    const mouse = mouseHands(config, bench.table.port);
    let x = 0;
    let y = -0.2;
    const s = watch(bench, mouse, 8 * hz, (world, i) => {
      // the pointer glides to the keys in 0.4 s, rests 0.25 s, then the button goes down and stays down
      const n = Math.round(0.4 * hz);
      if (i < n) {
        const at = mouse.screenOf(bench.table.port.shape(world, KEYS)!.p)!;
        const u = (i + 1) / n;
        const e = u * u * (3 - 2 * u);
        x = x + (at[0] - x) * e;
        y = y + (at[1] - y) * e;
        mouse.push(world.tick, { type: "move", x, y });
      }
      if (i === n + Math.round(0.25 * hz)) mouse.push(world.tick, { type: "down" });
      return false;
    });
    say("mouse", s);
    expect(s.held).toBeGreaterThan(hz / 2);
    expect(s.named).toBeGreaterThan(hz / 2);
    expect(s.namedWithField).toBe(0);
    expect(s.fieldAlone).toBe(0);
    expect(s.heldWithField).toBe(0);
  });

  it("(S4) a controller's hand that shuts on the keys holds them and carries no field", () => {
    // the controller's frames are a scripted hand's own way to the keys, given as a grip, a trigger and a squeeze
    const way = benchWithKeys();
    const script = scriptedHands(config, way.table.port, way.engine.ctx.random, [{ do: "take", hand: "right", thing: KEYS }, { do: "show", hand: "right", seconds: 1 }], { fingersOnly: true });
    const frames: ControllersFrame[] = [];
    const first: Inputs[] = [];
    way.engine.setSource({
      name: "scripted",
      at(tick, world) {
        const inputs = script.at(tick, world);
        if (first.length === 0) first.push(inputs);
        const of = (side: HandSide) => {
          const h = inputs.hands[side];
          return { grip: { p: sub(h.wrist.p, rot(h.wrist.q, GRIP_TO_WRIST)), q: h.wrist.q }, trigger: h.pinch, squeeze: Math.max(0, Math.min(1, (h.curl[2] - 0.3) / 0.65)) };
        };
        frames.push({ head: inputs.head, left: of("left"), right: of("right") });
        return inputs;
      },
    });
    for (let i = 0; i < 6 * hz; i++) way.tick();

    const bench = benchWithKeys();
    let n = 0;
    const controllers = controllerHands(() => frames[Math.min(n++, frames.length - 1)]!, first[0]!);
    const s = watch(bench, controllers, frames.length);
    say("controllers", s);
    expect(s.held).toBeGreaterThan(hz / 2);
    expect(s.named).toBe(0);
    expect(s.fieldAlone).toBe(0);
    expect(s.heldWithField).toBe(0);
  });

  it("(S5) a tracked hand's input names no hold and carries no field", () => {
    const bench = benchWithKeys();
    const script = scriptedHands(config, bench.table.port, bench.engine.ctx.random, [{ do: "take", hand: "right", thing: KEYS }], { fingersOnly: true });
    let made = 0;
    for (let i = 0; i < 3 * hz; i++) {
      const inputs = script.at(bench.world.tick, bench.world);
      for (const side of SIDES) {
        const h = trackedHand(side, inputs.hands[side].joints, inputs.hands[side]);
        expect(h.tracked).toBe(true);
        expect("holds" in h).toBe(false);
        expect(hasField(h)).toBe(false);
        made++;
      }
      bench.tick();
    }
    console.log(`tracked: ${made} inputs made from joints, with a named hold 0, with the field 0`);
  });

  /** The input's pinch of the press, and for how many ticks. */
  const PRESS = 0.7;
  const PRESS_TICKS = 30;
  /** The bought camera held settled in the right hand; then the input's pinch is PRESS, with the field or without. */
  const pressHeld = (withField: boolean) => {
    const run = startNight({ preset: "night.later", seed: 1987 });
    const world = run.engine.world;
    const hands = scriptedHands(config, tablePort, run.engine.ctx.random, []);
    let n = 0;
    let pressFrom = -1;
    let carried = 0;
    run.setSource({
      name: "scripted",
      at(tick, w) {
        const inputs = hands.at(tick, w);
        if (n === 30) inputs.presses.push("shop.buy:camera");
        n++;
        if (pressFrom >= 0 && n > pressFrom && n <= pressFrom + PRESS_TICKS) {
          const h = { ...inputs.hands.right, pinch: PRESS };
          if (hasField(h)) carried++;
          if (!withField) delete (h as unknown as Record<string, unknown>)[FIELD];
          return { ...inputs, hands: { ...inputs.hands, right: h } };
        }
        return inputs;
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
    hands.add([{ do: "take", hand: "right", thing: thing! }, { do: "show", hand: "right", seconds: 3 }]);
    for (let i = 0; i < 1500 && !(world.hands.right.holds === thing && world.hands.right.gripBlend === 1); i++) run.engine.step(1);
    expect(world.hands.right.holds).toBe(thing);
    run.engine.step(10);
    const grip = world.hands.right.grip;
    const settled = world.hands.right.pinch;
    pressFrom = n;
    let most = settled;
    let least = settled;
    for (let i = 0; i < PRESS_TICKS; i++) {
      run.engine.step(1);
      expect(world.hands.right.holds).toBe(thing);
      most = Math.max(most, world.hands.right.pinch);
      least = Math.min(least, world.hands.right.pinch);
    }
    return { grip, settled, most, least, carried };
  };

  it("(S6) a scripted hand's held fist draws the input's pinch", () => {
    const r = pressHeld(true);
    console.log(`with the field: grip ${r.grip}, the drawn pinch settled ${r.settled}, over ${PRESS_TICKS} ticks of input pinch ${PRESS}: ${r.least} to ${r.most}; ticks the script's input carried the field ${r.carried}`);
    expect(r.carried).toBe(PRESS_TICKS);
    expect(r.most).toBeCloseTo(PRESS, 6);
  });

  it("(S7) the same hold without the field draws the grip's own pinch and no more", () => {
    const r = pressHeld(false);
    console.log(`without the field: grip ${r.grip}, the drawn pinch settled ${r.settled}, over ${PRESS_TICKS} ticks of input pinch ${PRESS}: ${r.least} to ${r.most}; ticks the script's input carried the field ${r.carried}`);
    expect(r.carried).toBe(PRESS_TICKS);
    expect(r.most).toBe(r.settled);
    expect(r.least).toBe(r.settled);
  });
});
