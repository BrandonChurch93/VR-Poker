import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type World } from "../../src/core/world";
import type { TablePort } from "../../src/hands/port";
import { handsSystem } from "../../src/hands/system";
import { realTablePort } from "../../src/hands/table-port";
import { setTable } from "../../src/scenes/table/setup";
import { makeThing } from "../../src/scenes/table/things";

const seed = 16518;
const table = () => {
  const w = emptyWorld(config, seed);
  setTable(w.things);
  return w;
};

// Pre-change expression. The general aim query and its settlement predicate are unchanged.
const original = (port: TablePort, w: World) => port.settledOnTable ? port.all(w, "aim").filter(t =>
  t.kind === "die" && t.where === "table" && port.settledOnTable!(w, t.id)) : [];

it("keeps house and bought dice in aim order with exact fields and live pose references", () => {
  const w = table(), port = realTablePort();
  const paid = makeThing(w.things, "die", [.2, .748, .1], {
    id: "bought.1", owner: "You", data: { bought: "bought.1", pair: "bought.1" },
  });
  makeThing(w.things, "die", [.23, .748, .1], {
    id: "bought.1.2", owner: "You", data: { bought: "bought.1", pair: "bought.1" },
  });
  const card = makeThing(w.things, "card", [.15, .741, .1], { data: { spot: "deck" } });
  expect(port.all(w, "aim").some(t => t.id === card.id && t.reserved)).toBe(true);
  const compare = () => {
    const before = original(port, w), after = port.settledDice!(w)!;
    expect(after).toStrictEqual(before);
    after.forEach((shape, i) => {
      expect(shape.p).toBe(before[i].p);
      expect(shape.q).toBe(before[i].q);
      expect(shape).toMatchObject({ radius: .008, halfHeight: .008, flat: false });
    });
    return after.map(d => d.id);
  };
  expect(compare()).toEqual(["dice.0", "dice.1", "bought.1", "bought.1.2"]);
  w.things.list.reverse();
  expect(compare()).toEqual(["bought.1.2", "bought.1", "dice.1", "dice.0"]);
  for (const where of ["air", "hand", "floor", "away", "man", "shards", "table"] as const) {
    paid.where = where;
    for (const heldBy of [null, "right"] as const) for (const asleep of [true, false])
      for (const path of [true, false]) for (const broken of [true, false]) {
        paid.heldBy = heldBy;
        paid.asleep = asleep;
        Object.assign(paid.data, { path, broken });
        expect(compare().includes(paid.id)).toBe(where === "table" && !heldBy && asleep && !path && !broken);
      }
  }
  w.things.list = w.things.list.filter(t => t.kind !== "die");
  expect(compare()).toEqual([]);
});

it("retains the original existential settlement check even for duplicate IDs", () => {
  const w = emptyWorld(config, seed), port = realTablePort();
  const a = makeThing(w.things, "die", [0, .748, .1], { id: "same" });
  const b = makeThing(w.things, "die", [.2, .748, .1], { id: a.id });
  a.asleep = false;
  for (const asleep of [true, false]) {
    b.asleep = asleep;
    expect(port.settledDice!(w)).toStrictEqual(original(port, w));
    expect(port.settledDice!(w)?.length).toBe(asleep ? 2 : 0);
  }
});

function steps(port: TablePort) {
  const w = table(), system = handsSystem(port);
  const ctx = { config, clock: clockNumbers(), random: createRandom(seed) };
  system.init(w, ctx);
  const die = w.things.list.find(t => t.id === "dice.0")!;
  const states = [];
  for (let tick = 0; tick < 16; tick++) {
    w.tick = tick;
    die.asleep = tick < 6 || tick > 9;
    die.p[0] = tick < 8 ? .088 : .105;
    const input = stillInputs(tick, config);
    input.hands.right.wrist.p = [.1, config.seat.tableHeightM + .045, .24];
    system.step(w, input, tick, ctx);
    states.push(structuredClone(w.hands));
  }
  return states;
}

it("matches hand state on each step; copied ports use their own reserved shapes and rest rules", () => {
  const real = realTablePort(), copy = { ...real };
  expect(copy.settledDice!(table())).toBeUndefined();
  expect(steps(real)).toStrictEqual(steps({ ...copy, settledDice: undefined }));
  let calls = 0;
  const custom: TablePort = {
    ...copy,
    all: (w, aim) => copy.all(w, aim).map(t => t.kind === "die"
      ? { ...t, id: "custom", reserved: true as const } : t),
    settledOnTable: (_w, id) => { expect(id).toBe("custom"); calls++; return true; },
  };
  const customSteps = steps(custom);
  expect(calls).toBe(32);
  expect(customSteps).toStrictEqual(steps({ ...custom, settledDice: undefined }));
});

it("falls through on either replaced query and never asks for dice without settlement", () => {
  const port = realTablePort(), w = table();
  const { all, settledOnTable } = port;
  port.all = (...args) => all(...args);
  expect(port.settledDice!(w)).toBeUndefined();
  port.all = all;
  port.settledOnTable = () => false;
  expect(port.settledDice!(w)).toBeUndefined();
  expect(steps(port)).toStrictEqual(steps({ ...port, settledDice: undefined }));
  port.settledOnTable = undefined;
  expect(steps({ ...port, settledDice: () => { throw Error("unconfirmed dice"); } }))
    .toStrictEqual(steps({ ...port, settledDice: undefined }));
  port.settledOnTable = settledOnTable;
  expect(port.settledDice!(w)).toStrictEqual(original(port, w));
});

it("avoids reading the pose of non-dice to construct discarded shapes", () => {
  const w = table(), port = realTablePort();
  let reads = 0;
  w.things.list = w.things.list.map(t => t.kind === "die" ? t : new Proxy(t, {
    get(target, key, receiver) {
      if (key === "p") reads++;
      return Reflect.get(target, key, receiver);
    },
  }));
  const before = original(port, w), oldReads = reads;
  reads = 0;
  const after = port.settledDice!(w)!;
  const newReads = reads;
  console.log({ things: w.things.list.length, aimShapes: port.all(w, "aim").length,
    settledShapes: after.length, nonDiePositionReads: { before: oldReads, after: newReads } });
  expect(after).toStrictEqual(before);
  expect(oldReads).toBeGreaterThan(0);
  expect(newReads).toBe(0);
});

// Opt-in evidence only. No timing or sampling comparison gates the regular suite.
if (process.env.B16518_PROFILE === "1") it("records isolated lookup work on the same fixed table", async () => {
  const { Session } = await import("node:inspector");
  const session = new Session();
  const post = (method: string, args = {}) => new Promise<unknown>((resolve, reject) =>
    session.post(method, args, (err, result) => err ? reject(err) : resolve(result)));
  const w = table(), port = realTablePort(), n = 4096;
  const before = () => original(port, w);
  const after = () => port.settledDice!(w)!;
  function batch(query: typeof before, count: number) {
    let sum = 0;
    for (let i = 0; i < count; i++) {
      const dice = query();
      sum += dice.length + dice[0]!.radius;
    }
    return sum;
  }
  for (const query of [before, after]) batch(query, 512);
  for (const query of [before, after, after, before]) {
    const start = performance.now();
    const sum = batch(query, n);
    console.log({ path: query === before ? "before" : "after", n, ms: performance.now() - start, sum });
  }
  session.connect();
  try {
    await post("HeapProfiler.enable");
    for (const query of [before, after]) {
      await post("HeapProfiler.startSampling", { samplingInterval: 1024,
        includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      const sum = batch(query, n);
      const { profile } = await post("HeapProfiler.stopSampling") as { profile: { samples: { size: number }[] } };
      const bytes = profile.samples.reduce((total, s) => total + s.size, 0);
      console.log({ path: query === before ? "before" : "after", n, sum,
        samples: profile.samples.length, estimatedBytes: bytes, estimatedBytesPerQuery: bytes / n });
    }
    await post("HeapProfiler.disable");
  } finally {
    session.disconnect();
  }
});
