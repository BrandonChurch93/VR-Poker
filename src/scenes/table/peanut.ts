// PEANUTS (the lead's B2817 (3), Dec 7, 2026: "No peanut exists as a thing. A thing of kind peanut when an
// empty hand closes in a bowl; it can be eaten, thrown and dropped in a man's glass, and a landed row says
// whose glass. Rows first.").
//
// The rows are tests/table.peanut.test.ts. What is here:
//   MADE: on the tick an empty hand of the player's closes (a pinch or a fist, by the hands' own numbers) with
//     its grip point in the opening of a bowl of peanuts that stands free, one thing of kind "peanut" is made
//     at the grip point. One a closing: none again until that hand has opened. A bowl the player's other
//     hand holds serves as one that stands.
//   HELD AND THROWN: as any thing (queries.ts, hold, carry, release); nothing of the peanut's own.
//   IN A GLASS: a free peanut that comes down inside the mouth of a glass standing on the table is in the
//     drink: a "landed" row whose `on` is the glass's id ("glass.Vince"), the glass counts it
//     (`data.peanuts`), and the peanut is away.
//   EATEN: a peanut in the player's hand that comes within `mouthM` of his mouth is away; it is counted
//     (`world.things.made["peanut.eaten"]`) and the thing keeps the tick (`data.eaten`).
//   NO MORE THAN `most` lie about: one more made, and the oldest lying free is away.
import { config } from "../../core/config";
import { HAND_SIDES, type HandState, type Inputs, type Thing, type ThingsSlice, type Vec3, type World } from "../../core/world";
import type { ClockNumbers } from "../../core/tick";
import { handsTuning } from "../../hands/tuning";
import { hyp2, hyp3 } from "./hyp";
import { qTurn } from "./kinds";
import { fanAimIn } from "./fanhold";
import { glassAimOf } from "./glasshold";
import { drawnOnMove } from "./onmove";
import { gripPointOf, sayGrabbed } from "./queries";
import { SIM, clampInRoom, groundAt, halfOf, letFly, makeThing, radiusOf, tipped, wake } from "./things";

/** The numbers. Lengths in metres. */
export const PEANUT = {
  /** The hand's grip point is in the bowl: this near the bowl's axis, and from its underside to this far over its top. */
  inBowlM: 0.06,
  overBowlM: 0.04,
  /** In a glass: this near the glass's axis (its 39 mm less the wall and some of the peanut), from its foot to this far over its rim. */
  inGlassM: 0.033,
  overGlassM: 0.03,
  /** The mouth is this far under the eyes, and a held peanut this near it is eaten. */
  mouthUnderEyesM: 0.09,
  mouthM: 0.1,
  /** No more than this many lie about. */
  most: 12,
} as const;

/** The player's mouth, room space: under his eyes (world.hands.head) by his head's own down. */
export const mouthOf = (world: Readonly<World>): Vec3 => {
  const { p, q } = world.hands.head;
  const [x, y, z, w] = q;
  // his head's own -y, turned by q
  const d: Vec3 = [-2 * (x * y - w * z), -(1 - 2 * (x * x + z * z)), -2 * (y * z + w * x)];
  const u = PEANUT.mouthUnderEyesM;
  return [p[0] + d[0] * u, p[1] + d[1] * u, p[2] + d[2] * u];
};

/** The peanuts that are not away, oldest first. */
export const peanutsOf = (things: Readonly<ThingsSlice>): Thing[] => things.list.filter((t) => t && t.kind === "peanut" && t.where !== "away");

/** The hand is closed: a pinch or a fist, by the hands' own numbers (src/hands/system.ts, isClosed). */
const closed = (h: Readonly<HandState>): boolean => h.pinch >= handsTuning.grabPinch || (h.curl[2] + h.curl[3] + h.curl[4]) / 3 >= handsTuning.grabFist;

/** Stands free on its foot where a thing can come down into it: on a ground, in no hand, on no way, not over. */
const standsOpen = (g: Thing): boolean => g.where === "table" && g.heldBy === null && !g.data.path && typeof g.data.takeSince !== "number" && !tipped(g) && qTurn(g.q, [0, 1, 0])[1] >= 0.99;

/**
 * VINCE'S BOWL WHILE HE HOLDS IT OUT (vincebowl.ts; the lead's B8241, Dec 15, 2026: "confirm player can take a
 * nut while the offer is extended"): upright in his hand over the felt, in no hand of the player's. A hand that
 * closes in its opening has a peanut out of it, as out of a bowl that stands; the bowl stays in Vince's hand.
 */
const offered = (b: Thing): boolean => b.data.vinceBowl === true && b.data.path === true && b.where === "air" && b.heldBy === null && qTurn(b.q, [0, 1, 0])[1] >= 0.99;
/** Vince's held-out bowl whose opening the point is in, or null: for the hands' port, which gives a hand that closes there no bowl. */
export const offeredBowlAt = (things: ThingsSlice, at: Vec3): Thing | null => {
  const b = peanutBowlAt(things, at);
  return b && offered(b) ? b : null;
};

/**
 * The bowl whose opening the point is in, or null: a bowl that stands free, or one the player's OTHER hand
 * holds (`side` is the hand that reaches in). A held bowl is read in its own frame, so it may be held leaning.
 */
export const peanutBowlAt = (things: ThingsSlice, at: Vec3, side: string | null = null): Thing | null => {
  for (const b of things.list) {
    if (!b || b.kind !== "peanut_bowl" || b.where === "away") continue;
    const held = b.heldBy !== null && b.heldBy !== side;
    if (!held && !standsOpen(b) && !offered(b)) continue;
    const half = halfOf(b);
    const [x, y, z, w] = b.q;
    // the point in the bowl's own frame (q's inverse turn)
    const off = qTurn([-x, -y, -z, w], [at[0] - b.p[0], at[1] - b.p[1], at[2] - b.p[2]]);
    if (hyp2(off[0], off[2]) <= PEANUT.inBowlM && off[1] >= -half && off[1] <= half + PEANUT.overBowlM) return b;
  }
  return null;
};

const sendAway = (t: Thing): void => {
  t.heldBy = null;
  t.where = "away";
  t.v = [0, 0, 0];
  t.w = [0, 0, 0];
  t.asleep = true;
};

/** Keep the ones in either player's hand, including the men, out of the free pool. */
const roomForOne = (things: ThingsSlice): boolean => {
  const about = peanutsOf(things);
  for (let n = 0; about.length - n >= PEANUT.most; n++) {
    const oldest = about.find(t => t.heldBy === null && t.where !== "man" && t.where !== "away");
    if (!oldest) return false;
    sendAway(oldest);
  }
  return true;
};

/** Times are in whole body poses, never display frames. */
export const PEANUT_REPLY = { meet: 9, Vince: 17, Donnie: 18, recover: 11 } as const;
export const peanutMeet = (man: "Donnie" | "Vince"): Vec3 =>
  man === "Vince" ? [-0.54, 1.077, 0.165] : [0.58, 1.09, -0.15];
const blend = (a: Vec3, b: Vec3, t: number): Vec3 => {
  const u = Math.max(0, Math.min(1, t));
  const s = u * u * (3 - 2 * u);
  return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
};

/** After the shop accepts a hit, intercept it BEFORE the next free step. The
 * men's drawers use the same target, including in a seek to a single frame.
 * No special landing: ordinary collisions, glasses and a real bounce still apply. */
export const stepPeanutReplies = (world: World, tick: number, clock: ClockNumbers): void => {
  const things = world.things;
  const orders = world.shop?.peanutReplies;
  if (!orders && !things.peanutActs) return;
  const k = Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz));
  for (const r of orders ?? []) {
    if (r.tick !== tick - 1 || things.peanutActs?.some(a => a.man === r.man && !a.released)) continue;
    let nut = r.thing === null ? undefined : things.list.find(t => t.id === r.thing && t.kind === "peanut");
    if (nut && (nut.heldBy || nut.where === "man" || nut.where === "away" || nut.data.path)) continue;
    if (!nut) {
      if (r.man !== "Donnie" || !roomForOne(things)) continue;
      const palm = world.men.Donnie.handR;
      nut = makeThing(things, "peanut", palm?.every(Number.isFinite) ? palm : [0.56, 0.82, -0.16]);
    }
    nut.where = "man";
    nut.owner = r.man;
    nut.asleep = true;
    nut.v = [0, 0, 0];
    nut.w = [0, 0, 0];
    const g = world.men[r.man].gesture;
    const prior = g && !g.done && g.since != null && g.since <= tick + 1 ?
      { id: g.id, since: g.since, ...(g.fanCheck ? { fanCheck: g.fanCheck } : {}),
        ...(g.heatFan ? { heatFan: g.heatFan } : {}) } : null;
    (things.peanutActs ??= []).push({
      man: r.man, id: nut.id, since: tick + 1, from: [...nut.p], at: [...nut.p], released: false,
      ...(prior ? { prior } : {}),
    });
  }
  const acts = things.peanutActs;
  if (!acts) return;
  for (let i = acts.length - 1; i >= 0; i--) {
    const a = acts[i]!;
    const end = PEANUT_REPLY[a.man];
    // A step run for tick N produces the world drawn at N + 1.
    const step = Math.floor((tick + 1 - a.since) / k);
    if (a.released) {
      if (step >= end + PEANUT_REPLY.recover) acts.splice(i, 1);
      continue;
    }
    const nut = things.list.find(t => t.id === a.id);
    if (!nut || nut.where !== "man" || nut.owner !== a.man) {
      acts.splice(i, 1);
      continue;
    }
    if ((tick + 1 - a.since) % k !== 0) continue;
    const meet = peanutMeet(a.man);
    const after = (step - PEANUT_REPLY.meet) / (end - PEANUT_REPLY.meet);
    if (step <= PEANUT_REPLY.meet) {
      a.at = blend(a.from, meet, step / PEANUT_REPLY.meet);
    } else if (a.man === "Vince") {
      // Keep the knuckles in front of the cheek until the last two poses.
      const vince = world.men.Vince;
      const actual = vince.headDrawn?.next?.mouth ?? vince.headDrawn?.mouth ?? vince.mouth;
      const mouth: Vec3 = actual?.every(Number.isFinite) ? [...actual] : [-0.65, 1.17, 0.04];
      a.at = blend(meet, mouth, after);
    } else {
      // Draw back to his own shoulder, flick across the rail, open his hand.
      a.at = blend(meet, [0.41, 1.055, 0.058], after);
    }
    nut.p = [...a.at];
    if (step < end) continue;
    a.released = true;
    if (a.man === "Vince") {
      sendAway(nut);
      nut.data.eaten = tick;
      things.happened.push({ what: "eaten", id: nut.id, at: [...nut.p], speed: 0, on: "Vince" });
    } else {
      // Target the near half of the felt, never the player's head. Account
      // for the solver applying gravity before moving each substep.
      const x = 0.015, z = 0.33;
      const y = groundAt(x, z).y + halfOf(nut);
      const t = 0.44;
      const h = 1 / (clock.tickHz * clock.physicsSubsteps);
      nut.owner = null;
      letFly(nut, [(x - nut.p[0]) / t, (y - nut.p[1]) / t + SIM.gravity * (t + h) / 2, (z - nut.p[2]) / t], [2, 4, 3]);
    }
  }
  if (!acts.length) delete things.peanutActs;
};

/** Whether the hand was closed on the tick before is kept in the world, beside the counts (`made`): 1 closed, 0 open. */
const closedKey = (side: string): string => `peanut.closed.${side}`;

/** A fresh bowl (or one in an earlier take) is full. The opening stays an
 * opening even when empty: closing inside it must not grab the rim instead. */
export const peanutsLeft = (bowl: Readonly<Thing>, full = config.shop.peanutsPerBowl): number =>
  typeof bowl.data.peanutsLeft === "number" ? bowl.data.peanutsLeft : full;

/** One tick of the peanuts, after the hands and the free things of the tick. */
export const stepPeanuts = (world: World, tick: number, full = config.shop.peanutsPerBowl, inputs?: Inputs["hands"]): void => {
  const things = world.things;
  // MADE: an empty hand that closes in a bowl.
  for (const side of HAND_SIDES) {
    const hand = world.hands[side];
    const now = closed(hand);
    const was = things.made[closedKey(side)] === 1;
    things.made[closedKey(side)] = now ? 1 : 0;
    // Keep the drawn history current, but don't turn a returning grip's
    // finger blend into a new grab or a debit from the bowl.
    if (!hand.tracked || world.hands.more?.[side]?.awaitingOpen) continue;
    // The tick the hand closes from open. The hands' unit says it (world.hands.more.<side>.closedAt) and, when it gives
    // the hand a thing on that tick, shows the hand's pinch as the grip's, not the source's: its tick is read where
    // it has named one; a hand set by hand (no hands' unit: closedAt -1) is read by its pinch and curl.
    const told = world.hands.more?.[side]?.closedAt;
    if (typeof told === "number" && told >= 0 ? told !== tick : !now || was) continue;
    // The tick a hand closes from open: a closing on a man's own thing is told (queries.ts, sayGrabbed).
    const fan = fanAimIn(world, tick);
    const glass = glassAimOf(world, tick);
    // Keep the sheet orientation as well as its centre. Without pose,
    // overlapping cards are measured as upright posts by sayGrabbed.
    const aim = (t: Readonly<Thing>) => fan(t) ?? glass(t);
    aim.pose = fan.pose;
    const input = inputs?.[side], more = world.hands.more?.[side];
    const close = input?.joints && more?.v && told === tick && !more.recovering && !more.recoveryStep && !more.blocked &&
      Math.hypot(...more.v) <= handsTuning.carryMetresPerSecond ? { side, input } : undefined;
    sayGrabbed(things, hand, aim, tick, t => {
      // A collected fine can be standing in the world while it is still
      // riding the collector's hand. Read the same tick as the cards and glass.
      if (t.kind !== "stack" || t.data.mvKind !== "fine" || t.data.owedKind !== "fine" ||
          t.data.owedTick !== t.data.mvFirst || t.owner !== t.data.mvSeat) return null;
      const shown = drawnOnMove(world, t, tick);
      return shown?.part === "rides" ? shown : null;
    }, close);
    if (hand.holds !== null) continue;
    const at = gripPointOf(hand.wrist);
    if (!at.every(Number.isFinite)) continue;
    const bowl = peanutBowlAt(things, at, side);
    if (!bowl) continue;
    const left = peanutsLeft(bowl, full);
    if (left <= 0) continue;
    // No more than `most` lie about: the oldest that is in no hand goes.
    if (!roomForOne(things)) continue;
    const t = makeThing(things, "peanut", at, { owner: "You", where: "air", data: { from: bowl.id, madeAt: tick } });
    // One nut has left this bowl. A later grip, drop or re-grab of that same
    // thing costs nothing; the other hand sees this debit on this very tick.
    bowl.data.peanutsLeft = left - 1;
    wake(t);
  }
  let mouth: Vec3 | null = null;
  for (const t of things.list) {
    // A carried nut belongs to the catch until released. A loose quarter
    // can land in a glass too, but never counts as something to eat.
    if (!t || t.where === "away" || t.where === "man") continue;
    const coin = t.kind === "quarter";
    if (t.kind !== "peanut" && !coin) continue;
    // EATEN: in the player's hand, at his mouth.
    if (t.heldBy !== null) {
      if (coin) continue;
      mouth ??= mouthOf(world);
      if (mouth.every(Number.isFinite) && hyp3(t.p[0] - mouth[0], t.p[1] - mouth[1], t.p[2] - mouth[2]) <= PEANUT.mouthM) {
        sendAway(t);
        t.data.eaten = tick;
        things.happened.push({ what: "eaten", id: t.id, at: [mouth[0], mouth[1], mouth[2]], speed: 0, on: "You" });
        things.made["peanut.eaten"] = (things.made["peanut.eaten"] ?? 0) + 1;
      }
      continue;
    }
    // IN A GLASS: free, not going up, at the mouth of a glass that stands open.
    if (t.data.path || t.v[1] > 0.01) continue;
    for (const g of things.list) {
      if (!g || g.kind !== "glass" || !standsOpen(g)) continue;
      const rim = g.p[1] + halfOf(g);
      if (hyp2(t.p[0] - g.p[0], t.p[2] - g.p[2]) > Math.min(PEANUT.inGlassM, radiusOf(g)) || t.p[1] < rim - 0.01 || t.p[1] - halfOf(t) > rim + PEANUT.overGlassM) continue;
      things.happened.push({ what: "landed", id: t.id, at: clampInRoom([t.p[0], rim, t.p[2]]), speed: hyp3(t.v[0], t.v[1], t.v[2]), on: g.id });
      if (coin) g.data.quarters = (typeof g.data.quarters === "number" ? g.data.quarters : 0) + 1;
      else g.data.peanuts = (typeof g.data.peanuts === "number" ? g.data.peanuts : 0) + 1;
      sendAway(t);
      t.data.inGlass = g.id;
      break;
    }
  }
};
