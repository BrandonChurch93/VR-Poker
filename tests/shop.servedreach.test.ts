// WHAT SAL SERVES CAN BE TAKEN FROM THE SEAT (the lead's B9564, B9572: "take a regression with the actual world and
// reach, first item and multiple"; "opposite and same hand, mouse and emulated reach as available"; "contact, not
// extra arm length"). The table chooses each place (src/scenes/table/bought.ts, landing.ts): the felt where a place
// is clear, else the floor. Nothing here moves a thing, a hand or the eyes: the buys go in as presses, the real
// night serves them, and then (a) the mouse player looks, leans (E) and presses, with each hand, and (b) the made-up
// player's hand takes it with the hands' own bound and lean on. Bars are the hands' own (the arm's two bones from
// the leaned shoulder, the lean at the most of each player): none is made here. DECIDED (shop_builder): the hand on
// the thing's own side is barred; the hand across is measured and printed, not barred (a thing low by the right of
// the chair is not asked of the left hand). Waits are by state, bounded in ticks; metres are printed as measures.
// A headset: UNKNOWN.
import { afterAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Inputs, Thing, Vec3, World } from "../src/core/world";
import { dist } from "../src/hands/math";
import { BOUND, REACH } from "../src/hands/reach";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { MOUSE_LEAN, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { kindOf } from "../src/scenes/table/kinds";
import { FLOOR, LANDING } from "../src/scenes/table/landing";
import { CRATE, SIDE_TABLE } from "../src/scenes/table/layout";

type Side = "left" | "right";
const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
/** The most ticks one served thing may take from its buy to its rest (a fixture's bound, not the shop's clock). */
const SERVE_MOST = 2400;
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const xyz = (p: readonly number[]) => `(${p.map((v) => v.toFixed(3)).join(", ")})`;

/** What is bought, in order from tick 30 ten ticks apart, and which of them (from 0) the hand goes for. */
interface Case { name: string; buys: string[]; nth: number }
const CASES: Case[] = [
  { name: "the first boombox", buys: ["boombox"], nth: 0 },
  { name: "the second boombox", buys: ["boombox", "boombox"], nth: 1 },
  { name: "the third boombox", buys: ["boombox", "boombox", "boombox"], nth: 2 },
  { name: "a flare after a camera", buys: ["camera", "flare"], nth: 1 },
  { name: "a camera after a camera", buys: ["camera", "camera"], nth: 1 },
  { name: "the third camera", buys: ["camera", "camera", "camera"], nth: 2 },
  { name: "a lighter after a camera", buys: ["camera", "lighter"], nth: 1 },
  { name: "the first camera", buys: ["camera"], nth: 0 },
];

/** The night with these things bought and at rest, under a source of the test's hands. */
const served = (c: Case, source: (world: World) => { name: string; at(tick: number, w: Readonly<World>): Inputs }) => {
  const night = startNight({ preset: "night.later", seed: config.seed });
  const world = night.engine.world;
  const inner = source(world);
  let n = 0;
  night.setSource({
    name: inner.name,
    gripBlend: 1,
    at(tick: number, w: Readonly<World>) {
      const i = inner.at(tick, w);
      const k = (n - 30) / 10;
      if (n >= 30 && Number.isInteger(k) && k < c.buys.length) i.presses.push(`shop.buy:${c.buys[k]}`);
      n++;
      return i;
    },
  } as Parameters<typeof night.setSource>[0]);
  const mine = (): Thing[] => world.shop.bought.map((row) => world.things.list.find((t) => t.data?.bought === row.uid)).filter((t): t is Thing => !!t);
  const read = { wristMost: 0, headMost: 0, held: 0 };
  let watched: string | null = null;
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      const head = world.hands.head.p;
      read.headMost = Math.max(read.headMost, dist(head, seatHead));
      if (!watched) continue;
      for (const hand of ["left", "right"] as const) {
        if (world.hands[hand].holds !== watched) continue;
        read.held++;
        const S = shoulderOf(hand, config);
        read.wristMost = Math.max(read.wristMost, dist(world.hands[hand].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]));
      }
    }
  };
  const limit = SERVE_MOST * c.buys.length;
  const queue = night.set.shop.engine().buying.queue;
  const ready = () => world.shop.bought.length === c.buys.length && mine().length === c.buys.length && mine().every((t) => t.asleep && t.where !== "air" && t.where !== "away");
  while (world.tick < limit && !ready()) step(1);
  if (!ready()) throw new Error(`${c.name}: not all served and at rest by tick ${limit}: bought ${world.shop.bought.map((b) => b.item).join(", ") || "nothing"}, the queue ${queue.map((o) => `${o.itemId}:${o.phase}`).join(", ") || "empty"}`);
  step(60);
  const thing = mine()[c.nth]!;
  expect(world.shop.bought.map((b) => b.item)).toEqual(c.buys);
  return { night, world, step, read, thing, others: mine().filter((t) => t.id !== thing.id).map((t) => ({ id: t.id, p: [...t.p] as Vec3 })), watch: () => { watched = thing.id; } };
};

/** By the mouse: the look to its side to the look's limits, the pointer on it, E, the press. */
const byMouse = (c: Case, hand: Side) => {
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  const n = served(c, () => mouse);
  const { world, step, thing } = n;
  const lay: Vec3 = [thing.p[0], thing.p[1], thing.p[2]];
  const where = thing.where;
  let x = 0;
  let y = -0.2;
  const go = (tx: number, ty: number, ticks: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((tx - x0) * i) / ticks;
      y = y0 + ((ty - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  // Where the pointer goes: the top of a thing by the floor (it is seen from above), the middle of one on the felt.
  const top = (): Vec3 => (where === "floor" ? [thing.p[0], thing.p[1] + kindOf(thing.kind).size[1] / 2, thing.p[2]] : [thing.p[0], thing.p[1], thing.p[2]]);
  const inPicture = () => {
    const s = mouse.screenOf(top());
    return !!s && Math.abs(s[0]) <= 1 && Math.abs(s[1]) <= 1;
  };
  if (hand === "left") {
    key("switch", true);
    step(2);
    key("switch", false);
    step(10);
  }
  const fromSeat = inPicture();
  if (!fromSeat) {
    // A drag on empty space from the picture's upper corner away from the thing to the lower corner on its side.
    const side = thing.p[0] < 0 ? -1 : 1;
    go(-0.9 * side, 0.95, 5);
    mouse.push(world.tick, { type: "down" });
    step(2);
    go(0.9 * side, -0.95, 20);
    mouse.push(world.tick, { type: "up" });
    step(5);
  }
  const looked = inPicture();
  n.watch();
  let s = mouse.screenOf(top());
  if (s && looked) {
    go(s[0], s[1], 24);
    step(10);
    key("lean", true);
    step(60);
    for (const ticks of [18, 6]) {
      s = mouse.screenOf(top());
      if (s) go(s[0], s[1], ticks);
      step(10);
    }
    mouse.push(world.tick, { type: "down" });
    step(120);
  }
  const took: Side | null = world.hands.right.holds === thing.id ? "right" : world.hands.left.holds === thing.id ? "left" : null;
  const told = `${c.name} by the mouse, the ${hand} hand: it lay at ${xyz(lay)} (${where}); in the picture from the seat ${fromSeat}, after the look ${looked}; taken by ${took ?? "no hand"}; wrist at most ${n.read.wristMost.toFixed(3)} m from the leaned shoulder (arm ${ARM_M} m); eyes at most ${n.read.headMost.toFixed(3)} m from the seat (the lean at the most ${MOUSE_LEAN.mostM} m)`;
  return { ...n, took, looked, told, lay };
};

const wasBound = BOUND.on;
const wasReach = REACH.on;
afterAll(() => {
  BOUND.on = wasBound;
  REACH.on = wasReach;
});

/** The made-up player's night: the same buys under the scripted hands, the bound and the lean on. */
const scripted = (c: Case, hand: Side) => {
  BOUND.on = true;
  REACH.on = true;
  const night = startNight({ preset: "night.later", seed: config.seed });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const i = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      const k = (n - 30) / 10;
      if (n >= 30 && Number.isInteger(k) && k < c.buys.length) i.presses.push(`shop.buy:${c.buys[k]}`);
      n++;
      return i;
    },
  } as Parameters<typeof night.setSource>[0]);
  const mine = (): Thing[] => world.shop.bought.map((row) => world.things.list.find((t) => t.data?.bought === row.uid)).filter((t): t is Thing => !!t);
  const limit = SERVE_MOST * c.buys.length;
  const ready = () => world.shop.bought.length === c.buys.length && mine().length === c.buys.length && mine().every((t) => t.asleep && t.where !== "air" && t.where !== "away");
  while (world.tick < limit && !ready()) night.engine.step(1);
  if (!ready()) throw new Error(`${c.name}: not all served and at rest by tick ${limit}: bought ${world.shop.bought.map((b) => b.item).join(", ") || "nothing"}`);
  night.engine.step(60);
  const thing = mine()[c.nth]!;
  const lay: Vec3 = [thing.p[0], thing.p[1], thing.p[2]];
  const where = thing.where;
  hands.add([{ do: "take", hand, thing: thing.id }] as Parameters<typeof hands.add>[0]);
  let held = 0;
  let wristMost = 0;
  let headMost = 0;
  let lifted = 0;
  for (let k = 0; k < 400; k++) {
    night.engine.step(1);
    const head = world.hands.head.p;
    headMost = Math.max(headMost, dist(head, seatHead));
    if (world.hands[hand].holds !== thing.id) continue;
    held++;
    const S = shoulderOf(hand, config);
    wristMost = Math.max(wristMost, dist(world.hands[hand].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]));
    lifted = Math.max(lifted, dist(world.hands[hand].wrist.p, lay));
  }
  const told = `${c.name} by the made-up ${hand} hand (bound and lean on): it lay at ${xyz(lay)} (${where}); held ${held} of 400 ticks; wrist at most ${wristMost.toFixed(3)} m from the leaned shoulder (arm ${ARM_M} m); eyes at most ${headMost.toFixed(3)} m from the seat (lean at the most ${REACH.leanMostM} m)`;
  return { held, wristMost, headMost, told, lay };
};

/** The hand on the thing's own side: the right for a thing right of the seat's middle. */
const ownSide = (lay: Vec3): Side => (lay[0] < 0 ? "left" : "right");

describe("what Sal serves can be taken from the seat, the first thing and the ones after it (B9564, B9572)", () => {
  it("the two floor places beside the chair are the middles of their strips, to the mm, and a boombox laid along either stands 10 mm clear of both sides", () => {
    const half = kindOf("boombox").size[2] / 2;
    const strips = [
      { at: LANDING.floorAt, x0: FLOOR.chair.x1, x1: SIDE_TABLE.x0 },
      { at: LANDING.floorLeftAt, x0: CRATE.x1, x1: FLOOR.chair.x0 },
    ];
    for (const s of strips) {
      expect(Math.abs(s.at[0] - (s.x0 + s.x1) / 2), `the place ${xyz(s.at)} in the strip x ${s.x0} to ${s.x1}`).toBeLessThanOrEqual(0.0005 + 1e-9);
      expect(s.at[0] - half - s.x0).toBeGreaterThanOrEqual(0.01);
      expect(s.x1 - (s.at[0] + half)).toBeGreaterThanOrEqual(0.01);
    }
    expect(LANDING.floorLeftAt[1], "beside the chair as the first place is").toBe(LANDING.floorAt[1]);
  });

  for (const c of CASES) {
    it(`${c.name}: the mouse player's hand on its side takes it, the wrist on the arm (the hand across is printed)`, () => {
      BOUND.on = wasBound;
      REACH.on = wasReach;
      const first = byMouse(c, "right");
      const second = byMouse(c, "left");
      const own = ownSide(first.lay) === "right" ? first : second;
      const other = own === first ? second : first;
      console.log(own.told);
      console.log(`  across: ${other.told}`);
      expect(own.looked, "his own look brings it into the picture").toBe(true);
      expect(own.took, "the hand on its side took it").toBe(ownSide(first.lay));
      expect(own.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
      expect(own.read.headMost).toBeLessThanOrEqual(MOUSE_LEAN.mostM + 0.001);
      // What else he bought lies where it lay: the take moved nothing but its own thing.
      for (const o of own.others) expect(dist(own.world.things.list.find((t) => t.id === o.id)!.p, o.p), `${o.id} lies where it lay`).toBeLessThan(0.005);
    }, 300_000);

    it(`${c.name}: the made-up player's hand on its side takes it inside the arm and the lean (the hand across is printed)`, () => {
      try {
        const right = scripted(c, "right");
        const left = scripted(c, "left");
        const own = ownSide(right.lay) === "right" ? right : left;
        console.log(own.told);
        console.log(`  across: ${(own === right ? left : right).told}`);
        expect(own.held, "the hand on its side held it").toBeGreaterThan(0);
        expect(own.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
        expect(own.headMost).toBeLessThanOrEqual(REACH.leanMostM + 0.001);
      } finally {
        BOUND.on = wasBound;
        REACH.on = wasReach;
      }
    }, 300_000);
  }
});
