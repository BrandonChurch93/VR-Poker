// THE BEER (the lead's B8053, batch 4, Dec 15, 2026: "real ... beer.take, beer.struggle, beer.pop via held
// bottle, cap and opener"; the Trigger List's block C4: "The player takes a beer from the case", "The player
// struggles with the cap", "The cap pops"). The rows are tests/table.beer.test.ts. What is here:
//   TAKEN FROM THE CASE: on the tick an empty hand of the player's closes (a pinch or a fist, by the hands' own
//     numbers) with its grip point in the open top of the beer case where it stands, one thing of kind
//     "beer_bottle" is made in the opening, full, its cap on (`data.sealed` true, `data.from` the case). The
//     case holds BEER.inCase a night (`world.things.made["beer.made"]` counts them); empty, it gives none. The
//     hand's hold of it says the row (acts.ts, sayTaken: cue "beer.take", once a bottle). A bought beer is
//     served with its cap off (bought.ts): it says no beer.take, no struggle and no pop, and pours as it did.
//   THE CAP ON: a sealed beer pours nothing and is drunk from by nobody (glass.ts, pour.ts read `data.sealed`).
//   THE STRUGGLE: a sealed beer in one hand of the player's and his other hand, empty and closed, at its cap for
//     BEER.struggleSeconds running: one row, cue "beer.struggle", once a bottle. The cap stays on.
//   THE POP: the bottle opener in a hand of the player's, held at the cap of a sealed beer (one in his other
//     hand, or one that stands) for BEER.popSeconds running: the cap is off (`data.sealed` false,
//     `data.poppedTick`), one row, cue "beer.pop", and one thing of kind "cap" leaves the mouth upward and away
//     from the opener's hand. No more than BEER.capsAbout made caps lie about: the oldest goes.
// The rows are `what: "activity"` with `on` "You" and `at` the cap's place. Each cue is a plain string on a line
// that holds the word cue.
import type { ClockNumbers } from "../../core/tick";
import { HAND_SIDES, type HandSide, type HandState, type Thing, type ThingsSlice, type Vec3, type World } from "../../core/world";
import { gripFor, wrapAxis } from "../../hands/grips";
import { qConj, toLocal, toRoom } from "../../hands/math";
import { handsTuning } from "../../hands/tuning";
import { hyp2, hyp3 } from "./hyp";
import { kindOf, plainRadius, qTurn } from "./kinds";
import { HAND, gripPointOf } from "./queries";
import { halfOf, letFly, makeThing, tipped, wake } from "./things";

export const BEER = {
  /** The case holds this many a night. */
  inCase: 12,
  /** The open top: inside the case's walls by this much, from its underside up to this far over its top, metres. */
  wallM: 0.012,
  overM: 0.08,
  /** The other hand's grip point is at the cap when it is this near the middle of the bottle's top, metres. */
  capReachM: 0.05,
  /** The opener is at the cap when its middle is this near the middle of the bottle's top, metres. */
  openerReachM: 0.055,
  /** The other hand at the cap this long running is a struggle, seconds (src/talk/tuning.ts, capStruggle: 4 s). */
  struggleSeconds: 4,
  /** The opener at the cap this long running pops it, seconds. */
  popSeconds: 0.25,
  /** The cap leaves at this speed, metres a second: upward, and this share of it sideways. */
  capMps: 1.6,
  capAside: 0.35,
  capSpin: 30,
  /** No more than this many popped caps lie about. */
  capsAbout: 12,
} as const;

/** The hand is closed: a pinch or a fist, by the hands' own numbers (src/hands/system.ts, isClosed). */
const closed = (h: Readonly<HandState>): boolean => h.pinch >= handsTuning.grabPinch || (h.curl[2] + h.curl[3] + h.curl[4]) / 3 >= handsTuning.grabFist;
const closedKey = (side: string): string => `beer.closed.${side}`;
const finite3 = (p: readonly number[] | undefined): p is Vec3 => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);

/** The beers the case has left tonight. */
export const beersLeft = (things: Readonly<ThingsSlice>): number => Math.max(0, BEER.inCase - (things.made["beer.made"] ?? 0));

/**
 * The beer case whose open top the point is in, or null: the case standing on a ground, in no hand, on no way,
 * not being taken off, upright, with a beer left in it. Read in the case's own frame.
 */
export const beerCaseAt = (things: Readonly<ThingsSlice>, at: Readonly<Vec3>): Thing | null => {
  if (!finite3(at as Vec3) || beersLeft(things) <= 0) return null;
  for (const c of things.list) {
    if (!c || c.kind !== "beer_case" || !c.data || c.where !== "table" || c.heldBy !== null) continue;
    if (c.data.path || typeof c.data.takeSince === "number" || c.data.broken === true || !finite3(c.p)) continue;
    if (qTurn(c.q, [0, 1, 0])[1] < 0.99) continue;
    const [x, y, z, w] = c.q;
    const off = qTurn([-x, -y, -z, w], [at[0] - c.p[0], at[1] - c.p[1], at[2] - c.p[2]]);
    const size = kindOf("beer_case").size;
    if (Math.abs(off[0]) <= size[0] / 2 - BEER.wallM && Math.abs(off[2]) <= size[2] / 2 - BEER.wallM && off[1] >= -size[1] / 2 && off[1] <= size[1] / 2 + BEER.overM) return c;
  }
  return null;
};

// An upright side grip closes on a bottle from the fingers' end. The generic
// grip point cuts through the fingers, and the final seat is in the open
// thumb's path. Start one bottle diameter forward of the grip point, at the
// wrap's palm clearance. Keep the case height and the normal closing blend.
const caseEntry = (side: HandSide, hand: HandState, crate: Thing, at: Vec3): Vec3 => {
  const wrist = hand.wrist;
  if (wrapAxis(side, qConj(wrist.q)).angle !== 0) return at;
  const bottle = kindOf("beer_bottle");
  const radius = plainRadius(bottle);
  const seat = gripFor(side, {
    id: "", kind: "beer_bottle", p: at, q: [0, 0, 0, 1],
    radius, halfHeight: bottle.size[1] / 2, flat: false, where: "air",
  }).thingInHand;
  if (qTurn(wrist.q, qTurn(seat.q, [0, 1, 0]))[1] <= 0) return at;
  const entry = toRoom(wrist, [0, seat.p[1], HAND.gripOffset[2] - 2 * radius]);
  entry[1] = at[1];
  // An off-centre close must not create a bottle through the case wall.
  const local = toLocal(crate, entry);
  const size = kindOf("beer_case").size;
  return Math.abs(local[0]) + radius <= size[0] / 2 - BEER.wallM &&
    Math.abs(local[2]) + radius <= size[2] / 2 - BEER.wallM ? entry : at;
};

/** The middle of the bottle's top, room space. */
export const capPointOf = (b: Readonly<Thing>): Vec3 => {
  const up = qTurn(b.q, [0, 1, 0]);
  const h = halfOf(b as Thing);
  return [b.p[0] + up[0] * h, b.p[1] + up[1] * h, b.p[2] + up[2] * h];
};

const isSealedBeer = (t: Thing | undefined | null): t is Thing => Boolean(t && t.kind === "beer_bottle" && t.data && t.data.sealed === true && t.data.broken !== true && t.where !== "away" && finite3(t.p));
const isPlayersHand = (side: unknown): side is "left" | "right" => side === "left" || side === "right";

/** One tick of the beers, after the hands and the free things of the tick. */
export const stepBeers = (world: World, tick: number, clock: ClockNumbers): void => {
  const things = world.things;
  // TAKEN FROM THE CASE: an empty hand that closes in its open top.
  for (const side of HAND_SIDES) {
    const hand = world.hands[side];
    if (!hand || !hand.wrist || !Array.isArray(hand.curl)) continue;
    const now = closed(hand);
    const was = things.made[closedKey(side)] === 1;
    things.made[closedKey(side)] = now ? 1 : 0;
    // As at the bowl, a grip returning closed isn't a new squeeze.
    if (!hand.tracked || world.hands.more?.[side]?.awaitingOpen) continue;
    // The tick the hand closes from open, as the peanuts read it (peanut.ts): the hands' unit's own tick where it
    // names one; a hand set by hand is read by its pinch and curl.
    const told = world.hands.more?.[side]?.closedAt;
    if (typeof told === "number" && told >= 0 ? told !== tick : !now || was) continue;
    if (hand.holds !== null) continue;
    const at = gripPointOf(hand.wrist);
    if (!finite3(at)) continue;
    const crate = beerCaseAt(things, at);
    if (!crate) continue;
    things.made["beer.made"] = (things.made["beer.made"] ?? 0) + 1;
    const t = makeThing(things, "beer_bottle", caseEntry(side, hand, crate, at), { owner: "You", where: "air", data: { from: crate.id, madeAt: tick, sealed: true, fill: 1 } });
    wake(t);
  }
  const struggleTicks = Math.round(BEER.struggleSeconds * clock.tickHz);
  const popTicks = Math.max(1, Math.round(BEER.popSeconds * clock.tickHz));
  for (const b of things.list) {
    if (!isSealedBeer(b)) continue;
    const cap = capPointOf(b);
    // THE POP: the opener, in a hand of the player's that does not hold this bottle, at the cap.
    let opener: Thing | null = null;
    for (const o of things.list) {
      if (!o || o.kind !== "bottle_opener" || !isPlayersHand(o.heldBy) || o.heldBy === b.heldBy || !finite3(o.p)) continue;
      if (hyp3(o.p[0] - cap[0], o.p[1] - cap[1], o.p[2] - cap[2]) <= BEER.openerReachM) opener = o;
    }
    // A bottle that lies free and is not standing still is not opened: it is in a hand, or stands at rest.
    const steady = isPlayersHand(b.heldBy) || (b.heldBy === null && b.where === "table" && b.asleep && !b.data.path && !tipped(b));
    if (opener && steady) {
      const n = (typeof b.data.openerTicks === "number" ? b.data.openerTicks : 0) + 1;
      b.data.openerTicks = n;
      if (n >= popTicks) {
        b.data.sealed = false;
        b.data.poppedTick = tick;
        delete b.data.openerTicks;
        delete b.data.capTicks;
        const cue = "beer.pop";
        things.happened.push({ what: "activity", cue, id: b.id, at: [cap[0], cap[1], cap[2]], speed: 0, on: "You" });
        popCap(things, b, cap, opener, tick);
      }
      continue;
    }
    if ("openerTicks" in b.data) delete b.data.openerTicks;
    // THE STRUGGLE: in one hand, the other hand empty and closed at the cap.
    let at = false;
    if (isPlayersHand(b.heldBy)) {
      const side = b.heldBy === "left" ? "right" : "left";
      const other = world.hands[side];
      if (other?.tracked && !world.hands.more?.[side]?.awaitingOpen &&
          other.wrist && Array.isArray(other.curl) && other.holds === null && closed(other)) {
        const g = gripPointOf(other.wrist);
        at = finite3(g) && hyp3(g[0] - cap[0], g[1] - cap[1], g[2] - cap[2]) <= BEER.capReachM;
      }
    }
    if (!at) {
      if ("capTicks" in b.data) delete b.data.capTicks;
      continue;
    }
    const n = (typeof b.data.capTicks === "number" ? b.data.capTicks : 0) + 1;
    b.data.capTicks = n;
    if (n >= struggleTicks && typeof b.data.struggledTick !== "number") {
      b.data.struggledTick = tick;
      const cue = "beer.struggle";
      things.happened.push({ what: "activity", cue, id: b.id, at: [cap[0], cap[1], cap[2]], speed: 0, on: "You" });
    }
  }
};

/** The cap leaves the mouth: up the bottle's own axis, and aside away from the opener. */
const popCap = (things: ThingsSlice, b: Thing, cap: Vec3, opener: Thing, tick: number): void => {
  const about = things.list.filter((t) => t && t.kind === "cap" && t.data && typeof t.data.from === "string" && t.where !== "away");
  for (let n = 0; about.length - n >= BEER.capsAbout; n++) {
    const oldest = about.find((t) => t.heldBy === null && t.where !== "away");
    if (!oldest) break;
    oldest.where = "away";
    oldest.v = [0, 0, 0];
    oldest.w = [0, 0, 0];
    oldest.asleep = true;
  }
  const up = qTurn(b.q, [0, 1, 0]);
  let ax = cap[0] - opener.p[0];
  let az = cap[2] - opener.p[2];
  const far = hyp2(ax, az);
  if (far > 1e-6) {
    ax /= far;
    az /= far;
  } else {
    ax = 1;
    az = 0;
  }
  const h = kindOf("cap").size[1] / 2;
  const at: Vec3 = [cap[0] + up[0] * (h + 0.002), cap[1] + up[1] * (h + 0.002), cap[2] + up[2] * (h + 0.002)];
  const t = makeThing(things, "cap", at, { owner: "You", where: "air", data: { from: b.id, madeAt: tick } });
  const s = BEER.capMps;
  letFly(t, [up[0] * s + ax * s * BEER.capAside, up[1] * s, up[2] * s + az * s * BEER.capAside], [BEER.capSpin, 0, 0]);
};
