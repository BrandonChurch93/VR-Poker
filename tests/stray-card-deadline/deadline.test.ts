import assert from "node:assert/strict";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { handOf, rowCardPose } from "../../src/scenes/table/cards";
import { insideReach, TABLE } from "../../src/scenes/table/layout";
import { isFree } from "../../src/scenes/table/things";
import { silentLengths } from "../../src/sound/testing/listread";

it("returns the tossed middle card to its row within §7 time from first exit, including flight and floor time", () => {
  // Replay dealt-card-return's controls and clock, sampling the tick of each sound/event.
  silentLengths();
  const { engine, setSource } = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  setSource(hands);
  const wait = (ready: () => boolean) => {
    const end = w.tick + 4500;
    while (!ready() && w.tick < end) engine.step(1);
    assert(ready(), `controls stalled at ${w.tick}`);
  };
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  hands.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  wait(() => hands.idle() && w.game.pending?.actor === "You" && w.game.pending.what === "turn");
  hands.add([{ do: "take", hand: "left", thing: "fan.You" }, { do: "look", hand: "left" }]);
  wait(() => hands.idle() && w.hands.left.holds === "fan.You");

  const slot = 2;
  const { id } = tablePort.playerCards(w).find(k => k.place === slot)!;
  const card = handOf(w.things, "You").find(t => t.id === id)!;
  const row = rowCardPose("You", slot).p;
  const pokerState = () => {
    const v = w.game.view!;
    return [w.game.stepNumber, w.game.pending, v.stage, v.turn, v.potDollars, v.totalDollars,
      Object.values(v.seats).map(s => s.dollars), v.seats.You.cards, handOf(w.things, "You").map(t => t.id)];
  };
  const original = structuredClone(pokerState());
  const start = w.tick;
  const limit = Math.round(engine.ctx.clock.tickHz * config.shop.returnSeconds);
  const floors: number[] = [], returns: number[] = [], landings: number[] = [];
  const notices: number[] = [];
  let held = -1, release = -1, edge = -1, reach = -1, home = -1;
  hands.add([{ do: "pull", hand: "right", card: slot }, { do: "toss", hand: "right", toward: [1.6, 0.2] }]);
  while (w.tick < start + 600) {
    const tick = w.tick;
    engine.step(1);
    assert.deepEqual(pokerState(), original);
    assert(!w.hands.reading.length, `unexpected pending gesture at ${tick}`);
    // The activity reader reports floor contact through the same channel as poker actions.
    for (const move of w.hands.moves) {
      assert(move.do === "thing" && move.name === "cards.floor", `unexpected move at ${tick}: ${JSON.stringify(move)}`);
      notices.push(tick);
    }
    assert.equal(w.things.list.find(t => t.id === id), card);
    assert(card.owner === "You" && card.data.seat === "You" && card.data.slot === slot);
    if (held < 0 && card.heldBy === "right" && w.hands.right.holds === id) held = tick;
    if (held < 0) continue;
    const [x, , z] = card.p;
    if (edge < 0 && Math.hypot(x, z) > TABLE.radius) edge = tick;
    if (reach < 0 && !insideReach([x, z])) reach = tick;
    if (release < 0 && !card.heldBy) {
      assert(isFree(card) && card.where === "air" && w.hands.right.holds === null);
      release = tick;
    }
    for (const e of w.things.happened) if (e.id === id) {
      if (e.what === "landed" && e.on === "floor") floors.push(tick);
      if (e.what === "came_back") {
        assert.equal(e.on, "Donnie");
        returns.push(tick);
      }
      if (e.what === "landed" && e.on === "felt" && returns.length) landings.push(tick);
    }
    if (returns.length && card.where === "table" && isFree(card) && card.asleep && card.data.spot === "row"
        && card.data.on === "felt" && card.p.every((v, i) => v === row[i])) {
      if (home < 0) home = tick;
    } else home = -1;
  }
  const cues = w.sound.events.filter(e => e.tick >= start && e.action === "play" && e.id === "cards.floor").map(e => e.tick);
  const first = Math.min(edge, reach);
  console.log({ id, held, release, edge, reach, floors, notices, cues, returns, landings, home, elapsed: home - first, limit });
  expect(hands.skipped).toEqual([]);
  expect(hands.idle()).toBe(true);
  expect(floors).toHaveLength(1);
  expect(notices).toEqual(floors);
  expect(cues).toEqual(floors);
  expect(returns).toHaveLength(1);
  assert(start <= held && held < release && release < floors[0] && floors[0] < returns[0] && returns[0] < home);
  assert(held <= first && Math.max(edge, reach) < release && w.tick - home > 10);
  expect(landings).toEqual([home]);
  expect(home - first).toBeLessThanOrEqual(limit);
}, 30_000);
