// A SHORT POUR FOR A MAN BY THE PLAYER'S REAL RIGHT HAND, FOR TESTS (the lead's B11473 and B11489, Dec 18, 2026:
// "a minimal portable TEST-only diff or helper for the seed 8 pour, with deterministic real wrist commands ...
// Never synthetic dispatch, no edits to runtime").
//
// WHAT IT IS. A source of the hands' inputs laid on a started night. From the tick `fromTick` the hands' own
// scripted source (src/hands/sources/scripted.ts) takes the whiskey bottle with the right hand; then the wrist's
// place and turn are written tick by tick, as tests/sound.realhands.test.ts leads it (its pourByHand: the bottle's
// mouth brought over the man's glass by no more than 20 mm a tick, the hand turned to lean it, turned back); then
// the wrist goes back the way it came, the scripted source puts the bottle down where it stood and rests the hand.
// WHAT IT IS NOT. It hands the game no move, presses nothing, emits nothing and writes nothing of the table's, the
// game's, the talk's or the faces'. The table's own step says "pour.for", src/core/activity.ts makes the player's
// move of it, the game emits drink_poured_for. No clock is read; the only random drawn is the hands' own seeded
// stream of the night (the scripted source's little waits), so the same seed gives the same wrists.
// The lean is held `holdTicks` ticks. MEASURED Dec 18, 2026 (seeds 3 and 8): held 35, the table says pour.for 292
// ticks after `fromTick` and no pour.overfill; held 200 it says pour.overfill 90 to 102 ticks after pour.for.
import type { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Quat, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { GLASS_ID } from "../src/scenes/table/glasshold";
import { mouthPointOf, rimOf } from "../src/scenes/table/pour";

type V3 = [number, number, number];
type Night = ReturnType<typeof startNight>;

/** The hand's own numbers, all in one place. Ticks of the night's clock; metres; degrees. None is the game's. */
export const POUR_HAND = {
  bottle: "whiskey_bottle",
  /** Ticks left to the scripted source to take the bottle (tests/sound.realhands.test.ts plays 150). */
  takeTicks: 150,
  /** Ticks the upright bottle is carried till its mouth is high over the glass. */
  carryTicks: 70,
  /** Ticks over which the hand turns to the lean while the mouth comes down, and ticks to turn back. */
  leanTicks: 50,
  standTicks: 40,
  leanDeg: -95,
  /** The mouth's height over the glass's rim: carried at, and poured from. */
  highM: 0.4,
  lowM: 0.1,
  /** The most a led point moves in one tick. */
  stepMostM: 0.02,
} as const;

export interface PourByHand {
  /** The first tick the right hand was seen holding the bottle; null till then. */
  tookOn: number | null;
  /** The tick the lean began to be led, and the tick the wrist was back and the bottle given to the put. */
  ledFrom: number | null;
  putFrom: number | null;
  /** The first tick, after the put began, on which the right hand was seen holding nothing. */
  letGoOn: number | null;
  /** Every row the table said of the bottle, as "cue on whom@tick" (the tick it was read on: one after its step). */
  cues: string[];
}

const qmul = (a: Quat, b: Quat): Quat => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
/** A turn about the room's z (the way across the player): a bottle upright in the hand leans to his side. */
const leanZ = (rad: number): Quat => [0, 0, Math.sin(rad / 2), Math.cos(rad / 2)];
/** One step of a wrist at `p` that brings the point `now` toward `to`, by no more than the hand's step. */
const toward = (p: V3, now: readonly number[], to: readonly number[]): V3 => {
  const d: V3 = [to[0]! - now[0]!, to[1]! - now[1]!, to[2]! - now[2]!];
  const len = Math.hypot(d[0], d[1], d[2]);
  const k = len > POUR_HAND.stepMostM ? POUR_HAND.stepMostM / len : 1;
  return [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
};

/**
 * Lays the pouring hand on `night` (its source of inputs is replaced; call it once, before the night is stepped
 * past `fromTick`). Returns what the hand did, filled in as the night is stepped. Throws, on the tick it is seen,
 * if the hand does not hold the bottle when the take's ticks are over or the man's glass is not on the table's list.
 */
export const pourForByHand = (night: Night, plan: { man: keyof typeof GLASS_ID; fromTick: number; holdTicks: number }): PourByHand => {
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  const did: PourByHand = { tookOn: null, ledFrom: null, putFrom: null, letGoOn: null, cues: [] };
  const H = POUR_HAND;
  const ledTicks = H.carryTicks + H.leanTicks + plan.holdTicks + H.standTicks;
  let home: V3 | null = null;
  let stood: [number, number] | null = null;
  let q0: Quat | null = null;
  let qHome: Quat | null = null;
  let p: V3 = [0, 0, 0];
  let back = false;
  /** How far the hand is turned to the lean, 0 to 1, on the `i`th led tick. */
  const shareOf = (i: number): number => {
    if (i < H.carryTicks) return 0;
    if (i < H.carryTicks + H.leanTicks) return (i - H.carryTicks + 1) / H.leanTicks;
    if (i < H.carryTicks + H.leanTicks + plan.holdTicks) return 1;
    return Math.max(0, 1 - (i - H.carryTicks - H.leanTicks - plan.holdTicks + 1) / H.standTicks);
  };
  const closed = (inputs: Inputs, q: Quat) => {
    const hand = inputs.hands.right;
    hand.wrist = { p: [p[0], p[1], p[2]], q };
    hand.curl = [1, 1, 1, 1, 1];
    hand.pinch = 1;
  };
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, world: Readonly<World>): Inputs {
      const k = tick - plan.fromTick;
      if (k === 0) {
        const b = tablePort.shape(world, H.bottle);
        if (!b) throw new Error(`pourForByHand: no ${H.bottle} on the table on tick ${tick}`);
        stood = [b.p[0], b.p[2]];
        hands.add([{ do: "take", hand: "right", thing: H.bottle }]);
      }
      // The way back is done: the scripted source, whose own hand stands where the take left it, puts the bottle
      // down where it stood and rests the hand. Asked before its inputs of this tick are read, once.
      if (back && did.putFrom === null) {
        did.putFrom = tick;
        hands.add([{ do: "put", hand: "right", at: stood! }, { do: "rest", hand: "right" }]);
      }
      const inputs = (hands as unknown as { at(tick: number, world: Readonly<World>): Inputs }).at(tick, world);
      for (const h of world.things.happened as unknown as Array<Record<string, unknown>>) if (h.what === "activity" && h.id === H.bottle) did.cues.push(`${String(h.cue)} on ${String(h.on)}@${tick}`);
      if (k >= 0 && did.tookOn === null && world.hands.right.holds === H.bottle) did.tookOn = tick;
      if (did.putFrom !== null && did.letGoOn === null && world.hands.right.holds === null) did.letGoOn = tick;
      if (k < H.takeTicks || did.putFrom !== null) return inputs;
      if (k === H.takeTicks) {
        if (world.hands.right.holds !== H.bottle) throw new Error(`pourForByHand: ${H.takeTicks} ticks after ${plan.fromTick} the right hand holds ${String(world.hands.right.holds)}, not ${H.bottle}`);
        q0 = [...world.hands.right.wrist.q] as Quat;
        p = [...world.hands.right.wrist.p] as V3;
        // Where the scripted source's own hand stands, and how it is turned: the way back ends there.
        home = [...inputs.hands.right.wrist.p] as V3;
        qHome = [...inputs.hands.right.wrist.q] as Quat;
        did.ledFrom = tick;
      }
      const i = k - H.takeTicks;
      if (i < ledTicks) {
        // The pour: the bottle's mouth led over the glass's rim, the hand turned by the lean's share.
        const glass = world.things.list.find((t) => t.id === GLASS_ID[plan.man]);
        const bottle = world.things.list.find((t) => t.id === H.bottle);
        if (!glass || !bottle) throw new Error(`pourForByHand: ${GLASS_ID[plan.man]} or ${H.bottle} is not on the table's list on tick ${tick}`);
        const share = shareOf(i);
        const rim = rimOf(glass);
        p = toward(p, mouthPointOf(bottle), [rim[0], rim[1] + H.highM + (H.lowM - H.highM) * share, rim[2]]);
        closed(inputs, qmul(leanZ(((H.leanDeg * Math.PI) / 180) * share), q0!));
        return inputs;
      }
      // The way back: the wrist led to where the take left it, the bottle upright, by no more than the hand's step.
      p = toward(p, p, home!);
      closed(inputs, qHome!);
      if (Math.hypot(p[0] - home![0], p[1] - home![1], p[2] - home![2]) < 1e-9) back = true;
      return inputs;
    },
  } as unknown as InputSource);
  return did;
};
