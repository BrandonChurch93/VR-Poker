// Synthetic metadata and a fake audio graph only. No samples, recorded
// takes, shipping approvals, renderer, or changes to the game's clocks.
import { afterEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { actFileOf, forgetActFiles, giveActFile } from "../../src/faces/acts";
import { faceAt } from "../../src/faces/face";
import { gestureMouth } from "../../src/faces/gesture-pulse";
import { applyFace, type Head } from "../../src/faces/head";
import { readLaughSound } from "../../src/faces/laugh-sound";
import { readPerformance } from "../../src/faces/performance";
import { loadPerformance } from "../../src/faces/store";
import type { Performance } from "../../src/faces/types";
import { type Manifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakePanner } from "../../src/sound/testing/fake-audio";
import { liveGestures, type Acceptance } from "../../src/sound/wordless";

const clock = clockNumbers(config), first = 400;
const id = "F1.43", cut = "ab".repeat(32), alias = id + "." + cut;
const approval: Acceptance = { id, cut, man: "Donnie", role: "wordless" };
const list = (): Manifest => ({
  version: 1, sets: { first: { dir: "opus", ext: "opus", mime: "audio/ogg", probe: "test" } },
  items: { [id]: { kind: "line", pieces: [{ file: "voice/" + alias, seconds: .4, loop: null, lufs: -19, peakDb: -4 }],
    timing: { passed: true, state: "no words", by: "test", firstWordAfterSound: null,
      sound: { from: .01, to: .38 }, words: [] } } },
});
const raw = { v: 1, id: alias, man: "Donnie", kind: "sound", silent: false, timing: { from: "pulses" },
  frames: 24, hz: 60, seconds: .4, curves: { jawOpen: 102, mouthPucker: 51, browDownLeft: 255 } };
const silent = { ...raw, id, silent: true, seconds: 1.2, frames: 72, timing: { from: "silent" } };
const sidecar = { seconds: .4, bursts: [[.01, .12], [.27, .38]], level30: Array(12).fill(-16) };
afterEach(() => { forgetActFiles(); vi.unstubAllGlobals(); });

it("loads exactly the canonical item's digest-matching sidecar and never replaces the silent file", async () => {
  const manifest = list();
  const path = "/audio/opus/voice/" + alias + ".json";
  const asked: string[] = [];
  let candidate = raw;
  vi.stubGlobal("fetch", async (url: string) => {
    asked.push(url);
    const body = url === "/faces/" + alias + ".json" ? candidate : url === "/faces/" + id + ".json" ? silent :
      url === path ? sidecar : null;
    return body ? Response.json(body) : new Response(null, { status: 404 });
  });
  const canonical = await loadPerformance("/faces", id, { manifest });
  expect(canonical?.silent).toBe(true);
  expect((await loadPerformance("/faces", alias, { manifest }))?.sound).toEqual(sidecar);
  expect(Object.keys(manifest.items)).toEqual([id]);
  manifest.items[alias] = structuredClone(manifest.items[id]!); // a tempting but invalid alternate
  manifest.items[id]!.pieces[0]!.file = "voice/" + id + "." + "c".repeat(64);
  expect(await loadPerformance("/faces", alias, { manifest })).toBeNull();
  candidate = silent;
  expect(await loadPerformance("/faces", alias, { manifest })).toBeNull();
  expect(asked.filter(x => x.includes("/voice/"))).toEqual([path]);
  expect(actFileOf(id)).toBe(canonical);
  expect(actFileOf(alias)).toBeNull();
});

async function setup(miss = "") {
  const w = emptyWorld(config, 16825, "live"), audio = new FakeAudio(), manifest = list();
  const impact = miss === "impact", key = impact ? "F1.42" : id, stem = key + "." + cut;
  if (impact) {
    manifest.items[key] = manifest.items[id]!;
    delete manifest.items[id];
    manifest.items[key].pieces[0]!.file = "voice/" + stem;
  }
  w.tick = first - 1;
  w.ui.screen = "seated";
  w.game.started = true;
  const point: [number, number, number] = [.2, 1.01, -.4];
  w.men.Donnie.headDrawn = { p: point, q: [0, 0, 0, 1], halfM: [.1, .1, .1], radiusM: .1, mouth: point };
  const canonical = readPerformance({ ...silent, id: key })!;
  giveActFile(canonical);
  const file = readPerformance({ ...raw, id: stem })!;
  file.sound = readLaughSound(sidecar);
  const lines = { get: vi.fn((name: string): Performance | null => name === stem ? file : null) };
  const g = liveGestures(manifest, config, () => miss !== "cold", [{ ...approval, id: key }])!;
  const buffer = { duration: .4, length: 19200, sampleRate: 48000, numberOfChannels: 1,
    getChannelData(): never { throw Error("no samples"); } };
  let focus = true;
  const player = createPlayer({ audio, config, clock, canResumeBed: () => focus, loader: {
    buffer: name => name === key && miss !== "no buffer" ? buffer : undefined,
    pieces: key => miss === "unknown" ? [] : (manifest.items[key]?.pieces ?? []).map(p =>
      miss === "wrong cut" ? { ...p, file: "voice/" + id + "." + "c".repeat(64) } : p),
    fileState: () => "loaded", want: vi.fn(), release: vi.fn(),
  } });
  await player.resume();
  player.sync(w, g);
  if (impact) {
    w.men.Donnie.startledAt = w.tick;
    w.things.happened = [{ what: "hit", id: "die", on: "Donnie", at: point, speed: 2 }];
    g.step(w);
  } else w.men.Donnie.witness = { id, since: first };
  w.tick = first;
  const before = structuredClone(w);
  if (miss === "offer only") g.read(w, true);
  else player.sync(w, g);
  expect(w).toEqual(before);
  function draw() {
    const base = faceAt({ man: "Donnie", world: w, tick: w.tick, config });
    return { base, out: gestureMouth(w, w.tick, base, config, lines) };
  }
  return { w, audio, player, g, draw, lines, point, file, canonical, blur: () => { focus = false; } };
}

it("F1.42 starts the pulse on attachment, one tick after the raw hit without moving that hit", async () => {
  const { w, draw, audio, lines } = await setup("impact");
  expect(audio.starts).toHaveLength(1);
  const { base, out } = draw();
  expect(out).toBe(base);
  expect(lines.get).toHaveBeenCalledWith("F1.42." + cut);
  w.tick += 4;
  expect(draw().out.shapes.jawOpen).toBe(.4);
  expect(w.men.Donnie.startledAt).toBe(first - 1);
});

it("the decoded cut's level30 and mouth curves, not a fixed envelope, determine opening", async () => {
  const { w, draw, file } = await setup();
  w.tick += 4;
  const loud = draw().out.shapes.jawOpen!;
  const level30 = sidecar.level30.slice();
  level30[2] = -30;
  file.sound = readLaughSound({ ...sidecar, level30 });
  const softer = draw().out.shapes.jawOpen!;
  expect(softer).toBeLessThan(loud);
  expect(softer).toBeGreaterThan(0);
  file.curves.jawOpen = 51;
  expect(draw().out.shapes.jawOpen).toBeCloseTo(softer / 2);
});

it("only the attached positional source moves its own Tripo mouth; silent gaps and other layers stay intact", async () => {
  const { w, audio, player, g, draw, lines, point, canonical } = await setup();
  expect(audio.starts).toHaveLength(1);
  const node = audio.starts[0]!;
  expect(node.reaches(audio.destination)).toBe(true);
  expect((audio.made.find(n => n instanceof FakePanner && node.reaches(n)) as FakePanner).at).toEqual(point);
  expect(draw().out.shapes).toEqual(draw().base.shapes);
  for (const ticks of [4, 12, 19]) {
    w.tick = first + ticks;
    const before = structuredClone(w);
    player.sync(w, g);
    const { base, out } = draw();
    if (ticks === 12) expect(out).toBe(base);
    else {
      expect(out).toEqual({ ...base, shapes: { ...base.shapes, jawOpen: .4, mouthPucker: .2 } });
      const mesh = { morphTargetInfluences: [0, 0] };
      applyFace({ skins: [{ mesh, at: { jawOpen: 0, mouthPucker: 1 } }], names: Object.keys(out.shapes),
        missing: [], eyes: {} } as unknown as Head, out);
      expect(mesh.morphTargetInfluences).toEqual([.4, .2]);
      for (const man of ["Sal", "Vince"] as const) {
        const other = { ...base, man };
        expect(gestureMouth(w, w.tick, other, config, lines)).toBe(other);
      }
      const speaking = { ...base, layers: { ...base.layers, mouth: "line" as const } };
      expect(gestureMouth(w, w.tick, speaking, config, lines)).toBe(speaking);
      expect(gestureMouth(before, w.tick, base, config, lines)).toBe(base);
    }
    expect(w).toEqual(before);
    expect(actFileOf(id)).toBe(canonical);
  }
  expect(lines.get.mock.calls.every(([key]) => key === alias)).toBe(true);
  expect(audio.starts).toHaveLength(1);
});

it.each(["offer only", "cold", "unknown", "no buffer", "wrong cut"])("does not pulse on %s", async miss => {
  const { w, audio, draw, lines } = await setup(miss);
  w.tick += 4;
  const { out, base } = draw();
  expect(out).toBe(base);
  expect(audio.starts).toHaveLength(0);
  expect(lines.get).not.toHaveBeenCalled();
});

it.each(["pause", "stop", "blur", "stand", "expiry", "new act", "speech", "capture", "new log", "detach"])(
  "retires the pulse on %s without waiting for the next act", async reason => {
    const { w, audio, player, g, draw, blur } = await setup();
    w.tick += 4;
    expect(draw().out.shapes.jawOpen).toBe(.4);
    if (reason === "pause") g.pause();
    if (reason === "stop") g.stop();
    if (reason === "blur") blur();
    if (reason === "stand") player.standUp();
    if (reason === "expiry") audio.advance(.41);
    if (reason === "new act") w.men.Donnie.witness = { id, since: first + 1 };
    if (reason === "speech") w.men.Donnie.faceLineId = "D2.r04";
    if (reason === "capture") w.mode = "capture";
    if (reason === "new log") w.sound.events = [];
    if (reason === "detach") player.sync(w);
    const { out, base } = draw();
    expect(out).toBe(base);
    player.sync(w, g);
    if (reason === "speech") w.men.Donnie.faceLineId = null;
    if (reason === "new act") w.men.Donnie.witness = { id, since: first };
    expect(draw().out.shapes).toEqual(draw().base.shapes);
    expect(audio.starts).toHaveLength(1);
  });

it("never borrows a missing, silent, wrong-owner or wrong-cut file; no generic jaw on a pucker", async () => {
  const { w, draw, file, lines } = await setup();
  w.tick += 4;
  for (const bad of [null, { ...file, sound: null }, { ...file, silent: true },
    { ...file, man: "Sal" as const }, { ...file, id }]) {
    lines.get.mockReturnValueOnce(bad);
    const { base, out } = draw();
    expect(out).toBe(base);
  }
  file.curves = { mouthPucker: 51 };
  const { base, out } = draw();
  expect(out.shapes).toEqual({ ...base.shapes, mouthPucker: .2 });
});
