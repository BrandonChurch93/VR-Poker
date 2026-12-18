import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { theOneExchange } from "./men.own-break.anchor";
import { measureNight, seatMen, sumOf, type NightMeasure } from "./men.reach.helpers";

// B11423. WHEN HIS ACTION BEGINS, of every exchange read below by what it is: on the first whole step of his body that
// is not before the break (B11372's reading of the mixed raise, the helper's of every shape). The whole exchange is
// written again with his action `late` ticks after the tick it began on and the break `gap` ticks before that: every
// tick of it moves with his action, so nothing else of it is changed. The break may be any tick of the step before
// (held); his action on any other tick, before the break, or a whole step on, is a miss.
const K = config.clock.tickHz / config.clock.puppetStepHz;
const beginsOnHisStep = (sample: Pick<NightMeasure, "rows" | "exchanges">, misses: () => number): number => {
  const since = sample.rows[0]!.since, stamp = sample.rows[0]!.first;
  expect(sample.rows.map(r => [r.since, r.first]), "one start and one break on every row of the push").toEqual(sample.rows.map(() => [since, stamp]));
  expect(sample.exchanges!.map(f => [f.since, f.first]), "the same start and break on every frame").toEqual(sample.exchanges!.map(() => [since, stamp]));
  expect([since % K, since - stamp >= 0 && since - stamp < K, Math.ceil(stamp / K) * K], "his action as it is: on a whole step, the first not before the break").toEqual([0, true, since]);
  const begun = (late: number, gap: number) => () => {
    for (const r of sample.rows) { r.since += late; r.touch += late; r.letGo += late; r.first = since + late - gap; }
    for (const f of sample.exchanges!) {
      f.since += late; f.tick += late; f.first = since + late - gap;
      for (const p of f.pieces) {
        p.since = since + late; p.stamp = since + late - gap;
        if (p.touch !== undefined) p.touch += late;
        if (p.release !== undefined) p.release += late;
      }
    }
  };
  const tried = (what: string, change: () => void, held: boolean) => {
    const saved = structuredClone({ rows: sample.rows, exchanges: sample.exchanges });
    change();
    if (held) expect(misses(), what).toBe(0); else expect(misses(), what).toBeGreaterThan(0);
    Object.assign(sample, saved);
  };
  for (let gap = 0; gap < K; gap++) tried(`the break ${gap} ticks before the whole step his action begins on`, begun(0, gap), true);
  tried("begun a tick before his body's whole step", begun(-1, 1), false);
  tried("begun two ticks before his body's whole step, on the break's own tick", begun(-2, 0), false);
  tried("begun a tick after his body's whole step", begun(1, 1), false);
  tried("begun a tick after his body's whole step, the break three ticks before", begun(1, 3), false);
  tried("begun before the break", begun(0, -1), false);
  tried("begun a whole step after the first one he could", begun(0, K), false);
  tried("begun a whole step and a tick after the break", begun(0, K + 1), false);
  tried("begun on the whole step after the break's own whole step", begun(K, K), false);
  expect(misses(), "as it was read").toBe(0);
  return since - stamp;
};

for (const tier of ["rough", "film"] as const) it("mixed raise: only the witnessed exchange admits an extra touch, " + tier, async () => {
  const seated = await seatMen(tier);
  try {
    const night = await measureNight(seated, "night.first", 2);
    const count = (n: NightMeasure) => sumOf("Vince", [n]).sum;
    const measured = count(night);
    console.log(tier, "natural raise", measured);
    expect(measured.seen).toBe(38);
    expect(measured.rawNotAtTouchStep).toBe(3);
    expect(measured.notAtTouchStep).toBe(0);
    expect(measured.touchNotSeen + measured.alone + measured.over60 + measured.movedBefore).toBe(0);
    expect(measured.padMost).toBeLessThanOrEqual(0.030);
    expect(measured.holdMost).toBeLessThanOrEqual(0.030);
    // B9529: the sample is Vince's exchange. The night's other one is Donnie's call out of his own roll (B9404),
    // witnessed whole: no row of his is left not at its touch's step.
    // (B11372: both are found by what the exchange is, not by a tick written here: men.own-break.anchor.ts. On
    // 97e3f331d9 they began on 32284 and 41524; MEASURED Dec 18 on the lead's pin 6850fc676, on 31176 and 41500.)
    const [since, open] = theOneExchange(night, "Vince", "raise", 4, 1);
    const [other] = theOneExchange(night, "Donnie", "call", 1, 0);
    const frames = night.exchanges!.filter(f => f.man === "Vince");
    expect(frames.length).toBe(21);
    expect(frames.every(f => f.since === since)).toBe(true);
    const others = night.exchanges!.filter(f => f.man !== "Vince");
    expect([others.length, others.every(f => f.man === "Donnie" && f.since === other)]).toEqual([25, true]);
    expect(sumOf("Donnie", [night]).sum).toMatchObject({ rawNotAtTouchStep: 1, notAtTouchStep: 0, touchNotSeen: 0, alone: 0, over60: 0, movedBefore: 0 });
    const exchange = frames.find(f => f.tick === open)!;
    const paid = night.rows.filter(p => p.since === since && p.man === "Vince");
    expect(paid.length).toBe(4);
    const miss = (what: string, change: () => void) => {
      const saved = structuredClone({ rows: night.rows, exchanges: night.exchanges });
      change();
      expect(count(night).notAtTouchStep, what).toBeGreaterThan(0);
      night.rows = saved.rows;
      night.exchanges = saved.exchanges;
    };
    const frame = () => night.exchanges!.find(f => f.tick === exchange.tick)!;
    const piece = (kind: string, n: number) => frame().pieces.find(p => p.move === kind && p.nth === n)!;
    const row = (n: number) => night.rows.find(p => p.man === "Vince" && p.since === since && p.nth === n)!;
    miss("early transfer", () => { piece("raise", 1).touch!--; });
    miss("late transfer", () => { piece("raise", 2).touch!++; });
    miss("wrong layer", () => { piece("raise", 2).pos[1]! += 0.006; });
    miss("column lowered through the lying stack", () => {
      for (const f of night.exchanges!.filter(f => f.step === 6)) {
        for (const p of f.pieces) if (p.kind === "stack" && p.fromHand) p.pos[1]! -= 0.006;
      }
    });
    miss("column slides before the next draw", () => {
      const last = night.exchanges!.find(f => f.tick === exchange.tick + 3)!;
      for (const p of last.pieces) if (p.kind === "stack" && p.fromHand) p.pos[0]! += 0.001;
    });
    miss("other break stamp", () => { piece("raise", 3).stamp = 0; });
    miss("same stack paid twice", () => { row(2).id = row(1).id; });
    miss("change reused", () => { piece("change_out", 4).id = piece("raise", 3).id; });
    miss("wrong owner", () => { piece("change_out", 3).owner = "You"; });
    miss("wrong roll owner", () => { night.exchanges![0]!.pieces.find(p => p.kind === "roll")!.owner = "You"; });
    miss("roll still visible", () => { frame().pieces.find(p => p.kind === "roll")!.visible = true; });
    miss("no roll", () => { frame().pieces = frame().pieces.filter(p => p.kind !== "roll"); });
    miss("no change", () => { frame().pieces = frame().pieces.filter(p => p.move !== "change_out"); });
    miss("lying stack early", () => { row(0).touch -= 4; });
    miss("lying stack late", () => { row(0).touch += 4; });
    miss("wrong clip step", () => { row(1).drawnAtTouch = "vince.action.raise.3@7"; });
    miss("other push still checked", () => {
      night.rows.find(p => p.man === "Vince" && p.since !== since && p.touch !== p.first)!.drawnAtTouch = "vince.action.raise.3@6";
    });
    // B11372. WHEN HIS RAISE BEGINS: on the first whole step of his body that is not before the break. The whole
    // exchange is written again with his raise `late` ticks after the tick it began on and the break `gap` ticks
    // before that: every tick of it moves with his raise, so nothing else of it is changed.
    const k = config.clock.tickHz / config.clock.puppetStepHz, stamp = paid[0]!.first;
    expect([since % k, since - stamp >= 0 && since - stamp < k, Math.ceil(stamp / k) * k], "his raise as it is: on a whole step, the first not before the break").toEqual([0, true, since]);
    const begun = (late: number, gap: number) => () => {
      for (const r of night.rows.filter(p => p.man === "Vince" && p.since === since)) { r.since += late; r.touch += late; r.letGo += late; r.first = since + late - gap; }
      for (const f of night.exchanges!.filter(f => f.man === "Vince")) {
        f.since += late; f.tick += late; f.first = since + late - gap;
        for (const p of f.pieces) {
          p.since = since + late; p.stamp = since + late - gap;
          if (p.touch !== undefined) p.touch += late;
          if (p.release !== undefined) p.release += late;
        }
      }
    };
    const held = (what: string, change: () => void) => {
      const saved = structuredClone({ rows: night.rows, exchanges: night.exchanges });
      change();
      expect(count(night).notAtTouchStep, what).toBe(0);
      night.rows = saved.rows;
      night.exchanges = saved.exchanges;
    };
    for (let gap = 0; gap < k; gap++) held(`the break ${gap} ticks before the whole step his raise begins on`, begun(0, gap));
    miss("begun a tick before his body's whole step", begun(-1, 1));
    miss("begun two ticks before his body's whole step, on the break's own tick", begun(-2, 0));
    miss("begun a tick after his body's whole step", begun(1, 1));
    miss("begun a tick after his body's whole step, the break three ticks before", begun(1, 3));
    miss("begun before the break", begun(0, -1));
    miss("begun a whole step after the first one he could", begun(0, k));
    miss("begun a whole step and a tick after the break", begun(0, k + 1));
    miss("begun on the whole step after the break's own whole step", begun(k, k));
    miss("missing observation", () => { night.exchanges = []; });
    expect(count(night).notAtTouchStep).toBe(0);
  } finally { seated.leave(); }
}, 300_000);

// (Seed 1's two are found by what the exchange is, not by a tick written here: men.own-break.anchor.ts. On the Q39
// clock they began on 28076 and 24196; MEASURED Dec 17 on a later join, on 28016 and 24200, the exchange whole.)
// (B11423: Vince's call of seed 5 the same. It was [48176, 48208]; MEASURED Dec 18 on the lead's pin 6850fc676 it
// began on 48172, the break on 48172, the roll open 32 ticks on as before: that distance is still asserted below.)
for (const [man, seed, at, count] of [["Vince", 4, [21656, 21680], 4], ["Donnie", 1, { kind: "bet", lying: 1 }, 2], ["Donnie", 2, { kind: "call", lying: 0 }, 1], ["Donnie", 1987, [32316, 32328], 1], ["Vince", 1, { kind: "ante", lying: 0 }, 1], ["Vince", 5, { kind: "call", lying: 0 }, 1]] as const)
it(man + " pays with one of five only when the whole exchange is witnessed" + (count === 1 ? (man === "Vince" ? (seed === 5 ? ": his call, none of his lying" : ": an ante, none of his lying") : seed === 2 ? ": a call, none of his lying" : ": a bet of one, none of his lying") : ""), async () => {
  const seated = await seatMen("rough");
  try {
    const night = await measureNight(seated, "night.first", seed);
    const [since, open] = "kind" in at ? theOneExchange(night, man, at.kind, count, at.lying) : at;
    if (seed === 5) expect(open - since, "his roll open on step 8 of his call, as the two ticks written here were").toBe(8 * K);
    const sample = {
      ...night,
      rows: night.rows.filter(r => r.man === man && r.since === since),
      exchanges: night.exchanges!.filter(f => f.man === man && f.since === since),
    };
    const observed = () => sumOf(man, [sample]).sum;
    console.log(man, "one paid", observed(), sample.rows.map(r => [r.id, r.padTouch, r.padMost]));
    expect(sample.exchanges.length).toBe(25);
    expect(sample.rows.length).toBe(count);
    expect(observed()).toMatchObject({ seen: count, rawNotAtTouchStep: 1, notAtTouchStep: 0, touchNotSeen: 0, alone: 0, over60: 0, movedBefore: 0 });
    // (read before the misses below: they change the night's own rows and frames)
    if (man === "Vince" && count === 1) expect(sumOf(man, [night]).sum.notAtTouchStep, "the whole night").toBe(0);
    const miss = (what: string, change: () => void) => {
      const saved = structuredClone({ rows: sample.rows, exchanges: sample.exchanges });
      change();
      expect(observed().notAtTouchStep, what).toBeGreaterThan(0);
      Object.assign(sample, saved);
    };
    const back = () => sample.exchanges.find(f => f.tick === open + 3)!.pieces.filter(p => p.move === "change_out");
    expect(back().length).toBe(4);
    miss("fourth stack of change owned by player", () => { back()[3]!.owner = "You"; });
    miss("second and third returns merged", () => { back()[2]!.id = back()[1]!.id; });
    miss("wrong count on stamp", () => { back()[0]!.lying = 2; });
    miss("return without hand", () => { back()[0]!.hand = false; });
    miss("fourth tick drifts across the roll", () => { back()[1]!.pos[2]! += 0.001; });
    miss("lying stack early", () => { sample.rows.find(r => r.nth === 0)!.touch -= 4; });
    if (count === 1) {
      // The call's own: the paid stack is the roll's (no stack of his lies), let go on step 12; the roll his hand's.
      const vince = man === "Vince";
      const pay = vince ? (seed === 5 ? "call" : "ante") : seed === 2 ? "call" : "bet";
      miss("paid stack let go with the change", () => { sample.rows[0]!.letGo = open + 20; });
      if (vince) miss("paid stack let go a step of the clip early", () => { sample.rows[0]!.letGo -= 4; });
      if (vince) miss("the exchange on the clip's steps with no late step", () => { for (const f of sample.exchanges) f.tick -= 8; });
      if (pay === "bet") miss("paid stack let go on the call's step", () => { sample.rows[0]!.letGo = since + 48; });
      miss("paid stack not out of the roll", () => { sample.exchanges[0]!.pieces.find(p => p.move === pay)!.fromHand = false; });
      miss("a stack of his counted lying", () => { for (const f of sample.exchanges) for (const p of f.pieces) p.lying = 1; });
      miss("roll with no hand before the break", () => { sample.exchanges[0]!.pieces.find(p => p.kind === "roll")!.hand = false; });
      miss("roll still there after the break", () => { sample.exchanges[4]!.pieces.find(p => p.kind === "roll")!.away = false; });
      miss("a pad further than 30 mm from a held stack", () => { sample.exchanges[8]!.pieces.find(p => p.move === "change_out")!.pad = 0.031; });
      miss("drawn as another " + pay, () => { sample.rows[0]!.drawnAtTouch = vince ? (pay === "call" ? "vince.action.call.1@6" : "vince.action.push-a-bet.1@6") : (pay === "call" ? "donnie.action.call.2" : "donnie.action.push-a-bet.2") + "@3"; });
    }
    console.log(man, "seed", seed, "BEGINS: his action since", since, "the break", since - beginsOnHisStep(sample, () => observed().notAtTouchStep), "the roll open", open);
    miss("no handoff", () => { sample.exchanges = []; });
    expect(observed().notAtTouchStep).toBe(0);
  } finally { seated.leave(); }
}, 300_000);

// Donnie's bet of two stacks out of his roll, none of his lying (night.first seed 4: the break on tick 21505, his
// push since 21508): both paid stacks are the roll's, his hand's from step 3 to step 13, the three of change to step 8.
it("Donnie pays with two of five only when the whole exchange is witnessed: a bet of two, none of his lying", async () => {
  const seated = await seatMen("rough");
  try {
    const man = "Donnie", since = 21508, open = 21520;
    const night = await measureNight(seated, "night.first", 4);
    const sample = {
      ...night,
      rows: night.rows.filter(r => r.man === man && r.since === since),
      exchanges: night.exchanges!.filter(f => f.man === man && f.since === since),
    };
    const observed = () => sumOf(man, [sample]).sum;
    console.log(man, "two paid", observed(), sample.rows.map(r => [r.id, r.nth, r.touch, r.letGo, r.padTouch, r.padMost, r.holdMost, r.stepMost]));
    expect(sample.exchanges.length).toBe(25);
    expect(sample.rows.map(r => [r.nth, r.of, r.first, r.touch, r.letGo])).toEqual([[0, 2, 21505, open, since + 52], [1, 2, 21505, open, since + 52]]);
    expect(observed()).toMatchObject({ seen: 2, rawNotAtTouchStep: 2, notAtTouchStep: 0, touchNotSeen: 0, alone: 0, over60: 0, movedBefore: 0 });
    // (read before the misses below: they change the night's own rows and frames)
    expect(sumOf(man, [night]).sum.notAtTouchStep, "the whole night").toBe(0);
    const miss = (what: string, change: () => void) => {
      const saved = structuredClone({ rows: sample.rows, exchanges: sample.exchanges });
      change();
      expect(observed().notAtTouchStep, what).toBeGreaterThan(0);
      Object.assign(sample, saved);
    };
    const back = () => sample.exchanges.find(f => f.tick === open + 3)!.pieces.filter(p => p.move === "change_out");
    expect(back().map(p => [p.nth, p.of])).toEqual([[2, 5], [3, 5], [4, 5]]);
    miss("third stack of change owned by player", () => { back()[2]!.owner = "You"; });
    miss("second and third returns merged", () => { back()[2]!.id = back()[1]!.id; });
    miss("wrong count on stamp", () => { back()[0]!.lying = 2; });
    miss("return without hand", () => { back()[0]!.hand = false; });
    miss("fourth tick drifts across the roll", () => { back()[1]!.pos[2]! += 0.001; });
    miss("lower paid stack early", () => { sample.rows.find(r => r.nth === 0)!.touch -= 4; });
    miss("upper paid stack let go with the change", () => { sample.rows.find(r => r.nth === 1)!.letGo = open + 20; });
    miss("upper paid stack let go a step early", () => { sample.rows.find(r => r.nth === 1)!.letGo -= 4; });
    miss("one stack paid", () => { sample.rows = sample.rows.filter(r => r.nth === 0); });
    miss("the upper paid stack under the lower in the column", () => {
      const pieces = sample.exchanges.find(f => f.tick === open + 1)!.pieces.filter(p => p.move === "bet");
      [pieces[0]!.pos, pieces[1]!.pos] = [pieces[1]!.pos, pieces[0]!.pos];
    });
    miss("a paid stack not out of the roll", () => { sample.exchanges[0]!.pieces.find(p => p.move === "bet" && p.nth === 1)!.fromHand = false; });
    miss("a stack of his counted lying", () => { for (const f of sample.exchanges) for (const p of f.pieces) p.lying = 1; });
    miss("roll with no hand before the break", () => { sample.exchanges[0]!.pieces.find(p => p.kind === "roll")!.hand = false; });
    miss("roll still there after the break", () => { sample.exchanges[4]!.pieces.find(p => p.kind === "roll")!.away = false; });
    miss("a pad further than 30 mm from a held stack", () => { sample.exchanges[8]!.pieces.find(p => p.move === "change_out")!.pad = 0.031; });
    miss("a pad further than 30 mm from a paid stack on its way", () => { sample.rows.find(r => r.nth === 0)!.holdMost = 0.031; });
    miss("drawn as another bet", () => { sample.rows[0]!.drawnAtTouch = "donnie.action.push-a-bet.2@3"; });
    console.log(man, "seed 4 BEGINS: his bet since", since, "the break", since - beginsOnHisStep(sample, () => observed().notAtTouchStep), "the roll open", open);
    miss("no handoff", () => { sample.exchanges = []; });
    expect(observed().notAtTouchStep).toBe(0);
  } finally { seated.leave(); }
}, 300_000);

// Donnie's raise of three stacks, one of his lying (night.first seed 9: the break on tick 24762, his raise since
// 24764): his lying stack his hand's from step 5, the two lowest of the roll's five from step 2, all three to step
// 12; the three of change to the last tick of step 7.
// (B11423: found by what the exchange is, not by a tick written here: men.own-break.anchor.ts. It was since 24764,
// open 24772, the break 24762; MEASURED Dec 18 on the lead's pin 6850fc676: since 24744, open 24752, the break 24742.
// The roll open 8 ticks on, the touches and the let go are asserted from his raise's own tick as they were; the
// break is the frames' own, and his raise the first whole step of his body not before it.)
it("Donnie pays with two of five over his lying stack only when the whole exchange is witnessed: a raise of three", async () => {
  const seated = await seatMen("rough");
  try {
    const man = "Donnie";
    const night = await measureNight(seated, "night.first", 9);
    const [since, open] = theOneExchange(night, man, "raise", 3, 1);
    expect(open - since, "his roll open on step 2 of his raise, as the two ticks written here were").toBe(2 * K);
    const stamp = night.exchanges!.find(f => f.man === man && f.since === since)!.first;
    const sample = {
      ...night,
      rows: night.rows.filter(r => r.man === man && r.since === since),
      exchanges: night.exchanges!.filter(f => f.man === man && f.since === since),
    };
    const observed = () => sumOf(man, [sample]).sum;
    console.log(man, "raise of three", observed(), sample.rows.map(r => [r.id, r.nth, r.touch, r.letGo, r.padTouch, r.padMost, r.holdMost, r.stepMost]));
    expect(sample.exchanges.length).toBe(28);
    expect(sample.rows.map(r => [r.nth, r.of, r.first, r.touch, r.letGo])).toEqual([[0, 3, stamp, since + 20, since + 48], [1, 3, stamp, open, since + 48], [2, 3, stamp, open, since + 48]]);
    expect(observed()).toMatchObject({ seen: 3, notAtTouchStep: 0, touchNotSeen: 0, alone: 0, over60: 0, movedBefore: 0 });
    // (read before the misses below: they change the night's own rows and frames)
    expect(sumOf(man, [night]).sum.notAtTouchStep, "the whole night").toBe(0);
    const miss = (what: string, change: () => void) => {
      const saved = structuredClone({ rows: sample.rows, exchanges: sample.exchanges });
      change();
      expect(observed().notAtTouchStep, what).toBeGreaterThan(0);
      Object.assign(sample, saved);
    };
    const back = () => sample.exchanges.find(f => f.tick === open + 3)!.pieces.filter(p => p.move === "change_out");
    const paid = (nth: number) => sample.exchanges[0]!.pieces.find(p => p.move === "raise" && p.nth === nth)!;
    expect(back().map(p => [p.nth, p.of])).toEqual([[2, 5], [3, 5], [4, 5]]);
    miss("third stack of change owned by player", () => { back()[2]!.owner = "You"; });
    miss("second and third returns merged", () => { back()[2]!.id = back()[1]!.id; });
    miss("wrong count on stamp", () => { back()[0]!.lying = 2; });
    miss("return without hand", () => { back()[0]!.hand = false; });
    miss("fourth tick drifts across the roll", () => { back()[1]!.pos[2]! += 0.001; });
    miss("his lying stack touched with the five", () => { sample.rows.find(r => r.nth === 0)!.touch = open; });
    miss("his lying stack touched a step late", () => { sample.rows.find(r => r.nth === 0)!.touch += 4; });
    miss("a paid stack let go with the change", () => { sample.rows.find(r => r.nth === 1)!.letGo = since + 31; });
    miss("upper paid stack let go a step early", () => { sample.rows.find(r => r.nth === 2)!.letGo -= 4; });
    miss("two stacks paid", () => { sample.rows = sample.rows.filter(r => r.nth < 2); });
    miss("his lying stack out of the roll", () => { paid(0).fromHand = true; });
    miss("a paid stack not out of the roll", () => { paid(1).fromHand = false; });
    miss("his lying stack lying elsewhere", () => { paid(0).from[0]! += 0.01; });
    miss("no stack of his counted lying", () => { for (const f of sample.exchanges) for (const p of f.pieces) p.lying = 0; });
    miss("roll with no hand before the break", () => { sample.exchanges[0]!.pieces.find(p => p.kind === "roll")!.hand = false; });
    miss("roll still there after the break", () => { sample.exchanges[4]!.pieces.find(p => p.kind === "roll")!.away = false; });
    miss("a pad further than 30 mm from a held stack", () => { sample.exchanges[8]!.pieces.find(p => p.move === "change_out")!.pad = 0.031; });
    miss("a pad further than 30 mm from his lying stack under the two", () => { sample.exchanges.find(f => f.tick === since + 28)!.pieces.find(p => p.move === "raise" && p.nth === 0)!.pad = 0.031; });
    miss("a pad further than 30 mm from his lying stack on its way", () => { sample.rows.find(r => r.nth === 0)!.padMost = 0.031; });
    miss("the change let go on its step's first tick", () => { for (const f of sample.exchanges) for (const p of f.pieces) if (p.move === "change_out") p.release = p.release! - 3; });
    miss("the change's last three ticks not seen", () => { sample.exchanges = sample.exchanges.slice(0, 25); });
    miss("drawn as another raise", () => { sample.rows[0]!.drawnAtTouch = "donnie.action.raise.2@5"; });
    console.log(man, "seed 9 BEGINS: his raise since", since, "the break", since - beginsOnHisStep(sample, () => observed().notAtTouchStep), "the roll open", open);
    miss("no handoff", () => { sample.exchanges = []; });
    expect(observed().notAtTouchStep).toBe(0);
  } finally { seated.leave(); }
}, 300_000);
