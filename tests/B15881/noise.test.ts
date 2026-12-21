import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { layAt, makeThing, stepFreeThings } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";

type Kind = "hairspray" | "tonic" | "extinguisher" | "ball";
function pair(kind: Kind) {
  const w = emptyWorld(config, 1987, "live", "night.later");
  const sys = shopSystem({ config });
  const ctx = { config, clock: clockNumbers(config), random: createRandom(w.seed) };
  sys.init(w, ctx);
  const shop = sys.engine();
  for (let n = 0; n < 2; n++) {
    shop.buyDirect(kind);
    shop.advanceTicks(10 * ctx.clock.tickHz);
  }
  w.tick = shop.tick;
  shop.syncWorld(w);
  expect(w.shop.bought.map(b => b.item)).toEqual([kind, kind]);
  const [spare, active] = w.shop.bought.map(({ uid }) => makeThing(w.things, kind, [-.26, .98, .28],
    { id: uid, owner: "You", data: { bought: uid, item: kind } }));
  expect(w.things.list.find(t => t.kind === kind)).toBe(spare);
  const step = () => {
    const input = stillInputs(w.tick, config);
    input.hands.left.tracked = input.hands.right.tracked = true;
    sys.step(w, input, w.tick, ctx);
    w.tick++;
  };
  return { w, shop, ctx, step, spare: spare!, active: active! };
}

function shakes(side: HandSide) {
  const rig = pair("hairspray");
  const { w, spare, active, step } = rig;
  const hold = (hand: HandSide, t: typeof active) => {
    t.where = "hand";
    t.heldBy = hand;
    t.p[0] = hand === "left" ? -.26 : .26;
    Object.assign(w.hands[hand], { holds: t.id, tracked: true, gripBlend: 1 });
    w.hands.more[hand].thing = { p: t.p, q: t.q };
    w.hands.more[hand].real.p = t.p;
  };
  hold(side === "left" ? "right" : "left", spare);
  hold(side, active);
  const start = w.tick;
  for (let i = 0; i < 9; i++) {
    active.p[1] = i % 2 ? .98 : 1.01;
    step();
  }
  const rows = w.sound.events.filter(e => e.id === "spray.shake");
  expect(rows.map(e => [e.tick, e.action, e.loop, e.key, e.source])).toEqual([[start + 4, "play", false, null, "hairspray"]]);
  return { ...rig, row: rows[0]! };
}

for (const side of ["left", "right"] as const) {
  it("hears the second can in the " + side + " hand once despite further reversals", () => {
    const { active, row } = shakes(side);
    active.p[0] = 0; // a one-shot does not move with a hand
    expect(row.at).toEqual([side === "left" ? -.26 : .26, 1.01, .28]);
  });
}

it("keeps the generic source and spare fallback when the heard can is no longer listed", () => {
  const { w, shop, active, spare } = shakes("right");
  const index = shop.sounds.findIndex(s => s.id === "spray.shake");
  expect(index).toBeGreaterThanOrEqual(0);
  const fresh = emptyWorld(config, w.seed);
  fresh.tick = w.tick;
  fresh.things.list = w.things.list.filter(t => t.id !== active.id);
  shop.syncWorld(fresh, index);
  expect(fresh.sound.events.find(e => e.id === "spray.shake")).toMatchObject({ source: "hairspray", at: spare.p });
});

// Run the real free-body integrator until it emits a contact for the second
// purchase. No synthetic "landed" row and no injected shop use or sound.
const drops: [Kind, string, "floor" | "felt"][] = [
  ["hairspray", "drop.can_floor", "floor"], ["tonic", "drop.can_floor", "floor"],
  ["hairspray", "spray.shake", "felt"], ["extinguisher", "ext.down", "felt"],
  ["ball", "ball.floor", "floor"], ["ball", "ball.table", "felt"],
];
for (const [kind, id, ground] of drops) {
  it(kind + " comes down on " + ground + " away from a spare: " + id, () => {
    const { w, ctx, active, spare, step } = pair(kind);
    active.p = ground === "floor" ? [1.15, 1.1, .9] : [.18, 1.24, .16];
    active.where = "air";
    active.asleep = false;
    layAt(w.things, spare, -.26, .28, spare.q);
    for (let n = 0; n < 180; n++) {
      w.things.happened.length = 0;
      stepFreeThings(w.things, ctx.clock, w.tick);
      const target: Vec3 = [...active.p];
      const contacts = w.things.happened.filter(h => h.id === active.id && h.on === ground &&
        (h.what === "landed" || h.what === "hit"));
      step();
      const rows = w.sound.events.filter(e => e.id === id);
      if (!rows.length) continue;
      expect(contacts.length).toBeGreaterThan(0);
      expect(w.things.list.includes(active)).toBe(true);
      expect(target[0]).toBeGreaterThan(0);
      expect(spare.p[0]).toBeLessThan(0);
      active.p[0] = 0;
      for (const row of rows) {
        expect([row.source, row.action, row.key, row.loop]).toEqual([kind, "play", null, false]);
        expect(row.at).toEqual(target);
      }
      return;
    }
    throw Error("no physical " + id + " at " + active.p);
  });
}
