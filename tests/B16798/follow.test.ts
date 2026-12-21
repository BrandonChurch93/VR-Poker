import { readFileSync } from "node:fs";
import { afterEach, expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type SoundEvent, type Vec3 } from "../../src/core/world";
import { forgetActFiles, giveActFile } from "../../src/faces/acts";
import { readPerformance } from "../../src/faces/performance";
import { speakerOfLine } from "../../src/sound/line-mouth";
import { readManifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakePanner } from "../../src/sound/testing/fake-audio";
import { liveGestures, type Acceptance } from "../../src/sound/wordless";

// Real silent face clock, private acceptance and metadata only. No media.
const id = "F1.43", cut = "d".repeat(64);
const accepted: Acceptance = { id, man: "Donnie", role: "wordless", cut };
const manifest = readManifest({
  ...JSON.parse(readFileSync("public/audio/manifest.json", "utf8")),
  items: { [id]: { kind: "line",
    pieces: [{ file: "voice/" + id + "." + cut, seconds: .4, loop: null, lufs: -19, peakDb: -4 }],
    timing: { passed: true, state: "no words", by: "unit", sound: { from: .01, to: .38 }, words: [] },
  } },
}).manifest;
const initial: Vec3 = [.2, 1.1, -.4], moved: Vec3 = [.31, 1.16, -.42], last: Vec3 = [.27, 1.09, -.38];
afterEach(forgetActFiles);

async function fixture(change: Partial<SoundEvent> = {}, logged = false) {
  giveActFile(readPerformance(JSON.parse(readFileSync("public/faces/F1.43.json", "utf8")),
    msg => { throw Error(msg); })!);
  const w = emptyWorld(config, 16798, "live"), audio = new FakeAudio();
  w.tick = 399;
  w.ui.screen = "seated";
  w.game.started = true;
  const actor = w.men.Donnie;
  actor.witness = { id, since: 400 };
  actor.mouth = [7, 7, 7];
  actor.headDrawn = { p: initial, q: [0, 0, 0, 1], halfM: [.1, .1, .1], radiusM: .1, mouth: initial,
    next: { p: last, q: [0, 0, 0, 1], mouth: [8, 8, 8] } };
  w.men.Sal.headDrawn = { ...actor.headDrawn, mouth: [9, 9, 9] };
  const gate = liveGestures(manifest, config, () => true, [accepted])!;
  const metadata = { duration: .4, length: 19200, sampleRate: 48000, numberOfChannels: 1,
    getChannelData(): never { throw Error("no samples"); } };
  const player = createPlayer({ audio, config, clock: clockNumbers(config), canResumeBed: () => true,
    loader: { buffer: () => metadata, pieces: () => manifest.items[id].pieces, fileState: () => "loaded",
      want() { throw Error("unexpected want"); }, demand() { throw Error("unexpected demand"); }, release() {} } });
  await player.resume();
  let offered!: SoundEvent;
  const reader = { ...gate, read(...args: Parameters<typeof gate.read>) {
    const row = gate.read(...args);
    if (row) offered = Object.assign(row, change);
    return row;
  } };
  player.sync(w, reader);
  w.tick++;
  if (logged) w.sound.events.push(reader.read(w, true)!);
  const draw = () => {
    audio.currentTime = (w.tick - 400) / config.clock.tickHz;
    const before = structuredClone(w);
    player.sync(w, reader);
    expect(w).toEqual(before);
  };
  draw();
  const node = audio.starts[0];
  const pan = audio.made.find((n): n is FakePanner => n instanceof FakePanner && node.reaches(n))!;
  expect(node.reaches(audio.destination)).toBe(true);
  expect(pan.at).toEqual(initial);
  const next = (mouth?: Vec3) => {
    actor.headDrawn = { ...actor.headDrawn!, mouth };
    w.tick++;
    draw();
    expect(audio.starts).toHaveLength(1);
    return pan.at;
  };
  return { w, next, offered, gate, connected: () => node.reaches(audio.destination) };
}

it("moves the same attached private panner; gaps hold, recovery follows, pause detaches", async () => {
  const f = await fixture();
  expect(speakerOfLine(f.offered)).toBeNull();
  const positions = [f.next(moved), f.next(), f.next([NaN, 0, 1]), f.next([0, Infinity, 1]),
    f.next(new Array(3) as Vec3), f.next(last)];
  expect(f.connected()).toBe(true);
  f.gate.pause();
  const detached = f.next(initial);
  console.log(JSON.stringify({ initial, positions, detached, connected: f.connected() }));
  expect(positions).toEqual([moved, moved, moved, moved, moved, last]);
  expect(detached).toEqual(last);
  expect(f.connected()).toBe(false);
  expect(f.offered.at).toEqual(initial);
  expect(f.w.sound.events).toEqual([]);
});

it.each([{ source: "Sal.mouth" }, { source: null }, { source: "Donnie.mouth.extra" },
  { key: "gesture:Donnie.extra" }, { key: "gesture:Sal" }, { key: "room:Donnie" }])(
  "does not borrow a mouth for %j", async change => {
    const f = await fixture(change);
    expect(f.next(moved)).toEqual(initial);
  });

it("a logged lookalike is not the private offer", async () => {
  const f = await fixture({}, true);
  expect(f.next(moved)).toEqual(initial);
});

it("an explicit set detaches the private place", async () => {
  const f = await fixture();
  f.w.sound.events.push({ ...f.offered, action: "set", tick: f.w.tick, source: null, at: last });
  expect(f.next(moved)).toEqual(last);
});
