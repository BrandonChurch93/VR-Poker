// WHERE A THING ON A MAN'S MOVE IS DRAWN (the lead's rulings B528 and B572): the reader's use.
//
// The world moves a stack or a card on its own way from the rules' tick (cards.ts, startPath); that does
// not change, and world.things says what it always said. A thing that carries a stamp (handsteps.ts) and
// whose man's scene gives steps for the move is DRAWN elsewhere on the ticks between: it stands where it
// lay until the hand is at it, rides at the hold, and goes on to its landing place. `drawnOnMove` is that
// place and turn for a tick, or null: the thing is drawn where the world has it, as before.
//
// A closed form of the world and the tick: nothing is kept between two drawings but what can be made again.
import { config } from "../../core/config";
import type { Pose, Quat, Thing, Vec3, World } from "../../core/world";
import { cardHalfUp, gatherTurn, pathAt, pathEnd, wayLeftOf, wayShareOf } from "./cards";
import { hyp2, hyp3 } from "./hyp";
import { TABLE } from "./layout";
import { deckCut } from "./packet";
import { kindOf, qLying } from "./kinds";
import { groundAt, halfOf, stacksMeet, tipped } from "./things";
import type { ManName } from "../../game/events";
import { STEPS, aloneSteps, handStepsOf, hasGiver, landingTickOf, moveOf, placeOnMove, namedTouchOf, stepsAnswerOf, waitingForHisAction, type HandMove, type HandSteps, type MovePart } from "./handsteps";

const fin = (v: unknown, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

/**
 * How far a thing turns on its way, in radians, from the turn `d` its two turns are apart straight in the
 * numbers (toYaw + turns x 360 - fromYaw). A way that asks whole turns (`turns` not 0) keeps them as they are.
 * One that asks none goes the shorter way round to the same end (the lead's B5233 (4)): more than a half turn
 * is brought under it. Two turns a half turn apart have no shorter way and go as the numbers have it.
 */
const turnOnWay = (d: number, turns: number): number => (turns !== 0 || Math.abs(d) <= Math.PI + 1e-9 ? d : d - Math.PI * 2 * Math.round(d / (Math.PI * 2)));

/** The landing place of a stamped thing: its way's end while the world still moves it, where it lies once it has landed. */
const landingOf = (list: readonly Thing[], t: Thing): Vec3 => {
  if (!t.data.path) return [t.p[0], t.p[1], t.p[2]];
  const end = pathEnd(t);
  // THE STACKS OF ONE CHANGE THAT THE WORLD LAYS BEFORE THIS ONE LIE UNDER ITS LANDING FROM THE FIRST (the lead's
  // B8845 and B8894, Dec 16, 2026: "landed order consistent arrival after pot fall"). The way's end is on what
  // lies there NOW (cards.ts, pathAt): a stack of the same change whose way ends sooner (or on the same tick,
  // earlier in the world's list: `stepPaths` lays it first) does not lie yet, and this one was drawn landed in
  // it until the world laid that one. MEASURED with the men's split release (b2a4028e8b) joined:
  // tests/table.awardride BYHANDS=1 SEED=2, stack.You.17 and stack.You.19, one way's end, 0 apart, one whole in
  // the other on +43; wrist_guide_builder's B8839 "5 pot, 0 player": stack.You.15 landed on tick 73 at 743 mm,
  // 12 mm from stack.You.18 which the world lays on 74, then 749 mm on it (laid 76). Now the end is read as the
  // world will read it: with each such stack lying at its own landing. The world's own rule decides what is
  // under what (`pileAt`); nothing of the order is made up here. Things.ts has the same for a seat's pile
  // (`aheadOnPile`); the pot's stacks of a change are these.
  if (t.kind === "stack" && t.data.mvKind === "change_out") {
    const at = list.indexOf(t);
    const laid = new Map<Thing, Thing>();
    list.forEach((g, i) => {
      if (!g || g === t || g.kind !== "stack" || g.data.path !== true || g.data.mvKind !== "change_out" || g.data.mvSeat !== t.data.mvSeat || g.data.mvFirst !== t.data.mvFirst) return;
      const ends = pathEnd(g);
      if (!(ends < end || (ends === end && i < at))) return;
      const p = landingOf(list, g);
      // Each lies there turned as it will lie (the lead's B9102, Dec 16, 2026: "test whether one let-go has the same
      // support and outline"). MEASURED before (wrist_guide_builder's B8886 run, 3 of the pot): read with the turn a
      // mate has on the stamp's tick, the end of one stack of the three was stamped at 749 mm, one stack's height
      // over the felt; the world laid all three on the felt at 743 mm, nothing under any, with one let go and with
      // one for each (the same three places and turns in both).
      laid.set(g, { ...g, p, q: qLying(fin(g.data.toYaw, 0), true), v: [0, 0, 0], where: "table", data: { ...g.data, path: false } });
    });
    if (laid.size > 0) return pathAt(list.map((g) => laid.get(g) ?? g), t, end).p;
  }
  return pathAt(list, t, end).p;
};

/**
 * A thing on a move, with the steps of the hand: null when it has no stamp, the player holds it, or no steps
 * were given. A move with no steps whose man's action was written late, at a seat with a giver, goes alone
 * (`aloneSteps`): `alone` says so.
 */
/** Whether the giver of a stamped thing's seat has steps for its move as it is written now. Not counted in `noSteps` (handsteps.ts, stepsAnswerOf). */
export const hasHandSteps = (list: readonly Thing[], t: Thing): boolean => {
  if (!t.data || typeof t.data.mvSeat !== "string") return false;
  const move = moveOf(t, landingOf(list, t));
  return !!move && stepsAnswerOf(move) !== null;
};
export const stepsOnMove = (list: readonly Thing[], t: Thing): { move: HandMove; steps: HandSteps; alone?: true } | null => {
  if (!t.data || typeof t.data.mvSeat !== "string" || t.heldBy !== null) return null;
  const move = moveOf(t, landingOf(list, t));
  if (!move) return null;
  // Alone from its very first tick: the hand that held it in his fan let it go on that tick (salswap.ts, `letGo`;
  // a stamp the men write alone is known later than its first tick, handsteps.ts `stampMen`). No hand is still
  // to come to it: no giver is asked, and it is not a move that a hand's steps are missing for.
  if (t.data.mvAlone === true && Number(t.data.mvKnown) <= move.first) return null;
  const steps = handStepsOf(move, t.data.mvAlone !== true);
  if (steps) return { move, steps };
  const alone = hasGiver(move.seat) ? aloneSteps(move, aloneAt(t, move)) : null;
  return alone ? { ...alone, alone: true } : null;
};

/**
 * THE TICK A PIECE OF MONEY WITH NO HAND AT IT GOES ALONE FROM (the lead's B8026 item 4 (iii), Dec 15, 2026:
 * "the pot's push and gather in step with the hands that move it"). The world sends the pieces of one move
 * one after another, the highest first (money.ts, potTo and pushToPot: three ticks apart, `pathT0`). The move
 * that goes alone went from the tick the man's action was written for EVERY piece: MEASURED on ba229385,
 * night.first of seed 2 with the three men built, as drawn (a probe): 34 pieces of a pot first moved on tick
 * 15666, 14 on 22657, 17 on 39449, no hand bone within 400 mm. Now each piece that waits for a late-written
 * action leaves as many ticks after that tick as the world starts its way after the move's first tick: one
 * after another, in the world's order, none before the world starts it. A card goes as before.
 */
const aloneAt = (t: Readonly<Thing>, move: Readonly<HandMove>): number => {
  const known = Number(t.data.mvKnown);
  if (!(known > move.first) || (t.kind !== "stack" && t.kind !== "roll")) return known;
  const starts = fin(t.data.pathT0, 0);
  // A broken roll's piece that waited for his action in his queue (handsteps.ts, `mvQueued`) had its world's way
  // put off a tick for every tick it waited (rollways.ts, holdRollWaysWhileQueued): `starts - move.first` holds
  // the whole wait, and added to `known` it drew the piece standing for as long again after the world sent it
  // (MEASURED, tests/table.rollqueue 8, CONSTRUCTED: cancelled +100, the world's roll away +143, drawn standing
  // at the player's place to +201 and then gone with no way drawn). It goes alone from the world's own start.
  if (typeof t.data.mvQueued === "number") return Math.max(known, starts);
  return starts > move.first ? known + (starts - move.first) : known;
};

const isPlace = (v: Vec3 | undefined): boolean => !!v && v.length === 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

/** A move that goes alone from where the thing lay, from `at` on (as `aloneSteps`): it stands until then. */
const aloneFrom = (move: HandMove, at: number): { move: HandMove; steps: HandSteps; alone: true } => ({
  move: { ...move, cutAt: at },
  steps: { touch: Number.MAX_SAFE_INTEGER, letGo: Number.MAX_SAFE_INTEGER, holdAt: () => [move.from[0], move.from[1], move.from[2]] },
  alone: true,
});

/**
 * THE DRAWN STACK WAITS FOR THE TICK ITS MAN'S SCENE NAMES (the lead's B2817 (1); handsteps.ts,
 * `registerTouchTick`). `on` is what the stack is drawn by with no tick named (the giver's steps, a move that
 * goes alone, or null: drawn where the world has it). With no tick named, or one at or before the tick the
 * stack first moves by `on`, `on` is given back as it is: the draw is as it was, to the last bit.
 * With a later tick named the stack stands where it lay until that tick, and then:
 *   - the giver's hand still has it by its own steps (the named tick is at or before its let go, and his
 *     action is not cut before it): it rides at the giver's hold from the named tick, as it sits in the hold
 *     at that tick (no jump), and is let go as the giver says;
 *   - else (the giver's hand has let go, his action was cut, or there are no steps): it goes alone from
 *     where it lay to its landing place, as a move cut before the touch does, in 0.2 s or more.
 * While `Infinity` is named it stands. Its first step away from where it lay is after the named tick.
 *
 * THE NAMER SAYS MORE (`NamedTouch`: its own let go, its own hold, or where the drawn clip is cut), at a seat
 * whose giver has steps for the move: the stack stands until the named tick and then
 *   - rides the hold named (else the giver's) from the named tick to the let go named (else the giver's), as
 *     it sits in that hold at the named tick, and goes on to its landing place from the let go;
 *   - with the drawn clip cut while it rides, it goes alone from where it is at the cut;
 *   - with the drawn clip cut before the named tick, with a let go that is before the named tick and not the
 *     namer's own, or with a hold that is no place: it goes alone from where it lay, from the named tick.
 * The cut is the namer's when it says one (null: not cut) and the table's own when it says none.
 * Only the drawing: nothing of the world is read but the move, and nothing is written.
 */
const withNamedTouch = (world: Readonly<World>, t: Thing, on: { move: HandMove; steps: HandSteps; alone?: true } | null, tick: number): { move: HandMove; steps: HandSteps; alone?: true } | null => {
  if (t.kind !== "stack" || typeof t.data.mvSeat !== "string" || t.heldBy !== null) return on;
  const move = on ? on.move : moveOf(t, landingOf(world.things.list, t));
  if (!move) return on;
  const answer = namedTouchOf(move, tick, world);
  if (answer === null) return on;
  const named = typeof answer === "number" ? answer : answer.touch;
  if (typeof answer !== "number" && on && !on.alone && Number.isFinite(named) && (answer.letGo !== undefined || answer.holdAt !== undefined || answer.cutAt !== undefined)) {
    const touch = Math.max(named, move.first);
    const cutAt = answer.cutAt === undefined ? move.cutAt : answer.cutAt;
    const ownLetGo = typeof answer.letGo === "number" && !Number.isNaN(answer.letGo);
    const letGo = ownLetGo ? Math.max(answer.letGo!, touch) : on.steps.letGo;
    const holdAt = typeof answer.holdAt === "function" ? answer.holdAt : on.steps.holdAt;
    if ((cutAt !== null && cutAt < touch) || letGo < touch || !isPlace(holdAt(touch)) || !isPlace(holdAt(Math.min(letGo, cutAt === null ? letGo : cutAt)))) return aloneFrom(move, touch);
    // A let go later than the giver's: the slide after it is shortened toward the tick the stack comes to rest
    // on the push's own clock (handsteps.ts, `arriveBy`; the lead's B2813 (2)(c), B2901 (3), B2921 (1)). Said
    // from the let go on only: before it the stack stands or rides, and nothing reads it.
    if (ownLetGo && letGo > on.steps.letGo && tick > letGo) {
      const arriveBy = landingTickOf(move.cutAt === null ? move : { ...move, cutAt: null }, on.steps, config.clock.tickHz);
      return { move: cutAt === move.cutAt ? move : { ...move, cutAt }, steps: { touch, letGo, holdAt, arriveBy } };
    }
    return { move: cutAt === move.cutAt ? move : { ...move, cutAt }, steps: { touch, letGo, holdAt } };
  }
  if (!on) return named <= move.first ? on : aloneFrom(move, named);
  const { steps } = on;
  const cut = move.cutAt !== null && move.cutAt < steps.letGo ? move.cutAt : null;
  const movesFirst = cut !== null && cut < steps.touch ? cut : steps.touch;
  if (named <= movesFirst) return on;
  const ridesUntil = cut === null ? steps.letGo : cut;
  if (named <= ridesUntil) return { move, steps: { touch: named, letGo: steps.letGo, holdAt: steps.holdAt } };
  return aloneFrom(move, named);
};

/**
 * A CARD THAT GOES ON FROM A HAND GOES OVER WHAT STANDS ON THE FELT (the lead's B8026 item 4 (i), Dec 15, 2026:
 * "no dealt card passes through the ashtray or any thing on the felt"). The way after a let go is a straight
 * line from the hold to the landing place (handsteps.ts, placeOnMove), and a dealer's hand lets go low: MEASURED
 * on 07307998, night.first of seed 2 with the three men built, as drawn (a probe, not in the repo): 35 of the
 * cards Sal dealt went through the player's ashtray, to 14.99 mm deep, 66 through his own glass, 74 through his
 * roll. `clearM` over the top of each thing at rest whose outline the card's can reach, and `riseMPerM` of
 * height for a metre across the felt up to it and down from it: with the longest step across (STEPS.goFirstStepM,
 * 50 mm) a step is under 56 mm, the first under 58 (`riseBy`). Never higher than that rise from where the hand let it go, so it leaves the
 * hand with no step up in one tick. And it comes down to its place in time: a card slows as it goes (goAt: its
 * step across is its first step times the root of the share of the way left), so the height
 * 2 x `fallShare` x root(way left x whole way) over its landing place falls `fallShare` of a first step a tick
 * at the most (20 mm; with the step across, under 54 mm), and is nothing at the landing place itself. A thing
 * that stands nearer its landing place than that (MEASURED here: the player's roll, 54 mm high, its outline
 * 50 mm from his first card's) is still gone over.
 *
 * TO THE SIDE IT KEEPS `sideM`, NOT `clearM` (the lead's B8040 (2), Dec 15, 2026: "lower the arc to what
 * clears"). MEASURED on a trial join of 79ef6b66 with the first table's 7df684ca (the player's two piles
 * apart), night.first of seed 2 with the three men built, as drawn (a probe): card.17, dealt to the player's
 * first place (-148, 418 mm), was drawn 116.5 mm over its straight way and 118.2 mm over the felt at tick
 * 16841, 22 mm from that place, then down 118 mm in six ticks; the nearest corner of his pile of 19 banded
 * stacks (114 mm high) is 2.6 mm from the card's outline where it comes nearest, as the card is turned there.
 */
/**
 * A STACK THAT SLIDES LATE ON A PUSH'S CLOCK RISES NO FASTER THAN ITS STEP ALLOWS (the lead's B8157, Dec 15,
 * 2026: "handle the pot route and touch failures on the new tip with the dealer"; tests/table.touchlate: "no
 * step of a slide is over 50 mm"). Such a slide's steps across are 50 mm at the most and shrink slowly, and
 * `riseBy` lets it rise `riseMPerM` of each from its second: a step of 46 mm across with 23 mm up is 51.4 mm.
 * No pot went by a thing that stands until the dealer pushed every pot (B8053): MEASURED on the joined tip
 * (5e8e190f with 9a59ad7d), night.first of seed 2 with that file's made-up giver and namer: Sal's push of the
 * player's pot, let go late at 50 mm over the felt, 137 mm before the player's glass: stack.Donnie.12, the
 * second step of its slide 26.6 and 38.0 mm across and 23.2 mm up, 51.82 mm; ten such steps in the night
 * (50.08 to 51.82 mm), over the glasses of the player, Sal and Donnie.
 * So for such a slide the rise is read from its own steps: `gone[k]` is how far across it is after its k-th
 * tick, `rise[k]` how far it may have risen by then, each tick `riseMPerM` of its step across (the first:
 * `firstMostM`) and no more than leaves the step `STEPS.goFirstStepM` long from where it may have been drawn
 * the tick before (its straight way comes down as it goes: seed 3 of that file, 50.23 mm with the rise
 * alone held); between two ticks evenly. Both
 * the height it is drawn at and what it can get over (`cannotClear`) are read from it.
 */
interface SlideRise { gone: number[]; rise: number[]; first: number; leaves: number; lands: number; x: number; y: number; z: number }
const slideRiseAt = (slide: SlideRise, goneM: number): number => {
  const { gone, rise } = slide;
  const n = gone.length;
  if (n === 0 || !(goneM > 0)) return 0;
  let lo = 0;
  let loR = 0;
  for (let k = 0; k < n; k++) {
    const hi = gone[k]!;
    if (goneM <= hi) return hi > lo ? loR + ((rise[k]! - loR) * (goneM - lo)) / (hi - lo) : rise[k]!;
    lo = hi;
    loR = rise[k]!;
  }
  return loR;
};
const slides = new Map<string, SlideRise>();
/** The rise of `t`'s late slide from `leaves` to `lands` (kept by the thing: made anew when its move, its let go, its rest or its landing place is another). */
const slideRiseOf = (t: Readonly<Thing>, move: Readonly<HandMove>, steps: HandSteps, leaves: number, lands: number, tickHz: number, firstMostM: number): SlideRise => {
  const had = slides.get(t.id);
  if (had && had.first === move.first && had.leaves === leaves && had.lands === lands && had.x === move.to[0] && had.y === move.to[1] && had.z === move.to[2]) return had;
  const made: SlideRise = { gone: [], rise: [], first: move.first, leaves, lands, x: move.to[0], y: move.to[1], z: move.to[2] };
  const first = placeOnMove(move, steps, leaves, tickHz).p;
  let last = first;
  let gone = 0;
  let rise = 0;
  const most = STEPS.goFirstStepM;
  for (let k = leaves + 1; k <= lands && k - leaves <= 600; k++) {
    const at = placeOnMove(move, steps, k, tickHz).p;
    const across = hyp2(at[0] - last[0], at[2] - last[2]);
    const room = Math.sqrt(Math.max(0, most * most - across * across));
    gone += across;
    // The tick before it was drawn no lower than its straight way's own height and its rise till then, the
    // lower of the two: from there the step up is `room` at the most.
    rise = Math.min(rise + (k === leaves + 1 ? Math.min(OVER.riseMPerM * across, firstMostM) : OVER.riseMPerM * across), room + Math.min(rise, last[1] - first[1]));
    made.gone.push(gone);
    made.rise.push(rise);
    last = at;
  }
  slides.set(t.id, made);
  return made;
};
export const OVER = { clearM: 0.004, sideM: 0.002, inM: 0.001, downMPerTick: 0.045, riseMPerM: 0.5, fallShare: 0.4, stepM: 0.058 } as const;
/**
 * HOW FAR A THING THAT GOES ON FROM A HAND, OR ALONE, MAY HAVE RISEN when it has gone `goneM` across (the lead's
 * B8026 item 4, Dec 15, 2026). `riseMPerM` of the way across, and on its FIRST step what is left under `stepM`:
 * `firstM` is its first step across, its longest (handsteps.ts, goAt; 50 mm at the most), so the first step is
 * `stepM` long at the most (under STEPS.stepMostM) and every later one shorter. Before, the first step rose
 * `riseMPerM` of itself and no more, 25 mm at the most: a pot piece that lies on the felt one step from the
 * player's ashtray (30 mm high) went into it. MEASURED on a trial join with the first table's four piles of
 * the pot (727536b9; tests/table.potstep, 3 rows red): 6.5 mm deep on its first step. Now the first step may
 * rise 29.4 mm at the least (a first step of 50 mm), 38.9 with one of 43.
 */
const riseBy = (goneM: number, firstM: number, firstMostM: number = Infinity, slide: SlideRise | null = null): number => {
  if (slide) return slideRiseAt(slide, goneM);
  const more = firstM > 0 && firstM < OVER.stepM ? Math.max(0, Math.sqrt(OVER.stepM * OVER.stepM - firstM * firstM) - OVER.riseMPerM * firstM) : 0;
  if (!(firstM > 0)) return OVER.riseMPerM * goneM;
  // `firstMostM`: the most the first step may rise (a piece of money a hand lets go: `firstRiseFromHand`).
  return Math.min(OVER.riseMPerM * firstM + more, firstMostM) * Math.min(1, goneM / firstM) + OVER.riseMPerM * Math.max(0, goneM - firstM);
};
/**
 * A PIECE OF MONEY A HAND LETS GO LEAVES IT IN STEP (the lead's B8026 item 4 (iii), Dec 15, 2026: "in step with
 * the hands that move it"; the men's bar, tests/men.reach, 4: "at the let go the stack's first step alone is no
 * longer than its last step in the hand"). Its first step alone is STEPS.goFirstStepM across at the most
 * (handsteps.ts, firstStepOf) and the hand's last step may be no longer, so a rise on that step made it the
 * longer of the two: MEASURED by the joiner on 3d36a079 (tests/men.reach, three whole nights, rough): 63 of
 * Vince's stacks, 7 rows red; here on aeb6f0c2: 97 of 201, 8 rows red. So its first step alone is the straight
 * way's, as before 3d36a079, and it rises from its second step on (`riseBy` with `firstMostM` 0: a step under
 * 56 mm). The hand's last step is not asked: the steps of a late touch are not the same on every tick
 * (withNamedTouch), and with the step read from them 15 of Vince's stacks were still the longer.
 */
const FIRST_RISE_FROM_HAND_M = 0;
const CARD_REACH_M = hyp2(kindOf("card").size[0], kindOf("card").size[2]) / 2;
const CARD_SIZE = kindOf("card").size;
/** How far a thing's outline reaches from its middle, seen from above: a round thing standing by its radius, any other by half its box's diagonal. */
const reachOf = (g: Readonly<Thing>): number => {
  const kind = kindOf(g.kind);
  return kind.shape === "disc" && !tipped(g as Thing) ? kind.size[0] / 2 : hyp2(kind.size[0], kind.size[2]) / 2;
};
/** How far the point (x, z) lies from the straight way `from` to `to`, seen from above. */
const offWay = (from: Vec3, to: Vec3, x: number, z: number): number => {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const len2 = dx * dx + dz * dz;
  const u = len2 > 0 ? Math.min(1, Math.max(0, ((x - from[0]) * dx + (z - from[2]) * dz) / len2)) : 0;
  return hyp2(x - from[0] - dx * u, z - from[2] - dz * u);
};
/** Does `g` stand with a box's outline seen from above (not a round thing, not a thing on its side)? */
const boxed = (g: Readonly<Thing>): boolean => kindOf(g.kind).shape !== "disc" && !tipped(g as Thing);
/**
 * How far the place (x, z) lies outside `g`'s outline, seen from above (0 on it or inside): a round thing and
 * a thing on its side by their reach from the middle, any other by its box as it is turned on the felt (the
 * lead's B8040 (2), Dec 15, 2026: "lower the arc to what clears"). Until this a box was asked by half its
 * diagonal all round: a banded stack is 134 by 63 mm and reached 74 mm to its long side, 42.5 mm more than it
 * is. MEASURED with the pile rule below in, night.first of seed 2 with the three men built, as drawn (a
 * probe): card.26, dealt to the player's place at (-148, 418 mm) at tick 24241, was 84.0 mm over its straight
 * way and 86.2 mm over the felt for the eight ticks before its last four, 30 to 60 mm from its place, for one
 * stack in the middle of his pile of 17 whose middle is 140 mm from that place. Numbers only, nothing made.
 */
const outsideOf = (g: Readonly<Thing>, x: number, z: number): number => {
  const dx = x - g.p[0];
  const dz = z - g.p[2];
  if (!boxed(g)) return Math.max(0, Math.sqrt(dx * dx + dz * dz) - reachOf(g));
  // The box's own x on the felt: its turn's first column, laid flat.
  const q = g.q;
  let ax = 1 - 2 * (q[1] * q[1] + q[2] * q[2]);
  let az = 2 * (q[0] * q[2] - q[1] * q[3]);
  const len = Math.sqrt(ax * ax + az * az);
  if (!(len > 1e-6)) return Math.max(0, Math.sqrt(dx * dx + dz * dz) - reachOf(g));
  ax /= len;
  az /= len;
  const size = kindOf(g.kind).size;
  const ox = Math.max(0, Math.abs(dx * ax + dz * az) - size[0] / 2);
  const oz = Math.max(0, Math.abs(dz * ax - dx * az) - size[2] / 2);
  return Math.sqrt(ox * ox + oz * oz);
};
/**
 * How far a card's outline (or a piece of money's) reaches to the side of its straight way `from` to `to`, seen from above, at the
 * widest of its turn on that way (from `fromYaw` to `toYaw`, nine turns between read): half its width when it
 * goes long side on, more as it turns. A card that makes whole turns on its way reaches by half its diagonal.
 */
const acrossOf = (t: Readonly<Thing>, from: Vec3, to: Vec3): number => {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const len = hyp2(dx, dz);
  const turns = fin(t.data.turns, 0);
  if (!(len > 0) || turns !== 0) return reachOf(t);
  const size = kindOf(t.kind).size;
  const fromYaw = fin(t.data.fromYaw, 0);
  const by = turnOnWay(fin(t.data.toYaw, 0) - fromYaw, 0);
  let most = 0;
  for (let i = 0; i <= 8; i++) {
    const yaw = fromYaw + (by * i) / 8;
    const c = Math.cos(yaw);
    const sn = Math.sin(yaw);
    // The card's own x lies along (c, -sn) on the felt, its own z along (sn, c); the way's side is (-dz, dx).
    const side = (size[0] / 2) * Math.abs(-dz * c - dx * sn) + (size[2] / 2) * Math.abs(-dz * sn + dx * c);
    if (side > most) most = side;
  }
  return Math.min(reachOf(t), most / len + OVER.clearM);
};
/** A piece of money: a banded stack or a roll. */
const isMoneyPiece = (t: Readonly<Thing>): boolean => t.kind === "stack" || t.kind === "roll";
const whole2 = (a: Vec3, b: Vec3): number => hyp2(b[0] - a[0], b[2] - a[2]);
/**
 * Can the thing on its way from `from` to `to` (`whole` across) be over `top` at no place where its outline can
 * reach `g`'s (`reach`: the two outlines' reach from their middles)? The most it may be drawn at a place is
 * the lesser of its rise from `from` (`riseBy` with its first step `firstM`; under 0 for one that rises by its
 * ticks: only the fall is asked) and its fall to `to` (`fallShare`); read at nine places of the stretch beside `g`.
 */
const cannotClear = (from: Vec3, to: Vec3, whole: number, g: Readonly<Thing>, reach: number, top: number, firstM: number, firstMostM: number, slide: SlideRise | null = null): boolean => {
  if (!(whole > 0)) return false;
  const ux = (to[0] - from[0]) / whole;
  const uz = (to[2] - from[2]) / whole;
  const along = (g.p[0] - from[0]) * ux + (g.p[2] - from[2]) * uz;
  const off = Math.abs((g.p[0] - from[0]) * uz - (g.p[2] - from[2]) * ux);
  const span = Math.sqrt(Math.max(0, reach * reach - off * off));
  const a = Math.min(whole, Math.max(0, along - span));
  const b = Math.min(whole, Math.max(0, along + span));
  // A box is asked by its own outline (`outsideOf`), at twice the places: where the thing's reach from its
  // middle does not come to it, it is not beside it, and one it is beside at no place is not gone over.
  // `clearM` is kept over a thing's top, not to its side: MEASURED with the outline in (the same night, a
  // probe): card.9 to the player's first place, 83.4 mm off its straight way at tick 31428 for the corner
  // of his pile of 14, 57.6 mm from that way (the card reaches 54.7).
  const box = boxed(g);
  const own = reach - reachOf(g);
  const places = box ? 16 : 8;
  for (let i = 0; i <= places; i++) {
    const s = a + ((b - a) * i) / places;
    if (box && outsideOf(g, from[0] + ux * s, from[2] + uz * s) > own) continue;
    const most = Math.min(firstM < 0 ? Infinity : from[1] + riseBy(s, firstM, firstMostM, slide), to[1] + 2 * OVER.fallShare * Math.sqrt((whole - s) * whole));
    if (most >= top) return false;
  }
  return true;
};
/**
 * IT COMES DOWN EVENLY FROM THE LAST THING IT GOES OVER (the lead's B8040 (2), Dec 15, 2026: "if a deal reads
 * as a lob from the seat in motion, lower the arc to what clears"). How far along its straight way from `from`
 * (`ux`, `uz` its way on the felt, `whole` across) the outline of the thing that goes, `own` from its middle,
 * is last over `g`'s: a round thing's by its reach, a box's read at 16 places and then halved eight times; or
 * under 0 where it is over it nowhere. Beside a thing a card was held up by `riseMPerM` of how far it was
 * from it, and a card slows as it goes: MEASURED on 54f2c5ca, night.first of seed 2 with the three men built,
 * as drawn (a probe): card.9, dealt to the player's first place over his roll, 58.2 mm over the felt at tick
 * 31427, came down 2.8, 4.0, 3.5, 3.0, 2.5, 2.0 and 1.4 mm in the next seven ticks and 19.1 and 19.8 mm in
 * its last two.
 */
const leavesAt = (from: Vec3, ux: number, uz: number, whole: number, g: Readonly<Thing>, own: number): number => {
  const along = (g.p[0] - from[0]) * ux + (g.p[2] - from[2]) * uz;
  const off = Math.abs((g.p[0] - from[0]) * uz - (g.p[2] - from[2]) * ux);
  const reach = reachOf(g) + own;
  if (off > reach) return -1;
  const span = Math.sqrt(reach * reach - off * off);
  const a = Math.min(whole, Math.max(0, along - span));
  const b = Math.min(whole, Math.max(0, along + span));
  if (!boxed(g)) return along - span > whole ? -1 : b;
  const places = 16;
  for (let i = places; i >= 0; i--) {
    const s = a + ((b - a) * i) / places;
    if (outsideOf(g, from[0] + ux * s, from[2] + uz * s) > own) continue;
    if (i === places) return b;
    let inS = s;
    let outS = a + ((b - a) * (i + 1)) / places;
    for (let k = 0; k < 8; k++) {
      const mid = (inS + outS) / 2;
      if (outsideOf(g, from[0] + ux * mid, from[2] + uz * mid) > own) outS = mid;
      else inS = mid;
    }
    return outS;
  }
  return -1;
};
/**
 * A PILE OF MONEY IS ONE THING TO A CARD THAT GOES BY IT (the lead's B8040 (2), Dec 15, 2026: "if a deal reads
 * as a lob from the seat in motion, lower the arc to what clears"). Each banded stack of a pile was asked alone,
 * so a card that could get over the lower ones and not the upper ones was lifted for the lower ones, beside a
 * pile it never got over. MEASURED on dab682dd, night.first of seed 2 with the three men built, as drawn (a
 * probe): card.12, dealt to Donnie's fifth place, 84.2 mm over its straight way and 88.2 mm over the felt at
 * tick 49558, 26 mm from that place, then down 88 mm in five ticks; beside it his pile of 18, 108 mm high.
 * The piece of money that lies highest over `g` (their middles no further apart, seen from above, than half a
 * banded stack's short side), or `g` itself.
 */
const PILE_NEAR_M = kindOf("stack").size[2] / 2;
const topOfPile = (list: readonly Thing[], g: Readonly<Thing>): Readonly<Thing> => {
  let top = g;
  for (const h of list) {
    if (h === g || !isMoneyPiece(h) || h.heldBy !== null || h.where !== "table" || h.data.path) continue;
    if (!(h.p[1] > top.p[1]) || hyp2(h.p[0] - g.p[0], h.p[2] - g.p[2]) > PILE_NEAR_M) continue;
    top = h;
  }
  return top;
};
/**
 * A CARD THAT RIDES A HOLD THAT IS NOT AT IT (the lead's B8040 (3), Dec 15, 2026: "the cards carried in the
 * hand through the glass and the stacks"). handsteps.ts asks of a giver that at the touch the hold is within
 * STEPS.touchMostM of the thing. Sal's gather is not so: MEASURED on 0ba8e5fb (a probe, night.first of seed
 * 2, the three men built): at the touch (tick 8692) his two holds are at (-142, 820, -146) and (142, 816,
 * -147) mm, 76 to 80 mm over the felt and 53 to 581 mm across from the 28 cards; they stand to 8712 and pull
 * 222 mm to him by 8728. Each card is drawn at the hold plus where it lay from it, so it goes that way on
 * the felt with no hand on it, and through what stands there: 190 card-ticks while it rides in Sal's stacks
 * and glass and the player's ashtray, die and roll on that one gather, and 35 more as it goes on.
 * Such a card goes over what stands in its way, in height only: it is `clearM` over a thing's top on every
 * tick it has moved (`stillM`) and its outline is within `sideM` of the thing's seen from above
 * (`outlinesMeet`), comes up to that and down from it by `RIDE_UP.mPerTick` a tick at the most, and has not
 * risen before the touch. A thing its
 * outline was over where it lay it lay under or against, and comes out from under as it lay. A card whose
 * hold IS at it is the hand's to carry, as before: this lifts none out of a hand. MEASURED after, the same
 * gather as drawn: 0 card-ticks in a thing while it rides or goes; the highest 89.2 mm over the felt (over
 * Sal's glass); the longest step 58.0 mm.
 */
export const RIDE_UP = { mPerTick: 0.025, sideM: 0.002, stillM: 0.001 } as const;
/** How far (px, pz) lies from the piece of line (ax, az) to (bx, bz). */
const fromPiece = (px: number, pz: number, ax: number, az: number, bx: number, bz: number): number => {
  const dx = bx - ax;
  const dz = bz - az;
  const len2 = dx * dx + dz * dz;
  const u = len2 > 0 ? Math.min(1, Math.max(0, ((px - ax) * dx + (pz - az) * dz) / len2)) : 0;
  return hyp2(px - ax - dx * u, pz - az - dz * u);
};
/**
 * Does the outline of a card that lies flat at `p`, turned by `yaw`, come within `byM` of the outline of `g`,
 * seen from above? The card is its own four-sided outline as it is turned, the thing a round one by its radius, a
 * thing that has gone over by its reach from its middle, any other its box as it is turned on the felt (the
 * lead's B8040 (2), Dec 15, 2026: "lower the arc to what clears"). Until this the card was asked at 35
 * places and the thing's outline grown 12 mm for the places between, so a card 12 mm BESIDE a thing was
 * lifted over it. MEASURED on 849624d2, night.first of seed 2 with the three men built, as drawn (a probe):
 * card.20 lay at Donnie's fifth place (255, -51 mm) at Sal's gather, 9 mm beside Donnie's pile of banded
 * stacks and never over it; from the touch it rose where it lay, 25 mm a tick, to 130.0 mm over the felt at
 * tick 69962, hung there 14 ticks until the hold pulled, and came down as it went. No list is made here.
 */
const outlinesMeet = (p: Vec3, yaw: number, g: Readonly<Thing>, byM: number, q: Quat | null = null): boolean => meets(p[0], p[2], yaw, g, byM, CARD_SIZE, q);
/** `outlinesMeet` for a card whose middle is over (px, pz). */
const meets = (px: number, pz: number, yaw: number, g: Readonly<Thing>, byM: number, box: readonly number[] = CARD_SIZE, q: Quat | null = null): boolean => {
  // The card's two half sides on the felt, turned by `yaw` as `qLying` turns it (either face: the same outline).
  // `box`: a piece of money that goes is asked by its own box, turned the same way.
  const c = Math.cos(yaw);
  const sn = Math.sin(yaw);
  // A gathering card can turn through an edge-on pose. Project its two actual half axes.
  const e1x = (q ? 1 - 2 * (q[1] * q[1] + q[2] * q[2]) : c) * (box[0]! / 2);
  const e1z = (q ? 2 * (q[0] * q[2] - q[1] * q[3]) : -sn) * (box[0]! / 2);
  const e2x = (q ? 2 * (q[0] * q[2] + q[1] * q[3]) : sn) * (box[2]! / 2);
  const e2z = (q ? 1 - 2 * (q[0] * q[0] + q[1] * q[1]) : c) * (box[2]! / 2);
  // The thing's middle from the card's.
  const dx = g.p[0] - px;
  const dz = g.p[2] - pz;
  let ax = 0;
  let az = 0;
  if (boxed(g)) {
    const gq = g.q;
    ax = 1 - 2 * (gq[1] * gq[1] + gq[2] * gq[2]);
    az = 2 * (gq[0] * gq[2] - gq[1] * gq[3]);
    const len = Math.sqrt(ax * ax + az * az);
    ax = len > 1e-6 ? ax / len : 0;
    az = len > 1e-6 ? az / len : 0;
  }
  if (ax === 0 && az === 0) {
    // Round, or asked as round: its middle within its radius and `byM` of the card's outline.
    const r = (kindOf(g.kind).shape === "disc" && !tipped(g as Thing) ? kindOf(g.kind).size[0] / 2 : reachOf(g)) + byM;
    const det = e1x * e2z - e1z * e2x;
    if (Math.abs(det) > 1e-12 && Math.abs((dx * e2z - dz * e2x) / det) <= 1 && Math.abs((e1x * dz - e1z * dx) / det) <= 1) return true;
    return (
      fromPiece(dx, dz, e1x + e2x, e1z + e2z, e1x - e2x, e1z - e2z) <= r ||
      fromPiece(dx, dz, e1x - e2x, e1z - e2z, -e1x - e2x, -e1z - e2z) <= r ||
      fromPiece(dx, dz, -e1x - e2x, -e1z - e2z, -e1x + e2x, -e1z + e2z) <= r ||
      fromPiece(dx, dz, -e1x + e2x, -e1z + e2z, e1x + e2x, e1z + e2z) <= r
    );
  }
  // A box, grown by `byM` each way: the two outlines are apart when one of their four sides' lines parts them.
  const size = kindOf(g.kind).size;
  const h1 = size[0] / 2 + byM;
  const h2 = size[2] / 2 + byM;
  const bx = -az;
  const bz = ax;
  if (Math.abs(dx * ax + dz * az) > h1 + Math.abs(e1x * ax + e1z * az) + Math.abs(e2x * ax + e2z * az)) return false;
  if (Math.abs(dx * bx + dz * bz) > h2 + Math.abs(e1x * bx + e1z * bz) + Math.abs(e2x * bx + e2z * bz)) return false;
  // Across the card's first side, and across its second.
  if (Math.abs(dz * e1x - dx * e1z) > Math.abs(e2z * e1x - e2x * e1z) + h1 * Math.abs(az * e1x - ax * e1z) + h2 * Math.abs(bz * e1x - bx * e1z)) return false;
  if (Math.abs(dz * e2x - dx * e2z) > Math.abs(e1z * e2x - e1x * e2z) + h1 * Math.abs(az * e2x - ax * e2z) + h2 * Math.abs(bz * e2x - bx * e2z)) return false;
  return true;
};
const notAtHold = (move: Readonly<HandMove>, steps: HandSteps): boolean => {
  const h = steps.holdAt(steps.touch);
  return hyp3(h[0] - move.from[0], h[1] - move.from[1], h[2] - move.from[2]) > STEPS.touchMostM;
};
// A flat ride allows 25 mm up to the next obstacle; a turning corner can
// add another 14 mm in that tick. Reserve 40 mm up and the remaining 30
// across on the 50 mm go. Clip distance along the same line, not time:
// the slowing path meets this line with a smaller stride and lands as before.
const GATHER_UP = STEPS.gatherFirstStepM;
const GATHER_ACROSS = Math.sqrt(STEPS.goFirstStepM ** 2 - GATHER_UP ** 2);
const gatherAcross = (p: Vec3, start: Vec3, n: number): void => {
  const dx = p[0] - start[0], dz = p[2] - start[2];
  const far = hyp2(dx, dz);
  const limit = GATHER_ACROSS * n;
  if (far > limit) {
    p[0] = start[0] + dx * limit / far;
    p[2] = start[2] + dz * limit / far;
  }
};
/** The height such a card is drawn at on `tick` of its ride (`lands`: the tick it lands on). */
const carriedOver = (list: readonly Thing[], t: Thing, move: Readonly<HandMove>, steps: HandSteps, tick: number, lands: number, tickHz: number, released?: Vec3): number => {
  const half = halfOf(t);
  // It rides as it lay and turns as it goes on (as `drawnOnMove` turns it): each tick is asked as it is drawn.
  const fromYaw = fin(t.data.fromYaw, 0);
  const turn = turnOnWay(fin(t.data.toYaw, 0) + fin(t.data.turns, 0) * Math.PI * 2 - fromYaw, fin(t.data.turns, 0));
  const leaves = move.cutAt !== null && move.cutAt < steps.letGo ? move.cutAt : steps.letGo;
  const own = reachOf(t);
  const startQ = move.kind === "gather" ? gatherTurn(t, 0) : null;
  const start = startQ ? released ?? placeOnMove(move, steps, leaves, tickHz).p : null;
  const point = (k: number): Vec3 => {
    const p = placeOnMove(move, steps, k, tickHz).p;
    if (start && k > leaves) gatherAcross(p, start, k - leaves);
    return p;
  };
  const here = point(tick);
  const base = Math.max(here[1], groundAt(here[0], here[2]).y + half);
  // Only the ticks from which the highest thing can still be come down from, or up to, matter. The ticks
  // after the hold lets it go are read too, to the one before it lands: what stands at the start of its way
  // on it is already over when it is let go (a thing that goes on rises by the way it has gone, and cannot
  // get over what stands a step away).
  // On release the card starts turning. Clear its low edge, not just its centre. Keep the
  // rise and fall within the remaining step budget and meet both ends of the same way.
  const up = released ? GATHER_UP : RIDE_UP.mPerTick;
  const span = Math.ceil(0.4 / up);
  const a = Math.max(released ? leaves + 1 : steps.touch, tick - span);
  const b = Math.min(lands - 1, tick + span);
  let need = base;
  for (let k = a; k <= b; k++) {
    const p = k === tick ? here : point(k);
    // A card that is still where it lay is lifted for nothing: it rises for a thing as it comes to it.
    if (hyp2(p[0] - move.from[0], p[2] - move.from[2]) <= RIDE_UP.stillM) continue;
    const u = Math.min(1, Math.max(0, (k - leaves) / Math.max(1, lands - leaves)));
    const yaw = fromYaw + turn * (1 - (1 - u) * (1 - u));
    const q = startQ && k > leaves ? gatherTurn(t, k - leaves, lands - leaves) : startQ;
    const below = released && q ? cardHalfUp(q) : half;
    for (const g of list) {
      if (g === t || g.heldBy !== null || g.where !== "table" || g.data.path) continue;
      const kind = kindOf(g.kind);
      if (kind.flat && kind.size[1] < 0.002) continue;
      const over = g.p[1] + halfOf(g) + OVER.clearM + below - up * Math.abs(k - tick);
      if (!(over > need)) continue;
      const reach = reachOf(g) + own + RIDE_UP.sideM;
      if (hyp2(p[0] - g.p[0], p[2] - g.p[2]) > reach) continue;
      if (hyp2(move.from[0] - g.p[0], move.from[2] - g.p[2]) <= reach && outlinesMeet(move.from, fromYaw, g, 0, startQ)) continue;
      if (!outlinesMeet(p, yaw, g, RIDE_UP.sideM, q)) continue;
      need = over;
    }
  }
  if (released) return Math.max(base, Math.min(need, released[1] + up * (tick - leaves), move.to[1] + up * (lands - tick)));
  const first = placeOnMove(move, steps, steps.touch, tickHz).p;
  const risen = Math.max(first[1], groundAt(first[0], first[2]).y + half) + RIDE_UP.mPerTick * (tick - steps.touch);
  return Math.max(base, Math.min(need, risen));
};
/**
 * Does the outline of a card that goes straight from `from` to `to` come within `OVER.sideM` of `g`'s on that
 * way, seen from above? The card is asked as it is turned where it passes the thing: it turns by `turnBy` from
 * `fromYaw` evenly with the way it has gone (a slide's turn and its way slow together: cards.ts, pathAt; a go
 * from a hand's the same, `drawnOnMove`). Read every 4 mm of the way on which its reach can touch the thing's.
 * Until this it was asked by the widest it is on its whole way, with the room counted twice (B8040 (2): "lower
 * the arc to what clears"). MEASURED on 90867ef1, night.first of seed 2 with the three men built, as drawn (a
 * probe): card.1, given up from the player's fifth place (148, 418 mm) at tick 12569, slid along x = 148 mm;
 * his glass stood at (238, 328 mm), its side 19.5 mm clear of the card's as it passed, and the card rose 25
 * mm a tick to 89.0 mm over the felt beside it. Numbers only, nothing made.
 */
const WAY_READ_M = 0.004;
const comesOverOnWay = (from: Vec3, to: Vec3, whole: number, fromYaw: number, turnBy: number, g: Readonly<Thing>, own: number, size: readonly number[] = CARD_SIZE): boolean => {
  const ux = (to[0] - from[0]) / whole;
  const uz = (to[2] - from[2]) / whole;
  const at = (g.p[0] - from[0]) * ux + (g.p[2] - from[2]) * uz;
  const reach = reachOf(g) + own + OVER.clearM;
  const a = Math.max(0, at - reach);
  const b = Math.min(whole, at + reach);
  if (a > b) return false;
  const n = Math.max(1, Math.ceil((b - a) / WAY_READ_M));
  for (let i = 0; i <= n; i++) {
    const s = a + ((b - a) * i) / n;
    if (meets(from[0] + ux * s, from[2] + uz * s, fromYaw + turnBy * (s / whole), g, OVER.sideM, size)) return true;
  }
  return false;
};
/**
 * Is the thing that goes still under `top` (the thing's top and its own half height) at a place of its way
 * where its outline, turned as it is there, is over `g`'s by more than `OVER.inM`? Its height at a place is
 * its rise from `from` (`riseBy`) or its straight way's own, the higher. Read as `comesOverOnWay` reads.
 */
const underOnWay = (from: Vec3, to: Vec3, whole: number, fromYaw: number, turnBy: number, g: Readonly<Thing>, own: number, size: readonly number[], top: number, firstM: number, firstMostM: number): boolean => {
  const ux = (to[0] - from[0]) / whole;
  const uz = (to[2] - from[2]) / whole;
  const at = (g.p[0] - from[0]) * ux + (g.p[2] - from[2]) * uz;
  const reach = reachOf(g) + own;
  const a = Math.max(0, at - reach);
  const b = Math.min(whole, at + reach);
  if (a > b) return false;
  const n = Math.max(1, Math.ceil((b - a) / WAY_READ_M));
  for (let i = 0; i <= n; i++) {
    const s = a + ((b - a) * i) / n;
    const y = Math.max(from[1] + riseBy(s, firstM, firstMostM), from[1] + (to[1] - from[1]) * (s / whole));
    if (y < top && meets(from[0] + ux * s, from[2] + uz * s, fromYaw + turnBy * (s / whole), g, -OVER.inM, size)) return true;
  }
  return false;
};
/**
 * A PIECE OF MONEY GIVES WAY TO THE SIDE OF A THING IT CANNOT GO OVER (the lead's B8157 and B8167, Dec 15,
 * 2026: "fix real collisions", "contact at longer actions"). A thing too tall to get over is not gone over
 * (`cannotClear`), and the piece went on its straight way through the thing's side. MEASURED on the joined
 * tip with the three men built (tests/table.potpushed, point 9, night.first of seed 2): stack.Sal.14 of the
 * player's pot, 95 mm over the felt for his glass, a corner 4.67 mm inside his whiskey bottle (280 mm high,
 * 114 mm beside the way) on one tick.
 * `p` is where the piece is drawn on this tick, turned by `yaw`; `bottom` its underside. Where its outline is
 * over a thing that stands (no card, no money) by more than `OVER.inM` and its underside is under that thing's
 * top, it is drawn to the side of its way, away from the thing, by the least of `DODGE.stepM` steps that
 * brings its outline `OVER.sideM` clear, `DODGE.mostM` at the most: a thing that stands further into its way
 * than that it goes through as before (the way round is not made here). Only across the way; its height and
 * its turn are as they were. Returns how far to the side (signed along the way's left), 0 for none.
 */
export const DODGE = { mostM: 0.012, stepM: 0.001 } as const;
const sideOfTall = (list: readonly Thing[], t: Readonly<Thing>, from: Vec3, to: Vec3, p: Vec3, yaw: number, size: readonly number[]): number => {
  const whole = hyp2(to[0] - from[0], to[2] - from[2]);
  if (!(whole > 0)) return 0;
  const nx = -(to[2] - from[2]) / whole;
  const nz = (to[0] - from[0]) / whole;
  const own = reachOf(t);
  const bottom = p[1] - halfOf(t as Thing);
  let by = 0;
  for (const g of list) {
    if (!g || g === t || g.heldBy !== null || g.where !== "table" || g.data.path || isMoneyPiece(g)) continue;
    const kind = kindOf(g.kind);
    if (kind.flat && kind.size[1] < 0.002) continue;
    if (!(g.p[1] + halfOf(g) > bottom + OVER.inM)) continue;
    if (hyp2(g.p[0] - p[0], g.p[2] - p[2]) > reachOf(g) + own + DODGE.mostM) continue;
    if (!meets(p[0] + nx * by, p[2] + nz * by, yaw, g, -OVER.inM, size)) continue;
    // Away from the thing: to the side of the way the thing's middle is not on.
    const away = (g.p[0] - p[0]) * nx + (g.p[2] - p[2]) * nz > 0 ? -1 : 1;
    let found = false;
    for (let d = DODGE.stepM; d <= DODGE.mostM + 1e-9; d += DODGE.stepM) {
      if (meets(p[0] + nx * (by + away * d), p[2] + nz * (by + away * d), yaw, g, OVER.sideM, size)) continue;
      by += away * d;
      found = true;
      break;
    }
    if (!found) return 0;
  }
  return Math.abs(by) <= DODGE.mostM + 1e-9 ? by : 0;
};
/**
 * How far along its straight way from `from` a card's outline, turned as it is there (`comesOverOnWay`), is
 * last over `g`'s by more than `OVER.inM`, seen from above: -1 when it never is, `whole` when it lies so at
 * its place.
 */
const outlineLeavesAt = (from: Vec3, to: Vec3, whole: number, fromYaw: number, turnBy: number, g: Readonly<Thing>, own: number, size: readonly number[] = CARD_SIZE): number => {
  const ux = (to[0] - from[0]) / whole;
  const uz = (to[2] - from[2]) / whole;
  const at = (g.p[0] - from[0]) * ux + (g.p[2] - from[2]) * uz;
  const reach = reachOf(g) + own;
  const a = Math.max(0, at - reach);
  const b = Math.min(whole, at + reach);
  if (a > b) return -1;
  const over = (s: number): boolean => meets(from[0] + ux * s, from[2] + uz * s, fromYaw + turnBy * (s / whole), g, -OVER.inM, size);
  const n = Math.max(1, Math.ceil((b - a) / WAY_READ_M));
  for (let i = n; i >= 0; i--) {
    const s = a + ((b - a) * i) / n;
    if (!over(s)) continue;
    if (i === n) return b;
    let inS = s;
    let outS = a + ((b - a) * (i + 1)) / n;
    for (let k = 0; k < 6; k++) {
      const mid = (inS + outS) / 2;
      if (over(mid)) inS = mid;
      else outS = mid;
    }
    return outS;
  }
  return -1;
};
/**
 * A PIECE OF MONEY THAT HAS NOT LEFT YET STANDS IN THE WAY OF ONE THAT HAS (the lead's B8157, Dec 15, 2026:
 * "handle the pot route ... failures on the new tip", "fix real collisions and keep checks strict"). The
 * pieces of one pot leave one after another (B8026, 4 iii), and the world has every one of them on its path
 * from the tick of the push, so a piece that had not left was gone over by none (`data.path`, below).
 * MEASURED on the joined tip (the stage's 5e8e190f with the first table's 9a59ad7d, tests/table.potstep row
 * 12, hand.whole of seeds 2 and 5, the pot pushed to the player with no steps for a pot): stack.Donnie.14,
 * the third to leave, on its second tick alone (11 ticks after the push) 1.91 mm inside stack.You.14, the
 * last to leave (15 ticks after), which lay 137 mm along its way and 15 mm beside it.
 * `g` is such a piece (on its path, not held). Where it is drawn standing where it lay on `tick` (its man's
 * action not written yet, or its own first step not come: `placeOnMove`), a copy of it at that place as it
 * lay is given; else null: one that is on its way, one that is not out yet (`notOutYet`), one with no stamp
 * or no steps (drawn where the world has it). Only one within `nearM` and its own reach of the straight way
 * `from` to `to` is asked, so a pot's push asks few.
 */
const stillLies = (world: Readonly<World>, g: Readonly<Thing>, tick: number, from: Vec3, to: Vec3, nearM: number): Thing | null => {
  if (typeof g.data.mvSeat !== "string" || notOutYet(g)) return null;
  const x = fin(g.data.mvFx, NaN);
  const y = fin(g.data.mvFy, NaN);
  const z = fin(g.data.mvFz, NaN);
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return null;
  if (offWay(from, to, x, z) > reachOf(g) + nearM) return null;
  if (!waitingForHisAction(g)) {
    const on = withNamedTouch(world, g as Thing, stepsOnMove(world.things.list, g as Thing), tick);
    if (!on || placeOnMove(on.move, on.steps, tick, config.clock.tickHz).part !== "stands") return null;
  } else if (!hasGiver(g.data.mvSeat as ManName)) return null;
  return { ...(g as Thing), p: [x, y, z], q: qLying(fin(g.data.fromYaw, 0), true), where: "table" };
};
/**
 * The height a card that goes from `from` to `to` is drawn at when the straight way has it at `p`: `p`'s own,
 * or over what stands there. Only a thing the card's outline can reach on that straight way is gone over
 * (B8040 (2): "lower the arc to what clears"): a bottle that stands beside the way lifts nothing. `lay` says
 * the card lay on the felt at `from`: a thing its outline reached there it lay under or against, and it comes
 * out from under it as it lay, not up through it.
 */
const overWhatStands = (list: readonly Thing[], t: Thing, from: Vec3, to: Vec3, p: Vec3, lay = false, ticksOn = 0, firstM: number = STEPS.goFirstStepM, firstMostM: number = Infinity, turnBy: number | null = null, ticksLeft: number = Infinity, overMoney = true, world: Readonly<World> | null = null, tick = 0, slide: SlideRise | null = null, underMostM: number = Infinity): number => {
  const half = halfOf(t);
  const across = acrossOf(t, from, to);
  const own = reachOf(t);
  const money = isMoneyPiece(t);
  const size = kindOf(t.kind).size;
  const whole = hyp2(to[0] - from[0], to[2] - from[2]);
  let need = p[1];
  let held = -Infinity;
  // A PIECE OF MONEY A HAND LETS GO BESIDE A THING RISES ON ITS FIRST STEP (the lead's B8157 and B8167, Dec 15,
  // 2026: "fix real collisions", "contact at longer actions"). Its first step alone rises nothing
  // (FIRST_RISE_FROM_HAND_M), and from the second `riseMPerM` of its way: a thing one step from where the hand
  // lets go it is still under when its outline comes over it. MEASURED on the joined tip with the three men
  // built (tests/table.potpushed, point 9, night.first of seed 2): the dealer pushes the pot along the felt
  // and lets go 130 mm from the player's ashtray (its top 30 mm over the felt): stack.Vince.3 of Vince's pot
  // 10.18 mm inside it on its second tick alone, stack.Donnie.9 5.14 mm, stack.Vince.13 of the player's pot
  // 1.60 mm. Now: where its outline as it is turned comes over a thing while it is still under that thing's
  // top (`underOnWay`), it rises on its first step too (`riseBy` with no `firstMostM`: that step is
  // OVER.stepM long at the most). A piece with no such thing on its way leaves the hand level, as before.
  let firstMost = firstMostM;
  let under = false;
  for (const on of list) {
    if (!on || on === t || on.heldBy !== null) continue;
    let g: Readonly<Thing> = on;
    if (on.data.path) {
      // A piece of money the world has on its way and that is still drawn where it lay stands there (`stillLies`).
      if (!money || !overMoney || world === null || !isMoneyPiece(on)) continue;
      const still = stillLies(world, on, tick, from, to, own + across + OVER.clearM);
      if (!still) continue;
      g = still;
    } else if (on.where !== "table") continue;
    // A stack that lay on it in the pile they go back from, and lies over its place where they come to: it is
    // drawn over it all the way (`pileMateUnder`, onMoveOf), no thing that stands there before it lands.
    // MEASURED before (tests/table.awardride, BYHANDS=1, seed 1): the world has both at rest before the hand has
    // let them go, and the lower one was drawn 10 mm over the upper one's place to its last tick on the way.
    if (money && pileMates(t, g) && Number(g.data.mvFy) > Number(t.data.mvFy) && g.p[1] > to[1] && meets(to[0], to[2], fin(t.data.toYaw, 0), g, -OVER.inM, size)) continue;
    const kind = kindOf(g.kind);
    // A card, a bill, a card of words: a card comes to lie on those, it does not go over them.
    if (kind.flat && kind.size[1] < 0.002) continue;
    // A PIECE OF MONEY GOES OVER MONEY TOO (the lead's B8026 (4 i and iii), Dec 15, 2026: "no dealt card passes
    // through ... any thing on the felt", "the pot's push and gather"). Until this it was lifted over no money
    // (3d36a079). MEASURED on a trial join of 1e901f58 with the first table's f11bb5f5, night.first of seed 5
    // with the three men built, as drawn (a probe): 1,770 pair-ticks of a stack that goes more than 1 mm inside
    // one drawn at rest, 892 pairs; tests/table.potstep row 12, hand.whole of seeds 2, 5, 9: 77 to 91 of 100 to
    // 113 piece-ticks of one pot, to 27.00 mm deep in the winner's roll and 2.00 mm in the top of the pile it
    // lands on. Two kinds of money are not gone over. The money its own outline was over where it lay it lay
    // on, under or against, and it leaves as it lay. The pile it lands on (the pieces under its own outline at
    // its place, their tops no higher than its underside there) it comes over with no room kept, which is the
    // height it lands at: it is level before its outline comes over the pile, not up through the pile's side.
    // A piece that slides late on a push's clock (`overMoney` false) is lifted over no money, as before: its
    // step across is its longest (50 mm, tests/table.touchlate: "no step of a slide is over 50 mm"), and a rise
    // on it made it longer: MEASURED with it lifted, that file, seed 1987: 50.36 mm.
    let landsOn = false;
    if (money && isMoneyPiece(g)) {
      if (!overMoney) continue;
      const reach = reachOf(g) + own;
      if (hyp2(from[0] - g.p[0], from[2] - g.p[2]) <= reach && meets(from[0], from[2], fin(t.data.fromYaw, 0), g, -OVER.inM, size)) continue;
      landsOn = g.p[1] + halfOf(g) <= to[1] - half + 1e-6 && hyp2(to[0] - g.p[0], to[2] - g.p[2]) <= reach && meets(to[0], to[2], fin(t.data.toYaw, 0), g, -OVER.inM, size);
    }
    const over = g.p[1] + halfOf(g) + (landsOn ? 0 : OVER.clearM) + half;
    if (!(over > need)) continue;
    const reach = reachOf(g) + own;
    if (offWay(from, to, g.p[0], g.p[2]) > reachOf(g) + across + OVER.clearM) continue;
    // A card whose turn on the way is known (`turnBy`) is asked as it is turned where it passes (`comesOverOnWay`).
    if (turnBy !== null && whole > 0 && !comesOverOnWay(from, to, whole, fin(t.data.fromYaw, 0), turnBy, g, own, size)) continue;
    if (lay && hyp2(from[0] - g.p[0], from[2] - g.p[2]) <= reach) continue;
    // What it cannot get over it is not thrown up at (B8040 (2): "lower the arc to what clears"): MEASURED on
    // the trial join, night.first of seed 2: a pot piece bound for Donnie was drawn 184.0 mm over its straight
    // way beside his whiskey bottle (280 mm high) and was still under its top.
    if (cannotClear(from, to, whole, g, reach, g.p[1] + halfOf(g) + half, lay ? -1 : firstM, firstMost, slide)) continue;
    if (!lay && !slide && money && turnBy !== null && whole > 0 && !under && firstMost !== Infinity && underOnWay(from, to, whole, fin(t.data.fromYaw, 0), turnBy, g, own, size, g.p[1] + halfOf(g) + half, firstM, firstMost)) {
      // (`underMostM`: where the hand's last step says how far that first step may rise, `heldBackOf`.)
      firstMost = underMostM;
      under = true;
    }
    // Nor at the lower pieces of a pile whose top it cannot get over (`topOfPile`).
    if (isMoneyPiece(g)) {
      const top = topOfPile(list, g);
      if (top !== g && cannotClear(from, to, whole, top, reachOf(top) + own, top.p[1] + halfOf(top as Thing) + half, lay ? -1 : firstM, firstMost, slide)) continue;
    }
    let y = over - OVER.riseMPerM * Math.max(0, outsideOf(g, p[0], p[2]) - own);
    // IT DOES NOT COME DOWN INTO A THING ITS TURNING OUTLINE IS STILL OVER (the lead's B8026 (4 i), Dec 15,
    // 2026: "no dealt card passes through the ashtray or any thing on the felt"). The way's end brings every
    // card down (`fallShare`, below) whatever stands by its place. MEASURED on a trial join of 9a780e8d with
    // the first table's 7df684ca, night.first with the three men built, as drawn (a probe): seed 5, card.23
    // dealt by Sal to Vince's fifth place (-260, -154 mm) 5.25 mm inside the top of the dealer's own pile of
    // banded stacks (its middle about -230, -250 mm, turned 14 degrees) at tick 72065, three ticks before it
    // lay, 6 such card-ticks in the night; seed 2, card.33, 1.98 mm at tick 64078, the same pile. By those
    // places the pile is about 17 mm clear of the card as it lies; the card, still turning, has a corner
    // over the pile's. So: while its outline as it is turned is over the thing's by more than `inM` it stays
    // over the thing, and from there it comes down evenly to its place (`held`), no faster than it can (below).
    if (!lay && turnBy !== null && whole > 0) {
      const last = outlineLeavesAt(from, to, whole, fin(t.data.fromYaw, 0), turnBy, g, own, size);
      if (last >= 0 && last < whole) {
        const gone = ((p[0] - from[0]) * (to[0] - from[0]) + (p[2] - from[2]) * (to[2] - from[2])) / whole;
        const h = gone <= last ? over : to[1] + (over - to[1]) * Math.sqrt(Math.max(0, whole - gone) / (whole - last));
        if (h > held) held = h;
      }
    }
    // Past the thing it comes down to its place evenly (`leavesAt`): a thing that goes on from a hand slows by
    // the root of the share of its way left, so that root is its ticks left, and the height goes with it.
    if (!lay && y > need && whole > 0) {
      const ux = (to[0] - from[0]) / whole;
      const uz = (to[2] - from[2]) / whole;
      const gone = (p[0] - from[0]) * ux + (p[2] - from[2]) * uz;
      const leaves = leavesAt(from, ux, uz, whole, g, own);
      if (leaves >= 0 && leaves < whole && gone > leaves) {
        const even = to[1] + (over - to[1]) * Math.sqrt(Math.max(0, whole - gone) / (whole - leaves));
        if (even < y) y = even;
      }
    }
    if (y > need) need = y;
  }
  if (!(need > p[1])) return p[1];
  const left = hyp2(to[0] - p[0], to[2] - p[2]);
  // From a hand it rises by the way across it has gone (`riseBy`); a card the world slides alone (`lay`) by its
  // ticks on the way, as much a tick as a card let go by a hand rises at its fastest (`riseMPerM` of STEPS.goFirstStepM).
  const rise = lay ? OVER.riseMPerM * STEPS.goFirstStepM * ticksOn : riseBy(hyp2(p[0] - from[0], p[2] - from[2]), firstM, firstMost, slide);
  // What it is held over (`held`) it is not brought under by the way's end, but it is never higher than it
  // can come down from in the ticks it has left, `downMPerTick` each (a drawn step is 60 mm at the most).
  const most = Math.min(from[1] + rise, Math.max(to[1] + 2 * OVER.fallShare * Math.sqrt(left * whole), Math.min(held, to[1] + OVER.downMPerTick * ticksLeft)));
  return Math.max(p[1], Math.min(need, most));
};

/** What `drawnOnMove` says: the place and the turn, what the thing is doing, and whether it is drawn at all. */
export interface DrawnOnMove extends Pose {
  part: MovePart;
  /** A stack a man tops up with is not there before his hand brings it up (B567, 2). */
  hidden: boolean;
  /** A card that left a man's hand onto its path: the share of its way from that hand that is on `p` (cards.ts, wayShareOf). */
  way?: number;
  /** A card that goes over what stands: how far over its straight way it is drawn, metres (`overWhatStands`). */
  lift?: number;
}

/** Whether the roll of the own break that stack `t` came out of (same seat, same `mvOwn`) is written with his action and not yet away. */
const ownRollStillSeen = (list: readonly Thing[], t: Readonly<Thing>): boolean => {
  const d = t.data;
  if (t.kind !== "stack" || typeof d.mvOwn !== "number" || d.mvFromHand !== true) return false;
  for (const r of list) {
    if (!r || r.kind !== "roll" || r.data.mvOwn !== d.mvOwn || r.data.mvSeat !== d.mvSeat) continue;
    return r.where !== "away" && r.data.mvKind === "roll_in" && r.data.mvAlone !== true && typeof r.data.mvSince === "number";
  }
  return false;
};
/**
 * Whether a stack out of his hand of the own break that `t` (its roll, or a stack of it) is of is drawn where the
 * world has it: on the table, in no hand, with no drawing of a move left (B10792).
 */
const ownBreakLies = (world: Readonly<World>, t: Readonly<Thing>, tick: number): boolean => {
  const d = t.data;
  if (typeof d.mvOwn !== "number" || typeof d.mvSeat !== "string") return false;
  for (const s of world.things.list) {
    if (!s || s.kind !== "stack" || s.data.mvOwn !== d.mvOwn || s.data.mvSeat !== d.mvSeat || s.data.mvFromHand !== true) continue;
    if (s.where === "man" || s.where === "away") continue;
    if (onMoveOf(world, s, tick) === null) return true;
  }
  return false;
};
/**
 * Where a thing on a man's move is drawn on a tick, or null for a thing drawn where the world has it: one
 * with no stamp or no steps, one the player holds, and one that has landed and that the world has laid to
 * rest too.
 */
export const drawnOnMove = (world: Readonly<World>, t: Thing, tick: number): DrawnOnMove | null => {
  const first = onMoveOf(world, t, tick) ?? aloneOver(world, t, tick);
  if (!first && t.kind === "card" && t.data.spot === "deck") {
    const cut = deckCut(world, tick);
    if (cut && cut.dx && t.p[1] > cut.mid) {
      return { p: [t.p[0] + cut.dx, t.p[1], t.p[2]], q: t.q, part: "rides", hidden: false };
    }
  }
  // NO DOUBLE DISPLAY OF A MAN'S OWN BREAK (the lead's B9038, B9047, Dec 16, 2026; money.ts, breakRoll): a stack out
  // of his hand that is of his own break is not seen while that break's roll, written with his action, is not yet
  // away. MEASURED (tests/table.ownbreak, a made-up giver): with the stacks' touch on the roll's let go tick the
  // roll and the stacks were both seen for 1 tick. Seen or not only: no place, way or count is touched.
  // ONE OF THE TWO ON EVERY TICK, HIS RAISE CUT TOO (the lead's B10792, Dec 17, 2026). MEASURED on men_builder's
  // Vince six (ad7dbab0ea) and with a made-up giver (tests/table.ownbreak): his raise cut before his hand is at
  // the roll, the five went on alone and lay, drawn by the world, while the roll was not yet away: both seen on 4
  // ticks (+69..+72), to 39 with an earlier cut. From the tick a stack of the break is drawn where the world
  // has it the roll is not seen and every stack of the break is. Seen or not only, as above.
  const lies = first && !first.hidden && (t.kind === "roll" ? t.data.mvKind === "roll_in" : ownRollStillSeen(world.things.list, t)) && ownBreakLies(world, t, tick);
  const drawn = first && !first.hidden && (t.kind === "roll" ? lies : !lies && ownRollStillSeen(world.things.list, t)) ? { ...first, hidden: true } : first;
  // A card put on a path from a man's hand (a fold, a discard, a gather): it is not at the path's start at
  // once. What is left of its way from the hand rides on the place (cards.ts, wayLeftOf).
  const ride = drawn ? wayLeftOf(t) : null;
  if (!drawn || !ride) return drawn;
  const whole = wayShareOf(t);
  // With a hand's steps it has come down to where it lies by the tick that hand is at it: from the tick his
  // action was written the share goes evenly to nothing at the touch, and is never more than the world's.
  // A move that goes alone (no steps of a hand: `aloneSteps`) has no touch: the world's share rides on it to
  // its end, whatever part of the move it is in.
  let way = whole;
  const on = t.heldBy === null && !waitingForHisAction(t) ? stepsOnMove(world.things.list, t) : null;
  if (on && !on.alone && Number.isFinite(on.steps.touch) && on.steps.touch < Number.MAX_SAFE_INTEGER) {
    if (drawn.part !== "stands") way = 0;
    else {
      const known = Number.isFinite(Number(t.data.mvKnown)) ? Math.max(on.move.first, Number(t.data.mvKnown)) : on.move.first;
      const of = whole > 0 ? Number(t.data.fanUp) / whole : 1;
      const atKnown = Math.min(1, whole + Math.max(0, tick - known) / Math.max(1, of));
      way = Math.min(whole, atKnown * Math.max(0, (on.steps.touch - tick) / Math.max(1, on.steps.touch - known)));
    }
  }
  const k = whole > 0 ? way / whole : 0;
  return { ...drawn, p: [drawn.p[0] + ride[0] * k, drawn.p[1] + ride[1] * k, drawn.p[2] + ride[2] * k], way };
};
/**
 * A CARD THE WORLD MOVES WITH NO HAND GOES OVER WHAT STANDS TOO (the lead's B8026 item 4 (ii), Dec 15, 2026). A
 * card the player gave up lies where he threw it and is slid to the discards on the felt, in a straight line,
 * by no man's stamp (cards.ts, discard): MEASURED on 699c4ad6, night.first of seed 2 with the three men built,
 * as drawn (a probe): such cards were in the player's roll on 9 ways (to 10.2 mm), his ashtray on 9 (to
 * 24.07 mm), a die on 25, the pot's stacks on 20. A slide slows as a card let go does (pathAt: the step is the
 * first step times the root of the share of the way left), so the same sum holds: `overWhatStands` from the
 * way's start to its end, the rise counted by its ticks on the way (a slide may be slow). Null when it needs
 * no lift (it is drawn where the world has it, as before), while it waits to start, for one that flies (the
 * world's own arc), and for a card with a way from a hand still on it (`wayLeftOf`: drawn as before).
 */
const aloneOver = (world: Readonly<World>, t: Thing, tick: number): DrawnOnMove | null => {
  // With no man's scene the drawing is the world's, for this as for a dealt card (tests/table.handsteps, "with no giver").
  if (!hasGiver("Sal") && !hasGiver("Vince") && !hasGiver("Donnie")) return null;
  if (t.kind !== "card" || !t.data.path || t.heldBy !== null || (t.where !== "air" && t.where !== "table") || typeof t.data.mvSeat === "string") return null;
  if (!(tick > fin(t.data.pathT0, 0)) || wayLeftOf(t)) return null;
  const list = world.things.list;
  const from: Vec3 = [fin(t.data.fromX, t.p[0]), fin(t.data.fromY, t.p[1]), fin(t.data.fromZ, t.p[2])];
  // One that lay on a pile flies by the world's own arc (cards.ts, pathAt), which knows the felt and not what
  // stands on it: it is drawn on that arc, and over what stands where the arc is lower. MEASURED on a trial
  // join with the first table's four piles of the pot (727536b9), hand.whole of seeds 2, 5, 9: a card the
  // player gave up lay on a pile of the pot, flew, and came down 1.4 to 5.6 mm in a pot stack by the discards.
  // A card that only slides turns evenly with its way (cards.ts, pathAt): it is asked as it is turned where it passes a thing.
  const turnBy = !(fin(t.data.pathFly, 0) > 0) && fin(t.data.turns, 0) === 0 ? fin(t.data.toYaw, 0) - fin(t.data.fromYaw, 0) : null;
  const y = overWhatStands(list, t, from, pathAt(list, t, pathEnd(t)).p, t.p, true, tick - fin(t.data.pathT0, 0), STEPS.goFirstStepM, Infinity, turnBy);
  return y > t.p[1] ? { p: [t.p[0], y, t.p[2]], q: [t.q[0], t.q[1], t.q[2], t.q[3]], part: "goes", hidden: false, lift: y - t.p[1] } : null;
};
/**
 * A stack that is not on the table before a hand brings it: one he tops up with (B567, 2), and one he pulls
 * out for a push of his (an ante, a call, a bet, a raise he has too few stacks for: `mvFromHand`). It is made
 * at his hand's place in the air, and is not drawn standing there (B844, 2).
 */
const notOutYet = (t: Readonly<Thing>): boolean => t.data.mvKind === "top_up" || t.data.mvFromHand === true;
/**
 * A PIECE OF MONEY IS DRAWN OVER THE CARDS THAT LIE UNDER IT (the lead's B8040 (3), Dec 15, 2026: "then (iii)
 * the pot"). A card is 0.3 mm thick and nothing asked it: `overWhatStands` leaves out what a card comes to
 * lie on, and a piece a hand has was drawn at the hold. MEASURED on a trial join of 9a1aa417 with the first
 * table's 7df684ca (the pot on four piles apart), night.first of seed 2 with the three men built, as drawn
 * (a probe): 70 times a piece of a pot Sal's hand pulled to its winner was drawn through a given-up card
 * that lay on the felt, 65 while it rode his hand and 5 as it went on, to 6.78 mm.
 * The height of the middle of piece `t`, drawn at `p` turned by `q`: `p`'s own, or `MONEY_OVER_CARD_M` over
 * the top of the highest card at rest on the table that its outline is over, seen from above (within
 * `RIDE_UP.sideM`). In height only, and no hand is moved for it.
 */
export const MONEY_OVER_CARD_M = 0.002;
const overLyingCards = (list: readonly Thing[], t: Thing, p: Vec3, q: Quat): number => {
  const half = halfOf(t);
  const own = reachOf(t);
  let need = p[1];
  let here: Thing | null = null;
  for (const g of list) {
    if (g.kind !== "card" || g.heldBy !== null || g.where !== "table" || g.data.path) continue;
    const over = g.p[1] + halfOf(g) + MONEY_OVER_CARD_M + half;
    if (!(over > need)) continue;
    if (hyp2(p[0] - g.p[0], p[2] - g.p[2]) > own + CARD_REACH_M + RIDE_UP.sideM) continue;
    // The card as it lies: the way of its first side on the felt, as `meets` turns a card by its yaw.
    const yaw = Math.atan2(-2 * (g.q[0] * g.q[2] - g.q[1] * g.q[3]), 1 - 2 * (g.q[1] * g.q[1] + g.q[2] * g.q[2]));
    here ??= { ...t, p, q };
    if (meets(g.p[0], g.p[2], yaw, here, RIDE_UP.sideM)) need = over;
  }
  return need;
};
/**
 * ONE LANDING FOR A POT'S STACK THAT THE PILLAR IN HIS HAND IS STILL OVER (the lead's B9053 and B9076, Dec 16, 2026:
 * "own the actual one-landing fix for 27090, preserving release and stack continuity").
 * MEASURED before on the 52-tick trial 4095d25fe573 (tests/table.awardride SEED=1987 MOST_TICKS=27400, the roll
 * broken on 27089, sent 27090): stack.You.19 let go on +35 from the top of the pillar, across in 3 ticks, lying on
 * +38 at (-42, 749, -71) mm, 43.3 mm down in that tick, while stack.You.15 to 18 rode in his right hand at
 * (-94, 768 to 786, -37) mm over where it lands: drawn down past all four. Held over them in the drawing alone
 * (the trial 4c1d7e8b2584) it was past none, but the world laid it on +40 and the drawing on +45
 * (tests/table.rollsplit, "the world's landing tick against the drawing's").
 * NOW the tick it is first drawn lying is read once, on the stamp's tick, from the drawing itself (`changeLandsAt`)
 * and kept on the stack (`mvLandsAt`; handsteps.ts, `landsAt`): `landingTickOf` gives it, so the world's way ends
 * on it (rollways.ts) and every reader of the landing has one tick. Its let go and its way across are its own,
 * as before; from the end of that way to that tick it is over the pillar and is said to go on ("goes"), not to
 * lie. The drawing below is made from its own way (`ownMove`), so it is the same with the tick kept and without.
 */
const ownMove = (move: Readonly<HandMove>): HandMove => {
  if (move.landsAt === undefined) return move as HandMove;
  const { landsAt: _later, ...own } = move;
  return own as HandMove;
};
const onMoveOf = (world: Readonly<World>, t: Thing, tick: number, memo?: Map<string, DrawnOnMove | null>, bare = false): DrawnOnMove | null => {
  const d = onMoveOwn(world, t, tick, memo, bare);
  if (!d || bare || d.part !== "landed" || !(Number(d.lift) > 0)) return d;
  return typeof t.data.mvLandsAt === "number" && typeof t.data.mvCut !== "number" && tick < t.data.mvLandsAt ? { ...d, part: "goes" } : d;
};
/**
 * The tick a pot's stack of a change is first drawn lying, where the pillar in his hand keeps it up past the end of
 * its own way across; null where it lies at the end of that way, and for every other thing.
 */
export const changeLandsAt = (world: Readonly<World>, t: Thing): number | null => {
  // (B10978: and a stack of a push out of his own break, by the same reading: `ownPushStack`.)
  if (t.kind !== "stack" || !(t.data.mvKind === "change_out" || ownPushStack(t, t.data.mvKind)) || t.data.spot === "pile" || t.data.mvAlone === true || typeof t.data.mvCut === "number") return null;
  const on = stepsOnMove(world.things.list, t);
  if (!on || on.alone === true || !(on.steps.letGo < Number.MAX_SAFE_INTEGER)) return null;
  const tickHz = config.clock.tickHz;
  const own = landingTickOf(ownMove(on.move), on.steps, tickHz);
  const most = own + Math.ceil(CHANGE_DOWN_LATE_SECONDS * tickHz) + 1;
  planning++;
  try {
    for (let k = own; k <= most; k++) {
      const d = onMoveOwn(world, t, k);
      if (!d || !(Number(d.lift) > 0)) return k > own ? k : null;
    }
  } finally {
    planning--;
  }
  return null;
};
/**
 * A PIECE OF MONEY THAT MUST RISE ON ITS FIRST STEP ALONE GOES THAT STEP SHORTER ACROSS (the lead's B10225 and
 * B10241, Dec 17, 2026; the men's bar, tests/men.reach, line 115: "at the let go the stack's first step alone is
 * no longer than its last step in the hand"). A piece a hand lets go beside a thing it is still under rises on
 * its first step (B8157, `underOnWay`), by what is left of OVER.stepM over that step across. MEASURED on
 * d28a2bba8b, rough, three whole nights: 9 of Vince's 205 stacks, each his last or only one, taken from his
 * first pile and let go at 780.5 mm (one at 774.5), 21 to 31 mm short of where its outline comes over his
 * second pile, with that pile 11 to 13 stacks high: 45.9 mm across and 35.4 mm up, 58.0 mm, after a last step
 * in his hand of 53.8 to 56.5 mm; and what it needed was 38.5 mm (one: 44.5 mm, drawn 5.1 mm inside the pile's
 * top stack on that tick). A rise no longer than the hand's step leaves it in the pile; so the step is
 * shortened across instead: the longest first step across under which it rises all that the step's own most
 * (OVER.stepM) would let it and is no longer than its last step in the hand. What it gives up across it makes
 * up `HELD_BACK.catchUpM` a tick, and only where it has made it all up two ticks before it lands: a piece whose
 * way alone is too short for that (a top up's stacks, 4 or 5 ticks alone: MEASURED, a rise of 19.2 mm on the
 * second tick and one of 9.4 mm where it landed; on 5 ticks a second step 4.6 mm longer than the first) and a
 * piece whose first step is no longer than the hand's last as it is are drawn as before: null.
 */
const HELD_BACK = { scanM: 0.0005, catchUpM: 0.003 } as const;
const heldBackOf = (list: readonly Thing[], t: Thing, move: Readonly<HandMove>, steps: HandSteps, leaves: number, lands: number, tickHz: number, start: Vec3, first: Vec3, across: number, turnBy: number, world: Readonly<World> | null, tick: number): { firstM: number; riseM: number; lagM: number } | null => {
  if (!(across > 0)) return null;
  const before = placeOnMove(move, steps, leaves - 1, tickHz).p;
  const lastIn = hyp3(start[0] - before[0], start[1] - before[1], start[2] - before[2]);
  if (!(lastIn > 0)) return null;
  const ux = (first[0] - start[0]) / across;
  const uz = (first[2] - start[2]) / across;
  const stepAt = (a: number, underMostM: number): number => {
    const p: Vec3 = [start[0] + ux * a, start[1] + (first[1] - start[1]) * (a / across), start[2] + uz * a];
    const y = overWhatStands(list, t, start, move.to, p, false, 0, a, FIRST_RISE_FROM_HAND_M, turnBy, lands - leaves - 1, true, world, tick, null, underMostM);
    return hyp3(ux * a, y - start[1], uz * a);
  };
  // As it is drawn without this: no longer than the hand's last step, nothing to do.
  if (stepAt(across, Infinity) <= lastIn + 1e-9) return null;
  // What it gives up it must have made up two ticks before it lands, so its last two steps down are the ones drawn
  // before (a top up's stack goes 4 or 5 ticks alone: it is drawn as before).
  const roomM = (lands - leaves - 3) * HELD_BACK.catchUpM;
  for (let a = across - HELD_BACK.scanM; a >= STEPS.goLeastFirstStepM && across - a <= roomM; a -= HELD_BACK.scanM) {
    const riseM = Math.sqrt(Math.max(0, lastIn * lastIn - a * a));
    // (the hand's step lets it rise all that the step's own most would: the two heights are one)
    if (riseM > 0 && Math.abs(stepAt(a, riseM) - stepAt(a, Infinity)) <= 1e-9 && stepAt(a, riseM) <= lastIn + 1e-9) return { firstM: a, riseM, lagM: across - a };
  }
  return null;
};
// A dealer can let the pot go beside a bought drink, too close for its first
// rising steps to clear the rim. Take the whole push around the same shoulder:
// the pieces keep their relative places, height, turn and order even between
// ticks. Only a complete, simultaneous release with room before landing.
// Decide at release in the simulation. Looking at a moving glass or at
// siblings again in the drawing can take the bend off in a single tick.
export const stampPotShoulder = (world: World, tick: number): void => {
  const list = world.things.list;
  if (!list.some(g => g.kind === "glass" && g.data.bought)) return;
  for (const lead of list) {
    if (lead.kind !== "stack" || lead.data.mvKind !== "pot" || lead.data.mvNth !== 0 || lead.data.mvShoulderAt !== undefined) continue;
    const on = stepsOnMove(list, lead);
    if (!on || on.steps.letGo !== tick) continue;
    planShoulder(world, on.move, tick);
  }
};
const planShoulder = (world: World, move: HandMove, tick: number): void => {
  const list = world.things.list, leaves = tick;
  const pieces = list.filter(t => t.kind === "stack" && t.data.mvKind === "pot" && t.data.mvSeat === move.seat && t.data.mvFirst === move.first);
  if (pieces.length !== move.of) return;
  for (const g of list) {
    if (!g || g.kind !== "glass" || !g.data.bought || tipped(g)) continue;
    const standing = g.where === "table" && g.heldBy === null && !g.data.path;
    let shift = 0, along: 0 | 2 = 0, away = 0, forward = 0;
    for (const t of pieces) {
      if (t.heldBy !== null || t.where === "away") return;
      const on = withNamedTouch(world, t, stepsOnMove(list, t), tick);
      if (!on || on.move.cutAt !== null || on.steps.letGo !== leaves || on.steps.arriveBy !== undefined || on.steps.touch > leaves) return;
      const hz = config.clock.tickHz;
      if (landingTickOf(on.move, on.steps, hz) - leaves < 8) return;
      const from = placeOnMove(on.move, on.steps, leaves, hz).p, to = on.move.to;
      const len = whole2(from, to), own = reachOf(t);
      if (!len || whole2(from, g.p) > own + reachOf(g) + 3 * STEPS.goFirstStepM) continue;
      const first = whole2(from, placeOnMove(on.move, on.steps, leaves + 1, hz).p);
      const yaw = fin(t.data.fromYaw, 0), turn = turnOnWay(fin(t.data.toYaw, 0) - yaw, 0);
      if (!underOnWay(from, to, len, yaw, turn, g, own, kindOf(t.kind).size, g.p[1] + halfOf(g) + halfOf(t) + OVER.clearM, first, Infinity)) continue;
      const x = to[0] - from[0], z = to[2] - from[2];
      // Size the detour where the piece crosses the glass, not at the hand:
      // the piece can approach the rim obliquely during the rise.
      const side = Math.abs(x) >= Math.abs(z)
        ? g.p[2] - from[2] - z * ((g.p[0] - from[0]) / x)
        : g.p[0] - from[0] - x * ((g.p[2] - from[2]) / z);
      const need = own + reachOf(g) + OVER.sideM - Math.abs(side);
      if (need <= shift) continue;
      shift = need;
      along = Math.abs(x) >= Math.abs(z) ? 0 : 2;
      forward = Math.sign(along === 0 ? x : z);
      away = side < 0 ? 1 : -1;
    }
    if (!shift) continue;
    for (const t of pieces) {
      t.data.mvShoulderAt = tick;
      t.data.mvShoulderGlass = g.id;
      if (standing) {
        t.data.mvShoulderAxis = forward * (along === 0 ? 1 : 2);
        t.data.mvShoulderM = away * shift;
        t.data.mvShoulderX = g.p[0];
        t.data.mvShoulderY = g.p[1];
        t.data.mvShoulderZ = g.p[2];
      }
    }
    if (standing) return;
  }
};
// Preserve the release rim for the ordinary rise and side correction as
// well: losing the rise alone mid-flight can add 40 mm in one tick.
const releaseRim = (list: readonly Thing[], t: Thing): readonly Thing[] => {
  const d = t.data, id = d.mvShoulderGlass;
  if (typeof id !== "string") return list;
  const g = list.find(a => a.id === id);
  if (typeof d.mvShoulderX !== "number") return g && g.where === "table" ? list.filter(a => a !== g) : list;
  const p: Vec3 = [d.mvShoulderX, Number(d.mvShoulderY), Number(d.mvShoulderZ)];
  if (g && g.kind === "glass" && g.where === "table" && g.heldBy === null && !g.data.path && !tipped(g) && g.p.every((v,i) => v === p[i])) return list;
  const rim: Thing = { ...t, id, kind: "glass", where: "table", heldBy: null, p, q: [0,0,0,1], data: {} };
  return g ? list.map(a => a === g ? rim : a) : [...list, rim];
};
const potShoulder = (t: Thing, leaves: number, tick: number, p: Vec3): void => {
  const n = tick - leaves;
  if (n <= 0 || n >= 8 || t.data.mvShoulderAt !== leaves || !t.data.mvShoulderM) return;
  const axis = Number(t.data.mvShoulderAxis), shift = Number(t.data.mvShoulderM);
  const along = Math.abs(axis) === 1 ? 0 : 2;
  // Shorten the first stride to allow for both the shoulder and an
  // individual piece's sideOfTall. Restore the stride before returning
  // sideways, so the trailing corner does not clip the far rim.
  const by = Math.min(Math.abs(shift), n * STEPS.stepMostM * .4, (8 - n) * STEPS.stepMostM * .3);
  p[along] -= Math.sign(axis) * Math.min(by / 2, (8 - n) * STEPS.stepMostM / 20);
  p[along === 0 ? 2 : 0] += Math.sign(shift) * by;
};
// A payment gathered in separate grips can leave as adjacent columns.
// Independent obstacle rises flatten those columns into a single layer.
// Keep a rigid translation until the columns separate vertically; only then
// turn and fan out. A lower place in the heap can have a LATER landing:
// bring the lower stack under its cover before that cover touches down,
// leaving the last small slide to finish on the original tick.
const paymentFan = (world: Readonly<World>, t: Thing, move: HandMove, leaves: number, tick: number): Pose | null => {
  const list = world.things.list;
  const hz = config.clock.tickHz;
  const rows: { piece: Thing; at: Vec3; incoming: number; touch: number; to: Vec3; end: number }[] = [];
  for (const piece of list) {
    const d = piece.data;
    if (piece.kind !== "stack" || d.mvSeat !== move.seat || d.mvKind !== move.kind ||
        d.mvFirst !== move.first || d.mvSince !== move.actionSince) continue;
    const on = withNamedTouch(world, piece, stepsOnMove(list, piece), tick);
    if (!on || on.alone || on.move.fromHand || on.move.ownBreak !== undefined || on.steps.letGo !== leaves ||
        on.steps.touch >= leaves || on.steps.arriveBy !== undefined || (on.move.cutAt !== null && on.move.cutAt < leaves) ||
        hyp2(on.move.from[0], on.move.from[2]) <= TABLE.feltRadius || fin(d.turns) !== 0) return null;
    const at = placeOnMove(on.move, on.steps, leaves, hz).p;
    const prior = placeOnMove(on.move, on.steps, leaves - 1, hz).p;
    const incoming = Math.min(OVER.stepM, hyp3(at[0] - prior[0], at[1] - prior[1], at[2] - prior[2])) - 1e-9;
    rows.push({ piece, at, incoming, touch: on.steps.touch, to: on.move.to, end: landingTickOf(on.move, on.steps, hz) });
  }
  if (rows.length !== move.of) return null;
  const h = kindOf("stack").size[1];
  const column = rows.every(r => r.touch === rows[0]!.touch);
  // A single grip can also split onto two level places. Its two independent
  // rises would squeeze out the lower layer. Only carry a real column, and
  // only when the bottom settles first; never repair a coincident hold here.
  if (column) {
    if (rows.length !== 2) return null;
    const [bottom, top] = rows.slice().sort((a, b) => a.at[1] - b.at[1]);
    if (Math.abs(top!.at[1] - bottom!.at[1] - h) > 1e-9 || top!.to[1] !== bottom!.to[1] ||
        bottom!.end >= top!.end || !stacksMeet(bottom!.at[0], bottom!.at[2], fin(bottom!.piece.data.fromYaw),
          top!.at[0], top!.at[2], fin(top!.piece.data.fromYaw))) return null;
  }
  const first = Math.min(...rows.map(r => r.end));
  const span = first - leaves - 2; // from the separating step to above the heap
  if (span <= 0) return null;
  rows.sort((a, b) => a.to[1] - b.to[1] || a.at[1] - b.at[1] || a.touch - b.touch);
  const center = rows[0]!.at;
  const dist = hyp2(center[0], center[2]);
  if (!dist) return null;
  const dx = -center[0] / dist, dz = -center[2] / dist;
  const launch = STEPS.goLeastFirstStepM;
  // Less than the gap between distinct places in the heap (HEAP.gapM).
  const tail = OVER.sideM / 2;
  const cruise = Math.max(TABLE.feltY + kindOf("roll").size[1] + h / 2 + OVER.clearM, ...rows.map(r => r.to[1]));
  const rise = Math.min(cruise, ...rows.map((r, i) => r.at[1] + Math.sqrt(Math.max(0, r.incoming ** 2 - launch ** 2)) - i * h));
  // Carry all layers high over the roll, then let the common base
  // approach the heap before closing up the gaps between columns.
  const approach = Math.max(...rows.map((r, i) => r.to[1] - i * h)) + (column ? h : 0);
  const up = Math.max(cruise - rise, 2 * (cruise - approach) / span);
  let ease = 1;
  // Reject an incompatible permutation (two touching layers would have
  // to exchange order), or a short route that cannot fit the step budget.
  for (const [i, r] of rows.entries()) {
    for (let j = 0; j < i; j++) {
      const lower = rows[j]!;
      if (lower.at[1] + h > r.at[1] + 1e-9 &&
          stacksMeet(lower.at[0], lower.at[2], fin(lower.piece.data.fromYaw), r.at[0], r.at[2], fin(r.piece.data.fromYaw))) return null;
      if (lower.to[1] + h > r.to[1] + 1e-9 &&
          stacksMeet(lower.to[0], lower.to[2], fin(lower.piece.data.toYaw), r.to[0], r.to[2], fin(r.piece.data.toYaw))) return null;
    }
    const length = whole2(r.at, r.to);
    const speed = (length + launch + tail) / span;
    if (r.incoming < launch || rise + i * h < r.at[1] ||
        hyp2(speed, up) > OVER.stepM || hyp2(tail, approach + i * h - r.to[1]) > OVER.stepM) return null;
    ease = Math.min(ease, Math.sqrt(OVER.stepM ** 2 - up ** 2) / speed - 1);
    // Keep the ordinary route around taller standing obstacles, e.g. a
    // drink moved into the payment lane. The fan only clears a roll.
    const start = fin(r.piece.data.fromYaw);
    const turn = turnOnWay(fin(r.piece.data.toYaw) - start, 0);
    if (list.some(g => g.where === "table" && !g.data.path && g.heldBy === null &&
        g.p[1] + halfOf(g) + h / 2 > cruise + i * h && !rows.some(row => row.piece === g) &&
        comesOverOnWay(r.at, r.to, length, start, turn, g, reachOf(r.piece), kindOf("stack").size))) return null;
  }
  const rank = rows.findIndex(r => r.piece.id === t.id);
  if (rank < 0) return null;
  const row = rows[rank]!;
  const s = Math.min(1, (tick - leaves - 1) / span);
  const u = s + ease * s * (1 - s);
  const drift = tail * ((row.end - tick) / (row.end - first + 1)) ** 2;
  const axis = (k: 0 | 2, dir: number) => tick >= first ? row.to[k] - dir * drift :
    (row.at[k] + dir * launch) * (1 - u) + (row.to[k] - dir * tail) * u;
  const base = tick === leaves + 1 ? rise : cruise - Math.max(0, 2 * s - 1) * (cruise - approach);
  // The upper stack keeps one layer of clearance while turning into its
  // own place. Its original rotation runs to its own landing, not the first.
  const y = tick >= first ? row.to[1] + (column ? rank * h : 0) : base + rank * h;
  const yaw = fin(t.data.fromYaw);
  const turn = column ? 1 - (1 - (tick - leaves) / (row.end - leaves)) ** 2 : u;
  return { p: [axis(0, dx), y, axis(2, dz)], q: qLying(yaw + turn * turnOnWay(fin(t.data.toYaw) - yaw, 0), true) };
};

/** More than 0 while `changeLandsAt` reads the drawing ahead for the tick a stack lies. */
let planning = 0;
const onMoveOwn = (world: Readonly<World>, t: Thing, tick: number, memo?: Map<string, DrawnOnMove | null>, bare = false): DrawnOnMove | null => {
  const list = world.things.list;
  // His action for the move is not written yet (a puppet step at most): at a seat with a giver the thing waits where it lay.
  const waits = t.heldBy === null ? waitingForHisAction(t) : null;
  if (waits) return hasGiver(t.data.mvSeat as ManName) ? { p: waits, q: gatherTurn(t, 0) ?? qLying(fin(t.data.fromYaw, 0), t.kind === "card" ? t.data.mvFace === true : true), part: "stands", hidden: notOutYet(t) } : null;
  const on = withNamedTouch(world, t, stepsOnMove(list, t), tick);
  if (!on) return null;
  const steps = on.steps;
  const move = ownMove(on.move);
  const tickHz = config.clock.tickHz;
  const lands = landingTickOf(move, steps, tickHz);
  const worldDone = !t.data.path;
  // One stack of a change that is still coming down from over its mates after its way across (`comesDownLate`).
  const late = !bare && tick >= lands && comesDownLate(t, move, tick, lands);
  if (tick >= lands && worldDone && !late) return null;
  const at = placeOnMove(move, steps, tick, tickHz);
  if (!bare && at.part === "goes" && t.kind === "stack" && move.of > 1 && !on.alone &&
      (move.kind === "ante" || move.kind === "bet" || move.kind === "raise" || move.kind === "call") &&
      !move.fromHand && move.ownBreak === undefined && tick > steps.letGo && hyp2(move.from[0], move.from[2]) > TABLE.feltRadius) {
    const fan = paymentFan(world, t, move, steps.letGo, tick);
    if (fan) return { ...fan, part: "goes", hidden: false };
  }
  const isCard = t.kind === "card";
  const toYaw = fin(t.data.toYaw, 0);
  const aligned = move.fromHand && steps.split && tick >= steps.touch && (move.cutAt === null || move.cutAt >= steps.touch);
  const fromYaw = aligned ? toYaw : fin(t.data.fromYaw, 0);
  let q: Quat;
  let yawOnWay = fromYaw;
  const hadIt = move.cutAt !== null && move.cutAt < steps.letGo ? move.cutAt : steps.letGo;
  const turning = move.kind === "gather" ? gatherTurn(t, tick - hadIt, lands - hadIt) : null;
  if (turning && at.part === "goes") gatherAcross(at.p, placeOnMove(move, steps, hadIt, tickHz).p, tick - hadIt);
  if (turning) q = turning;
  else if (at.part === "stands" || at.part === "rides") q = qLying(fromYaw, isCard ? t.data.mvFace === true : true);
  else if (at.part === "landed") q = qLying(toYaw, isCard ? t.data.toFaceUp === true : true);
  else {
    // It turns as it goes, the turns of its way with it, and a card shows the face it lands on.
    const leaves = move.cutAt !== null && move.cutAt < steps.letGo ? move.cutAt : steps.letGo;
    const u = Math.min(1, Math.max(0, (tick - leaves) / Math.max(1, lands - leaves)));
    const e = 1 - (1 - u) * (1 - u);
    yawOnWay = fromYaw + turnOnWay(toYaw + fin(t.data.turns, 0) * Math.PI * 2 - fromYaw, fin(t.data.turns, 0)) * e;
    q = qLying(yawOnWay, isCard ? t.data.toFaceUp === true : true);
  }
  // A card that goes on from a hand is never drawn under the top it is over (B8026, 4 ii): MEASURED on
  // 699c4ad6, night.first of seed 2, Sal's gather of Vince's row: card.12 was let go at 729.5 mm, the felt at
  // 740. Nor is one a hand carries (B8040, 3): MEASURED as drawn on 4e62a6ca, the same night, Sal's first
  // gather (ticks 8692 to 8728): his two holds, 76 to 80 mm over the felt at the touch, come 6.5 and 10.7 mm
  // lower as they pull, and the 28 cards, each drawn at the hold plus where it lay from it, were under the
  // felt on 685 of 1,036 card-ticks, gone from the seat. Across it is at the hold as before.
  const carried = isCard && (at.part === "goes" || at.part === "rides");
  if (carried) {
    const floor = groundAt(at.p[0], at.p[2]).y + (turning ? cardHalfUp(q) : halfOf(t));
    if (at.p[1] < floor) at.p[1] = floor;
  }
  const flat = at.p[1];
  // One that rides a hold that is not at it goes over what stands in its way (`carriedOver`), and goes on
  // from as high as the hold left it, coming down evenly on its way.
  let from: Vec3 | null = null;
  if (carried && hadIt >= steps.touch && notAtHold(move, steps)) {
    if (at.part === "rides") {
      at.p[1] = Math.max(flat, carriedOver(list, t, move, steps, tick, lands, tickHz));
      return { p: at.p, q, part: at.part, hidden: false, ...(at.p[1] > flat ? { lift: at.p[1] - flat } : {}) };
    }
    from = placeOnMove(move, steps, hadIt, tickHz).p;
    const up = carriedOver(list, t, move, steps, hadIt, lands, tickHz) - from[1];
    const whole = hyp2(move.to[0] - from[0], move.to[2] - from[2]);
    const left = hyp2(move.to[0] - at.p[0], move.to[2] - at.p[2]);
    from[1] += up;
    at.p[1] = Math.max(at.p[1], placeOnMove(move, steps, tick, tickHz).p[1] + up * (whole > 0 ? Math.min(1, left / whole) : 0));
  }
  // A card that goes on from the hand goes over what stands on the felt (`overWhatStands`). So does a piece of
  // money that goes on from a hand or alone (B8026, 4 iii): MEASURED on cbd3891a with a made-up giver (a
  // probe, hand.whole of seeds 2, 5, 9): the six pieces of a pot pushed to the player went through his
  // ashtray, to 15.8 mm deep, and a die; one or two of a pot pushed to Vince too (to 10.8 mm).
  if (turning && at.part === "goes") {
    const start = from ?? placeOnMove(move, steps, hadIt, tickHz).p;
    at.p[1] = Math.max(at.p[1], carriedOver(list, t, move, steps, tick, lands, tickHz, start));
  } else if ((isCard || isMoneyPiece(t)) && at.part === "goes") {
    const leaves = hadIt;
    const start = from ?? placeOnMove(move, steps, leaves, tickHz).p;
    const first = placeOnMove(move, steps, leaves + 1, tickHz).p;
    const across = hyp2(first[0] - start[0], first[2] - start[2]);
    // A piece of money a hand had to this tick: its first step alone is the straight way's (FIRST_RISE_FROM_HAND_M).
    // One that goes alone with a way from a hand still on it gives up `move.ride` of that way in the same tick
    // (handsteps.ts, firstStepOf: it goes that much slower across): its first step rises by what is left of
    // OVER.stepM with the ride taken off, and no less than any later step does. MEASURED on 11c25ea0 as drawn,
    // night.first of seed 2 with the three men built: a card Vince gave up from his hand rose 44.5 to 50.0 mm
    // in its first tick and was drawn 61.4 to 65.7 mm from the tick before, 8 times in the night.
    const ride = leaves < steps.touch && typeof move.ride === "number" && move.ride > 0 ? move.ride : 0;
    const step = (turning ? STEPS.goFirstStepM : OVER.stepM) - ride;
    const firstMost = !isCard && leaves >= steps.touch ? FIRST_RISE_FROM_HAND_M : turning || ride > 0 ? Math.max(OVER.riseMPerM * across, Math.sqrt(Math.max(0, step * step - across * across))) : Infinity;
    // A card that goes on by its own slide (not late on a push's clock) turns evenly with its way, as it is drawn above.
    const late = move.cutAt === null && steps.arriveBy !== undefined;
    const turnBy = !late ? turnOnWay(toYaw + fin(t.data.turns, 0) * Math.PI * 2 - fromYaw, fin(t.data.turns, 0)) : null;
    // A stack that slides late rises by its own steps (`slideRiseOf`): none of them is over STEPS.goFirstStepM.
    const slide = late && !isCard && leaves >= steps.touch ? slideRiseOf(t, move, steps, leaves, lands, tickHz, firstMost) : null;
    // A PIECE OF MONEY THAT MUST RISE ON ITS FIRST STEP ALONE GOES THAT STEP SHORTER ACROSS (`heldBackOf`).
    const obstacles = !late && t.data.mvShoulderAt === leaves ? releaseRim(list, t) : list;
    // B11892: Sal's next action can stamp a cut AFTER he has released a refund.
    // As in placeOnMove, that is not an interrupted handoff. Dropping the first
    // step's lag then would send one stack through another during separation.
    const fullRelease = move.cutAt === null || (move.kind === "refund" && leaves === steps.letGo);
    const back = !isCard && !late && fullRelease && leaves >= steps.touch && turnBy !== null ? heldBackOf(obstacles, t, move, steps, leaves, lands, tickHz, start, first, across, turnBy, world, tick) : null;
    if (back) {
      const lag = Math.max(0, back.lagM - (tick - leaves - 1) * HELD_BACK.catchUpM);
      if (lag > 0 && across > 0) {
        at.p[0] -= ((first[0] - start[0]) / across) * lag;
        at.p[2] -= ((first[2] - start[2]) / across) * lag;
      }
    }
    at.p[1] = overWhatStands(obstacles, t, start, move.to, at.p, false, 0, back ? back.firstM : across, firstMost, turnBy, lands - tick, !late, world, tick, slide, back ? back.riseM : Infinity);
    // A piece of money gives way to the side of what it cannot go over (`sideOfTall`); not one that slides late (its step is its longest as it is).
    if (!isCard && !late && whole2(start, move.to) > 0) {
      const by = sideOfTall(obstacles, t, start, move.to, at.p, yawOnWay, kindOf(t.kind).size);
      if (by !== 0) {
        const len = whole2(start, move.to);
        at.p[0] += (-(move.to[2] - start[2]) / len) * by;
        at.p[2] += ((move.to[0] - start[0]) / len) * by;
      }
    }
    if (move.kind === "pot" && t.kind === "stack" && !late && leaves >= steps.touch)
      potShoulder(t, leaves, tick, at.p);
  }
  // A piece of money a hand has, or that goes on, is drawn over the cards that lie under it (`overLyingCards`),
  // from the tick it has moved from where it lay.
  const onWay = at.part === "goes" || at.part === "rides";
  if (onWay && isMoneyPiece(t) && hyp2(at.p[0] - move.from[0], at.p[2] - move.from[2]) > RIDE_UP.stillM) at.p[1] = overLyingCards(list, t, at.p, q);
  // A STACK THAT GOES BACK FROM A PILE STAYS OVER THE ONE IT LAY ON (the lead's B8590 and B8625, Dec 16, 2026:
  // "one stack vanishes into another after release"). Each stack of a pile sent back goes at the height its own
  // way asks, and from one place they asked the same. MEASURED before (tests/table.awardride, BYHANDS=1, seed 1,
  // the player's extra of three sent on tick 11219, one pile): from the tick after his hand left them the
  // three were drawn at 777.0 mm, stack.You.10 and stack.You.11 0 to 1 mm apart for 4 ticks, one whole in the
  // other (6.0 mm deep), stack.You.13 12 and 23 mm from each for 2. Now, while its outline is over the stack
  // it lay on (`pileMateUnder`, as that one is drawn on the tick), it is no lower than on its top.
  // AND OVER A LOWER ONE OF ITS PILE THAT IT COMES TO LIE ON (the men's builder's run of 8:04 AM MT Dec 16, his
  // 44302cbb2d joined; mine on the join, BYHANDS=1 SEED=2, the extra sent 11619): the pile was You.10, You.11, a
  // stack the pot took, You.9; You.9 lay on none of the two below it that came back, so only You.11 was asked;
  // it lands on You.10, 4 mm from it, and was drawn 0.6 mm in it for 1 tick while both went (+62). Now every
  // lower stack of its pile whose landing its own landing lies over is asked as the one it lay on is.
  if (onWay && t.kind === "stack" && move.kind === "take_back") {
    for (const under of pileMatesUnder(list, t)) {
      const was = drawnOnMove(world, under, tick);
      const g: Readonly<Thing> = was ? { ...under, p: was.p, q: was.q } : under;
      if (meets(at.p[0], at.p[2], yawOnWay, g, 0, kindOf(t.kind).size)) at.p[1] = Math.max(at.p[1], g.p[1] + halfOf(under) + halfOf(t));
    }
  }
  // Donnie slides a reserve pile off the rail in one grip, top stack first
  // in the move's list. Keep its physical order while the outlines still
  // meet. Only ask lower layers, so the support chain cannot cycle.
  if (!bare && at.part === "goes" && t.kind === "stack" && move.seat === "Donnie" && move.of > 1 &&
      (move.kind === "ante" || move.kind === "bet" || move.kind === "raise" || move.kind === "call") &&
      !on.alone && !move.fromHand && typeof t.data.mvOwn !== "number" && hadIt === steps.letGo &&
      hyp2(move.from[0], move.from[2]) > TABLE.feltRadius) {
    const size = kindOf(t.kind).size;
    const seen = memo ?? new Map<string, DrawnOnMove | null>();
    // Reach the height needed over standing stacks before entering their
    // outline. Read the uncorrected slide, never another adjusted future.
    if (tick > hadIt + 1 && tick + 1 < lands) {
      const next = bareAt(world, t, tick + 1, seen);
      if (next && next.p[1] > at.p[1] && list.some(o => o.kind === "stack" && o.where === "table" &&
          o.data.mvSince !== move.actionSince && o.p[1] + size[1] > at.p[1] &&
          meets(next.p[0], next.p[2], next.yaw, o, OVER.sideM, size))) at.p[1] = next.p[1];
    }
    for (const under of list) {
      if (under.kind !== "stack" || under.data.mvSeat !== move.seat || under.data.mvKind !== move.kind ||
          under.data.mvFirst !== move.first || under.data.mvSince !== move.actionSince ||
          under.data.mvFromHand === true || typeof under.data.mvOwn === "number" ||
          !(Number(under.data.mvFy) < move.from[1]) ||
          !stacksMeet(move.from[0], move.from[2], fromYaw, Number(under.data.mvFx), Number(under.data.mvFz), fin(under.data.fromYaw, 0))) continue;
      const was = drawnSeen(world, under, tick, seen);
      if (was?.hidden || under.where === "away" || !was && under.where === "man") continue;
      const g = was ? { ...under, p: was.p, q: was.q } : under;
      const over = meets(at.p[0], at.p[2], yawOnWay, g, 0, size);
      // Leave the edge before dropping, not in the same tick.
      if (at.p[1] < g.p[1] + size[1]) {
        const last = !over && bareAt(world, t, tick - 1, seen);
        const other = last && drawnSeen(world, under, tick - 1, seen);
        if (over || last && meets(last.p[0], last.p[2], last.yaw, other ? { ...under, p: other.p, q: other.q } : under, 0, size)) {
          at.p[1] = g.p[1] + size[1];
        }
      }
      // A pair can finish in the opposite order. When the lower piece
      // already rests on the lip above this destination, clear that edge
      // before descending, then slide back in level on the last step.
      const underneath = (!was || was.part === "landed") &&
          move.to[1] + size[1] <= g.p[1] + 1e-9 && meets(move.to[0], move.to[2], toYaw, g, 0, size);
      if (move.of === 2 && (underneath ? lands - tick <= 2 : over && lands - tick === 1)) {
        const base = underneath ? move.to : at.p;
        const dx = base[0] - g.p[0], dz = base[2] - g.p[2];
        const span = hyp2(dx, dz);
        if (span === 0) continue;
        for (let by = OVER.sideM; by <= DODGE.mostM; by += OVER.sideM) {
          const x = base[0] + by * dx / span, z = base[2] + by * dz / span;
          if (meets(x, z, yawOnWay, g, OVER.sideM, size)) continue;
          if (list.some(o => o !== t && o !== under && o.kind === "stack" && o.where === "table" &&
              o.p[1] > move.to[1] - size[1] + 1e-9 && (meets(x, z, toYaw, o, OVER.sideM, size) ||
              meets(x, z, yawOnWay, o, OVER.sideM, size)))) continue;
          at.p[0] = x;
          at.p[2] = z;
          if (underneath && lands - tick === 1) at.p[1] = move.to[1];
          break;
        }
      }
    }
  }
  // THE CHANGE OF A ROLL STAYS A PILLAR WHILE ITS STACKS ARE OVER ONE ANOTHER (the lead's B8748, Dec 16, 2026: "line
  // up the final physical handover on the pushed roll"). The stacks of one change leave the dealer's hand on one
  // tick from one place, a pillar in his grip (nth 0 the lowest), and each went on at the height its own way
  // asks: from one place they asked the same. MEASURED before, with the men's 889fdf2a9f joined
  // (tests/table.awardride, BYHANDS=1 SEED=5, the roll broken on tick 21476, his let go +46): stack.You.16 and
  // stack.You.18 were drawn 0 mm apart, one whole in the other (6.0 mm deep), from +48 to +60; stack.You.15 and
  // stack.You.17 1 to 4 mm apart, 6.0 mm deep, +48 to +58; 14 ticks in all; tests/table.rollbreak case 2 with a
  // made giver: 34 stack-pair ticks. Now one that goes on is no lower than on the top of every lower one of its
  // change (a lower nth) whose outline it is over on that tick, as that one is drawn. Two that land on one pile
  // land in that order (bringStacks: a later one is made higher), so none is drawn through another to land.
  // THE ONE THAT LEAVES THE PILLAR FOR THE POT (the top one: money.ts, a bet out of the change takes the top) comes
  // down sooner than the four under it, which go on over it to the player's piles. Held over them only while it
  // is over them it fell to its own way in one tick when it had parted from them: MEASURED,
  // tests/table.rollbreak case 2, stack.You.19 at +55: 82.0 mm from the tick before (the bar is 60). So what it
  // was held up by is given back over the ticks after, no more in a tick than leaves its whole step under
  // `OVER.stepM` (`CHANGE_FALL`). Read tick by tick from its let go: a way of some 16 ticks, once a roll.
  // LET GO BY ITSELF OVER THE PILLAR STILL IN HIS HAND, CLOSE TO WHERE IT LANDS (the lead's B8845, Dec 16, 2026: "the
  // table side of split release aiming"; the men's hand is to let each of the pot's stacks go on its own tick,
  // top first). Its way across is then a few ticks, and the pillar is still under it when that way ends: held
  // up only while it "goes", it fell from over the pillar to where it lies in one tick. MEASURED before on
  // 1a6ed23a4 (tests/table.rollsplit, made-up hand, 3 and 5 of the pot): stack.You.19 let go on +39, 42 mm from
  // its landing, across in 4 ticks, 89.4 mm over its own way on +43 with the pillar under it, lying on +44:
  // 93.9 mm in that tick (the bar is 60). Now what it was held up by is given back after its way across too, by
  // the same rule (`CHANGE_FALL`), over where it lands: it lies when it has come down (`comesDownLate`, a second
  // at the most after its way across).
  // THE STACKS OF A PUSH OUT OF A MAN'S OWN BREAK ARE A PILLAR IN HIS GRIP TOO (the lead's B9080, Dec 16, 2026: "clear
  // the live 21 post-release pair-ticks at 32349-55 ... No threshold changes"). He lets the push's stacks go on one
  // tick from one place, the lying one the lowest (nth 0) and the ones out of his roll over it, and each went on at
  // the height its own way asks. MEASURED before (the wrist's builder's rows, night.first seed 2, his 04e8d43407 on
  // b39cfc87c3, Vince's raise let go on tick 32348, both tiers): 21 stack-pair ticks one in another on 32349 to
  // 32355 among stack.Vince.1, .15, .16, .17 (on 32349 .16 at 757.8 mm and .17 at 762.9 mm, 5.1 mm apart, 6.0 mm
  // thick); in a made world with a made-up giver (tests/table.ownbreak) 9. The same rule as the change's, for the
  // lower ones of its own push (`ownPushMatesUnder`), and the fall of `CHANGE_FALL` for all of them (none goes to a pile).
  const ownPush = ownPushStack(t, move.kind);
  // (`late` is of a change stack only: a stack of an own push is read here while it "goes", as before.)
  // A refund leaves his hand in the same layered grip as change. Keep upper stacks over the
  // lower ones until their outlines separate, but never mix a refund with a roll's change.
  if ((at.part === "goes" || late) && t.kind === "stack" && (move.kind === "change_out" || move.kind === "refund" || ownPush) && !bare) {
    const loosePot = steps.split?.part === "pot" && move.cutAt !== null && move.cutAt < steps.touch;
    const mates = ownPush ? ownPushMatesUnder(list, t) : changeMatesUnder(list, t, !!aligned, loosePot ? lands : undefined);
    if (mates.length > 0) {
      const seen = memo ?? new Map<string, DrawnOnMove | null>();
      const size = kindOf(t.kind).size;
      // IT COMES DOWN FROM OVER A MATE ONLY FROM THE TICK AFTER IT HAS LEFT THAT MATE'S OUTLINE (the lead's B8908, Dec
      // 16, 2026: "the actual pass-through under 50mm"). Held up only by what it is over ON the tick, it came down
      // on the very tick it left a mate's outline: between the two ticks, on the straight way from over the mate
      // to beside it and lower, it was drawn through the mate's edge. MEASURED before on the join with the men's
      // 68 ticks (4c111b3517), tests/table.awardride BYHANDS=1 SEED=5, the roll broken on 21476: stack.You.19 from
      // +62 to +63 from 6.0 mm over stack.You.18 to 26.9 mm under it (and under 17, 16, 15, all four still riding
      // in his hand), more than 3 mm in each of them from 0.10 to 0.64 of the tick; a step of 39.7 mm, under every
      // bar. Now a mate it was over on the tick before holds it up on this tick too, where that mate is now: it
      // leaves the outline first and comes down after (by `CHANGE_FALL`, or at once where it goes to a pile).
      const ownAt = (k: number): { p: Vec3; yaw: number } | null => {
        const d = onMoveOf(world, t, k, seen, true);
        if (!d || d.hidden || (d.part !== "goes" && d.part !== "rides")) return null;
        return { p: d.p, yaw: Math.atan2(-2 * (d.q[0] * d.q[2] - d.q[1] * d.q[3]), 1 - 2 * (d.q[1] * d.q[1] + d.q[2] * d.q[2])) };
      };
      const upBy = (p: Vec3, yaw: number, k: number): number => {
        let up = 0;
        const prev = k > hadIt ? ownAt(k - 1) : null;
        for (const under of mates) {
          const was = drawnSeen(world, under, k, seen);
          if (was && was.hidden) continue;
          // After its way across only what is still in his hand, or goes on over it to the player's piles, holds
          // it up: one that lies, or goes to the pot as it did, has its place there from the world (which may
          // be over it: MEASURED, 5 of the pot, the lower ones of the pillar came to lie on the top one).
          // ONE THAT STILL GOES ON TO THE POT HOLDS IT UP TOO, WHERE IT LIES LATER (the lead's B9076, Dec 16, 2026: "then
          // tackle 4 and 5 stack paths"). The pot's stacks leave the pillar on one tick, the top one the shortest
          // way: its way across ended while the lower ones still went on under it, across its place, to theirs.
          // MEASURED before on the one landing above (0722fa49c6b4, tests/table.rollsplit, his own hand, 52 ticks):
          // 4 of the pot, stack.You.19 at 792 mm on +39, 12.0 mm over stack.You.17, and at 774 mm on +40 (on the
          // one still in his hand), 6.0 mm under stack.You.17 and at the height of stack.You.16, both going on,
          // their outlines over it; 5 of the pot, lying on +40, from 19.5 mm over stack.You.16 to 10.4 mm under it
          // and from 12.0 mm over stack.You.17 to 17.9 mm under it in that tick. Such a stack has the tick it lies
          // from the drawing (`mvLandsAt`, `changeLandsAt`), and the world lays what lies first under what lies
          // later (rollways.ts), so it stays over them, as it was in the pillar, and lies on them. Without that
          // tick (the world lays it on its own way's end) it is as it was.
          const later = typeof t.data.mvLandsAt === "number" || planning > 0;
          if (k >= lands && !(was && (was.part === "rides" || (was.part === "goes" && (under.data.spot === "pile" || later))))) continue;
          const g: Readonly<Thing> = was ? { ...under, p: was.p, q: was.q } : under;
          let over = meets(p[0], p[2], yaw, g, 0, size);
          if (!over && prev) {
            const wasBefore = drawnSeen(world, under, k - 1, seen);
            if (!(wasBefore && wasBefore.hidden)) over = meets(prev.p[0], prev.p[2], prev.yaw, wasBefore ? { ...under, p: wasBefore.p, q: wasBefore.q } : under, 0, size);
          }
          if (over) up = Math.max(up, g.p[1] + halfOf(under) + halfOf(t) - p[1]);
        }
        return up;
      };
      if (late) yawOnWay = toYaw;
      let up = upBy(at.p, yawOnWay, tick);
      if (t.data.spot !== "pile") {
        // What it was held up by on the ticks before, less what it may have come down since.
        let held = 0;
        let lay = false;
        let before: Vec3 | null = null;
        for (let k = hadIt + 1; k <= tick; k++) {
          const own = k === tick ? { p: at.p, yaw: yawOnWay } : (bareAt(world, t, k, seen) ?? (k >= lands ? { p: move.to, yaw: toYaw } : null));
          if (!own) { held = 0; before = null; continue; }
          const across = before ? hyp2(own.p[0] - before[0], own.p[2] - before[2]) : 0;
          const down = before ? Math.max(0, before[1] - own.p[1]) : 0;
          const give = across < CHANGE_FALL.stepM ? Math.max(0, Math.sqrt(CHANGE_FALL.stepM * CHANGE_FALL.stepM - across * across) - down) : 0;
          // The tick its way across ends: where one whole step of the rule's length brings it down, it lies on
          // that tick as it always did (the real hand's split, MEASURED by the men's builder on his b2a4028e8b:
          // 45.7 mm at the most, and wrist_guide_builder's proof asks it lying on that tick). Only a fall that
          // one step cannot make goes on coming down.
          // NOT WHILE THE PILLAR STILL IN HIS HAND IS OVER WHERE IT LANDS (the lead's B9053, Dec 16, 2026: "the first real
          // 52 collision on 1987 tick 27090 ... without 68"). MEASURED before on the 52-tick trial 4095d25fe573
          // (tests/table.awardride SEED=1987 MOST_TICKS=27400, the roll broken on 27089, sent 27090, his seated
          // action +2 to +54): stack.You.19 let go at +35 from the top of the pillar, across 62 mm in 3 ticks, and on
          // +39 lying at (-42, 749, -71) mm, 43.3 mm lower in that one tick, while stack.You.15 to 18 rode in his
          // right hand (middle_3_R 23 to 34 mm) at (-94, 768 to 786, -37) mm, 62 mm from it in the flat: drawn down
          // through all four. One step can make that fall, so it lay on that tick by the rule above. Now it does
          // so only where no mate that still rides or goes on holds it up on that tick: else it stays held over
          // them and comes down by `CHANGE_FALL` after it has left their outline, as on every tick before.
          const overNow = k === tick ? up : upBy(own.p, own.yaw, k);
          if (late && k === lands && overNow <= CHANGE_DOWN_M && before && hyp2(own.p[0] - before[0], own.p[2] - before[2]) ** 2 + (before[1] + held - own.p[1]) ** 2 <= CHANGE_FALL.stepM * CHANGE_FALL.stepM + 1e-12) { lay = true; break; }
          held = Math.max(overNow, held - give);
          before = [own.p[0], own.p[1], own.p[2]];
          // Down on a tick before this one, after its way across: it lies from then on, whatever goes over it later.
          if (late && k >= lands && k < tick && held <= CHANGE_DOWN_M) { lay = true; break; }
        }
        up = lay ? 0 : Math.max(up, held);
      }
      if (late) {
        // Down and the world has laid it: it lies, and is drawn as the world has it.
        if (up <= CHANGE_DOWN_M && worldDone) return null;
      }
      if (up > 0) at.p[1] += up;
      if (late && up > 0) return { p: at.p, q, part: at.part, hidden: false, lift: up };
    } else if (late && worldDone) return null;
  }
  if (onWay && at.p[1] > flat) return { p: at.p, q, part: at.part, hidden: false, lift: at.p[1] - flat };
  return { p: at.p, q, part: at.part, hidden: notOutYet(t) && at.part === "stands" };
};
/** TUNING. How long after its way across a stack of a change may still be coming down from over its mates, seconds; and under what height it is down, metres. */
export const CHANGE_DOWN_LATE_SECONDS = 1;
const CHANGE_DOWN_M = 1e-6;
/** A stack of a change that left the pillar for the pot, on a tick from the end of its way across to `CHANGE_DOWN_LATE_SECONDS` after. */
const comesDownLate = (t: Readonly<Thing>, move: Readonly<HandMove>, tick: number, lands: number): boolean =>
  t.kind === "stack" && t.data.spot !== "pile" && tick - lands <= Math.ceil(CHANGE_DOWN_LATE_SECONDS * config.clock.tickHz) &&
  // (An own push's stack: only while the tick it lies is read ahead, and then only one that lies later, until that tick.)
  (move.kind === "change_out" || (ownPushStack(t, move.kind) && (planning > 0 || (typeof t.data.mvLandsAt === "number" && tick < t.data.mvLandsAt))));
/**
 * A stack of a push out of a man's own break: not the roll, not its change.
 * ITS LANDING IS PAIRED WITH ITS LOWER MATES' AS THE CHANGE'S IS (the lead's B10973 and B10978, Dec 17, 2026: "own the
 * narrow paired own-push landing correction ... no special ID/tick"). The push's stacks leave one column on one
 * tick, each its own way: an upper one whose way ended first lay on that tick, whatever lower mate still went on
 * across its place. MEASURED before (the men's builder's rows, seed 22, Vince's call of four, both tiers):
 * stack.Vince.16 (nth 1) at 795.0 mm over stack.Vince.15 (nth 0) going at 789.0 mm, and lying at 773.0 mm a tick
 * later, 15 still going at 789.0 mm: down through it. In a made world (tests/men.ownpush-landing, made-up hand, 16
 * let go places): 3 places with a stack lying at 749.0 mm on a tick its lower mate, whose place is under it, still
 * went at 759.0 mm. NOW it comes down late by the change's rule (`comesDownLate`, `CHANGE_FALL`), and the tick it
 * lies is read from the drawing on the stamp's tick and kept (`changeLandsAt`, `mvLandsAt`; rollways.ts), so a
 * lower mate that still goes on holds it up there too. Where nothing is under it when its way ends, it is as it was.
 */
const ownPushStack = (t: Readonly<Thing>, kind: unknown): boolean =>
  t.kind === "stack" && typeof t.data.mvOwn === "number" && kind !== "change_out" && kind !== "roll_in";
/** The longest whole step of a stack of a change that comes down from over its mates: under `OVER.stepM`. */
export const CHANGE_FALL = { stepM: 0.05 } as const;
/** A thing as it is drawn on a tick, read once in one reading (`seen`). */
const drawnSeen = (world: Readonly<World>, g: Thing, k: number, seen: Map<string, DrawnOnMove | null>): DrawnOnMove | null => {
  const key = `${g.id}@${k}`;
  const had = seen.get(key);
  if (had !== undefined) return had;
  const d = onMoveOf(world, g, k, seen) ?? aloneOver(world, g, k);
  seen.set(key, d);
  return d;
};
/** A stack of a change on tick `k` as its own way has it, not yet held over its mates; null when it does not go on then. */
const bareAt = (world: Readonly<World>, t: Thing, k: number, seen: Map<string, DrawnOnMove | null>): { p: Vec3; yaw: number } | null => {
  const d = onMoveOf(world, t, k, seen, true);
  if (!d || d.part !== "goes" || d.hidden) return null;
  return { p: d.p, yaw: Math.atan2(-2 * (d.q[0] * d.q[2] - d.q[1] * d.q[3]), 1 - 2 * (d.q[1] * d.q[1] + d.q[2] * d.q[2])) };
};
/** Lowest first. A split grip places the payment under the returns, even
 * after an interruption. Before touch there is no grip: the first pot
 * arrival must pass beneath later ones. Equal arrivals keep stamp order. */
const changeMatesUnder = (list: readonly Thing[], t: Readonly<Thing>, split: boolean, looseArrival?: number): Thing[] => {
  const byHeight = (a: Readonly<Thing>, b: Readonly<Thing>): number =>
    (split ? Number(a.data.spot === "pile") - Number(b.data.spot === "pile") : 0) ||
    Number(a.data.mvNth) - Number(b.data.mvNth);
  const below = (g: Thing): boolean => {
    if (looseArrival !== undefined && g.data.spot === "pot" && g.data.mvCut === t.data.mvCut) {
      const mate = stepsOnMove(list, g);
      if (mate?.steps.split?.part === "pot" && mate.move.cutAt !== null && mate.move.cutAt < mate.steps.touch) {
        const arrival = landingTickOf(ownMove(mate.move), mate.steps, config.clock.tickHz);
        if (arrival !== looseArrival) return arrival < looseArrival;
      }
    }
    return byHeight(g, t) < 0;
  };
  return list
    .filter(
      (g) =>
        !!g &&
        g !== t &&
        g.kind === "stack" &&
        g.data.mvKind === t.data.mvKind &&
        g.data.mvSeat === t.data.mvSeat &&
        g.data.mvFirst === t.data.mvFirst &&
        below(g),
    )
    .sort(byHeight);
};
/** The stacks of the same push out of a man's own break (handsteps.ts, `ownBreak`) that were lower than `t` in his grip (a lower nth), lowest first. */
const ownPushMatesUnder = (list: readonly Thing[], t: Readonly<Thing>): Thing[] =>
  list
    .filter(
      (g) =>
        !!g &&
        g !== t &&
        g.kind === "stack" &&
        g.data.mvOwn === t.data.mvOwn &&
        g.data.mvKind === t.data.mvKind &&
        g.data.mvSeat === t.data.mvSeat &&
        g.data.mvFirst === t.data.mvFirst &&
        Number(g.data.mvNth) < Number(t.data.mvNth),
    )
    .sort((a2, b2) => Number(a2.data.mvNth) - Number(b2.data.mvNth));
/** Stacks of one return that lay in one pile: the same man's, the same send, the same place on the felt. */
const pileMates = (t: Readonly<Thing>, g: Readonly<Thing>): boolean =>
  g !== t &&
  g.kind === "stack" &&
  t.data.mvKind === "take_back" &&
  g.data.mvKind === "take_back" &&
  g.data.mvSeat === t.data.mvSeat &&
  g.data.mvFirst === t.data.mvFirst &&
  Math.abs(Number(g.data.mvFx) - Number(t.data.mvFx)) < 1e-3 &&
  Math.abs(Number(g.data.mvFz) - Number(t.data.mvFz)) < 1e-3;
/**
 * The stacks of its pile that `t` is drawn over on its way back: the one it lay on (`pileMateUnder`), and every
 * other that lay lower in that pile and that it comes to lie over where they land (their landings' outlines meet).
 */
const pileMatesUnder = (list: readonly Thing[], t: Readonly<Thing>): Thing[] => {
  const direct = pileMateUnder(list, t);
  if (!direct) return [];
  const out: Thing[] = [direct];
  const tx = fin(t.data.toX, t.p[0]);
  const tz = fin(t.data.toZ, t.p[2]);
  const tyaw = fin(t.data.toYaw, 0);
  for (const g of list) {
    if (!g || g === direct || !pileMates(t, g) || !(Number(g.data.mvFy) < Number(t.data.mvFy) - 1e-6)) continue;
    if (stacksMeet(tx, tz, tyaw, fin(g.data.toX, g.p[0]), fin(g.data.toZ, g.p[2]), fin(g.data.toYaw, 0))) out.push(g);
  }
  return out;
};
/** The stack `t` lay on in the pile it goes back from: the highest of its pile mates that lay lower. */
const pileMateUnder = (list: readonly Thing[], t: Readonly<Thing>): Thing | null => {
  let best: Thing | null = null;
  for (const g of list) {
    if (!g || !pileMates(t, g) || !(Number(g.data.mvFy) < Number(t.data.mvFy) - 1e-6)) continue;
    if (!best || Number(g.data.mvFy) > Number(best.data.mvFy)) best = g;
  }
  return best;
};
