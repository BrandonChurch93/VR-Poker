// A scripted player of a whole hand (kit/08-BUILD-ORDER.md, Phase 2): the made-up player's decisions
// (src/game/player.ts) turned into a script for the scripted hands, so that the engine plays a hand
// to its end with hands that really pick the things up. The moves reach the game only through the
// move reader, read from what the things and the hands did: nothing here hands the game a move.
//
// The same source with `fingersOnly` gives joints alone; fed through the tracked-hand reader it is
// the emulated tracked hands of the emulator harness (tools/emulator/).
//
// His waits: the made-up player's wait holds the commit time; here the script starts when his own
// thinking time is over, and the commit time runs after the hands have let go. So a hand played
// here takes longer than the same hand on paper by the time the hands take.
import type { ShowcaseConfig } from "../core/config";
import type { Random } from "../core/random";
import type { Inputs, InputSource, World } from "../core/world";
import type { TableView } from "../game/events";
import type { PlayerInput, Step } from "../game/game";
import { gameNumbers, ticksOf } from "../game/numbers";
import { madeUpNightPlayer } from "../game/player";
import { gripFor } from "./grips";
import { qMul, rot } from "./math";
import { carryPose } from "./poses";
import type { TablePort, ThingShape } from "./port";
import { scriptedHands, type ScriptedHands, type ScriptedOptions, type ScriptStep } from "./sources/scripted";

export const FAN = "fan.You";
export interface PlayerHandsOptions extends ScriptedOptions {
  /** For tests: decide a step instead of the made-up player. Return undefined to let him decide. */
  override?: (step: Step, view: TableView, refusedTries: number) => PlayerInput | "keep_keys" | undefined;
}
export interface PlayerHands extends ScriptedHands {
  /** What was planned, in order: the tick, the step and the move the hands then set out to make. */
  plans: { tick: number; what: string; input: PlayerInput | "keep_keys"; why: string }[];
  /** Moves of the made-up player that no script exists for yet. */
  notScripted: string[];
}

/**
 * The lines that make one move with the hands, from where the things are now. Null: no script for it.
 * `laid`: the ids of the stacks his hands have been sent past his line in this hand, kept by the caller and added
 * to here (see WHOSE PILE below). Left out: any lying stack named stack.You.* inside the ring is taken as his.
 */
export const scriptFor = (c: ShowcaseConfig, port: TablePort, world: Readonly<World>, input: PlayerInput, fanInRight: boolean, laid?: string[]): ScriptStep[] | null => {
  const layout = port.layout(world);
  const all = port.playerCards(world);
  // New cards dealt to his row while his hand holds the rest: the fan goes down on the row and all of it is taken up again.
  const newOnes = all.filter((k) => k.inFan && k.heldBy === null && k.onFelt && !k.pastLine);
  const rowAt = (): [number, number] => {
    const places = newOnes.map((k) => port.shape(world, k.id)?.p ?? [0, 0, 0.4]);
    // a hand's breadth to the right of them, clear of the left hand at rest: the table lays a fan let go near his row in the row's own places
    return [places.reduce((s, at) => s + at[0], 0) / places.length + 0.08, places.reduce((s, at) => s + at[2], 0) / places.length + 0.03];
  };
  const lookFirst: ScriptStep[] =
    fanInRight && newOnes.length > 0
      ? [{ do: "put", hand: "right", at: rowAt() }, { do: "take", hand: "right", thing: FAN }, { do: "look", hand: "right" }]
      : fanInRight || !port.shape(world, FAN)
        ? []
        : [{ do: "take", hand: "right", thing: FAN }, { do: "look", hand: "right" }];
  // WHERE HIS BET IS LAID PAST HIS LINE: ONE PILE, LAID ON PURPOSE (the lead's B1776, 3, Dec 6, 2026: "no stack of a
  // bet ends resting on another unless it is laid as a pile on purpose ... the spots spaced by the stack's own
  // rectangle"). Before this the spots stood 45 to 50 mm apart, (0, 0.09) first, for stacks 134 by 63 mm.
  // MEASURED, hand.whole: a stack at (0, 0.09) lies 24 mm over the ranking card's near edge (z 0.0973), and on a
  // merge with the table's 0f884438 the stacks laid at (0, 0.09), (-0.05, 0.09) and (0.05, 0.09) ended at
  // (0, 0.079), (-0.050, 0.053) and (0.056, 0.077), the second one stack's height up on the first. Spaced by the
  // rectangle as it may be turned, four spots at most fit inside the ring his line's rule gives (the middle
  // within lineRadius less 35 mm of the centre), and the other men's money lies there too. So his bet is one
  // pile: where a stack of his lies past his line, the next is laid on it where it stands (the put's `on`);
  // where none lies, at the place nearest BET_AT where the stack's own rectangle, turned each way of BET_TURNS
  // about how the first stack lies, is BET_CLEAR_M from the outline of every thing on the table. Found once,
  // when the bet is planned; no call of the table's is made for it.
  // WHOSE PILE (the lead's B1806, 2, Dec 6, 2026: no man's stack into the player's pile). A stack's name outlives
  // its owner: the pot goes to its winner and stack.You.12 is Sal's from then on, anted by the table into the heap
  // at the centre. MEASURED, hand.whole seed 2, tick 7570: read by the name alone, his ante was laid at
  // (0.005, -0.025) three levels up on Sal's ante, 63.0 mm into two more stacks of the heap. So his pile is the
  // stacks his own hands were sent past his line in THIS hand (`laid`, the caller's), where they still lie.
  const pastHisLine = port
    .all(world)
    .filter((o) => o.kind === "stack" && o.where === "table" && (laid ? laid.includes(o.id) : o.id.startsWith("stack.You.")) && Math.hypot(o.p[0], o.p[2]) < layout.lineRadius - BET_INSIDE_M + 1e-6)
    // the top of the nearest pile to the bet's place
    .sort((a, b) => Math.hypot(a.p[0] - BET_AT[0]!, a.p[2] - BET_AT[1]!) - Math.hypot(b.p[0] - BET_AT[0]!, b.p[2] - BET_AT[1]!) || b.p[1] - a.p[1]);
  let pile: string | null = pastHisLine[0]?.id ?? null;
  let place: [number, number] | null = pastHisLine[0] ? [pastHisLine[0].p[0], pastHisLine[0].p[2]] : null;
  const spot = (id: string, but: ReadonlySet<string>): { at: [number, number]; on?: string } => {
    place ??= betPlace(c, world, port, layout.lineRadius, but, port.shape(world, id));
    const on = pile;
    pile = id;
    if (laid && !laid.includes(id)) laid.push(id);
    return on ? { at: place, on } : { at: place };
  };
  switch (input.do) {
    case "push_stacks": {
      const mine = port
        .playerMoney(world)
        .filter((m) => !m.pastLine)
        // the biggest first; of a pile, the one on top
        .sort((a, b) => b.units - a.units || b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1));
      let need = input.stacks;
      const picks: string[] = [];
      for (const m of mine) {
        if (need <= 0) break;
        if (m.units > need) continue;
        picks.push(m.id);
        need -= m.units;
      }
      // not enough small money for the exact count: the smallest thing that covers the rest (too many are slid back)
      if (need > 0) {
        const cover = mine.filter((m) => m.units > need && !picks.includes(m.id)).sort((a, b) => a.units - b.units)[0];
        if (cover) picks.push(cover.id);
      }
      const out: ScriptStep[] = [];
      // EACH STACK GOES FROM WHERE IT LIES STRAIGHT OVER HIS LINE; NOTHING IS GATHERED ON HIS SIDE FIRST (the lead's
      // B1747, 2 and 3, Dec 6, 2026: "The hand gathers at a free place", "clear of the house card and of the fan's
      // row by 3 mm or more with the widest stack's outline"). Before this he laid all but one in a small pile
      // short of the line and slid them over from there. MEASURED, hand.whole, seeds 5 and 9: a stack is 134 by
      // 63 mm from above (the port's flatHalf), the pile's place was searched with a circle of its smaller half
      // and came out (-0.090, 0.340), where a stack lies 21.5 mm over the house card and 13.2 mm inside his own
      // row of cards; on a merge with the table's 3b5b7123 (no thing ends on the house card) each stack laid
      // there slid 22.2 to 24.7 mm after the let-go. Searched again with the stack's own rectangle, turned 5
      // degrees either way of how each stack lies, wholly on the felt and 5 mm clear of every thing's outline, of
      // his row and of his line: no place within 450 mm of the old one where the laying hand has the room the
      // search asked before; without that room the nearest is 329 mm off on seed 5, at (0.215, 0.140), past the
      // house card on the right, and 202 mm off on seed 9, at (-0.230, 0.080): no one set place, and none nearer
      // the line than his own piles. THE REASON GIVEN FOR GATHERING DOES NOT HOLD: straight from his piles the
      // game reads the bet whole (seed 5: one raise of 4 stacks, $40) and 337 ticks sooner (tick 6646 against
      // 6983), with no line of the night started or dropped before the bet's end.
      const all = new Set(picks);
      for (const id of picks) out.push({ do: "take", hand: "left", thing: id }, { do: "put", hand: "left", ...spot(id, all) });
      return out.length ? [...(newOnes.length > 0 ? lookFirst : []), ...out, { do: "rest", hand: "left" }] : null;
    }
    case "knock":
      return [...(newOnes.length > 0 ? lookFirst : []), { do: "knock", hand: "left" }, { do: "rest", hand: "left" }];
    case "cards_past_line": {
      if (input.cards.length === 0) return [...lookFirst, { do: "put", hand: "right", at: [0, 0.06] }, { do: "rest", hand: "right" }];
      const out: ScriptStep[] = [...lookFirst];
      // cards of his that already lie past the line on their own (slid over before, and refused): those he no longer wants come back to his side
      const lying = all.filter((k) => !k.inFan && k.onFelt && k.pastLine && k.heldBy === null);
      lying.filter((k) => !input.cards.includes(k.place)).forEach((k, i) => out.push({ do: "take", hand: "left", thing: k.id }, { do: "put", hand: "left", at: [-0.13 + 0.07 * i, 0.3] }));
      input.cards
        .filter((place) => !lying.some((k) => k.place === place))
        .forEach((place, i) => out.push({ do: "pull", hand: "left", card: place }, { do: "put", hand: "left", at: [-0.07 + 0.045 * i, lying.length > 0 ? 0.03 : 0.085] }));
      return [...out, { do: "rest", hand: "left" }];
    }
    case "show":
      return [...lookFirst, { do: "show", hand: "right", seconds: c.game.commitSeconds + 0.6 }, { do: "look", hand: "right" }];
    case "stake_keys": {
      const keys = port.all(world).find((s) => s.kind === "keys");
      return keys ? [{ do: "take", hand: "left", thing: keys.id }, { do: "put", hand: "left", at: [0, 0.1] }, { do: "rest", hand: "left" }] : null;
    }
    case "leave":
      return [{ do: "watch", up: true }, { do: "press", item: "watch", seconds: 0.2 }, { do: "press", item: "leave", seconds: 1.3 }, { do: "rest", hand: "right" }, { do: "watch", up: false }];
    default:
      return null;
  }
};

/** His bet's place past his line (planStep, spot): where it is wanted, how far inside his line, how it is searched, metres. */
const BET_AT = [0, 0.04];
const BET_INSIDE_M = 0.035;
const BET_STEP_M = 0.005;
const BET_FAR_M = 0.12;
const BET_CLEAR_M = 0.005;
const BET_NEAR_M = 0.45;
const BET_STACK_M = [0.067, 0.0315];
const BET_TURNS = [-0.1745, 0, 0.1745, 0.3491];
/** The hand that lays his bet (scriptFor, push_stacks). */
const BET_HAND = "left" as const;
type Flat2 = [number, number];
const cornersAt = (x: number, z: number, ax: readonly number[], az: readonly number[], half: readonly number[]): Flat2[] =>
  ([[1, 1], [1, -1], [-1, -1], [-1, 1]] as Flat2[]).map(([a, b]): Flat2 => [x + a * half[0]! * ax[0]! + b * half[1]! * az[0]!, z + a * half[0]! * ax[2]! + b * half[1]! * az[2]!]);
const segOff = (p: Flat2, a: Flat2, b: Flat2): number => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
};
/** Whether the point lies in the convex outline. */
const inOutline = (p: Flat2, P: Flat2[]): boolean => {
  let side = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[i]!;
    const b = P[(i + 1) % P.length]!;
    const c = Math.sign((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
    if (c === 0) continue;
    if (side === 0) side = c;
    else if (c !== side) return false;
  }
  return true;
};
/** How far apart two convex outlines are (0: they touch or one lies into the other). */
const outlinesOff = (A: Flat2[], B: Flat2[]): number => {
  if (A.some((p) => inOutline(p, B)) || B.some((p) => inOutline(p, A))) return 0;
  const turn = (p: Flat2, q: Flat2, r: Flat2): number => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  let d = Infinity;
  for (let i = 0; i < A.length; i++)
    for (let j = 0; j < B.length; j++) {
      const a0 = A[i]!;
      const a1 = A[(i + 1) % A.length]!;
      const b0 = B[j]!;
      const b1 = B[(j + 1) % B.length]!;
      // two sides that cross: the outlines lie into each other with no corner of one inside the other
      if (turn(a0, a1, b0) !== turn(a0, a1, b1) && turn(b0, b1, a0) !== turn(b0, b1, a1)) return 0;
      d = Math.min(d, segOff(a0, b0, b1), segOff(a1, b0, b1), segOff(b0, a0, a1), segOff(b1, a0, a1));
    }
  return d;
};
/** How far a round thing's circle is from a convex outline (0: it touches or lies into it). */
const roundOff = (c: Flat2, r: number, P: Flat2[]): number => {
  if (inOutline(c, P)) return 0;
  let d = Infinity;
  for (let i = 0; i < P.length; i++) d = Math.min(d, segOff(c, P[i]!, P[(i + 1) % P.length]!));
  return Math.max(0, d - r);
};
/**
 * The turns about the up axis, radians, the bet's place is searched in for `stack` at (x, z) on the felt: the stack's
 * own rectangle is tried at each (betPlace). A turn is that of the stack's own x axis, atan2(-x.z, x.x).
 * Read by tests/hands.betturn.test.ts beside the turn the stack then lies at.
 *
 * THE TURNS ARE ABOUT HOW THE LAYING HAND HAS THE STACK AT THAT PLACE, NOT HOW IT LIES IN HIS PILES (the lead's B5190,
 * Dec 9, 2026). The put lays a stack turned as the hand is: the left hand's carry pose at the place, its fingers
 * from the shoulder toward it, the stack in its grip (sources/scripted.ts, the put). MEASURED before this, hand.whole,
 * seeds 1987, 2, 5 and 9: searched about the stack's turn in his piles (-1.9 to 13.2 degrees), laid at -19.9 or
 * -19.8 at (110, 45) and (110, 40) mm: outside the searched turns on 7 first stacks of 7 by 8.0 to 23.0 degrees,
 * 2 of the 7 lying 3.4 mm from stack.Vince.12 where the search asks 5.
 */
export const betTurnsAt = (c: ShowcaseConfig, stack: ThingShape | null, x: number, z: number): number[] => {
  const lies = stack ? rot(qMul(carryPose(BET_HAND, c, stack, [x, stack.p[1], z]).q, gripFor(BET_HAND, stack).thingInHand.q), [1, 0, 0]) : [1, 0, 0];
  const yaw = Math.atan2(-lies[2]!, lies[0]!);
  return BET_TURNS.map((d) => yaw + d);
};
const betPlace = (c: ShowcaseConfig, world: Readonly<World>, port: TablePort, lineRadius: number, but: ReadonlySet<string>, stack: ThingShape | null): [number, number] => {
  // (only what lies within BET_NEAR_M of the centre can come near a place past his line)
  const things = port.all(world).filter((o) => o.where === "table" && !but.has(o.id) && Math.hypot(o.p[0], o.p[2]) < BET_NEAR_M);
  const outlines = things.filter((o) => o.flat).map((o) => cornersAt(o.p[0], o.p[2], rot(o.q, [1, 0, 0]), rot(o.q, [0, 0, 1]), [o.flatHalf?.[0] ?? o.radius, o.flatHalf?.[1] ?? o.halfLength ?? o.radius]));
  const rounds = things.filter((o) => !o.flat);
  const half = stack?.flatHalf ?? BET_STACK_M;
  const free = (x: number, z: number): boolean => {
    if (Math.hypot(x, z) > lineRadius - BET_INSIDE_M) return false;
    for (const turn of betTurnsAt(c, stack, x, z)) {
      const co = Math.cos(turn);
      const s = Math.sin(turn);
      const P = cornersAt(x, z, [co, 0, -s], [s, 0, co], half);
      if (!outlines.every((O) => outlinesOff(P, O) >= BET_CLEAR_M)) return false;
      if (!rounds.every((o) => roundOff([o.p[0], o.p[2]], o.radius, P) >= BET_CLEAR_M)) return false;
    }
    return true;
  };
  const wanted: [number, number] = [BET_AT[0]!, BET_AT[1]!];
  if (free(wanted[0], wanted[1])) return wanted;
  let best: [number, number] | null = null;
  let bestD = Infinity;
  const n = Math.round(BET_FAR_M / BET_STEP_M);
  for (let i = -n; i <= n; i++)
    for (let k = -n; k <= n; k++) {
      const d = Math.hypot(i, k) * BET_STEP_M;
      if (d > BET_FAR_M + 1e-9 || d >= bestD - 1e-9) continue;
      const x = wanted[0] + i * BET_STEP_M;
      const z = wanted[1] + k * BET_STEP_M;
      if (!free(x, z)) continue;
      best = [x, z];
      bestD = d;
    }
  return best ?? wanted;
};

/** The made-up player's hands by the night's own random, so a test over a whole night can ask what line is in play. */
const MADE = new WeakMap<object, ScriptedHands>();
export const handsDoing = (random: Random): ReturnType<ScriptedHands["doing"]> => MADE.get(random)?.doing() ?? null;

export const playerHands = (c: ShowcaseConfig, port: TablePort, random: Random, options: PlayerHandsOptions = {}): PlayerHands => {
  const inner = scriptedHands(c, port, random, [], options);
  MADE.set(random, inner);
  const n = gameNumbers(c);
  const player = madeUpNightPlayer(random, n);
  const commitTicks = ticksOf(n, n.commitSeconds);
  const plans: PlayerHands["plans"] = [];
  const notScripted: string[] = [];
  let s = { tick: -1, step: -1, tries: 0, input: null as PlayerInput | "keep_keys" | null, startTick: 0, given: false, idleSince: -1, lookedHand: -1, pile: { hand: -1, ids: [] as string[] } };

  const think = (world: Readonly<World>, tick: number) => {
    const game = world.game;
    const step = game.pending;
    const view = game.view;
    // a thing the hands system let go of (taken away at the end of a hand): the script's hand opens too
    if (inner.idle())
      for (const side of ["left", "right"] as const) {
        if (inner.holding(side) !== null && world.hands[side].holds === null && !port.shape(world, inner.holding(side)!)) inner.add([{ do: "drop", hand: side }, { do: "rest", hand: side }]);
      }
    if (!step || !view || view.nightOver || step.actor !== "You") return;
    const plan = (from: number) => {
      const made = player.plan(step, view, s.tries);
      const forced = options.override?.(step, view, s.tries);
      s.input = forced ?? made.input;
      // his thinking time; the commit time runs after the hands have let go
      s.startTick = from + Math.max(1, ticksOf(n, made.waitSeconds - (s.input === "keep_keys" || s.input.do === "show" ? 0 : n.commitSeconds)));
      s.given = false;
      s.idleSince = -1;
      plans.push({ tick, what: step.what, input: s.input, why: forced ? "the test's own move" : made.why });
    };
    if (s.step !== game.stepNumber) {
      s.step = game.stepNumber;
      s.tries = 0;
      plan(game.waitingSince);
    }
    if (s.input === null || s.input === "keep_keys") return;
    if (!s.given) {
      if (tick < s.startTick || !inner.idle()) return;
      // his pile is of one hand: a new hand starts with none
      if (s.pile.hand !== view.handNumber) s.pile = { hand: view.handNumber, ids: [] };
      const lines = scriptFor(c, port, world, s.input, inner.holding("right") === FAN, s.pile.ids);
      if (!lines) notScripted.push(`${tick}: ${JSON.stringify(s.input)}`);
      else {
        // he looks at his cards before his first move with them in front of him
        const first = lines[0];
        const takesFan = first !== undefined && first.do === "take" && first.thing === FAN;
        const looks: ScriptStep[] = !takesFan && s.lookedHand !== view.handNumber && inner.holding("right") !== FAN && port.shape(world, FAN) && s.input.do !== "cards_past_line" && s.input.do !== "show" ? [{ do: "take", hand: "right", thing: FAN }, { do: "look", hand: "right" }] : [];
        if (port.shape(world, FAN)) s.lookedHand = view.handNumber;
        inner.add([...looks, ...lines]);
      }
      s.given = true;
      return;
    }
    // given, and the wait is still the same one: once the hands are done and the commit time is well over, it was not counted
    if (!inner.idle()) {
      s.idleSince = -1;
      return;
    }
    if (s.idleSince < 0) s.idleSince = tick;
    if (tick - s.idleSince > commitTicks + 20) {
      s.tries++;
      if (s.tries > 20) throw new Error(`The scripted player's hands were refused 20 times in a row at ${step.what} (seed ${world.seed}, tick ${tick}).`);
      plan(tick);
    }
  };

  return {
    ...inner,
    name: "scripted",
    plans,
    notScripted,
    at(tick: number, world: Readonly<World>): Inputs {
      while (s.tick < tick) {
        s.tick++;
        think(world, s.tick);
      }
      return inner.at(tick, world);
    },
    save: () => JSON.parse(JSON.stringify({ s, inner: inner.save() })),
    load(state: unknown) {
      const copy = JSON.parse(JSON.stringify(state)) as { s: typeof s; inner: unknown };
      s = { ...copy.s, pile: copy.s.pile ?? { hand: -1, ids: [] } };
      inner.load(copy.inner);
    },
  };
};

/**
 * The made-up player at the table with real hands: while world.hands.autoplay is on, the inputs of a tick
 * are the scripted player's (`player`, from playerHands); while it is off, they are `other`'s (the page's
 * mouse hands, tracked hands or controllers). Turned on in the middle of a night, he starts from the
 * step the game is waiting on at that tick.
 */
export const autoplayHands = (player: PlayerHands, other: InputSource): InputSource => ({
  name: "scripted",
  at: (tick: number, world: Readonly<World>): Inputs => (world.hands.autoplay ? player.at(tick, world) : other.at(tick, world)),
});
