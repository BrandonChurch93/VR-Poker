import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { wagerHit } from "../../src/scenes/men/wagerhit";

it("requires the actual non-catch, never a late answer, regrip, catch, card or drink", () => {
  const w = emptyWorld(config, 1060);
  const k = config.clock.tickHz / config.clock.puppetStepHz;
  const hit = 60;
  const s = { action: "call", actionSince: 40, startledAt: hit };
  const b = makeThing(w.things, "ball", [0, 1, 0], { where: "air", data: {
    item: "ball", ballGripTick: 10, lastHitTick: hit, lastHitOn: "Vince",
  } });
  const at = (id = "bounce.vince", cue = hit, tick = hit + k) =>
    wagerHit({ ...s, replies: { seen: { [id]: cue } } }, "Vince", tick, k, w.things);
  expect(at()).toBe(0);
  b.data.bought = b.id;
  expect(at()).toBe(.72);
  for (const id of ["catch.vince", "bounce.donnie", "cards.vince", "hands.drink.vince"]) expect(at(id)).toBe(0);
  expect(at("bounce.vince", hit - 1)).toBe(0);
  expect(at("bounce.vince", hit, hit + 5 * k)).toBe(0);
  b.where = "man";
  expect(at()).toBe(0);
  b.where = "air";
  b.data.lastHitOn = "table";
  expect(at()).toBe(0);
  b.data.lastHitTick = hit + 5;
  expect(at("bounce.vince", hit, hit + 2*k)).toBe(1);
  b.data.ballGripTick = hit + 1;
  expect(at("bounce.vince", hit, hit + 2*k)).toBe(0);
});

it("requires a fresh receipt and fresh ball impact together on a repeat", () => {
  const w = emptyWorld(config, 1060);
  const k = config.clock.tickHz / config.clock.puppetStepHz;
  const b = makeThing(w.things, "ball", [0, 1, 0], { where: "air", data: {
    item: "ball", ballGripTick: 10, lastHitTick: 60, lastHitOn: "Donnie",
  } });
  b.data.bought = b.id;
  const s = { action: "push a bet", actionSince: 40, startledAt: 60,
    replies: { seen: { "bounce.donnie": 60 } } };
  const at = (t: number) => wagerHit(s, "Donnie", t, k, w.things);
  expect(at(60+k)).toBe(.72);
  s.startledAt = 108;
  b.data.ballGripTick = 84;
  expect(at(108+k)).toBe(0);
  s.replies.seen["bounce.donnie"] = 108;
  expect(at(108+k)).toBe(0);
  b.data.lastHitTick = 108;
  for (const on of ["table", "Vince"]) {
    b.data.lastHitOn = on;
    expect(at(108+k)).toBe(0);
  }
  b.data.lastHitOn = "Donnie";
  s.replies.seen["bounce.donnie"] = 60;
  expect(at(108+k)).toBe(0);
  s.replies.seen["bounce.donnie"] = 108;
  expect(at(108+k)).toBe(.72);
  expect(at(108+2*k)).toBe(1);
  expect(at(108+5*k)).toBe(0);
});
