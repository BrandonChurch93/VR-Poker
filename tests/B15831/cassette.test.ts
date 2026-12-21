// Direct-source scheduling only. The stock room/shop trace is static-tape.test.ts.
// Here we feed ordered event slices to the same live player, not an offline mixer.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { addSound, emptyWorld } from "../../src/core/world";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, type FakeGain, type FakeSource } from "../../src/sound/testing/fake-audio";
import { TUNING } from "../../src/sound/tuning";

const noise = "bed.radio_static", tape = config.music.tape.id, hiss = "tape.hiss";
const song = config.music.radio[0].id;
const hz = config.clock.tickHz, floor = TUNING.stopFadeSeconds;
const list = JSON.parse(readFileSync("public/audio/manifest.json", "utf8")).items;
// FakeNode.disconnect clears its output list. Keep a read-only observer of
// the gain so even a source withdrawn in this draw can be checked afterwards.
const gains = new WeakMap<FakeSource, FakeGain>();
const calls = (s: FakeSource) => gains.get(s)!.gain.calls;
class TraceAudio extends FakeAudio {
  override createBufferSource() {
    const s = super.createBufferSource();
    const start = s.start.bind(s);
    s.start = (when, offset) => {
      gains.set(s, s.outputs[0] as FakeGain);
      start(when, offset);
    };
    return s;
  }
}

async function rig() {
  const audio = new TraceAudio();
  const world = emptyWorld(config, 1987, "live");
  const cold = new Set<string>();
  const released: string[] = [];
  // Buffer identity and duration only; no samples decoded, mixed, or judged.
  const buffers = new Map([noise, tape, hiss, song].map(id =>
    [id, audio.createBuffer(1, Math.round(list[id].pieces[0].seconds * 1000), 1000)] as const));
  const player = createPlayer({audio, config, clock: clockNumbers(config), guard: false, loader: {
    pieces: id => list[id]?.pieces ?? [],
    buffer: id => cold.has(id) ? undefined : buffers.get(id),
    fileState: id => cold.has(id) ? "waiting" : "loaded",
    want: () => {}, release: id => { released.push(id); },
  }});
  await player.resume();
  const all = (id: string) => audio.starts.filter(s => s.buffer === buffers.get(id));
  const last = (id: string) => all(id).at(-1)!;
  const draw = (ticks = 1, elapsed = ticks / hz) => {
    world.tick += ticks;
    audio.advance(elapsed);
    player.sync(world);
  };
  const gap = () => addSound(world, {id: noise, key: noise, loop: true, source: "radio", fadeTicks: 18});
  const close = () => addSound(world, {id: noise, key: noise, action: "stop", fadeTicks: 18});
  const play = () => {
    addSound(world, {id: hiss, key: "boombox.hiss", source: "thing:bought.1", loop: true});
    addSound(world, {id: tape, key: "boombox.tape", source: "thing:bought.1", kind: "music"});
  };
  const stop = () => {
    // Stop and eject have the same two playback stop rows (items.ts).
    addSound(world, {id: tape, key: "boombox.tape", action: "stop", kind: "music", fadeTicks: 3});
    addSound(world, {id: hiss, key: "boombox.hiss", action: "stop", fadeTicks: 3});
  };
  const open = () => { gap(); draw(); draw(30); };
  const check = (at: number) => {
    expect(last(tape).started!.when).toBeCloseTo(at, 9);
    expect(last(tape).started!.offset).toBe(0);
    expect(last(hiss).started!.when).toBeCloseTo(at, 9);
    expect(last(hiss).started!.offset).toBe(list[hiss].pieces[0].loop.start);
    expect(calls(last(tape)).at(-1)!.value).toBeGreaterThan(0);
    expect(calls(last(hiss)).at(-1)!.value).toBeGreaterThan(0);
    expect(calls(last(hiss)).at(-1)!.time).toBeCloseTo(at + floor, 9);
  };
  return {player, audio, world, cold, released, draw, open, gap, close, play, stop, check, last, all};
}

it("open static: both attacks follow a single 50 ms fall despite the later static stop", async () => {
  const r = await rig();
  r.open(); r.play(); r.close();
  const rows = JSON.stringify(r.world.sound.events);
  r.draw();
  expect(floor).toBe(.05);
  const zero = r.audio.currentTime + floor;
  expect(r.last(noise).stopped).toBeCloseTo(zero, 9);
  expect(calls(r.last(noise)).at(-2)!.value).toBeGreaterThan(0);
  r.check(zero);
  expect(JSON.stringify(r.world.sound.events)).toBe(rows);
});

it.each([1, 16, 18])("loose static %i ticks into its fade is shortened only when necessary", async ticks => {
  const r = await rig();
  r.open(); r.close(); r.draw();
  const s = r.last(noise), original = s.stopped!, from = calls(s).at(-2)!.value;
  r.play(); r.draw(ticks);
  const now = r.audio.currentTime;
  expect(s.stopped).toBeCloseTo(Math.min(original, now + floor), 9);
  if (ticks === 1) expect(calls(s).at(-2)!.value).toBeCloseTo(from * 17 / 18, 8);
  r.check(Math.max(now, s.stopped!));
});

it.each([0, 1, 3])("stop/eject after %i ticks withdraws both deferred starts, including equality", async ticks => {
  const r = await rig();
  r.open(); r.play(); r.close();
  if (ticks) r.draw();
  r.stop(); r.draw(ticks || 1);
  for (const id of [tape, hiss]) {
    const s = r.last(id);
    expect(s.stopped!).toBeLessThanOrEqual(s.started!.when + 1e-9);
    expect(calls(s).at(-1)!.value).toBe(0);
    expect(s.connected).toBe(false);
  }
});

it.each([true, false])("rapid restart, intervening stop=%s: no extension or replacement eviction", async stop => {
  const r = await rig();
  r.open(); r.play(); r.close(); r.draw();
  const zero = r.last(noise).stopped!;
  if (stop) r.stop();
  r.play(); r.draw();
  for (const id of [hiss, tape]) {
    expect(r.all(id)).toHaveLength(2);
    expect(r.all(id)[0].stopped).toBe(r.audio.currentTime);
    expect(r.last(id).stopped).toBeNull();
  }
  r.check(zero);
  expect(r.released).not.toContain(tape);
});

it("silent gap replay, no collision and ordinary radio return add no delay", async () => {
  const r = await rig();
  r.gap(); r.close(); r.play(); r.draw();
  r.check(r.audio.currentTime);
  r.stop(); r.draw(4);
  addSound(r.world, {id: song, kind: "music", source: "radio", key: "radio"});
  r.draw();
  expect(r.last(song).started!.when).toBe(r.audio.currentTime);
  const ordinary = await rig();
  ordinary.play(); ordinary.draw();
  ordinary.check(ordinary.audio.currentTime);
});

it.each([1, 5])("cold music resolved %i ticks later preserves only the remaining handoff", async ticks => {
  const r = await rig();
  r.open(); r.cold.add(tape); r.play(); r.close(); r.draw();
  const zero = r.last(noise).stopped!;
  expect(r.all(tape)).toHaveLength(0);
  r.cold.delete(tape); r.draw(ticks);
  expect(r.last(tape).started!.when).toBeCloseTo(Math.max(zero, r.audio.currentTime), 9);
  expect(r.last(tape).started!.offset).toBeCloseTo(ticks === 1 ? 0 : ticks / hz, 9);
});

it("a newer warm Play supersedes both held rows on the same draw", async () => {
  const r = await rig();
  r.open(); r.cold.add(hiss); r.cold.add(tape); r.play(); r.close(); r.draw();
  const zero = r.last(noise).stopped!;
  r.cold.clear(); r.play(); r.draw();
  for (const id of [hiss, tape]) expect(r.all(id)).toHaveLength(1);
  r.check(zero);
});

it("a frozen clock cannot turn an old decode into a fresh Play", async () => {
  const r = await rig();
  r.open(); r.cold.add(tape); r.play(); r.close(); r.draw();
  r.cold.clear(); r.draw(10, 0);
  expect(r.last(tape).started!.offset).toBeCloseTo(10 / hz, 9);
  expect(r.last(tape).started!.when).toBeCloseTo(r.last(noise).stopped!, 9);
});

it("leaving cancels deferred starts and a fresh visit inherits no deadline", async () => {
  const r = await rig();
  r.open(); r.play(); r.close(); r.draw();
  const old = r.last(tape);
  r.player.standUp();
  expect(old.stopped).toBeLessThan(old.started!.when);
  await r.player.resume();
  const next = emptyWorld(config, 1988, "live");
  addSound(next, {id: tape, key: "boombox.tape", source: "boombox", kind: "music"});
  next.tick++;
  r.player.sync(next);
  expect(r.last(tape).started!.when).toBe(r.audio.currentTime);
});
