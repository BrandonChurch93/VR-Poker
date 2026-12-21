import { expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type SoundEvent, type Vec3 } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { placeOf } from "../../src/sound/places";
import { createLoader } from "../../src/sound/loader";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakePanner } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";

const seed = 1987;
const hits = new Set(["hit.body", "ball.head", "catch.palm"]);

// Seed and wrist schedules from shop.ballplayed and shop.ballback. The two
// boundary cases change only what the shop reads at an actual Sal collision.
function play(man: "Sal" | "Donnie", wait: number, control?: "head" | "invalid" | "press") {
  const { engine, set, setSource } = startNight({ preset: "night.later", seed });
  const w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  let frame = 0, press = false;
  setSource({
    name: "scripted",
    at(tick, world) {
      const inputs = hands.at(tick, world);
      if (frame++ === 30) inputs.presses.push("shop.buy:ball");
      if (press) inputs.presses.push('shop.use:{"item":"ball","kind":"throw_at_man","man":"Sal","hitHead":true}');
      press = false;
      return inputs;
    },
  });
  const before = new Set(w.things.list.map(t => t.id));
  let id: string | undefined;
  for (let i = 0; !id && i < 2400; i++) {
    engine.step(1);
    id = w.things.list.find(t => !before.has(t.id) && t.kind === "ball" && t.asleep)?.id;
  }
  expect(id).toBeTruthy();
  engine.step(wait);
  const eyes = tablePort.layout(w).menEyes[man];
  hands.add([{ do: "take", hand: "left", thing: id! }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
  const step = set.shop.step.bind(set.shop);
  const impacts: { at: Vec3; tick: number }[] = [];
  const spy = vi.spyOn(set.shop, "step").mockImplementation((world, inputs, tick, ctx) => {
    const row = world.things.happened.find(r => r.what === "hit" && r.id === id && r.on === man);
    if (!row) return step(world, inputs, tick, ctx);
    const saved = row.at;
    if (control === "head" || control === "press") row.at = [...world.men.Sal.headDrawn!.p];
    if (control === "invalid") row.at = [0, 1, NaN];
    impacts.push({ at: row.at, tick });
    try { step(world, inputs, tick, ctx); } finally { row.at = saved; }
  });
  const first = w.sound.events.length;
  try {
    for (let i = 0; !impacts.length && i < 600; i++) engine.step(1);
    press = control === "press";
    engine.step(1);
  } finally { spy.mockRestore(); }
  expect(impacts.length).toBeGreaterThan(0);
  const events = w.sound.events.slice(first).filter(e => hits.has(e.id) && e.action === "play");
  return { ...impacts[0], events, seat: placeOf("seat:" + man, w, config) };
}

async function playLogged(row: SoundEvent) {
  const site = madeUpSite({ sounds: [row.id], lines: [], music: [] });
  const audio = new FakeAudio();
  const loader = createLoader({ fetchBytes: site.fetchBytes, decode: b => audio.decodeAudioData(b), now: () => 0, log: () => {} });
  loader.begin();
  await loader.idle();
  const player = createPlayer({ audio, loader, config, clock: clockNumbers(config), guard: false });
  await player.resume();
  const live = emptyWorld(config, seed, "live");
  live.tick = row.tick;
  live.sound.events.push(row);
  player.sync(live);
  expect(audio.starts.at(-1)?.buffer).toBe(loader.buffer(row.id, row.take));
  return audio.made.filter(n => n instanceof FakePanner).at(-1)?.at;
}

for (const [man, wait, control] of [["Donnie", 1000, undefined], ["Sal", 120, undefined], ["Sal", 120, "head"]] as const) {
  it(man + " uncaught ball: physical point survives capture and live playback " + (control ?? "real"), async () => {
    const { at, tick, events, seat } = play(man, wait, control);
    expect(events).toHaveLength(1);
    const row = events[0];
    expect(row).toMatchObject({ tick, source: man, loop: false, key: null });
    if (control === "head") expect(row.id).toBe("ball.head");
    else if (man === "Donnie") expect(row.id).toBe("hit.body");
    else expect(["ball.head", "hit.body"]).toContain(row.id);
    expect(at).not.toEqual(seat);
    expect(row.at).not.toBe(at);
    const saved: SoundEvent = JSON.parse(JSON.stringify(row));
    expect(saved.at).toEqual(at);
    expect(await playLogged(saved)).toEqual(at);
  });
}

it("a delayed catch keeps the original seat and no bounce", () => {
  const { events, tick, seat } = play("Donnie", 120);
  expect(events).toMatchObject([{ id: "catch.palm", tick: tick + 1, source: "Donnie", at: seat }]);
});

it("a nonfinite contact falls back to the seat", () => {
  const { events, tick, seat } = play("Sal", 120, "invalid");
  expect(events).toMatchObject([{ id: "hit.body", tick, source: "Sal", at: seat }]);
});

it("a press after the physical head hit never inherits its point", () => {
  const { events, tick, seat } = play("Sal", 120, "press");
  expect(events).toMatchObject([{ id: "ball.head", tick }, { id: "ball.head", tick: tick + 1, source: "Sal", at: seat }]);
});
