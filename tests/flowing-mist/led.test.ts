// Full night: buy on the card, take both objects using the hands' own source.
// Only wrist targets and trigger values are led. No direct use, marks or world writes.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { add, dist, lerp3, sub } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FLAME_REACH_M } from "../../src/shop/hears";
import { aimedTurn } from "../shop.spray-aim";

it("a served, already flowing can crossing the held table flame makes one short response", () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const { engine } = night, w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  let buy = false, working = false, flick = false, squeeze = false, to: Vec3 | null = null, aim = false;
  night.setSource({
    name: "scripted",
    at(tick, world) {
      const i = hands.at(tick, world);
      if (buy) { i.presses.push("shop.buy:hairspray"); buy = false; }
      if (working) {
        i.hands.left.pinch = +flick;
        i.hands.right.pinch = +squeeze;
      }
      if (to) {
        i.hands.right.wrist.p = to;
        if (aim) i.hands.right.wrist.q = aimedTurn(world, "right", to, "Donnie") ?? i.hands.right.wrist.q;
      }
      return i;
    },
  });
  engine.step(30);
  buy = true;
  const served = () => w.things.list.find(t => t.kind === "hairspray" && t.asleep && t.data.bought === t.id);
  for (let i = 0; i < 2400 && !served(); i++) engine.step(1);
  const id = served()!.id;
  engine.step(120);
  for (const [hand, thing] of [["left", "lighter"], ["right", id]] as const) {
    hands.add([{ do: "take", hand, thing }]);
    engine.step(150);
    expect(w.hands[hand].holds).toBe(thing);
  }
  working = true;
  engine.step(12); // Open the fingers after the grips have settled.
  flick = true;
  engine.step(8);
  flick = false;
  engine.step(72);
  expect(w.shop.lighterLit).toBe(true);
  expect(w.shop.lighterThing).toBe("lighter");
  const gap = () => dist(w.hands.more.left.thing!.p, w.hands.more.right.thing!.p);
  expect(gap()).toBeGreaterThan(FLAME_REACH_M);
  squeeze = true;
  engine.step(40);
  expect(w.shop.sprayStream?.thing).toBe(id);
  const start: Vec3 = [...w.hands.right.wrist.p];
  const end = add(start, add(sub(w.hands.more.left.thing!.p, w.hands.more.right.thing!.p), [0, .05, 0]));
  let crossing = -1, nearest = Infinity;
  for (let i = 1; i <= 160; ++i) {
    to = lerp3(start, end, Math.min(1, i / 40));
    aim = i >= 20;
    engine.step(1);
    nearest = Math.min(nearest, gap());
    if (gap() <= FLAME_REACH_M && crossing < 0) crossing = w.tick - 1;
  }
  const acts = night.set.shop.heardByHands().filter(a => a.what.startsWith("hairspray.")).map(a => [a.tick, a.what]);
  const events = night.set.shop.dispatchedEvents().filter(e => e.event.startsWith("use.hairspray.fire"));
  console.log("FLOW", JSON.stringify({ id, crossing, nearest, acts, events: events.map(e => [e.raisedTick, e.event]), stream: w.shop.sprayStream }));
  expect(crossing).toBeGreaterThan(0);
  expect(acts.map(a => a[1])).toEqual(["hairspray.spray", "hairspray.spray_through_flame"]);
  expect(acts[1]![0]).toBe(crossing);
  expect(events.map(e => e.event)).toEqual(["use.hairspray.fire", "use.hairspray.fire.donnie"]);
  expect(w.shop.sprayStream).toBeUndefined();
  expect(w.hands.right.holds).toBe(id);
  expect(w.hands.left.holds).toBe("lighter");
}, 90_000);
