// A bench for the hands: the engine with the hands system, the move reader and the FAKE table of
// src/hands/fake-table.ts (and the real game when asked for), and the measurements the hands'
// checks are made of. For the tests and for the emulator harness; it draws nothing.
import { config as showcase, type ShowcaseConfig } from "../core/config";
import { createEngine, type Engine } from "../core/engine";
import type { HandSide, InputSource, Vec3, World } from "../core/world";
import { HAND_SIDES } from "../core/world";
import { gameSystem, type GameSetup } from "../game/system";
import { fakeTable, type FakeTable } from "./fake-table";
import { depthInHeld, fistOn, genericGripFor, gripFor, heldAs, isFistOutlined, isWrapped } from "./grips";
import { dist } from "./math";
import { movesSystem } from "./moves";
import { HAND, handPoints, shownCurls, thumbChain } from "./skeleton";
import { handsSystem, moreOf, type HandsOptions } from "./system";
import { system as tableSystem } from "../scenes/table";
import { tablePort } from "./table-port";

export interface Bench {
  engine: Engine;
  world: World;
  table: FakeTable;
  config: ShowcaseConfig;
  /** Steps one tick and returns the world. */
  tick(): World;
}
const noFake = (): never => {
  throw new Error("This bench stands on the real table: its things are set by src/scenes/table, not put by a test.");
};
/** `real: true` stands the bench on src/scenes/table (carried by the hands' grips) instead of the fake table. */
export const handsBench = (o: { seed: number; game?: boolean | GameSetup; source?: InputSource; config?: ShowcaseConfig; real?: boolean; hands?: HandsOptions }): Bench => {
  const config = o.config ?? showcase;
  const table: FakeTable = o.real ? { port: tablePort, system: tableSystem, put: noFake, setMoney: noFake, dealRow: noFake } : fakeTable(config);
  const systems = [handsSystem(table.port, o.hands), table.system, movesSystem(table.port), ...(o.game ? [gameSystem(o.game === true ? {} : o.game)] : [])];
  const engine = createEngine({ seed: o.seed, config, systems, source: o.source });
  return { engine, world: engine.world, table, config, tick: () => engine.step(1) };
};

/**
 * How deep, in metres, a clay hand's skin is inside the thing it holds (0 or less: it is not): the deepest fingertip
 * against the thing's stand-in body for a generic grip; the whole length of every finger and the thumb against the
 * thing's real round wall and ends for a whole-hand core grip.
 */
export const skinDepth = (world: Readonly<World>, side: HandSide, table: FakeTable): number => {
  const hand = world.hands[side];
  const m = moreOf(world)[side];
  if (hand.holds === null || !m.thingInHand) return 0;
  const shape = table.port.shape(world, hand.holds);
  if (!shape) return 0;
  return depthInHeld(side, shownCurls(hand.pinch, hand.curl), m.thingInHand, shape, m.wrapped === true, m.around ?? 0);
};
/** How far, in metres, the thumb's skin is from its seat on the held thing; null when nothing is held or the grip is not in yet. */
export const thumbFromSeat = (world: Readonly<World>, side: HandSide, table: FakeTable): number | null => {
  const hand = world.hands[side];
  const m = moreOf(world)[side];
  if (hand.holds === null || hand.gripBlend < 1 || !m.thingInHand) return null;
  const shape = table.port.shape(world, hand.holds);
  if (!shape) return null;
  const grip = m.wrapped === true || !isWrapped(shape) ? gripFor(side, shape) : genericGripFor(side, shape);
  const tip = thumbChain(side, hand.curl[0], m.around ?? 0)[3];
  // (the generic fist's seat is on the thing's own outline at the turn it is held at: grips.ts, fistOn)
  const seat = grip.core === undefined && grip.name === "fist" && !grip.upright && isFistOutlined(shape) ? fistOn(side, shape, m.thingInHand.q).thumbSeat : heldAs(grip, hand.wrist.q).thumbSeat;
  return Math.max(0, dist(tip, seat) - HAND.tipRadius);
};
const balls = (world: Readonly<World>, side: HandSide): { c: Vec3; r: number }[] => {
  const hand = world.hands[side];
  const pts = handPoints(side, hand.wrist, hand.pinch, hand.curl, moreOf(world)[side]?.around ?? 0);
  return [{ c: pts.wrist, r: HAND.wristRadius }, ...pts.tips.map((c) => ({ c, r: HAND.tipRadius })), ...pts.knuckles.map((c) => ({ c, r: HAND.knuckleRadius }))];
};
/** The head as a ball for "the hands and the head keep clear": its radius, metres (a stand-in number). */
export const HEAD_RADIUS = 0.1;
/** The smallest gaps this tick, metres: between the two clay hands, and between either hand and the head. Negative: they are inside each other. */
export const clearances = (world: Readonly<World>): { hands: number; head: number } => {
  const left = balls(world, "left");
  const right = balls(world, "right");
  let hands = Infinity;
  for (const a of left) for (const b of right) hands = Math.min(hands, dist(a.c, b.c) - a.r - b.r);
  let head = Infinity;
  for (const a of [...left, ...right]) head = Math.min(head, dist(a.c, world.hands.head.p) - a.r - HEAD_RADIUS);
  return { hands, head };
};
/** How far under the felt the lowest point of a clay hand is, metres (0 or less: it is above). */
export const underFelt = (world: Readonly<World>, table: Pick<FakeTable, "port">): number => {
  const layout = table.port.layout(world);
  let deepest = -Infinity;
  for (const side of HAND_SIDES) for (const b of balls(world, side)) if (Math.hypot(b.c[0], b.c[2]) <= layout.tableRadius && b.c[1] > layout.feltY - 0.04) deepest = Math.max(deepest, layout.feltY - (b.c[1] - b.r));
  return deepest;
};
