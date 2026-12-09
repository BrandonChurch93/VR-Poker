// THE BENCH OF THE PLAYER'S REACH BY THE MOUSE: one bench for the two files that hold its bars (the lead's B1494, 1:
// the file alone read 600 s against the 480 s a file is given, and is in two parts, every case and bar as it stood):
// tests/hands.mouse-reach.test.ts and tests/hands.mouse-reach-two.test.ts. No case is here.
import { expect } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { HandSide, Vec3 } from "../src/core/world";
import { HAND_SIDES } from "../src/core/world";
import { dist } from "../src/hands/math";
import { graspPose } from "../src/hands/poses";
import { shoulderFor, shoulderOf } from "../src/hands/sleeve";
import { BOUND, mouseHands, mouseKeys } from "../src/hands/sources/mouse";
import { HAND } from "../src/scenes/table/queries";
import * as tableQueries from "../src/scenes/table/queries";
import type { TablePort } from "../src/hands/port";
import { tablePort } from "../src/hands/table-port";

export const LONG = 120_000;
export const hz = config.clock.tickHz;
/** The ruling's own numbers (B1319, 2 a): 0.71 m from the leaned shoulder, the lean 0.08 m at the most. */
export const BOUND_M = 0.71;
export const LEAN_M = 0.08;
/** The shoulder as the sleeve is drawn to it: leaned with the bound's flag on, over the seat with it off. */
export const shoulderNow = (
  side: HandSide,
  wrist: { p: Vec3; q: [number, number, number, number] },
): Vec3 =>
  BOUND.on ? shoulderFor(side, wrist, config) : shoulderOf(side, config);
export const switchCode = mouseKeys.keys.find((k) => k.do === "switch")!
  .codes[0];
export const other = (side: HandSide): HandSide =>
  side === "left" ? "right" : "left";

export const bench = (side: HandSide, port: TablePort = tablePort) => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 2, systems });
  const world = engine.world;
  // WHAT THE HAND ASKED THE TABLE AND WHAT THE TABLE ANSWERED (the lead's B1603, 5: the rows that send a thing to a
  // place that is not free read the distance from the table's answer): each call of the port's freePlace, in order.
  const asks: {
    id: string;
    at: [number, number];
    gave: [number, number] | null;
  }[] = [];
  const asking: TablePort = port.freePlace
    ? {
        ...port,
        freePlace: (w, id, at) => {
          const gave = port.freePlace!(w, id, at);
          asks.push({ id, at: [at[0], at[1]], gave });
          return gave;
        },
      }
    : port;
  const mouse = mouseHands(config, asking);
  engine.setSource(mouse);
  for (let i = 0; i < hz * 120 && !(world.game.pending?.actor === "You"); i++)
    engine.step(1);
  expect(world.game.pending).toEqual({ actor: "You", what: "ante" });
  const switchHands = () => {
    mouse.push(world.tick, { type: "key", code: switchCode, down: true });
    engine.step(3);
    mouse.push(world.tick, { type: "key", code: switchCode, down: false });
    engine.step(18);
  };
  if (mouse.active() !== side) switchHands();
  expect(mouse.active()).toBe(side);
  let farthestM = 0;
  let leanMostM = 0;
  let fastestMs = 0;
  // the largest step of a wrist in one tick since mark() (the lead's B1366, 4)
  let big: { mm: number; tick: number; side: HandSide; holds: string | null } =
    { mm: 0, tick: 0, side: "left", holds: null };
  const wristWas: Record<HandSide, Vec3 | null> = { left: null, right: null };
  // THE LAST STROKE'S STEPS ARE KEPT APART (the lead's B1455, 2: the stroke's speed goes by the way left to go, never
  // over 55 mm a tick). A stroke is five equal steps of a wrist (to 0.05 mm), each over the reach's largest, four
  // with the thing in the hand and the fifth on the tick it is let go. Those five are counted in strokeBig; every
  // other step, as before, in big. A wrist's last five steps wait here until it is known whether they were a stroke.
  type StepRec = {
    mm: number;
    tick: number;
    side: HandSide;
    holds: string | null;
  };
  const waiting: Record<HandSide, StepRec[]> = { left: [], right: [] };
  const heldWas: Record<HandSide, string | null> = { left: null, right: null };
  let strokeBig = 0;
  const count = (r: StepRec) => {
    if (r.mm > big.mm) big = r;
  };
  // the highest an empty hand's wrist has stood since mark() (the lead's B1382, 7)
  let emptyTopM = 0;
  // HIS GLASS MOVES 0 MM UNLESS A HAND HAS CLOSED ON IT (ruling B1307, 4). Where it stands with no hand on it is
  // kept; once a hand has held it and put it down, where it then comes to rest is kept instead.
  const glassAt = (): Vec3 =>
    [...tablePort.shape(world, "glass.You")!.p] as Vec3;
  const glassHeld = () =>
    world.hands.left.holds === "glass.You" ||
    world.hands.right.holds === "glass.You";
  let glassStood: Vec3 | null = glassAt();
  let glassWas = glassAt();
  let glassPushedMm = 0;
  let glassSettling = 0;
  // A PLACE THE HAND NAMED AND DID NOT ASK FOR (the lead's B1950, 1: "the hand names the pointer's place bare and
  // makes no freePlace call; the table's let-go finds the free place"; where the place is taken "the thing rests at
  // the table's own answer"). On the tick the hands' slice names a place for the thing it lets go (more[side].sentTo)
  // the bench, not the hand, asks the table's free place for that place, and the answer is kept as the table's
  // answer for the thing: the rows read the distance from it as before (B1603, 5).
  let namedTick = -1;
  const readNamed = () => {
    if (!port.freePlace) return;
    const more = world.hands.more as unknown as Record<
      string,
      | { sentTo?: { id: string; at: [number, number]; tick: number } | null }
      | undefined
    >;
    for (const x of HAND_SIDES) {
      const sent = more[x]?.sentTo;
      if (!sent || sent.tick <= namedTick) continue;
      namedTick = sent.tick;
      const at: [number, number] = [sent.at[0], sent.at[1]];
      // (the table's own call for the place its let-go takes, where it has one: the table's builder, Dec 6, on his
      // 1e041168: "a bench that wants the place my let-go takes should ask letGoPlace, not freePlaceNear: for a
      // stack or a card near a man's money the two differ")
      const letGoPlace = (
        tableQueries as unknown as {
          letGoPlace?: (
            things: unknown,
            id: string,
            at: [number, number],
          ) => [number, number] | null;
        }
      ).letGoPlace;
      asks.push({
        id: sent.id,
        at,
        gave: letGoPlace
          ? letGoPlace(world.things, sent.id, at)
          : port.freePlace(world, sent.id, at),
      });
    }
  };
  const step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      readNamed();
      const now = glassAt();
      if (glassHeld()) {
        glassStood = null;
        glassSettling = 0;
      } else if (glassStood === null) {
        // put down: it comes to rest (still for 30 ticks, or 2 s gone), and stands there from then on
        glassSettling = dist(now, glassWas) === 0 ? glassSettling + 1 : 0;
        if (glassSettling >= 30) glassStood = now;
      } else
        glassPushedMm = Math.max(glassPushedMm, dist(now, glassStood) * 1000);
      glassWas = now;
      for (const x of HAND_SIDES) {
        const w = world.hands[x].wrist;
        if (wristWas[x]) {
          fastestMs = Math.max(fastestMs, dist(w.p, wristWas[x]!) * hz);
          const mm = dist(w.p, wristWas[x]!) * 1000;
          const q = waiting[x];
          q.push({
            mm,
            tick: world.tick,
            side: x,
            holds: world.hands[x].holds,
          });
          const last = q.slice(-5);
          if (
            heldWas[x] !== null &&
            world.hands[x].holds === null &&
            last.length === 5 &&
            last.every(
              (r) =>
                Math.abs(r.mm - mm) < 0.05 && r.mm > (2.2 / hz) * 1000 + 0.01,
            )
          ) {
            strokeBig = Math.max(strokeBig, ...last.map((r) => r.mm));
            q.length -= 5;
          }
          while (q.length > 4) count(q.shift()!);
        }
        heldWas[x] = world.hands[x].holds;
        wristWas[x] = [...w.p] as Vec3;
        if (world.hands[x].holds === null)
          emptyTopM = Math.max(emptyTopM, w.p[1]);
        const S = shoulderNow(x, w);
        farthestM = Math.max(farthestM, dist(w.p, S));
        leanMostM = Math.max(leanMostM, dist(S, shoulderOf(x, config)));
      }
    }
  };
  let x = 0;
  let y = -0.2;
  const to = (point: Vec3, seconds: number): boolean => {
    const s = mouse.screenOf(point);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    const steps = Math.max(1, Math.round(seconds * hz));
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= steps; i++) {
      const u = i / steps;
      x = x0 + (s[0] - x0) * u;
      y = y0 + (s[1] - y0) * u;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
    return true;
  };
  const aim = (id: string): boolean => {
    let aimed = true;
    for (const seconds of [0.3, 0.15, 0.1]) {
      aimed = to(tablePort.shape(world, id)!.p, seconds) && aimed;
      step(12);
    }
    return aimed;
  };
  const from = (hand: HandSide, id: string) =>
    dist(
      graspPose(hand, config, tablePort.shape(world, id)!).p,
      shoulderOf(hand, config),
    );
  const holder = (id: string): HandSide | null =>
    world.hands.left.holds === id
      ? "left"
      : world.hands.right.holds === id
        ? "right"
        : null;
  /** The pointer on the thing and the button down until a hand has it (or `ticks` have gone). */
  const take = (id: string, ticks = 300): HandSide | null => {
    aim(id);
    mouse.push(world.tick, { type: "down" });
    for (let i = 0; i < ticks && holder(id) === null; i++) step(1);
    step(30); // the grip blends in and the hand comes up
    return holder(id);
  };
  const up = () => {
    mouse.push(world.tick, { type: "up" });
    for (
      let i = 0;
      i < 400 &&
      (i < 30 ||
        world.hands.left.holds !== null ||
        world.hands.right.holds !== null);
      i++
    )
      step(1);
    step(40);
  };
  return {
    engine,
    world,
    mouse,
    step,
    to,
    aim,
    take,
    up,
    from,
    holder,
    switchHands,
    farthest: () => farthestM,
    leanMost: () => leanMostM,
    fastest: () => fastestMs,
    mark: () => {
      big = { mm: 0, tick: world.tick, side: "left", holds: null };
      emptyTopM = 0;
      strokeBig = 0;
      waiting.left.length = 0;
      waiting.right.length = 0;
    },
    bigStep: () => {
      for (const x of HAND_SIDES) waiting[x].forEach(count);
      return big;
    },
    /** The largest step of a wrist in a last stroke since mark(), mm (0: no stroke over the reach's largest step). */
    /** The table's last answer for the thing (null: the hand did not ask, or the table gave no place). */
    answer: (id: string): [number, number] | null =>
      asks.filter((a) => a.id === id).pop()?.gave ?? null,
    strokeStep: () => strokeBig,
    emptyTop: () => emptyTopM,
    glassPushedMm: () => glassPushedMm,
  };
};

/**
 * His stacks a press can take: those with no other stack of his lying over them. A press on a stack that lies
 * under another takes the top stack of that pile (the lead's B4120 and B4132, Dec 8, 2026; pointed() of
 * src/hands/sources/mouse.ts; tests/hands.mouse-pile.test.ts), so a row that presses a stack and then asks for
 * that stack by its id presses one of these. Before B4132 the rows here pressed whichever stack came first, a
 * lower one of a pile too (stack.You.0, seven over it).
 */
export const topStacks = (world: Parameters<typeof tablePort.playerMoney>[0]): string[] => {
  const stacks = tablePort.playerMoney(world).filter((m) => m.id.startsWith("stack."));
  return stacks
    .filter((m) => !stacks.some((o) => o.id !== m.id && Math.hypot(o.p[0] - m.p[0], o.p[2] - m.p[2]) < 0.03 && o.p[1] > m.p[1] + 1e-6))
    .map((m) => m.id);
};
/**
 * His own things at their farthest places: the stack whose nearer grasp is the farthest of those a press can take
 * (topStacks above; restated with B4132 from "of all his stacks"), and the five others.
 */
export const ownThings = (b: ReturnType<typeof bench>): string[] => {
  const stacks = topStacks(b.world);
  const nearer = (id: string) =>
    Math.min(b.from("left", id), b.from("right", id));
  const farStack = [...stacks].sort((p, q) => nearer(q) - nearer(p))[0];
  const roll = tablePort
    .playerMoney(b.world)
    .find((m) => m.id.startsWith("roll."))!.id;
  const kind = (k: string) =>
    tablePort.all(b.world).find((s) => s.kind === k)!.id;
  return [
    farStack,
    roll,
    kind("keys"),
    kind("house_card"),
    kind("ranking_card"),
    "glass.You",
  ];
};
/** A place far across the table, in the frame from the seat: where Sal's glass stands. */
export const farPlace = (b: ReturnType<typeof bench>): Vec3 =>
  [...tablePort.shape(b.world, "glass.Sal")!.p] as Vec3;

/** A card of the held fan (its place in the fan) and where it is let go: just over the line, and across the middle. */
export const CARD_PLACES: [number, number, number][] = [
  [0, -0.07, 0.085],
  [4, 0.065, 0.085],
  [2, 0.05, -0.08],
];

/** Places past the bound for the last stroke: just over the line, the middle of the far half, far to each side. */
export const STROKE_PLACES: [string, number, number][] = [
  ["stack", -0.05, 0.08],
  ["stack", 0.1, -0.05],
  ["stack", -0.2, -0.2],
  ["keys", 0.0, 0.06],
  ["keys", 0.15, -0.1],
];
