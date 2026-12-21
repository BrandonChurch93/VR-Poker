// THE DICE AS A PAIR: taken up together, thrown together, read when they lie (the lead's B8051, B8055 and both
// B8056, Dec 15, 2026). Faces: dieface.ts. The tumble on the felt: things.ts (stepOne, a thrown die).
//
// WHAT THE CORE READS (the lead's B8055, the fields as he ruled them):
//   - `data.pair`, a string, the same on both dice of a pair and on no other pair: "dice" for the house's two
//     (dice.0, dice.1), the buy's own id (`data.bought`) for the two of a bought order.
//   - `data.throwTick`, the tick a hand let the die go as a throw (faster than DICE.throwSpeed). Two dice let
//     go by one hand on one tick carry the same number. A die set down, sent to a place, nudged, jolted or
//     served carries none.
//   - `data.face`, 1 to 6, on every die that lies still in no hand; absent while it is held or thrown.
//   - `data.restTick`, the tick a thrown die came to lie; and on that tick one row
//     { what: "activity", cue: "die.rest", id, at, speed: 0, on: <what it lies on: "felt", "rail", "floor" ...> }.
//     Once a throw. A die brought back by a man's hand after a throw (off the table) says none.
//
// THE PAIR IN ONE HAND. A hand holds one thing (world.hands.<side>.holds). The hand that takes a die takes its
// pair's other die with it when that one lies in no hand within DICE.pairNearM of it: the second is held
// beside the first (`data.with` = the first's id, `heldBy` the same hand), goes where the first goes, and is
// let go on the tick the first is: thrown, both with the hand's speed, the second a little away from the first
// and with its own spin; set down or sent to a place, the second beside it. A die of another pair is never taken along.
import type { HandInput, HandSide, Quat, ShopSlice, Thing, ThingsSlice, Vec3 } from "../../core/world";
import { pathEnd } from "./cards";
import { gripFor, turnInto } from "../../hands/grips";
import { qConj } from "../../hands/math";
import { hyp2, hyp3 } from "./hyp";
import { kindOf, qAxis, qMul, qTurn, qUnit, yawOf } from "./kinds";
import { dieFaceOf, dieSnap } from "./dieface";
import { groundAt, letFly, sanitizeSpin, wake } from "./things";
import { freePlaceNear, releaseTo } from "./queries";

export const DICE = {
  /** The pair's other die is taken along when its middle is this near the taken die's (level), metres. */
  pairNearM: 0.06,
  /** Let go faster than this a die is thrown, metres a second. Slower it is set down. */
  throwSpeed: 0.25,
  /** Distance along a lateral face normal, metres (16 mm dice, 1 mm apart). */
  besideM: 0.017,
  /** A thrown die is given this much spin for each metre a second of its speed where the hand gave less, radians a second. */
  spinPerMps: 45,
  /** The second die leaves with the first's speed and this share of it more, away from the first. */
  apartOfSpeed: 0.08,
} as const;

const isDie = (t: Thing | undefined): t is Thing => Boolean(t && t.kind === "die" && t.data);
const byId = (things: ThingsSlice, id: string): Thing | undefined => things.list.find((t) => t && t.id === id);
export const pairOf = (t: Thing): string => (typeof t.data.pair === "string" ? t.data.pair : typeof t.data.bought === "string" ? t.data.bought : "dice");

type DeliveryGrip = {
  tick: number;
  shop: Readonly<ShopSlice>;
  otherHold: string | null;
  otherInput?: HandInput;
  otherClose?: string;
};

// The purchase is booked one table step before both dice are laid.
// Only their common last serve sample counts as lying together.
const finishingPair = (t: Thing, g: Thing, grip: DeliveryGrip): boolean => {
  const { shop, tick, otherHold, otherInput, otherClose } = grip;
  const uid = t.data.bought;
  if (typeof uid !== "string" || g.data.bought !== uid || pairOf(t) !== uid ||
      g.id === otherHold || g.id === otherInput?.holds || g.id === otherInput?.pendingPickup ||
      g.id === otherClose || shop.takeOff?.thing === g.id) return false;
  const arriving = (d: Thing) => d.where === "air" && d.owner === "You" && d.data.item === "dice" &&
    d.data.orderOf === 2 && (d.data.orderN === 0 ? d.id === uid : d.data.orderN === 1 && d.id === uid + ".2") &&
    d.data.path === true && d.data.pathThen !== "away" && d.data.takeSince == null && pathEnd(d) === tick;
  return arriving(t) && arriving(g) && t.data.orderN !== g.data.orderN &&
    shop.bought.some(b => b.uid === uid && b.item === "dice" && b.tick === tick);
};

/** The pair's other die lying in no hand within reach of this one, before a hand takes this one. The nearest; null when none. */
export const dieMateNear = (things: ThingsSlice, id: string, grip?: DeliveryGrip): Thing | null => {
  const t = byId(things, id);
  if (!isDie(t) || t.heldBy !== null) return null;
  let best: Thing | null = null;
  let least: number = DICE.pairNearM;
  for (const g of things.list) {
    if (!isDie(g) || g === t || g.heldBy !== null || typeof g.data.takeSince === "number") continue;
    if (pairOf(g) !== pairOf(t)) continue;
    const lying = (g.where === "table" || g.where === "floor") && g.data.path !== true;
    if (!lying && !(grip && finishingPair(t, g, grip))) continue;
    const d = hyp2(g.p[0] - t.p[0], g.p[2] - t.p[2]);
    if (d < least && Math.abs(g.p[1] - t.p[1]) < DICE.pairNearM) {
      least = d;
      best = g;
    }
  }
  return best;
};

/** The die a hand holds beside `id`. */
const mateHeld = (things: ThingsSlice, id: string): Thing | null => {
  for (const g of things.list) if (isDie(g) && g.data.with === id && g.heldBy !== null && g.where === "hand") return g;
  return null;
};
const QUARTER = qAxis([0, 0, 1], Math.PI / 2);
// B15011. The authored pinch closes on +/-Y; its X lies across the pads.
// The nearest equivalent cube turn can put ANY numbered face between the
// fingers. Convert that lateral axis to the chosen cube frame once at pickup,
// not from a moving wrist during closure. Keep +X when already lateral;
// otherwise use the side away from the middle finger, mirrored by hand.
// Store only a non-default signed axis (2 = +Y, -3 = -Z, etc.) on the mate.
const lateralFace = (first: Thing, side: HandSide, from: Quat): number => {
  const half = kindOf("die").size[0] / 2;
  const shape = { ...first, radius: half, halfHeight: half, flat: false };
  const grip = gripFor(side, shape);
  const target = turnInto(shape, from, grip.thingInHand.q, grip.padsAt);
  const lateral = qTurn(qConj(target), qTurn(grip.thingInHand.q, [side === "right" ? 1 : -1, 0, 0]));
  // Cube symmetries are signed permutations; only one component is nonzero.
  if (Math.abs(lateral[0]) > 0.5) return 1;
  return Math.abs(lateral[1]) > 0.5 ? Math.sign(lateral[1]) * 2 : Math.sign(lateral[2]) * 3;
};
const beside = (first: Thing, mate: Thing): void => {
  const face = mate.data.besideFace;
  const local: Vec3 = [DICE.besideM, 0, 0];
  if (typeof face === "number") {
    local[0] = 0;
    local[Math.abs(face) - 1] = Math.sign(face) * DICE.besideM;
  }
  const off = qTurn(first.q, local);
  mate.p = [first.p[0] + off[0], first.p[1] + off[1], first.p[2] + off[2]];
  mate.q = qUnit(qMul(first.q, QUARTER));
  mate.v = [0, 0, 0];
  mate.w = [0, 0, 0];
};

/** The hand `side` has just taken the die `id`: `mate` (dieMateNear, asked before the take) comes with it. */
export const takeMateAlong = (things: ThingsSlice, id: string, mate: Thing | null, side: HandSide, from?: Quat): void => {
  const t = byId(things, id);
  if (!isDie(t) || t.heldBy !== side) return;
  for (const k of ["face", "restTick", "throwTick", "pairLaunchTick", "thrown", "with", "besideFace"]) delete t.data[k];
  if (!mate || mate.heldBy !== null) return;
  mate.heldBy = side;
  mate.where = "hand";
  mate.data.path = false;
  mate.data.with = id;
  const face = from ? lateralFace(t, side, from) : 1;
  if (face === 1) delete mate.data.besideFace;
  else mate.data.besideFace = face;
  for (const k of ["face", "restTick", "throwTick", "pairLaunchTick", "thrown", "leftTable"]) delete mate.data[k];
  wake(mate);
  beside(t, mate);
};

/** After the hand has carried `id` on this tick: the die held beside it goes with it. One taken by the other hand since is no longer beside it. */
export const carryMate = (things: ThingsSlice, id: string): void => {
  const t = byId(things, id);
  if (!isDie(t) || t.heldBy === null) return;
  const mate = mateHeld(things, id);
  if (!mate) return;
  if (mate.heldBy !== t.heldBy) {
    delete mate.data.with;
    delete mate.data.besideFace;
    return;
  }
  beside(t, mate);
};

/** What a hand held beside `id`, asked before `id` is let go (the let-go clears who holds it). */
export const mateToLetGo = (things: ThingsSlice, id: string, side: HandSide): Thing | null => {
  const t = byId(things, id);
  if (!isDie(t)) return null;
  const mate = mateHeld(things, id);
  return mate && mate.heldBy === side ? mate : null;
};

const spinFor = (v: Vec3, w: Vec3, turn: number): Vec3 => {
  const speed = hyp3(v[0], v[1], v[2]);
  const want = DICE.spinPerMps * speed;
  if (hyp3(w[0], w[1], w[2]) >= want) return sanitizeSpin(w);
  // Forward over its own leading edge, and about the upright too, so that every face can come up.
  const level = hyp2(v[0], v[2]);
  const fx = level > 1e-6 ? v[0] / level : 0;
  const fz = level > 1e-6 ? v[2] / level : 1;
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  return sanitizeSpin([w[0] + (fz * c + fx * s) * want * 0.8, w[1] + want * 0.6 * (turn === 0 ? 1 : -1), w[2] + (-fx * c + fz * s) * want * 0.8]);
};

/**
 * The hand has let the die `id` go on this tick (index.ts, after release or releaseTo). `sent` is the place it
 * was sent to, if it was; `v` and `w` the hand's speed and spin. A die in the air faster than DICE.throwSpeed
 * is thrown: marked, and given spin where the hand gave little. The die held beside it is let go with it.
 */
export const dieLetGo = (things: ThingsSlice, id: string, mate: Thing | null, sent: readonly [number, number] | null, v: Vec3, w: Vec3, tick: number): void => {
  const t = byId(things, id);
  if (!isDie(t)) return;
  const speed = hyp3(v[0], v[1], v[2]);
  const thrown = !sent && t.heldBy === null && t.where === "air" && t.data.path !== true && speed > DICE.throwSpeed;
  if (thrown) {
    t.data.thrown = true;
    t.data.throwTick = tick;
    // Two hands can release on the same tick. The paid second die records
    // an explicit solo unless the same release actually launches its mate.
    if (typeof t.data.bought === "string" && t.id === t.data.bought + ".2") t.data.pairLaunchTick = false;
    t.w = spinFor(t.v, t.w, 0);
  }
  if (!mate || mate.heldBy === null) return;
  const besideIt = mate.data.with === id;
  delete mate.data.with;
  delete mate.data.besideFace;
  if (thrown) {
    // The second leaves with the first's speed and a little more away from the first, so the two part in the air.
    const ux = mate.p[0] - t.p[0];
    const uy = mate.p[1] - t.p[1];
    const uz = mate.p[2] - t.p[2];
    const un = hyp3(ux, uy, uz) || 1;
    const apart = DICE.apartOfSpeed * hyp3(t.v[0], t.v[1], t.v[2]);
    const mv: Vec3 = [t.v[0] + (ux / un) * apart, t.v[1] + (uy / un) * apart, t.v[2] + (uz / un) * apart];
    letFly(mate, mv, spinFor(mv, w, 1.1));
    mate.data.thrown = true;
    mate.data.throwTick = tick;
    const order = t.data.bought;
    if (typeof order === "string" && mate.data.bought === order) {
      const second = t.id === order ? mate : t;
      if (second.id === order + ".2" && (t.id === order || mate.id === order))
        second.data.pairLaunchTick = besideIt ? tick : false;
    }
    return;
  }
  // Set down or sent: the second goes to a free place beside the first's, or falls where the hand has it.
  // A PLACE OF ITS OWN (Dec 16, 2026). The place a hand is told for a die (freePlaceNear) is free for that die:
  // the one held beside it came down 17 mm on, in whatever stood there, and was pushed out of it onto the first.
  // MEASURED (tests/table.answertaken on stage 2a63d7962f, each of four seeds): 3 of 61 answered places, the
  // first die moved up to 8.8 mm and lay over the second's outline, 7.3 mm between their middles. Now the
  // second is asked its own place: where the hand has it (or beside the place sent to) when that is free,
  // else the nearest free one of the eight about the first's place; with none free, as before.
  const home: [number, number] = sent ? (freePlaceNear(things, id, sent) ?? [sent[0], sent[1]]) : [t.p[0], t.p[2]];
  const first: [number, number] = sent ? [home[0] + DICE.besideM + 0.005, home[1]] : [mate.p[0], mate.p[2]];
  const freeAt = (at: readonly [number, number]): boolean => {
    const a = freePlaceNear(things, mate.id, at);
    return a !== null && hyp2(a[0] - at[0], a[1] - at[1]) < 0.0005;
  };
  let place: [number, number] | null = freeAt(first) ? first : null;
  if (!place && groundAt(home[0], home[1]).name === "felt") {
    const yaw = sent ? 0 : yawOf(t.q);
    const c = Math.cos(yaw);
    const sn = Math.sin(yaw);
    const d = DICE.besideM + 0.005;
    for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
      const at: [number, number] = [home[0] + (ax * c + az * sn) * d, home[1] + (-ax * sn + az * c) * d];
      if (!freeAt(at)) continue;
      place = at;
      break;
    }
  }
  if (place && (sent || place !== first) && releaseTo(things, mate.id, place)) return;
  if (sent && !place && releaseTo(things, mate.id, first)) return;
  letFly(mate, [v[0], v[1], v[2]]);
};

/** One tick of the dice, after the free things have stepped: the pair's name, the face of each that lies, and a thrown die's rest. */
export const stepDice = (things: ThingsSlice, tick: number): void => {
  for (const t of things.list) {
    if (!isDie(t)) continue;
    if (typeof t.data.pair !== "string") t.data.pair = pairOf(t);
    if (t.heldBy !== null || t.where === "hand" || t.where === "man" || t.where === "away") {
      if ("face" in t.data) delete t.data.face;
      if (t.where !== "hand" && "thrown" in t.data) delete t.data.thrown;
      continue;
    }
    if (t.data.path === true) {
      // On a way (served, sent to a place, brought back): no throw comes to rest of it.
      if ("thrown" in t.data) delete t.data.thrown;
      if ("face" in t.data) delete t.data.face;
      continue;
    }
    if (!t.asleep) {
      if (t.data.thrown === true && "face" in t.data) delete t.data.face;
      continue;
    }
    const face = dieFaceOf(t.q);
    if (t.data.face !== face) t.data.face = face;
    if (t.data.thrown === true) {
      delete t.data.thrown;
      t.data.restTick = tick;
      things.happened.push({ what: "activity", cue: "die.rest", id: t.id, at: [t.p[0], t.p[1], t.p[2]], speed: 0, on: typeof t.data.on === "string" ? t.data.on : t.where });
    }
  }
};
export { dieFaceOf, dieSnap };
