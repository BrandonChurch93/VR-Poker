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
import type { World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { eyesOf } from "../src/scenes/table/layout";
import { DRAWN_HEAD_ASK_M, manAt, newWorkMemory, touchesHeard } from "../src/shop/hears";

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
});
