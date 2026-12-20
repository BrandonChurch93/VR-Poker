// THE SYSTEM OF ONE STAND-IN MAN (slot "men" of src/core/CONTRACT.md). It writes world.men.<his name> and
// nothing else. It never guesses what the game does: an action of the game starts because a happening of
// world.game.happenings said so. The game's own pace and the talk's mayMove are the truth of the timing
// (src/game/night.ts); the men do not gate the game, their actions fit inside the time the game gives.
//
// His state changes only on a puppet step (clock.puppetStepHz): what happens between two steps waits in
// his inbox for the next one. So his pose, a function of that state, the seed and the tick (pose.ts),
// changes only there too: a stepped puppet, never a still one.
import { ROWS_WHOLE_MEN, type Ctx, type FrameInfo, type Inputs, type ManState, type SpokenLine, type Stage, type System, type Vec3, type World } from "../../../core/world";
import type { ManName, SeatName } from "../../../game/events";
import { noteStare, staringBack } from "../../../core/stare";
import { clearingAt, dealsCards } from "../../../core/dealerwork";
import { lookFromNow } from "../../../faces/live";
import { SILENT_REACTION } from "../../../faces/silent-reaction";
import { HIT_WINDOW_SECONDS, HITS_KEPT_MOST } from "../../../faces/hit-window";
import { hisRow } from "../../../faces/wordless";
import { stepWitness } from "../../../faces/witness";
import { wordTimesOf } from "../../../talk/captions";
import { LINE, MOMENT_OF_ENTRY } from "../../../talk/data";
import { hasLineFile, sayLine as sayToTalk, sirenStartTick, ticksToFiller } from "../../../talk/system";
import { laughSpanOf, laughStepOf, laughWaits } from "../../men/laughs";
import { knownNextTick, lowestWaitSeconds } from "../../men/known";
import { heldLookPoint } from "../../men/lookbound";
import { answeringLook, spokenLook, linePointOf, reactionLook } from "../../men/lineacts";
import { coinStepAt, handFree as spareHandFree, stepGesture } from "../../men/gesture";
import { alreadyAnswered, directionFor, directsEyes, hasPhysical, notePeanut, notePhysical } from "../../men/physicals";
import { DODGE_ARG, isRetreat, noteDodge, RETREAT_ACTION, retreatAsked, retreatMayBegin } from "../../men/dodge";
import { stepCounter } from "../../men/counter";
import { stepCatch } from "../../men/catch";
import { rollBreakStampWaits } from "../built/rollbreak";
import { REFUND, rollBreakRefundWaits } from "../built/rollbreak";
import { noteDip, stepDip } from "../../men/dip";
import { glanceOf, GLANCE_TICKS, HANDS_ACTIONS, noteTalk, saidToOf, tableLookOf } from "../../men/saidto";
import { cardsOf, handOf, holdPointOf } from "../../table/cards";
import { tiltOf } from "../../table/glass";
import { hyp2 } from "../../table/hyp";
import { hasGiver, registerHandSteps, registerRollReach } from "../../table/handsteps";
import { kindOf } from "../../table/kinds";
import { placeOf, TABLE } from "../../table/layout";
import { moneyOf, nextPilePlace } from "../../table/money";
import { supplyOwedReach } from "../../table/owed";
import { serveWayOf } from "../../table/bought";
import { SERVE_PUSH_TICKS, serveAfterOf, servedThingOf } from "../built/serve";
import { FINE, TAKE_ACTION, canTakeMoney, fineArgs, fineAskOf, makeSalFineGiver } from "../built/fine";
import { KEYS_ACTION } from "../built/keys";
import { ROLL_BREAK_ACTION, makeSalRollHomeGiver, rollBreakAgainWaits, rollBreakChangeIsHis, rollBreakHomeArgs, rollBreakHomeHolds } from "../built/rollbreak";
import { rollBreakReachAt } from "../built/rollbreak";

import { ACTIONS, LOOK_VARIANTS, PLAIN_MOVE, PUSH_LEAST_TICKS, pushVariantFor, runMostSeconds, safeActionOf, sameAnswerGoing } from "./actions";
import { drawRoundOf, placeAndCount, rowSeconds } from "./rowseconds";
import { HOMING_STEPS, type Character } from "./character";
import { forgetRest, keepRest, keptRest } from "./rides";
import { ownWarning } from "./ownwarning";
import { uncoverHandback, stepHandback } from "./handback";
import { aheadOf, frameOf, fromOf, headPointNow, MEN, pointOf, poseOf, sizesOf, toldAt, trunkAtRest } from "./pose";
import { lateWhy, limitOf, noteDrawn, within, type Timer } from "./limit";
import { seatedHead } from "./rest";
import { BACK_MOST, respond, type Response } from "./respond";
import { priceWaitsFor } from "./owedfirst";
import { tidy3 } from "./vec";

// B10652: the kept pick is a key of the true slice (an addition to `ManState` by its interface, from the file that
// alone writes it; src/core/world.ts is not this unit's to type in). `variants`: the four words of his variant
// stream before the pick's own draw (src/core/random.ts, `StreamState`).
declare module "../../../core/world" {
  interface ManState {
    heldBusiness?: { action: string; at: number; base: number; until: number; variants: [number, number, number, number] };
  }
}

/** What takes away the steps given for a take with no body drawn (below, "WITH NO BODY DRAWN"); null when none are given. */
let bodilessTake: (() => void) | null = null;

/**
 * HE STANDS OVER THE FELT: his take of money owed, or his break of a roll that lies at the player's place
 * (../built/fine.ts lays both, the lead's B8265 and B8773). What holds for the take holds for both: whole, an
 * order of the game waits behind it, no answer, serve or take begins in it.
 */
const standsOver = (s: { readonly action: string; readonly args?: readonly unknown[] }): boolean =>
  s.action === TAKE_ACTION || (s.action === ROLL_BREAK_ACTION && fineAskOf(s.args)?.kind === "roll");

/** Reactive laugh rows a man may speak (one line per row so removing a row is a one-line change; B595). A row without a file on the join is never chosen. */
export const REACTIVE_LAUGH_ROWS: Readonly<Record<ManName, readonly string[]>> = {
  Sal: [
    "F1.01", // shipped via B2.r01 (the first of its cues with a file, in LINE's order: B2.r01, D1.r01, D2.r02; B2788)
    "F1.02", // shipped via D1.r03
    "F1.03",
    "F1.04",
    "F1.05",
  ],
  Vince: [
    "F1.17", // shipped via D2.r04; a breath, not a laugh (the sound's owner's measure of the take, B4057: one level pulse, 0 voiced frames of 61; the lead's B4063, Dec 8, 2026): no row of the table of beats
  ],
  Donnie: [
    "F1.31",
    "F1.32",
    "F1.33",
    "F1.34",
    "F1.35",
  ],
};

const CUES_FOR_LAUGH_SOUND = (() => {
  const out = new Map<string, string[]>();
  for (const [id, row] of LINE) {
    const soundId = (row as { sound_id?: string }).sound_id;
    if (!soundId || row.kind !== "cue") continue;
    const key = `${row.speaker}:${soundId}`;
    const list = out.get(key) ?? [];
    list.push(id);
    out.set(key, list);
  }
  return out;
})();

/** Laugh rows for `man` that have a shipped voice file on this join vs those only planned. */
export const laughRowsFor = (world: World, man: ManName): { shipped: string[]; plannedOnly: string[] } => {
  const shipped: string[] = [];
  const plannedOnly: string[] = [];
  for (const f1 of REACTIVE_LAUGH_ROWS[man]) {
    if (hasLineFile(world, f1)) {
      shipped.push(f1);
      continue;
    }
    const cue = CUES_FOR_LAUGH_SOUND.get(`${man}:${f1}`)?.find((id) => hasLineFile(world, id));
    if (cue) shipped.push(cue);
    else plannedOnly.push(f1);
  }
  return { shipped, plannedOnly };
};

/** A shipped cue can still belong exclusively to a once-a-night story. Calling
 * sayLine on it as a reaction would bypass the moment's lockout (B8049).
 * Keep the inventory intact: scripted performances still count for the pool. */
export const reactiveLaughRowsFor = (world: World, man: ManName): string[] =>
  laughRowsFor(world, man).shipped.filter((id) =>
    !MOMENT_OF_ENTRY.get(id)?.entries.some((entry) => entry.id === id && entry.repeat === "once"),
  );

/**
 * The row of `man`'s pool that a line of his sounds (the lead's B4826 (3), Dec 9, 2026: "a row said aloud is a row
 * said ... whatever said it"): the line itself where the pool holds it; else, for a cue of his whose sound is one of
 * his reactive laugh rows, the pool's row of that sound (the row's own file where it ships, else the cue that stands
 * for it). Null where the line is no laugh of his pool. Before this a cue said in a moment was counted only where
 * the pool held the cue's own id: D1.r03 (F1.02), D2.r02 (F1.01) and D1.r02 (F1.31) never were, and B2.r01 no longer
 * once F1.01 shipped by its own file (the sound's 1a4e0646).
 */
export const laughPoolRowOf = (world: World, man: ManName, lineId: string): string | null => {
  const pool = laughRowsFor(world, man).shipped;
  if (pool.includes(lineId)) return lineId;
  const row = LINE.get(lineId) as { sound_id?: string; kind?: string; speaker?: string } | undefined;
  const soundId = row?.sound_id;
  if (!row || row.kind !== "cue" || row.speaker !== man || !soundId || !REACTIVE_LAUGH_ROWS[man].includes(soundId)) return null;
  if (pool.includes(soundId)) return soundId;
  return CUES_FOR_LAUGH_SOUND.get(`${man}:${soundId}`)?.find((id) => pool.includes(id)) ?? null;
};

/** STAND-IN numbers of the men's own: how far the player's head or a hand goes in one puppet step before a man sees it move (metres), and how long that keeps his eyes (seconds). */
const PLAYER_MOVES_M = 0.02;
const PLAYER_HOLDS_EYES_SECONDS = 1.5;

/** How long after an action's end his hands and trunk are still on their way back to rest, seconds: his places are written that long into his idling. */
const PLACES_SETTLE_SECONDS = PLAIN_MOVE * 3;
/**
 * The most a place written on his slice is from where it is while he only idles, metres (checked by tests/men.test.ts):
 * his hands are exact, his head sways with his weight, his mouth goes round with his head as he turns it to look.
 */
export const IDLE_PLACES_WITHIN_M = { head: 0.1, mouth: 0.35, hand: 1e-6 } as const;

/**
 * STAND-IN number: the longest a man waits for his dealt cards to land before he looks at them anyway,
 * seconds (a card of his was knocked away on its way). The dealer's deal is 4.8 s and a card's way under 1 s.
 */
const CARDS_WAIT_AT_MOST_SECONDS = 8;
/**
 * The actions a man picked himself that a line of his own cuts (the lead's rulings B231 and of Dec 2, 2026,
 * 2:27 PM MT; the manager's aim: "he is not to speak with the glass or his hand at his mouth"): the sip, the
 * puff that takes his hand to his mouth, and the peanut. The puff he takes with the cigar in his teeth and no
 * hand (its variant 1) runs on: kit/14-FACES.md, section 3, Sal's row, "He talks around it".
 */
const CUT_BY_HIS_OWN_LINE: ReadonlySet<string> = new Set(["sip", "puff his cigar", "eat a peanut"]);
/** The variants of those actions that bring no hand to his mouth, and so are left alone. */
const NO_HAND_AT_HIS_MOUTH: Readonly<Record<string, readonly number[]>> = { "puff his cigar": [1] };
export const cutByHisOwnLine = (action: string, variant: number): boolean => CUT_BY_HIS_OWN_LINE.has(action) && !(NO_HAND_AT_HIS_MOUTH[action] ?? []).includes(variant);

/**
 * Whether a man has his cards: every card the game says he holds lies at rest in front of him (ruling
 * B159). A night with no table at all (the men's own night, no card is a thing) says yes at once, as before.
 */
export const hasHisCards = (world: Readonly<World>, me: ManName): boolean => {
  const cards = cardsOf(world.things);
  if (cards.length === 0) return true;
  const wanted = world.game.view?.seats[me].cards.length ?? 5;
  const mine = handOf(world.things, me);
  return wanted > 0 && mine.length >= wanted && mine.every((t) => !t.data.path);
};

const isFiniteV3 = (p: readonly number[] | null | undefined): p is Vec3 =>
  !!p && p.length >= 3 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);
const hasAction = (name: string): boolean => Object.prototype.hasOwnProperty.call(ACTIONS, name);

// Use the same resting places as table/glass-return and the same tilt limit as
// table/glasshold. A clear spot chosen when his usual spot was blocked counts too.
const glassAtHand = (world: World, me: ManName): boolean => {
  const g = world.things.list.find(t => t.id === `glass.${me}`);
  if (!g || g.kind !== "glass" || g.owner !== me || g.where !== "table" || g.heldBy !== null ||
      g.data.on !== "felt" || g.data.broken || g.data.tip || g.data.path || tiltOf(g) >= 0.25) return false;
  if (typeof g.data.fill !== "number" || !Number.isFinite(g.data.fill) || g.data.fill <= 0) return false;
  const [x, z] = placeOf(g.id).at;
  return hyp2(g.p[0] - x, g.p[2] - z) < kindOf("glass").size[0] / 2 ||
    (g.p[0] === g.data.glassRestX && g.p[2] === g.data.glassRestZ);
};
/** His answer to a thing done to him (./respond.ts, `thing_done`): one of the three moves, with the event's name. */
/**
 * A RETURN OF MONEY BY THE DEALER'S HAND (the lead's B8473 and B8482, Dec 16, 2026: "two unsqueezed distinct
 * carries"). The game sends money back to two or three men on one tick (the player is all in for less: game.ts,
 * `stacks_returned`, one a man). Each is a carry of his one right hand from the pot to a pile (../built/back.ts):
 * his hand is at the stack late in the action, by the way's length, and lets it go on its step 12. A carry squeezed to its share of
 * a run (MEASURED seed 26, tick 21380: 24 ticks each) or cut is over before his hand is at the stack. So a return
 * keeps its own seconds (actions.ts) whatever is ordered with it, and a later order of the game waits behind it
 * as behind a top up. The cause is the carry and the time is the action's own. The slide of what the player
 * pushed too much back to the player (B5.01) is not one of these and goes as it did.
 */
/**
 * THE VARIANT A MAN'S PUSH IS DRAWN AS WHEN IT BREAKS A ROLL OF HIS OWN BY HIS OWN HAND (table/money.ts, `mvOwn`;
 * the lead's B9038 and B9047). The table gives his hand the break by the push's shape, on the break's tick, before
 * his action and its variant are known; his exchange at the roll is built on one clip only (men/reach.ts: Vince's
 * "raise" on vince.action.raise.3, variant 2 here). Drawn as another variant his hand has no steps for the roll and
 * the table takes the break back (table/rollways.ts, `revertOwnBreaksWithNoHand`): the roll goes alone.
 * MEASURED before (tests/table.awardride, LATEBUY=lighter SEED=2, the raise sent 32675, variant 1 picked): "ACTION
 * none was written on the roll", the five stacks first shown 224.9 to 233.6 mm from the roll, 112 rows of stacks
 * drawn in one another, stack.Vince.1 carried with no bone at it. With this: his action written +1, steps hand,
 * touch +21, his nearest bone 53.8 mm, the exchange exact; the night ends on the same tick, 70977.
 */
// Donnie's "push a bet" on donnie.action.push-a-bet.3, variant 2 (the lead's B9404, Dec 16, 2026; MEASURED before,
// night.first seed 8: the bet that breaks his roll picked variant 1, no hand's steps for the roll).
export const OWN_BREAK_VARIANT: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  Vince: { raise: 2, ante: 1, call: 1 },
  Donnie: { "push a bet": 2, call: 2, raise: 0 },
  // Sal's owncall.ts and ownroll.ts need call.1, raise.3 and push-a-bet.3 respectively.
  // Without the last one, seed 9 picks ante variant 1 while his roll waits for him.
  Sal: { call: 0, raise: 2, ante: 2 },
};

/**
 * VINCE'S RAISE OF SIX ON HIS ROLL AND HIS ONE RAIL STACK IS DRAWN AS THE CLIP OF TWO GRABS (the lead's B10691, Dec 17,
 * 2026: "Prefer separate roll and rail touches"; men/reach.ts, the six: the first grab the rail stack's, the second
 * at his roll). Variant 0 here. Read off the table's own stamps on the tick his action begins: a stack of his this
 * raise takes, of six, with his own break's mark and one stack of his lying. The stream is read as ever.
 */
export const OWN_BREAK_SIX_VARIANT = 0;
const ownBreakOfSix = (things: { readonly list?: readonly unknown[] } | undefined, seat: string): boolean =>
  seat === "Vince" && !!things && Array.isArray(things.list) &&
  (things.list as readonly ({ kind?: unknown; where?: unknown; data?: Record<string, unknown> } | null | undefined)[]).some(
    (t) => !!t && t.kind === "stack" && t.where !== "away" && !!t.data && t.data.mvSeat === seat && t.data.mvKind === "raise" && t.data.mvOf === 6 &&
      typeof t.data.mvOwn === "number" && t.data.mvOwnLying === 1 && typeof t.data.mvSince !== "number",
  );

/** Whether a roll of `seat`'s own waits for his hand to break it: the table's own-break mark on it, his own "roll_in", no action written on it yet, not gone alone. */
export const ownBreakWaitsFor = (things: { readonly list?: readonly unknown[] } | undefined, seat: string): boolean =>
  !!things &&
  Array.isArray(things.list) &&
  (things.list as readonly ({ kind?: unknown; where?: unknown; data?: Record<string, unknown> } | null | undefined)[]).some(
    (t) => !!t && t.kind === "roll" && t.where !== "away" && !!t.data && typeof t.data.mvOwn === "number" && t.data.mvSeat === seat && t.data.mvKind === "roll_in" && t.data.mvAlone !== true && typeof t.data.mvSince !== "number",
  );

/**
 * A RETURN OF SEVERAL STACKS UNDER ONE HAND (the lead's B8528, B8542, B8553): his hand comes over each stack of
 * the return before it goes to the pile, so the action is longer than its seconds by 4 steps of his body a stack
 * after the first: 3 to come over it (built/back.ts, `BACK.hopSteps`) and 1 for its own let go, the first taken
 * let go first, a step apart, and none before the last is taken (the first touch no later than the action's
 * step 11: the last touch is then step 11 + 3 (m - 1), the first let go step 12 + 3 (m - 1)). By the count the
 * game's event gave (respond.ts puts it last in the args, no more than `BACK_MOST` a carry). A count of the
 * game, not a measure of the night: the length is the same whatever plays.
 */
export const backMoreTicks = (args: readonly (string | number)[], k: number): number => {
  const n = args[args.length - 1];
  return typeof n === "number" && Number.isFinite(n) && n > 1 ? 4 * k * (Math.min(BACK_MOST, Math.floor(n)) - 1) : 0;
};
/**
 * THE CARRY AFTER A CUT SIP (the lead's B8521, B8528: "repair the sip ... paths without changing game stakes,
 * timers or dropping poker", "no overlap with sip"). A return of money that begins while his sip is going cuts
 * it, and his hands walk home with the glass and the cigar (`homing`; the drawer's walk): his right hand has
 * the cigar at his mouth and cannot be at the pot. So he rests for the steps the walk has left, the carry waits
 * first in his queue (the table's stamp finds it there and the stacks wait where they lie), and it begins on
 * the step the walk is over, from his rest as any carry does. The game waits as it does for the carry
 * (`busyUntil`). The count is the walk's own from the cut's step (`ch.homing.walk`: the body's record; left
 * out, the ceiling `steps`): the state's, not a measure of what was drawn.
 * MEASURED before it, night.first seed 26, stack.You.12 to Donnie sent 21381, his sip 21160 cut on 21384: the
 * nearest bone of his hand 205.5 mm from the stack in the carry, his wrist 131.5 mm in the tick 21396.
 */
const backLeadTicks = (s: Readonly<ManState>, T: number, k: number, homing: Character["homing"]): number => {
  if (!homing) return 0;
  const stepsFrom = (action: string, variant: number, since: number, cutAt: number): number =>
    homing.walk ? Math.min(homing.steps, Math.max(0, homing.walk(action, variant, Math.floor((cutAt - k - since) / k)))) : homing.steps;
  const named = (s as ManState & { homing?: Homing | null }).homing ?? null;
  const cutsNow = homing.actions.includes(s.action) && s.actionSince < T && T < s.actionUntil;
  const walkEnd = cutsNow
    ? T + stepsFrom(s.action, s.variant, s.actionSince, T) * k
    : named && Number.isFinite(named.cutAt) ? named.cutAt + stepsFrom(named.action, named.variant, named.since, named.cutAt) * k : -Infinity;
  return walkEnd > T ? Math.ceil((walkEnd - T) / k) * k : 0;
};
const carriesBack = (action: string, args: readonly (string | number)[]): boolean => action === "take stacks back" || (action === "slide stacks back" && args[1] !== "extra");

const waitsAsAnswer = (action: string, args: readonly (string | number)[]): boolean =>
  (action === "answer" || action === "lean back" || action === "lean in") && typeof args[0] === "string" && args[0].includes(".");

const ticksOf = (seconds: number, ctx: Ctx): number => {
  if (!Number.isFinite(seconds) || seconds <= 0) return 1;
  return Math.max(1, Math.min(1e9, Math.round(seconds * ctx.clock.tickHz)));
};
const isMan = (s: string): s is ManName => (MEN as readonly string[]).includes(s);

/** The point a look target names, room space. The player's head is read from the world when the look begins and held. */
export const lookPointOf = (target: string | null, ch: Character, s: ManState, world: Readonly<World>, ctx: Pick<Ctx, "config">): Vec3 => {
  const raw = rawLookPointOf(target, ch, s, world, ctx);
  // A point more than 90 degrees round from his front at rest is held at his bound (src/scenes/men/lookbound.ts).
  if (!isFiniteV3(raw) || !isMan(ch.name)) return raw;
  return tidy3(heldLookPoint(raw, seatedHead(ch.name, ctx.config), frameOf(ch.name, ctx.config).f, s.lookPoint));
};
const rawLookPointOf = (target: string | null, ch: Character, s: ManState, world: Readonly<World>, ctx: Pick<Ctx, "config">): Vec3 => {
  const c = ctx.config;
  const fr = frameOf(ch.name, c);
  const sz = sizesOf(ch, c);
  const tr = trunkAtRest(ch, c);
  if (target === null) return aheadOf(ch, c);
  if (target === "You") {
    const p = world.hands.head.p;
    // A head that was never placed (a night with no player's body, as on paper) or has non-finite coordinates sits at the player's seat at eye height.
    return !isFiniteV3(p) || (p[0] === 0 && p[1] === 0 && p[2] === 0)
      ? tidy3([frameOf("You", c).seat[0], c.seat.eyeHeightM, frameOf("You", c).seat[2]])
      : tidy3([p[0], p[1], p[2]]);
  }
  if (isMan(target)) return tidy3(seatedHead(target, c));
  if (target === "bare-felt") {
    const [x, z] = placeOf("money.You").at;
    return tidy3([x, c.seat.tableHeightM, z]);
  }
  if (target === "your-chair") {
    const seat = frameOf("You", c).seat;
    return tidy3([seat[0], c.seat.seatHeightM, seat[2]]);
  }
  const cue = linePointOf(target, ch.name, world, seatedHead(ch.name, c), fr);
  if (cue) return tidy3(cue);
  if (target === "mustache") return tidy3(seatedHead("Donnie", c));
  if (target === "study-glass") return tidy3(pointOf("glass", ch, fr, sz, tr));
  if (target === "your-hand" || target === "peanut") return tidy3(pointOf("table", ch, fr, sz, tr));
  if (target === "serve_thing") {
    const thing = servedThingOf(world.things.list, world.shop?.serve ?? null);
    const way = thing ? serveWayOf(world.things.list, thing) : null;
    if (way && !way.byFloor) return tidy3(way.down);
    return aheadOf(ch, c);
  }
  if (target === "cards") return tidy3(pointOf(s.cards === "held" ? "fan" : "cards", ch, fr, sz, tr));
  return tidy3(pointOf(target, ch, fr, sz, tr));
};

/**
 * For a test only: false plays every cut as it was before the lead's ruling B237 (nothing carried, no eased
 * first move), so that one test can step the same night both ways and hold that the game does not move.
 */
export const cutsForTest = { eased: true };

/**
 * HE RIDES HIS REST (Dec 15, 2026). A reaction of the kind `inRest` (actions.ts: the dealer's body turns to the
 * seat whose turn begins) is begun only in his rest and moves nothing else of the night: while it goes, every
 * rule of his step reads his rest as it stood when it began (the keys below: its start, its end, what was
 * before it), so his business, his looks, his laughs and what the game asks of him come on the ticks and with
 * the draws they came with; what begins then cuts the turn as a start cuts any action, and a turn that runs out
 * leaves his rest as it was, with no start and no draw. Between his steps his slice names the turn, for the
 * drawers. The rest he rides on is kept outside the world, beside the laughs' memory; a slice that names a turn
 * with no rest kept (one made by hand) is a reaction like any other.
 * The same carries the end of an action he plays whole (the option `rideSteps` below: the dealer's call of the
 * ante): the action runs out where it always did, his rest begins as it always did, and the steps his
 * performance has left ride that rest.
 * For a test only: false begins no such reaction, so that one test can step the same night both ways and hold
 * that nothing else of it moves.
 */
export const ridesForTest = { enabled: true };
const RIDE_KEYS = ["action", "variant", "args", "actionSince", "actionUntil", "from", "carried", "cutOf", "cut", "before", "befores", "beforesLong", "lineAtStart", "lineSinceAtStart", "homing"] as const;
type RideSet = Partial<Record<(typeof RIDE_KEYS)[number], unknown>>;
const takeSet = (s: ManState): RideSet => {
  const out: RideSet = {};
  for (const key of RIDE_KEYS) if (key in s) out[key] = (s as unknown as Record<string, unknown>)[key];
  return out;
};
const putSet = (s: ManState, set: RideSet): void => {
  for (const key of RIDE_KEYS) if (key in set && key in s) (s as unknown as Record<string, unknown>)[key] = set[key];
};

/** The idle's draw is a whole number below this: the smallest number every count of rows from 1 to 16 divides, so `idlePick % rows` is even for each. */
export const IDLE_PICKS = 720720;
/**
 * How many puppet steps back `befores` reaches: the stand-in's longest eased move at a cut
 * (`CUT_MOVE_MOST_SECONDS`, three plain moves: 0.6 s, 9 puppet steps at 15 a second).
 */
export const BEFORES_STEPS = 9;
/**
 * How many puppet steps back `beforesLong` reaches: the steps the built men's pace of the look's turn of the
 * shoulders lasts after a change of action (src/scenes/men/drawn.ts: `shouldersBandAt` is SHOULDERS_BAND_MOST_RAD
 * from step 34, and from there nothing is paced), and BEFORES_STEPS more, so that the list holds, for the action
 * before this one, every start `befores` held when that action began (what he was still going over from on the
 * step before it). tests/men.pacebefore.test.ts holds the numbers together.
 */
export const BEFORES_LONG_STEPS = 34 + BEFORES_STEPS;

/**
 * The most starts `befores` holds. Where a 17th would have to be kept the rule below keeps the newest 16 and
 * the oldest goes (the lead's B2622 (1), Dec 7, 2026). It threw there till then (his B2476 (3)), and a player
 * reached it: he knocks out of turn again and again, Sal starts "wave it back" each time inside the last
 * start's 9 steps, and the game's own step threw on his input (tests/hands.audio-and-haptics, the 1,000 ticks
 * of knocks). tests/scene.sal.befores-knocks walks that knocking; tests/scene.sal.b707-sip-look reads the
 * longest list of the nights, which stays under the most.
 */
export const BEFORES_MOST = 16;
/**
 * `befores` after a start at tick `T`: `starts` is the start that has just ended and the list as it stood,
 * newest first. A start is kept for as long as the start over it began before its own mix was whole: the
 * list goes down until a start that had run BEFORES_STEPS puppet steps or more when the next one began (for
 * the newest: by `T`), which is kept, and there the chain ends.
 *
 * It was "every start under BEFORES_STEPS before `T`, and the one before those". That let a start go while
 * the drawer still mixed it in: a sip that cut a deal, cut at its step 3 by "call the ante" (6 steps), and
 * the idle after that began 9 steps after the sip's start, so the deal left the list with a share of the
 * mix still its own, and Sal's left wrist went 106.9 mm on the idle's first step
 * (tests/scene.sal.walkhome-cutters, the eighth cutter). Every list the old rule wrote is the head of the
 * list this one writes; this one is longer only where three starts fall inside each other's 9 steps.
 *
 * `keepSteps` is the man's own count where his character names one (`beforesKeepSteps`, the lead's B2709 (1),
 * Dec 7, 2026): a built man whose drawer walks a cut action home over more than 9 steps and reads it from
 * this list. Left out it is BEFORES_STEPS, and the list is the one written before. The most stays 16 for
 * every count (tests/scene.sal.befores-keep).
 */
export const beforesAfterStart = <B extends { since: number }>(starts: readonly B[], T: number, k: number, keepSteps: number = BEFORES_STEPS): B[] => {
  const list: B[] = [];
  let above = T;
  for (const b of starts) {
    // The newest 16 are kept; the oldest goes. Nothing here may throw: this runs in the game's own step.
    if (list.length >= BEFORES_MOST) break;
    list.push(b);
    if (above - b.since >= keepSteps * k) break;
    above = b.since;
  }
  return list;
};

/**
 * The ticks an action was given, as the key a `before` entry carries (`span`): `until` less `since` as they
 * stood when the next action began, and no key where that is not a finite number over 0 (an action never begun).
 * The puppet's start below calls it. Exported by the lead's B5570 (1), Dec 9, 2026, so that a test that
 * writes the list a second time calls this rule and does not write it again (tests/scene.sal.b707-sip-look).
 * The two expressions are the pace mend's own (B5516 (3)), moved here whole: no number moved.
 */
export const spanGiven = (since: number, until: number): { span?: number } => {
  const given = until - since;
  return Number.isFinite(given) && given > 0 ? { span: given } : {};
};

/** The idle's pick after `before`, from the number drawn: moved on by one until its step from `before` is divided by none of 2, 3, 5, 7, 11, 13. */
export const idlePickAfter = (before: number, drawn: number): number => {
  let pick = drawn;
  while ([2, 3, 5, 7, 11, 13].some((p) => (pick - before) % p === 0)) pick = (pick + 1) % IDLE_PICKS;
  return pick;
};

/**
 * A CUT SIP, NAMED UNTIL ITS WALK HOME IS OVER (the lead's rulings B2105 and B2108, Dec 6, 2026). `befores`
 * drops a start once a later one is BEFORES_STEPS old, so a sip that was cut with the glass at his mouth was
 * gone from the state before his hands were home, and a drawer that keeps no memory had nothing to walk home
 * from (Sal's right wrist: 375.6 mm in one drawn step, tests/scene.sal.walkhome). `homing` is the cut sip as
 * `cutOf` names it, and `cutAt`, the tick of the start that cut it.
 */
export interface Homing {
  action: string;
  variant: number;
  since: number;
  line: string | null;
  lineSince: number;
  cutAt: number;
}
export { HOMING_STEPS };
/**
 * The field after a start (a function of the field before it and of the start alone): a start that cuts one
 * of `actions` writes it, with its own tick; any other start keeps it while it is less than `steps` puppet
 * steps after that cut, and the first start `steps` or more after it takes it away. So a second sip cut
 * while the first walk home still runs takes the field (he has one glass and one cigar, and they are where
 * the second sip had them), and its time is counted from the second cut.
 */
export const homingAfterStart = (
  standing: Readonly<Homing> | null,
  start: Readonly<{ tick: number; cut: boolean; cutOf: Readonly<Omit<Homing, "cutAt">> | null }>,
  k: number,
  actions: readonly string[],
  steps: number,
): Homing | null => {
  if (start.cut && start.cutOf && actions.includes(start.cutOf.action)) {
    return { action: start.cutOf.action, variant: start.cutOf.variant, since: start.cutOf.since, line: start.cutOf.line, lineSince: start.cutOf.lineSince, cutAt: start.tick };
  }
  if (standing && start.tick - standing.cutAt < steps * k) return { ...standing };
  return null;
};

export interface ManSystemOptions {
  /**
   * False: his places (head, mouth, hands) are not written on his slice, which is the dear part of his step
   * (the pose). For a night nobody draws and no caption is laid in; everything else of his state is the same.
   */
  places?: boolean;
  /**
   * Draws the man in place of the stand-in's shapes (draw.ts). Left out: the stand-in, exactly as before.
   * The system still writes world.men.<man>; the drawer only draws from it (src/scenes/sal/built).
   */
  drawer?: (
    ch: Character,
    stage: Stage,
    ctx: Ctx,
  ) =>
    | { draw(world: Readonly<World>, frame: FrameInfo): void; dispose?(): void }
    | Promise<{ draw(world: Readonly<World>, frame: FrameInfo): void; dispose?(): void }>;
  /** For a test: the timer of the limit a given drawer has to come within (limit.ts, ruling B208), in place of the wall's clock. */
  filesTimer?: Timer;
  /** For a test: the stand-in's builder, in place of draw.ts. */
  standIn?: (ch: Character, stage: Stage, ctx: Ctx) => { draw(world: Readonly<World>, frame: FrameInfo): void; dispose?(): void };
  /**
   * WHAT IS DRAWN DECIDES THE LENGTH (the lead's ruling B520 (2), Dec 5, 2026). Given by a man whose body file
   * has a performance for each action: the puppet steps of the performance that is drawn for the action that
   * has just been written on his slice (`action`, `variant`, `actionSince` and the line as it stands), read
   * from the file's own table; null where nothing is drawn for it. The action then lasts as long as that
   * performance (`actionUntil`). What the GAME waits for does not move: `busyUntil` stays on the engine's
   * seconds, and an order of the game, a reaction and a queued action begin on the ticks they began on before
   * (`orderedUntil`), so no tick of the night changes (config.game.orderedRowsWhole's note: Vince's and
   * Donnie's rows gate nothing without the manager's word). Left out (Sal): nothing here runs.
   */
  clipSteps?: (s: Readonly<ManState>, k: number) => number | null;
  /**
   * Given with `clipSteps`: whether a business he picked himself may begin on puppet step T (the same ruling:
   * "Business begins only if it can end before his next action that is already known"). False: it is not
   * begun and he waits for his next one.
   */
  businessMayBegin?: (action: string, s: Readonly<ManState>, T: number, world: Readonly<World>, ctx: Ctx) => boolean;
  /**
   * B10512, B10652 (private proposal): a picked business `businessMayBegin` refused is kept, not dropped, to this
   * tick at the latest (null: dropped, as before). It begins on the first step of his rest that `businessMayBegin`
   * lets it; nothing waits for it: his turn, a queued action, a line or a price end it unbegun. Both rules read
   * his slice and the tick alone (never what a drawer shows), so the night is the same night drawn or not.
   */
  businessHeldUntil?: (action: string, s: Readonly<ManState>, T: number, world: Readonly<World>, ctx: Ctx) => number | null;
  /**
   * WHERE HIS OWN THINGS ARE (the lead's B8064, Dec 15, 2026; src/scenes/men/own.ts): given by a man whose built
   * body has a toothpick, a chain or a jacket, it answers their places in room metres for what is drawn of him
   * on puppet step T, and the step writes them in his slice's `own` on every puppet step. Left out: no `own`.
   */
  own?: (s: Readonly<ManState>, T: number, k: number) => { toothpick?: Vec3; chain?: Vec3; jacket?: Vec3 };
  /**
   * AN ACTION PLAYED WHOLE WITH NOTHING ELSE MOVED (`ridesForTest` above; Dec 15, 2026). Given by a man whose
   * body has a performance longer than the seconds an action is given: the puppet steps of the performance
   * drawn for the action on his slice, null for an action that ends where it always ended. Where the action
   * runs out and its performance has steps left, his rest begins as it always did and the rest of the
   * performance rides it: his slice names the action on to the performance's last step, for the drawers, and
   * every rule of his step reads the rest. Not `clipSteps`: nothing here lengthens the action for his own
   * rules, so no business, look or order of the game comes on another tick by it.
   */
  rideSteps?: (s: Readonly<Pick<ManState, "action" | "variant">>, k: number) => number | null;
}

export const makeManSystem = (ch: Character, options: ManSystemOptions = {}): System => {
  const writesPlaces = options.places ?? true;
  const me = ch.name;
  /** His built rows gate the game while config.game.orderedRowsWhole is true (src/core/world.ts, ROWS_WHOLE_MEN). */
  const gatesByRows = ROWS_WHOLE_MEN.includes(me);
  const puppetTicks = (ticks: number, k: number): number => Math.max(k, Math.floor(ticks / k) * k);
  /**
   * The tick the action he is doing ends for the GAME's orders. With `clipSteps` an action of the game is drawn
   * to the end of its performance, and `busyUntil` keeps the engine's end (a look at his cards that waits moves
   * `busyUntil` one step on only after that end has passed). Without it: `actionUntil`, as before.
   */
  const orderedUntil = (s: Readonly<ManState>): number =>
    // THE TOP UP WHOLE (the lead's B8233, Dec 15, 2026: "Fix the actual top-up timing; do not register a cut"):
    // the next order of the game waits in his queue until the money is on the table. MEASURED before on
    // night.first seed 1987: Vince's top up of tick 68,892 was ended by his ante 24 ticks into its 104.
    s.action === "top up" || standsOver(s) || carriesBack(s.action, s.args) || s.cardOrderedAt !== undefined ? s.actionUntil : options.clipSteps && s.busyUntil !== null && safeActionOf(s.action).kind === "game" ? Math.min(s.busyUntil, s.actionUntil) : s.actionUntil;

  /** The most ticks past his top up's end a queued order waits for the table to send its stacks. */
  const PUSH_WAIT_MOST_TICKS = 32;
  /**
   * THE PUSH AFTER A TOP UP BEGINS WHEN ITS STACKS GO (B8233; the table's cb029bfa, src/scenes/table/money.ts,
   * `stepPotWaits`): the stacks a push took while his top up was under way wait on his pile (`data.potWait`,
   * `potSeat`) until the top up's last stack lies, and get the push's stamp on that tick. His push begins on his
   * first tick with none waiting, so its hand finds its stacks on its first tick as in any push. MEASURED before
   * this, night.first seed 1987, Vince: the ante began 7 ticks before its stamp and his wrist went 77.4 mm in the
   * one tick it came. While he waits he stays in his top up, on its last step: a rest begun between the two
   * would be the action the table's stamp takes (it takes the one begun on the move's tick; MEASURED seed 3:
   * the stamp said "idle" and the ante's hand found no stack, 83.2 mm in a tick). Bounded: after
   * `PUSH_WAIT_MOST_TICKS` he goes on whatever the table says.
   */
  const pushWaits = (s: Readonly<ManState>, world: World, T: number): boolean => {
    if (s.action !== "top up" || s.queue.length === 0 || T >= s.actionUntil + PUSH_WAIT_MOST_TICKS) return false;
    for (const t of world.things.list) if (t && t.data && t.data.potSeat === me && typeof t.data.potWait === "string") return true;
    return false;
  };

  const look = (s: ManState, target: string | null, T: number, holdTicks: number, world: World, ctx: Ctx, k: number, picked?: number): void => {
    const safeHold = Number.isFinite(holdTicks) ? Math.max(0, Math.min(1e9, holdTicks)) : 0;
    const ahead = aheadOf(ch, ctx.config);
    const rawPoint = lookPointOf(target, ch, s, world, ctx);
    const point: Vec3 = isFiniteV3(rawPoint) ? rawPoint : ahead;
    const same = isFiniteV3(s.lookPoint) && s.lookAt === target && point[0] === s.lookPoint[0] && point[1] === s.lookPoint[1] && point[2] === s.lookPoint[2];
    s.lookUntil = Number.isFinite(s.lookUntil) ? Math.max(s.lookUntil, T + safeHold) : T + safeHold;
    if (same) return;
    // Where the DRAWN eyes, head and shoulders aim on this tick (the faces' own eases), read before the new
    // look is written: each part of the new look starts from where it is, so a look begun inside the look
    // before throws nothing (the lead, Dec 2, 2026, 2:30 PM MT). The stand-in's own head starts there too.
    const from = lookFromNow(world, me, T, ctx.config);
    // The stand-in's own head, read before the new look is written too (the lead's ruling of Dec 2, 2026,
    // 6:06 PM MT). The stand-in's head arrives in 3 to 6 puppet steps and the faces' head in 0.6 s, so the
    // faces' from-point is not where the stand-in's head is: begun from it, the drawn head went back toward
    // the look before in one step (MEASURED, CONTRACT.md section L). The stand-in goes on from where it is.
    const rawStand = tidy3(headPointNow(s, T, k));
    const stand: Vec3 = isFiniteV3(rawStand) ? rawStand : ahead;
    // The three from-points are written WHOLE, not rounded to a tenth of a millimetre as the poses are (asked
    // by the faces' fifth owner through the lead, Dec 2, 2026, 4:35 PM MT). A rounded from-point moved the part
    // by up to 0.087 mm on the tick a look begins, on top of the look's own step, and the faces' test of the
    // largest turn in one tick has less room than that (tests/faces.look.night.test.ts). `lookFromNow` is plus,
    // minus, times and one division on doubles, so the numbers are the same on every machine. `lookPoint`
    // stays as it was.
    s.lookFromEyes = isFiniteV3(from.eyes) ? [from.eyes[0], from.eyes[1], from.eyes[2]] : [ahead[0], ahead[1], ahead[2]];
    s.lookFromPoint = isFiniteV3(from.head) ? [from.head[0], from.head[1], from.head[2]] : [ahead[0], ahead[1], ahead[2]];
    s.lookFromShoulders = isFiniteV3(from.shoulders) ? [from.shoulders[0], from.shoulders[1], from.shoulders[2]] : [ahead[0], ahead[1], ahead[2]];
    s.lookFromStand = stand;
    s.lookPoint = point;
    s.lookAt = target;
    if (target === "You") ch.flags.look("player");
    else if (target !== null && isMan(target)) ch.flags.look("man");
    s.lookSince = T;
    s.lookUntil = T + safeHold;
    // Three ways of turning to look, never the same twice running.
    const stream = ctx.random.stream(`${ch.unit}.look`);
    let v = picked ?? stream.int(LOOK_VARIANTS);
    if (v === s.lookVariant) v = (v + 1) % LOOK_VARIANTS;
    s.lookVariant = v;
  };

  // THE BODY'S LAUGH BY THE ROW'S BEATS (src/scenes/men/laughs.ts; the lead's B1560 (4), B1566 (3)). A laugh row
  // he asks of the talk on this step is kept here for the one start that follows it: where the row's beats
  // are in the table, the asking does not begin the body's laugh, its first beat does (the step below).
  let askedRow: string | null = null;
  const sayLine = (world: World, lineId: string): boolean => {
    const said = sayToTalk(world, lineId);
    askedRow = said ? lineId : null;
    return said;
  };

  /** True only while the block "THE BODY'S LAUGH BY THE ROW'S BEATS" begins a run of the laugh (read in `start`). */
  let byBeats = false;
  /** The rest a turn of his rides on (`ridesForTest` above), and, within one step of his, the turn his slice named when the step began. */
  // The rest itself is kept by his slice in rides.ts, where api.ts reads it too.
  let riding: RideSet | null = null;
  /**
   * THE PAYMENT OF A RUN WHOLE (the lead's B11082; the run-out below): from its first step his slice names the tick
   * the payment is drawn to (`whole`), for the drawers and the table's stamp, between his steps; every rule of his
   * step reads the tick the run gave it (`short`), so it runs out, and his rest begins, where they always did.
   */
  let runPay: { action: string; since: number; short: number; whole: number } | null = null;
  /** The payment whose end rides his rest now (the run-out below): on the step it ends his slice names, for the drawers, a rest come out of it. */
  let runTail: { action: string; since: number } | null = null;
  /** That rest named for the drawers: the step it was named on and the step it is the rest's own slice again (what the drawers go over from is kept BEFORES_LONG_STEPS). */
  let runEase: { since: number; until: number } | null = null;
  // Return the end used to schedule the next bit of business. A skipped sip
  // occupies its own slot on that clock only, never on the game's or his hands'.
  const start = (s: ManState, rawName: string, args: (string | number)[], T: number, world: World, ctx: Ctx, k: number, ticks?: number, cardOrderedAt?: number): number => {
    // The row he asked of the talk on this very step, for the laugh that begins with it (the record below).
    const askedNow = rawName === "laugh" ? askedRow : null;
    if (rawName === "laugh") {
      // No laugh begins before the beats of the row it belongs to: the row he asked for on this step, else the row he is saying.
      const row = askedRow ?? s.lineId;
      const sinceRow = askedRow !== null ? 0 : T - s.lineSince;
      askedRow = null;
      if (row !== null && laughWaits(row, sinceRow)) return s.actionUntil;
    }
    const name = hasAction(rawName) ? rawName : "idle";
    const def = safeActionOf(name);
    if (name === "sip" && !glassAtHand(world, me)) {
      // Check at the actual start, including release from a hold and a reply to
      // a pour. The held caller has already restored the saved variant stream.
      const draw = ctx.random.stream(`${ch.unit}.variant`).int(def.variants);
      const variant = draw === s.lastVariant[name] ? (draw + 1) % def.variants : draw;
      // The next pick also consults the choice it must not repeat. A skipped
      // pick must keep that history or the next sip can run a different length.
      s.lastVariant[name] = variant;
      const span = puppetTicks(ticksOf(def.seconds(args, { unit: ch.unit, variant }), ctx), k);
      const steps = options.clipSteps?.({ ...s, action: name, variant, args, actionSince: T, actionUntil: T + span,
        lineAtStart: s.lineId ?? s.lastLineId ?? null, lineSinceAtStart: s.lineSince }, k);
      return T + (steps != null && Number.isFinite(steps) && steps >= 1 ? Math.floor(steps) * k : span);
    }
    // VINCE'S WORDLESS RETREAT (the lead's B9221; src/scenes/men/dodge.ts): its variant is drawn from a stream
    // nothing else reads and is not kept as the action's last one, and the rest begun over it draws nothing and
    // is the rest he left. So no other pick of the night moves by a retreat.
    const retreat = isRetreat(name, args);
    const afterRetreat = name === "idle" && isRetreat(s.action, s.args);
    // Every action starts from where his hands and trunk are now.
    const before = toldAt(s, T, ch, ctx.config);
    // A cut: this action is started over one that had not run out (by the game, by a reaction, by a line of his).
    // A start over an action that began on this very tick: that one was never drawn, so what this start says of
    // the cut is what that start said (as `before` stays the one before it, below). MEASURED on the join's tree
    // with the laugh by beats, silent lengths, seed 1987 tick 13648: Sal's laugh of 13608 is ended with its row,
    // his rest begins, and a puff he picks on the same step wrote `cut` false over the cut of the laugh.
    const sameTick = s.before !== null && s.actionSince === T;
    // The men step before shop. On this tick shop will withdraw an unmade
    // claim. Remember only the last drawn step, never a second claim or
    // a dependency on which frames the browser happened to display.
    if (me === "Donnie") {
      const coin = def.kind === "game" && world.shop && coinStepAt(world.shop, T - k, k);
      if (coin) s.coinFrom = { at: [...coin.at], share: coin.share };
      else if (s.coinFrom) delete s.coinFrom;
    }
    const cut = sameTick ? s.cut : cutsForTest.eased && s.action !== "idle" && T < s.actionUntil;
    // What a hand held at a cut, and where, goes with him into this action and travels to its own place over
    // its first move (the lead's ruling B237): no thing he holds jumps. A thing still on its way from a cut
    // before goes on from where it is. His fan at rest in his left hand is not carried: it stays in that hand.
    const carried: ManState["carried"] = [];
    const keepsFan = before.holdL === "cards" && s.cards === "held";
    if (before.carried.length > 0 || (cut && (before.holdR !== null || (before.holdL !== null && !keepsFan)))) {
      const pose = poseOf(s, T, world.seed, ch, ctx.config);
      for (const c of pose.carried) carried.push({ what: c.what, hand: c.hand, from: tidy3(c.at) });
      // A thing the cut action's keys put into his hand on this very puppet step was never drawn there: it is
      // not carried and stays where it was (Sal's cigar in his teeth, seed 3 tick 76952: 603 mm else).
      const stepBefore = T - k >= s.actionSince ? toldAt(s, T - k, ch, ctx.config) : null;
      const seenR = stepBefore !== null && stepBefore.holdR === pose.holdsR;
      const seenL = stepBefore !== null && stepBefore.holdL === pose.holdsL;
      const prevPose = cut && (seenR || seenL) ? poseOf(s, T - k, world.seed, ch, ctx.config) : null;
      if (cut && pose.holdsR !== null && seenR) carried.push({ what: pose.holdsR, hand: "R", from: tidy3(prevPose!.handR) });
      if (cut && pose.holdsL !== null && !keepsFan && seenL) carried.push({ what: pose.holdsL, hand: "L", from: tidy3(prevPose!.handL) });
    }
    s.from = fromOf(before);
    s.carried = carried;
    // A start while he rides his rest (`ridesForTest` above) ends the turn he is in. For the stand-in and for
    // every reader of a cut (a sip's, a laugh's) this start is one out of his rest, as above: the stand-in's
    // hands never left it. From here his slice names the turn again, so that what is written of the start
    // before this one (`before`, `befores`) is the turn, for the drawer that was playing it and eases out of it.
    if (riding !== null) {
      const { action, variant, args: rode, actionSince, actionUntil, before: was, befores, beforesLong, lineAtStart, lineSinceAtStart } = riding;
      putSet(s, { action, variant, args: rode, actionSince, actionUntil, before: was, befores, beforesLong, lineAtStart, lineSinceAtStart });
      riding = null;
      forgetRest(s);
    }
    // The action that was cut, for a drawer that plays whole performances (the built man): it finds the pose he
    // was in from this and `actionSince`, and keeps no history of its own (B237).
    s.cutOf = sameTick ? s.cutOf : cut ? { action: s.action, variant: s.variant, since: s.actionSince, line: s.lineAtStart, lineSince: s.lineSinceAtStart } : null;
    s.cut = cut;
    // The cut sip, named until its walk home is over (B2108): written only for a man whose character asks for
    // it (`homing` of src/scenes/sal/puppet/character.ts), and only once a sip of his has been cut, so every
    // other slice reads as it did.
    if (ch.homing) {
      const named = s as ManState & { homing?: Homing | null };
      const next = homingAfterStart(named.homing ?? null, { tick: T, cut, cutOf: s.cutOf }, k, ch.homing.actions, ch.homing.steps);
      if (next !== null || named.homing !== undefined) {
        const first = named.homing === undefined;
        named.homing = next;
        // The key has one place in his slice, before his places, whether they are written or not (a night
        // nobody draws does not write them, and its text must be the text of the night that does,
        // tests/scene.sal.slice-keys): on its first writing his places are set anew after it, as they are.
        if (first) {
          for (const key of ["head", "mouth", "handL", "handR"] as const) {
            const at = s[key];
            if (at === undefined) continue;
            delete s[key];
            s[key] = at;
          }
        }
      }
    }
    // What he was doing before, at every start, an idle's too, cut or not (asked by the scene's third owner,
    // Dec 2, 2026, 2:19 PM MT): a drawer whose row is longer than the action eases out of it from this.
    // An action that began on this very tick was never drawn (an idle that a pick of his follows on the same
    // puppet step): `before` then stays the one before it.
    if (s.before === null || s.actionSince !== T) {
      // B5516 (3), on scratch: SAL'S SCENE'S SECOND BUILDER'S LINE. The ticks this action was given, beside its
      // start: an ended squeezed action (a top up of 24 ticks in a run of two) is read back at the pace it was
      // drawn at, and not at the game's whole window (tests/scene.sal.ended-pace).
      s.before = { action: s.action, variant: s.variant, since: s.actionSince, line: s.lineAtStart, lineSince: s.lineSinceAtStart, ...spanGiven(s.actionSince, s.actionUntil) };
      // The starts before this one, newest first (asked by the scene's third owner, Dec 2, 2026, 2:45 PM MT):
      // each start for as long as the start over it began before its own mix was whole (`beforesAfterStart`
      // above). A drawer that eases out of a row finds the rows it was still easing out of in it.
      s.befores = beforesAfterStart([s.before, ...s.befores], T, k, ch.beforesKeepSteps);
      // The same list kept BEFORES_LONG_STEPS back (the lead's B2549 (3), Dec 7, 2026): `befores` is its head.
      const long = [];
      for (const b of [s.before, ...s.beforesLong]) {
        long.push(b);
        // Never shorter than `befores` (the lead's B2650 (2), B2651 (1)): it goes on for as long as `befores` goes.
        if (long.length >= s.befores.length && T - b.since >= BEFORES_LONG_STEPS * k) break;
      }
      s.beforesLong = long;
    }
    // The line as it stands on this action's first tick (the line's copy is made before any start on a step).
    // A laugh begun with a row he asked for on this step (the game's own laugh): that row, which the talk lays
    // from the tick before this one and his line's copy takes at his next step; without it the record held the
    // row BEFORE it (MEASURED Dec 8, 2026, seed 1987, Vince's laugh of tick 19,696 with D2.r04: A9.32).
    s.lineAtStart = askedNow ?? s.lineId ?? s.lastLineId ?? null;
    s.lineSinceAtStart = askedNow !== null ? T - 1 : s.lineSince;
    let v = 0;
    // An action whose variant is its arguments' (actions.ts, `variantOf`: the pot, by whom it goes to) draws
    // nothing: no stream is read and `lastVariant` does not turn it. The number it was last drawn as goes to
    // the pick (his turn to the player takes the file's three in turn by it); the others do not read it.
    if (def.variantOf) v = Math.max(0, Math.min((def.byArgs ?? def.variants) - 1, Math.trunc(def.variantOf(args, s.lastVariant[name])) || 0));
    else if (def.variants > 1) {
      // A run of the laugh begun by the row's beats (below) draws from a stream nothing else reads (B1920 (2)), as
      // his rest's own draw does (B237 (3)): the game never asked for that run, and no other draw of the night
      // moves by it. MEASURED on 2fbdb30f, seed 3: with those runs drawing from `.variant`, Sal's seven sips
      // after tick 45,000 took variants 3, 3, 2, 3, 2, 2, 3 where the night without them takes 1, 1, 2, 1, 3, 1, 2.
      v = ctx.random.stream(byBeats ? `${ch.unit}.laughbeats` : retreat ? `${ch.unit}.dodge` : `${ch.unit}.variant`).int(def.variants);
      if (!retreat && v === s.lastVariant[name]) v = (v + 1) % def.variants;
    }
    // B752: a push the run squeezed (`ticks` given) is drawn as a variant whose release can be drawn in those
    // ticks. Only where the engine's ticks are the length of what is drawn: a man with `clipSteps` draws his
    // performance at its own length and is left his pick.
    if (ticks !== undefined && !options.clipSteps) v = pushVariantFor(name, v, Math.max(k, Math.floor(ticks / k) * k));
    // A PUSH ON HIS OWN ROLL'S BREAK IS DRAWN AS THE VARIANT HIS EXCHANGE IS BUILT ON (`OWN_BREAK_VARIANT`; the
    // lead's word of 4:09 PM MT, Dec 16, 2026: "the reproducible LATEBUY seed 2 pending roll without hand steps").
    // The stream above is read as ever, so no other draw of the night moves; no tick of the game is touched.
    const ownWay = OWN_BREAK_VARIANT[ch.name]?.[name];
    if (ownWay !== undefined && ownWay < def.variants && ownBreakWaitsFor(world.things, ch.name)) v = name === "raise" && ownBreakOfSix(world.things, ch.name) ? OWN_BREAK_SIX_VARIANT : ownWay;
    if (name !== "idle" && !retreat) s.lastVariant[name] = v;
    // The action is a stand-in for a part (CONTRACT.md, F): his own folder flags it, the id written out.
    ch.flags.action(name, v);
    // His idle's own draw (B237 (3)): a number from a stream nothing else reads, so no other draw of the night
    // moves. A drawer that has idle performances of its own (the built man's rows whose `shows` is empty) plays
    // row `idlePick % rows` from `actionSince`. The number is moved on until its step from the one before is
    // divided by none of 2, 3, 5, 7, 11 and 13: then `% rows` never gives the same row twice running, for any
    // count of rows from 2 to 16. The stand-in does not read it: his idle is his rest.
    if (name === "idle" && !afterRetreat) s.idlePick = idlePickAfter(s.idlePick, ctx.random.stream(`${ch.unit}.idle`).int(IDLE_PICKS));
    s.action = name;
    s.variant = v;
    s.args = args;
    s.actionSince = T;
    // An action ends on a puppet step.
    // The caller says whose action it is and which variant was picked (the lead, B191): an action he picks on
    // his own then takes the seconds of the performance drawn for it (the scene's seconds.json), where he has one.
    const engineTicks = puppetTicks(ticks ?? ticksOf(def.seconds(args, { unit: ch.unit, variant: v }), ctx), k);
    const variantSeconds = def.seconds(args, { unit: ch.unit, variant: v });
    const baseSeconds = def.seconds(args);
    const squeezed = ticks !== undefined && ticks < ticksOf(baseSeconds, ctx);
    const holdTicks = !squeezed && variantSeconds > baseSeconds ? Math.max(engineTicks, Math.floor(ticksOf(variantSeconds, ctx) / k) * k) : engineTicks;
    s.actionUntil = T + holdTicks;
    let busyTicks = engineTicks;
    if (ctx.config.game.orderedRowsWhole === true) {
      // THE ROWS WHOLE (the lead's ruling of Dec 2, 2026, 3:38 PM MT, his item 116; the manager's M78): an
      // action the game orders of a man who has a built row lasts the row's own length where that is longer
      // (the scene's seconds.json, through `rowSeconds`: by place and count where the table has it, else the
      // variant's); where the built row is shorter, the engine's
      // seconds stand. No row is shortened or sped up. `engineUntil` is written only with the key true.
      s.engineUntil = T + engineTicks;
      const draw = name === "deal the draw" || name === "dealer draws" ? (() => { const pc = placeAndCount(args, me); return drawRoundOf(world.game.view, pc.place, pc.count); })() : undefined;
      const built = def.kind === "game" && gatesByRows ? rowSeconds(ch.unit, name, v, args, me, draw) : null;
      if (built !== null) {
        const builtTicks = Math.max(engineTicks, Math.max(k, Math.floor(ticksOf(built, ctx) / k) * k));
        busyTicks = builtTicks;
        s.actionUntil = T + Math.max(holdTicks, builtTicks);
      }
    }
    if (cardOrderedAt !== undefined) {
      s.cardOrderedAt = cardOrderedAt;
      s.busyUntil = Math.max(s.busyUntil ?? 0, cardOrderedAt + busyTicks);
    } else {
      if (s.cardOrderedAt !== undefined) delete s.cardOrderedAt;
      s.busyUntil = def.kind === "game" ? T + busyTicks : null;
    }
    if (options.clipSteps && name !== "idle") {
      // B520 (2): the action lasts as long as the performance drawn for it. `busyUntil` (above) is not moved.
      const steps = options.clipSteps(s, k);
      if (steps !== null && Number.isFinite(steps) && steps >= 1) s.actionUntil = T + Math.floor(steps) * k;
    }
    if (name === "top up" && !options.clipSteps && gatesByRows) {
      // THE TOP UP WHOLE (B8233), for a man drawn at the engine's ticks: the run's squeeze gave his top up 24 ticks
      // of its built row's 160. It is drawn its row's own length; what the game waits for (`busyUntil`) is not moved.
      const row = rowSeconds(ch.unit, name, v, args, me, undefined);
      if (row !== null) s.actionUntil = Math.max(s.actionUntil, T + Math.max(k, Math.floor(ticksOf(row, ctx) / k) * k));
    }
    runPay = null;
    if (squeezed && ridesForTest.enabled && gatesByRows && !options.clipSteps && PUSH_LEAST_TICKS[name] !== undefined) {
      const whole = T + puppetTicks(ticksOf(variantSeconds, ctx), k);
      if (whole > s.actionUntil) runPay = { action: name, since: T, short: s.actionUntil, whole };
    }
    if (def.look) {
      const target = def.look === "arg0" ? String(args.find((a) => typeof a === "string") ?? "pot") : def.look;
      look(s, target === me ? "cards" : target, T, s.actionUntil - T, world, ctx, k);
    }
    return s.actionUntil;
  };

  /**
   * The most ticks a retreat begun on puppet step `T` can last (src/scenes/men/dodge.ts): the longest of its
   * variants, each as `start` would give it. His slice is not written and no stream is read.
   */
  const retreatTicksAtMost = (s: ManState, T: number, ctx: Ctx, k: number): number => {
    const def = safeActionOf(RETREAT_ACTION);
    let most = 0;
    for (let v = 0; v < def.variants; v++) {
      let ticks = Math.max(k, Math.floor(ticksOf(def.seconds([DODGE_ARG], { unit: ch.unit, variant: v }), ctx) / k) * k);
      const steps = options.clipSteps
        ? options.clipSteps({ ...s, action: RETREAT_ACTION, variant: v, args: [DODGE_ARG], actionSince: T, lineAtStart: s.lineId ?? s.lastLineId ?? null, lineSinceAtStart: s.lineSince }, k)
        : null;
      if (steps !== null && Number.isFinite(steps) && steps >= 1) ticks = Math.floor(steps) * k;
      most = Math.max(most, ticks);
    }
    return most;
  };

  /**
   * A ROLL THAT LIES AT THE PLAYER'S PLACE, BROKEN FOR MONEY OWED (the lead's B8773, B8783 and B8790, Dec 16, 2026).
   * His "break a roll" has just begun on this step. Where money is owed to his hand (a price or a fine: his take
   * follows, and the game waits for that already) and the roll lies out of his seated reach and within his
   * standing one, the action is the one he stands for: its arguments name his hold's places, it lasts
   * `FINE.rollTicks` and the game waits for it as for his take. Any other break is as before: its 52 ticks, seated.
   * No amount, count, owner or order of the game is touched.
   */
  const standForRoll = (s: ManState, me: string, T: number, world: World, ctx: Ctx, k: number): void => {
    if (me !== "Sal" || s.action !== ROLL_BREAK_ACTION || s.actionSince !== T) return;
    // A price handed back (below, REFUND) breaks no roll: he sits, and no roll at the player's place is its.
    if (s.args[0] === REFUND) return;
    // IN PLAY TOO (the lead's B8953, Dec 16, 2026: "authorized to stand specifically for an unheld home roll out of
    // seated reach in play as well, not just when owed; actual grab at the roll, not an automatic flight. Keep
    // game busyUntil +52 in play"): the game waits the whole break only where money is owed to his hand, as before;
    // in play it waits its 52 ticks and an order of its waits in his queue to the break's end (`inTake`).
    const owed = (world.things.owed ?? []).some((r) => r.hand === me && r.stacks > 0) || (world.game.happenings as readonly { kind: string }[]).some((e) => e.kind === "money_spent");
    // A FRESH REACH (above, `rollBreakAgainWaits`) is no order of the game's: the game waits for none of it
    // (the lead's B8982: "never delay the game itself"); an order of its waits in his queue behind it (`inBreak`).
    if (rollBreakAgainWaits(world.things)) s.busyUntil = null;
    const fresh = s.busyUntil === null;
    const fr = frameOf(me, ctx.config);
    const seat = { at: fr.seat as Vec3, forward: fr.f as Vec3 };
    const args = rollBreakHomeArgs(world.things, seat);
    if (!args) return;
    s.args = args;
    s.actionUntil = T + Math.max(k, Math.floor(FINE.rollTicks / k) * k);
    if (owed && !fresh) s.busyUntil = s.actionUntil;
    if (!hasGiver(me)) bodilessTake = registerHandSteps(me, makeSalRollHomeGiver(ctx.config, seat));
    look(s, "You", T, s.actionUntil - T, world, ctx, k);
  };

  /** The places other folders read as plain data: where his head, mouth and hands are from this puppet step to the next. */
  const places = (s: ManState, T: number, world: World, ctx: Ctx): void => {
    const pose = poseOf(s, T, world.seed, ch, ctx.config);
    s.head = tidy3(pose.head);
    s.mouth = tidy3(pose.mouth);
    s.handL = tidy3(pose.handL);
    s.handR = tidy3(pose.handR);
  };

  const MAX_REACTIVE_LAUGHS_PER_NIGHT = 4;
  type LaughMemory = { lastLaughRow: string | null; pendingLaugh: boolean; laughsThisNight: number; lastLaughRowAt: Map<string, number>; seenScriptedStarts: Set<number> };
  const laughMem = new WeakMap<World, LaughMemory>();
  const laughOf = (world: World): LaughMemory => {
    let m = laughMem.get(world);
    if (!m) {
      m = { lastLaughRow: null, pendingLaugh: false, laughsThisNight: 0, lastLaughRowAt: new Map(), seenScriptedStarts: new Set() };
      laughMem.set(world, m);
    }
    return m;
  };
  // AN ANSWER THAT WAITS FOR HIS HANDS (the lead's B12197, Dec 18, 2026: "the busy-to-free handoff"). MEASURED
  // before, night.later seed 1987, the player's own stack thrown at Sal while he dealt the first hand (the shop
  // raised hands.cash.sal on tick 834, his "deal" ran to 844 and "look at his cards" to 936): the reaction came
  // on one step, he was in an action of the game, and it was dropped; his line C10.01 was said and his body did
  // nothing for it. The same for Donnie in "look at his cards". Now one answer to a thing done to him (the same
  // reading as `waitsAsAnswer`) that comes while an action of the game is his, or with an order of the game on
  // the same step, is kept here and is begun as the reaction it is on the first step he is free with nothing
  // else to begin and no order of the game waiting for his cards (MEASURED with that left out: Sal began it on
  // 844, the step his deal ended, and "look at his cards" cut it on 856, 12 ticks in). It is begun once; the game's orders cut it as they cut any reaction, and nothing of the
  // game waits for it. It says nothing and cues nothing: the line and the gesture's cue are the shop's and the
  // talk's, set on the event's own tick, and are not read or written here. One waits, the newest. It is
  // forgotten when a new hand starts, when the night is over, and when the world is begun anew.
  type AnswerWaits = { action: string; args: (string | number)[]; look?: string };
  const answerMem = new WeakMap<World, AnswerWaits>();
  // G5.04 alone: remember a spoken onset refused by this very serve. No
  // reaction enters the queue. The only chance to use it is the transition
  // home below, not the end of the shop's slide or the nominal clip length.
  const wipe = new WeakMap<World, { serve: number; hand: number; line: SpokenLine; tick: number }>();
  // HIS SERVE AND THE ANSWER THAT WAITED BEHIND HIS TAKE (the lead's B12246, Dec 18, 2026: "Shop serves in a safe
  // gap, not by cutting an answer just begun"). MEASURED before, night.later seed 1987, a real ball thrown at Sal
  // 106 ticks into his take of a price (1036 to 1336): his answer began on 1336, the step the take was over
  // (B8342), and his serve of the thing bought began on 1340 and cut it, 4 ticks in. Now the tick that answer
  // began is kept here, and his serve does not begin while that one answer is still his (below). Only that one:
  // an answer begun any other way is cut by a serve as before, so one serve waits for one answer's length at
  // the most. An order of the game cuts it as it cuts any reaction; nothing of the game waits for it.
  const answerBehindTake = new WeakMap<World, number>();
  const bareFeltSeen = new WeakMap<World, number>();
  const warning = ownWarning(me);
  const init = (world: World, ctx: Ctx): void => {
    forgetRest(world.men?.[me]);
    wipe.delete(world);
    riding = null;
    answerMem.delete(world);
    answerBehindTake.delete(world);
    bareFeltSeen.delete(world);
    warning.reset(world);
    laughMem.set(world, { lastLaughRow: null, pendingLaugh: false, laughsThisNight: 0, lastLaughRowAt: new Map(), seenScriptedStarts: new Set() });
    const s = world.men[me];
    const k = ctx.clock.tickHz / ctx.clock.puppetStepHz;
    delete s.watched;
    delete s.witness;
    delete s.lastLullHand;
    delete s.gesture;
    delete s.replies;
    delete s.catchMotion;
    delete s.handback;
    delete s.coinFrom;
    delete s.dip;
    delete s.startledBefore;
    // HIS REACH OF A BROKEN ROLL, READ BY THE TABLE BEFORE IT STAMPS ONE ANEW (the lead's B9355, Dec 16, 2026: "ensure
    // the two sides agree on the reachable target"; table/handsteps.ts `registerRollReach`): his own reading by
    // place (../built/rollbreak.ts `rollBreakReachAt`), from his seat's frame. One a seat: a night begun again
    // takes the first's place.
    if (me === "Sal") {
      const fr = frameOf(me, ctx.config);
      registerRollReach(me, (things, lay) => rollBreakReachAt(things, lay, { at: fr.seat as Vec3, forward: fr.f as Vec3 }));
      // HIS REACH OF MONEY OWED, ASKED BY THE TABLE BEFORE IT NAMES A STACK FOR HIS HAND (the lead's B10736, B10743,
      // Dec 17, 2026; table/owed.ts `supplyOwedReach`): the take's own test, the one "THE TAKE OF MONEY OWED" below
      // and ./owedfirst.ts ask before he begins, from his seat's frame, handed in for this night's things only.
      supplyOwedReach(world.things, me, (top) => canTakeMoney([top[0], top[1], top[2]], fr.seat as Vec3, fr.f as Vec3));
    }
    s.lookPoint = lookPointOf("You", ch, s, world, ctx);
    s.lookFromPoint = aheadOf(ch, ctx.config);
    s.lookFromEyes = aheadOf(ch, ctx.config);
    s.lookFromStand = aheadOf(ch, ctx.config);
    s.lookFromShoulders = aheadOf(ch, ctx.config);
    s.lookAt = "You";
    s.lookUntil = ticksOf(1.5, ctx);
    start(s, "idle", [], 0, world, ctx, k);
    const wait = ctx.random.stream(`${ch.unit}.business`);
    s.nextBusinessAt = ticksOf(wait.range(ch.businessSeconds[0] * 0.3, ch.businessSeconds[1] * 0.6), ctx);
    if (writesPlaces) places(s, 0, world, ctx);
    if (options.own) (s as ManState & { own?: unknown }).own = options.own(s, 0, k);
  };

  const step = (world: World, _inputs: Inputs, tick: number, ctx: Ctx): void => {
    if (!Number.isFinite(tick) || tick < 0 || tick > 1e12) return;
    const s = world.men[me];
    const view = world.game.view;
    const k = ctx.clock.tickHz / ctx.clock.puppetStepHz;
    const T = tick + 1;

    // Self-heal externally corrupted action or non-finite state fields so the next valid tick recovers cleanly.
    if (!hasAction(s.action)) {
      s.action = "idle";
      s.actionSince = T;
      s.actionUntil = T;
    }
    if (!Number.isFinite(s.actionSince)) s.actionSince = 0;
    if (!Number.isFinite(s.actionUntil)) s.actionUntil = s.actionSince;
    if (!Number.isFinite(s.lookSince)) s.lookSince = 0;
    if (!Number.isFinite(s.lookUntil)) s.lookUntil = T;
    if (!Number.isFinite(s.nextBusinessAt)) s.nextBusinessAt = T + ticksOf(ch.businessSeconds[0], ctx);
    const ahead = aheadOf(ch, ctx.config);
    if (!isFiniteV3(s.lookPoint)) s.lookPoint = [ahead[0], ahead[1], ahead[2]];
    if (!isFiniteV3(s.lookFromPoint)) s.lookFromPoint = [ahead[0], ahead[1], ahead[2]];
    if (s.lookFromEyes !== null && !isFiniteV3(s.lookFromEyes)) s.lookFromEyes = null;
    if (s.lookFromStand !== null && !isFiniteV3(s.lookFromStand)) s.lookFromStand = null;
    if (s.lookFromShoulders !== null && !isFiniteV3(s.lookFromShoulders)) s.lookFromShoulders = null;

    // What happened this tick waits in his inbox for the next puppet step.
    if (world.game.happenings.length > 0) {
      const inHand = view ? view.order.filter((seat) => view.seats[seat].inHand) : [];
      const seatsIn: readonly SeatName[] = inHand.length > 0 ? inHand : (ctx.config.game.order as SeatName[]);
      for (const e of world.game.happenings) {
        if (e.kind === "hand_started") laughOf(world).pendingLaugh = false;
        if (e.kind === "hand_started" || e.kind === "night_ended") answerMem.delete(world);
        if (e.kind === "night_ended") answerBehindTake.delete(world);
        if (e.kind === "thing_done") {
          if (me === "Vince" && notePeanut(s, e, world.shop.peanutHit, T, k)) continue;
          // At the last step he gives the touch back. That is already
          // the answer, not a second stroke after checking his cheek.
          const returning = me === "Donnie" && world.shop.temper?.Donnie >= ctx.config.shop.tempers.steps &&
            (e.name === "hands.slap.donnie" || e.name === "hands.pat.donnie");
          notePhysical(s, me, e, T, k, returning);
          // The scripted turn replaces the generic recoil and stare.
          // In particular H1.14 must never start a turn toward the player.
          const direction = e.man === me && directionFor(e.name);
          if (direction && s.replies?.seen[direction] === e.happenedTick && e.happenedTick != null) {
            if (directsEyes(direction)) continue;
            // His hand is guarding the thing itself. A second, generic
            // lean would move the shoulder while he reaches for it.
            if (/^hands\.grab\.(cards|money|glass)\./.test(e.name)) {
              s.inbox.push({ look: "You" });
              continue;
            }
          }
        }
        if (e.kind === "thing_done" && me === "Vince" && e.name === "hands.fist.vince") {
          s.gesture = { id: "H1.05", cue: T, until: T + 28 * k };
        }
        if (e.kind === "thing_done" && me === "Donnie") noteDip(s, e.name, T);
        if (e.kind === "thing_done" && e.man === me && (e.name === "stare.start" || e.name === "stare.end")) {
          noteStare(s, e, ticksOf(ctx.config.game.stareSeconds, ctx));
        }
        for (const r of respond(e, me, { seatsIn }, ctx.config)) s.inbox.push(r);
      }
    }
    // A reach toward Vince that he dodged on the shop's step before this one (the lead's B9181): his open palm, once.
    if (me === "Vince" && !noteDodge(s, world, tick, T, k) && retreatAsked(s, world, tick)) s.inbox.push({ action: RETREAT_ACTION, args: [DODGE_ARG] });
    // A thing hit him this tick (the things step before the men; kit/13: "The man flinches at once").
    // The face player blinks on this tick. His pose does not read it, so it is written on the tick itself.
    // The hits before it that are still in his gasp are kept too (the lead's B8602 and B8611): one thing that
    // hits him again, or hits him and then the table, keeps only its last hit on itself, and the gasp he is in
    // must not begin again (src/faces/acts.ts). Each tick once, pruned here on a hit, the latest few. Two hits
    // on one tick are one. No sound, no line and no pose reads the list.
    for (const h of world.things.happened) {
      if (h.what !== "hit" || h.on !== me || s.startledAt === tick) continue;
      const from = tick - Math.max(1, Math.round(HIT_WINDOW_SECONDS * ctx.clock.tickHz));
      const kept = (s.startledBefore ?? []).filter((t) => Number.isFinite(t) && t > from && t < tick);
      const last = s.startledAt;
      if (typeof last === "number" && Number.isFinite(last) && last > from && last < tick && !kept.includes(last)) kept.push(last);
      if (kept.length > HITS_KEPT_MOST) kept.splice(0, kept.length - HITS_KEPT_MOST);
      if (kept.length > 0) s.startledBefore = kept;
      else delete s.startledBefore;
      s.startledAt = tick;
    }
    // His temper from the shop (the shop steps after the men; CONTRACT.md:18 — each man's scene owns world.men.<man>).
    if (world.shop.temper) s.temper = world.shop.temper[me];
    // Who began to speak when (src/scenes/men/saidto.ts): read on every tick, kept outside the world.
    noteTalk(world);
    // The line he is saying, from the talk as it stood a tick ago (the talk steps after the men).
    const mine = hisRow(world, me, T, ctx, world.talk.speaking.find((l) => l.speaker === me && (l.cutTick === null || l.cutTick > T) && l.endTick > T));
    const heldWipe = me === "Sal" ? wipe.get(world) : undefined;
    if (heldWipe) {
      if (heldWipe.tick + 1 !== T || s.action !== "serve" || s.actionSince !== heldWipe.serve ||
          world.game.over || view?.nightOver || view?.handNumber !== heldWipe.hand ||
          mine !== heldWipe.line || mine.cutTick !== null) wipe.delete(world);
      else heldWipe.tick = T;
    }
    // HIS FACE TAKES A ROW UP ON THE TICK HIS STEP FIRST READS IT (the lead's B2279 (2), Dec 7, 2026), not on his
    // next puppet step: MEASURED on 5609903a, three nights of the page (seeds 2, 1987, 3, the list read), 1,606
    // plays: his state named a play 2, 3, 4 or 5 ticks after its start tick (378, 397, 398 and 433 plays), so
    // his face rested through the first 1 to 4 ticks the play stood in the world's talk. Only the take-up leaves
    // the gate, and only for his face (`faceLineId`, read by src/scenes/men/facerow.ts): `lineId`, the row's
    // end, his action, his look and everything else of his body keep the puppet step below (tests/men.linewait;
    // MEASURED with `lineId` itself taken up here: tests/scene.sal.joined read a change of pose between two
    // puppet steps at tick 13,747, and three rows of tests/men.rowlook read 2 ticks of the look before the row).
    if (mine) {
      s.faceLineId = mine.lineId;
      s.faceLineSince = mine.startTick;
      s.faceLineUntil = mine.endTick;
    }
    stepCatch(world, me, T, k);
    if (T % k !== 0) return;

    // ---- a puppet step ----
    // He rides his rest (`ridesForTest` above): a turn that has run out leaves the rest as it was; one that
    // goes on is put aside for this step, and the step reads the rest.
    riding = null;
    if (runPay !== null && (runPay.action !== s.action || runPay.since !== s.actionSince)) runPay = null;
    if (runPay !== null && s.actionUntil === runPay.whole) s.actionUntil = runPay.short;
    {
      const kept = keptRest(s);
      if (runEase !== null && (!kept || kept.action !== "idle" || kept.since !== runEase.since || kept.action !== s.action || kept.since !== s.actionSince)) runEase = null;
      if (kept && (kept.action !== s.action || kept.since !== s.actionSince)) forgetRest(s);
      else if (kept && T >= s.actionUntil && !(runEase !== null && T < runEase.until)) {
        // THE PAYMENT OF A RUN WHOLE, ITS END (B11082, "no teleport or extra idle/release"). His rest began on the
        // step the run gave the payment and is at home by now; drawn from it on this step his arm would go from the
        // money to his rest in one step. For the drawers alone his slice names that rest as one come out of the
        // payment on this step (its start, its way home, what was before it), for the ticks the rest's own way home
        // took; nothing is started and nothing is drawn of the night's numbers, every rule of his step reads the
        // rest as it stands, and after it the slice is the rest's again. It is named until the drawers have nothing
        // left to go over from (BEFORES_LONG_STEPS), or to the start or the turn that comes first.
        let ease: RideSet | null = null;
        if (runTail !== null && runTail.action === s.action && runTail.since === s.actionSince && kept.rest.action === "idle") {
          const rest = kept.rest as RideSet & { actionSince: number; actionUntil: number };
          const was = { action: s.action, variant: s.variant, since: s.actionSince, line: s.lineAtStart, lineSince: s.lineSinceAtStart, ...spanGiven(s.actionSince, s.actionUntil) };
          const befores = beforesAfterStart([was, ...s.befores], T, k, ch.beforesKeepSteps);
          const long: typeof s.beforesLong = [];
          for (const b of [was, ...s.beforesLong]) {
            long.push(b);
            if (long.length >= befores.length && T - b.since >= BEFORES_LONG_STEPS * k) break;
          }
          ease = {
            ...rest,
            actionSince: T,
            actionUntil: T + Math.max(k, rest.actionUntil - rest.actionSince),
            from: fromOf(toldAt(s, T, ch, ctx.config)),
            carried: [],
            cutOf: null,
            cut: false,
            before: was,
            befores,
            beforesLong: long,
          };
        }
        runTail = null;
        runEase = null;
        const rest = kept.rest;
        putSet(s, rest);
        forgetRest(s);
        if (ease !== null) {
          keepRest(s, rest, "idle", T);
          riding = ease;
          runEase = { since: T, until: T + BEFORES_LONG_STEPS * k };
        }
      } else if (kept) {
        riding = takeSet(s);
        putSet(s, kept.rest);
      }
    }
    const wasSaying = s.lineId;
    if (mine) {
      s.lineId = mine.lineId;
      s.lineSince = mine.startTick;
      s.lineUntil = mine.endTick;
      // Kept after the line ends or is cut: the face player eases out of it and breathes deeper after a laugh.
      s.lastLineId = mine.lineId;
    } else {
      s.lineId = null;
      s.faceLineId = null;
    }

    // The happenings, in the order they came. The last action of the game among them is the one he does.
    const inbox: Response[] = s.inbox;
    s.inbox = [];
    const clearing = me === "Sal" && clearingAt(world.shop?.takeOff, T);
    // B9869: a player's draw can arrive while a purchase is already in
    // Sal's hand. Finish the carry and the push, not the whole recovery.
    // During the first step the path may not exist yet. A floor delivery
    // has no felt contact; let the shop finish that shove under the table.
    const shopServe = me === "Sal" ? world.shop?.serve : null;
    const sliding = shopServe?.phase === "sliding";
    const served = sliding ? servedThingOf(world.things.list, shopServe) : null;
    const way = served ? serveWayOf(world.things.list, served) : null;
    const pushing = sliding && (!way || way.byFloor || T <= way.downTick + SERVE_PUSH_TICKS);
    const dealWaits = clearing || pushing;
    const carrying = pushing && s.action === "serve";
    const player = view?.seats?.You;
    const playerOut = me === "Sal" && view && (view.nightOver || player?.folded || !player?.inHand);
    if (playerOut && s.queue.length) {
      s.queue = s.queue.filter(q => !(q.action === "deal the draw" && q.args[0] === "You" && dealsCards(q)));
    }
    const musts: Response[] = [];
    let may: Response | null = null;
    let lookTo: string | null | undefined;
    let asked: Response | null = null;
    let cards: string | null = null;
    // Vince's retreat from a reach he dodged (src/scenes/men/dodge.ts) is no reaction among the others: it takes
    // no other's turn on this step and begins last, below, if nothing else of his has.
    let retreatNow = false;
    for (const r of inbox) {
      // The player's own exchange is accepted immediately, even during
      // a committed removal or delivery. Keep its order for the first free puppet
      // step, not the end of an idle clip. The table keeps the new cards
      // in the deck until this same action starts (swapWaiting).
      if (me === "Sal" && dealsCards(r)) {
        if (playerOut && r.action === "deal the draw" && r.args?.[0] === "You") continue;
        // During a carry, deals go into the same ordered queue as folds
        // and shows below. A later response must not pass an earlier deal.
        if (dealWaits && !carrying) {
          s.inbox.push(r);
          continue;
        }
      }
      if (isRetreat(r.action, r.args)) {
        retreatNow = true;
        continue;
      }
      // His own asking for a price to hand back (below, REFUND) takes no other's turn: it is read anew below.
      if (r.action === ROLL_BREAK_ACTION && r.args?.[0] === REFUND) continue;
      // A dart already caught by the free arm is not an answer to queue
      // for when he sits down. Keep the look, never replay the catch.
      // Nor is a dart his free arm could not catch (his cards in it): it
      // bounced off him (src/shop/system.ts, B12242). No catch to play.
      if (me === "Sal" && s.action === TAKE_ACTION && r.action === "answer" && r.args?.[0] === "use.darts.hit.sal" &&
          ((s.catchMotion?.kind === "dart" && s.catchMotion.side === "L") || !spareHandFree(s, "L"))) {
        if (r.look !== undefined) lookTo = r.look;
        continue;
      }
      // An action that waits for his cards (ruling B159) is kept, with what it does to his cards, until they have landed.
      if (r.action && r.when === "cards") {
        s.awaits = [...s.awaits, { action: r.action, args: r.args ?? [], ...(r.cards ? { cards: r.cards } : {}), since: T }];
        continue;
      }
      // His cards are gone (a new hand, the hand's end, his fold): nothing waits for them any more.
      if (r.cards === "none" && s.awaits.length > 0) s.awaits = [];
      if (r.tellOn && !s.tells.includes(r.tellOn)) {
        s.tells = [...s.tells, r.tellOn];
        // The tick the word was put on (CONTRACT.md section M). A word already showing keeps its tick.
        s.tellSince = { ...s.tellSince, [r.tellOn]: T };
        if (r.tellOn in s.tellUntil) s.tellUntil = Object.fromEntries(Object.entries(s.tellUntil).filter(([word]) => word !== r.tellOn));
        ch.flags.tell();
      }
      if (r.tellOff) {
        const off = r.tellOff;
        s.tells = s.tells.filter((t) => t !== off);
        if (off in s.tellSince) {
          s.tellUntil = { ...s.tellUntil, [off]: { since: s.tellSince[off], until: T } };
          s.tellSince = Object.fromEntries(Object.entries(s.tellSince).filter(([word]) => word !== off));
        }
      }
      if (r.cards) cards = r.cards;
      if (r.action && safeActionOf(r.action).inRest) {
        // A reaction that rides his rest: its look is a look, as it was before his body turned; the turn
        // itself is begun at the end of this step, where nothing else of his has begun (below).
        asked = r;
        if (r.look !== undefined) lookTo = r.look;
      } else if (r.action) {
        if (r.must) musts.push(r);
        // One reaction a step, the first; but money handed to him is taken before a thing done to him on the same
        // step is answered (MEASURED by the sound's builder on stage 5e8e190f, the gag temper.sal.3: money_spent
        // {to: Sal, what: fine} read on tick 544 with the third thing done, he began "answer" and "take the
        // money" never came, so the fine lay untaken and the stack's sound was not written).
        else if (!may || (may.action === "answer" && r.action === "take the money")) may = r;
      } else if (r.look !== undefined) lookTo = r.look;
    }
    // A BREAK ASKED WHILE HE SERVES IS NOT LOST (the lead's B9368, Dec 16, 2026: "preventing composite debit/serve
    // overlapped break ... no autonomous moving money, no queue loss"). MEASURED by the joiner on 9a396f0539, mouse
    // night 1987, four buys: the fourth buy's debit broke the roll on tick 6149 while he was still in "serve" (since
    // 5924, his hand on its way home after the thing lay); a reaction does not begin in a serve (below), so his
    // "break a roll" was dropped, the table saw it in nothing he had still to do and wrote the roll and its five
    // stacks ALONE at +4. Now, while the roll's stamp still waits for his action, the reaction is asked again on
    // his next step: it stands in his inbox on every tick (the table waits for it: handsteps.ts,
    // `rollActionToCome`) and he begins it on the first step the serve is over. The serve is not cut.
    if (me === "Sal" && s.action === "serve" && musts.length === 0 && inbox.some((r) => r.action === ROLL_BREAK_ACTION && !r.must) && rollBreakStampWaits(world.things)) {
      s.inbox.push({ action: ROLL_BREAK_ACTION, look: "You" });
    }
    // His cards have landed and no action of the game of his is going (the dealer's deal): what waited for
    // them is his to do now, as an action of the game.
    const midGame = musts.length > 0 || s.queue.length > 0 || (T < orderedUntil(s) && safeActionOf(s.action).kind === "game");
    if (s.awaits.length > 0 && !midGame && (hasHisCards(world, me) || T - s.awaits[0].since >= ticksOf(CARDS_WAIT_AT_MOST_SECONDS, ctx))) {
      for (const a of s.awaits) {
        musts.push({ action: a.action, args: a.args, must: true });
        if (a.cards) cards = a.cards;
      }
      s.awaits = [];
    }
    // The act that goes with the line he begins to say, when the game asks nothing of him on this step.
    // A line on its own still has an act. The same words after an answered
    // shop event keep their face and look but do not call that move back.
    const act = s.lineId !== null && s.lineId !== wasSaying &&
      !alreadyAnswered(s, s.lineId, mine?.setOffTick) ? ch.flags.acts[s.lineId] : undefined;
    if (act && !may) {
      may = { action: act.action };
      if (me === "Sal" && s.action === "serve" && view?.stage === "keys_offer" && !midGame &&
          mine?.lineId === "G5.04" && mine.what === "line" && mine.momentId === "G5.m02" &&
          mine.cutTick === null && mine.startTick >= s.actionSince && T === Math.ceil((mine.startTick + 2) / k) * k)
        wipe.set(world, { serve: s.actionSince, hand: view.handNumber, line: mine, tick: T });
    }
    // A ROLL STAMPED ANEW FOR A FRESH REACH (the lead's B8982, B9009 and B9018, Dec 16, 2026: "After a miss require
    // release, settle, re-stamp for a fresh reach, no lone flight"; "a fresh real Sal action at table builder's new
    // released-roll stamp"). The player carried the broken roll away from his touch, let it go, and it lies: the
    // table stamps it for his hand again (table/rollways.ts, `handOffAgain`) and holds the change back. No
    // happening of the game says so, so he reads the stamp: on each step it waits with no action written on it
    // he would break it, as he does on the game's `roll_broken`, and begins on the first step he is free.
    // ONLY WHERE HIS HAND REACHES IT AS IT LIES (the lead's B9348): a roll out of his seated and his standing reach
    // is asked nothing; it lies, the change stays in his hand, and this read is made again on his next step.
    if (me === "Sal" && !may && musts.length === 0 && rollBreakAgainWaits(world.things)) {
      const fr = frameOf(me, ctx.config);
      if (rollBreakAgainWaits(world.things, { at: fr.seat as Vec3, forward: fr.f as Vec3 })) may = { action: ROLL_BREAK_ACTION };
    }
    // A PRICE GIVEN BACK IS HANDED BACK (the lead's B9436 and B9442, Dec 16, 2026: "a visibly assisted refund ...
    // cash out of a real hold, remaining in the dealer's named gesture, no duplicate, no new payment or poker
    // timing"). MEASURED before on 4b9e17d140 with fc0e235d9c, seed 1987, a boombox paid and the leave 61 ticks
    // after his take: the five stacks stood in his hand from tick 4202, he began nothing for them (in the take he
    // stands for, to 4320), the table wrote them ALONE on 4206 and they went 60 ticks to the pile with no hand.
    // No happening of the game says the way back, so he reads the stamp, as for a fresh reach: on each step it
    // waits with no action written he would begin his "break a roll" for it (built/rollbreak.ts, REFUND), where
    // no order of the game and no roll's break of his is on or waits. On a step he does not begin it (a take he
    // stands for, a serve, a roll's break) it stands in his inbox, named by its argument (below): the table reads
    // there that his action is still to come, and it is read anew on his next step; it takes no other reaction's
    // turn (above). Nothing left to hand back: nothing is asked. No count, owner or tick of the game is touched.
    const backWaits = me === "Sal" && rollBreakRefundWaits(world.things);
    if (backWaits && !may && musts.length === 0 && !rollBreakStampWaits(world.things) && !rollBreakAgainWaits(world.things) && !(s.action === ROLL_BREAK_ACTION && T < s.actionUntil)) {
      may = { action: ROLL_BREAK_ACTION, args: [REFUND], look: "You" };
    }
    const free = s.queue.length === 0 && (s.action === "idle" || T >= orderedUntil(s) || safeActionOf(s.action).kind !== "game");
    const lm = laughOf(world);
    // A laugh of his said in a moment counts among his laughs of the night and is the row he said last, under the
    // pool's own id of its sound (B4826 (3); `laughPoolRowOf`), so the pick below never says that sound next. What
    // the player had loaded at the row's start (`notLoaded`) is not read (the lead's B4842 (3)): the count is the
    // same on every machine.
    const saidRow = mine && mine.momentId !== null && !lm.seenScriptedStarts.has(mine.startTick) ? laughPoolRowOf(world, me, mine.lineId) : null;
    if (mine && saidRow) {
      lm.seenScriptedStarts.add(mine.startTick);
      lm.laughsThisNight++;
      lm.lastLaughRow = saidRow;
      lm.lastLaughRowAt.set(saidRow, mine.startTick);
    }
    if (musts.length > 0 && may?.action === "laugh") lm.pendingLaugh = true;
    if (musts.length === 0 && free && !may && lm.pendingLaugh) {
      lm.pendingLaugh = false;
      if (lm.laughsThisNight < MAX_REACTIVE_LAUGHS_PER_NIGHT) may = { action: "laugh" };
    }
    // The answer that waits (above, AN ANSWER THAT WAITS FOR HIS HANDS). Where a reaction is not begun for other
    // reasons (Sal's serve, the take he stands for, the same answer going) nothing is kept: those are as before.
    const standsBusy = me === "Sal" && (s.action === "serve" || (standsOver(s) && T < s.actionUntil));
    if (view?.nightOver) answerMem.delete(world);
    // HIS NUDGE AND HIS ANSWER (the lead's B12221, Dec 18, 2026: "A nudge gesture is a reaction, not a move in the
    // game. It must not interrupt a physical answer"). MEASURED before, the gag nights of tests/men.salacts: the
    // game's nudge_due came on 986 with his answer to the lighter going (944 to 1064) and "nudge" began on 988,
    // 44 ticks into it; and his answer to the tonic, read on 1003, began on 1004, 16 ticks into his nudge (988
    // to 1036). Now a nudge that comes due while an answer to a thing done to him is his is not begun, then or
    // later (it is not kept: the next is the game's next nudge_due); and an answer that comes while the nudge is
    // his waits for the nudge's end as it waits for an action of the game (above). Nothing of the game waits for
    // either, and the reminder's line is the talk's, on its own tick, not read or written here.
    const nudging = s.action === "nudge" && T < s.actionUntil;
    if (may?.action === "nudge" && T < s.actionUntil && waitsAsAnswer(s.action, s.args)) may = null;
    const waits = answerMem.get(world);
    if (may?.action && waitsAsAnswer(may.action, may.args ?? []) && (musts.length > 0 || !free || nudging) && !standsBusy) {
      // One waits, the newest: a thing done after takes the place of the one that waited, so he never answers an
      // older thing after a newer one. None is kept behind an answer that waits in his queue (the take's, B8342).
      if (!s.queue.some((q) => waitsAsAnswer(q.action, q.args))) answerMem.set(world, { action: may.action, args: [...(may.args ?? [])], ...(may.look !== undefined ? { look: may.look } : {}) });
      // In his nudge he is free of the game, so the answer would begin on this step: it is not begun here.
      if (nudging) may = null;
    } else if (may?.action && waitsAsAnswer(may.action, may.args ?? [])) {
      // A newer thing is answered on this step (or is not, as before): the older answer is not played after it.
      answerMem.delete(world);
    } else if (waits && musts.length === 0 && free && !may && !nudging && s.awaits.length === 0 && !(safeActionOf(s.action).kind === "game" && T < s.actionUntil)) {
      // His first step free of the game, the last tick of his action of the game drawn (MEASURED with that left
      // out: Donnie's "lean in" began on 900 and cut the last 20 ticks of his "look at his cards", 820 to 920).
      // It is given on this step as a reaction that came on this step, or not at all: where a reaction is not
      // begun (Sal's serve, the take he stands for, the same answer going) it is dropped, as one that came now is.
      answerMem.delete(world);
      if (!standsBusy && !(T < s.actionUntil && sameAnswerGoing(s.action, s.variant, waits.action, waits.args))) may = { action: waits.action, args: waits.args, ...(waits.look !== undefined ? { look: waits.look } : {}) };
    }
    // Sal can lean into the player's gaze as he reaches for the keys. Keep the stare, but drop its
    // body answer (even one waiting from the pot push) rather than cut the reach or carry. The take
    // still sets no game wait and a new order can still cut it.
    if (me === "Sal" && s.action === KEYS_ACTION && T < s.actionUntil && may?.action === "lean in" &&
        (may.args?.[0] === "stare.start" || may.args?.[0] === "stare.end")) may = null;
    const dealFirst = me === "Sal" && s.queue.length > 0 && dealsCards(s.queue[0]);
    const responseFirst = s.queue[0]?.cardOrderedAt !== undefined;
    const holdFirst = (dealFirst && dealWaits) || (responseFirst && carrying);
    const handFree = s.action === "serve" && (dealFirst || responseFirst) && !holdFirst;
    if (musts.length > 0) {
      // An action of the game cuts what he is doing. Two of them on one step (he tops up, then he calls) are done one after the other.
      const seconds = musts.map((r) => safeActionOf(r.action as string).seconds(r.args ?? []));
      const totalSeconds = seconds.reduce((a, b) => a + b, 0);
      const squeeze = totalSeconds > 0 ? runMostSeconds(seconds) / totalSeconds : 1;
      // THE RETURNS UNSQUEEZED (`carriesBack`): one after the other, each its own seconds.
      const carry = (r: (typeof musts)[number]): boolean => me === "Sal" && carriesBack(r.action as string, r.args ?? []);
      const run: ManState["queue"] = musts.map((r, i) => ({ action: r.action as string, args: r.args ?? [], ticks: ticksOf(seconds[i] * (carry(r) ? 1 : squeeze), ctx) + (carry(r) ? backMoreTicks(r.args ?? [], k) : 0) }));
      // THE ROWS WHOLE: inside the built row of an action the game ordered, a new order does not cut it. It
      // waits in his queue behind what waits there already, and starts when the row is whole. None is dropped.
      // And an order that waits there is never thrown away by a later one: what waited goes first.
      const keeps = ctx.config.game.orderedRowsWhole === true && gatesByRows;
      const curDraw = s.action === "deal the draw" || s.action === "dealer draws" ? (() => { const pc = placeAndCount(s.args, me); return drawRoundOf(world.game.view, pc.place, pc.count); })() : undefined;
      const inRow = keeps && T < s.actionUntil && safeActionOf(s.action).kind === "game" && rowSeconds(ch.unit, s.action, s.variant, s.args, me, curDraw) !== null;
      // THE TOP UP WHOLE (B8233): an order that comes while he tops up waits behind it too.
      const inTopUp = s.action === "top up" && T < s.actionUntil;
      // THE TAKE WHOLE (B8265): and behind his take of money owed.
      const inTake = me === "Sal" && standsOver(s) && T < s.actionUntil;
      // THE RETURN WHOLE (`carriesBack`): and behind a return of money that is going.
      const inBack = me === "Sal" && carriesBack(s.action, s.args) && T < s.actionUntil;
      // THE ROLL BREAK WHOLE (the lead's B8927 and B8982, Dec 16, 2026: "let the next order draw at earliest hands-free
      // step without dropping it"; "never delay the game itself"): and behind a break of his that the game does not
      // wait for to its end (a fresh reach, `busyUntil` null): the order waits in his queue, the break is not cut.
      const inBreak = me === "Sal" && s.action === ROLL_BREAK_ACTION && T < s.actionUntil;
      // A FOLD DURING CHANGE (B9470). Only an in-play break can outlast
      // its own game wait. Charge the fold now, not again when the hand
      // is free. Fresh reaches have no wait and owed ones hold it to the end.
      const makingChange = !keeps && inBreak && inTake && s.busyUntil !== null && s.busyUntil < s.actionUntil;
      // B9963: a different player folds or shows on time. Only the
      // dealer's reach waits. Count the ordinary game wait once, here,
      // and draw the whole response as soon as he lets go of the item.
      if (makingChange || carrying) {
        for (const order of run) {
          if (order.action !== "take a fold" && !(carrying && order.action === "read a hand")) continue;
          order.cardOrderedAt = T;
          s.busyUntil = Math.max(s.busyUntil ?? 0, T + puppetTicks(order.ticks, k));
        }
      }
      const answeringCards = s.cardOrderedAt !== undefined;
      const holdRun = carrying && run.some(q => q.cardOrderedAt !== undefined || dealsCards(q));
      if (inRow || inTopUp || inTake || inBack || inBreak || (answeringCards && T < s.actionUntil) || holdFirst || holdRun) {
        // An answer that waited behind his take (below) gives way to the game's order: the order is what he does next.
        s.queue = [...(inTake ? s.queue.filter((q) => !waitsAsAnswer(q.action, q.args)) : s.queue), ...run];
      } else {
        // A new order on the exact step the hands free up must not
        // displace a waiting deal, the fold or the order waiting behind it.
        const all = keeps || answeringCards || dealFirst || s.queue.some(q => q.cardOrderedAt !== undefined) ? [...s.queue, ...run] : run;
        const lead = carry(all[0]) ? backLeadTicks(s, T, k, ch.homing) : 0;
        if (lead > 0) {
          // THE CARRY AFTER A CUT SIP (`backLeadTicks`): he rests while his hands walk home, the run waits.
          s.queue = all;
          if (s.action !== "idle") start(s, "idle", [], T, world, ctx, k);
          s.actionUntil = T + lead;
          s.busyUntil = T + lead + k;
        } else {
          s.queue = all.slice(1);
          start(s, all[0].action, all[0].args, T, world, ctx, k, all[0].ticks, all[0].cardOrderedAt);
        }
      }
      if (cards) s.cards = cards;
    } else if ((handFree || T >= orderedUntil(s)) && s.queue.length > 0 && !holdFirst && !pushWaits(s, world, T)) {
      const next = s.queue[0];
      const lead = me === "Sal" && carriesBack(next.action, next.args) ? backLeadTicks(s, T, k, ch.homing) : 0;
      if (lead > 0) {
        // THE CARRY AFTER A CUT SIP (`backLeadTicks`): a walk home still going when its turn comes.
        if (s.action !== "idle") start(s, "idle", [], T, world, ctx, k);
        s.actionUntil = T + lead;
        s.busyUntil = T + lead + k;
      } else {
        s.queue = s.queue.slice(1);
        start(s, next.action, next.args, T, world, ctx, k, next.ticks, next.cardOrderedAt);
        if (me === "Sal" && waitsAsAnswer(next.action, next.args)) answerBehindTake.set(world, s.actionSince);
        standForRoll(s, me, T, world, ctx, k);
      }
      if (cards) s.cards = cards;
    } else if (free && may?.action && !(T < s.actionUntil && sameAnswerGoing(s.action, s.variant, may.action, may.args ?? [])) && !(me === "Sal" && (s.action === "serve" || (standsOver(s) && T < s.actionUntil)))) {
      // (A reaction does not begin in a serve: it began, and the serve began again from its first step on the
      // same puppet step, below. MEASURED by the shop's builder on stage 5e8e190f, night.later seed 1987, clippers
      // bought on tick 31, hands.head.sal said on tick 226 in the serve: his drawn crown 140 mm in the one tick
      // 228, his action "serve" before and after. He looks, as he did before he had answers.)
      // (An answer to a thing done is played whole: the same thing done again while it plays, a tool held on him, starts nothing.)
      const fromAct = Boolean(act && may.action === act.action);
      if (may.action === "laugh" && !fromAct) {
        const lockout = ticksOf(ctx.config.talk.betweenCausesSeconds, ctx);
        const lineBusy =
          world.talk.speaking.some((l) => l.cutTick === null && l.endTick > T) ||
          world.talk.coming.some((l) => l.speaker === me && l.cutTick === null && l.startTick <= T + lockout);
        const pool = reactiveLaughRowsFor(world, me);
        const offLockout = pool.filter((id) => {
          const prev = lm.lastLaughRowAt.get(id);
          return prev === undefined || T - prev >= lockout;
        });
        const choices = offLockout.length >= 2 && lm.lastLaughRow ? offLockout.filter((id) => id !== lm.lastLaughRow) : offLockout;
        const rowId =
          lm.laughsThisNight < MAX_REACTIVE_LAUGHS_PER_NIGHT && !lineBusy && choices.length > 0
            ? choices[ctx.random.stream(`${ch.unit}.laugh`).int(choices.length)]
            : null;
        if (rowId && sayLine(world, rowId)) {
          lm.lastLaughRow = rowId;
          lm.lastLaughRowAt.set(rowId, T);
          lm.laughsThisNight++;
          start(s, "laugh", may.args ?? [], T, world, ctx, k);
        } else {
          start(s, SILENT_REACTION.action, [SILENT_REACTION.arg], T, world, ctx, k);
        }
      } else {
        start(s, may.action, may.args ?? [], T, world, ctx, k);
        if (fromAct && act) act.flag();
        standForRoll(s, me, T, world, ctx, k);
      }
      if (cards) s.cards = cards;
      if (may.look) look(s, may.look, T, s.actionUntil - T, world, ctx, k);
    } else if (me === "Sal" && standsOver(s) && T < s.actionUntil && s.queue.length === 0 && may?.action && waitsAsAnswer(may.action, may.args ?? [])) {
      // A THING DONE TO HIM WHILE HE TAKES MONEY OWED (the lead's B8342: "carry the action queue through a real
      // thrown ball while taking a price"): the take is whole, the stack stays in his hand, and his answer is
      // not lost: it waits in his queue as an order does and begins on the step the take is over. One waits,
      // the first; an order of the game that comes meanwhile takes its place (above).
      s.queue = [{ action: may.action, args: may.args ?? [], ticks: ticksOf(safeActionOf(may.action).seconds(may.args ?? []), ctx) }];
    } else if (cards && cards !== s.cards) {
      // His cards came or went with no action of his own: his hands find their new rest.
      if (T >= s.actionUntil) start(s, "idle", [], T, world, ctx, k);
      s.cards = cards;
    }
    // The price to hand back (above) while his gesture for it has not begun: asked again on his next step, and the
    // table reads the asking where it stands. Begun for it, the game waits for none of it.
    const backBegun = s.action === ROLL_BREAK_ACTION && s.actionSince === T && s.args[0] === REFUND;
    if (backWaits && !backBegun) s.inbox.push({ action: ROLL_BREAK_ACTION, args: [REFUND], look: "You" });
    if (backBegun) s.busyUntil = null;
    // THE TAKE OF MONEY OWED (the lead's B8259, B8265, B8272 and B8285; src/scenes/table/owed.ts has the rows,
    // ../built/fine.ts the move). The game's `money_spent` starts nothing of his body (./respond.ts: he looks).
    // On a step on which nothing else of his is going or waiting, and no serve, he begins ONE take for the
    // oldest row of his hand that has a stack lying free (`aim`) his reach comes to: he stands, leans, and his
    // right hand takes it. One action is one take; a row with stacks left, or an action that came to nothing,
    // is taken up again on his next free step (`usedAct`). While he takes, an order of the game waits in his
    // queue behind it (as behind a top up: a man standing over the felt is not in his seat a tick later), no
    // answer, laugh or serve begins, and the game waits for him as for any move of his (`busyUntil`).
    if (me === "Sal" && T === s.actionSince + k && s.action === ROLL_BREAK_ACTION && fineAskOf(s.args)?.kind === "roll" && !rollBreakHomeHolds(world.things, s.args)) {
      // One step into a break he stands for, the table has sent him no roll where his hand is going (`standForRoll`
      // foresaw it on the game's tick): he does not stand for nothing. The break is the seated one, its own ticks.
      // A table that gives his hand nothing of the break at all (no stamp on the roll or on its change): the
      // action ends here, as it did before he stood for any (the serve then begins as it always has).
      const own = rollBreakChangeIsHis(world.things, s.actionSince) ? Math.max(k, Math.floor(ticksOf(safeActionOf(ROLL_BREAK_ACTION).seconds([]), ctx) / k) * k) : k;
      s.args = [];
      s.actionUntil = s.actionSince + own;
      s.busyUntil = s.actionUntil;
    }
    const taking = me === "Sal" && standsOver(s) && T < s.actionUntil;
    if (me === "Sal" && !taking && bodilessTake) {
      bodilessTake();
      bodilessTake = null;
    }
    if (me === "Sal" && !taking && !clearing && !s.catchMotion && musts.length === 0 && s.queue.length === 0 && s.awaits.length === 0 && !world.shop?.serve && s.action !== "serve" && (s.action === "idle" || T >= s.actionUntil)) {
      const row = (world.things.owed ?? []).find((r) => r.hand === me && r.stacks > 0);
      // A PRICE THAT THE NEXT ORDER'S JOINS WAITS (the lead's B8724; asked by the shop's builder): while the shop
      // says so (`world.shop.priceJoins`, written only by the shop) he begins no take of a price, so the two go
      // in one touch (the table's batch, owed.ts). The row, its order among the rows and its stacks are not
      // touched: the oldest row is still the one taken, when he takes. A fine is never held: its own take is
      // not, and no price waits while a fine lies owed to anyone (it would stand before or behind it in the order).
      const priceWaits =
        row?.kind === "purchase" &&
        (world.shop as { priceJoins?: boolean } | undefined)?.priceJoins === true &&
        !(world.things.owed ?? []).some((r) => r.kind === "fine" && r.stacks > 0);
      // The order already stands. Let his right hand finish an active cigar
      // reach and withdrawal before collecting its price. A cigar waiting
      // on the rail owns no hand; fines and game actions never wait for it.
      const handOnCigar = row?.kind === "purchase" && s.replacingCigar?.since != null;
      if (row && row.aim && row.take === null && T > row.usedAct && !priceWaits && !handOnCigar) {
        const fr = frameOf(me, ctx.config);
        const top = row.aim.at;
        if (canTakeMoney(top, fr.seat as Vec3, fr.f as Vec3)) {
          // Where the table lands it (owed.ts `landingOf`): the next place of his pile, or his hold for the house's.
          let to: Vec3;
          if (row.to === "house") to = holdPointOf(row.hand);
          else {
            const place = nextPilePlace(world.things, row.to, 0);
            const there = moneyOf(world.things, row.to).filter((t) => t.kind === "stack" && t.data.pile === place.pile && t.data.path !== true).length;
            to = [place.at[0], TABLE.feltY + kindOf("stack").size[1] * (there + 0.5), place.at[1]];
          }
          // B12356 (A2). THE TAKE BEGUN ON THE TICK AN ACTION HE PLAYS WHOLE RUNS OUT (`rideSteps`: the dealer's call
          // of the ante, 6 steps of the game's against the performance's 33, 40 or 34). This block comes before
          // the one below that begins his rest and lets the performance's steps ride it, so a take on that very
          // tick ends the performance at its step 6, his hand at the felt, and `before` said only the game's 24
          // ticks: an action that ran out. A step later the same take cuts the ride, and `before` carries the
          // performance's whole span (tests/talk.takecut.test.ts, its night: since 124, span 132). MEASURED
          // (rough and film, night.first seed 1987, a fist on tick 13056 and a slap on tick 13456: "call the ante"
          // 13744-13768, the take 13768-14068): his right wrist 129.2 mm in the take's second step. The span is
          // written here as the ride writes it, and nothing else: no start, no draw, no tick of his moves.
          const rides = s.action !== "idle" && ridesForTest.enabled && options.rideSteps ? options.rideSteps(s, k) : null;
          const cutWhole =
            rides !== null && Number.isFinite(rides) && s.actionSince + Math.floor(rides) * k > T
              ? { action: s.action, since: s.actionSince, span: Math.floor(rides) * k }
              : null;
          start(s, TAKE_ACTION, fineArgs(row.kind, row.n, top, to) as (string | number)[], T, world, ctx, k, FINE.ticks);
          if (s.action === TAKE_ACTION && cutWhole !== null && s.before && s.before.action === cutWhole.action && s.before.since === cutWhole.since) s.before.span = cutWhole.span;
          if (s.action === TAKE_ACTION) {
            // WITH NO BODY DRAWN (a night stepped with no man built: the lead's B8329) the table has no steps of
            // his hand, and it moves money owed on a hand's touch alone. The take's steps are his state's own
            // (../built/fine.ts, nothing of three.js), so they are given here for the length of this take: the
            // same touch, let go and hold the built man gives (../built/handsteps.ts) and is drawn with.
            if (!hasGiver(me)) bodilessTake = registerHandSteps(me, makeSalFineGiver(ctx.config, { at: fr.seat as Vec3, forward: fr.f as Vec3 }));
            s.busyUntil = s.actionUntil;
            look(s, "You", T, s.actionUntil - T, world, ctx, k);
          }
        }
      }
    }
    // Sal's shop serve (B368): game actions take precedence, except that
    // a deal, fold or read waits for release above. His empty hand can come home later.
    if (me === "Sal") {
      if (shopServe) {
        if (s.action === "serve") {
          if (s.actionUntil <= T) s.actionUntil = T + k;
          if (s.args[0] !== shopServe.uid || s.args[1] !== shopServe.phase) {
            s.args = [shopServe.uid, shopServe.phase];
          }
          // B385 2(d) & B388 #5: during the last third of the slide up to set-down (`downTick`),
          // Sal's eyes go to the served thing's place on the felt, then return to the player as his hand lets go.
          if (shopServe.phase === "sliding") {
            if (way && !way.byFloor) {
              const lastThirdStart = way.fromTick + Math.floor((way.downTick - way.fromTick) * (2 / 3));
              if (T >= lastThirdStart && T <= way.downTick) {
                look(s, "serve_thing", T, k * 4, world, ctx, k);
              } else if (T > way.downTick && s.lookAt === "serve_thing") {
                look(s, "You", T, ticksOf(1.2, ctx), world, ctx, k);
              }
            }
          }
        } else if (musts.length === 0 && free && !(standsOver(s) && T < s.actionUntil) && !(s.action === ROLL_BREAK_ACTION && T < s.actionUntil) && !(T < s.actionUntil && answerBehindTake.get(world) === s.actionSince && waitsAsAnswer(s.action, s.args))) {
          // (The answer that waited behind his take is whole before a serve begins: above, B12246.)
          // (A roll break is whole before a serve begins: `free` was read before this step began it. MEASURED
          // without, mouse night 1987 with the roll in the player's hand, the table's builder's HOLDROLL: "break a
          // roll" and "serve" began on the one step 6148, the serve stood, the five stacks of change went alone.)
          start(s, "serve", [shopServe.uid, shopServe.phase], T, world, ctx, k);
        }
      } else if (s.action === "serve") {
        // B3114: the shop ends its serve on the tick the thing comes to rest, and his hand and his trunk are then
        // still out over the felt (MEASURED, night.later seed 1987, clippers: his rest began 59 ticks before the
        // serve's plan had him home, and the drawn crown stepped 272.1 mm in one tick). He stays in "serve" until
        // the plan, made again from the thing's kept numbers, has him home (../built/serve.ts `serveAfterOf`).
        // An action of the game cuts it as before.
        if (serveAfterOf(world.things.list, T) === null) {
          const offer = wipe.get(world);
          wipe.delete(world);
          const stroke = offer && ch.flags.acts["G5.04"];
          if (offer && stroke && view?.stage === "keys_offer" && world.game.pending?.what === "stake_keys" &&
              world.game.pending.actor === "You" && !world.game.over && !view.nightOver &&
              !musts.length && (!may || may.action === stroke.action) && !waits && !clearing &&
              !s.queue.length && !s.awaits.length && !s.inbox.length && !s.catchMotion && !hasPhysical(s) &&
              !world.shop.orders.length && !world.shop.held.length && !world.shop.spends.length &&
              !world.things.owed?.some(r => r.hand === me && r.stacks > 0) &&
              !backWaits && !rollBreakStampWaits(world.things) && !rollBreakAgainWaits(world.things)) {
            // A player can stake immediately. game.nextAnte visits every man
            // still short of the match, in seat order, even after a paid ante.
            const hz = ctx.clock.tickHz;
            const remaining = view.order.filter(seat => seat !== "You" &&
              view.seats[seat].putInThisHandStacks < ctx.config.game.keysMatchStacks);
            const match = T + (remaining.indexOf(me) + 1) * Math.round(hz * lowestWaitSeconds("match_keys"));
            const span = puppetTicks(ticksOf(safeActionOf(stroke.action).seconds([]), ctx), k);
            const deadline = Math.min(offer.line.endTick, match, world.game.nextStepTick ?? T,
              knownNextTick(world, me, s, T, hz, true));
            if (T + span <= deadline) {
              start(s, stroke.action, [], T, world, ctx, k);
              stroke.flag();
            }
          }
          if (s.action === "serve") start(s, "idle", [], T, world, ctx, k);
        } else if (s.actionUntil <= T) s.actionUntil = T + k;
      }
    }
    // A man does not speak with the glass or his hand at his mouth (the lead's ruling B231, a trial, and his
    // word of Dec 2, 2026, 2:27 PM MT). On the puppet step a line of his own starts while a sip, a puff with
    // the hand or a peanut he picked himself still runs, it is cut as an action of the game cuts it (above):
    // what comes in its place, here his rest, starts from where his hands are now. A puff with the cigar in
    // his teeth and the deck are left alone (kit/14-FACES.md, section 3, Sal's row: "He talks around it").
    if (s.lineId !== null && s.lineId !== wasSaying && cutByHisOwnLine(s.action, s.variant) && s.actionSince < T && T < s.actionUntil) start(s, "idle", [], T, world, ctx, k);
    // THE BODY'S LAUGH BY THE ROW'S BEATS (src/scenes/men/laughs.ts): while a row of the table sounds and no
    // action of the game holds him (and Sal serves nothing), his laugh begins by its first beat, runs of the
    // clip follow one another while a beat is still to come, and it is over by its last beat; where the row
    // ends or is cut under a laugh, the laugh ends with it.
    {
      const span = laughSpanOf(s.lineId);
      const laughing = s.action === "laugh" && T < s.actionUntil;
      // (While a look at his cards waits for them he is busy for the game, below: no action of his own begins
      // under that wait. On the join's tree a laugh kept for later is asked for there, MEASURED seed 2 tick 4068,
      // Donnie, D1.r02; the laugh is then laid over his rest, src/scenes/men/laughover.ts.)
      const held = musts.length > 0 || s.queue.length > 0 || s.awaits.length > 0 || s.action === "serve" || (standsOver(s) && T < s.actionUntil) || (safeActionOf(s.action).kind === "game" && T < s.actionUntil);
      if (span !== null && !held) {
        const step = laughStepOf(span, T - s.lineSince, laughing);
        if (step === "start") {
          byBeats = true;
          try {
            start(s, "laugh", [], T, world, ctx, k);
          } finally {
            byBeats = false;
          }
        }
        else if (step === "stop") start(s, "idle", [], T, world, ctx, k);
      } else if (s.lineId === null && wasSaying !== null && laughing && laughSpanOf(wasSaying) !== null) {
        start(s, "idle", [], T, world, ctx, k);
      }
    }
    if (T >= s.actionUntil && s.action !== "idle" && !pushWaits(s, world, T)) {
      // An action he plays whole (`rideSteps`): it runs out here as it always did and his rest begins as it
      // always did; where its performance has steps left, they ride that rest from this step on.
      const steps = ridesForTest.enabled && options.rideSteps ? options.rideSteps(s, k) : null;
      let whole = steps !== null && Number.isFinite(steps) ? s.actionSince + Math.floor(steps) * k : 0;
      // THE PAYMENT OF A RUN WHOLE (the lead's B11082, Dec 17, 2026). The run's squeeze gave his payment its share
      // (a call behind a top up: 24 ticks) and his hand's steps on the money are the performance's own (touch +20,
      // let go later). MEASURED head 0cc6d2226, seed 9: his call 59808..59832, let go 59864, the two stacks on
      // their way 16 and 19 ticks with no hand. It rides his rest, as the call of the ante does, to the tick it
      // ends on when the game orders it alone: it runs out here as it always did, his rest begins as it always
      // did, and nothing else of the night moves. Only a man whose built rows are read (ROWS_WHOLE_MEN) and who
      // is drawn at the engine's ticks.
      runTail = null;
      if (whole === 0 && runPay !== null && runPay.action === s.action && runPay.since === s.actionSince && runPay.whole > T) {
        whole = runPay.whole;
        runTail = { action: s.action, since: s.actionSince };
      }
      runPay = null;
      const tail = whole > T ? { ...takeSet(s), actionUntil: whole } : null;
      start(s, "idle", [], T, world, ctx, k);
      if (tail !== null && s.action === "idle") {
        keepRest(s, takeSet(s), String(tail.action), Number(tail.actionSince));
        riding = tail;
      }
    }
    // While a look at his cards waits for them he is busy for the game: no step of his comes before it.
    if (s.awaits.length > 0 && (s.busyUntil === null || s.busyUntil < T + k)) s.busyUntil = T + k;

    // ---- the player moves: his head or a hand is somewhere else than a step ago ----
    const handsFinite = isFiniteV3(world.hands.head.p) && isFiniteV3(world.hands.left.wrist.p) && isFiniteV3(world.hands.right.wrist.p);
    if (handsFinite) {
      const body = [world.hands.head.p, world.hands.left.wrist.p, world.hands.right.wrist.p].flatMap((p) => tidy3([p[0], p[1], p[2]]));
      if (s.playerAt.length === body.length) {
        for (let i = 0; i < body.length; i += 3) if (Math.hypot(body[i] - s.playerAt[i], body[i + 1] - s.playerAt[i + 1], body[i + 2] - s.playerAt[i + 2]) > PLAYER_MOVES_M) s.playerMovedAt = T;
      }
      s.playerAt = body;
    }
    // Eyes that are on the player follow him.
    if (s.playerMovedAt === T && s.lookAt === "You") look(s, "You", T, 0, world, ctx, k);
    const playerMoved = s.playerMovedAt !== null && T - s.playerMovedAt <= ticksOf(PLAYER_HOLDS_EYES_SECONDS, ctx);

    // ---- where he looks ----
    // (Vince's wordless retreat, src/scenes/men/dodge.ts, is his rest to his eyes: he looks where he would have.)
    const acting = T < s.actionUntil && s.action !== "idle" && !isRetreat(s.action, s.args);
    const lookStream = ctx.random.stream(`${ch.unit}.look`);
    const second = ctx.clock.tickHz;
    // ONE LOOK WHILE A MAN'S OWN ROW SOUNDS (the lead's B1694 (4), Dec 6, 2026: the men's e099d8e3 and the
    // heads' 07542430 written as one).
    //   WHOM: the men's `saidToOf` (src/scenes/men/saidto.ts; B1512 (3), B1520 (2), B1524 (2), (3)), one answer
    //     for the three men: the seat, a man, or the table (he looks from one to another, `tableLookOf`).
    //     Null (a row said to himself, a row not in the script): the puppet's old rule below.
    //   WHEN: the heads' span (B1580 (5)): from the head's lead (10 ticks at least) before the row's first
    //     letter to its last letter. So the look begins before the row does, while it is still coming, and a
    //     row said to the table counts its round from the span's first tick. A row with no letters' times
    //     (the sounds and the cues, a line without them) has the row's own ticks for its span.
    //   OUTSIDE THE SPAN, while the row sounds (a laugh before the first letter's lead, the ticks after the
    //     last letter): the men's rule as it was: the one it is said to to the row's last tick, the table's
    //     round counted from the row's first tick until the span begins.
    //   UNDER AN ACTION: one of his own that has a look keeps it; under one that takes the hands and not the
    //     head he glances at that one and goes back (`glanceOf`).
    const ownLineLead = Math.max(10, ticksOf(ctx.config.faces.live.headDelaySeconds + ctx.config.faces.live.headSeconds, ctx));
    /** The span of a row begun on `startTick`: the tick the look begins on and the row's last letter's tick. */
    const spanOf = (lineId: string, startTick: number, endTick: number): { from: number; last: number } => {
      const row = LINE.get(lineId);
      const wt = row && row.kind === "line" ? wordTimesOf(lineId) : null;
      if (wt && wt.length > 0) return { from: startTick + Math.round(wt[0].start * second) - ownLineLead, last: startTick + Math.round(wt[wt.length - 1].end * second) };
      return { from: startTick, last: endTick };
    };
    const saidTo = s.lineId !== null ? saidToOf(world, me, s.lineId, s.lineSince) : null;
    // The next row of his that is coming, where none of his sounds: its span may have begun.
    const coming = s.lineId === null && !acting ? world.talk.coming.find((l) => l.speaker === me && l.cutTick === null) : undefined;
    const comingSpan = coming ? spanOf(coming.lineId, coming.startTick, coming.endTick) : null;
    const comingTo = coming && comingSpan && T >= comingSpan.from && T <= comingSpan.last ? saidToOf(world, me, coming.lineId, coming.startTick) : null;
    // A line's explicit stage direction takes priority over a default reaction's stare at
    // the player. Never take the dealer's glance or a game action's own target away from it.
    const contest = staringBack(me, s, T, ctx.config);
    const physical = hasPhysical(s);
    if (physical) stepGesture(world, me, T, k, ctx.clock.tickHz);
    const directed = contest ? "You" : reactionLook(world, me, T, k) ?? (
      s.lineId !== null ? spokenLook(s, s.lineId, T - s.lineSince, s.lineUntil - s.lineSince, mine?.setOffTick)
      : coming && comingTo !== null ? spokenLook(s, coming.lineId, T - coming.startTick, coming.endTick - coming.startTick, coming.setOffTick)
      : comingTo === null ? answeringLook(world, me, T, ownLineLead) : null);
    const current = safeActionOf(s.action);
    const beat = warning.step(world, T, second, mine, saidTo === "You",
      !directed && !comingTo && lookTo === undefined && !contest && !physical && !s.dip && !s.counter &&
      !s.handback && !s.catchMotion && !riding && !asked && !musts.length && !s.queue.length && !s.awaits.length &&
      (!acting || (current.kind === "business" && !current.look)) && view?.turn !== me &&
      !(me === ctx.config.game.dealer && (view?.stage === "deal" || view?.stage === "pot" || shopServe)));
    // Addendum 001 §5.8. The shop runs after the men. Give his original reaction
    // up to three seconds to finish; never queue work or hold up a dealer beat.
    const bareAt = me === "Sal" ? world.shop?.salBareFeltAt : undefined;
    const fresh = bareAt !== undefined && bareAt > (bareFeltSeen.get(world) ?? -1) && bareAt < T && T - bareAt <= 3 * second;
    const canGlance = (fresh || s.lookAt === "bare-felt") && bareAt !== undefined && !acting && !riding && !asked && s.lineId === null && !s.handback &&
      !s.queue.length && !s.awaits.length && !physical && !world.shop.serve && !priceWaitsFor(world, me, ctx.config);
    if (directed && !(acting && (HANDS_ACTIONS.includes(s.action) || (current.kind === "game" && current.look)))) {
      const until = directed === "beer-cap" ? T + k : s.lineId !== null ? s.lineUntil : coming && comingTo !== null ? coming.endTick : T + k;
      // Follow a substantial move without restarting the turn on each wobble.
      const movedProp = () => {
        const nut = directed === "peanut" && s.gesture?.id === "C6.07" && s.gesture.thing;
        if ((!nut && directed !== "beer-cap") || T - s.lookSince < 4 * k) return false;
        const p = lookPointOf(directed, ch, s, world, ctx);
        return Math.hypot(p[0] - s.lookPoint[0], p[1] - s.lookPoint[1], p[2] - s.lookPoint[2]) > 0.05;
      };
      if (s.lookAt !== directed || movedProp()) look(s, directed, T, Math.max(k, until - T), world, ctx, k);
      else s.lookUntil = Math.max(s.lookUntil, until);
    } else if (saidTo !== null) {
      const own = safeActionOf(s.action).look;
      if (acting && HANDS_ACTIONS.includes(s.action)) {
        const glance = saidTo === "table" ? null : glanceOf(T - s.lineSince, s.lineUntil - T, s.lookAt === saidTo, T - s.lookSince, s.lookSince > s.lineSince && s.lookSince > s.actionSince);
        if (glance === "glance") look(s, saidTo, T, GLANCE_TICKS, world, ctx, k);
        else if (glance === "back" && own) {
          const target = own === "arg0" ? String(s.args.find((a) => typeof a === "string") ?? "pot") : own;
          look(s, target === me ? "cards" : target, T, s.actionUntil - T, world, ctx, k);
        }
      } else if (!(acting && own)) {
        const span = spanOf(s.lineId!, s.lineSince, s.lineUntil);
        // The table's round: from the span's first tick once the span has begun, from the row's first tick before it.
        const since = T >= span.from ? span.from : s.lineSince;
        const one = saidTo === "table" ? tableLookOf(world, me, s.lineSince, T - since, s.lineUntil - since) : saidTo;
        // The look at his own line is never shorter than a look that nothing else asks for (the faces' owner's line,
        // carried into this hunk by the lead's B1775 (3)): 1.2 s by his tempo, or to the row's end where that is later.
        if (s.lookAt !== one) look(s, one, T, Math.max(ticksOf(1.2 * ch.tempo, ctx), s.lineUntil - T), world, ctx, k);
        else if (s.lookUntil < s.lineUntil) s.lookUntil = s.lineUntil;
      }
    } else if (coming && comingSpan && comingTo !== null) {
      // The row has not begun and its span has: the look goes where the row's first tick will have it.
      const one = comingTo === "table" ? tableLookOf(world, me, coming.startTick, T - comingSpan.from, coming.endTick - comingSpan.from) : comingTo;
      if (s.lookAt !== one) look(s, one, T, Math.max(k, coming.endTick - T), world, ctx, k);
      else if (s.lookUntil < coming.endTick) s.lookUntil = coming.endTick;
    } else if (lookTo !== undefined && !(acting && safeActionOf(s.action).look)) {
      look(s, lookTo === me ? "cards" : lookTo, T, ticksOf(1.2 * ch.tempo, ctx), world, ctx, k);
    } else if (s.lineId !== null && s.lineId !== wasSaying && !acting) {
      // A row the men's rule leaves alone: one said to himself (C11.05, G5.13: the script's own `to`; his cards), a row not in the script.
      const to = (LINE.get(s.lineId) as unknown as { to?: string } | undefined)?.to;
      const target = to === "you" ? "You" : to && isMan(to) && to !== me ? to : to === "himself" ? "cards" : null;
      if (target) look(s, target, T, s.lineUntil - T, world, ctx, k);
    } else if (s.lookAt === "bare-felt" && (!canGlance || T >= s.lookUntil)) {
      look(s, "You", T, ticksOf(0.6, ctx), world, ctx, k);
    } else if (fresh && canGlance && s.lookAt !== "bare-felt") {
      bareFeltSeen.set(world, bareAt);
      look(s, "bare-felt", T, second, world, ctx, k);
    } else if (beat?.turn) {
      // Only the start of the idle turn waits. Keep its original end and
      // its random draw. A higher-priority request discards it altogether.
      if (!beat.until) look(s, beat.turn.target, T, Math.max(k, beat.turn.until - T), world, ctx, k, beat.turn.variant);
      else s.lookUntil = T + k;
    } else if (T >= s.lookUntil && !acting) {
      // Nothing asks for his eyes: the speaker, the player when his hands are at work, his cards on his turn, the pot, another man.
      const speaker = world.talk.speaking.find((l) => l.speaker !== me && l.cutTick === null && l.endTick > T);
      // (Not hands.reading: a move the reader is in the middle of reading is not replayed by a script of moves.)
      const playerBusy = playerMoved || world.hands.left.holds !== null || world.hands.right.holds !== null || view?.turn === "You";
      // A man who speaks to the player: the others look at him, or at the player to see how he takes it.
      const toPlayer = speaker ? (LINE.get(speaker.lineId) as unknown as { to?: string } | undefined)?.to === "you" : false;
      const roll = lookStream.next();
      let target: string;
      if (view?.turn === me) target = roll < 0.7 ? "cards" : "pot";
      else if (speaker && roll < 0.75) target = toPlayer && roll < 0.3 ? "You" : speaker.speaker;
      else if (playerBusy && roll < ch.watchesPlayer) target = "You";
      else {
        const others = MEN.filter((m) => m !== me);
        const wander = [s.cards === "held" ? "cards" : "table", "pot", "You", others[0], others[1], "glass"];
        target = lookStream.pick(wander);
        if (target === s.lookAt) target = wander[(wander.indexOf(target) + 1) % wander.length];
      }
      const duration = ticksOf(lookStream.range(1.2, 3.2) * ch.tempo, ctx);
      if (beat && target !== "You") {
        beat.turn = { target, until: T + duration, variant: lookStream.int(LOOK_VARIANTS) };
        s.lookUntil = T + k;
      } else look(s, target, T, duration, world, ctx, k);
      void second;
    }

    // ---- Vince's wordless retreat (the lead's B9221; src/scenes/men/dodge.ts) ----
    // On this step alone (it is never kept), in his rest, where nothing was ordered or asked of him on this step
    // and his hands hold nothing but his cards.
    if (retreatNow && musts.length === 0 && !may && !asked && retreatMayBegin(s, world, T, retreatTicksAtMost(s, T, ctx, k))) {
      const told = toldAt(s, T, ch, ctx.config);
      if (told.holdR === null && (told.holdL === null || (told.holdL === "cards" && s.cards === "held")) && told.carried.length === 0) {
        start(s, RETREAT_ACTION, [DODGE_ARG], T, world, ctx, k);
      }
    }

    // ---- his idle business, when nothing of the game is his to do ----
    if (s.dip) stepDip(s, T, k);
    stepCounter(world, me, T, k, ctx.config);
    // (A carry that waits in his queue behind his rest, `backLeadTicks`: no business of his begins before it.)
    const carryWaits = me === "Sal" && s.queue.length > 0 && carriesBack(s.queue[0].action, s.queue[0].args);
    // B10512, B10652: the business kept from a pick that could not begin (`businessHeldUntil`). The slice carries
    // it (`ManState.heldBusiness`, plain numbers and the action's name), so a seek reads the same night.
    const held = s.heldBusiness;
    if (held) {
      const mayBegin = options.businessMayBegin;
      const variants = ctx.random.stream(`${ch.unit}.variant`);
      // (A slice from another build, or one written by hand: a pick that is not whole is dropped, nothing begun.)
      const whole = mayBegin !== undefined && typeof held.action === "string" && [held.at, held.base, held.until].every(Number.isFinite)
        && Array.isArray(held.variants) && held.variants.length === 4 && held.variants.every(Number.isFinite);
      const turnNow = view?.turn === me;
      const dealingNow = view !== null && view !== undefined && (view.stage === "deal" || view.stage === "pot") && ctx.config.game.dealer === me;
      const rests = s.action === "idle" && s.queue.length === 0 && !carryWaits && !contest && !s.dip && !s.counter && !hasPhysical(s) && !turnNow && !dealingNow && s.lineId === null && !priceWaitsFor(world, me, ctx.config);
      // Ended unbegun: anything of the game or of his own that came first, or its last tick. Its draw was made on
      // its pick's tick, so no later draw of the night moves.
      if (!whole || !rests || T > held.until || T >= s.nextBusinessAt) delete s.heldBusiness;
      else if (mayBegin(held.action, s, T, world, ctx)) {
        const wait = s.nextBusinessAt - held.base;
        // The start draws its variant where the pick's tick left the stream, and the stream is put back after it.
        const now = variants.save();
        variants.load(held.variants);
        const end = start(s, held.action, [], T, world, ctx, k);
        variants.load(now);
        // His next business where it would have been had this one begun on its pick's tick.
        s.nextBusinessAt = Math.max(end, held.at + (end - T) + wait);
        delete s.heldBusiness;
      }
    }
    if (s.action === "idle" && !carryWaits && !contest && !s.dip && !s.counter && !hasPhysical(s) && T >= s.nextBusinessAt) {
      const stream = ctx.random.stream(`${ch.unit}.business`);
      let end = s.actionUntil;
      const hisTurn = view?.turn === me;
      const dealing = view !== null && view !== undefined && (view.stage === "deal" || view.stage === "pot") && ctx.config.game.dealer === me;
      if (!hisTurn && !dealing && s.lineId === null) {
        const weights = ch.business.map((b) => b.weight * (b.tell && s.tells.includes(b.tell) ? (b.times ?? 1) : 1));
        let roll = stream.next() * weights.reduce((a, b) => a + b, 0);
        let pick = ch.business[0];
        for (let i = 0; i < ch.business.length; i++) {
          pick = ch.business[i];
          roll -= weights[i];
          if (roll < 0) break;
        }
        // A price his hand can reach goes before a business of his own (./owedfirst.ts; the lead's B8551).
        if (pick && !priceWaitsFor(world, me, ctx.config)) {
          if (!options.businessMayBegin || options.businessMayBegin(pick.action, s, T, world, ctx)) end = start(s, pick.action, [], T, world, ctx, k);
          else {
            const until = options.businessHeldUntil?.(pick.action, s, T, world, ctx) ?? null;
            if (until !== null) {
              // Its variant's draw is made now, as its start would have made it, and the stream's words before it are kept.
              const variants = ctx.random.stream(`${ch.unit}.variant`);
              const before = variants.save();
              const def = safeActionOf(pick.action);
              if (!def.variantOf && def.variants > 1) variants.int(def.variants);
              s.heldBusiness = { action: pick.action, at: T, base: Math.max(T, s.actionUntil), until, variants: before };
            }
          }
        }
      }
      const quick = s.tells.includes("sal_puffs_faster") && me === "Sal" ? 0.4 : 1;
      s.nextBusinessAt = Math.max(T, end) + ticksOf(stream.range(ch.businessSeconds[0], ch.businessSeconds[1]) * quick, ctx);
    }
    // His places are written while he acts and while he settles after; a man who only idles keeps the ones
    // of his settled pose (his idle life moves them no more than IDLE_PLACES_WITHIN_M), so a night nobody draws is cheap to step.
    if (writesPlaces && (s.action !== "idle" || T - s.actionSince <= ticksOf(PLACES_SETTLE_SECONDS, ctx) || s.head === undefined)) places(s, T, world, ctx);
    // His own things' places for what is drawn of him on this step (the option `own`).
    if (options.own) (s as ManState & { own?: unknown }).own = options.own(s, T, k);
    // He rides his rest (`ridesForTest` above). Nothing of his began on this step: the turn he was in goes on.
    // Else a turn asked for on this step begins, in his rest alone: nothing of his going, nothing of the
    // game's waiting on him. His rest is kept as it stands, and what the game reads of him (`busyUntil`, the
    // engine's end) stays the rest's.
    if (runPay !== null && riding === null && runPay.action === s.action && runPay.since === s.actionSince && s.actionUntil === runPay.short) s.actionUntil = runPay.whole;
    // The rest named out of a payment gives way to a turn asked on this step: the turn begins out of his rest, on the tick it begins in the same night.
    // A TURN ASKED WHILE THAT REST IS STILL ON ITS WAY HOME (the lead's B11166, Dec 17, 2026). MEASURED on B v4 + P v6 +
    // R v2, a turn to the player put into his inbox on the tick the ridden raise ends (seed 9 tick 30984, seed 22
    // tick 34296): his elbow went 91.1 and 90.1 mm in that one step (asked 4, 8, 16 ticks later: 104.3, 119.2,
    // 117.3 mm; 32 ticks later 17.4 mm), for the turn was drawn out of the rest that had been at home since the run
    // gave the payment its end. For as long as the drawers still go over from the payment (BEFORES_STEPS) the turn
    // begins on the same step out of the named rest as it is drawn, as it does out of the payment (below) and as the
    // start of anything ordered of him in those ticks does (start(), "a start while he rides his rest"); the rest he
    // rides on is the night's own, as it stands. After those steps the named rest is at home and gives way as before.
    const easeAsked = riding !== null && runEase !== null && riding.action === "idle" && riding.actionSince === runEase.since && !!asked?.action && ridesForTest.enabled && s.action === "idle" && musts.length === 0 && s.queue.length === 0 && s.awaits.length === 0;
    const easeGoes = easeAsked && runEase !== null && T - runEase.since < BEFORES_STEPS * k;
    if (easeAsked && !easeGoes) {
      riding = null;
      runEase = null;
      forgetRest(s);
    }
    // A TURN ASKED WHILE THE PAYMENT OF A RUN RIDES HIS REST (the lead's B11141). MEASURED on P v5, seed 9, a turn put
    // into his inbox for the steps 30968 and 30980 of his raise 30928 (run out 30956, ridden to 30984): the night
    // without the ride begins it on that step, out of his rest; with the ride it was never begun. It begins on that
    // step here too, on the same conditions as below, and out of the payment as it is drawn: the start ends the ride
    // (start(), "a start while he rides his rest"), as the start of anything ordered of him in those ticks does.
    const runRides = riding !== null && runTail !== null && riding.action === runTail.action && riding.actionSince === runTail.since;
    const turnBegins = asked?.action && ridesForTest.enabled && s.action === "idle" && musts.length === 0 && s.queue.length === 0 && s.awaits.length === 0;
    if (riding !== null && !((runRides || easeGoes) && turnBegins)) {
      putSet(s, riding);
      riding = null;
    } else if (asked?.action && turnBegins) {
      if (easeGoes) runEase = null;
      const rest = takeSet(s);
      const busy = s.busyUntil;
      const engine = (s as { engineUntil?: number }).engineUntil;
      start(s, asked.action, asked.args ?? [], T, world, ctx, k);
      s.busyUntil = busy;
      if (engine !== undefined) (s as { engineUntil?: number }).engineUntil = engine;
      if (safeActionOf(s.action).inRest && s.actionSince === T) keepRest(s, rest, s.action, T);
    }
    if (!physical) stepGesture(world, me, T, k, ctx.clock.tickHz);
  };

  // The shapes are made and posed in draw.ts, which alone imports three.js; it is loaded only in a browser.
  let drawer: { draw(world: Readonly<World>, frame: FrameInfo): void; dispose?(): void } | null = null;
  const build = async (stage: Stage, ctx: Ctx): Promise<void> => {
    drawer?.dispose?.();
    drawer = null;
    if (options.drawer) {
      // Ruling B208, 3a: the men's built files of one page have one limit (limit.ts). A drawer that has not
      // come when it ends is left: the stand-in is drawn, the reason is kept, and whatever that drawer adds
      // to the stage afterwards is not let in.
      const limit = limitOf(stage, options.filesTimer);
      const gate = { open: true };
      const root = new Proxy(stage.root, {
        get(to, key) {
          if (key === "add") return (...things: Parameters<Stage["root"]["add"]>) => (gate.open ? to.add(...things) : to);
          const value: unknown = Reflect.get(to, key);
          return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(to) : value;
        },
      });
      const pending = Promise.resolve(options.drawer(ch, { ...stage, root }, ctx));
      const given = await within(pending, limit);
      if (given) {
        drawer = given.value;
        noteDrawn(me, { drawn: "given", why: "" });
        return;
      }
      gate.open = false;
      void pending.then((late) => late.dispose?.()).catch(() => {});
      noteDrawn(me, { drawn: "stand-in", why: lateWhy(limit.seconds) });
    } else noteDrawn(me, { drawn: "stand-in", why: "no built man is given for him" });
    const buildMan = options.standIn ?? (await import("./draw")).buildMan;
    drawer = buildMan(ch, stage, ctx);
  };
  const draw = (world: Readonly<World>, frame: FrameInfo): void => drawer?.draw(world, frame);

  return { name: ch.unit, slot: "men", init, build, draw,
    step(world, inputs, tick, ctx) {
      const s = world.men[me];
      if (s.handback) uncoverHandback(s);
      step(world, inputs, tick, ctx);
      if (me !== "Vince") stepWitness(world, me, tick + 1, ctx.config,
        me === "Donnie" ? ticksToFiller(world) : null, sirenStartTick(world) !== null);
      if (s.handback || world.things.happened.some(e => e.what === "came_back" && e.on === me))
        stepHandback(world, me, tick + 1, ctx, () => lookPointOf("You", ch, s, world, ctx));
    },
  };
};
