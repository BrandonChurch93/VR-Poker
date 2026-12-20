import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { InputSource } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { throwsHeard } from "../../src/shop/hears";

// The only press is the purchase. Never write the hands' release memory,
// the dice, the men's poses, the table's hit rows or any use event.
const play = (offsetZ: number) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const { engine } = night, { world } = engine;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  let count = 0;
  const source: InputSource & { gripBlend: number } = {
    name: "scripted", gripBlend: 1,
    at(tick, w) {
      const input = hands.at(tick, w);
      if (++count === 31) input.presses.push("shop.buy:dice");
      return input;
    },
  };
  night.setSource(source);
  const purchase = () => world.things.list.filter(t => t.kind === "die" && t.id.startsWith("bought"));
  for (let n = 0; n < 2400 && !purchase()[0]?.asleep; n++) engine.step(1);
  engine.step(120);
  const dice = purchase();
  expect(dice).toHaveLength(2);
  const primary = dice[0]!, mate = dice[1]!;
  for (const t of dice) expect([t.asleep, t.data.pair]).toEqual([true, primary.id]);
  const eyes = tablePort.layout(world).menEyes.Donnie;
  const target: [number, number] = [eyes[0], eyes[2] + offsetZ];
  hands.add([
    { do: "take", hand: "left", thing: primary.id },
    { do: "toss", hand: "left", toward: target },
    { do: "rest", hand: "left" },
  ]);
  const before = night.set.shop.dispatchedEvents().length;
  const prior = night.set.shop.heardByHands().length;
  const hits: string[] = [], read: string[] = [], heard = new Set<string>();
  let grip = false, release = -1;
  for (let n = 0; n < 900; n++) {
    const tick = world.tick;
    engine.step(1);
    const { things } = world;
    const more = world.hands.more.left;
    if (world.hands.left.holds === primary.id && dice.every(t => t.heldBy === "left") && mate.data.with === primary.id) grip = true;
    if (more.letGoAt === tick && more.lastHeld === primary.id) {
      expect(grip).toBe(true);
      release = tick;
      for (const t of dice) expect([t.heldBy, t.data.throwTick, t.data.thrown]).toEqual([null, tick, true]);
    }
    if (release < 0) continue;
    for (const h of things.happened) {
      if (h.what !== "hit" || !dice.some(t => h.id === t.id)) continue;
      if (h.on !== "Donnie") continue;
      console.log("Donnie", tick, h.id, h.at, h.speed, "lastHeld", more.lastHeld, more.letGoAt);
      hits.push(h.id);
      const t = dice.find(t => t.id === h.id)!;
      expect([t.data.thrown, t.data.throwTick]).toEqual([true, release]);
      expect([more.lastHeld, more.letGoAt]).toEqual([primary.id, release]);
    }
    for (const a of throwsHeard(world, tick, config.clock.tickHz, heard)) if (a.man === "Donnie") read.push(a.thing);
  }
  const throws = night.set.shop.heardByHands().slice(prior).filter(h => h.by === "throw");
  const events = night.set.shop.dispatchedEvents().slice(before).map(e => e.event).filter(e => e.startsWith("hands.") || e.startsWith("use."));
  console.log("result", { target, release, hits, read, throws, events, rests: dice.map(t => t.data.restTick) });
  expect(release).toBeGreaterThan(0);
  for (const t of dice) expect(t.data.restTick).toBeGreaterThan(release);
  return { primary: primary.id, mate: mate.id, hits, read, throws, events };
};

it("control: the primary hits Donnie and the shop answers once", () => {
  const r = play(0);
  expect(r.hits).toEqual([r.mate, r.primary]);
  expect(r.throws.map(h => h.what)).toEqual(["dice.throw_at_man"]);
  expect(r.events).toEqual(["hands.throw.donnie"]);
}, 60000);

it("the bought companion alone hits Donnie: the same throw is heard once", () => {
  // Aim just wide of the torso. The two dice separate naturally in dieLetGo.
  const r = play(0.260);
  expect(r.hits).toEqual([r.mate]);
  expect({ read: r.read, heard: r.throws.map(h => h.what), events: r.events }).toEqual({
    read: [r.mate], heard: ["dice.throw_at_man"], events: ["hands.throw.donnie"],
  });
}, 60000);
