// A knock or a take (ruling B357, part B; kit/02-SUBJECT.md, Check: the player "knocks on the table with knuckles or
// fingertips"; kit/03-METHOD.md: "A move is forgiving"). A fist that comes down on the felt beside a thing is a knock
// and takes nothing; a hand that closes on a thing takes it. Both hold at the same spot, 28 mm from the edge of the
// player's own glass, and beside his cards, the house card and his roll. The hand is brought in over real ticks at a
// reach's own speed. The whole grid of spots is measured by pipeline/look/bench/hands_tools/knock_grid.ts.
//
// And the knock that is the player's MOVE (rulings B360 point 3 and B376; src/core/CONTRACT.md, the move reader):
// a strike on bare felt or rail is his knock when the hand comes up again, 2 cm above what it struck within half a
// second, having taken nothing, closed on nothing and touched none of his cards. The move goes out on the tick of the
// lift, a fist's as an open hand's. A hand that strikes and stays down, or that was reaching for his chips, his cards
// or his glass, sends none. What tells a tap from a reach is what the hand does next.
// Seed: the engine 14. No random stream is read.
import { describe, expect, it } from "vitest";
import { setPictureTOnce } from "./hands.helpers";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { stillInputs, type FiveFingers, type HandInput, type HandSide, type Inputs, type InputSource, type Pose, type Vec3 } from "../src/core/world";
import { Game } from "../src/game/game";
import { gripFor } from "../src/hands/grips";
import { dist, lerp, lerp3, qAxis, qConj, qMul, qSlerp, rot, sub } from "../src/hands/math";
import { movesSystem } from "../src/hands/moves";
import { CURLS, closedFor, graspPose, knockPose, reachTurn, restPose, type HandPose } from "../src/hands/poses";
import { HAND, handPoints } from "../src/hands/skeleton";
import { controllerHand, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { handsSystem, moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { FAN_ID, system as tableSystem } from "../src/scenes/table";
import { handsTuning } from "../src/hands/tuning";
import { LINE, TABLE } from "../src/scenes/table/layout";

const HEAD: Pose = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: [0, 0, 0, 1] };
const HZ = config.clock.tickHz;
const SECONDS_PER_METRE = (config.hands.motion.reachSecondsPerMetre[0] + config.hands.motion.reachSecondsPerMetre[1]) / 2;
/** The spot tests/hands.twohand.test.ts knocks on: 67 mm from the middle of the player's glass, 28 mm from its edge. */
const BESIDE_GLASS: Vec3 = [0.18, TABLE.feltY, 0.36];
/** That spot and two more beside the glass (36 and 32 mm from its edge) where the rule before B357 took the glass in every way of making the fist. */
const BESIDE_GLASS_SPOTS: Vec3[] = [BESIDE_GLASS, [0.17, TABLE.feltY, 0.36], [0.19, TABLE.feltY, 0.38]];
const HOVER = 0.06;
const INTO = -0.01;
const STRIKE_TICKS = 5;
const CLOSE_TICKS = 6;
/** Kept still this long at the end of a run, longer than the open hand's wait, so a late move is counted. */
const AFTER_TICKS = 30;
const LIFT_TICKS = Math.round(handsTuning.tapLiftSeconds * HZ);
const TIP = HAND.tipRadius;

type Shape = NonNullable<ReturnType<typeof tablePort.shape>>;
/** The test's own measure of a point over a thing on the table: a card by its sides, anything else by its round. */
const isOver = (sh: Shape, at: Vec3, pad: number): boolean => {
  if (sh.where !== "table") return false;
  if (!sh.flat) return Math.hypot(at[0] - sh.p[0], at[2] - sh.p[2]) <= sh.radius + pad;
  const off = rot(qConj(sh.q), sub(at, sh.p));
  return sh.halfLength !== undefined ? Math.abs(off[0]) <= sh.radius + pad && Math.abs(off[2]) <= sh.halfLength + pad : Math.hypot(off[0], off[2]) <= sh.radius + pad;
};
/** What is allowed round a thing for a strike to have landed on it: the knuckle's own radius beside a thing that stands up from the felt, nothing beside a card that lies flat on it. */
const padOf = (sh: Shape): number => (sh.flat && sh.p[1] - TABLE.feltY <= 0.002 ? 0 : TIP);
const copyOf = (sh: Shape): Shape => ({ ...sh, p: [sh.p[0], sh.p[1], sh.p[2]], q: [sh.q[0], sh.q[1], sh.q[2], sh.q[3]] });
const lyingCards = (world: Parameters<typeof tablePort.all>[0]): Shape[] => tablePort.playerCards(world).filter((c) => c.onFelt && c.heldBy === null).flatMap((c) => { const sh = tablePort.shape(world, c.id); return sh ? [copyOf(sh)] : []; });
/** The height of the given hand's lowest fingertip or knuckle over the felt, and its fingertips. */
const lowOf = (side: HandSide, hp: HandPose) => {
  const pts = handPoints(side, { p: hp.p, q: hp.q }, hp.pinch, hp.curl);
  return { low: Math.min(...[...pts.tips.slice(1), ...pts.knuckles].map((p) => p[1] - TIP - TABLE.feltY)), tips: pts.tips };
};
/** A strike as the test saw it, by its own measure of the table as it was when the hands were stepped. */
interface Struck { tick: number; at: Vec3; landedOn: string | null; /** what it landed on is a card lying flat (one of his, the house card, the ranking card) */ onPaper: boolean; tipOnCard: string | null; liftTick: number }

const toInput = (hp: HandPose): HandInput => ({ tracked: true, wrist: { p: [hp.p[0], hp.p[1], hp.p[2]], q: [hp.q[0], hp.q[1], hp.q[2], hp.q[3]] }, pinch: hp.pinch, curl: [...hp.curl] as FiveFingers, joints: null });
const mix = (a: FiveFingers, b: FiveFingers, t: number) => a.map((c, i) => lerp(c, b[i]!, t)) as FiveFingers;
const smooth = (t: number) => t * t * (3 - 2 * t);
const ticksFor = (a: Vec3, b: Vec3) => Math.max(8, Math.ceil(dist(a, b) * SECONDS_PER_METRE * HZ));

/** One hand at the table of picture T, the other at rest; the hand is given tick by tick. */
/** What the game is taken to wait for in the next seats made (null: no game, as in most of this file). The hands read it; they never judge a move. */
let GAME: { actor: "You" | "Sal"; toCallStacks: number } | null = null;
const withGame = <R>(game: typeof GAME, run: () => R): R => {
  GAME = game;
  try {
    return run();
  } finally {
    GAME = null;
  }
};

const seat = (side: HandSide, give: (hp: HandPose) => HandInput = toInput) => {
  const other: HandSide = side === "left" ? "right" : "left";
  const still = toInput(restPose(other, config));
  let mine = give(restPose(side, config));
  const base = stillInputs(0, config);
  const source: InputSource = { name: "scripted", at: (tick: number): Inputs => ({ ...base, tick, head: HEAD, hands: side === "left" ? { left: mine, right: still } : { left: still, right: mine }, presses: [] }) };
  const engine = createEngine({ seed: 14, config, systems: [handsSystem(tablePort), movesSystem(tablePort), tableSystem], source });
  setPictureTOnce(engine.world);
  if (GAME) {
    // No game system runs here, but the table also reads the view (including player.hasKeys).
    // Start with a complete view and set the two facts the hands read for this turn.
    engine.world.game.pending = { actor: GAME.actor, what: "turn" };
    engine.world.game.view = { ...new Game({ seed: engine.world.seed }).view(), turn: GAME.actor, toCallStacks: GAME.toCallStacks };
  }
  let knocks = 0;
  let tick = 0;
  /** The ticks (counted from the first step) on which the hand struck the felt, and on which the reader told a knock move. */
  const struckAt: number[] = [];
  const movesAt: number[] = [];
  /** The ticks on which world.hands.cardsTapped named this hand, and the ticks on which it named the other. */
  const tappedAt: number[] = [];
  const otherTappedAt: number[] = [];
  const strikes: Struck[] = [];
  const held = new Set<string>();
  const step = (hp: HandPose) => {
    mine = give(hp);
    // the table as the hands' step will find it
    const cards = lyingCards(engine.world);
    const things = [...cards, ...tablePort.all(engine.world).map(copyOf)];
    engine.step(1);
    tick++;
    const given = lowOf(side, hp);
    // the lift a waiting strike is owed: the given hand 2 cm above what it struck
    const sunk = Math.min(0, given.low);
    // a fist's folded fingers are not fingertips put on a card: the last three closed and the index in with them
    const last3 = (hp.curl[2] + hp.curl[3] + hp.curl[4]) / 3;
    const fisted = last3 >= handsTuning.grabFist && hp.curl[1] >= last3 - 0.25;
    const tipOn = () => fisted ? null : cards.find((c) => given.tips.some((tip) => tip[1] - TIP - TABLE.feltY - sunk <= handsTuning.tapTouchM && isOver(c, tip, 0)))?.id ?? null;
    for (const st of strikes) {
      if (st.liftTick >= 0) continue;
      // a fingertip on a card of his at any tick from the strike to the lift
      st.tipOnCard ??= tipOn();
      const rise = Math.hypot(st.at[0], st.at[2]) > TABLE.feltRadius ? TABLE.railRise : 0;
      if (tick > st.tick && given.low - rise >= handsTuning.tapLiftM) st.liftTick = tick;
    }
    for (const k of moreOf(engine.world).knocks) {
      if (k.side !== side) continue;
      knocks++;
      struckAt.push(tick);
      const landed = things.find((sh) => isOver(sh, k.at, padOf(sh)));
      strikes.push({ tick, at: k.at, landedOn: landed?.id ?? null, onPaper: landed !== undefined && padOf(landed) === 0, tipOnCard: tipOn(), liftTick: -1 });
    }
    for (const m of engine.world.hands.moves) if (m.do === "knock") movesAt.push(tick);
    if (engine.world.hands.cardsTapped === side) tappedAt.push(tick);
    else if (engine.world.hands.cardsTapped !== null) otherTappedAt.push(tick);
    const h = engine.world.hands[side].holds;
    if (h !== null) held.add(h);
  };
  /** Carries the hand from one pose to another over real ticks, eased at both ends; the fingers as `fingers` gives them. */
  const carry = (a: HandPose, b: HandPose, fingers: (i: number, n: number) => { pinch: number; curl: FiveFingers }, eased = true, n = ticksFor(a.p, b.p)) => {
    for (let i = 1; i <= n; i++) {
      const t = eased ? smooth(i / n) : i / n;
      step({ p: lerp3(a.p, b.p, t), q: qSlerp(a.q, b.q, t), ...fingers(i, n) });
    }
    return n;
  };
  return { engine, step, carry, knocks: () => knocks, struckAt, movesAt, tappedAt, otherTappedAt, strikes, held: () => [...held], holds: () => engine.world.hands[side].holds };
};

const OPEN = { pinch: 0, curl: CURLS.rest };
const FIST = { pinch: 0, curl: CURLS.knock };

/** A fist knock at a spot: `when` is where the fist is made. Returns the knocks heard and everything the hand ever held. */
const knockAt = (side: HandSide, spot: Vec3, when: "before" | "at" | "during", give?: (hp: HandPose) => HandInput) => {
  const s = seat(side, give);
  const rest = restPose(side, config);
  const above = knockPose(side, config, spot, HOVER);
  const hit = knockPose(side, config, spot, INTO);
  for (let i = 0; i < 12; i++) s.step(rest);
  if (when === "before") for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...rest, curl: mix(CURLS.rest, CURLS.knock, i / CLOSE_TICKS) });
  // on a low arc, the wrist turned to the knock two thirds of the way there (as the grid's measure carries it)
  const carried = ticksFor(rest.p, above.p);
  for (let i = 1; i <= carried; i++) {
    const p = lerp3(rest.p, above.p, smooth(i / carried));
    s.step({ p: [p[0], p[1] + 0.03 * Math.sin(Math.PI * (i / carried)), p[2]], q: qSlerp(rest.q, above.q, smooth(Math.min(1, (i / carried) * 1.5))), ...(when === "before" ? FIST : OPEN) });
  }
  if (when === "at") for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...above, curl: mix(CURLS.rest, CURLS.knock, i / CLOSE_TICKS) });
  // 7 cm in 5 ticks: 0.84 m/s
  s.carry({ ...above }, { ...hit }, (i, n) => (when === "during" ? { pinch: 0, curl: mix(CURLS.rest, CURLS.knock, i / n) } : FIST), false, STRIKE_TICKS);
  for (let i = 0; i < 6; i++) s.step({ ...hit, ...FIST });
  // lifted and kept there, so a move that came late would be counted too
  s.carry({ ...hit, ...FIST }, { ...above, ...FIST }, () => FIST, true, 8);
  for (let i = 0; i < AFTER_TICKS; i++) s.step({ ...above, ...FIST });
  return { knocks: s.knocks(), held: s.held(), carried, struckAt: s.struckAt, movesAt: s.movesAt, strikes: s.strikes };
};

/** One strike, and one knock move for it on the tick the hand came up again. */
const expectOneMoveOnTheLift = (k: { strikes: Struck[]; movesAt: number[] }, label: string) => {
  expect(k.strikes.length, `${label}: one strike`).toBe(1);
  const st = k.strikes[0]!;
  expect(st.liftTick - st.tick, `${label}: the hand came up within the time`).toBeLessThanOrEqual(LIFT_TICKS);
  expect(k.movesAt, `${label}: one knock move, on the tick of the lift`).toEqual([st.liftTick]);
  expect(st.liftTick, `${label}: after the strike`).toBeGreaterThan(st.tick);
};

/** A take on purpose from over a spot: up, across to over the thing, down to the wrist that takes it, and closed on it. */
const takeFrom = (side: HandSide, spot: Vec3, id: string, how: "stopThenClose" | "closeArriving" | "closeAsItLands") => {
  const s = seat(side);
  const rest = restPose(side, config);
  const above: HandPose = { ...knockPose(side, config, spot, HOVER), ...OPEN };
  for (let i = 0; i < 12; i++) s.step(rest);
  s.carry({ ...rest }, above, () => OPEN);
  const shape = tablePort.shape(s.engine.world, id)!;
  const grasp = graspPose(side, config, shape);
  const shut = closedFor(gripFor(side, shape));
  const closing = (t: number) => ({ pinch: lerp(0, shut.pinch, t), curl: mix(CURLS.rest, shut.curl, t) });
  const over: HandPose = { ...grasp, ...OPEN, p: [grasp.p[0], grasp.p[1] + 0.14, grasp.p[2]] };
  const up: HandPose = { ...above, p: [above.p[0], Math.max(above.p[1], over.p[1]), above.p[2]] };
  s.carry(above, up, () => OPEN);
  s.carry(up, over, () => OPEN);
  if (how === "stopThenClose") {
    s.carry(over, grasp, () => OPEN);
    for (let i = 0; i < 2; i++) s.step({ ...grasp, ...OPEN });
    for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...grasp, ...closing(i / CLOSE_TICKS) });
  } else if (how === "closeArriving") {
    s.carry(over, grasp, (i, n) => closing(Math.max(0, (i - (n - CLOSE_TICKS)) / CLOSE_TICKS)));
  } else {
    // down at the knock's own speed without slowing, and shut in one tick as it stops
    s.carry(over, grasp, (i, n) => (i < n ? OPEN : shut), false, 10);
  }
  for (let i = 0; i < 20; i++) s.step({ ...grasp, ...shut });
  return { holds: s.holds(), held: s.held() };
};

describe("a knock or a take", () => {
  it("the table of picture T is set once: one of each thing", () => {
    const s = seat("right");
    const ids = s.engine.world.things.list.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(s.engine.world.things.list.filter((t) => t.id === "glass.You").length).toBe(1);
  });

  it("a fist brought down on the felt beside the player's glass knocks and takes nothing, however the fist is made", () => {
    const glass = tablePort.shape(seat("right").engine.world, "glass.You")!;
    for (const spot of BESIDE_GLASS_SPOTS) {
      const gap = Math.hypot(glass.p[0] - spot[0], glass.p[2] - spot[2]) - glass.radius;
      expect(gap, "the spot is beside the glass, inside a hand's reach of it").toBeGreaterThan(0.02);
      expect(gap).toBeLessThan(0.042);
      for (const when of ["before", "at", "during"] as const) {
        const label = `${when} at ${spot[0]}, ${spot[2]}`;
        const k = knockAt("right", spot, when);
        expect(k.carried, `${label}: the hand is carried over real ticks`).toBeGreaterThanOrEqual(8);
        expect(k.held, `${label}: the fist took nothing on the way or at the spot`).toEqual([]);
        expect(k.knocks, `${label}: one knock`).toBe(1);
        expectOneMoveOnTheLift(k, label);
      }
    }
  });

  it("a controller's grip squeezed as the hand comes down beside the glass is a knock too", () => {
    // the squeeze curls the last three fingers and the index with them; no trigger
    const give = (hp: HandPose): HandInput => {
      const squeeze = Math.max(0, Math.min(1, ((hp.curl[2] + hp.curl[3] + hp.curl[4]) / 3 - 0.3) / 0.55));
      // the controller's grip place that gives this wrist
      const grip: Pose = { p: sub(hp.p, rot(hp.q, GRIP_TO_WRIST)), q: hp.q };
      return controllerHand("right", { grip, trigger: 0, squeeze }, toInput(hp));
    };
    const k = knockAt("right", BESIDE_GLASS, "during", give);
    expect(k.held).toEqual([]);
    expect(k.knocks).toBe(1);
  });

  it("a hand that closes on the glass from over the same spots takes it, stopped or still arriving", () => {
    for (const spot of BESIDE_GLASS_SPOTS) {
      for (const how of ["stopThenClose", "closeArriving", "closeAsItLands"] as const) {
        const label = `${how} from ${spot[0]}, ${spot[2]}`;
        const t = takeFrom("right", spot, "glass.You", how);
        expect(t.holds, `${label}: the hand holds the glass`).toBe("glass.You");
        expect(t.held, `${label}: and never held anything else`).toEqual(["glass.You"]);
      }
    }
  });

  it("beside the player's cards, the house card and his roll: the fist knocks, the hand that closes on the thing takes it", () => {
    const cases: Array<{ side: HandSide; spot: Vec3; id: string }> = [
      { side: "right", spot: [0.09, TABLE.feltY, 0.46], id: FAN_ID },
      { side: "left", spot: [-0.09, TABLE.feltY, 0.46], id: FAN_ID },
      { side: "right", spot: [0.09, TABLE.feltY, 0.34], id: "house_card" },
      { side: "left", spot: [-0.13, TABLE.feltY, 0.32], id: "roll.You.0" },
    ];
    for (const c of cases) {
      for (const when of ["before", "at", "during"] as const) {
        const k = knockAt(c.side, c.spot, when);
        expect(k.held, `${c.id} ${c.side} ${when}: the fist took nothing`).toEqual([]);
        expect(k.knocks, `${c.id} ${c.side} ${when}: one knock`).toBe(1);
        // the knock that is his move: one on the lift where the fist struck bare felt or a card lying flat, none where it struck a thing that stands
        if (k.strikes[0]!.landedOn === null || k.strikes[0]!.onPaper) expectOneMoveOnTheLift(k, `${c.id} ${c.side} ${when}`);
        else expect(k.movesAt, `${c.id} ${c.side} ${when}: the fist landed on ${k.strikes[0]!.landedOn}, no knock move`).toEqual([]);
      }
      for (const how of ["stopThenClose", "closeArriving", "closeAsItLands"] as const) {
        const t = takeFrom(c.side, c.spot, c.id, how);
        expect(t.holds, `${c.id} ${c.side} ${how}: the hand holds it`).toBe(c.id);
      }
    }
  });

  it("a fist that has struck the felt is spent: lifted and brought to the glass still shut, it takes nothing until it opens and closes", () => {
    const s = seat("right");
    const rest = restPose("right", config);
    const above = knockPose("right", config, BESIDE_GLASS, HOVER);
    const hit = knockPose("right", config, BESIDE_GLASS, INTO);
    for (let i = 0; i < 12; i++) s.step(rest);
    s.carry({ ...rest }, { ...above }, () => OPEN);
    s.carry({ ...above }, { ...hit }, () => FIST, false, STRIKE_TICKS);
    expect(s.knocks()).toBe(1);
    const glass = tablePort.shape(s.engine.world, "glass.You")!;
    const grasp = graspPose("right", config, glass);
    const over: HandPose = { ...grasp, ...FIST, p: [grasp.p[0], grasp.p[1] + 0.14, grasp.p[2]] };
    // within the quarter second in which a hand that has just closed may still take
    s.carry({ ...hit, ...FIST }, over, () => FIST, true, 5);
    s.carry(over, { ...grasp, ...FIST }, () => FIST, true, 6);
    for (let i = 0; i < 6; i++) s.step({ ...grasp, ...FIST });
    expect(s.held(), "the spent fist took nothing").toEqual([]);
    // opened and closed again on the glass where it now is
    for (let i = 0; i < 8; i++) s.step({ ...grasp, pinch: 0, curl: CURLS.open });
    const now = graspPose("right", config, tablePort.shape(s.engine.world, "glass.You")!);
    s.carry({ ...grasp, pinch: 0, curl: CURLS.open }, { ...now, pinch: 0, curl: CURLS.open }, () => ({ pinch: 0, curl: CURLS.open }));
    for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...now, pinch: 0, curl: mix(CURLS.open, CURLS.fist, i / CLOSE_TICKS) });
    for (let i = 0; i < 10; i++) s.step({ ...now, pinch: 0, curl: CURLS.fist });
    expect(s.holds()).toBe("glass.You");
  });
});

// ---- the knock that is the player's move (rulings B360 point 3 and B376) ----

/**
 * An open hand over a spot of the felt, its lowest fingertip or knuckle `above` metres over it (negative: pressed
 * into it). `roll` turns the hand about its fingers' own way, so its little-finger or its index side comes down first.
 */
const tapPose = (side: HandSide, at: Vec3, above: number, roll = 0): HandPose => {
  const down = reachTurn(side, config, at, "down", 0.15);
  const q = roll === 0 ? down : qMul(down, qAxis([0, 0, 1], roll));
  const pts = handPoints(side, { p: [0, 0, 0], q }, 0, CURLS.rest);
  let low = pts.tips[1]!;
  for (const p of [...pts.tips.slice(1), ...pts.knuckles]) if (p[1] < low[1]) low = p;
  return { p: [at[0] - low[0], TABLE.feltY + above + HAND.tipRadius - low[1], at[2] - low[2]], q, pinch: 0, curl: CURLS.rest };
};

type TapHand = "open" | "fist";
/** What the hand does after it struck: comes up again at once, stays on the felt, comes up `downTicks` later, or closes where it struck and then comes up. */
type TapWay = "lift" | "stay" | "late lift" | "closes at once";
const LATE_TICKS = LIFT_TICKS + 6;
const STAY_TICKS = 60;

/**
 * A hand brought down on a spot at the knock's own speed (7 cm in 5 ticks: 0.84 m/s), open or as a fist made at rest
 * half a second before. `downTicks` is how long it lies where it struck before it comes up.
 */
const tapAt = (side: HandSide, spot: Vec3, way: TapWay = "lift", hand: TapHand = "open", downTicks = way === "late lift" ? LATE_TICKS : 3, whileDown?: (world: ReturnType<typeof seat>["engine"]["world"]) => void) => {
  const s = seat(side);
  const rest = restPose(side, config);
  const fingers = hand === "open" ? OPEN : FIST;
  const above = hand === "open" ? tapPose(side, spot, HOVER) : knockPose(side, config, spot, HOVER);
  const hit = hand === "open" ? tapPose(side, spot, INTO) : knockPose(side, config, spot, INTO);
  for (let i = 0; i < 12; i++) s.step(rest);
  if (hand === "fist") {
    for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...rest, curl: mix(CURLS.rest, CURLS.knock, i / CLOSE_TICKS) });
    for (let i = 0; i < 30; i++) s.step({ ...rest, ...FIST });
  }
  s.carry({ ...rest, ...fingers }, { ...above, ...fingers }, () => fingers);
  s.carry({ ...above, ...fingers }, { ...hit, ...fingers }, () => fingers, false, STRIKE_TICKS);
  let after = fingers;
  if (way === "closes at once") {
    for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...hit, curl: mix(CURLS.rest, CURLS.fist, i / CLOSE_TICKS) });
    after = { pinch: 0, curl: CURLS.fist };
  } else for (let i = 0; i < (way === "stay" ? STAY_TICKS : downTicks); i++) {
    if (i === 1) whileDown?.(s.engine.world);
    s.step({ ...hit, ...fingers });
  }
  if (way !== "stay") {
    s.carry({ ...hit, ...after }, { ...above, ...after }, () => after, true, 8);
    for (let i = 0; i < AFTER_TICKS; i++) s.step({ ...above, ...after });
  }
  return { knocks: s.knocks(), struckAt: s.struckAt, movesAt: s.movesAt, tappedAt: s.tappedAt, otherTappedAt: s.otherTappedAt, strikes: s.strikes, held: s.held() };
};

/**
 * An open hand that strikes a spot at the knock's speed, slides along the felt to the thing nearest the spot and
 * closes on it 0.6 s after the strike.
 */
const slideThenClose = (side: HandSide, spot: Vec3) => {
  const s = seat(side);
  const rest = restPose(side, config);
  let near: { id: string; gap: number } | null = null;
  for (const t of tablePort.near(s.engine.world, spot, 0.3, side)) {
    const gap = Math.hypot(t.p[0] - spot[0], t.p[2] - spot[2]) - t.radius;
    if (!near || gap < near.gap) near = { id: t.id, gap };
  }
  const shape = near ? tablePort.shape(s.engine.world, near.id) : null;
  if (!shape) return null;
  const above = tapPose(side, spot, HOVER);
  const hit = tapPose(side, spot, INTO);
  const grasp = graspPose(side, config, shape);
  const shut = closedFor(gripFor(side, shape));
  // along the felt: the hand keeps the height it struck at until it is at the thing
  const at: HandPose = { ...grasp, p: [grasp.p[0], Math.min(hit.p[1], grasp.p[1]), grasp.p[2]], ...OPEN };
  for (let i = 0; i < 12; i++) s.step(rest);
  s.carry({ ...rest }, above, () => OPEN);
  s.carry(above, hit, () => OPEN, false, STRIKE_TICKS);
  s.carry(hit, at, () => OPEN, true, Math.round(0.6 * HZ) - CLOSE_TICKS);
  for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...at, pinch: lerp(0, shut.pinch, i / CLOSE_TICKS), curl: mix(CURLS.rest, shut.curl, i / CLOSE_TICKS) });
  for (let i = 0; i < 6; i++) s.step({ ...at, ...shut });
  const up: HandPose = { ...at, ...shut, p: [at.p[0], at.p[1] + HOVER, at.p[2]] };
  s.carry({ ...at, ...shut }, up, () => shut, true, 8);
  for (let i = 0; i < AFTER_TICKS; i++) s.step(up);
  return { thing: shape.id, struck: s.struckAt.length, moves: s.movesAt.length, holds: s.holds() };
};

/**
 * A spot of bare felt beside a card of his from which the open hand, pressed down, has a fingertip on the card: the
 * hand strikes the felt beside the fan and touches the card. Null when this table leaves no such spot.
 */
const besideCard = (world: Parameters<typeof tablePort.all>[0], side: HandSide, card: string): { at: Vec3; roll: number } | null => {
  const cards = lyingCards(world);
  const all = [...cards, ...tablePort.all(world)];
  const c = cards.find((x) => x.id === card);
  if (!c) return null;
  const found: { at: Vec3; roll: number; d: number }[] = [];
  for (const roll of [0, 0.2, -0.2, 0.35, -0.35]) {
    for (let dx = -0.12; dx <= 0.1201; dx += 0.01) {
      for (let dz = -0.12; dz <= 0.1201; dz += 0.01) {
        const at: Vec3 = [c.p[0] + dx, TABLE.feltY, c.p[2] + dz];
        if (Math.hypot(at[0], at[2]) > TABLE.feltRadius - 0.02) continue;
        if (all.some((sh) => isOver(sh, at, TIP + 0.004))) continue;
        const g = lowOf(side, tapPose(side, at, -0.005, roll));
        // a fingertip well on the card (4 mm inside its sides) and well down (1 mm inside the rule's height)
        if (g.tips.some((tip) => tip[1] - TIP - TABLE.feltY - Math.min(0, g.low) <= handsTuning.tapTouchM - 0.001 && isOver(c, tip, -0.004))) found.push({ at, roll, d: Math.hypot(dx, dz) });
      }
    }
  }
  found.sort((a, b) => Math.abs(a.roll) - Math.abs(b.roll) || a.d - b.d || a.at[0] - b.at[0] || a.at[2] - b.at[2]);
  return found[0] ? { at: found[0].at, roll: found[0].roll } : null;
};

/**
 * A reach at the knock's own speed for the thing nearest a spot: the open hand is carried over the spot, rises, goes
 * over the thing, comes down open without slowing (0.84 m/s), stops two ticks and closes on it.
 */
const reachFor = (side: HandSide, spot: Vec3) => {
  const s = seat(side);
  const rest = restPose(side, config);
  let near: { id: string; gap: number } | null = null;
  for (const t of tablePort.near(s.engine.world, spot, 0.3, side)) {
    const gap = Math.hypot(t.p[0] - spot[0], t.p[2] - spot[2]) - t.radius;
    if (!near || gap < near.gap) near = { id: t.id, gap };
  }
  if (!near) return null;
  const above: HandPose = { ...knockPose(side, config, spot, HOVER), ...OPEN };
  for (let i = 0; i < 12; i++) s.step(rest);
  s.carry({ ...rest }, above, () => OPEN);
  const shape = tablePort.shape(s.engine.world, near.id);
  if (!shape) return null;
  const grasp = graspPose(side, config, shape);
  const shut = closedFor(gripFor(side, shape));
  const over: HandPose = { ...grasp, ...OPEN, p: [grasp.p[0], grasp.p[1] + 0.14, grasp.p[2]] };
  const up: HandPose = { ...above, p: [above.p[0], Math.max(above.p[1], over.p[1]), above.p[2]] };
  s.carry(above, up, () => OPEN);
  s.carry(up, over, () => OPEN);
  s.carry(over, { ...grasp, ...OPEN }, () => OPEN, false, 10);
  for (let i = 0; i < 2; i++) s.step({ ...grasp, ...OPEN });
  for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...grasp, pinch: lerp(0, shut.pinch, i / CLOSE_TICKS), curl: mix(CURLS.rest, shut.curl, i / CLOSE_TICKS) });
  for (let i = 0; i < AFTER_TICKS; i++) s.step({ ...grasp, ...shut });
  return { thing: shape.id, kind: shape.kind, holds: s.holds(), knocks: s.knocks(), moves: s.movesAt.length };
};

/** The grid of pipeline/look/bench/hands_tools/knock_grid.ts: his two resting boxes, a spot every 2 cm, 128 a box. */
const GRID_X = [0.07, 0.09, 0.11, 0.13, 0.15, 0.17, 0.19, 0.21];
const GRID_Z = [0.3, 0.32, 0.34, 0.36, 0.38, 0.4, 0.42, 0.44, 0.46, 0.48, 0.5, 0.52, 0.54, 0.56, 0.58, 0.6];
/** A spot of bare felt in each resting box: on the felt (0.479 m from the middle, the felt ends at 0.517), 7 cm and more from every thing. */
const BARE_FELT: Record<HandSide, Vec3> = { left: [-0.19, TABLE.feltY, 0.44], right: [0.19, TABLE.feltY, 0.44] };

describe("the knock that is the player's move", () => {
  // The grid in four parts, so no part is near the test's time limit.
  for (const side of ["left", "right"] as const) {
    for (const [name, zs] of [["the near half", GRID_Z.slice(8)], ["the far half", GRID_Z.slice(0, 8)]] as const) {
      it(`an open hand reaching at the knock's speed for the thing nearest each spot sends no knock move: ${side} box, ${name}`, () => {
        const kinds = new Set<string>();
        let struck = 0;
        let spots = 0;
        for (const x of GRID_X) {
          for (const z of zs) {
            const r = reachFor(side, [side === "left" ? -x : x, TABLE.feltY, z]);
            if (!r) continue;
            spots++;
            kinds.add(r.kind);
            if (r.knocks > 0) struck++;
            expect(r.moves, `${side} ${x}, ${z}: reaching for ${r.thing} sent no knock move`).toBe(0);
          }
        }
        expect(spots).toBe(64);
        // the test stands for something: in these reaches the open hand does strike the felt on its way to the thing
        expect(struck, "reaches in which the hand struck the felt").toBeGreaterThan(10);
        expect(kinds.has("fan"), "his cards are among the things reached for").toBe(true);
      });
    }
  }

  it("a reach at the knock's speed for a stack of his, his cards, the house card, his roll and his glass sends no knock move", () => {
    // each thing is found where this table has it, so the test holds however the table is laid
    const look = seat("right").engine.world;
    const things = tablePort.near(look, [0, TABLE.feltY, 0.4], 0.6, "right");
    for (const kind of ["stack", "fan", "house_card", "roll", "glass"]) {
      const thing = things.find((t) => t.kind === kind);
      expect(thing, `a ${kind} of his is on the table`).toBeDefined();
      const r = reachFor(thing!.p[0] < 0 ? "left" : "right", [thing!.p[0], TABLE.feltY, thing!.p[2]])!;
      expect(r.kind, `the reach was for a ${kind}`).toBe(kind);
      expect(r.moves, `${r.thing}: no knock move`).toBe(0);
    }
  });

  // Every spot of the grid, the hand brought down and lifted again: one knock move wherever the strike landed on bare
  // felt or rail with no fingertip on a card of his, by the test's own measure of the table; none where it landed on a thing.
  const HALVES = [["the near half", GRID_Z.slice(8)], ["the far half", GRID_Z.slice(0, 8)]] as const;
  for (const hand of ["open", "fist"] as const) {
    for (const side of ["left", "right"] as const) {
      for (const [name, zs] of HALVES) {
        it(`${hand === "open" ? "an open hand tapped" : "a fist rapped"} and lifted sends exactly one knock move, on the lift, at every spot where it struck bare felt or rail: ${side} box, ${name}`, () => {
          let struck = 0;
          let bare = 0;
          for (const x of GRID_X) {
            for (const z of zs) {
              const label = `${hand} ${side} ${x}, ${z}`;
              const t = tapAt(side, [side === "left" ? -x : x, TABLE.feltY, z], "lift", hand);
              expect(t.held, `${label}: took nothing`).toEqual([]);
              if (t.strikes.length === 0) {
                expect(t.movesAt, `${label}: no strike, no move`).toEqual([]);
                continue;
              }
              struck++;
              const st = t.strikes[0]!;
              // a fist's rap on a card lying flat counts as on the felt (B390); an open hand's tap on one does not
              if ((st.landedOn === null && st.tipOnCard === null) || (hand === "fist" && st.onPaper)) {
                bare++;
                expectOneMoveOnTheLift(t, label);
              } else expect(t.movesAt, `${label}: landed on ${st.landedOn ?? `the felt with a fingertip on ${st.tipOnCard}`}, no knock move`).toEqual([]);
            }
          }
          // the test stands for something: most of each part is struck, and the bare spots are not a few
          expect(struck, "spots struck").toBeGreaterThanOrEqual(48);
          expect(bare, "spots where the strike landed on bare felt or rail").toBeGreaterThanOrEqual(name === "the near half" ? 40 : 12);
        });

        it(`${hand === "open" ? "an open hand" : "a fist"} that strikes and stays down sends none, at every spot: ${side} box, ${name}`, () => {
          let struck = 0;
          for (const x of GRID_X) {
            for (const z of zs) {
              const t = tapAt(side, [side === "left" ? -x : x, TABLE.feltY, z], "stay", hand);
              struck += t.strikes.length;
              expect(t.movesAt, `${hand} ${side} ${x}, ${z}: stayed down, no knock move`).toEqual([]);
            }
          }
          expect(struck, "spots struck").toBeGreaterThanOrEqual(48);
        });
      }
    }
  }

  it("an open hand tapped on bare felt sends exactly one knock move, on the tick it has come up 2 cm again", () => {
    for (const side of ["left", "right"] as const) {
      const spot = BARE_FELT[side];
      expect(Math.hypot(spot[0], spot[2]), "the spot is on the felt").toBeLessThan(TABLE.feltRadius);
      const t = tapAt(side, spot);
      expect(t.held).toEqual([]);
      expectOneMoveOnTheLift(t, side);
      // not on the strike, and not a fixed wait after it
      expect(t.movesAt[0]! - t.struckAt[0]!, `${side}: ticks from the strike to the move`).toBeGreaterThanOrEqual(4);
    }
  });

  it("a fist rapped on the same bare felt sends exactly one, on the lift and not on the strike", () => {
    for (const side of ["left", "right"] as const) {
      for (const when of ["before", "at", "during"] as const) {
        const k = knockAt(side, BARE_FELT[side], when);
        expectOneMoveOnTheLift(k, `${side} ${when}`);
      }
    }
  });

  it("the move follows the lift: a hand down longer comes later, and a lift later than the time sends none", () => {
    for (const hand of ["open", "fist"] as const) {
      for (const side of ["left", "right"] as const) {
        let inTime = 0;
        let late = 0;
        const delays = new Set<number>();
        for (let down = 3; down <= LIFT_TICKS + 4; down++) {
          const t = tapAt(side, BARE_FELT[side], "late lift", hand, down);
          expect(t.strikes.length, `${hand} ${side} down ${down}: one strike`).toBe(1);
          const st = t.strikes[0]!;
          expect(st.liftTick, `${hand} ${side} down ${down}: the hand did come up`).toBeGreaterThan(st.tick);
          if (st.liftTick - st.tick <= LIFT_TICKS) {
            inTime++;
            delays.add(st.liftTick - st.tick);
            expect(t.movesAt, `${hand} ${side} down ${down}: up after ${st.liftTick - st.tick} ticks, one move on that tick`).toEqual([st.liftTick]);
          } else {
            late++;
            expect(t.movesAt, `${hand} ${side} down ${down}: up after ${st.liftTick - st.tick} ticks, too late, no move`).toEqual([]);
          }
        }
        // both sides of the time were met, to the tick
        expect(delays.has(LIFT_TICKS), `${hand} ${side}: a lift on the last tick of the time was among them`).toBe(true);
        expect(inTime).toBeGreaterThan(10);
        expect(late).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("a hand lowered through the table to the lap sends none, open or fist; one that dips under the felt and comes back above it sends one", () => {
    for (const hand of ["open", "fist"] as const) {
      for (const side of ["left", "right"] as const) {
        for (const then of ["stays in the lap", "comes back late", "comes back in time"] as const) {
          const s = seat(side);
          const rest = restPose(side, config);
          const fingers = hand === "open" ? OPEN : FIST;
          const spot = BARE_FELT[side];
          const pose = (above: number): HandPose => ({ ...(hand === "open" ? tapPose(side, spot, above) : knockPose(side, config, spot, above)), ...fingers });
          const over = pose(HOVER);
          const depth = then === "comes back in time" ? -0.05 : -0.2;
          const under = pose(depth);
          for (let i = 0; i < 12; i++) s.step(rest);
          if (hand === "fist") for (let i = 1; i <= CLOSE_TICKS; i++) s.step({ ...rest, curl: mix(CURLS.rest, CURLS.knock, i / CLOSE_TICKS) });
          s.carry({ ...rest, ...fingers }, over, () => fingers);
          // straight down through the felt at the knock's speed (0.84 m/s), no stop at the surface
          s.carry(over, under, () => fingers, false, Math.round(((HOVER - depth) / 0.84) * HZ));
          const label = `${hand} ${side}, ${then}`;
          expect(s.struckAt.length, `${label}: the felt was struck on the way down`).toBe(1);
          if (then === "stays in the lap") {
            for (let i = 0; i < 90; i++) s.step(under);
            expect(s.movesAt, `${label}: no knock move`).toEqual([]);
            continue;
          }
          if (then === "comes back late") for (let i = 0; i < LIFT_TICKS; i++) s.step(under);
          s.carry(under, over, () => fingers, true, 10);
          for (let i = 0; i < AFTER_TICKS; i++) s.step(over);
          const st = s.strikes[0]!;
          if (then === "comes back late") expect(s.movesAt, `${label}: no knock move`).toEqual([]);
          else {
            expect(s.movesAt, `${label}: one move, on the tick the hand itself was 2 cm above the felt again`).toEqual([st.liftTick]);
            // while the hand was under the felt nothing was told, though the clay hand lay on it
            expect(st.liftTick - st.tick, `${label}: ticks under and coming back`).toBeGreaterThanOrEqual(6);
          }
        }
      }
    }
  });

  it("an open hand that strikes bare felt, closes there and then comes up was reaching: no knock move", () => {
    for (const side of ["left", "right"] as const) {
      const t = tapAt(side, BARE_FELT[side], "closes at once");
      expect(t.struckAt.length, `${side}: the felt was struck`).toBe(1);
      expect(t.strikes[0]!.liftTick - t.strikes[0]!.tick, `${side}: it came up within the time`).toBeLessThanOrEqual(LIFT_TICKS);
      expect(t.movesAt, `${side}: no knock move`).toEqual([]);
    }
  });

  for (const side of ["left", "right"] as const) {
    for (const [name, zs] of HALVES) {
      it(`an open hand that strikes, slides along the felt to the nearest thing and closes 0.6 s after the strike sends none: ${side} box, ${name}`, () => {
        let struck = 0;
        let took = 0;
        for (const x of GRID_X) {
          for (const z of zs) {
            const r = slideThenClose(side, [side === "left" ? -x : x, TABLE.feltY, z]);
            if (!r) continue;
            struck += r.struck;
            if (r.holds !== null) took++;
            expect(r.moves, `${side} ${x}, ${z}: slid to ${r.thing}, no knock move`).toBe(0);
          }
        }
        expect(struck, "spots struck").toBeGreaterThanOrEqual(48);
        expect(took, "slides that ended with a thing in the hand").toBeGreaterThan(20);
      });
    }
  }

  // B390, point 3 (i): a fist's rap that lands on a card lying flat, his own or the house card, counts as on the felt,
  // provided no card moved more than 2 mm between the strike and the lift. An open hand's tap there still sends none.
  describe("a fist's rap on a card lying flat", () => {
    const world0 = seat("right").engine.world;
    const papers: Shape[] = [...lyingCards(world0), ...tablePort.all(world0).map(copyOf).filter((sh) => sh.id === "house_card")];
    const sideFor = (sh: Shape): HandSide => (sh.p[0] < 0 ? "left" : "right");
    const on = (sh: Shape): Vec3 => [sh.p[0], TABLE.feltY, sh.p[2]];
    const shift = (id: string, dx: number) => (world: Parameters<typeof tablePort.all>[0]) => {
      const t = (world as unknown as { things: { list: Array<{ id: string; p: Vec3 }> } }).things.list.find((x) => x.id === id);
      expect(t, `${id} is on the table`).toBeDefined();
      t!.p = [t!.p[0] + dx, t!.p[1], t!.p[2]];
    };

    it("the table has his five lying cards and the house card", () => {
      expect(papers.map((sh) => sh.id).sort()).toEqual(["card.34", "card.38", "card.42", "card.46", "card.50", "house_card"]);
    });

    it("rapped on the middle of each of his five cards and of the house card and lifted: one knock move, on the lift", () => {
      for (const sh of papers) {
        const t = tapAt(sideFor(sh), on(sh), "lift", "fist");
        expect(t.strikes[0]?.landedOn, `${sh.id}: the rap landed on it`).toBe(sh.id);
        expect(t.strikes[0]?.onPaper, `${sh.id}: which lies flat`).toBe(true);
        expect(t.held, `${sh.id}: took nothing`).toEqual([]);
        expectOneMoveOnTheLift(t, `fist on ${sh.id}`);
      }
    });

    it("an open hand tapped on the same cards and lifted sends none", () => {
      for (const sh of papers) {
        const t = tapAt(sideFor(sh), on(sh), "lift", "open");
        expect(t.strikes.length, `${sh.id}: struck`).toBe(1);
        expect(t.movesAt, `open on ${sh.id}: no knock move`).toEqual([]);
      }
    });

    it("a fist that raps a card and stays down, or lifts late, sends none", () => {
      for (const sh of papers) {
        expect(tapAt(sideFor(sh), on(sh), "stay", "fist").movesAt, `${sh.id}: stays down`).toEqual([]);
        expect(tapAt(sideFor(sh), on(sh), "late lift", "fist").movesAt, `${sh.id}: lifts late`).toEqual([]);
      }
    });

    it("a card that moves more than 2 mm under the fist between the strike and the lift: none; 1 mm: one", () => {
      for (const sh of papers) {
        const moved = tapAt(sideFor(sh), on(sh), "lift", "fist", 3, shift(sh.id, 0.003));
        expect(moved.strikes[0]?.landedOn, `${sh.id}: the rap landed on it`).toBe(sh.id);
        expect(moved.movesAt, `${sh.id} moved 3 mm under the fist: no knock move`).toEqual([]);
        expectOneMoveOnTheLift(tapAt(sideFor(sh), on(sh), "lift", "fist", 3, shift(sh.id, 0.001)), `${sh.id} moved 1 mm`);
      }
      // another of his cards moved while the fist is down on one: none either
      const a = papers.find((sh) => sh.id === "card.34")!;
      expect(tapAt(sideFor(a), on(a), "lift", "fist", 3, shift("card.38", 0.003)).movesAt, "card.38 moved 3 mm while the fist was on card.34").toEqual([]);
    });

    // (his glass: "on the glass, none" in the test beside the glass, below)
    it("a fist's rap that lands on his roll still sends none", () => {
      for (const id of ["roll.You.0"]) {
        const sh = tablePort.all(world0).map(copyOf).find((x) => x.id === id)!;
        const t = tapAt(sideFor(sh), on(sh), "lift", "fist");
        expect(t.held, `${id}: took nothing`).toEqual([]);
        expect(t.strikes[0]?.landedOn, `${id}: the rap landed on it`).toBe(id);
        expect(t.strikes[0]?.onPaper, `${id}: which stands`).toBe(false);
        expect(t.movesAt, `fist on ${id}: no knock move`).toEqual([]);
      }
    });
  });

  it("an open hand tapped on the bare felt beside his glass sends one knock move, and so does a fist there; on the glass, none", () => {
    const t = tapAt("right", BESIDE_GLASS);
    expect(t.strikes[0]!.landedOn, "the strike landed on bare felt").toBeNull();
    expectOneMoveOnTheLift(t, "open, beside the glass");
    expectOneMoveOnTheLift(knockAt("right", BESIDE_GLASS, "at"), "fist, beside the glass");
    const glass = tablePort.near(seat("right").engine.world, [0.2, TABLE.feltY, 0.35], 0.4, "right").find((x) => x.kind === "glass")!;
    // on the felt just inside the glass's foot, on the player's side of it
    const onIt = tapAt("right", [glass.p[0], TABLE.feltY, glass.p[2] + glass.radius - 0.004]);
    expect(onIt.strikes.length, "the hand struck").toBe(1);
    expect(onIt.strikes[0]!.landedOn, "on the glass").toBe(glass.id);
    expect(onIt.movesAt).toEqual([]);
  });

  it("a touch on a card of his, or a slide of it past the line, sends no knock move, the hand landing on the card or on the felt beside it", () => {
    const look = seat("right").engine.world;
    const cards = tablePort.playerCards(look).filter((c) => c.onFelt && c.heldBy === null).map((c) => c.id);
    expect(cards.length).toBe(5);
    let struck = 0;
    let beside = 0;
    let onBareFelt = 0;
    for (const side of ["left", "right"] as const) {
      for (const card of cards) {
        for (const lands of ["on the card", "beside"] as const) {
          for (const what of ["touch", "slide"] as const) {
            for (const speed of ["fast", "slow"] as const) {
              const s = seat(side);
              const at = tablePort.shape(s.engine.world, card)!.p;
              const by = lands === "beside" ? besideCard(s.engine.world, side, card) : null;
              if (lands === "beside" && !by) continue;
              if (lands === "beside") beside++;
              const spot: Vec3 = by?.at ?? [at[0], TABLE.feltY, at[2]];
              const rest = restPose(side, config);
              const above = tapPose(side, spot, HOVER, by?.roll ?? 0);
              // a fingertip pressed on a card is read some millimetres into the felt by a tracked hand
              const on = tapPose(side, spot, -0.005, by?.roll ?? 0);
              for (let i = 0; i < 12; i++) s.step(rest);
              s.carry({ ...rest }, above, () => OPEN);
              if (speed === "fast") s.carry(above, on, () => OPEN, false, STRIKE_TICKS);
              else s.carry(above, on, () => OPEN);
              for (let i = 0; i < 6; i++) s.step(on);
              let last = on;
              if (what === "slide") {
                // straight toward the middle of the table, to 6 cm inside the line
                const k = (LINE.radius - 0.06) / Math.hypot(spot[0], spot[2]);
                const there: HandPose = { ...on, p: [on.p[0] + spot[0] * (k - 1), on.p[1], on.p[2] + spot[2] * (k - 1)] };
                s.carry(on, there, () => OPEN);
                for (let i = 0; i < 6; i++) s.step(there);
                last = there;
              }
              s.carry(last, { ...last, p: [last.p[0], last.p[1] + HOVER, last.p[2]] }, () => OPEN, true, 8);
              for (let i = 0; i < AFTER_TICKS; i++) s.step({ ...last, p: [last.p[0], last.p[1] + HOVER, last.p[2]] });
              struck += s.struckAt.length;
              if (lands === "beside" && s.strikes.some((st) => st.landedOn === null)) onBareFelt++;
              expect(s.movesAt, `${side} ${card} ${what} ${speed}, the hand landing ${lands}: no knock move`).toEqual([]);
            }
          }
        }
      }
    }
    expect(struck, "the fingertips did strike the felt in these touches").toBeGreaterThanOrEqual(60);
    // the table leaves room beside the cards for such a touch, and there the strike itself was on bare felt
    expect(beside, "touches and slides with the hand landing beside the card").toBeGreaterThanOrEqual(16);
    expect(onBareFelt, "of those, strikes that landed on bare felt").toBeGreaterThanOrEqual(8);
  });
});

// The lead's ruling B399, point 3: an open hand's tap on his own lying cards sends no move. When a check would be
// legal the hands say so for one tick in world.hands.cardsTapped, so the words in the world can tell him to knock
// on the felt.
describe("an open hand's tap on his own lying cards", () => {
  const CHECK = { actor: "You", toCallStacks: 0 } as const;
  const sideSpots = (side: HandSide): Vec3[] => GRID_X.flatMap((x) => GRID_Z.map((z): Vec3 => [side === "left" ? -x : x, TABLE.feltY, z]));
  /** The grid's spots at which an open hand's tap lands on one of his lying cards (found with no game: the table is the same). */
  const onHisCards = (side: HandSide): Vec3[] => {
    const lying = lyingCards(seat(side).engine.world);
    const cards = new Set(lying.map((c) => c.id));
    // only the spots within 10 cm of a card's middle are tried: no tap farther off can land on one
    const near = sideSpots(side).filter((spot) => lying.some((c) => Math.hypot(c.p[0] - spot[0], c.p[2] - spot[2]) <= 0.1));
    return near.filter((spot) => {
      const st = tapAt(side, spot).strikes[0];
      return st !== undefined && st.landedOn !== null && cards.has(st.landedOn);
    });
  };
  // A filtered run must not depend on another test having measured the grid first.
  const measured: Partial<Record<HandSide, Vec3[]>> = {};
  const spotsFor = (side: HandSide) => (measured[side] ??= onHisCards(side));

  for (const side of ["left", "right"] as const) {
    it(`while a check would be legal, names the hand for one tick, on the lift, and sends no move: every spot of the ${side} box that lands on a card of his`, () => {
      const spots = spotsFor(side);
      expect(spots.length, `${side}: spots of the grid on his cards`).toBe(25);
      for (const spot of spots) {
        const label = `${side} ${spot[0]}, ${spot[2]}`;
        const r = withGame(CHECK, () => tapAt(side, spot));
        expect(r.strikes.length, `${label}: one strike`).toBe(1);
        expect(r.movesAt, `${label}: no knock move`).toEqual([]);
        expect(r.tappedAt, `${label}: named for one tick, the tick it came up again`).toEqual([r.strikes[0]!.liftTick]);
        expect(r.otherTappedAt, `${label}: the other hand is never named`).toEqual([]);
      }
    });
  }

  it("raises nothing while no check is legal: a bet to answer, another man's turn, no turn at all", () => {
    let runs = 0;
    for (const side of ["left", "right"] as const) {
      const spots = spotsFor(side);
      expect(spots.length).toBe(25);
      for (const game of [{ actor: "You", toCallStacks: 1 }, { actor: "Sal", toCallStacks: 0 }, null] as const) {
        for (const spot of spots) {
          const r = withGame(game, () => tapAt(side, spot));
          runs++;
          expect(r.strikes.length).toBe(1);
          expect([r.movesAt, r.tappedAt, r.otherTappedAt], `${side} ${spot[0]}, ${spot[2]}, ${JSON.stringify(game)}: no move and nothing raised`).toEqual([[], [], []]);
        }
      }
    }
    expect(runs).toBe(150);
  });

  it("a touch (the hand set down on a card for 6 ticks and lifted) is the same movement: named once while a check is legal, never while it is not; a slide past the line is never named", () => {
    const look = seat("right").engine.world;
    const cards = lyingCards(look).map((c) => c.id);
    expect(cards.length).toBe(5);
    const run = (side: HandSide, card: string, what: "touch" | "slide") => {
      const s = seat(side);
      const at = tablePort.shape(s.engine.world, card)!.p;
      const spot: Vec3 = [at[0], TABLE.feltY, at[2]];
      const rest = restPose(side, config);
      const above = tapPose(side, spot, HOVER);
      const on = tapPose(side, spot, -0.005);
      for (let i = 0; i < 12; i++) s.step(rest);
      s.carry({ ...rest }, above, () => OPEN);
      s.carry(above, on, () => OPEN, false, STRIKE_TICKS);
      for (let i = 0; i < 6; i++) s.step(on);
      let last = on;
      if (what === "slide") {
        const k = (LINE.radius - 0.06) / Math.hypot(spot[0], spot[2]);
        const there: HandPose = { ...on, p: [on.p[0] + spot[0] * (k - 1), on.p[1], on.p[2] + spot[2] * (k - 1)] };
        s.carry(on, there, () => OPEN);
        for (let i = 0; i < 6; i++) s.step(there);
        last = there;
      }
      s.carry(last, { ...last, p: [last.p[0], last.p[1] + HOVER, last.p[2]] }, () => OPEN, true, 8);
      for (let i = 0; i < AFTER_TICKS; i++) s.step({ ...last, p: [last.p[0], last.p[1] + HOVER, last.p[2]] });
      return s;
    };
    let touches = 0;
    for (const side of ["left", "right"] as const) {
      for (const card of cards) {
        const legal = withGame(CHECK, () => run(side, card, "touch"));
        expect(legal.struckAt.length, `${side} ${card}: the touch struck`).toBe(1);
        expect(legal.movesAt, `${side} ${card}: a touch sends no move`).toEqual([]);
        expect(legal.tappedAt.length, `${side} ${card}: a touch while a check is legal is named once`).toBe(1);
        touches++;
        for (const game of [{ actor: "You", toCallStacks: 2 }, { actor: "Sal", toCallStacks: 0 }, null] as const) {
          const not = withGame(game, () => run(side, card, "touch"));
          expect([not.movesAt, not.tappedAt], `${side} ${card}, ${JSON.stringify(game)}: a touch while no check is legal raises nothing`).toEqual([[], []]);
        }
        const slid = withGame(CHECK, () => run(side, card, "slide"));
        expect([slid.movesAt, slid.tappedAt], `${side} ${card}: a slide past the line is no tap`).toEqual([[], []]);
      }
    }
    expect(touches).toBe(10);
  });

  it("a hand that stays down on his cards, comes up late or closes there is not named; a fist's rap there still sends its one move and is not named", () => {
    for (const side of ["left", "right"] as const) {
      const spots = spotsFor(side);
      expect(spots.length).toBe(25);
      for (const spot of spots.filter((_, i) => i % 6 === 0)) {
        const label = `${side} ${spot[0]}, ${spot[2]}`;
        for (const way of ["stay", "late lift", "closes at once"] as const) {
          const r = withGame(CHECK, () => tapAt(side, spot, way));
          expect([r.movesAt, r.tappedAt], `${label}, ${way}: no move and not named`).toEqual([[], []]);
        }
        const fist = withGame(CHECK, () => tapAt(side, spot, "lift", "fist"));
        expect(fist.movesAt.length, `${label}: a fist's rap sends one move`).toBe(1);
        expect(fist.tappedAt, `${label}: a fist's rap is not named`).toEqual([]);
      }
    }
  });

  it("a tap that lands on bare felt beside his cards with a fingertip on one sends no move, and is named once while a check is legal and never while it is not", () => {
    const look = seat("right").engine.world;
    const cards = lyingCards(look).map((c) => c.id);
    let beside = 0;
    for (const side of ["left", "right"] as const) {
      for (const card of cards) {
        const by = besideCard(seat(side).engine.world, side, card);
        if (!by) continue;
        const run = () => {
          const s = seat(side);
          const rest = restPose(side, config);
          const above = tapPose(side, by.at, HOVER, by.roll);
          const on = tapPose(side, by.at, -0.005, by.roll);
          for (let i = 0; i < 12; i++) s.step(rest);
          s.carry({ ...rest }, above, () => OPEN);
          s.carry(above, on, () => OPEN, false, STRIKE_TICKS);
          for (let i = 0; i < 3; i++) s.step(on);
          s.carry(on, above, () => OPEN, true, 8);
          for (let i = 0; i < AFTER_TICKS; i++) s.step(above);
          return s;
        };
        const legal = withGame(CHECK, run);
        const st = legal.strikes[0];
        if (!st || st.landedOn !== null || st.tipOnCard === null) continue;
        beside++;
        const label = `${side}, beside ${card}`;
        expect(legal.movesAt, `${label}: no knock move`).toEqual([]);
        expect(legal.tappedAt.length, `${label}: named once`).toBe(1);
        const not = withGame({ actor: "You", toCallStacks: 1 }, run);
        expect([not.movesAt, not.tappedAt], `${label}, a bet to answer: nothing`).toEqual([[], []]);
      }
    }
    expect(beside, "taps that struck bare felt with a fingertip on a card of his").toBeGreaterThanOrEqual(4);
  });

  it("a tap on bare felt with no fingertip on a card sends its move and is not named", () => {
    for (const side of ["left", "right"] as const) {
      const r = withGame(CHECK, () => tapAt(side, BARE_FELT[side]));
      expect(r.movesAt.length, `${side}: one knock move`).toBe(1);
      expect(r.tappedAt, `${side}: not named`).toEqual([]);
    }
  });
});
