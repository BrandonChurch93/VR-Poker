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
import { rot } from "./math";
import type { TablePort, ThingShape } from "./port";
import { shoulderOf } from "./sleeve";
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

/** The lines that make one move with the hands, from where the things are now. Null: no script for it. */
export const scriptFor = (c: ShowcaseConfig, port: TablePort, world: Readonly<World>, input: PlayerInput, fanInRight: boolean): ScriptStep[] | null => {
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
  // free spots past the line, on the player's side of the centre
  const taken = port
    .playerMoney(world)
    .filter((m) => m.pastLine)
    .map((m) => [m.p[0], m.p[2]] as [number, number]);
  const spot = (): [number, number] => {
    for (const z of [0.09, 0.045, 0, -0.045])
      for (const x of [0, -0.05, 0.05, -0.1, 0.1]) {
        if (Math.hypot(x, z) > layout.lineRadius - 0.035) continue;
        if (taken.some((t) => Math.hypot(t[0] - x, t[1] - z) < 0.045)) continue;
        taken.push([x, z]);
        return [x, z];
      }
    return [0, 0.02];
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
      // More than one thing: a reach back to his pile for each would take longer than the commit time, and
      // the first stack would be read as a bet of its own. So he gathers them first in one small pile just
      // short of the line (nothing is counted there), then slides them over one after the other from there.
      // THE PLACE IS ONE WHERE NOTHING LIES OR STANDS (the lead's B1658, 4 a, and B1545, 3). MEASURED before this,
      // seeds 5 and 9 of the made-up night: the place as written, (-0.1, 0.235), is 68.6 mm from the middle of the
      // ashtray at its home (-0.15, 0.188), whose radius is 69 mm; the stacks were laid on its rim, no pose of the
      // hand was clear of it there, and the laid stacks shoved it, to (-0.227, 0.227) by tick 9641. The table's own
      // call (freePlaceNear, the table's 2380c62a) answers (-0.1155, 0.0808) for that place, 155 mm off and past
      // his line, where a stack is counted: so the place is read here, the nearest to the one written, on a grid
      // of GATHER_STEP_M, that is short of his line by the stack's half and GATHER_CLEAR_M, that far clear of the
      // outline of every thing on the table (a round thing's radius, a flat thing's own rectangle as the port
      // says it), and where the hand that lays it, taken as the line from GATHER_HAND_M[0] past the place to
      // GATHER_HAND_M[1] back from it toward the left shoulder, is GATHER_BESIDE_M from the outline of every thing
      // that stands and GATHER_OFF_FACE_M from the house card's. MEASURED on the way here, neither committed:
      // with the stack's own room only (20 mm more of a standing thing) the knuckles were 6.8 mm inside the bar's
      // reach of his roll and the finger ends 1.1 mm inside the ashtray's; with the things' radii alone the place
      // was (-0.040, 0.260), on the corner of the house card (0.19 m wide, its radius reads 0.0625), a finger
      // touched its face, the card opened (src/shop/touch.ts reads a touch of the closed card as a pick) and Sal
      // said G1.01 on seeds 5 and 9, two lines that were not said before.
      const staged = picks.slice(0, -1);
      const wanted: [number, number] = [-0.1, layout.lineRadius + 0.075];
      const gather = staged.length > 0 ? gatherPlace(world, port, wanted, layout.lineRadius, new Set(picks), shoulderOf("left", c)) : wanted;
      for (const id of staged) out.push({ do: "take", hand: "left", thing: id }, { do: "put", hand: "left", at: gather });
      if (picks.length > 0) out.push({ do: "take", hand: "left", thing: picks[picks.length - 1] }, { do: "put", hand: "left", at: spot() });
      // the gathered pile, from its top down
      for (const id of [...staged].reverse()) out.push({ do: "take", hand: "left", thing: id }, { do: "put", hand: "left", at: spot() });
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

/** The gathered pile's place (planStep, push_stacks): how fine it is searched, how far, and how clear it is, metres. */
const GATHER_STEP_M = 0.005;
const GATHER_FAR_M = 0.15;
const GATHER_CLEAR_M = 0.005;
const GATHER_HAND_M = [-0.05, 0.14];
const GATHER_BESIDE_M = 0.055;
const GATHER_OFF_FACE_M = 0.04;
const GATHER_STACK_M = 0.0315;
const gatherPlace = (world: Readonly<World>, port: TablePort, wanted: [number, number], lineRadius: number, but: ReadonlySet<string>, shoulder: readonly number[]): [number, number] => {
  const things = port.all(world).filter((o) => o.where === "table" && !but.has(o.id));
  // how far a point on the felt is from a thing's outline (0 inside it)
  const off = (o: ThingShape, x: number, z: number): number => {
    if (!o.flat) return Math.max(0, Math.hypot(o.p[0] - x, o.p[2] - z) - o.radius);
    const ax = rot(o.q, [1, 0, 0]);
    const az = rot(o.q, [0, 0, 1]);
    const lx = Math.abs((x - o.p[0]) * ax[0] + (z - o.p[2]) * ax[2]) - (o.flatHalf?.[0] ?? o.radius);
    const lz = Math.abs((x - o.p[0]) * az[0] + (z - o.p[2]) * az[2]) - (o.flatHalf?.[1] ?? o.halfLength ?? o.radius);
    return Math.hypot(Math.max(0, lx), Math.max(0, lz));
  };
  const hand = things.filter((o) => !o.flat || o.kind === "house_card");
  const len = GATHER_HAND_M[1] - GATHER_HAND_M[0];
  const cuts = Math.ceil(len / GATHER_STEP_M);
  const free = (x: number, z: number): boolean => {
    if (z <= 0 || Math.hypot(x, z) < lineRadius + GATHER_STACK_M + GATHER_CLEAR_M) return false;
    if (!things.every((o) => off(o, x, z) >= GATHER_STACK_M + GATHER_CLEAR_M)) return false;
    const far = Math.hypot(shoulder[0]! - x, shoulder[2]! - z);
    const u = far > 1e-6 ? [(shoulder[0]! - x) / far, (shoulder[2]! - z) / far] : [0, 1];
    for (let i = 0; i <= cuts; i++) {
      const t = GATHER_HAND_M[0]! + (len * i) / cuts;
      const hx = x + u[0]! * t;
      const hz = z + u[1]! * t;
      if (!hand.every((o) => off(o, hx, hz) >= (o.flat ? GATHER_OFF_FACE_M : GATHER_BESIDE_M))) return false;
    }
    return true;
  };
  if (free(wanted[0], wanted[1])) return wanted;
  let best: [number, number] | null = null;
  let bestD = Infinity;
  const n = Math.round(GATHER_FAR_M / GATHER_STEP_M);
  for (let i = -n; i <= n; i++)
    for (let k = -n; k <= n; k++) {
      const d = Math.hypot(i, k) * GATHER_STEP_M;
      if (d > GATHER_FAR_M + 1e-9 || d >= bestD - 1e-9) continue;
      const x = wanted[0] + i * GATHER_STEP_M;
      const z = wanted[1] + k * GATHER_STEP_M;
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
  let s = { tick: -1, step: -1, tries: 0, input: null as PlayerInput | "keep_keys" | null, startTick: 0, given: false, idleSince: -1, lookedHand: -1 };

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
      const lines = scriptFor(c, port, world, s.input, inner.holding("right") === FAN);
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
      s = copy.s;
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
