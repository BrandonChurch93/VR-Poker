import assert from "node:assert/strict";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { dealersPile, handOf, rowCardPose } from "../../src/scenes/table/cards";
import { reservedForDealer } from "../../src/scenes/table/queries";
import { silentLengths } from "../../src/sound/testing/listread";

function start(options?: { byHands: true; autoplay: false }) {
  silentLengths();
  const night = startNight({ preset: "night.later", seed: 1987, ...options });
  const { engine } = night;
  const w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  const requests: string[] = [];
  night.setSource({
    name: "scripted",
    at(tick, world) {
      const input = hands.at(tick, world);
      if (input.hands.right.holds) requests.push(input.hands.right.holds);
      return input;
    },
  });
  const wait = (ready: () => boolean) => {
    const deadline = w.tick + 4500;
    while (!ready() && w.tick < deadline) engine.step(1);
    assert(ready(), `Timed out at tick ${w.tick}: ${JSON.stringify(w.game.pending)}`);
  };
  const floorPlays = (since: number) => w.sound.events
    .filter(e => e.tick >= since && e.action === "play" && e.id === "cards.floor")
    .map(({ tick, gain }) => ({ tick, gain }));
  return { engine, w, hands, wait, requests, floorPlays };
}

it("rejects a scripted grip and toss of card.51 in the dealer's deck without a floor cue", () => {
  const { engine, w, hands, requests, floorPlays } = start();
  engine.step(120);
  const startTick = w.tick;
  const id = "card.51";
  const find = () => w.things.list.find(t => t.id === id)!;
  const position = [...find().p];
  expect(tablePort.all(w).some(t => t.id === id)).toBe(false);
  hands.add([{ do: "take", hand: "right", thing: id }, { do: "toss", hand: "right", toward: [1.6, 0.2] }]);
  for (let i = 0; i < 300; i++) {
    engine.step(1);
    const card = find();
    assert(dealersPile(card) && reservedForDealer(w.things, card));
    assert.equal(card.data.spot, "deck");
    assert.equal(card.where, "table");
    assert.deepEqual(card.p, position);
    assert(!card.data.path && card.heldBy === null);
    assert(w.hands.right.holds !== id && w.hands.left.holds !== id);
    assert(!w.things.happened.some(e => e.id === id && e.what === "landed" && e.on === "floor"));
  }
  expect(requests).toContain(id);
  expect(hands.skipped).toEqual([]);
  expect(floorPlays(startTick)).toEqual([]);
});

it("lands one dealt card with one floor cue and returns it free to its slot without playing a move", () => {
  const { engine, w, hands, wait, floorPlays } = start({ byHands: true, autoplay: false });
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  const ante = scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false);
  assert(ante);
  hands.add(ante);
  wait(() => hands.idle() && w.game.pending?.actor === "You" && w.game.pending.what === "turn");
  hands.add([{ do: "take", hand: "left", thing: "fan.You" }, { do: "look", hand: "left" }]);
  wait(() => hands.idle() && w.hands.left.holds === "fan.You");

  const slot = 2;
  const { id } = tablePort.playerCards(w).find(k => k.place === slot)!;
  const find = () => w.things.list.find(t => t.id === id)!;
  const physical = () => handOf(w.things, "You").map(({ id, data }) =>
    ({ id, slot: data.slot, rank: data.rank, suit: data.suit }));
  const dealt = physical();
  const poker = structuredClone(w.game.view!.seats.You.cards);
  expect(poker).toHaveLength(5);
  expect(dealt.map(({ rank, suit }) => ({ rank, suit }))).toEqual(poker);
  expect(find()).toMatchObject({ owner: "You", heldBy: "left", data: { spot: "fan", slot } });

  const startTick = w.tick;
  const landings: number[] = [], returns: number[] = [];
  let held = -1, released = -1, home = -1;
  hands.add([{ do: "pull", hand: "right", card: slot }, { do: "toss", hand: "right", toward: [1.6, 0.2] }]);
  // Record the pre-step tick, as the sound log does. Keep observing after arrival for duplicate cues.
  while (w.tick < startTick + 600) {
    const tick = w.tick;
    engine.step(1);
    const card = find();
    if (held < 0 && card.heldBy === "right" && w.hands.right.holds === id) held = tick;
    if (held >= 0 && released < 0 && card.heldBy === null && w.hands.right.holds === null && card.where === "air") released = tick;
    for (const e of w.things.happened) {
      if (e.id !== id) continue;
      if (e.what === "landed" && e.on === "floor") {
        assert(e.speed > 0 && card.where === "floor");
        landings.push(tick);
      }
      if (e.what === "came_back") {
        assert(card.data.path);
        returns.push(tick);
      }
      if (e.what === "landed" && e.on === "felt" && returns.length && home < 0) home = tick;
    }
    const v = w.game.view!;
    assert.deepEqual([v.stage, v.turn, w.game.pending?.actor, w.game.pending?.what], ["before_draw", "You", "You", "turn"]);
    assert.deepEqual([v.seats.You.dollars, v.potDollars, v.totalDollars], [190, 40, 800]);
    assert.deepEqual(v.seats.You.cards, poker);
    assert.deepEqual(physical(), dealt);
    assert(!w.game.happenings.some(e =>
      ["money_spent", "move", "move_refused", "cards_swapped", "ante_paid", "keys_staked"].includes(e.kind)));
  }
  expect(landings).toHaveLength(1);
  expect(returns).toHaveLength(1);
  const [floor] = landings, [back] = returns;
  assert(held >= startTick && held < released && released < floor && floor < back && back < home);
  expect(home - back).toBeLessThanOrEqual(Math.round(config.shop.returnSeconds * engine.ctx.clock.tickHz));
  expect(floorPlays(startTick)).toEqual([{ tick: floor, gain: 1 }]);
  expect(find()).toMatchObject({
    owner: "You", heldBy: null, where: "table", asleep: true, p: rowCardPose("You", slot).p,
    data: { spot: "row", seat: "You", slot, on: "felt", path: false },
  });
  expect(hands.idle()).toBe(true);
  expect(hands.skipped).toEqual([]);
  console.log("MEASURED: free return", { id, held, released, floor, back, home, cues: floorPlays(startTick) });
});
