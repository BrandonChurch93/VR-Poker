// WHEN THE SHOP ASKS FOR SAL'S HEAD AS DRAWN (found Dec 7, 2026, 8:29 to 8:37 PM MT).
// Since Sal's second's 80f8c892 world.men.Sal.headDrawn is a read: asking for its p or q makes his sum of that
// tick. The shop's zones asked for both hands on every tick of every night, and MEASURED on a scratch of the shop's
// eefc57cd with 80f8c892, tests/table.dealjoin.test.ts alone ran 70.1 s without the zones' read and 104.8 s with it;
// three rows of tests/shop.nightover-press.test.ts ran over the default 30 s in the group (33.8, 32.8, 32.1 s).
// The rows here: with the hands where a night leaves them the shop asks nothing of his head as drawn; with a wrist
// or a held thing at his head, his head leant as far as the serve leans it, it asks and hears as before.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { startNight } from "../src/capture/worldtake";
import { eyesOf } from "../src/scenes/table/layout";
import { CLIPPERS_BLADE_M, DRAWN_HEAD_ASK_M, DRAWN_HEAD_LEAN_M, HEAD_REACH_M, manAt, newWorkMemory, outOfChairMiddle, touchesHeard, worksHeard } from "../src/shop/hears";

type Vec3 = [number, number, number];
type Quat = [number, number, number, number];
const dist = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const hz = config.clock.tickHz;

/** The world with a row laid on Sal that counts each time p or q of his head as drawn is asked for. */
const counting = (world: World, head: { p: Vec3; q: Quat; halfM: Vec3; radiusM: number }) => {
  const asked = { times: 0 };
  const row = {
    get p(): Vec3 { asked.times += 1; return head.p; },
    get q(): Quat { asked.times += 1; return head.q; },
    halfM: head.halfM,
    radiusM: head.radiusM,
  };
  return { world: { ...world, men: { ...world.men, Sal: { ...world.men.Sal, headDrawn: row } } } as World, asked };
};
/** The world with the right hand empty, its real wrist at `at`, still. */
const wristAt = (world: World, at: Vec3): World => {
  const more = world.hands.more!;
  return {
    ...world,
    hands: { ...world.hands, right: { ...world.hands.right, holds: null }, more: { ...more, right: { ...more.right, real: { ...more.right.real, p: at }, v: [0, 0, 0], letGoAt: -1, blockedBy: null } } },
  } as World;
};
/** The world with running clippers held still in the left hand, settled in its grip, at `at`. */
const CLIPPERS_ID = "row.clippers";
const clippersHeldAt = (world: World, at: Vec3): World => {
  const more = world.hands.more!;
  const thing = { id: CLIPPERS_ID, kind: "clippers", p: at, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: false, heldBy: "left", where: "hand", owner: "You", data: {} };
  return {
    ...world,
    things: { ...world.things, list: [...world.things.list, thing] },
    hands: { ...world.hands, left: { ...world.hands.left, holds: CLIPPERS_ID, gripBlend: 1 }, more: { ...more, left: { ...more.left, thing: { ...(more.left as { thing?: object }).thing, p: at } } } },
  } as unknown as World;
};
/** The most the middle of Sal's head as drawn stood from world.men.Sal.head, in and out of a serve (MEASURED Dec 7, 2026, 7:23 PM MT, night.later seed 1987, the clippers bought), metres. */
const LEAN_MOST_M = 0.2903;

describe("the shop asks for Sal's head as drawn only when a hand or a held thing is near him", () => {
  it("600 ticks of a night with the hands where the night leaves them: touchesHeard and manAt ask nothing of his head as drawn (p and q asked 0 times), and nothing is heard", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const mem = newWorkMemory();
    let asked = 0; let heard = 0; let wrists = 0; let nearest = Infinity; let given = 0;
    for (let i = 0; i < 600; i++) {
      night.engine.step(1);
      const drawn = world.men.Sal.headDrawn;
      if (!drawn) continue;
      given += 1;
      // His own numbers of this tick, read here once (this file's read, not the shop's), then counted from there on.
      const c = counting(world, { p: [...drawn.p] as Vec3, q: [...drawn.q] as Quat, halfM: drawn.halfM, radiusM: drawn.radiusM });
      heard += touchesHeard(c.world, undefined, world.tick, hz, mem).length;
      for (const side of ["left", "right"] as const) {
        const real = world.hands.more?.[side]?.real?.p;
        if (!real) continue;
        wrists += 1;
        nearest = Math.min(nearest, dist(real, world.men.Sal.head as Vec3));
        if (manAt(c.world, [real[0], real[1], real[2]]) === "Sal") heard += 1;
      }
      asked += c.asked.times;
    }
    const told = `600 ticks: his head as drawn given on ${given}; real wrists read ${wrists} times, the nearest ${(nearest * 1000).toFixed(0)} mm from world.men.Sal.head; p and q asked for ${asked} times; heard ${heard}`;
    console.log(`MEASURED ${told}`);
    expect(given, told).toBe(600);
    expect(wrists, told).toBe(1200);
    expect(heard, told).toBe(0);
    expect(asked, told).toBe(0);
  });

  // VINCE AND DONNIE LEAN IN (the lead's B4384, Dec 8, 2026). Their stand-in heads come inside the first look of a
  // wrist at rest when they lean in to play; their heads as drawn stay where they are (MEASURED on the join's
  // 01b414f69, 7:45 PM MT, three nights of 40,000 ticks: the middle of Vince's head as drawn 241.1 mm from his eyes
  // of the layout at the most, Donnie's 152.1 mm; their stand-in heads 305.5 and 345.2 mm). A wrist's look opened by
  // the stand-in head asked a sum on every such tick: night.first, 40,000 ticks, seed 2: 336 sums of Vince's and 860
  // of Donnie's for nothing, 12 of them on a tick the table had summed him too (tests/men.headcost); seed 1987: 432
  // and 996, and 12.
  it("600 ticks of the same night: Vince's and Donnie's stand-in heads come inside the first look of a wrist at rest, their eyes of the layout do not, and touchesHeard asks nothing of either head as drawn (p and q asked 0 times) and hears nothing", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const mem = newWorkMemory();
    const men = ["Vince", "Donnie"] as const;
    const read = { Vince: { given: 0, asked: 0, standIn: 0, eyes: 0 }, Donnie: { given: 0, asked: 0, standIn: 0, eyes: 0 } };
    let heard = 0;
    for (let i = 0; i < 600; i++) {
      night.engine.step(1);
      // A row on each of the two that counts each ask of p or q and hands on his own (asked for only if the shop asks: this file makes no sum).
      const rows = Object.fromEntries(men.map((man) => {
        const drawn = world.men[man].headDrawn;
        if (!drawn) return [man, world.men[man]];
        read[man].given += 1;
        const row = {
          get p(): Vec3 { read[man].asked += 1; return drawn.p as Vec3; },
          get q(): Quat { read[man].asked += 1; return drawn.q as Quat; },
          halfM: drawn.halfM,
          radiusM: drawn.radiusM,
        };
        return [man, { ...world.men[man], headDrawn: row }];
      }));
      for (const man of men) {
        const wrists = (["left", "right"] as const).map((side) => world.hands.more?.[side]?.real?.p).filter((p): p is Vec3 => Array.isArray(p));
        if (wrists.some((p) => dist(p, world.men[man].head as Vec3) <= DRAWN_HEAD_ASK_M)) read[man].standIn += 1;
        if (wrists.some((p) => dist(p, eyesOf(man)) <= DRAWN_HEAD_ASK_M)) read[man].eyes += 1;
      }
      heard += touchesHeard({ ...world, men: { ...world.men, ...rows } } as World, undefined, world.tick, hz, mem).length;
    }
    const told = men.map((man) => `${man}: his head as drawn given on ${read[man].given} ticks of 600; a wrist within ${DRAWN_HEAD_ASK_M.toFixed(2)} m of his stand-in head on ${read[man].standIn} ticks, of his eyes of the layout on ${read[man].eyes}; p and q asked for ${read[man].asked} times`).join(" | ") + ` | heard ${heard}`;
    console.log(`MEASURED ${told}`);
    for (const man of men) {
      expect(read[man].given, told).toBe(600);
      expect(read[man].standIn, told).toBeGreaterThan(0);
      expect(read[man].eyes, told).toBe(0);
      expect(read[man].asked, told).toBe(0);
    }
    expect(heard, told).toBe(0);
  });

  // A HELD THING'S LOOK, THE SAME WAY (the lead's B4501, B4523, Dec 8, 2026). MEASURED on the join's 4dde93261 with
  // the wrist's mend: in tests/table.dealjoin.test.ts and tests/hands.playthrough.test.ts a thing in a hand opened
  // the look by the stand-in side alone 400 times (60 Donnie; 318 Sal, 22 Donnie), each a sum, and on every one of
  // them the thing was 0.85 to 1.02 m from the middle of the head as drawn, where manAt reaches 0.40 m. What manAt
  // can hear is within HEAD_REACH_M of the middle, and the middle within DRAWN_HEAD_LEAN_M of his eyes of the
  // layout (the row THE LEAN'S BOUND): within DRAWN_HEAD_ASK_M of his eyes. The eyes' side alone opens for it.
  // SEEN FAILING Dec 8, 2026, 8:51 PM MT (p and q asked for 200 times of Sal's head, 80 of Vince's, 140 of
  // Donnie's; the thing 0.61, 0.81 and 0.84 m at the nearest from the middle of the head as drawn).
  // IT STAYS RED, marked as an expected fail under its name (the lead's B4556 (1), 9:00 PM MT): the mend tried,
  // manAt by the eyes alone, turned this row green (asked 0, 0, 0) and turned the guard below red ("the same lean,
  // a thing 0.39 m over the middle of his head as drawn ... manAt asks and the thing is at Sal": that row lays
  // his head as drawn 0.2903 m straight over his stand-in head, 0.4613 m from his eyes of the layout, 41.3 mm
  // past DRAWN_HEAD_LEAN_M; the thing 0.8502 m from his eyes and 0.6803 m from his stand-in head). A guard is not
  // weakened and no number is added: the stand-in side stays open for a held thing, and the mend is not in the tree.
  it.fails("NOT MET (B4501, B4556 (1)): A HELD THING OPENS THE LOOK BY THE STAND-IN SIDE ALONE, FOR NOTHING: 600 ticks of the same night, a thing 0.83 m from each man's eyes of the layout on the line to the player's nearer wrist: their stand-in heads come within 0.82 m of it, it is over 0.40 m from every head as drawn, and manAt asks nothing of that man's head as drawn (p and q asked 0 times) and does not find him", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const men = ["Sal", "Vince", "Donnie"] as const;
    const read = Object.fromEntries(men.map((man) => [man, { asked: 0, standIn: 0, eyes: 0, found: 0, nearest: Infinity }])) as Record<(typeof men)[number], { asked: number; standIn: number; eyes: number; found: number; nearest: number }>;
    const OUT_M = DRAWN_HEAD_ASK_M + 0.01;
    for (let i = 0; i < 600; i++) {
      night.engine.step(1);
      const wrists = (["left", "right"] as const).map((side) => world.hands.more?.[side]?.real?.p).filter((p): p is Vec3 => Array.isArray(p));
      for (const man of men) {
        // The world with a row on THIS man alone that counts each ask of p or q of his head as drawn (the thing may
        // well be within the look of another man's eyes: that ask is his, and is not counted here).
        const own = world.men[man].headDrawn;
        expect(own, `${man}'s head as drawn is given`).toBeTruthy();
        const row = {
          get p(): Vec3 { read[man].asked += 1; return own!.p as Vec3; },
          get q(): Quat { read[man].asked += 1; return own!.q as Quat; },
          halfM: own!.halfM,
          radiusM: own!.radiusM,
        };
        const counted = { ...world, men: { ...world.men, [man]: { ...world.men[man], headDrawn: row } } } as World;
        const eyes = eyesOf(man);
        const wrist = wrists.reduce((a, b) => (dist(a, eyes) <= dist(b, eyes) ? a : b));
        const l = dist(wrist, eyes);
        const thing: Vec3 = [eyes[0] + ((wrist[0] - eyes[0]) / l) * OUT_M, eyes[1] + ((wrist[1] - eyes[1]) / l) * OUT_M, eyes[2] + ((wrist[2] - eyes[2]) / l) * OUT_M];
        if (dist(thing, world.men[man].head as Vec3) <= DRAWN_HEAD_ASK_M) read[man].standIn += 1;
        if (dist(thing, eyes) <= DRAWN_HEAD_ASK_M) read[man].eyes += 1;
        // The head as drawn itself, read from the night's own row (not counted): how near the thing is to it.
        const drawn = world.men[man].headDrawn;
        if (drawn) read[man].nearest = Math.min(read[man].nearest, dist(thing, drawn.p as Vec3));
        if (manAt(counted, thing) === man) read[man].found += 1;
      }
    }
    const told = men.map((man) => `${man}: a thing ${OUT_M.toFixed(2)} m from his eyes of the layout within ${DRAWN_HEAD_ASK_M.toFixed(2)} m of his stand-in head on ${read[man].standIn} ticks of 600, of his eyes on ${read[man].eyes}; at the nearest ${read[man].nearest.toFixed(4)} m from the middle of his head as drawn; p and q of his head asked for ${read[man].asked} times; manAt found him on ${read[man].found} ticks`).join(" | ");
    console.log(`MEASURED ${told}`);
    for (const man of men) {
      expect(read[man].eyes, told).toBe(0);
      expect(read[man].nearest, told).toBeGreaterThan(HEAD_REACH_M);
      expect(read[man].found, told).toBe(0);
    }
    expect(read.Vince.standIn + read.Donnie.standIn + read.Sal.standIn, told).toBeGreaterThan(0);
    for (const man of men) expect(read[man].asked, told).toBe(0);
  });

  it("his head as drawn 290 mm over his stand-in head (the most the serve was measured to lean it), an empty wrist at rest 20 mm over its crown: the shop asks, and hears a hand on Sal's head", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    night.engine.step(30);
    const drawn = world.men.Sal.headDrawn!;
    const standIn = world.men.Sal.head as Vec3;
    const head = { p: [standIn[0], standIn[1] + LEAN_MOST_M, standIn[2]] as Vec3, q: [0, 0, 0, 1] as Quat, halfM: drawn.halfM, radiusM: drawn.radiusM };
    const wrist: Vec3 = [head.p[0], head.p[1] + head.halfM[1] + 0.02, head.p[2]];
    const c = counting(wristAt(world, wrist), head);
    const got = touchesHeard(c.world, undefined, world.tick, hz, newWorkMemory());
    const told = `the wrist ${(dist(wrist, standIn) * 1000).toFixed(0)} mm from world.men.Sal.head and 20 mm over the drawn crown; p and q asked for ${c.asked.times} times; heard ${JSON.stringify(got)}`;
    console.log(`MEASURED ${told}`);
    expect(c.asked.times, told).toBeGreaterThan(0);
    expect(got, told).toEqual([{ kind: "head_pat", man: "Sal" }]);
  });

  it("the same lean, a thing 0.39 m over the middle of his head as drawn (within the shop's reach of 0.4 m of it): manAt asks and the thing is at Sal", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    night.engine.step(30);
    const drawn = world.men.Sal.headDrawn!;
    const standIn = world.men.Sal.head as Vec3;
    const leant = { p: [standIn[0], standIn[1] + LEAN_MOST_M, standIn[2]] as Vec3, q: [0, 0, 0, 1] as Quat, halfM: drawn.halfM, radiusM: drawn.radiusM };
    const thing: Vec3 = [leant.p[0], leant.p[1] + 0.39, leant.p[2]];
    const c = counting(world, leant);
    const at = manAt(c.world, thing);
    const told = `the thing ${(dist(thing, standIn) * 1000).toFixed(0)} mm from world.men.Sal.head and 390 mm from the middle of his head as drawn: at ${at}; p and q asked for ${c.asked.times} times`;
    console.log(`MEASURED ${told}`);
    expect(c.asked.times, told).toBeGreaterThan(0);
    expect(at, told).toBe("Sal");
  });

  // The lead's B3179 (1), Dec 7, 2026: the hands' own gate (HEAD_GATE_M of src/hands/head-ball.ts, their d21d252d:
  // a wrist within 0.76 m of the man's eyes of the layout) lets the hand's solid of his head be read; the shop's
  // first look must never be narrower than it, in the hands' own measure.
  /** The hands' gate, metres: read from their file where it is on this tree; else the number the lead's B3179 (1) names. */
  const handsGate = (): { m: number; from: string } => {
    const file = "src/hands/head-ball.ts";
    const found = existsSync(file) ? /export const HEAD_GATE_M = ([0-9.]+);/.exec(readFileSync(file, "utf8")) : null;
    return found ? { m: Number(found[1]), from: `HEAD_GATE_M of ${file}` } : { m: 0.76, from: "the number of the lead's B3179 (1); the hands' file is not on this tree" };
  };

  it("the shop's first look (DRAWN_HEAD_ASK_M) is never smaller than the hands' gate", () => {
    const gate = handsGate();
    const told = `DRAWN_HEAD_ASK_M ${DRAWN_HEAD_ASK_M} m; the hands' gate ${gate.m} m (${gate.from})`;
    console.log(`MEASURED ${told}`);
    expect(gate.m, told).toBeGreaterThan(0);
    expect(DRAWN_HEAD_ASK_M, told).toBeGreaterThanOrEqual(gate.m);
  });

  it("a wrist 5 mm inside the hands' gate of Sal's eyes of the layout, on the side away from his stand-in head: the shop asks for his head as drawn", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    night.engine.step(30);
    const drawn = world.men.Sal.headDrawn!;
    const standIn = world.men.Sal.head as Vec3;
    const eyes = eyesOf("Sal") as Vec3;
    const apart = dist(eyes, standIn);
    const away: Vec3 = apart > 1e-6 ? [(eyes[0] - standIn[0]) / apart, (eyes[1] - standIn[1]) / apart, (eyes[2] - standIn[2]) / apart] : [0, 1, 0];
    const reach = handsGate().m - 0.005;
    const wrist: Vec3 = [eyes[0] + away[0] * reach, eyes[1] + away[1] * reach, eyes[2] + away[2] * reach];
    const c = counting(wristAt(world, wrist), { p: [...drawn.p] as Vec3, q: [...drawn.q] as Quat, halfM: drawn.halfM, radiusM: drawn.radiusM });
    touchesHeard(c.world, undefined, world.tick, hz, newWorkMemory());
    const told = `Sal's eyes of the layout ${(apart * 1000).toFixed(0)} mm from world.men.Sal.head; the wrist ${(dist(wrist, eyes) * 1000).toFixed(0)} mm from his eyes of the layout and ${(dist(wrist, standIn) * 1000).toFixed(0)} mm from world.men.Sal.head; p and q asked for ${c.asked.times} times`;
    console.log(`MEASURED ${told}`);
    expect(apart, told).toBeGreaterThan(0.005);
    expect(c.asked.times, told).toBeGreaterThan(0);
  });

  // THE TAKE-OFF'S LEAN (Sal's second's a12e5c7c carries it in his sum; MEASURED Dec 7, 2026, 10:12 PM MT): staged as
  // his tests/scene.sal.head-takeoff.test.ts stages it (Buy for the clippers on tick 30, world.shop.takeOff named
  // for the bought thing from tick 601, 228 ticks; since B10257 from the tick after the stage below is come to). On every tick a thing is put 0.39 m from the middle of his head
  // as drawn (within the shop's reach of 0.4 m of it), on the side away from his eyes of the layout.
  // RED Dec 7, 2026, 10:12 PM MT with DRAWN_HEAD_ASK_M 0.76: not at Sal on 58 ticks (642 to 699), the thing up to
  // 795.5 mm from his eyes of the layout. Passes at 0.80 and at 0.82 (10:13 PM MT).
  /** How far past the top of his head as drawn (along the head's own up) the rows hold running clippers, metres: on his crown, inside the blade's reach; and clear of it, outside. The rows' own numbers. */
  const ON_CROWN_M = 0.03;
  const CLEAR_OF_CROWN_M = 0.15;
  /** The place `past` metres past the top of his head as drawn, along the head's own up. */
  const overCrown = (h: { p: readonly number[]; q: readonly number[]; halfM: readonly number[] }, past: number): Vec3 => {
    const [x, y, z, w] = h.q as Quat;
    const up: Vec3 = [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)];
    const far = h.halfM[1] + past;
    return [h.p[0] + up[0] * far, h.p[1] + up[1] * far, h.p[2] + up[2] * far];
  };
  /** The staged serve is stepped no more than this many times (B10257). */
  const STAGE_ENDS_BY_TICKS = 2400;
  /** The staged serve and take-off, read once for the rows under it. */
  let stagedRead: { stepped: number; ticks: number; missed: number; firstMissed: number; lastMissed: number; farEyes: number; farEyesTick: number; farNearer: number; farNearerTick: number; outTicks: number; outFirst: number; outLast: number; outActions: string[]; farStandIn: number; thingFarEyes: number; cuts: string[]; offHair: number; firstOffHair: number; lastOffHair: number; clearCuts: string[]; clearAtHair: number; halfUp: number; since: number } | undefined;
  const staged = () => {
    if (stagedRead) return stagedRead;
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []) as unknown as { at(tick: number, w: Readonly<World>): Inputs };
    let n = 0;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = hands.at(tick, w);
        if (n === 30) inputs.presses.push("shop.buy:clippers");
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    const eyes = eyesOf("Sal") as Vec3;
    const read = { stepped: 0, ticks: 0, missed: 0, firstMissed: -1, lastMissed: -1, farEyes: 0, farEyesTick: -1, farNearer: 0, farNearerTick: -1, outTicks: 0, outFirst: -1, outLast: -1, outActions: [] as string[], farStandIn: 0, thingFarEyes: 0, cuts: [] as string[], offHair: 0, firstOffHair: -1, lastOffHair: -1, clearCuts: [] as string[], clearAtHair: 0, halfUp: 0 };
    // Running clippers (switched on before) held on his crown as drawn on every tick; and others held clear of it.
    const hairMem = newWorkMemory();
    hairMem.on.add(CLIPPERS_ID);
    const clearMem = newWorkMemory();
    clearMem.on.add(CLIPPERS_ID);
    const look = (): void => {
      const p = world.men.Sal.headDrawn?.p;
      if (!p) return;
      read.ticks += 1;
      const fromEyes = dist(p, eyes);
      if (fromEyes > read.farEyes) { read.farEyes = fromEyes; read.farEyesTick = world.tick; }
      // The nearer of the middles the shop's look has on this tick: his eyes of the layout, and, only while his row
      // names the action that takes him out of his chair, that action's own middle (src/shop/hears.ts, OUT_OF_CHAIR).
      const second = outOfChairMiddle(world, "Sal");
      const nearer = second ? Math.min(fromEyes, dist(p, second)) : fromEyes;
      if (nearer > read.farNearer) { read.farNearer = nearer; read.farNearerTick = world.tick; }
      if (second) {
        read.outTicks += 1; if (read.outFirst < 0) read.outFirst = world.tick; read.outLast = world.tick;
        const action = String(world.men.Sal.action);
        if (!read.outActions.includes(action)) read.outActions.push(action);
      }
      read.farStandIn = Math.max(read.farStandIn, dist(p, world.men.Sal.head as Vec3));
      const away: Vec3 = fromEyes > 1e-6 ? [(p[0] - eyes[0]) / fromEyes, (p[1] - eyes[1]) / fromEyes, (p[2] - eyes[2]) / fromEyes] : [0, 1, 0];
      const thing: Vec3 = [p[0] + away[0] * 0.39, p[1] + away[1] * 0.39, p[2] + away[2] * 0.39];
      read.thingFarEyes = Math.max(read.thingFarEyes, dist(thing, eyes));
      if (manAt(world, thing) !== "Sal") { read.missed += 1; if (read.firstMissed < 0) read.firstMissed = world.tick; read.lastMissed = world.tick; }
      const drawn = world.men.Sal.headDrawn!;
      read.halfUp = drawn.halfM[1];
      for (const act of worksHeard(clippersHeldAt(world, overCrown(drawn, ON_CROWN_M)), undefined, hairMem)) if (act.item === "clippers" && act.kind === "cut") read.cuts.push(`${act.zone} of ${act.man} on tick ${world.tick}`);
      for (const act of worksHeard(clippersHeldAt(world, overCrown(drawn, CLEAR_OF_CROWN_M)), undefined, clearMem)) if (act.item === "clippers" && act.kind === "cut") read.clearCuts.push(`${act.zone} of ${act.man} on tick ${world.tick}`);
      if (clearMem.zoneAt.has(CLIPPERS_ID)) read.clearAtHair += 1;
      if (!hairMem.zoneAt.has(CLIPPERS_ID)) { read.offHair += 1; if (read.firstOffHair < 0) read.firstOffHair = world.tick; read.lastOffHair = world.tick; }
    };
    // One step of the night, counted here and nowhere else, then the read.
    const startedOn = world.tick;
    let servedUid = "";
    const stepOne = (): void => {
      night.engine.step(1);
      read.stepped += 1;
      if (world.shop.serve?.item === "clippers") servedUid = world.shop.serve.uid;
      look();
    };
    for (let i = 0; i < 600; i++) stepOne();
    // B10257 (the lead, Dec 17, 2026), the stage of tests/scene.sal.head-takeoff.test.ts: since Sal takes the price
    // by hand before he serves and the first serve waits for the first hand to begin, the clippers bought on tick 30
    // do not lie on the table after 600 ticks. The stage goes on, tick by tick and read on every tick as before, to
    // the first tick the game's own rule could name a thing (src/shop/takeoff.ts: no serve runs, Sal not dealing):
    // the clippers of that serve on the table, the player's, in no hand and asleep; world.shop.serve null; Sal idle.
    // It stops at STAGE_ENDS_BY_TICKS steps whatever the night does, and each part of the stage is then asked by
    // name. The rows asked 888 ticks read, the old stage's 600 + 228 + 60: they ask now that his head as drawn was
    // given on every step counted, as many as the stage has (MEASURED on Q5 5e0e4eadbe: the thing named from tick
    // 889, 1,176 stepped and 1,176 read).
    const lies = () => world.things.list.find((t) => servedUid !== "" && t.data?.bought === servedUid && t.data?.item === "clippers" && t.kind === "clippers" && t.owner === "You" && t.where === "table" && t.heldBy === null && t.asleep === true);
    const atStage = (): boolean => world.shop.serve === null && world.men.Sal.action === "idle" && lies() !== undefined;
    while (read.stepped < STAGE_ENDS_BY_TICKS && !atStage()) stepOne();
    const stageSteps = read.stepped;
    expect(stageSteps, `the stage is come to within ${STAGE_ENDS_BY_TICKS} steps`).toBeLessThan(STAGE_ENDS_BY_TICKS);
    expect(world.tick - startedOn, "every step counted is a tick of the world, to the stage").toBe(stageSteps);
    expect(servedUid, "a serve of the clippers was seen").not.toBe("");
    expect(world.shop.serve, `no serve runs at the stage's end (step ${stageSteps})`).toBeNull();
    expect(world.men.Sal.action, `Sal is idle at the stage's end (step ${stageSteps})`).toBe("idle");
    const bought = lies();
    expect(bought, `the clippers of serve ${servedUid}, the player's, lie asleep on the table in no hand at the stage's end (step ${stageSteps})`).toBeDefined();
    const since = world.tick + 1;
    for (let i = 0; i < 228 + 60; i++) {
      night.engine.step(1);
      read.stepped += 1;
      (world.shop as { takeOff: unknown }).takeOff = world.tick - since < 227 ? { thing: bought!.id, since } : null;
      look();
    }
    expect(read.stepped - stageSteps, "the take-off's 228 ticks and 60 after are stepped whole").toBe(228 + 60);
    expect(world.tick - startedOn, "every step counted is a tick of the world, to the end").toBe(read.stepped);
    stagedRead = { ...read, since };
    return stagedRead;
  };
  const stagedTold = (read: NonNullable<typeof stagedRead>): string =>
    `${read.ticks} ticks read (the serve, then the take-off from tick ${read.since}): the middle of his head as drawn at most ${(read.farEyes * 1000).toFixed(1)} mm from his eyes of the layout (tick ${read.farEyesTick}), ${(read.farNearer * 1000).toFixed(1)} mm from the nearer middle of the look (tick ${read.farNearerTick}; the second middle open on ${read.outTicks} ticks, ${read.outFirst} to ${read.outLast}, of ${JSON.stringify(read.outActions)}) and ${(read.farStandIn * 1000).toFixed(1)} mm from world.men.Sal.head; the thing at most ${(read.thingFarEyes * 1000).toFixed(1)} mm from his eyes of the layout; not at Sal on ${read.missed} ticks${read.missed ? ` (${read.firstMissed} to ${read.lastMissed})` : ""}`;

  it("through Sal's serve and his take-off of the clippers, a thing 0.39 m from the middle of his head as drawn on the side away from his eyes of the layout is at Sal on every tick", () => {
    const read = staged();
    const told = stagedTold(read);
    console.log(`MEASURED ${told}`);
    expect(read.ticks, told).toBe(read.stepped);
    expect(read.missed, told).toBe(0);
  });

  // SAL'S HAIR IS ON HIS HEAD AS DRAWN (the lead's B3301 (4), B3339 (2), B3370: the stand-in for a man's hair comes
  // out where his head as drawn is in the world). Through the same serve and take-off, running clippers held 30 mm
  // past the top of his head as drawn (along the head's own up) are at his hair on every tick: one cut when they
  // come, none after. And clippers held 150 mm past the top, further than the blade is long, are at it on no tick.
  // RED Dec 8, 2026, 1:23 AM MT with his hair read at world.men.Sal.head (up to 434.7 mm from his head as drawn):
  // clippers 0.15 m over the middle of his head as drawn not at his hair on 417 of 888 ticks, six cuts.
  // RED Dec 8, 2026, 1:40 AM MT, the first row as it stands (not at his hair on 888 of 888 ticks, no cut), (a) with the stand-in and (b) with his hair read at the
  // middle of his head as drawn and CLIPPERS_CUT_REACH_M (0.19 m; the top of his head is 242.9 mm over the middle).
  it("through Sal's serve and his take-off, running clippers held 30 mm past the top of his head as drawn are at his hair on every tick: one cut when they come, none after", () => {
    const read = staged();
    const told = `${stagedTold(read)}; the clippers ${ON_CROWN_M} m past the top of his head as drawn (${(read.halfUp * 1000).toFixed(1)} mm over its middle), CLIPPERS_BLADE_M ${CLIPPERS_BLADE_M}: not at his hair on ${read.offHair} ticks${read.offHair > 0 ? ` (${read.firstOffHair} to ${read.lastOffHair})` : ""}; cuts heard: ${read.cuts.join("; ") || "none"}`;
    console.log(`MEASURED ${told}`);
    expect(read.ticks, told).toBe(read.stepped);
    expect(read.offHair, told).toBe(0);
    expect(read.cuts.length, told).toBe(1);
  });
  it("through Sal's serve and his take-off, running clippers held 150 mm past the top of his head as drawn, further off than the blade is long, are at his hair on no tick and cut nothing", () => {
    const read = staged();
    const told = `${stagedTold(read)}; the clippers ${CLEAR_OF_CROWN_M} m past the top of his head as drawn (${(read.halfUp * 1000).toFixed(1)} mm over its middle), CLIPPERS_BLADE_M ${CLIPPERS_BLADE_M}: at his hair on ${read.clearAtHair} ticks; cuts heard: ${read.clearCuts.join("; ") || "none"}`;
    console.log(`MEASURED ${told}`);
    expect(read.ticks, told).toBe(read.stepped);
    expect(read.clearAtHair, told).toBe(0);
    expect(read.clearCuts, told).toEqual([]);
  });

  // THE WIDER LOOK IS THE FIRST LOOK ALONE (the lead's B8269, Dec 16, 2026: keep 0.45 "if (and only if) this is a
  // broad-phase optimization, with the actual narrow-phase touch criteria kept. Prove near (20 mm), far (150 mm) on
  // the displaced head, not a weaker bar"). DRAWN_HEAD_ASK_M is read on one line of src/shop/hears.ts, the first
  // look that says FAR before his head as drawn is asked for; what is AT him is said after it, by his head as drawn
  // alone (HEAD_REACH_M of its middle for a thing; the blade's length from his hair for the clippers), and those
  // are as they were. Read on every tick of the staged serve on which his head as drawn stands further than 0.40 m
  // from his eyes of the layout (the displaced head; the furthest tick is among them):
  //   NEAR  running clippers 20 mm past the top of his head as drawn are at his hair; a thing 20 mm inside
  //         HEAD_REACH_M of the middle, on the side away from his eyes, is at Sal.
  //   FAR   running clippers 150 mm past the top are not at his hair and cut nothing; a thing 150 mm past
  //         HEAD_REACH_M of the middle, on the same side, is at no man.
  it("THE WIDER LOOK HEARS NO MORE AND NO LESS (B8269): on every tick of the serve with Sal's head as drawn over 0.40 m from his eyes of the layout, 20 mm is at him and 150 mm is not, by his head as drawn alone", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []) as unknown as { at(tick: number, w: Readonly<World>): Inputs };
    let n = 0;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = hands.at(tick, w);
        if (n === 30) inputs.presses.push("shop.buy:clippers");
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    const eyes = eyesOf("Sal") as Vec3;
    const NEAR_M = 0.02, FAR_M = 0.15, DISPLACED_M = 0.4;
    const read = { ticks: 0, far: 0, farTick: -1, nearOffHair: [] as number[], nearNotAtSal: [] as number[], farAtHair: [] as number[], farCuts: [] as string[], farAtAMan: [] as string[], nearCuts: 0 };
    const nearMem = newWorkMemory();
    nearMem.on.add(CLIPPERS_ID);
    const farMem = newWorkMemory();
    farMem.on.add(CLIPPERS_ID);
    for (let i = 0; i < 600; i++) {
      night.engine.step(1);
      const drawn = world.men.Sal.headDrawn;
      if (!drawn?.p) continue;
      const lean = dist(drawn.p, eyes);
      // The clippers are held there on every tick (their memory is a held thing's), and read on the displaced ticks.
      for (const act of worksHeard(clippersHeldAt(world, overCrown(drawn, NEAR_M)), undefined, nearMem)) if (act.item === "clippers" && act.kind === "cut") read.nearCuts += 1;
      for (const act of worksHeard(clippersHeldAt(world, overCrown(drawn, FAR_M)), undefined, farMem)) if (act.item === "clippers" && act.kind === "cut") read.farCuts.push(`${act.zone} of ${act.man} on tick ${world.tick}`);
      if (farMem.zoneAt.has(CLIPPERS_ID)) read.farAtHair.push(world.tick);
      if (!(lean > DISPLACED_M)) continue;
      read.ticks += 1;
      if (lean > read.far) { read.far = lean; read.farTick = world.tick; }
      if (!nearMem.zoneAt.has(CLIPPERS_ID)) read.nearOffHair.push(world.tick);
      const away: Vec3 = [(drawn.p[0] - eyes[0]) / lean, (drawn.p[1] - eyes[1]) / lean, (drawn.p[2] - eyes[2]) / lean];
      const at = (m: number): Vec3 => [drawn.p[0] + away[0] * m, drawn.p[1] + away[1] * m, drawn.p[2] + away[2] * m];
      if (manAt(world, at(HEAD_REACH_M - NEAR_M)) !== "Sal") read.nearNotAtSal.push(world.tick);
      const farMan = manAt(world, at(HEAD_REACH_M + FAR_M));
      if (farMan !== null) read.farAtAMan.push(`${farMan} on tick ${world.tick}`);
    }
    const told = `THE WIDER LOOK (B8269): ${read.ticks} ticks of the serve with his head as drawn over ${DISPLACED_M} m from his eyes of the layout, at the most ${(read.far * 1000).toFixed(1)} mm (tick ${read.farTick}); DRAWN_HEAD_ASK_M ${DRAWN_HEAD_ASK_M} m, HEAD_REACH_M ${HEAD_REACH_M} m, CLIPPERS_BLADE_M ${CLIPPERS_BLADE_M} m. NEAR (20 mm): clippers off his hair on ${read.nearOffHair.length} ticks, the thing not at Sal on ${read.nearNotAtSal.length}; ${read.nearCuts} cut in the 600. FAR (150 mm): clippers at his hair on ${read.farAtHair.length} ticks of the 600, cuts [${read.farCuts.join(", ")}], the thing at a man [${read.farAtAMan.join(", ")}]`;
    console.log(`MEASURED ${told}`);
    expect(read.ticks, told).toBeGreaterThan(0);
    expect(read.far, told).toBeGreaterThan(0.42);
    expect(read.nearOffHair, told).toEqual([]);
    expect(read.nearNotAtSal, told).toEqual([]);
    expect(read.nearCuts, told).toBe(1);
    expect(read.farAtHair, told).toEqual([]);
    expect(read.farCuts, told).toEqual([]);
    expect(read.farAtAMan, told).toEqual([]);
    // What is at him is said by these and no other number: as they were before the look was widened.
    expect({ reach: HEAD_REACH_M, blade: CLIPPERS_BLADE_M }, told).toEqual({ reach: 0.4, blade: 0.06 });
  });

  // THE LEAN'S BOUND (the lead's B3240 (2), Dec 7, 2026). DRAWN_HEAD_ASK_M is HEAD_REACH_M plus a bound on how far
  // the middle of his head as drawn leans from his eyes of the layout. A move of his that leans it further than the
  // bound must show red here by name, not go unseen. The bar is this row's own number, the lead's: 0.42 m.
  // RED Dec 7, 2026, 10:27 PM MT with the bar tried at 0.40: the lean 405.5 mm against 0.4 m; put back to 0.42 after.
  // RED Dec 16, 2026, 12:10 AM MT on lead/gameplay 581f0651: the lean 433.1 mm (tick 250, Sal's serve as he plays it
  // now) against 0.42. THE MEND IS THE ONE THIS ROW NAMES, a wider look: the bound and DRAWN_HEAD_LEAN_M are 0.45
  // (the shop asks from 0.85 m, was 0.82: it looks from further, never from nearer). A lean past 0.45 is red here.
  // RED Dec 16, 2026, 3:20 AM MT on lead/gameplay b36a6909d: 640.8 mm (tick 444). Sal now takes the price himself
  // ("take the money": he stands and bends over the felt), a move this row had never seen. THE BAR IS NOT RAISED (the
  // lead's B8461: "do not raise the bound on the broad filter. Identify a conservative take-specific location for
  // the real head"). WHAT IS RESTATED, plainly: the lean is measured from the NEARER MIDDLE OF THE LOOK. On every
  // tick outside that one action the only middle is his eyes of the layout, as before, and the bar is the same 0.45;
  // while his row names "take the money" the look has that action's own middle too (the hands' HEAD_GATE_LEAN), and
  // the bar from the nearer of the two is the same 0.45. The second middle must be open on no tick of any other action.
  const LEAN_BOUND_BAR_M = 0.45;
  it("THE LEAN'S BOUND: over the staged serve and take-off the middle of Sal's head as drawn is never further than 0.45 m from the nearer middle of the shop's look (his eyes of the layout; and, only while he takes the money, that action's own middle), and DRAWN_HEAD_ASK_M is the shop's reach (0.4 m) plus that bound", () => {
    const read = staged();
    const told = `THE LEAN'S BOUND (B3240): ${stagedTold(read)}; the bound ${LEAN_BOUND_BAR_M} m; DRAWN_HEAD_ASK_M ${DRAWN_HEAD_ASK_M} m, HEAD_REACH_M ${HEAD_REACH_M} m, DRAWN_HEAD_LEAN_M ${DRAWN_HEAD_LEAN_M} m`;
    console.log(`MEASURED ${told}`);
    expect(read.ticks, told).toBe(read.stepped);
    expect(read.farNearer, `${told}. A MOVE OF HIS LEANS HIS HEAD FURTHER THAN THE BOUND: the shop's look shuts before its own reach ends`).toBeLessThanOrEqual(LEAN_BOUND_BAR_M);
    expect(read.outActions, `${told}. The second middle is one action's alone`).toEqual(["take the money"]);
    expect(read.outTicks, told).toBeGreaterThan(0);
    expect(read.outTicks, `${told}. The second middle is open through that take and no longer`).toBeLessThan(read.ticks / 2);
    expect(DRAWN_HEAD_LEAN_M, told).toBe(LEAN_BOUND_BAR_M);
    expect(DRAWN_HEAD_ASK_M, told).toBe(HEAD_REACH_M + DRAWN_HEAD_LEAN_M);
  });
});
