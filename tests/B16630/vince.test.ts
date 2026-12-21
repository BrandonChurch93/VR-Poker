import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { dist } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { DARTBOARD, stuckDartsOf } from "../../src/shop/stuck";
import { readTheList } from "../../src/sound/testing/listread";

it("Vince's return sounds once where it stands, not where he caught it", async () => {
  console.log((await readTheList()).said);
  const night = startNight({ preset: "night.later", seed: 1987 });
  const { engine } = night;
  const world = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random);
  let n = 0;
  night.setSource({
    ...hands,
    at(tick, w) {
      const input = hands.at(tick, w);
      if (n++ === 30) input.presses.push("shop.buy:darts");
      return input;
    },
  });
  const before = new Set(world.things.list.map(t => t.id));
  const served = () => world.things.list.find(t => t.kind === "dart" && !before.has(t.id) && t.asleep);
  for (let i = 0; i < 2400 && !served(); i++) engine.step(1);
  const id = served()!.id;
  engine.step(120);
  const eyes = tablePort.layout(world).menEyes.Vince;
  const start = world.sound.events.length;
  hands.add([
    { do: "take", hand: "left", thing: id },
    { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] },
    { do: "rest", hand: "left" },
  ]);
  engine.step(480);
  const dart = world.things.list.find(t => t.id === id)!;
  const landed = stuckDartsOf(world).find(t => t.id === id)!;
  const sounds = world.sound.events.slice(start);
  const board = sounds.filter(e => e.id === "darts.board");
  console.log(JSON.stringify({ id, retired: dart.p, landed, board }));
  expect(dart.where).toBe("away");
  expect(landed).toMatchObject({ by: "Vince", on: "dartboard", from: dart.p });
  expect(dist(landed.p, DARTBOARD.at)).toBeLessThan(0.15);
  expect(dist(landed.p, dart.p)).toBeGreaterThan(0.5);
  expect(sounds.filter(e => e.id === "catch.palm")).toHaveLength(1);
  expect(sounds.filter(e => e.id === "darts.bounce")).toHaveLength(0);
  expect(night.set.shop.dispatchedEvents().some(e => e.event === "use.darts.bull")).toBe(false);
  expect(board).toHaveLength(1);
  expect(board[0]).toMatchObject({ tick: landed.tick, action: "play", source: "dart", loop: false });
  expect(board[0]!.at).toEqual(landed.p);
  expect(board[0]!.at).not.toBe(landed.p);
});
