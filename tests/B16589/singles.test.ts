import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Thing } from "../../src/core/world";
import { stepBought } from "../../src/scenes/table/bought";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";
import { headSees } from "../../src/shop/loose";

// Served grips and landing states are fixtures. The ledger, per-hand trigger
// reader, creation rows, table spawning, cleanup and landing reader are real.
const rig = (count = 10) => {
  const w = emptyWorld(config, 1987, "live", "night.later");
  const ctx = { config, clock: clockNumbers(config), random: createRandom(w.seed) };
  const sys = shopSystem({ config });
  sys.init(w, ctx);
  const e = sys.engine();
  for (let i = 0; i < 2; i++) {
    e.buyDirect("firecrackers");
    e.advanceTicks(10 * ctx.clock.tickHz);
  }
  w.tick = e.tick;
  e.syncWorld(w);
  expect(e.buying.purchaseHistory.map(h => [h.uid, h.priceDollars])).toEqual([["bought.1", 20], ["bought.2", 20]]);
  for (const side of ["left", "right"] as const) {
    const id = w.shop.bought[side === "left" ? 0 : 1].uid;
    const t = makeThing(w.things, "firecrackers", [side === "left" ? -.25 : .25, .95, .16],
      { id, owner: "You", where: "hand", data: { bought: id, item: "firecrackers" } });
    t.heldBy = side;
    Object.assign(w.hands[side], { holds: id, tracked: true, gripBlend: 1 });
    w.hands.more[side].thing = { p: t.p, q: t.q };
  }
  const step = (left = 0, right = 0) => {
    stepBought(w, w.tick, ctx.clock);
    const i = stillInputs(w.tick, config);
    i.hands.left.pinch = left;
    i.hands.right.pinch = right;
    sys.step(w, i, w.tick, ctx);
    w.tick++;
  };
  const look = (away: boolean) => {
    w.hands.head = { p: [0, 1.1, .9], q: away ? [0, 1, 0, 0] : [0, 0, 0, 1] };
  };
  look(false);
  step();
  for (let i = 0; i < count; i += 2) {
    step(1, Number(i + 1 < count));
    step();
  }
  const all = w.things.list.filter(t => t.kind === "firecracker");
  expect(all).toHaveLength(count);
  all.forEach((t, i) => {
    expect(t).toMatchObject({ id: "made." + (i + 1), where: "air",
      data: { made: t.id, from: i % 2 ? "bought.2" : "bought.1" } });
    expect(e.hasLooseCracker(t.id)).toBe(true);
    t.where = i % 2 ? "floor" : "table";
    t.p = [(i % 5 - 2) * .1, t.where === "floor" ? .01 : .75, .08 * Math.floor(i / 5)];
    t.asleep = true;
    expect(headSees(w.hands.head, t.p)).toBe(true);
  });
  const away = () => all.filter(t => t.where === "away").map(t => t.id);
  const sounds = () => w.sound.events.filter(s => s.id.startsWith("crackers."));
  const arm = () => {
    look(true);
    expect(all.every(t => !headSees(w.hands.head, t.p))).toBe(true);
    step();
    expect(away()).toEqual([]);
    expect(all.every(t => e.hasLooseCracker(t.id))).toBe(true);
  };
  return { w, e, all, away, look, arm, step, sounds };
};

it("two strings: oldest sleeping unseen singles retire silently, including across the made.9 boundary", () => {
  const r = rig(20);
  r.step(); r.step();
  expect(r.away()).toEqual([]);
  const before = r.e.recovery.room.startledAtTick;
  r.w.things.list.reverse();
  r.arm();
  r.step();
  const n = r.all.length - config.shop.maxLooseOfAKind;
  console.log("retired", JSON.stringify({ tick: r.w.tick, away: r.away(), sounds: r.sounds(),
    live: r.all.filter(t => r.e.hasLooseCracker(t.id)).map(t => t.id) }));
  expect(r.away()).toEqual(r.all.slice(0, n).map(t => t.id));
  r.all.forEach((t, i) => expect(r.e.hasLooseCracker(t.id)).toBe(i >= n));
  expect(r.e.crackerWentOff("made.1", "made.1")).toBe(false);
  expect(r.e.recovery.room.startledAtTick).toBe(before);
  expect(r.sounds()).toEqual([]);
  r.step();
  expect(r.away()).toHaveLength(n);
});

it("at the cap, all nine stay even unseen", () => {
  const r = rig(config.shop.maxLooseOfAKind);
  r.arm(); r.step(); r.step();
  expect(r.away()).toEqual([]);
  expect(r.all.every(t => r.e.hasLooseCracker(t.id))).toBe(true);
});

it.each(["visible", "pickup", "air", "awake", "path"] as const)("recheck after %s; do not substitute another single", change => {
  const r = rig();
  const t = r.all[0];
  r.arm();
  if (change === "visible") r.look(false);
  if (change === "pickup") {
    const string = r.w.things.list.find(x => x.id === "bought.1")!;
    string.heldBy = null;
    string.where = "table";
    t.where = "hand";
    t.heldBy = "left";
    r.w.hands.left.holds = t.id;
    r.w.hands.more.left.thing = { p: t.p, q: t.q };
  }
  if (change === "air") t.where = "air";
  if (change === "awake") t.asleep = false;
  if (change === "path") t.data.path = true;
  r.step(); r.step();
  expect(r.away()).toEqual([]);
  expect(r.all.every(x => r.e.hasLooseCracker(x.id))).toBe(true);
  expect(r.sounds()).toEqual([]);
  if (change === "pickup") expect(r.w.hands.left.holds).toBe(t.id);
  if (change === "visible") {
    r.arm(); r.step();
    expect(r.away()).toEqual([t.id]);
  }
});

it("a flight is not loose; the genuine landing still bangs once, separate from silent cleanup", () => {
  const r = rig(11);
  const t: Thing = r.all[0];
  t.where = "air";
  t.asleep = false;
  Object.assign(r.w.hands.more.left, { lastHeld: t.id, letGoAt: r.w.tick });
  r.arm(); r.step();
  expect(r.away()).toEqual(["made.2"]);
  expect(r.e.hasLooseCracker(t.id)).toBe(true);
  expect(r.sounds()).toEqual([]);
  t.where = "table";
  r.w.things.happened = [{ what: "landed", id: t.id, at: t.p, speed: 3, on: "felt" }];
  r.step(); r.step();
  expect(r.e.sounds.filter(s => s.id === "crackers.single").map(s => [s.id, s.source]))
    .toEqual([["crackers.single", "thing:" + t.id]]);
  expect(r.sounds().map(s => [s.id, s.source, s.at])).toEqual([["crackers.single", "firecracker", t.p]]);
  expect(r.e.hasLooseCracker(t.id)).toBe(false);
  expect(r.away()).toEqual(["made.1", "made.2"]);
});

it("a new contact cancels the old nomination; only two quiet ticks can retire it", () => {
  const r = rig();
  const t = r.all[0];
  r.arm();
  r.w.things.happened = [{ what: "hit", id: t.id, at: t.p, speed: .1, on: "felt" }];
  r.step();
  expect(r.away()).toEqual([]);
  r.w.things.happened = [];
  r.arm();
  r.step();
  expect(r.away()).toEqual([t.id]);
  expect(r.sounds()).toEqual([]);
});
