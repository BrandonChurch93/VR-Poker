// THE PLAYER'S REACH BY THE MOUSE (the lead's rulings B1286 and B1295 (3) (i), Dec 5, 2026).
// The arm as drawn is 0.56 m (SLEEVE.upperArmM + SLEEVE.forearmM). Past it the shoulder nearer the reach leans
// toward the wrist by up to 0.08 m, the eyes still, and the wrist's bound is 0.71 m from the shoulder so leaned
// (ruling B1319, 2 a; src/hands/reach.ts, BOUND and boundLean; the sleeve runs to the leaned shoulder, shoulderFor).
// With the bound's flag on every distance here is from the leaned shoulder. The bar, in the world's numbers, on
// the real engine and the real table, with the mouse on the right hand and on the left:
//   1. his own things on the table (his stacks, his roll, the keys, the house card, the ranking card, his own
//      glass) are taken by the hand whose grasp is the nearer, when that hand is free; and at no tick of the press
//      is either wrist past the bound;
//   2. with the nearer hand busy, a thing whose grasp lies past the bound for the hand the mouse is on is not
//      reached for, and does not move;
//   3. a carried thing with no way of its own (the roll, the keys, the house card, his own glass) is not let go by
//      the bound: with the pointer far across the table and the button held, the wrist stays at the bound with the
//      thing in the hand; a carried stack, which has a way, is let go there; at no tick is a wrist past the bound;
//   4. put down with the pointer far across the table, the thing is laid no farther than the bound allows;
//   5. his own glass is not pushed (B1286, 5): not by the idle hand that follows the pointer onto it, and not by
//      the hand sent for it;
//   6. the way back (?handsHover=0, HOVER.onArm false): a carry goes where it went.
// 2, 3 and 4 are behind the bound's flag (BOUND.on, `?handsBound=1`), which is OFF in the page: with it on, the
// moves of kit/02 that end past the line fail (tests/hands.mouse.test.ts and two more), and the lead rules. 1 and 5
// hold with the flag off and on, and are run both ways here. With the flag off a carried stack goes past the line
// in the hand, as it did (the last case).
import { afterEach, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { HandSide, Vec3 } from "../src/core/world";
import { HAND_SIDES } from "../src/core/world";
import { dist } from "../src/hands/math";
import { graspPose } from "../src/hands/poses";
import { shoulderFor, shoulderOf } from "../src/hands/sleeve";
import {
  BOUND,
  HOVER,
  PUSH,
  mouseHands,
  mouseKeys,
} from "../src/hands/sources/mouse";
import { isPastLineOf } from "../src/scenes/table";
import { HAND } from "../src/scenes/table/queries";
import { tablePort } from "../src/hands/table-port";

const LONG = 120_000;
const hz = config.clock.tickHz;
/** The ruling's own numbers (B1319, 2 a): 0.71 m from the leaned shoulder, the lean 0.08 m at the most. */
const BOUND_M = 0.71;
const LEAN_M = 0.08;
/** The shoulder as the sleeve is drawn to it: leaned with the bound's flag on, over the seat with it off. */
const shoulderNow = (
  side: HandSide,
  wrist: { p: Vec3; q: [number, number, number, number] },
): Vec3 =>
  BOUND.on ? shoulderFor(side, wrist, config) : shoulderOf(side, config);
const switchCode = mouseKeys.keys.find((k) => k.do === "switch")!.codes[0];
const other = (side: HandSide): HandSide =>
  side === "left" ? "right" : "left";

const bench = (side: HandSide) => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 2, systems });
  const world = engine.world;
  const mouse = mouseHands(config, tablePort);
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
  const step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      engine.step(1);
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
    strokeStep: () => strokeBig,
    emptyTop: () => emptyTopM,
    glassPushedMm: () => glassPushedMm,
  };
};

/** His own things at their farthest places: the stack whose nearer grasp is the farthest, and the five others. */
const ownThings = (b: ReturnType<typeof bench>): string[] => {
  const stacks = tablePort
    .playerMoney(b.world)
    .map((m) => m.id)
    .filter((id) => id.startsWith("stack."));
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
const farPlace = (b: ReturnType<typeof bench>): Vec3 =>
  [...tablePort.shape(b.world, "glass.Sal")!.p] as Vec3;

/** A card of the held fan (its place in the fan) and where it is let go: just over the line, and across the middle. */
const CARD_PLACES: [number, number, number][] = [
  [0, -0.07, 0.085],
  [4, 0.065, 0.085],
  [2, 0.05, -0.08],
];

/** Places past the bound for the last stroke: just over the line, the middle of the far half, far to each side. */
const STROKE_PLACES: [string, number, number][] = [
  ["stack", -0.05, 0.08],
  ["stack", 0.1, -0.05],
  ["stack", -0.2, -0.2],
  ["keys", 0.0, 0.06],
  ["keys", 0.15, -0.1],
];

describe("the player's reach by the mouse: the nearer hand, and the bound of 0.71 m (rulings B1286, B1295)", () => {
  const was = HOVER.onArm;
  const wasBound = BOUND.on;
  afterEach(() => {
    HOVER.onArm = was;
    BOUND.on = wasBound;
  });

  it.each([false, true])(
    "each of his own things is taken by the hand nearer it, and no wrist goes past the bound (the bound's flag on: %s)",
    (bound) => {
      HOVER.onArm = true;
      BOUND.on = bound;
      for (const side of HAND_SIDES) {
        const ids = ownThings(bench(side));
        expect(ids.length).toBe(6);
        for (const id of ids) {
          const b = bench(side);
          const o = other(side);
          const want: HandSide =
            b.from(o, id) < b.from(side, id) - 1e-9 ? o : side;
          const nearM = b.from(want, id);
          const say = `mouse on the ${side} hand, ${id} (grasp left ${b.from("left", id).toFixed(3)} m, right ${b.from("right", id).toFixed(3)} m)`;
          expect(nearM, `${say}: the nearer grasp, metres`).toBeLessThanOrEqual(
            BOUND_M,
          );
          const by = b.take(id);
          if (process.env.REACH_ROWS)
            console.log(
              `${say} taken by ${by} farthest ${b.farthest().toFixed(4)}`,
            );
          expect(by, `${say}: taken by`).toBe(want);
          expect(
            b.mouse.active(),
            `${say}: the hand the mouse then moves`,
          ).toBe(want);
          b.up();
          expect(b.holder(id), `${say}: put down again`).toBeNull();
          expect(
            b.farthest(),
            `${say}: the farthest a wrist stood from its shoulder, metres`,
          ).toBeLessThanOrEqual(BOUND_M + 1e-6);
          expect(
            b.leanMost(),
            "the farthest a shoulder leaned, metres",
          ).toBeLessThanOrEqual(LEAN_M + 1e-6);
          expect(
            b.glassPushedMm(),
            "his glass moved with no hand closed on it, mm",
          ).toBe(0);
        }
      }
    },
    LONG,
  );

  it(
    "the nearer hand busy: a thing past the bound for the mouse's hand is not reached for and does not move",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      const b = bench("left");
      const keys = tablePort.all(b.world).find((s) => s.kind === "keys")!.id;
      expect(
        b.from("right", keys),
        "the keys from the right shoulder, metres",
      ).toBeGreaterThan(BOUND_M + LEAN_M);
      const stack = tablePort.playerMoney(b.world)[0].id;
      expect(b.take(stack)).toBe("left");
      // the mouse goes over to the right hand; the left keeps the stack
      b.mouse.push(b.world.tick, { type: "key", code: switchCode, down: true });
      b.step(3);
      b.mouse.push(b.world.tick, {
        type: "key",
        code: switchCode,
        down: false,
      });
      b.mouse.push(b.world.tick, { type: "up" });
      b.step(30);
      expect(b.mouse.active()).toBe("right");
      expect(b.world.hands.left.holds).toBe(stack);
      b.aim(keys);
      const lay = [...tablePort.shape(b.world, keys)!.p] as Vec3;
      b.mouse.push(b.world.tick, { type: "down" });
      b.step(200);
      expect(b.holder(keys), "the keys taken by").toBeNull();
      expect(b.world.hands.left.holds).toBe(stack);
      b.mouse.push(b.world.tick, { type: "up" });
      b.step(60);
      expect(
        dist(tablePort.shape(b.world, keys)!.p, lay) * 1000,
        "the keys moved, mm",
      ).toBe(0);
      expect(
        b.farthest(),
        "the farthest a wrist stood from its shoulder, metres",
      ).toBeLessThanOrEqual(BOUND_M + 1e-6);
      expect(
        b.leanMost(),
        "the farthest a shoulder leaned, metres",
      ).toBeLessThanOrEqual(LEAN_M + 1e-6);
      expect(
        b.glassPushedMm(),
        "his glass moved with no hand closed on it, mm",
      ).toBe(0);
    },
    LONG,
  );

  it(
    "carried far across the table: a thing with no way of its own stays in the hand at the bound; a stack and the keys wait in the hand and leave by the stroke when the button comes up",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      for (const side of HAND_SIDES) {
        const ids = ownThings(bench(side));
        for (const id of ids) {
          const b = bench(side);
          const lay = [...tablePort.shape(b.world, id)!.p] as Vec3;
          const by = b.take(id);
          const say = `mouse on the ${side} hand, ${id} in the ${by} hand`;
          expect(by, `${say}: taken`).not.toBeNull();
          // the pointer far across the table in 0.4 s, the button held 2 s more
          expect(
            b.to(farPlace(b), 0.4),
            `${say}: the far place is in the frame`,
          ).toBe(true);
          // where the hand let the thing go, on the first tick no hand has it: how far from where it lay, seen
          // from above. Where it lies after that is the table's own answer (the lead's B1347, 2), not read here.
          let letGoFromLayM: number | null = null;
          for (let i = 0; i < 2 * hz; i++) {
            b.step(1);
            if (letGoFromLayM === null && b.holder(id) === null) {
              const at = tablePort.shape(b.world, id)!.p;
              letGoFromLayM = Math.hypot(at[0] - lay[0], at[2] - lay[2]);
            }
          }
          const wristM = dist(
            b.world.hands[by!].wrist.p,
            shoulderNow(by!, b.world.hands[by!].wrist),
          );
          // a stack and the keys go by the last stroke when the button comes up (B1319, 2 c and d): while it is
          // held they wait in the hand, inside the bound
          const waits = id.startsWith("stack.") || id === "keys";
          if (process.env.REACH_ROWS)
            console.log(
              `${say}: farthest ${b.farthest().toFixed(4)} wrist now ${wristM.toFixed(4)} holds ${b.holder(id)} thing moved ${(dist(tablePort.shape(b.world, id)!.p, lay) * 1000).toFixed(0)} mm`,
            );
          expect(
            b.farthest(),
            `${say}: the farthest a wrist stood from its shoulder, metres`,
          ).toBeLessThanOrEqual(BOUND_M + 1e-6);
          expect(
            b.leanMost(),
            "the farthest a shoulder leaned, metres",
          ).toBeLessThanOrEqual(LEAN_M + 1e-6);
          expect(
            b.glassPushedMm(),
            "his glass moved with no hand closed on it, mm",
          ).toBe(0);
          if (waits) {
            expect(
              b.holder(id),
              `${say}: in the hand while the button is held`,
            ).toBe(by);
          } else if (id === "ranking_card" && b.holder(id) === null) {
            // the ranking card has a way home from no farther than 0.15 m from its place (B1295, 3): let go at
            // the bound, it was let go that near where it lay
            expect(
              letGoFromLayM,
              `${say}: let go this far from where it lay, metres`,
            ).toBeLessThanOrEqual(0.15);
          } else {
            expect(b.holder(id), `${say}: not let go by the bound`).toBe(by);
            // not held back short of the bound either: the hand went as far as the arm and the lean go
            expect(
              wristM,
              `${say}: the wrist at the bound, metres`,
            ).toBeGreaterThan(BOUND_M - 0.005);
          }
          // put down from there: laid no farther than the bound allows, the hand empty (a stack and the keys
          // leave by the stroke, which takes its ticks)
          b.up();
          if (waits) b.step(hz);
          expect(b.holder(id), `${say}: put down`).toBeNull();
          expect(
            b.world.hands.left.holds ?? b.world.hands.right.holds,
            `${say}: the hands empty`,
          ).toBeNull();
          expect(
            b.farthest(),
            `${say}: the farthest a wrist stood from its shoulder after the put-down, metres`,
          ).toBeLessThanOrEqual(BOUND_M + 1e-6);
          expect(
            b.leanMost(),
            "the farthest a shoulder leaned, metres",
          ).toBeLessThanOrEqual(LEAN_M + 1e-6);
          expect(
            b.glassPushedMm(),
            `${say}: his glass moved with no hand closed on it, mm`,
          ).toBe(0);
        }
      }
    },
    LONG,
  );

  it(
    "the last stroke (B1319, 2 c and d): a stack and the keys let go over a place past the bound come to rest within 10 mm of the pointer's place, and no wrist goes past the bound",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      const feltY = config.seat.tableHeightM;
      const commitTicks = Math.round(config.game.commitSeconds * hz);
      for (const side of HAND_SIDES) {
        for (const [what, px, pz] of STROKE_PLACES) {
          const b = bench(side);
          const id =
            what === "keys"
              ? tablePort.all(b.world).find((s) => s.kind === "keys")!.id
              : ownThings(b)[0];
          const by = b.take(id);
          const say = `mouse on the ${side} hand, ${id} in the ${by} hand, to (${px}, ${pz})`;
          expect(by, `${say}: taken`).not.toBeNull();
          expect(
            b.to([px, feltY, pz], 0.7),
            `${say}: the place is in the frame`,
          ).toBe(true);
          b.step(30);
          // while the button is held the thing stays in the hand, inside the bound
          expect(b.holder(id), `${say}: in the hand, the button held`).toBe(by);
          // THE TWO READINGS (the lead's B1408, 2). The first at the first tick the thing lies at rest after the
          // button is up, which must come before game.commitSeconds have passed: there it lies within 10 mm of
          // the pointer's place. The second 160 ticks after the button is up, below.
          const upAt = b.world.tick;
          b.mouse.push(b.world.tick, { type: "up" });
          const lies = () => [...tablePort.shape(b.world, id)!.p] as Vec3;
          let was = lies();
          let still = 0;
          for (let i = 0; i < commitTicks + 2 && still < 3; i++) {
            b.step(1);
            const now = lies();
            still =
              b.holder(id) === null && dist(now, was) < 1e-9 ? still + 1 : 0;
            was = now;
          }
          const restTick = b.world.tick - upAt - 3;
          expect(b.holder(id), `${say}: let go`).toBeNull();
          expect(still, `${say}: lies at rest`).toBe(3);
          expect(
            restTick,
            `${say}: the first tick at rest after the button is up`,
          ).toBeLessThan(commitTicks);
          const rest = lies();
          const offMm = Math.hypot(rest[0] - px, rest[2] - pz) * 1000;
          if (process.env.REACH_ROWS)
            console.log(
              `${say}: rest ${rest.map((v) => v.toFixed(4)).join(" ")} off ${offMm.toFixed(2)} mm, farthest wrist ${b.farthest().toFixed(4)}, lean ${b.leanMost().toFixed(4)}, fastest wrist ${b.fastest().toFixed(3)} m/s`,
            );
          expect(
            offMm,
            `${say}: from the pointer's place at rest, mm`,
          ).toBeLessThanOrEqual(10);
          // THE SECOND READING, 160 ticks after the button is up. A stack lies where it lay. The keys: the game
          // has refused them by then (his ante is owed) and a table that sends refused keys home (the lead's
          // B1370, 1; tests/table.refusedhome.test.ts) has them at their home, on his side of his line; a table
          // that does not leaves them where they lay.
          b.step(Math.max(0, upAt + 160 - b.world.tick));
          const late = lies();
          const lateMm = Math.hypot(late[0] - px, late[2] - pz) * 1000;
          const data = b.world.things.list.find((t) => t.id === id)!.data;
          const homeMm =
            Math.hypot(
              late[0] - Number(data.homeX),
              late[2] - Number(data.homeZ),
            ) * 1000;
          const home =
            what === "keys" &&
            homeMm <= 0.001 &&
            !isPastLineOf("You", [late[0], late[2]]);
          if (process.env.REACH_ROWS)
            console.log(
              `${say}: at rest ${restTick} ticks after the button is up, ${offMm.toFixed(2)} mm off; 160 ticks after: ${lateMm.toFixed(2)} mm off, ${homeMm.toFixed(3)} mm from its home, at home ${home}`,
            );
          expect(
            home || lateMm <= 10,
            `${say}: 160 ticks after the button is up it lies ${lateMm.toFixed(2)} mm from the pointer's place and ${homeMm.toFixed(3)} mm from its home`,
          ).toBe(true);
          expect(
            b.farthest(),
            `${say}: the farthest a wrist stood from its shoulder, metres`,
          ).toBeLessThanOrEqual(BOUND_M + 1e-6);
          expect(
            b.leanMost(),
            "the farthest a shoulder leaned, metres",
          ).toBeLessThanOrEqual(LEAN_M + 1e-6);
          expect(
            b.glassPushedMm(),
            `${say}: his glass moved with no hand closed on it, mm`,
          ).toBe(0);
        }
      }
    },
    LONG,
  );

  it(
    "the stroke in reverse (the lead's B1347, 1): a stack or the keys stroked to a place past the reach and pressed again inside game.commitSeconds comes back to the hand, which waits inside the bound; nothing is committed, and no wrist goes past the bound",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      const feltY = config.seat.tableHeightM;
      const commitTicks = Math.round(config.game.commitSeconds * hz);
      let pastBoth = 0;
      /** Whether the table in this tree has the slide played backward (src/hands/port.ts, slideBack). */
      const slides = typeof tablePort.slideBack === "function";
      const slid: string[] = [];
      let short = 0;
      let near = 0;
      for (const side of HAND_SIDES) {
        for (const [what, px, pz] of STROKE_PLACES) {
          const b = bench(side);
          const id =
            what === "keys"
              ? tablePort.all(b.world).find((s) => s.kind === "keys")!.id
              : ownThings(b)[0];
          const lay = [...tablePort.shape(b.world, id)!.p] as Vec3;
          const by = b.take(id);
          const say = `mouse on the ${side} hand, ${id} in the ${by} hand, to (${px}, ${pz})`;
          expect(by, `${say}: taken`).not.toBeNull();
          expect(b.to([px, feltY, pz], 0.7)).toBe(true);
          b.step(30);
          b.mouse.push(b.world.tick, { type: "up" });
          // to where it lies still past the reach
          const lies = () => [...tablePort.shape(b.world, id)!.p] as Vec3;
          let was = lies();
          let still = 0;
          for (let i = 0; i < 200 && still < 3; i++) {
            b.step(1);
            const now = lies();
            still =
              b.holder(id) === null && dist(now, was) < 1e-9 ? still + 1 : 0;
            was = now;
          }
          expect(still, `${say}: lies still`).toBe(3);
          const rest = lies();
          // past both hands' reach it comes back by the stroke in reverse; within one hand's reach that hand
          // goes out to it as before
          const past = HAND_SIDES.every(
            (hand) => b.from(hand, id) > BOUND_M + LEAN_M,
          );
          if (past) pastBoth++;
          // the button down on it again, the pointer on it (where it was, or where the table's own way left the
          // thing): inside game.commitSeconds
          if (Math.hypot(rest[0] - px, rest[2] - pz) > 0.01) b.to(rest, 0.2);
          b.mark();
          const pressedAt = b.world.tick;
          b.mouse.push(b.world.tick, { type: "down" });
          let after = 0;
          for (; after < commitTicks - 3 && b.holder(id) === null; after++)
            b.step(1);
          const back = b.holder(id);
          const heldAt = b.world.tick;
          const out = b.bigStep();
          b.mark();
          b.step(4);
          const came = b.bigStep();
          b.mark();
          b.step(8);
          const home12 = b.bigStep();
          b.mark();
          b.step(8);
          const later = b.bigStep();
          if (process.env.REACH_ROWS)
            console.log(
              `${say}: the wrist's largest step in one tick, out to the hold ${out.mm.toFixed(2)} mm (${out.side}, tick ${out.tick - pressedAt} of ${heldAt - pressedAt}); in the stroke's 4 ticks after the hold ${came.mm.toFixed(2)} mm (${came.side}); in the 8 ticks after those ${home12.mm.toFixed(2)} mm (${home12.side}, tick ${home12.tick - heldAt}); in the 8 after those ${later.mm.toFixed(2)} mm (${later.side}, tick ${later.tick - heldAt})`,
            );
          // THE SLIDE PLAYED BACKWARD (the lead's B1366, 3), on a tree whose table has the call: the hands ask the
          // table, and the hold is given at the slide's end. Where something stands between, the table's slide
          // ends short and passes through nothing: the thing then lies where the table left it, in no hand, and
          // the row is named with what stopped it.
          if (past && slides) {
            const asked =
              HAND_SIDES.map((x) => b.world.hands.more[x].slide).find(
                (sl) => sl && sl.id === id,
              ) ?? null;
            // A thing that lies within the waiting hand's own catch is taken as any thing is, and no slide is
            // asked (MEASURED on a merge with the table's let-go: the keys, stroked slowly from near the bound,
            // lay 64 mm from where the hand stood and were in it 13 ticks after the press).
            if (asked === null) {
              near++;
              expect(
                back,
                `${say}: neither asked back of the table nor in a hand`,
              ).not.toBeNull();
            }
            if (asked !== null) {
              const now = lies();
              const line = `${say}: the table's slide ${asked!.arrives ? "arrives" : "ends short"} at (${asked!.ends[0].toFixed(3)}, ${asked!.ends[1].toFixed(3)}), ${(Math.hypot(asked!.ends[0] - rest[0], asked!.ends[1] - rest[2]) * 1000).toFixed(1)} mm from where it lay; ${back === null ? "in no hand" : `in the ${back} hand ${after} ticks after the press`}`;
              slid.push(line);
              if (process.env.REACH_ROWS) console.log(line);
              if (back === null) {
                expect(
                  Math.hypot(now[0] - asked!.ends[0], now[2] - asked!.ends[1]),
                  `${say}: lies where the table's slide ended, metres`,
                ).toBeLessThanOrEqual(0.001);
                expect(
                  b.farthest(),
                  `${say}: the farthest a wrist stood from its shoulder, metres`,
                ).toBeLessThanOrEqual(BOUND_M + 1e-6);
                expect(
                  b.glassPushedMm(),
                  `${say}: his glass moved with no hand closed on it, mm`,
                ).toBe(0);
                b.up();
                short++;
                continue;
              }
            }
          }
          expect(
            back,
            `${say}: back in a hand inside game.commitSeconds of its rest (${after + 3} of ${commitTicks} ticks)`,
          ).not.toBeNull();
          // by the stroke the hand comes up evenly as the thing comes (the lead's B1366, 4): MEASURED 3.59 mm a tick
          // where it was put up 20.23 mm in one
          expect(
            came.mm,
            `${say}: the wrist's largest step in one tick in the 4 ticks after the hold, mm`,
          ).toBeLessThanOrEqual(5);
          // and the hand that takes a thing it can reach (the lead's B1382, 7): MEASURED 13.01 mm in one tick 2 ticks
          // after the hold and 8.69 mm 14 ticks after it, before the fingers' closing was kept to the hand's rise
          // (the keys' carry began with a step of 5.18 mm 19 ticks after the hold; the carry now begins evenly,
          // src/hands/sources/mouse.ts, CARRY_EASE_TICKS, and the keys are held to the same bar: the lead's B1417, 3)
          expect(
            Math.max(home12.mm, later.mm),
            `${say}: the wrist's largest step in one tick in the 16 ticks after those, mm`,
          ).toBeLessThanOrEqual(5);
          // the pointer home, the thing laid where it was taken from
          expect(b.to([lay[0], feltY, lay[2]], 0.6)).toBe(true);
          b.step(20);
          b.up();
          b.step(commitTicks + 30);
          const home = lies();
          if (process.env.REACH_ROWS)
            console.log(
              `${say}: rest ${rest.map((v) => v.toFixed(4)).join(" ")} (past both hands' reach: ${past}), back in the ${back} hand ${after} ticks after the press, laid ${(Math.hypot(home[0] - lay[0], home[2] - lay[2]) * 1000).toFixed(1)} mm from where it was taken, farthest wrist ${b.farthest().toFixed(4)}, lean ${b.leanMost().toFixed(4)}, pending ${JSON.stringify(b.world.game.pending)}`,
            );
          expect(b.holder(id), `${say}: laid down again`).toBeNull();
          expect(
            Math.hypot(home[0] - lay[0], home[2] - lay[2]),
            `${say}: laid this far from where it was first taken, metres`,
          ).toBeLessThanOrEqual(0.05);
          // nothing is committed: the ante is still asked of him
          expect(b.world.game.pending, `${say}: no bet`).toEqual({
            actor: "You",
            what: "ante",
          });
          expect(
            b.farthest(),
            `${say}: the farthest a wrist stood from its shoulder, metres`,
          ).toBeLessThanOrEqual(BOUND_M + 1e-6);
          expect(
            b.leanMost(),
            "the farthest a shoulder leaned, metres",
          ).toBeLessThanOrEqual(LEAN_M + 1e-6);
          expect(
            b.glassPushedMm(),
            `${say}: his glass moved with no hand closed on it, mm`,
          ).toBe(0);
        }
      }
      expect(
        pastBoth,
        "rows whose thing lay past both hands' reach",
      ).toBeGreaterThanOrEqual(6);
      if (slides)
        console.log(
          `the slide played backward, MEASURED on this tree's table: ${slid.length} rows asked of the table, ${slid.length - short} ended in a hand, ${short} ended short and in no hand; ${near} rows past both hands' reach were taken by the waiting hand's own catch, no slide asked\n${slid.join("\n")}`,
        );
    },
    LONG,
  );

  it(
    "a far place (the lead's B1455, 2): a stack and the keys sent by the last stroke to places across the felt lie within 10 mm of the place, the stack still a stack lying flat, no step of the stroke over 55 mm and no other step over 36.67 mm",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      const feltY = config.seat.tableHeightM;
      // MEASURED before the stroke's speed went by the way left to go (its most 2.2 m/s), how far from the place
      // each lay, mm, in this order: 250.5, 195.2, 101.5, 111.2, 37.9, 0.0 (a stack); 120.7, 5.5, 75.2, 0.0, 0.0
      // (the keys). And with the faster stroke, before it rose over what would put the thing aside: the keys sent
      // to (0, -0.44) and (0, -0.3) lay 35.7 and 42.5 mm from the place, put 42 mm aside by the ashtray.
      // NOT HELD: the keys sent to (-0.3, -0.33) lie 2.9 mm from the place and 42 mm over the felt, on what lies
      // there (191.3 mm from the place before).
      const places: [string, number, number][] = [
        ["stack", 0, -0.44],
        ["stack", 0.3, -0.33],
        ["stack", -0.3, -0.33],
        ["stack", 0, -0.3],
        ["stack", 0.2, -0.2],
        ["stack", 0, -0.15],
        ["keys", 0, -0.44],
        ["keys", 0, -0.3],
        ["keys", 0.3, -0.33],
        ["keys", 0.2, -0.2],
        ["keys", 0, -0.15],
      ];
      let offMost = 0;
      let strokeMost = 0;
      for (const [what, px, pz] of places) {
        const b = bench("left");
        const id =
          what === "keys"
            ? tablePort.all(b.world).find((s) => s.kind === "keys")!.id
            : ownThings(b)[0];
        const by = b.take(id);
        const say = `${id} in the ${by} hand, sent to (${px}, ${pz})`;
        expect(by, `${say}: taken`).not.toBeNull();
        b.mark();
        expect(
          b.to([px, feltY, pz], 0.0001),
          `${say}: the place is in the frame`,
        ).toBe(true);
        b.step(90);
        b.mouse.push(b.world.tick, { type: "up" });
        b.step(240);
        expect(b.holder(id), `${say}: let go`).toBeNull();
        const shape = tablePort.shape(b.world, id)!;
        const off = Math.hypot(shape.p[0] - px, shape.p[2] - pz) * 1000;
        offMost = Math.max(offMost, off);
        strokeMost = Math.max(strokeMost, b.strokeStep());
        if (process.env.REACH_ROWS)
          console.log(
            `${say}: lies ${off.toFixed(1)} mm from the place, at (${shape.p.map((v) => v.toFixed(4)).join(", ")}), the stroke's largest step ${b.strokeStep().toFixed(2)} mm, the largest other ${b.bigStep().mm.toFixed(2)} mm`,
          );
        expect(
          off,
          `${say}: how far from the place it lies, mm`,
        ).toBeLessThanOrEqual(10);
        expect(shape.kind, `${say}: what it is at rest`).toBe(what);
        expect(shape.where, `${say}: where it is at rest`).toBe("table");
        // lying flat on the felt: its middle half its own height over it
        expect(
          Math.abs(shape.p[1] - feltY - shape.halfHeight) * 1000,
          `${say}: its middle over the felt, less half its height, mm`,
        ).toBeLessThanOrEqual(0.5);
        expect(
          b.strokeStep(),
          `${say}: the largest step of a wrist in the last stroke, mm`,
        ).toBeLessThanOrEqual(STROKE_STEP_MM);
        const big = b.bigStep();
        expect(
          big.mm,
          `${say}: the largest other step of a wrist, mm (the ${big.side} wrist at tick ${big.tick}, in it ${big.holds})`,
        ).toBeLessThanOrEqual(REACH_STEP_MM + 0.01);
      }
      console.log(
        `a far place, MEASURED: ${places.length} rows, the farthest from its place ${offMost.toFixed(1)} mm, the stroke's largest step ${strokeMost.toFixed(2)} mm, no other step over ${REACH_STEP_MM.toFixed(2)} mm`,
      );
    },
    LONG,
  );
  it(
    "a carry across the other hand (the lead's B1382, 7): a stack and the keys carried by the left hand to a place on the right hand's side, held there, let go and the hand back: no wrist steps over 36.67 mm in any tick",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      const feltY = config.seat.tableHeightM;
      // MEASURED before the round way (src/hands/sources/mouse.ts, roundTo), the largest step of a wrist in these
      // rows, in this order: 169.0, 169.5, 166.9, 322.7 and 122.7 mm
      // AND WHERE THE THING ENDS (the lead's B1455, 3 d), for the two places no standing thing stands at. MEASURED
      // before the stroke's line kept clear (mouse.ts, STROKE_TURNS_DEG): the keys sent to (0.44, 0) were let go
      // 0.25 m over the felt, 0.2 m over the other wrist, into the whiskey bottle, and lay 499.0 mm from the place.
      // (0.3, 0.2) is 28 mm from the bottle's axis and (0.2, 0.3) 47 mm from his glass's: no end is held there.
      const places: [string, number, number, boolean][] = [
        ["stack", 0.44, 0, true],
        ["keys", 0.44, 0, true],
        ["stack", 0.3, 0.2, false],
        ["keys", 0.2, 0.3, false],
        ["stack", 0.15, 0.45, false],
      ];
      let offMost = 0;
      let emptyTop = 0;
      let nearest = Infinity;
      for (const side of HAND_SIDES) {
        for (const [what, px, pz, ends] of places) {
          const b = bench(side);
          const id =
            what === "keys"
              ? tablePort.all(b.world).find((s) => s.kind === "keys")!.id
              : ownThings(b)[0];
          const by = b.take(id);
          const say = `mouse on the ${side} hand, ${id} in the ${by} hand, across to (${px}, ${pz})`;
          expect(by, `${say}: taken`).toBe("left");
          b.mark();
          const apart = () => {
            nearest = Math.min(
              nearest,
              dist(b.world.hands.left.wrist.p, b.world.hands.right.wrist.p),
            );
          };
          expect(
            b.to([px, feltY, pz], 0.0001),
            `${say}: the place is in the frame`,
          ).toBe(true);
          for (let i = 0; i < 90; i++) {
            b.step(1);
            apart();
          }
          b.mouse.push(b.world.tick, { type: "up" });
          for (let i = 0; i < 200; i++) {
            b.step(1);
            apart();
          }
          expect(b.holder(id), `${say}: let go`).toBeNull();
          const big = b.bigStep();
          expect(
            big.mm,
            `${say}: the largest step of a wrist, mm (the ${big.side} wrist at tick ${big.tick}, in it ${big.holds})`,
          ).toBeLessThanOrEqual(REACH_STEP_MM + 0.01);
          expect(
            b.strokeStep(),
            `${say}: the largest step of a wrist in the last stroke, mm`,
          ).toBeLessThanOrEqual(STROKE_STEP_MM);
          emptyTop = Math.max(emptyTop, b.emptyTop());
          if (ends) {
            const at = tablePort.shape(b.world, id)!.p;
            const off = Math.hypot(at[0] - px, at[2] - pz) * 1000;
            offMost = Math.max(offMost, off);
            expect(
              off,
              `${say}: how far from the place it lies, mm`,
            ).toBeLessThanOrEqual(10);
          }
        }
      }
      console.log(
        `a carry across the other hand, MEASURED: ${HAND_SIDES.length * places.length} rows, no wrist step over ${REACH_STEP_MM.toFixed(2)} mm, a stack and the keys sent to (0.44, 0) lie ${offMost.toFixed(1)} mm from it at the most; NOT HELD here: an empty wrist stood as high as ${emptyTop.toFixed(4)} m and the wrists came as near as ${nearest.toFixed(4)} m`,
      );
    },
    LONG,
  );

  it(
    "the last stroke, a card (B1319, 2 c): a card of his held fan, taken by the other hand and let go over a place past the bound, comes to rest within 10 mm of the pointer's place; the fan's hand brings the card within the taking hand's reach, and no wrist goes past the bound",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      const feltY = config.seat.tableHeightM;
      const key = (b: ReturnType<typeof bench>, what: "turn" | "switch") => {
        const code = mouseKeys.keys.find((k) => k.do === what)!.codes[0];
        b.mouse.push(b.world.tick, { type: "key", code, down: true });
        b.step(3);
        b.mouse.push(b.world.tick, { type: "key", code, down: false });
        b.step(18);
      };
      for (const [place, px, pz] of CARD_PLACES) {
        const b = bench("right");
        // the ante by a stack laid past the line, and the deal
        const stack = ownThings(b)[0];
        expect(b.take(stack), "the ante's stack: taken").not.toBeNull();
        expect(b.to([0, feltY, 0.09], 0.7)).toBe(true);
        b.step(30);
        b.up();
        for (
          let i = 0;
          i < hz * 90 &&
          !(
            tablePort.shape(b.world, "fan.You") &&
            tablePort.playerCards(b.world).length === 5 &&
            b.world.game.pending?.actor === "You"
          );
          i++
        )
          b.step(1);
        expect(
          tablePort.playerCards(b.world).length,
          "his five cards are dealt",
        ).toBe(5);
        // the fan into the right hand, its faces to his eyes; the mouse to the left hand
        if (b.mouse.active() !== "right") key(b, "switch");
        expect(b.take("fan.You"), "the fan: taken").toBe("right");
        key(b, "turn");
        b.step(Math.round(0.8 * hz));
        key(b, "switch");
        b.up();
        expect(b.mouse.active()).toBe("left");
        expect(
          b.world.hands.right.holds,
          "the fan stays in the right hand",
        ).toBe("fan.You");
        const card = tablePort
          .playerCards(b.world)
          .find((k) => k.place === place)!;
        const by = b.take(card.id);
        const say = `the card at place ${place} of the fan (${card.id}), to (${px}, ${pz})`;
        expect(by, `${say}: taken by the left hand`).toBe("left");
        expect(
          b.to([px, feltY, pz], 0.7),
          `${say}: the place is in the frame`,
        ).toBe(true);
        b.step(30);
        expect(b.holder(card.id), `${say}: in the hand, the button held`).toBe(
          "left",
        );
        // let go, and read where the card first lies still (the game takes a card slid over the line away after)
        b.mouse.push(b.world.tick, { type: "up" });
        const lies = () => [...tablePort.shape(b.world, card.id)!.p] as Vec3;
        let was = lies();
        let still = 0;
        // THE TABLE'S OWN ANSWER (the lead's B1347, 2): where the table's own steps, played on a copy
        // (TablePort.restOf), bring this card to rest from where the hand has it and as fast as it is going, read
        // at each tick of the stroke; the last one before the hand lets go is kept. Where nothing is in the way
        // that is the pointer's place; where the table lets no thing lie it is short of it or beside it.
        let told: Vec3 | null = null;
        for (let i = 0; i < 150 && still < 6; i++) {
          b.step(1);
          const now = lies();
          if (b.holder(card.id) !== null)
            told = tablePort.restOf!(
              b.world,
              card.id,
              now,
              now.map((v, k) => (v - was[k]) * hz) as Vec3,
            );
          still =
            b.holder(card.id) === null && dist(now, was) < 1e-9 ? still + 1 : 0;
          was = now;
        }
        expect(b.holder(card.id), `${say}: let go`).toBeNull();
        expect(still, `${say}: the card lies still`).toBe(6);
        const rest = was;
        const offMm = Math.hypot(rest[0] - px, rest[2] - pz) * 1000;
        if (process.env.REACH_ROWS)
          console.log(
            `${say}: rest ${rest.map((v) => v.toFixed(4)).join(" ")} off ${offMm.toFixed(2)} mm, farthest wrist ${b.farthest().toFixed(4)}, lean ${b.leanMost().toFixed(4)}, fastest wrist ${b.fastest().toFixed(3)} m/s`,
          );
        // within 10 mm of the pointer's place; where the table's own slide ends farther from it than that, within
        // 10 mm of the place the table gives
        const toldOffMm = told
          ? Math.hypot(told[0] - px, told[2] - pz) * 1000
          : 0;
        const fromToldMm =
          told && toldOffMm > 10
            ? Math.hypot(rest[0] - told[0], rest[2] - told[2]) * 1000
            : offMm;
        if (process.env.REACH_ROWS)
          console.log(
            `${say}: the table's own answer at the let-go ${told ? told.map((v) => v.toFixed(4)).join(" ") : "none"} (${toldOffMm.toFixed(2)} mm from the pointer's place); the rest from it ${fromToldMm.toFixed(2)} mm`,
          );
        expect(
          fromToldMm,
          toldOffMm > 10
            ? `${say}: from the place the table gives (its slide ends ${toldOffMm.toFixed(1)} mm from the pointer's place), mm`
            : `${say}: from the pointer's place at rest, mm`,
        ).toBeLessThanOrEqual(10);
        expect(
          b.farthest(),
          `${say}: the farthest a wrist stood from its shoulder, metres`,
        ).toBeLessThanOrEqual(BOUND_M + 1e-6);
        expect(
          b.leanMost(),
          "the farthest a shoulder leaned, metres",
        ).toBeLessThanOrEqual(LEAN_M + 1e-6);
        expect(
          b.glassPushedMm(),
          `${say}: his glass moved with no hand closed on it, mm`,
        ).toBe(0);
      }
    },
    LONG,
  );

  it(
    "a card's take-back (the lead's B1382, 8; B1347, 1): a card of his fan stroked to a place past the bound and pressed again inside game.commitSeconds comes back to a hand that waits inside the bound; the game has not taken it, and no wrist goes past the bound",
    () => {
      HOVER.onArm = true;
      BOUND.on = true;
      const feltY = config.seat.tableHeightM;
      const commitTicks = Math.round(config.game.commitSeconds * hz);
      const slides = typeof tablePort.slideBack === "function";
      const key = (b: ReturnType<typeof bench>, what: "turn" | "switch") => {
        const code = mouseKeys.keys.find((k) => k.do === what)!.codes[0];
        b.mouse.push(b.world.tick, { type: "key", code, down: true });
        b.step(3);
        b.mouse.push(b.world.tick, { type: "key", code, down: false });
        b.step(18);
      };
      const rows: string[] = [];
      let inHand = 0;
      let busy = 0;
      for (const [place, px, pz] of CARD_PLACES) {
        const b = bench("right");
        const stack = ownThings(b)[0];
        expect(b.take(stack), "the ante's stack: taken").not.toBeNull();
        expect(b.to([0, feltY, 0.09], 0.7)).toBe(true);
        b.step(30);
        b.up();
        for (
          let i = 0;
          i < hz * 90 &&
          !(
            tablePort.shape(b.world, "fan.You") &&
            tablePort.playerCards(b.world).length === 5 &&
            b.world.game.pending?.actor === "You"
          );
          i++
        )
          b.step(1);
        expect(
          tablePort.playerCards(b.world).length,
          "his five cards are dealt",
        ).toBe(5);
        if (b.mouse.active() !== "right") key(b, "switch");
        expect(b.take("fan.You"), "the fan: taken").toBe("right");
        key(b, "turn");
        b.step(Math.round(0.8 * hz));
        key(b, "switch");
        b.up();
        const card = tablePort
          .playerCards(b.world)
          .find((k) => k.place === place)!;
        const by = b.take(card.id);
        const say = `the card at place ${place} of the fan (${card.id}), to (${px}, ${pz})`;
        expect(by, `${say}: taken by the left hand`).toBe("left");
        expect(b.to([px, feltY, pz], 0.7)).toBe(true);
        b.step(30);
        b.mouse.push(b.world.tick, { type: "up" });
        const lies = () =>
          [...(tablePort.shape(b.world, card.id)?.p ?? [9, 9, 9])] as Vec3;
        let was = lies();
        let still = 0;
        let stroke = 0;
        for (; stroke < 150 && still < 3; stroke++) {
          b.step(1);
          const now = lies();
          still =
            b.holder(card.id) === null && dist(now, was) < 1e-9 ? still + 1 : 0;
          was = now;
        }
        expect(still, `${say}: lies still`).toBe(3);
        const rest = lies();
        const past = HAND_SIDES.map((hand) => b.from(hand, card.id));
        // the button down on it again, inside game.commitSeconds of its rest
        if (Math.hypot(rest[0] - px, rest[2] - pz) > 0.01) b.to(rest, 0.2);
        b.mark();
        b.mouse.push(b.world.tick, { type: "down" });
        let after = 0;
        for (; after < commitTicks - 3 && b.holder(card.id) === null; after++)
          b.step(1);
        const back = b.holder(card.id);
        const out = b.bigStep();
        b.mark();
        b.step(4);
        const came = b.bigStep();
        b.mark();
        b.step(16);
        const later = b.bigStep();
        const asked =
          HAND_SIDES.map((x) => b.world.hands.more[x].slide).find(
            (sl) => sl && sl.id === card.id,
          ) ?? null;
        const now = lies();
        const still1 = tablePort
          .playerCards(b.world)
          .some((k) => k.id === card.id);
        const line = `${say}: rest ${rest.map((v) => v.toFixed(4)).join(" ")}, from the shoulders ${past.map((v) => v.toFixed(4)).join(" and ")} m; at rest ${stroke} ticks after the button is up; ${back === null ? "in no hand" : `in the ${back} hand ${after} ticks after the press`}; the table ${slides ? (asked ? `asked, its slide ${asked.arrives ? "arrives" : "ends short"} at (${asked.ends[0].toFixed(3)}, ${asked.ends[1].toFixed(3)})` : "not asked") : "has no slide"}; lies ${now.map((v) => v.toFixed(4)).join(" ")}; largest wrist step to the hold ${out.mm.toFixed(2)} mm, in the 4 ticks after ${came.mm.toFixed(2)} mm, in the 16 after those ${later.mm.toFixed(2)} mm; farthest wrist ${b.farthest().toFixed(4)} m; still one of his cards ${still1}; pending ${JSON.stringify(b.world.game.pending)}`;
        rows.push(line);
        if (process.env.REACH_ROWS) console.log(line);
        expect(
          b.farthest(),
          `${say}: the farthest a wrist stood from its shoulder, metres`,
        ).toBeLessThanOrEqual(BOUND_M + 1e-6);
        expect(still1, `${say}: still a card of his`).toBe(true);
        expect(
          b.glassPushedMm(),
          `${say}: his glass moved with no hand closed on it, mm`,
        ).toBe(0);
        if (back !== null) {
          inHand++;
          expect(
            Math.max(came.mm, later.mm),
            `${say}: the wrist's largest step in one tick in the 20 ticks after the hold, mm`,
          ).toBeLessThanOrEqual(5);
        } else if (asked)
          expect(
            Math.hypot(now[0] - asked.ends[0], now[2] - asked.ends[1]),
            `${say}: lies where the table's slide ended, metres`,
          ).toBeLessThanOrEqual(0.001);
        else if (
          past[0] > BOUND_M + LEAN_M &&
          past[1] <= BOUND_M + LEAN_M &&
          b.world.hands.right.holds === "fan.You"
        ) {
          // within the reach of the hand that holds the fan and past the other's: not reached for, and it does
          // not move (the bar's row 2, above)
          busy++;
          expect(dist(now, rest) * 1000, `${say}: moved, mm`).toBe(0);
        } else
          expect(
            back,
            `${say}: neither in a hand nor asked back of the table`,
          ).not.toBeNull();
        b.up();
      }
      console.log(
        `a card's take-back, MEASURED on this tree's table: ${CARD_PLACES.length} rows, ${inHand} back in a hand, ${busy} within the reach of the hand that holds the fan and not reached for, ${CARD_PLACES.length - inHand - busy} asked back of the table and ended short in no hand`,
      );
    },
    LONG,
  );

  it.each([false, true])(
    "his own glass is not pushed (B1286, 5): 0 mm by the idle hand that follows the pointer onto it, and 0 mm by the take, with the mouse on either hand (the bound's flag on: %s)",
    (bound) => {
      HOVER.onArm = true;
      BOUND.on = bound;
      // the numbers the hover keeps clear by are the table's own
      expect(PUSH.grip).toEqual(HAND.gripOffset);
      expect(PUSH.radiusM).toBe(HAND.pushRadiusM);
      expect(PUSH.belowM).toBe(HAND.palmBelowM);
      for (const side of HAND_SIDES) {
        const b = bench(side);
        const lay = [...tablePort.shape(b.world, "glass.You")!.p] as Vec3;
        const movedMm = () =>
          dist(tablePort.shape(b.world, "glass.You")!.p, lay) * 1000;
        // the pointer onto the glass, across it and back, and round it
        for (const [dx, dz] of [
          [0, 0],
          [0.12, -0.1],
          [-0.12, 0.1],
          [0, -0.12],
          [0.1, 0.08],
          [0, 0],
        ]) {
          b.to([lay[0] + dx, lay[1], lay[2] + dz], 0.25);
          b.step(20);
        }
        expect(
          movedMm(),
          `mouse on the ${side} hand: the glass moved by the idle hand, mm`,
        ).toBe(0);
        // the button down on it: the glass has not moved across the felt on the tick a hand has it
        b.aim("glass.You");
        expect(
          movedMm(),
          `mouse on the ${side} hand: the glass moved by the pointer put on it again, mm`,
        ).toBe(0);
        b.mouse.push(b.world.tick, { type: "down" });
        for (let i = 0; i < 300 && b.holder("glass.You") === null; i++) {
          b.step(1);
          if (b.holder("glass.You") === null)
            expect(
              movedMm(),
              `mouse on the ${side} hand: the glass moved before a hand had it, mm`,
            ).toBe(0);
        }
        expect(
          b.holder("glass.You"),
          `mouse on the ${side} hand: the glass taken by`,
        ).toBe("right");
        b.step(30);
        b.up();
        expect(b.holder("glass.You")).toBeNull();
        expect(b.farthest()).toBeLessThanOrEqual(BOUND_M + 1e-6);
        expect(
          b.leanMost(),
          "the farthest a shoulder leaned, metres",
        ).toBeLessThanOrEqual(LEAN_M + 1e-6);
        expect(
          b.glassPushedMm(),
          "his glass moved with no hand closed on it, mm",
        ).toBe(0);
      }
    },
    LONG,
  );

  it(
    "the way back (?handsHover=0): with the flag off a carried thing goes where the pointer goes, as it did",
    () => {
      HOVER.onArm = false;
      const b = bench("left");
      const roll = tablePort
        .playerMoney(b.world)
        .find((m) => m.id.startsWith("roll."))!.id;
      expect(b.take(roll)).toBe("left");
      b.to(farPlace(b), 0.4);
      b.step(2 * hz);
      expect(b.holder(roll)).toBe("left");
      expect(b.farthest()).toBeGreaterThan(1.0);
      expect(
        b.glassPushedMm(),
        "his glass moved with no hand closed on it, mm",
      ).toBe(0);
    },
    LONG,
  );

  it(
    "with the bound's flag off, as the page runs it: a carried stack goes to the pot in the hand, as it did",
    () => {
      HOVER.onArm = true;
      BOUND.on = false;
      const b = bench("left");
      const stack = tablePort
        .playerMoney(b.world)
        .find((m) => m.id.startsWith("stack."))!.id;
      expect(b.take(stack)).toBe("left");
      b.to(farPlace(b), 0.4);
      b.step(2 * hz);
      expect(b.holder(stack)).toBe("left");
      expect(b.farthest()).toBeGreaterThan(BOUND_M);
      expect(
        b.glassPushedMm(),
        "his glass moved with no hand closed on it, mm",
      ).toBe(0);
    },
    LONG,
  );
  // DIFFERENCE 3 (the lead's B1382, 7). MEASURED before the mend: the empty right hand, free again beside the whiskey
  // bottle after a put-down at the far place, was put over the bottle's top, the wrist from 0.805 m to 1.065 m in
  // one tick (the shoulder is at 1.04 m), and stood there; and a hand free again beside a glass was put over it in
  // one tick, 58.6 to 129.6 mm. Now a thing taller than a glass is gone round, and the hand rises where it is.
  // THE BARS, on each of his six things carried to the far place by the mouse on each hand, held there 2 s, let go,
  // and 200 ticks more: no wrist steps farther in one tick than the reach's own largest (2.2 m/s: 36.67 mm), and an
  // empty hand's wrist stands no higher than 0.90 m. With the bound's flag on a stack and the keys leave by the
  // last stroke (B1319, 2 c and d): MEASURED before the lead's B1401 (3) its five steps were 75.0 mm (a stack) and
  // 53.5 mm (the keys), four of them with the thing in the hand; the stroke's most is now the reach's own speed
  // (src/hands/sources/mouse.ts, STROKE) and those rows are held to the same bar.
  const REACH_STEP_MM = (2.2 / hz) * 1000;
  // (the lead's B1455, 2: the last stroke's own five steps, kept apart in the bench, are 55 mm or under)
  const STROKE_STEP_MM = 55;
  const EMPTY_TOP_M = 0.9;
  // Each case walks three nights to the first ante (a row is a night of its own), so that a slow machine keeps it
  // inside the limit: 24 rows in 8 cases.
  for (const on of [true, false])
    for (const side of HAND_SIDES)
      for (const group of [0, 1])
        it(
          `an empty hand that waits stays low and no wrist is put anywhere in one tick: the bound's flag ${on ? "on" : "off"}, the mouse on the ${side} hand, ${group === 0 ? "his stack, roll and keys" : "the house card, the ranking card and his glass"}`,
          () => {
            HOVER.onArm = true;
            BOUND.on = on;
            let first: ReturnType<typeof bench> | null = bench(side);
            const ids = ownThings(first).slice(group * 3, group * 3 + 3);
            for (const id of ids) {
              const b = first ?? bench(side);
              first = null;
              const bottle = [
                ...tablePort.shape(b.world, "whiskey_bottle")!.p,
              ] as Vec3;
              const by = b.take(id);
              const say = `the flag ${on ? "on" : "off"}, mouse on the ${side} hand, ${id} in the ${by} hand`;
              expect(by, `${say}: taken`).not.toBeNull();
              b.mark();
              expect(
                b.to(farPlace(b), 1.4),
                `${say}: the far place is in the frame`,
              ).toBe(true);
              b.step(2 * hz);
              b.mouse.push(b.world.tick, { type: "up" });
              b.step(200);
              const big = b.bigStep();
              if (process.env.REACH_ROWS)
                console.log(
                  `${say}: largest step ${big.mm.toFixed(2)} mm (${big.side}, holds ${big.holds}, tick ${big.tick}), an empty wrist's highest ${b.emptyTop().toFixed(4)} m, the bottle moved ${(dist(tablePort.shape(b.world, "whiskey_bottle")!.p, bottle) * 1000).toFixed(2)} mm, his glass pushed ${b.glassPushedMm().toFixed(2)} mm`,
                );
              expect(
                big.mm,
                `${say}: the largest step of a wrist in one tick, mm (the ${big.side} wrist, holding ${big.holds})`,
              ).toBeLessThanOrEqual(REACH_STEP_MM + 0.01);
              expect(
                b.strokeStep(),
                `${say}: the largest step of a wrist in the last stroke, mm`,
              ).toBeLessThanOrEqual(STROKE_STEP_MM);
              expect(
                b.emptyTop(),
                `${say}: the highest an empty hand's wrist stood, metres`,
              ).toBeLessThanOrEqual(EMPTY_TOP_M);
              expect(
                dist(tablePort.shape(b.world, "whiskey_bottle")!.p, bottle) *
                  1000,
                `${say}: the bottle moved, mm`,
              ).toBe(0);
              expect(
                b.glassPushedMm(),
                `${say}: his glass moved with no hand closed on it, mm`,
              ).toBe(0);
            }
          },
          LONG,
        );
});
