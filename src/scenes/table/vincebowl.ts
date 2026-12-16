// VINCE'S OWN BOWL (kit/13-SHOP.md, section 5, The peanut bowls; the lead's B8226, Dec 15, 2026, 11:15 PM MT).
// "Vince has a bowl of his own, kept out of sight on his side below the table edge. At E4.08 he brings it up
// and slides it across the felt to the player's left hand ... It is the same bowl model, it appears only
// then, and from then on it is the player's and works like the other bowl. The bowl on the side table is not
// touched by this."
//
// WHAT STARTS IT: the real entry of `world.talk.speaking` (speaker "Vince", lineId "E4.08", what "line",
// cutTick null, startTick <= tick < endTick), on the first tick the table sees it. Not the game's event, and
// not polled again: the line's startTick is kept in the slice, and the one bowl is made once a night.
//
// THE THING: one real thing, id "bowl.Vince", kind "peanut_bowl" (the full model, as the side bowl and a
// bought bowl). Nobody's on its way, the player's ("You") from the tick it is given: the tick its way ends on
// the felt, or the tick the player's hand takes it out of the air. From then it is a plain loose bowl:
// peanut.ts gives a peanut to an empty hand that closes in it, as in any bowl.
//
// THE PLACE: the first of `vinceBowlPlaces()` that is clear as the table lies (landing.ts, `firstClear`, the
// rule a bought thing lands by): the places on the player's left half of the felt within Vince's reach, the
// nearest the player's left hand first. No pile and no thing is moved for it, and it never goes by the floor.
//
// THE WAY, a closed form of the tick (`vinceBowlPoseAt`), kept whole in `world.things.vinceBowl`:
//   madeTick .. riseTick   it stands at `origin` (below the rim at Vince's right, outside the table's edge)
//                          for `handTicks`: his hand comes to it before it moves (the lead's B8247).
//   riseTick .. fromTick   it comes straight up to `from` (over the rail and over a stack of fourteen), eased.
//   WITH A CLEAR PLACE (`held` false):
//   fromTick .. downTick   carried in a low arc over what lies between to `down` on the felt (cards.ts, pathAt);
//   downTick .. restTick   pushed over the felt to `rest`, slowing: the stretch landing.ts tested clear. The
//                          row { what "activity", cue "shop.slide", id "bowl.Vince", on "felt" } is said once,
//                          on downTick. His hand is off it from letGoTick.
//   WITH NO CLEAR PLACE (`held` true; MEASURED Dec 15, 2026: on the night's first layout no place of the
//   player's left is clear for a bowl 128 mm across: the keys, Vince's and the player's piles, the ashtray):
//   fromTick .. downTick   carried level to `rest`, a point over the felt at the player's left, its underside
//                          as high over the felt as at `from`: over every pile;
//   downTick .. restTick   held out there in his hand for the player to take (a thing on a way in the air is
//                          the hands' to take: queries.ts). Taken: it is the player's. No "shop.slide": it
//                          did not slide.
//   restTick               not taken: the table is looked at once more; with a clear place now it is set
//                          down and pushed there as above (the ticks of the way are written anew); with
//                          none he takes it back the way it came and it is out of view again, still his
//                          (`back` true, where "away"). It is never dropped and never put in a pile.
//   HIS HAND IS THE GAME'S FIRST (the lead's B8154, B8247): the offer ends early, `ended` says why.
//   "deal"  the game started a deal while he has it held out or on its way out: set down if a place is clear
//           now, else taken back the whole way (MEASURED on played nights, seeds 5 and 9: the line starts on
//           the tick the shuffle starts, the deal 240 ticks later, his look at his cards 531 later).
//   "game"  a move of the game is his action while the bowl is in his hand (a line said later in a hand):
//           back below the rim in `gameBackTicks` (20); and it is not made on a tick a move of the game has his hand.
//   The way back: restTick (it starts, from `backFrom`) .. backOverTick (over `origin`) .. backDownTick (at
//   `origin`) .. awayTick (put away; it stands `handTicks` at `origin` first, but for "game").
import type { HandSide, SpokenLine, Thing, ThingsSlice, Vec3, World } from "../../core/world";
import type { ClockNumbers } from "../../core/tick";
import { config } from "../../core/config";
import { kindOf } from "./kinds";
import { SEATS, TABLE, type Flat } from "./layout";
import { pathAt, startPath } from "./cards";
import { halfOf, makeThing, thingById } from "./things";
import { comeDownOf, firstClear, landingQ, roomAt, LANDING, type Landing, type ServePlace } from "./landing";
import { hyp2 } from "./hyp";
import { ACTIONS } from "../sal/puppet/actions";
import { carriedGlassOf, GLASS_ID } from "./glasshold";

export const VINCE_BOWL = {
  id: "bowl.Vince",
  kind: "peanut_bowl",
  speaker: "Vince",
  lineId: "E4.08",
  /** Which of his hands is on it: he faces +x, the player sits at +z of him. */
  hand: "right",
  /** How far round the table's edge from his seat toward the player it is kept, and how far outside the edge its rim is. */
  roundDegrees: 20,
  outsideEdgeM: 0.02,
  /**
   * Its middle is this far under the felt while it is kept, and its underside this far over the felt as it
   * leaves his edge: Sal's own height (bought.ts, SERVE.undersideOverFeltM: over the rail and over a stack of
   * fourteen), so the piles next to his edge need no lift.
   */
  underFeltM: 0.12,
  undersideOverFeltM: 0.1,
  /** Seconds it comes up, is carried, and is pushed the last stretch (config.table.serve.pushSeconds). */
  riseSeconds: 0.5,
  carrySeconds: 0.6,
  /**
   * Ticks it stands at `origin` before it starts up, and again before it is put away on the way back: his hand
   * comes to it first (the lead's B8247, Dec 15, 2026. MEASURED by the men's builder on his built arm: his palm
   * is on it from madeTick + 20; with the rise from madeTick it rose with his palm 187 mm off at +1, 10 at +16).
   */
  handTicks: 20,
  /**
   * Ticks of the whole way back where a move of the game has taken his hand (the men's bowlhand.ts lets go of it
   * over 6 of his body's steps from the move's first: its share of his arm is 0 from the move's 20th tick).
   * MEASURED at 16 on the men's built Vince (his ante 83 ticks after a line said by hand at tick 3,400): no tick
   * with the bowl out and his hand wholly the move's (80 before), the bowl's longest step 54.3 mm, his wrist's 101.
   */
  gameBackTicks: 20,
  /** The player's left hand over the felt: the places are tried nearest this first. */
  leftHandAt: [-0.22, 0.4] as Flat,
  /** The grid the places are taken from, and how far from Vince's seat a place may be (his arm and his lean). */
  gridM: 0.02,
  reachM: 0.8,
  /** Its rim is this far inside the felt's edge where it comes down (MEASURED without: 4 mm into the rail a tick before). */
  downInsideM: 0.02,
  /** With no clear place: where he holds it out (its middle, across the table), and for how many seconds. */
  holdAt: [-0.33, 0.33] as Flat,
  holdSeconds: 8,
  /** The start tick of a way that only waits (held out): never reached. */
  never: 1e9,
} as const;

/** What the slice keeps of the bowl's way: all of it, so a world cut at any tick plays on the same. */
export type VinceBowlWay = NonNullable<ThingsSlice["vinceBowl"]>;

/** Where it is kept: its middle, below the rim at Vince's right. */
export const vinceBowlOrigin = (): Vec3 => {
  const kind = kindOf(VINCE_BOWL.kind);
  const far = TABLE.radius + kind.size[0] / 2 + VINCE_BOWL.outsideEdgeM;
  const a = (VINCE_BOWL.roundDegrees * Math.PI) / 180;
  // From Vince's seat (on -x) round toward the player (+z).
  const sx = SEATS.Vince.at[0] < 0 ? -1 : 1;
  return [sx * far * Math.cos(a), TABLE.feltY - VINCE_BOWL.underFeltM, far * Math.sin(a)];
};
/** The height of its middle while it is carried: its underside `undersideOverFeltM` over the felt. */
const carriedY = (): number => TABLE.feltY + VINCE_BOWL.undersideOverFeltM + kindOf(VINCE_BOWL.kind).size[1] / 2;
/** Where it leaves his edge: straight over `origin`, its underside `undersideOverFeltM` over the felt. */
export const vinceBowlFrom = (): Vec3 => {
  const o = vinceBowlOrigin();
  return [o[0], carriedY(), o[2]];
};
/** Where he holds it out when no place is clear: over the felt at the player's left, at the same height. */
export const vinceBowlHold = (): Vec3 => [VINCE_BOWL.holdAt[0], carriedY(), VINCE_BOWL.holdAt[1]];

let places: ServePlace[] | null = null;
/**
 * The places it may come to rest: the nodes of a grid over the player's left half of the felt, no farther
 * than `reachM` from Vince's seat, whose room on a bare table (the felt's edge, the pot, the card places and
 * the resting hands: landing.ts, `roomAt`) is `LANDING.clearLeastM` or more, and whose come-down point is
 * wholly over the felt too; the nearest `leftHandAt` first. Made once.
 */
export const vinceBowlPlaces = (): readonly ServePlace[] => {
  if (places) return places;
  const kind = kindOf(VINCE_BOWL.kind);
  const from = vinceBowlFrom();
  const out: ServePlace[] = [];
  const g = VINCE_BOWL.gridM;
  const n = Math.ceil(TABLE.feltRadius / g);
  for (let i = -n; i <= 0; i++) {
    for (let j = 0; j <= n; j++) {
      const at: Flat = [i * g, j * g];
      if (hyp2(at[0], at[1]) + kind.size[0] / 2 > TABLE.feltRadius) continue;
      if (hyp2(at[0] - SEATS.Vince.at[0], at[1] - SEATS.Vince.at[1]) > VINCE_BOWL.reachM) continue;
      // Where it comes down its whole rim is over the felt too, with `downInsideM` to spare (landing.ts asks
      // that of its rest alone): on its last ticks in the air it is lower than the rail is high.
      const down = comeDownOf(from, at);
      if (hyp2(down[0], down[1]) + kind.size[0] / 2 > TABLE.feltRadius - VINCE_BOWL.downInsideM) continue;
      const room = roomAt([], kind, at, 0, from);
      if (room >= LANDING.clearLeastM) out.push({ at, yaw: 0, room });
    }
  }
  const far = (p: ServePlace) => hyp2(p.at[0] - VINCE_BOWL.leftHandAt[0], p.at[1] - VINCE_BOWL.leftHandAt[1]);
  out.sort((a, b) => far(a) - far(b) || a.at[0] - b.at[0] || a.at[1] - b.at[1]);
  places = out;
  return out;
};

/** The real line: Vince's E4.08, being said now and not cut. */
export const vinceBowlLine = (world: World, tick: number): SpokenLine | null => {
  const speaking = world.talk?.speaking;
  if (!Array.isArray(speaking)) return null;
  for (const l of speaking) {
    if (!l || l.speaker !== VINCE_BOWL.speaker || l.lineId !== VINCE_BOWL.lineId || l.what !== "line") continue;
    if (l.cutTick !== null || !Number.isFinite(l.startTick) || !Number.isFinite(l.endTick)) continue;
    if (tick < l.startTick || tick >= l.endTick) continue;
    return l;
  }
  return null;
};

/** The way of Vince's bowl as the slice keeps it, or null before E4.08. */
export const vinceBowlWay = (world: World): VinceBowlWay | null => world.things.vinceBowl ?? null;

const ease = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const mix = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
/** Where the bowl's middle is while his hand alone moves it: coming up, carried out and held, taken back. Null where cards.ts's way has it. */
const inHandAt = (way: VinceBowlWay, tick: number): Vec3 | null => {
  if (way.back) {
    // Back the way it came, from where it was (`backFrom`): level to over `origin` by backOverTick, then down
    // to `origin` by backDownTick, where it stands to awayTick (see `takeBack`).
    const b = way.backFrom ?? way.rest;
    const over = way.backOverTick ?? way.restTick;
    const down = way.backDownTick ?? over;
    if (tick <= over && over > way.restTick) return mix(b, [way.from[0], b[1], way.from[2]], ease((tick - way.restTick) / (over - way.restTick)));
    return mix([way.from[0], b[1], way.from[2]], way.origin, ease((tick - over) / Math.max(1, down - over)));
  }
  if (tick <= way.fromTick) return mix(way.origin, way.from, ease((tick - way.riseTick) / Math.max(1, way.fromTick - way.riseTick)));
  if (!way.held) return null;
  if (tick <= way.downTick) return mix(way.from, way.rest, ease((tick - way.fromTick) / Math.max(1, way.downTick - way.fromTick)));
  return [way.rest[0], way.rest[1], way.rest[2]];
};
/** Where the bowl's middle is at a tick of its way, or where it is now once the way is over. For Vince's hand. */
export const vinceBowlPoseAt = (world: World, tick: number): Vec3 | null => {
  const way = vinceBowlWay(world);
  const t = way ? thingById(world.things, way.id) : undefined;
  if (!way || !t) return null;
  if (!t.data.path) return [t.p[0], t.p[1], t.p[2]];
  return inHandAt(way, tick) ?? pathAt(world.things.list, t, tick).p;
};
/** Is his hand on it at this tick: from the tick it is made to `letGoTick`, to the tick the player takes it, or all the way back. */
export const vinceBowlInHand = (world: World, tick: number): boolean => {
  const way = vinceBowlWay(world);
  const t = way ? thingById(world.things, way.id) : undefined;
  if (!way || !t || way.given || !t.data.path) return false;
  return way.back || way.held || tick < way.letGoTick;
};
/** Where his palm is on it at a tick: on its rim on the side away from where it goes, at its top. */
export const vinceBowlPalmAt = (world: World, tick: number): Vec3 | null => {
  const way = vinceBowlWay(world);
  if (!way) return null;
  // A seek may start in his return. At release his palm was on the original
  // path, not at the new position in the player's grip.
  const at = tick === way.givenTick ? thingById(world.things, way.id)?.data : null;
  const p: Vec3 | null = at && typeof at.releaseX === "number" && typeof at.releaseY === "number" && typeof at.releaseZ === "number"
    ? [at.releaseX, at.releaseY, at.releaseZ] : vinceBowlPoseAt(world, tick);
  if (!p) return null;
  const kind = kindOf(VINCE_BOWL.kind);
  const far = hyp2(way.rest[0] - way.from[0], way.rest[2] - way.from[2]);
  const ux = far > 1e-9 ? (way.rest[0] - way.from[0]) / far : 0;
  const uz = far > 1e-9 ? (way.rest[2] - way.from[2]) / far : 0;
  return [p[0] - ux * (kind.size[0] / 2), p[1] + kind.size[1] / 2, p[2] - uz * (kind.size[0] / 2)];
};

const ticksOf = (seconds: number, clock: ClockNumbers) => Math.max(1, Math.round(seconds * clock.tickHz));
/** Sets the bowl on cards.ts's way from `from` to a clear place, leaving his edge or his held-out hand at `leaveTick`. */
const setDown = (t: Thing, way: VinceBowlWay, landing: Landing, from: Vec3, tick: number, leaveTick: number, clock: ClockNumbers): void => {
  const carry = ticksOf(VINCE_BOWL.carrySeconds, clock);
  const push = ticksOf(config.table.serve.pushSeconds, clock);
  const q = landingQ(landing.yaw);
  startPath(t, landing.at, q, tick, clock, { from, delayTicks: leaveTick - tick });
  t.where = "air";
  t.data.pathFly = carry;
  t.data.pathSlide = push;
  t.data.landX = landing.down[0];
  t.data.landZ = landing.down[1];
  t.data.arc = landing.arc;
  const half = halfOf(t);
  way.held = false;
  way.from = from;
  way.fromTick = leaveTick;
  way.downTick = leaveTick + carry;
  way.letGoTick = leaveTick + carry + Math.round(push / 2);
  way.restTick = leaveTick + carry + push;
  way.down = [landing.down[0], TABLE.feltY + half, landing.down[1]];
  way.rest = [landing.at[0], TABLE.feltY + half, landing.at[1]];
};
/** Sets the bowl on a way that only waits: where it is each tick is `inHandAt`, written by `stepVinceBowl`. */
const inHand = (t: Thing, at: Vec3, tick: number, clock: ClockNumbers): void => {
  startPath(t, [at[0], at[2]], t.q, tick, clock, { from: at, delayTicks: VINCE_BOWL.never - tick });
  t.where = "air";
};

const clearRelease = (t: Thing): void => {
  delete t.data.releaseX;
  delete t.data.releaseY;
  delete t.data.releaseZ;
};

const start = (world: World, lineStart: number, offered: number, t: Thing, tick: number, clock: ClockNumbers): void => {
  clearRelease(t);
  const things = world.things;
  const kind = kindOf(VINCE_BOWL.kind);
  const origin = vinceBowlOrigin();
  const from = vinceBowlFrom();
  const rise = ticksOf(VINCE_BOWL.riseSeconds, clock);
  const carry = ticksOf(VINCE_BOWL.carrySeconds, clock);
  const up = tick + VINCE_BOWL.handTicks;
  const landing = firstClear(things.list, kind, vinceBowlPlaces(), () => from).landing;
  const hold = vinceBowlHold();
  const way: VinceBowlWay = {
    id: t.id, lineStart, madeTick: tick, fromTick: up + rise, downTick: up + rise + carry, letGoTick: VINCE_BOWL.never,
    // A glass can shorten the hold, never extend the offer.
    restTick: offered + VINCE_BOWL.handTicks + rise + carry + ticksOf(VINCE_BOWL.holdSeconds, clock),
    origin, from, down: hold, rest: hold, hand: VINCE_BOWL.hand, held: true, back: false, slid: false, given: false,
    riseTick: up, backFrom: null, awayTick: null, givenTick: null, ended: null, backOverTick: null, backDownTick: null,
  };
  things.vinceBowl = way;
  if (landing) setDown(t, way, landing, from, tick, up + rise, clock);
  else inHand(t, hold, tick, clock);
};

/** Is a move of the game Vince's action on this tick: his hand is the move's (the men's bowlhand.ts reads the same). */
const gameHasHisHand = (world: World): boolean => {
  const man = world.men?.Vince as { action?: unknown } | undefined;
  return typeof man?.action === "string" && ACTIONS[man.action]?.kind === "game";
};
/** Did the game start a deal on this tick: his cards come, and his look at them is a move of the game. */
const dealStarts = (world: World): boolean => {
  const list = world.game?.happenings;
  if (!Array.isArray(list)) return false;
  for (const h of list) if (h && (h as { kind?: unknown }).kind === "deal_started") return true;
  return false;
};
/**
 * He takes it back from where it is, starting on this tick: on a way that only waits, its place written each
 * tick. `why` "game": a move of the game has his hand already, and it is back below the rim in `gameBackTicks`.
 */
const takeBack = (world: World, t: Thing, way: VinceBowlWay, tick: number, clock: ClockNumbers, why: "time" | "deal" | "game"): void => {
  clearRelease(t);
  const at = vinceBowlPoseAt(world, tick) ?? [t.p[0], t.p[1], t.p[2]];
  if (!way.held) {
    // carried toward a clear place on cards.ts's way: that way ends here
    inHand(t, at, tick, clock);
    delete t.data.pathFly;
    delete t.data.pathSlide;
    delete t.data.landX;
    delete t.data.landZ;
    delete t.data.arc;
    way.held = true;
    way.letGoTick = VINCE_BOWL.never;
  }
  way.back = true;
  way.ended = why;
  way.backFrom = [at[0], at[1], at[2]];
  way.restTick = tick;
  // The ticks of each part: level to over `origin` (none from over it), down, and standing there for his hand.
  const level = hyp2(at[0] - way.from[0], at[2] - way.from[2]) > 1e-6 ? ticksOf(VINCE_BOWL.carrySeconds, clock) : 0;
  const down = ticksOf(VINCE_BOWL.riseSeconds, clock);
  const k = why === "game" ? Math.min(1, VINCE_BOWL.gameBackTicks / (level + down)) : 1;
  way.backOverTick = tick + Math.round(level * k);
  way.backDownTick = tick + Math.max(Math.round(level * k) + 1, Math.round((level + down) * k));
  way.awayTick = way.backDownTick + (why === "game" ? 0 : VINCE_BOWL.handTicks);
};

const give = (t: Thing, way: VinceBowlWay, tick: number): void => {
  t.owner = "You";
  way.given = true;
  way.givenTick = tick;
};

/** hold succeeds after stepVinceBowl. The player has it now, not on the next table step. */
export const takeVinceBowl = (things: ThingsSlice, side: HandSide, tick: number): void => {
  const way = things.vinceBowl;
  if (!way || way.given || way.id !== VINCE_BOWL.id) return;
  const t = thingById(things, way.id);
  if (t?.where !== "hand" || t.heldBy !== side || t.data.path) return;
  if (tick < way.letGoTick) {
    // hold already moved t.p. Sample the original hand path or landing arc at
    // the pickup tick, while the path's numbers still belong to the offer.
    const p = inHandAt(way, tick) ?? pathAt(things.list, t, tick).p;
    [t.data.releaseX, t.data.releaseY, t.data.releaseZ] = p;
  }
  give(t, way, tick);
};

/** One tick of Vince's bowl: made at E4.08, brought up, slid over or held out, the player's once given. Before the paths are stepped. */
export const stepVinceBowl = (world: World, tick: number, clock: ClockNumbers): void => {
  const things = world.things;
  let way = things.vinceBowl;
  if (!way) {
    // E4.08 reserves exactly one bowl. Keep it offstage (not on a path or in reach)
    // while the right hand walks a real glass home. The reservation survives a seek.
    const line = vinceBowlLine(world, tick);
    let bowl = thingById(things, VINCE_BOWL.id);
    if (!bowl) {
      if (!line || gameHasHisHand(world)) return;
      bowl = makeThing(things, VINCE_BOWL.kind, vinceBowlOrigin(), {
        id: VINCE_BOWL.id, q: landingQ(0), owner: null, where: "away",
        data: { vinceBowl: true, waitLine: line.startTick, waitEnd: line.endTick, waitSince: tick },
      });
    }
    const { waitLine, waitSince, waitEnd } = bowl.data;
    if (typeof waitLine !== "number" || typeof waitSince !== "number" || typeof waitEnd !== "number") return;
    const carrying = carriedGlassOf(world, thingById(things, GLASS_ID.Vince), tick);
    // Only the original live utterance may start the reach. Even an unusually
    // long line must leave time for the full carry before the offer expires.
    // On cancellation the one offstage id remains, without a retry stamp.
    const cancel = line?.startTick !== waitLine || tick >= waitEnd || tick - waitSince >= ticksOf(VINCE_BOWL.holdSeconds, clock)
      || world.game?.over || world.game?.happenings?.some(h => h.kind === "player_left" || h.kind === "night_ended")
      || gameHasHisHand(world) || ((carrying || tick > waitSince) && dealStarts(world));
    if (!cancel && carrying) return;
    delete bowl.data.waitLine;
    delete bowl.data.waitEnd;
    delete bowl.data.waitSince;
    if (cancel) return;
    start(world, waitLine, waitSince, bowl, tick, clock);
    way = things.vinceBowl;
    if (!way) return;
  }
  if (way.given) return;
  const t: Thing | undefined = thingById(things, way.id);
  if (!t || t.where === "away") return;
  if (!t.data.path) {
    // Its way ended on the felt, or a saved night already has it in the player's hand.
    give(t, way, tick);
    return;
  }
  // HIS HAND IS THE GAME'S FIRST (the lead's B8154 and B8247). A move of the game has his hand: the bowl in it
  // goes back below the rim at once, in `gameBackTicks`. (Set down and pushed on the felt it lies and slides on.)
  const carried = way.held || tick < way.downTick;
  if (!way.back && carried && gameHasHisHand(world)) takeBack(world, t, way, tick, clock, "game");
  // The deal has started: his cards come and he will look at them. Held out, the offer ends here with time to
  // spare (MEASURED on the played nights of seeds 5 and 9: the deal starts 240 ticks after the line, his look
  // at his cards 531 after): set down where it is clear now, or taken back the whole way.
  const over = way.held && !way.back && (tick >= way.restTick ? "time" : tick >= way.downTick && dealStarts(world) ? "deal" : null);
  if (over) {
    // Held out and not taken: the table once more; set down where it is clear now, or taken back.
    const landing = firstClear(things.list.filter((o) => o !== t), kindOf(VINCE_BOWL.kind), vinceBowlPlaces(), () => way!.rest).landing;
    if (landing) {
      way.ended = over;
      setDown(t, way, landing, [way.rest[0], way.rest[1], way.rest[2]], tick, tick, clock);
    } else takeBack(world, t, way, tick, clock, over);
  } else if (!way.back && way.held && tick < way.downTick && dealStarts(world)) takeBack(world, t, way, tick, clock, "deal");
  const at = inHandAt(way, tick);
  if (at) {
    // In his hand: the waiting point of its way, which `stepPaths` puts it at on this tick.
    t.data.waitX = at[0];
    t.data.waitY = at[1];
    t.data.waitZ = at[2];
    if (way.back && way.awayTick !== null && tick >= way.awayTick) {
      // Back below the rim: out of view again, still his.
      t.data.path = false;
      t.where = "away";
      t.p = [way.origin[0], way.origin[1], way.origin[2]];
    }
    return;
  }
  if (!way.slid && tick >= way.downTick) {
    way.slid = true;
    things.happened.push({ what: "activity", cue: "shop.slide", id: t.id, at: [way.down[0], way.down[1], way.down[2]], speed: 0, on: "felt" });
  }
};
