import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Vec3 } from "../../src/core/world";
import { gripFor, isWrapped, WRAP_GRIPS } from "../../src/hands/grips";
import { add, dist } from "../../src/hands/math";
import type { TablePort } from "../../src/hands/port";
import { handsSystem } from "../../src/hands/system";
import { realTablePort } from "../../src/hands/table-port";
import { setTable } from "../../src/scenes/table/setup";
import { makeThing } from "../../src/scenes/table/things";

const seed = 16526;
const point: Vec3 = [.1, .84, .24];
const reach = .14 + .2;

it("matches near filtered by grip, including exact reach, ties, paths and nonfinite positions", () => {
  const w = emptyWorld(config, seed), port = realTablePort();
  setTable(w.things);
  const bottle = makeThing(w.things, "beer_bottle", [.31, .84, .24], { id: "tie.z" });
  makeThing(w.things, "beer_bottle", bottle.p, { id: "tie.a" });
  const edge = dist(point, bottle.p) - port.shape(w, bottle.id)!.radius;
  const compare = (r: number) => {
    for (const side of ["left", "right"] as const) {
      const before = port.near(w, point, r, side).filter(isWrapped);
      const after = port.nearWrapped!(w, point, r, side)!;
      expect(after).toStrictEqual(before);
      after.forEach((s, i) => {
        expect(s.p).toBe(before[i].p);
        expect(s.q).toBe(before[i].q);
      });
    }
  };
  for (const r of [edge - Number.EPSILON, edge, reach, Infinity, NaN]) compare(r);
  expect(port.nearWrapped!(w, point, edge, "left")!.filter(s => s.id.startsWith("tie.")).map(s => s.id))
    .toEqual(["tie.a", "tie.z"]);
  w.things.list.reverse();
  for (const where of ["hand", "away", "floor", "table", "air", "man"] as const)
    for (const heldBy of [null, "left"] as const) for (const path of [false, true]) for (const broken of [false, true]) {
      Object.assign(bottle, { where, heldBy });
      Object.assign(bottle.data, { path, broken });
      compare(reach);
    }
  Object.assign(bottle, { where: "table", heldBy: null, data: {} });
  bottle.p[0] = NaN;
  compare(reach);
});

it("avoids non-wrap position reads every moving tick while still recording stack history", () => {
  const w = emptyWorld(config, seed), port = realTablePort();
  setTable(w.things);
  let reads = 0, stamps = 0;
  const stack = w.things.list.find(t => t.kind === "stack")!;
  stack.data = new Proxy(stack.data, {
    get(t, k) { if (k === "byX") stamps++; return Reflect.get(t, k); },
  });
  // Stacks must still be read by followShoves, so do not count their positions.
  w.things.list = w.things.list.map(t => t.kind === "stack" || t.kind in WRAP_GRIPS ? t : new Proxy(t, {
    get(t, k) { if (k === "p") reads++; return Reflect.get(t, k); },
  }));
  let old = 0, fast = 0;
  for (let i = 0; i < 8; i++) {
    w.tick = i;
    const p: Vec3 = [.1 + i * .003, .84, .24];
    stamps = reads = 0;
    const after = port.nearWrapped!(w, p, reach, "right");
    expect(stamps).toBe(1);
    expect(reads).toBe(0);
    fast += reads;
    reads = 0;
    const before = port.near(w, p, reach, "right").filter(isWrapped);
    expect(stamps).toBe(1);
    expect(reads).toBeGreaterThan(0);
    old += reads;
    expect(after).toStrictEqual(before);
  }
  console.log({ ticks: 8, things: w.things.list.length, nonWrapNonStackPositionReads: { old, fast } });
});

function move(port: TablePort) {
  const w = emptyWorld(config, seed), sys = handsSystem(port);
  const ctx = { config, random: createRandom(seed), clock: clockNumbers() };
  sys.init(w, ctx);
  const glass = makeThing(w.things, "glass", point);
  const grip = gripFor("right", port.shape(w, glass.id)!).thingInHand;
  glass.p = add(point, grip.p);
  glass.q = grip.q;
  const frames = [];
  for (const x of [.31, .17, .1, .1, .19, .32]) {
    const input = stillInputs(w.tick, config);
    input.hands.right.wrist = { p: [x, point[1], point[2]], q: [0, 0, 0, 1] };
    sys.step(w, input, w.tick, ctx);
    frames.push(structuredClone(w.hands));
    w.tick++;
  }
  return frames;
}

it("actually uses the narrow query on movement and honors custom near on copies or replacements", () => {
  const port = realTablePort(), { nearWrapped, near } = port;
  let calls = 0;
  port.nearWrapped = function (...args) { calls++; return nearWrapped!.call(this, ...args); };
  const frames = move(port);
  expect(calls).toBeGreaterThan(0);
  expect(frames[2].more.right.around).toBeGreaterThan(0);
  expect(frames).toStrictEqual(move({ ...port, nearWrapped: undefined }));
  const copy = { ...port };
  expect(copy.nearWrapped!(emptyWorld(config, seed), point, reach, "right")).toBeUndefined();
  for (const custom of [copy, port]) {
    custom.near = (...args) => near(...args).filter(s => !isWrapped(s));
    expect(custom.nearWrapped!(emptyWorld(config, seed), point, reach, "right")).toBeUndefined();
    const hidden = move(custom);
    expect(hidden[2].more.right.around).toBe(0);
    expect(hidden).toStrictEqual(move({ ...custom, nearWrapped: undefined }));
  }
});
