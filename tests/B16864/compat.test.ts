import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type SoundEvent, type Vec3 } from "../../src/core/world";
import { forgetActFiles, giveActFile } from "../../src/faces/acts";
import { readPerformance } from "../../src/faces/performance";
import type { Manifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, FakePanner } from "../../src/sound/testing/fake-audio";
import { liveGestures } from "../../src/sound/wordless";

const id = "F1.43", cut = "b".repeat(64);
const initial: Vec3 = [.1, 1, -.3], fixed: Vec3 = [.3, 1.2, -.1], moved: Vec3 = [.6, 1, 0];
afterEach(forgetActFiles);

async function setup() {
  giveActFile(readPerformance(JSON.parse(readFileSync("public/faces/" + id + ".json", "utf8")))!);
  const w = emptyWorld(config, 16864, "live"), audio = new FakeAudio();
  w.game.started = true;
  w.ui.screen = "seated";
  w.tick = 399;
  const head = w.men.Donnie.headDrawn = { p: initial, q: [0, 0, 0, 1], mouth: initial,
    halfM: [.1, .1, .1], radiusM: .1 };
  const item = { file: "voice/" + id + "." + cut, seconds: .4, loop: null, peakDb: -2, lufs: -19 };
  const list: Manifest = { version: 1, sets: {}, items: { [id]: { kind: "line", pieces: [item],
    timing: { passed: true, words: [], state: "no words", by: "test", firstWordAfterSound: null,
      sound: { from: .01, to: .35 } } } } };
  const ready = vi.fn(() => true);
  const reader = () => liveGestures(list, config, ready, [{ id, man: "Donnie", cut, role: "wordless" }])!;
  const g = reader(), other = reader(), piece = { ...item };
  const player = createPlayer({ audio, config, clock: clockNumbers(config), canResumeBed: () => true,
    loader: { pieces: () => [piece], buffer: () => new FakeBuffer(1, 19200, 48000),
      fileState: () => "loaded", want: vi.fn(), release: vi.fn() } });
  await player.resume();
  player.sync(w, g);
  w.men.Donnie.witness = { id, since: ++w.tick };
  const draw = () => player.sync(w, g);
  const pan = () => audio.made.find(n => n instanceof FakePanner && audio.starts[0].reaches(n)) as FakePanner;
  return { w, head, g, other, player, audio, item, piece, ready, draw, pan };
}

it.each(["clone", "stale", "world", "reader", "log", "file", "loader", "gain", "point", "foreign", "twice", "cut", "pause", "cold"])(
  "refuses a logged handoff on %s", async why => {
    const { w, g, other, player, audio, item, piece, ready } = await setup();
    const row = g.read(w, true)!;
    w.sound.events.push(why === "clone" ? structuredClone(row) : row);
    if (why === "stale") w.tick++;
    if (why === "file") item.file = "voice/" + id + "." + "c".repeat(64);
    if (why === "loader") piece.file = "voice/" + id + "." + "c".repeat(64);
    if (why === "log") w.sound.events = [row];
    if (why === "gain") row.gain = .2;
    if (why === "point") row.at![0] += 1;
    if (why === "foreign") { row.key = "gesture:Sal"; row.source = "Sal.mouth"; }
    if (why === "twice") w.sound.events.push(row);
    if (why === "cut") w.men.Donnie.witness!.cut = w.tick;
    if (why === "pause") g.pause();
    if (why === "cold") ready.mockReturnValue(false);
    // Share the same log to exercise world identity, not only log identity.
    const cur = why === "world" ? { ...w } : w;
    player.sync(cur, why === "reader" ? other : g);
    expect(audio.starts).toHaveLength(0);
  });

it("an authentic handoff is fixed, one-shot, and can still be stopped", async () => {
  const { w, head, g, audio, draw, pan } = await setup();
  const row = g.read(w, true)!;
  w.sound.events.push(row);
  draw(); draw();
  head.mouth = moved;
  w.tick++;
  draw();
  expect(audio.starts).toHaveLength(1);
  expect(pan().at).toEqual(initial);
  g.pause();
  expect(audio.starts[0].reaches(audio.destination)).toBe(false);
  draw();
  expect(audio.starts).toHaveLength(1);
});

it.each(["correct", "gain", "rate", "source", "old", "key", "id", "invalid"])(
  "fixed position on %s keeps the original interruption and release", async why => {
    const { w, head, audio, draw, pan } = await setup();
    draw();
    const panner = pan(), node = audio.starts[0];
    const row: SoundEvent = { id, action: "set", kind: "line", key: "gesture:Donnie", source: null, at: fixed,
      gain: 1, rate: 1, loop: false, tick: w.tick, offsetTicks: 0, take: 0, fadeTicks: 0 };
    if (why === "gain") row.gain = .5;
    if (why === "rate") row.rate = 2;
    if (why === "source") row.source = "Vince.mouth";
    if (why === "old") row.tick--;
    if (why === "key") row.key = "gesture:Vince";
    if (why === "id") row.id = "F1.36";
    if (why === "invalid") row.at = [NaN, 1, 0];
    w.sound.events.push(row);
    head.mouth = moved;
    w.tick++;
    audio.advance(1 / 60);
    draw();
    expect(panner.at).toEqual(why === "correct" ? fixed : moved);
    w.talk.started = [{ speaker: "Sal", what: "line", lineId: "A1.01", startTick: w.tick,
      endTick: w.tick + 20, momentId: null, cutTick: null }];
    w.tick++;
    audio.advance(1 / 60);
    draw();
    expect(node.stopped).toBeCloseTo(audio.currentTime + .005);
    audio.advance(.006);
    draw();
    expect(node.reaches(audio.destination)).toBe(false);
    expect(audio.starts).toHaveLength(1);
  });
