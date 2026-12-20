// Controlled table and hand observations; tests/pour-episodes exercises the real engine.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type Thing } from "../../src/core/world";
import { eyesOf } from "../../src/scenes/table/layout";
import { POUR } from "../../src/scenes/table/pour";
import { makeThing } from "../../src/scenes/table/things";
import { newWorkMemory, poursHeard } from "../../src/shop/hears";

const gap = Math.round(config.clock.tickHz * POUR.gapSeconds);
const spacing = Math.round(config.clock.tickHz * config.talk.betweenCausesSeconds);

function setup() {
  const w = emptyWorld(config, 1987), mem = newWorkMemory();
  const bottle = makeThing(w.things, "whiskey_bottle", eyesOf("Vince"), {
    id: "bought.1", where: "hand", data: { fill: .8, bought: "bought.1" },
  });
  const beer = makeThing(w.things, "beer_bottle", eyesOf("Donnie"), {
    id: "other", where: "hand", data: { fill: .8 },
  });
  bottle.heldBy = "left";
  beer.heldBy = "right";
  w.hands.left.holds = bottle.id;
  w.hands.right.holds = beer.id;
  function step(tick: number, wet: Thing[] = [], spills: Thing[] = []) {
    w.tick = tick;
    for (const t of wet) t.data.pourTick = tick;
    w.things.happened = spills.map(t => ({ what: "spill", id: t.id, at: [...t.p], speed: .02, on: "felt" }));
    return poursHeard(w, mem).map(p => [p.man, p.order]);
  }
  return { w, bottle, beer, step };
}

it("a continuous neck stream outlasts spacing, including regrip; a fresh spill after a full dry gap counts", () => {
  const { w, bottle, step } = setup();
  expect(step(0, [bottle], [bottle])).toEqual([["Vince", bottle.id]]);
  for (let tick = 1; tick < spacing; tick++) {
    if (tick === 10) { w.hands.left.holds = null; bottle.heldBy = null; bottle.where = "air"; }
    if (tick === 12) {
      w.hands.left.holds = bottle.id;
      w.hands.more.left.grabbedAt = tick;
      bottle.heldBy = "left";
      bottle.where = "hand";
    }
    expect(step(tick, [bottle])).toEqual([]);
  }
  expect(step(spacing, [bottle], [bottle])).toEqual([]);
  for (let t = 1; t < gap; t++) expect(step(spacing + t)).toEqual([]);
  expect(step(spacing + gap, [bottle], [bottle])).toEqual([]);
  for (let t = 1; t <= gap; t++) expect(step(spacing + gap + t)).toEqual([]);
  expect(step(spacing + 2 * gap + 1, [bottle], [bottle])).toEqual([["Vince", bottle.id]]);
});

it("two vessels maintain independent gaps; neck flow alone never chooses a new target", () => {
  const { bottle, beer, step } = setup();
  expect(step(0, [bottle, beer], [bottle, beer])).toEqual([["Vince", bottle.id], ["Donnie", null]]);
  beer.p = eyesOf("Sal");
  for (let t = 1; t <= spacing; t++) expect(step(t, [beer])).toEqual([]);
  expect(step(spacing + 1, [bottle, beer], [bottle, beer])).toEqual([["Vince", bottle.id], ["Sal", null]]);
  beer.p = eyesOf("Donnie");
  expect(step(spacing + 2, [beer], [beer])).toEqual([]);
});

it("a released spill, a spill away from the men and flow without a spill give no attribution", () => {
  const { w, bottle, step } = setup();
  w.hands.left.holds = null;
  bottle.heldBy = null;
  bottle.where = "air";
  expect(step(1, [bottle], [bottle])).toEqual([]);
  w.hands.left.holds = bottle.id;
  bottle.heldBy = "left";
  bottle.where = "hand";
  bottle.p = [0, 1, 0];
  expect(step(2, [bottle], [bottle])).toEqual([]);
  bottle.p = eyesOf("Vince");
  expect(step(3, [bottle])).toEqual([]);
  expect(step(4, [bottle], [bottle, bottle])).toEqual([["Vince", bottle.id]]);
});
