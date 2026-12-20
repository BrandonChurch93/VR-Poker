// The 120-tick toss from shop.ballplayed, through a seated live page. Every clip on
// the shipped loose list takes six ticks to arrive and another 24 to decode. This
// models the gap between a catch and a reply, not a measurement of a site or device.
import { afterEach, expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { sound } from "../../src/sound";
import { settle } from "../../src/sound/testing/fake-audio";
import { coldPage } from "./cold";

afterEach(() => {
  sound.standUp();
  vi.unstubAllGlobals();
});

it("Donnie answers the ball in his hand with his voice already decoded", async () => {
  const { advance, asks, audio, decoded, hz, pending, report, seat } = await coldPage(sound);
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", autoplay: false });
  const w = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random);
  const source = {
    name: "scripted" as const, gripBlend: 1,
    at(t: number, world: Readonly<World>) {
      const inputs = hands.at(t, world);
      if (t === 30) inputs.presses.push("shop.buy:ball");
      return inputs;
    },
  };
  night.setSource(source);
  const id = "G3.08";
  let intent = 0, held = 0, lying = 0, ready = 0, occupied = 0;
  while (w.tick < 2800) {
    await advance();
    night.engine.step(1);
    if (!intent && w.shop.orders.some((o) => o.item === "ball")) {
      intent = w.tick;
      occupied = [...pending.values()].flat().length;
    }
    if (!held && w.shop.held.some((o) => o.item === "ball")) held = w.tick;
    const ball = w.things.list.find((b) => b.kind === "ball" && b.id === w.shop.bought[0]?.uid);
    if (ball?.asleep && !lying) lying = w.tick;
    if (ball && lying && w.tick === lying + 120) {
      const [x, , z] = tablePort.layout(w).menEyes.Donnie;
      hands.add([{ do: "take", hand: "left", thing: ball.id },
        { do: "toss", hand: "left", toward: [x, z] }, { do: "rest", hand: "left" }]);
    }
    audio.currentTime = w.tick / hz;
    sound.system.draw?.(w, { tick: w.tick, seed: w.seed, frame: -1, shutter: 0, next: null, tier: "rough", diagnostic: "none", captions: true });
    await settle(80);
    if (!ready && sound.isLineLoaded(id)) ready = w.tick;
    if (w.talk.started.some((line) => line.lineId === id)) break;
  }
  const caught = night.set.shop.dispatchedEvents().find((e) => e.event === "use.ball.catch.donnie")?.raisedTick;
  const reply = w.talk.started.find((l) => l.lineId === id);
  const play = w.sound.events.find((e) => e.action === "play" && e.id === id);
  const starts = audio.starts.filter((s) => s.buffer && decoded.get(s.buffer) === "voice/" + id).length;
  const asked = asks.filter((a) => a.file === "voice/" + id).map((a) => a.at - seat);
  report("seated toss");
  console.log({ seat, intent, occupied, held, bought: w.shop.bought, caught, reply, silent: play?.silent, asked, ready, starts, files: asks.length });
  expect(intent).toBe(31);
  expect(occupied).toBeGreaterThanOrEqual(4);
  expect(held).toBeGreaterThanOrEqual(intent);
  expect(w.shop.bought[0]?.item).toBe("ball");
  expect(caught).toBeDefined();
  expect(reply).toBeDefined();
  expect(play).toBeDefined();
  expect(reply?.notLoaded).not.toBe(true);
  expect(play?.silent).not.toBe(true);
  expect(asked).toHaveLength(1);
  expect(asked[0]).toBeGreaterThanOrEqual(intent);
  expect(ready).toBe(asked[0] + 30);
  expect(ready).toBeLessThan(caught!);
  expect(starts).toBe(1);
});
