// Controlled reader inputs, not physical trials. aim.test.ts drives the night.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type Thing } from "../../src/core/world";
import { eyesOf } from "../../src/scenes/table/layout";
import { POUR } from "../../src/scenes/table/pour";
import { makeThing } from "../../src/scenes/table/things";
import { newWorkMemory, poursHeard } from "../../src/shop/hears";

const gap = Math.round(config.clock.tickHz * POUR.gapSeconds);
const spacing = Math.round(config.clock.tickHz * config.talk.betweenCausesSeconds);
function fixture() {
  const w = emptyWorld(config, 1987), mem = newWorkMemory();
  const glass = makeThing(w.things, "glass", eyesOf("Vince"), {
    where: "hand", id: "bought.1", data: { bought: "bought.1", fill: .4 },
  });
  const beer = makeThing(w.things, "beer_bottle", eyesOf("Sal"), {
    where: "hand", id: "bought.2", data: { bought: "bought.2", fill: .4 },
  });
  glass.heldBy = "left"; w.hands.left.holds = glass.id;
  beer.heldBy = "right"; w.hands.right.holds = beer.id;
  function deliver(t: Thing, tick: number, man: string) {
    Object.assign(t.data, { deliveryTick: tick, deliveryMan: man, deliveryL: man ? .001 : 0, pourTick: tick });
  }
  function hear(tick: number, ...spills: Thing[]) {
    w.tick = tick;
    w.things.happened = spills.map(t => ({ id: t.id, what: "spill", at: [...t.p], speed: .02, on: "felt" }));
    return poursHeard(w, mem);
  }
  return { w, glass, beer, deliver, hear };
}

it.each([
  {deliveryMan:""}, {deliveryMan:"vince"}, {deliveryMan:"You"}, {deliveryMan:"rail"},
  {deliveryL:0}, {deliveryL:-1}, {deliveryL:NaN}, {deliveryL:Infinity}, {deliveryL:"1"},
  {deliveryTick:8}, {deliveryTick:10}, {pourTick:8}, {broken:true},
])("no nearest fallback on a measured spill: %j", fields => {
  const { glass, deliver, hear } = fixture();
  deliver(glass, 9, "Vince");
  Object.assign(glass.data, fields);
  expect(hear(9, glass)).toEqual([]);
});

it("zero delivered on displacement, then first contact on drainage, exact man not nearest", () => {
  const { glass, deliver, hear } = fixture();
  Object.assign(glass.data, { deliveryTick: 1, deliveryMan: "", deliveryL: 0 });
  expect(hear(1, glass)).toEqual([]);
  deliver(glass, 2, "");
  expect(hear(2)).toEqual([]);
  deliver(glass, 3, "Sal");
  expect(hear(3)).toEqual([{ man:"Sal", order:glass.id, act:{ hand:{
    kind:"drink_splash", man:"Sal", soundId:"liquid.poured",
  } } }]);
  deliver(glass, 4, "Vince");
  expect(hear(4, glass, glass)).toMatchObject([{ man:"Vince", order:glass.id }]);
  deliver(glass, 5, "Sal");
  expect(hear(5)).toEqual([]);
});

it("keeps each vessel independent: only the dry beer restarts at tick 91", () => {
  const { glass, beer, deliver, hear } = fixture();
  deliver(glass, 0, "Donnie"); deliver(beer, 0, "Donnie");
  expect(hear(0, glass, beer)).toMatchObject([{ man:"Donnie", order:glass.id },
    { man:"Donnie", order:beer.id, act:{ use:{ item:"beer", kind:"pour_on_man" } } }]);
  for (let t = 1; t <= spacing; t++) {
    deliver(glass, t, t === spacing ? "Donnie" : "");
    expect(hear(t)).toEqual([]);
  }
  deliver(glass, spacing + 1, "Donnie"); deliver(beer, spacing + 1, "Donnie");
  expect(hear(spacing + 1)).toMatchObject([{ man:"Donnie", order:beer.id }]);
});

it("suppressed beer restart at 61 occupies that stream at 91; only a full dry gap releases it", () => {
  const { beer, deliver, hear } = fixture();
  const restart = gap + 1, again = spacing + 1, fresh = again + gap + 1;
  expect([restart, again, fresh]).toEqual([61, 91, 152]);
  deliver(beer, 0, "Donnie");
  expect(hear(0, beer)).toMatchObject([{ man:"Donnie", order:beer.id }]);
  for (let t = 1; t < fresh; t++) {
    if (t === restart || t === again) deliver(beer, t, "Donnie");
    expect(hear(t), "tick " + t).toEqual([]);
  }
  deliver(beer, fresh, "Donnie");
  expect(hear(fresh)).toMatchObject([{ man:"Donnie", order:beer.id }]);
});

it("requires both sides of the grip for a measured jet", () => {
  const { glass, w, deliver, hear } = fixture();
  deliver(glass, 1, "Vince");
  glass.heldBy = "right";
  expect(hear(1, glass)).toEqual([]);
  glass.heldBy = "left"; w.hands.left.holds = null;
  deliver(glass, 2, "Vince");
  expect(hear(2, glass)).toEqual([]);
});
