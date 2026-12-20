// kit/13 §5, addendum 001:106. In-memory shop with the real reader, purchase
// ledger, lighter flick, event/sound ordering and use-piece draw. Poses are fixtures.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Thing, type Vec3 } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { FLAME_REACH_M } from "../../src/shop/hears";
import { SPRAY_EMIT_SECONDS } from "../../src/shop/stream";
import { shopSystem } from "../../src/shop/system";
import { workingEnd } from "../../src/shop/things";
import { USES_LOOK, usePieces } from "../../src/shop/uses";

const opening = Math.round(config.clock.tickHz * SPRAY_EMIT_SECONDS);
function setup(side: HandSide = "right", light = true) {
  const other: HandSide = side === "right" ? "left" : "right";
  const w = emptyWorld(config, 1987, "live", "night.later");
  const ctx = { config, clock: clockNumbers(config), random: createRandom(w.seed) };
  const sys = shopSystem({ config });
  sys.init(w, ctx);
  const e = sys.engine();
  for (let i = 0; i < 2; i++) {
    e.buyDirect("hairspray");
    e.advanceTicks(config.clock.tickHz * 10);
  }
  w.tick = e.tick;
  e.syncWorld(w);
  const cans = w.shop.bought.map(({ uid }) => makeThing(w.things, "hairspray", [.35, .93, .2],
    { id: uid, owner: "You", data: { bought: uid, item: "hairspray" } }));
  const can = cans[side === "right" ? 1 : 0]!, spare = cans.find(t => t !== can)!;
  const lighter = makeThing(w.things, "lighter", [0, .93, .2], { id: "lighter", data: { place: "lighter" } });
  const hold = (s: HandSide, t: Thing) => {
    t.heldBy = s;
    t.where = "hand";
    Object.assign(w.hands[s], { holds: t.id, tracked: true, gripBlend: 1 });
    w.hands.more[s].thing = { p: t.p, q: t.q };
  };
  hold(side, can);
  hold(other, lighter);
  const aim = (who: "Donnie" | "Sal" | null) => {
    const { at, toward } = workingEnd(can)!;
    for (const name of ["Donnie", "Vince", "Sal"] as const) {
      const p: Vec3 = name === who
        ? [at[0] + .6 * toward[0], at[1] + .6 * toward[1], at[2] + .6 * toward[2]]
        : [-1, 1.4, -.8];
      w.men[name].headDrawn = { p, q: [0, 0, 0, 1], radiusM: .1, halfM: [.1, .1, .1] };
    }
  };
  const move = (inside: boolean, who: "Donnie" | "Sal" | null = null) => {
    can.p[0] = FLAME_REACH_M * (inside ? .8 : 2);
    aim(who);
  };
  const step = (press = 1, flick = 0, lost?: HandSide) => {
    const i = stillInputs(w.tick, config);
    i.hands[side].pinch = press;
    i.hands[other].pinch = flick;
    if (lost) i.hands[lost].tracked = false;
    sys.step(w, i, w.tick, ctx);
    w.tick++;
  };
  const flow = (ticks: number) => { for (let i = 0; i < ticks; i++) step(); };
  const actions = () => sys.heardByHands().filter(a => a.what.startsWith("hairspray.")).map(a => a.what);
  const events = () => e.raisedEvents.filter(r => r.event.startsWith("use.hairspray.")).map(r => r.event);
  const sounds = () => w.sound.events.filter(s => ["spray.stream", "spray.burst", "fire.ball"].includes(s.id));
  const shown = (at: number) => ({ ...usePieces(w, at, () => {}) });
  move(false);
  step(0);
  if (light) { step(0, 1); step(0); expect(w.shop.lighterThing).toBe(lighter.id); }
  expect(w.shop.lighterLit).toBe(light);
  return { w, e, side, other, lighter, can, spare, move, aim, step, flow, hold, actions, events, sounds, shown };
}

for (const side of ["left", "right"] as const) {
  it.each([2, opening, opening + 6])(side + " can crosses after %i ticks: no second closing, one fire and no more mist", elapsed => {
    const { w, can, move, step, flow, actions, events, sounds, shown } = setup(side);
    move(false, "Donnie");
    flow(elapsed);
    expect(actions()).toEqual(["hairspray.spray"]);
    expect(events()).toEqual(["use.hairspray.spray.donnie"]);
    expect(shown(w.tick - 1).spray).toBe(true);
    const tick = w.tick, source = "thing:" + can.id;
    if (elapsed > opening) expect(w.shop.sprayStream?.thing).toBe(can.id);
    move(true, "Sal");
    step();
    expect(events()).toEqual(["use.hairspray.spray.donnie", "use.hairspray.fire", "use.hairspray.fire.sal"]);
    expect(w.shop.marks.Sal.sootUntil).toBeGreaterThan(tick);
    expect(w.shop.marks.Sal.wetUntil).toBeNull();
    expect(w.shop.marks.Donnie.sootUntil).toBeNull();
    expect(w.shop.marks.Donnie.wetUntil).toBeGreaterThan(tick);
    expect(w.shop.sprayStream).toBeUndefined();
    expect(sounds().filter(s => s.tick === tick).map(s => [s.id, s.action, s.source])).toEqual([
      ...(elapsed > opening ? [["spray.stream", "stop", source]] : []), ["fire.ball", "play", source],
    ]);
    expect(shown(tick)).toMatchObject({ spray: false, fire: 1 });
    expect(shown(tick - 1).spray).toBe(true); // preceding frames remain replayable
    flow(6);
    move(false); flow(20);
    move(true, "Donnie"); flow(2 * config.clock.tickHz);
    expect(shown(w.tick)).toMatchObject({ spray: false, fire: 0 });
    expect(actions()).toEqual(["hairspray.spray", "hairspray.spray_through_flame"]);
    expect(sounds().filter(s => s.id === "fire.ball")).toHaveLength(1);
    expect(sounds().filter(s => s.id === "spray.burst")).toHaveLength(1);
    expect(sounds().filter(s => s.id === "spray.stream")).toHaveLength(elapsed > opening ? 2 : 0);
    expect(shown(tick + Math.ceil(config.clock.tickHz * USES_LOOK.fireSeconds)).fire).toBe(0);
    step(0); step(1); flow(opening + 2);
    expect(sounds().filter(s => s.id === "fire.ball")).toHaveLength(2);
    expect(events().slice(-2)).toEqual(["use.hairspray.fire", "use.hairspray.fire.donnie"]);
    expect(w.shop.sprayStream).toBeUndefined();
  });
}

it("a squeeze already in the flame is still one shot; a new plain squeeze may subsequently cross with no target", () => {
  const { w, move, step, flow, actions, events, sounds } = setup();
  move(true); flow(2 * config.clock.tickHz); // beyond the unchanged talk debounce
  expect(actions()).toEqual(["hairspray.spray_through_flame"]);
  expect(sounds().map(s => s.id)).toEqual(["fire.ball"]);
  move(false); step(0); flow(opening + 1);
  expect(w.shop.sprayStream).toBeDefined();
  move(true); flow(opening + 1);
  expect(events()).toEqual(["use.hairspray.fire", "use.hairspray.fire"]);
  expect(w.shop.sprayStream).toBeUndefined();
});

it.each(["unlit", "spare lighter", "lighter tracking", "lighter pose", "lighter recovery"])("%s cannot ignite the stream", why => {
  const { w, lighter, other, move, step, hold, flow, sounds, events } = setup("right", why !== "unlit");
  flow(opening + 1);
  if (why === "spare lighter") {
    lighter.heldBy = null;
    lighter.where = "table";
    hold(other, makeThing(w.things, "lighter", [...lighter.p], { id: "spare" }));
  }
  if (why === "lighter pose") w.hands.more[other].thing = null;
  if (why === "lighter recovery") w.hands.more[other].recovering = true;
  move(true, "Sal");
  step(1, 0, why === "lighter tracking" ? other : undefined);
  expect(events()).toEqual(["use.hairspray.spray.sal"]);
  expect(sounds().some(s => s.id === "fire.ball")).toBe(false);
  expect(w.shop.sprayStream).toBeDefined();
  if (why === "lighter tracking") {
    flow(3); // Tracking resumed at the same overlap; no new contact.
    expect(sounds().some(s => s.id === "fire.ball")).toBe(false);
    move(false); step();
    move(true, "Sal"); step();
    expect(events().slice(-2)).toEqual(["use.hairspray.fire", "use.hairspray.fire.sal"]);
  }
});

it.each(["tracking", "release", "broken", "order mismatch", "handoff", "can swap", "confiscated"])("%s cannot transfer the previous squeeze", why => {
  const { w, e, can, spare, side, other, lighter, move, step, flow, hold, sounds, events } = setup();
  flow(opening + 1);
  move(true, "Sal");
  if (why === "order mismatch") can.data.bought = spare.id;
  if (why === "broken") can.data.broken = true;
  if (why === "confiscated") e.buying.looseItems.find(l => l.uid === can.id)!.confiscatedByVince = true;
  if (why === "handoff") { hold(side, lighter); hold(other, can); }
  if (why === "can swap") {
    can.heldBy = null;
    can.where = "table";
    spare.p = [...can.p];
    hold(side, spare);
  }
  step(why === "release" ? 0 : 1, why === "handoff" ? 1 : 0, why === "tracking" ? side : undefined);
  expect(events()).toEqual([]);
  expect(w.shop.sprayStream).toBeUndefined();
  expect(sounds().map(s => s.action)).toEqual(["play", "play", "stop"]);
  if (why === "tracking") {
    flow(opening + 2);
    expect(events()).toEqual([]);
    step(0); step(1);
    expect(events()).toEqual(["use.hairspray.fire", "use.hairspray.fire.sal"]);
  }
});
