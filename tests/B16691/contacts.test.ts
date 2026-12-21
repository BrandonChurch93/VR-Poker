import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Vec3 } from "../../src/core/world";
import { padHalf } from "../../src/hands/grips";
import { handsSystem } from "../../src/hands/system";
import { realTablePort } from "../../src/hands/table-port";
import { setTable } from "../../src/scenes/table/setup";

// Exercise the real table shapes and real hand step. Only the scene inputs
// are staged: no poker, table physics, rendering or scripted shop actions.
function bench(skipStill = true) {
  const port = realTablePort(), w = emptyWorld(config, 16691);
  setTable(w.things);
  const ctx = { config, clock: clockNumbers(), random: createRandom(w.seed) };
  const skipped: number[] = [];
  const hands = handsSystem(port, { skipStill, onSkip: (side,t) => {
    if (side === "right") skipped.push(t);
  } });
  const [x,y,z] = port.layout(w).menEyes.Sal;
  w.men.Sal.head = [x,y,z];
  const wrist: Vec3 = [x,y+.26,z];
  const dice = w.things.list.filter(t => t.kind === "die");
  expect(dice).toHaveLength(2);
  hands.init(w, ctx);
  function step() {
    const input = stillInputs(w.tick, config);
    input.hands.right.wrist.p = [...wrist];
    const tick = w.tick;
    hands.step(w, input, tick, ctx);
    w.tick++;
    return skipped.includes(tick);
  }
  // Reconstruct the two contributions from actual port inputs. The fixture
  // has spherical heads. Also keep the old single running sum as a witness.
  function read() {
    let k = 1, solids = 0;
    for (const s of port.solids(w)) {
      if (s.kind === "ball" && s.half) throw Error("expected a spherical head");
      for (const n of s.kind === "ball" ? [...s.c,s.r] : [...s.min,...s.max])
        solids += n * (k += .61803398875);
    }
    const first = k + .61803398875;
    const cubes = port.settledDice!(w)!;
    let combined = solids, diceSum = 0;
    for (const d of cubes) for (const n of [...d.p,...d.q,...padHalf(d)]) {
      const term = n * (k += .61803398875);
      combined += term;
      diceSum += term;
    }
    return { solids, combined, first, diceSum, cubes };
  }
  for (let t=0; t<30; t++) step();
  expect(w.hands.right.wrist.p).toEqual(wrist);
  expect(w.hands.more.right.seen?.settled).toBe(true);
  if (skipStill) expect(skipped).toContain(29);
  return { w, step, read, dice };
}

it("moves a resting wrist out of Sal's rising head even when a distant die offsets the old key", () => {
  function contact(skip: boolean) {
    const { w, step, read } = bench(skip);
    const before = read();
    const die = before.cubes[0];
    const x = die.p[0];
    // One 160 mm puppet step. Solve for a displacement of the first
    // house die on the felt leaving the old sum equal after its x term.
    w.men.Sal.head![1] += .16;
    const raised = read();
    die.p[0] = ((before.solids + x * before.first) - raised.solids) / raised.first;
    const after = read();
    expect(after.solids).not.toBe(before.solids);
    expect(after.diceSum).not.toBe(before.diceSum);
    expect(after.combined).toBe(before.combined);
    const skipped = step();
    const gap = w.hands.right.wrist.p[1] - w.men.Sal.head![1];
    console.log({ skip, skipped, gap, oldKey: after.combined, dx: die.p[0]-x });
    return { gap, skipped, hands: w.hands };
  }
  const full = contact(false), fast = contact(true);
  expect(full.gap).toBeGreaterThan(.17);
  expect(fast.gap).toBe(full.gap);
  expect(fast.skipped).toBe(false);
  expect(fast.hands).toStrictEqual(full.hands);
});

it("separates unchanged dice from moving solids and unchanged solids from moved, waking or settling dice", () => {
  const { w, step, read, dice } = bench();
  const saved = () => w.hands.more.right.seen as {solids: number; dice?: number};
  const initial = read();
  expect(saved().solids).toBe(initial.solids);
  expect(saved().dice).toBe(initial.diceSum);
  w.men.Sal.head![0] += .01;
  expect(step()).toBe(false);
  expect(saved().solids).not.toBe(initial.solids);
  expect(saved().dice).toBe(initial.diceSum);
  expect(step()).toBe(true);
  const portKey = saved().solids;
  dice[0].p[0] += .01;
  expect(step()).toBe(false);
  expect(saved().solids).toBe(portKey);
  expect(saved().dice).toBe(read().diceSum);
  expect(saved().dice).not.toBe(initial.diceSum);
  expect(step()).toBe(true);
  for (const die of dice) {
    die.asleep = false;
    expect(step()).toBe(false);
    expect(step()).toBe(true);
  }
  expect(read().cubes).toHaveLength(0);
  expect(saved()).not.toHaveProperty("dice");
  // Even a numeric zero from an earlier step is not the absent state.
  saved().dice = 0;
  expect(step()).toBe(false);
  expect(saved()).not.toHaveProperty("dice");
  expect(step()).toBe(true);
  dice[0].asleep = true;
  expect(step()).toBe(false);
  expect(saved().dice).toBe(read().diceSum);
  expect(step()).toBe(true);
});

it("restores from JSON without a side cache; missing legacy die data costs one full step", () => {
  const { w, step } = bench();
  w.hands = JSON.parse(JSON.stringify(w.hands));
  expect(step()).toBe(true);
  const seen = w.hands.more.right.seen!;
  const { dice: omitted, ...legacy } = seen as typeof seen & {dice?: number};
  expect(typeof omitted).toBe("number");
  w.hands.more.right.seen = legacy;
  expect(step()).toBe(false);
  expect(w.hands.more.right.seen).toEqual(seen);
  expect(step()).toBe(true);
});
