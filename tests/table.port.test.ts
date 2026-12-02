// The real hands unit (src/hands: its system, its move reader, its scripted hands) on the REAL table,
// through the one port (src/hands/table-port.ts), in the engine as the engine joins them. No fake table
// here. Ticks are stepped; nothing waits.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { createRandom } from "../src/core/random";
import { handsSystem, movesSystem, scriptedHands, tableFollowingHands, tablePort, type ScriptStep } from "../src/hands";
import {
  FAN_ID, SEAT_NAMES, TABLE, cardOfThing, cardsAt, cardsOf, dealHands, deckCards, faceOf, fanShownTo, halfOf, insideASolid, moneyOf,
  pastTheLine, radiusOf, system,
} from "../src/scenes/table";

const clock = clockNumbers();
const bench = (seed: number, script: (world: ReturnType<typeof createEngine>["world"]) => ScriptStep[], deal = false, wrapped = true) => {
  const hands = scriptedHands(config, tablePort, createRandom(seed), []);
  const engine = createEngine({ seed, config, systems: [handsSystem(tablePort), wrapped ? tableFollowingHands(system) : system, movesSystem(tablePort)], source: hands });
  engine.step(2);
  if (deal) {
    const things = engine.world.things;
    const dealtTo = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, deckCards(things).reverse().slice(s * 5, s * 5 + 5).map(cardOfThing)])) as Parameters<typeof dealHands>[1];
    engine.step(dealHands(things, dealtTo, SEAT_NAMES, 0, clock, 1 / clock.tickHz) + 2);
  }
  hands.add(script(engine.world));
  const clean = () => { for (const t of engine.world.things.list) if (t.heldBy === null) expect(insideASolid(t.p, halfOf(t), radiusOf(t)), t.id).toBeNull(); };
  const play = (most = 3000) => { let n = 0; for (; n < most && !hands.idle(); n++) { engine.step(1); clean(); } return n; };
  return { engine, world: engine.world, things: engine.world.things, hands, play, clean };
};
const topStack = (world: ReturnType<typeof createEngine>["world"]) => moneyOf(world.things, "You").filter((t) => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1])[0];

describe("the hands unit's scripted hands on the real table", () => {
  it("take a stack off the player's pile and set it down past the line, where it is counted", () => {
    let id = "";
    const b = bench(config.seed, (world) => { id = topStack(world).id; return [{ do: "take", hand: "left", thing: id }, { do: "put", hand: "left", at: [0, 0.08] }, { do: "rest", hand: "left" }]; });
    const before = { ...topStack(b.world), p: [...topStack(b.world).p] };
    expect(b.play()).toBeLessThan(3000);
    expect(b.hands.skipped).toEqual([]);
    b.engine.step(90);
    const stack = b.things.list.find((t) => t.id === id)!;
    expect(stack.heldBy).toBeNull();
    expect(stack.where).toBe("table");
    expect(stack.asleep).toBe(true);
    expect(Math.hypot(stack.p[0] - before.p[0], stack.p[2] - before.p[2])).toBeGreaterThan(0.2);
    expect(tablePort.pastTheLine(b.world).money).toEqual([{ id, units: 1 }]);
    expect(pastTheLine(b.things, "You").stacks).toBe(1);
    // It lies on the felt (or on what lay there), not in it and not over it.
    expect(stack.p[1] - halfOf(stack)).toBeGreaterThan(TABLE.feltY - 1e-6);
    expect(stack.p[1] - halfOf(stack)).toBeLessThan(TABLE.feltY + 0.02);
  });

  it("take the row of five as one fan and look at it: faces to the player, backs to the men; 52 cards still", () => {
    const b = bench(config.seed, () => [{ do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" }, { do: "wait", seconds: 0.5 }], true);
    expect(cardsAt(b.things, "row", "You").length).toBe(5);
    expect(b.play()).toBeLessThan(3000);
    expect(b.hands.skipped).toEqual([]);
    const fan = cardsAt(b.things, "fan", "You");
    expect(fan.length).toBe(5);
    for (const t of fan) {
      expect(t.heldBy).toBe("right");
      expect(t.p[1]).toBeGreaterThan(TABLE.feltY + 0.05);
      // Toward the player's eyes (+z and up), away from the men.
      expect(faceOf(t)[2]).toBeGreaterThan(0.3);
    }
    expect(fanShownTo(b.things, "You", ["Sal", "Vince", "Donnie"])).toEqual([]);
    expect(cardsOf(b.things).length).toBe(52);
  });

  it("pinch one card out of the fan and lay it past the line; lay the rest back at the edge; knock", () => {
    const b = bench(config.seed, () => [
      { do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" },
      { do: "pull", hand: "left", card: 2 }, { do: "put", hand: "left", at: [0.04, 0.06] }, { do: "rest", hand: "left" },
    ], true);
    const third = tablePort.playerCards(b.world).find((c) => c.place === 2)!.id;
    expect(b.play()).toBeLessThan(3000);
    expect(b.hands.skipped).toEqual([]);
    b.engine.step(60);
    const past = tablePort.pastTheLine(b.world).cards;
    expect(past.map((c) => c.id)).toEqual([third]);
    expect(past[0].faceUp).toBe(false);
    expect(pastTheLine(b.things, "You").faceDown).toEqual([2]);
    expect(cardsAt(b.things, "fan", "You").length).toBe(4);
    // The four left go back down at his edge, and the free hand knocks on the felt.
    const edge = tablePort.shape(b.world, FAN_ID)!;
    b.hands.add([{ do: "put", hand: "right", at: [0, 0.47] }, { do: "rest", hand: "right" }, { do: "knock", hand: "left" }, { do: "rest", hand: "left" }]);
    let knocks = 0;
    for (let n = 0; n < 3000 && !b.hands.idle(); n++) { b.engine.step(1); b.clean(); knocks += b.things.happened.filter((h) => h.what === "knock").length; }
    b.engine.step(60);
    expect(edge.kind).toBe("fan");
    expect(b.hands.skipped).toEqual([]);
    const mine = tablePort.playerCards(b.world);
    expect(mine.filter((c) => c.heldBy === null && c.onFelt && c.atRest).length).toBe(5);
    expect(mine.filter((c) => c.pastLine).map((c) => c.id)).toEqual([third]);
    expect(knocks).toBeGreaterThan(0);
    expect(cardsOf(b.things).length).toBe(52);
  });

  it("gives the same end state from the same seed twice, and the same with or without the hands' wrapper round the table", () => {
    const run = (wrapped = true) => {
      const b = bench(config.seed, (world) => [
        { do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" },
        { do: "take", hand: "left", thing: topStack(world).id }, { do: "toss", hand: "left", toward: [0, 0] }, { do: "rest", hand: "left" },
        { do: "knock", hand: "left" }, { do: "rest", hand: "left" },
      ], true, wrapped);
      b.play();
      b.engine.step(120);
      return JSON.stringify(b.world.things.list);
    };
    const first = run();
    expect(run()).toBe(first);
    // The table reads world.hands.more itself (the pose of what is held, the speed and spin of a release),
    // so `tableFollowingHands` round it changes nothing the things do.
    expect(run(false)).toBe(first);
  });
});
