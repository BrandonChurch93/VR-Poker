import { expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { addSound, emptyWorld, type Vec3 } from "../../src/core/world";
import { add, lerp3, rot } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { createLoader } from "../../src/sound/loader";
import { rankedOf } from "../../src/sound/log";
import { createPlayer } from "../../src/sound/player";
import { shopPlayback } from "../../src/sound/shop";
import { FakeAudio } from "../../src/sound/testing/fake-audio";
import { ctxOf, madeUpSite } from "../../src/sound/testing/night";

const seed = 1987;
const ids = ["hair.ruffle", "catch.palm", "hit.slap", "hit.pat", "hit.head_pat", "hit.body"];

it("Donnie's second ruffle gets the other buffer while the answer is still locked out", async () => {
  // Same stops as shop.touch-again, through the second landing and hold.
  const night = startNight({ preset: "night.later", seed });
  const { engine, set } = night;
  const hands = scriptedHands(config, tablePort, engine.ctx.random);
  const stops: [Vec3, number, number][] = [];
  let frame = 0;
  night.setSource({
    name: "scripted",
    at(tick, world) {
      const inputs = hands.at(tick, world);
      const wrist = inputs.hands.right.wrist;
      let from = wrist.p;
      let k = frame++;
      for (const [to, travel, hold] of stops) {
        if (k < travel + hold) {
          wrist.p = k < travel ? lerp3(from, to, (k + 1) / travel) : to;
          break;
        }
        from = to;
        k -= travel + hold;
      }
      return inputs;
    },
  });
  engine.step(30);
  const head = engine.world.men.Donnie.headDrawn!;
  const above = (m: number) => add(head.p, rot(head.q, [0, head.halfM[1] + m, 0]));
  const crown = above(0.02);
  stops.push([crown, 40, 20], [above(0.15), 10, 34], [crown, 10, 40]);
  frame = 0;
  engine.step(154);
  const rows = engine.world.sound.events.filter(e => e.id === "hair.ruffle");
  expect(rows).toHaveLength(2);
  expect(rows[1].tick - rows[0].tick).toBe(74);
  expect(set.shop.dispatchedEvents().filter(e => e.event === "hands.hair.donnie")).toHaveLength(1);
  expect(rows.map(e => e.gain)).toEqual([1, 1]);

  const audio = new FakeAudio();
  const site = madeUpSite({ sounds: ["hair.ruffle"], music: [], lines: [] });
  const loader = createLoader({ fetchBytes: site.fetchBytes, decode: b => audio.decodeAudioData(b), now: () => 0, log: () => {} });
  loader.begin();
  await loader.idle();
  const player = createPlayer({ audio, loader, config, clock: clockNumbers(config), guard: false });
  await player.resume();
  const live = emptyWorld(config, seed, "live");
  for (const row of rows) {
    audio.advance((row.tick - live.tick) / config.clock.tickHz);
    live.tick = row.tick;
    live.sound.events.push(row);
    player.sync(live);
    expect(audio.starts.at(-1)?.buffer).toBe(loader.buffer(row.id, row.take));
  }
  expect(audio.starts).toHaveLength(2);
  expect(audio.starts[1].buffer).not.toBe(audio.starts[0].buffer);
  expect(rows.map(e => e.take).sort()).toEqual([0, 1]);
});

it("uses only each hand id's piece stream and last logged take, even across sources", () => {
  const ctx = ctxOf(seed);
  const stream = vi.spyOn(ctx.random, "stream");
  const reference = ctxOf(seed);
  const world = emptyWorld(config, seed);
  const choose = shopPlayback(ctx);
  const last = new Map<string, number>();
  for (let tick = 1; tick <= 8; tick++) {
    world.tick = tick;
    for (const id of ids) {
      const name = "sound.piece." + id;
      const expected = reference.random.stream(name).pick(rankedOf(id).filter(t => t !== last.get(id)));
      const source = tick % 2 ? "Sal" : "Donnie";
      const selected = choose(world, { id, tick, source }, 5);
      expect(selected, id).toEqual({ take: expected, gain: 1 });
      expect(stream.mock.calls).toEqual([[name]]);
      stream.mockClear();
      addSound(world, { id, source, ...selected });
      last.set(id, expected);
    }
  }
  const control = shopPlayback(ctxOf(seed));
  const other = emptyWorld(config, seed);
  for (const id of ["menu.tap", "drop.can_floor", "spray.shake"]) {
    const hook = { id, tick: 9 };
    expect(choose(world, hook, 0.4)).toEqual(control(other, hook, 0.4));
  }
});

it("leaves anonymous, controlled, explicit and non-shop non-hand hooks alone", () => {
  const ctx = ctxOf(seed);
  const stream = vi.spyOn(ctx.random, "stream");
  const choose = shopPlayback(ctx);
  const world = emptyWorld(config, seed);
  const hook = { id: "hit.pat", tick: 1, source: "Donnie" };
  for (const fields of [
    { source: undefined }, { source: "" }, { key: "named" }, { loop: true },
    { take: 0 }, { gain: 1 }, { action: "stop" }, { action: "set" },
    { kind: "line" }, { kind: "music" }, { id: "cards.deal" }, { id: "rocket.launch" },
  ] as const) expect(choose(world, { ...hook, ...fields })).toBeUndefined();
  expect(stream).not.toHaveBeenCalled();
});
