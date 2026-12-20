import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Inputs, InputSource, SpokenLine, World } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { BALL_CATCH, askBallCatch, ballStep, newBallMemory } from "../../src/shop/ballback";
import { TABLE } from "../../src/scenes/table/layout";

// Isolated ballStep protocol. These are synthetic snapshots, not a live throw.
// A is accepted at 101. Optional B arrives 15 ticks later, before A's answer.
function returns(lines: SpokenLine[], second = false) {
  const mem = newBallMemory();
  const out: Record<string, number> = {};
  for (let t = 100; t <= 700; t++) {
    const list = [];
    for (const [id, at] of [["bought.1", 100], ["bought.2", 115]] as const) {
      if (t < at || (at === 115 && !second)) continue;
      if (t === at) askBallCatch(mem, id, "Donnie", [0.55, 0.79, 0.17]);
      list.push({ id, kind: "ball", data: { bought: id }, heldBy: null, where: t === at ? "air" : "away" });
    }
    const speaking = lines.filter(l => t >= l.startTick && t < l.endTick);
    const w = { things: { list }, talk: { speaking, started: [], coming: [] } } as unknown as World;
    for (const back of ballStep(w, t, config.clock.tickHz, mem, TABLE.feltY, TABLE.feltRadius).back) {
      expect(out[back.id]).toBeUndefined();
      out[back.id] = t;
    }
  }
  return out;
}

const answer: SpokenLine = { lineId: "G3.08", momentId: "G3.m07", speaker: "Donnie", what: "line",
  startTick: 240, endTick: 356, cutTick: null, setOffTick: 101 };
const other: SpokenLine = { ...answer, lineId: "G4.13", momentId: "G4.m08", startTick: 113, endTick: 201 };
const wait = Math.round(config.clock.tickHz * BALL_CATCH.lineWaitSeconds);

it("another Donnie moment with the same stamp does not spend the catch", () => {
  expect(returns([other, answer])).toEqual({ "bought.1": 356 });
});

it("a catch line only belongs to its cause, not another ball held at the same time", () => {
  expect(returns([answer], true)).toEqual({ "bought.1": 356, "bought.2": 355 + wait });
  expect(returns([{ ...answer, setOffTick: 116 }], true)).toEqual({ "bought.1": 355 + wait, "bought.2": 356 });
});

it("a late previous throw cannot spend a new catch; older unstamped recordings keep the moment", () => {
  expect(returns([{ ...answer, setOffTick: 12 }])).toEqual({ "bought.1": 355 + wait });
  const { setOffTick, ...legacy } = answer;
  expect(returns([legacy])).toEqual({ "bought.1": 356 });
  expect(returns([{ ...legacy, momentId: "G4.m08" }])).toEqual({ "bought.1": 355 + wait });
});

it("unrelated speech postpones silence, cut lines and sounds do not, the cap stands", () => {
  expect(returns([other])).toEqual({ "bought.1": 200 + wait });
  expect(returns([{ ...answer, startTick: 130, cutTick: 140 }, { ...answer, startTick: 149, what: "sound" }]))
    .toEqual({ "bought.1": 101 + wait });
  expect(returns([{ ...other, endTick: 800 }])).toEqual({ "bought.1": 101 + config.clock.tickHz * BALL_CATCH.mostHoldSeconds });
});

// Full engine with its normal silent caption lengths. Only purchases are
// supplied. The flare comes from closing the right index; the left tosses.
it("Donnie keeps the paid ball through his flare remark and throws it back after the catch reply", () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const w = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  const queue: string[] = [];
  let strike = -100;
  night.setSource({
    name: "scripted", gripBlend: 1,
    at(tick: number, world: Readonly<World>) {
      const input = (hands as unknown as { at(t: number, world: Readonly<World>): Inputs }).at(tick, world);
      input.presses.push(...queue.splice(0));
      if (tick >= strike && tick < strike + 30) input.hands.right.pinch = tick >= strike + 10 && tick < strike + 20 ? 1 : 0;
      return input;
    },
  } as unknown as InputSource);
  const words: SpokenLine[] = [];
  const trace: unknown[] = [];
  const returnsAt: number[] = [];
  let id = "", held = -1, air = -1;
  function play(n: number) {
    for (let i = 0; i < n; i++) {
      night.engine.step(1);
      const t = w.tick - 1;
      for (const l of w.talk.started) if (l.what === "line") words.push({ ...l });
      for (const row of w.things.happened) if (row.id === id) trace.push([t, row.what, row.on, w.men.Donnie.action]);
      const h = w.shop.ballHeld?.find(b => b.id === id && b.man === "Donnie");
      if (h && held < 0) held = t;
      if ((w.shop as { back?: { id: string }[] }).back?.some(b => b.id === id)) returnsAt.push(t);
      if (held >= 0 && air < 0 && w.things.list.some(b => b.id === id && b.where === "air" && !b.heldBy)) air = t;
    }
  }
  function buy(item: "ball" | "flare") {
    queue.push("shop.buy:" + item);
    for (let i = 0; i < 2400; i++) {
      play(1);
      const b = w.things.list.find(x => x.kind === item && x.asleep && x.data.bought);
      if (b) return b.id;
    }
    throw Error("Not served: " + item);
  }
  play(30);
  const flare = buy("flare");
  play(120);
  id = buy("ball");
  play(120);
  hands.add([{ do: "take", hand: "right", thing: flare }, { do: "take", hand: "left", thing: id }]);
  play(260);
  console.log("grips", w.tick, flare, id, w.hands.right.holds, w.hands.left.holds);
  expect([w.hands.right.holds, w.hands.left.holds]).toEqual([flare, id]);
  strike = w.tick;
  const word = (name: string) => words.find(l => l.lineId === name);
  for (let i = 0; i < 900 && !word("G4.12"); i++) play(1);
  expect(w.shop.flare?.thing).toBe(flare);
  expect(word("G4.12")).toBeDefined();
  play(word("G4.12")!.endTick - 53 - w.tick);
  const toss = w.tick;
  const [x, , z] = tablePort.layout(w).menEyes.Donnie;
  hands.add([{ do: "toss", hand: "left", toward: [x, z] }, { do: "rest", hand: "left" }]);
  play(820);
  const events = night.set.shop.dispatchedEvents();
  console.log("receipt", JSON.stringify({ flare, id, strike, toss, trace, held, returnsAt, air, words, events }));
  const catches = events.filter(e => e.event === "use.ball.catch.donnie");
  expect(catches).toHaveLength(1);
  expect(catches[0].dispatchedTick).toBe(held);
  expect(held).toBeGreaterThan(toss);
  expect(word("G4.13")!.startTick).toBeGreaterThan(held);
  expect(word("G4.14")!.startTick).toBeGreaterThan(word("G4.13")!.endTick);
  const own = word("G3.08")!;
  expect(own).toMatchObject({ setOffTick: held, momentId: "G3.m07", cutTick: null });
  expect(own.startTick).toBeGreaterThanOrEqual(word("G4.14")!.endTick);
  expect(own.endTick + 2 - held).toBeLessThan(config.clock.tickHz * BALL_CATCH.mostHoldSeconds);
  expect(returnsAt).toHaveLength(1);
  expect(returnsAt[0]).toBeGreaterThan(own.endTick);
  expect(returnsAt[0]).toBeLessThanOrEqual(own.endTick + 2);
  expect(air).toBe(returnsAt[0] + 1);
}, 90000);
