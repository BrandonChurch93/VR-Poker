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
import { FakeAudio, FakeGain, FakePanner } from "../../src/sound/testing/fake-audio";
import { liveGestures, type Acceptance } from "../../src/sound/wordless";

// B16830: only this test module opts into the two synthetic cuts.
vi.mock("../../src/sound/gesture-approval", async importOriginal => {
  const real = await importOriginal<typeof import("../../src/sound/gesture-approval")>();
  return { ...real, gestureAliases: () => real.gestureAliases(["F1.42", "F1.43"].map(id =>
    ({ id, man: "Donnie", role: "wordless", cut: "ab".repeat(32) }))) };
});

const clock = clockNumbers(config), first = 400;
const id = "F1.43", cut = "ab".repeat(32), alias = id + "." + cut;
const approval: Acceptance = { id, cut, man: "Donnie", role: "wordless" };
const list = (): Manifest => ({
  version: 1, sets: { first: { dir: "opus", ext: "opus", mime: "audio/ogg", probe: "test" } },
  items: { [id]: { kind: "line", pieces: [{ file: "voice/" + alias, seconds: .4, loop: null, lufs: -19, peakDb: -4 }],
    timing: { passed: true, state: "no words", by: "test", firstWordAfterSound: null,
      sound: { from: .01, to: .38 }, words: [] } } },
});
const curve = (peak: number) => Buffer.from(Array.from({ length: 25 }, (_, i) =>
  i >= 4 && i < 8 || i >= 16 && i < 20 ? peak : 0)).toString("base64");
const raw = { v: 1, id: alias, man: "Donnie", kind: "sound", silent: false, made: { sound: cut.slice(0, 16) },
  timing: { from: "pulses", file: "public/audio/opus/voice/" + alias + ".json" },
  frames: 25, hz: 60, seconds: .4, steps: { hz: 15, per: 4, picks: ["2222220"] },
  curves: { jawOpen: curve(102), mouthPucker: curve(51), browDownLeft: 255 } };
const silent = { ...raw, id, silent: true, seconds: 1.2, frames: 73, timing: { from: "silent" },
  curves: { browDownLeft: 102 } };
const sidecar = { seconds: .4, bursts: [[.01, .12], [.27, .38]], level30: Array(12).fill(-16) };
afterEach(() => { forgetActFiles(); vi.unstubAllGlobals(); });

it("checks baked cut provenance without asking for a manifest, decoder or sidecar", async () => {
  const asked: string[] = [];
  let candidate: unknown = raw;
  vi.stubGlobal("fetch", async (url: string) => {
    asked.push(url);
    const body = url === "/faces/" + alias + ".json" ? candidate : url === "/faces/" + id + ".json" ? silent : null;
    return body ? Response.json(body) : new Response(null, { status: 404 });
  });
  const canonical = await loadPerformance("/faces", id);
  expect(canonical?.silent).toBe(true);
  expect((await loadPerformance("/faces", alias))?.id).toBe(alias);
  for (candidate of [silent, { ...raw, made: { sound: "ff".repeat(8) } },
    { ...raw, timing: { ...raw.timing, file: "public/audio/opus/voice/" + id + ".json" } }])
    expect(await loadPerformance("/faces", alias)).toBeNull();
  expect(asked.every(x => x.startsWith("/faces/"))).toBe(true);
  expect(actFileOf(id)).toBe(canonical);
  expect(actFileOf(alias)).toBeNull();
});

it("explicit offline inspection still reads each matching codec sidecar from the one canonical item", async () => {
  const manifest = list();
  manifest.sets.second = { dir: "mp3", ext: "mp3", mime: "audio/mpeg", probe: "test" };
  const asks: string[] = [];
  vi.stubGlobal("fetch", async (url: string) => {
    asks.push(url);
    return Response.json(url.startsWith("/faces/") ? raw : sidecar);
  });
  for (const set of ["first", "second"] as const) {
    const file = await loadPerformance("/faces", alias, { manifest, set });
    expect(file?.sound).toEqual(sidecar);
  }
  manifest.items[alias] = structuredClone(manifest.items[id]!);
  manifest.items[id]!.pieces[0]!.file = "voice/" + id + "." + "c".repeat(64);
  expect(await loadPerformance("/faces", alias, { manifest, set: "first" })).toBeNull();
  expect(asks.filter(url => url.startsWith("/audio/"))).toEqual(
    ["opus", "mp3"].map(dir => "/audio/" + dir + "/voice/" + alias + ".json"));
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
  const lines = { get: vi.fn((name: string): Performance | null => name === stem ? file : name === key ? canonical : null) };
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

it("B16830: identical voice-cut assets must produce one mouth across four playback modes", async () => {
  const result: Record<string, number> = {};
  for (const mode of ["immediate", "late", "none", "capture"]) {
    const { w, draw } = await setup(mode === "immediate" ? "" : mode === "late" ? "cold" : "no buffer");
    if (mode === "capture") w.mode = "capture";
    w.tick += 4;
    result[mode] = draw().out.shapes.jawOpen!;
  }
  expect(result).toEqual({ immediate: .4, late: .4, none: .4, capture: .4 });
});

it("F1.42 starts the pulse on the raw hit, not the following draw's audio attachment", async () => {
  const { w, draw, audio, lines } = await setup("impact");
  expect(audio.starts).toHaveLength(1);
  const { base, out } = draw();
  expect(out).toBe(base);
  expect(lines.get).toHaveBeenCalledWith("F1.42." + cut);
  w.tick += 3;
  expect(draw().out.shapes.jawOpen).toBe(.4);
  expect(w.men.Donnie.startledAt).toBe(first - 1);
});

it("only baked curves determine the opening, even with a different codec sidecar", async () => {
  const { w, draw, file } = await setup();
  w.tick += 4;
  const loud = draw().out.shapes.jawOpen!;
  const level30 = sidecar.level30.slice();
  level30[2] = -30;
  file.sound = readLaughSound({ ...sidecar, level30 });
  const softer = draw().out.shapes.jawOpen!;
  expect(softer).toBe(loud);
  expect(softer).toBeGreaterThan(0);
  file.curves.jawOpen = 51;
  expect(draw().out.shapes.jawOpen).toBeCloseTo(softer / 2);
});

it("the positional source and its own Tripo mouth share a cut; gaps and other layers stay intact", async () => {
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
      expect(gestureMouth(before, w.tick, base, config, lines)).toEqual(out);
    }
    expect(w).toEqual(before);
    expect(actFileOf(id)).toBe(canonical);
  }
  expect(lines.get.mock.calls.every(([key]) => key === alias || key === id)).toBe(true);
  expect(audio.starts).toHaveLength(1);
});

it.each(["offer only", "cold", "unknown", "no buffer", "wrong cut"])("stays silent without hiding the approved face on %s", async miss => {
  const { w, audio, draw, lines } = await setup(miss);
  w.tick += 4;
  expect(draw().out.shapes.jawOpen).toBe(.4);
  expect(audio.starts).toHaveLength(0);
  expect(lines.get).toHaveBeenCalledWith(alias);
});

it.each(["pause", "stop", "blur", "stand", "expiry", "new act", "speech", "capture", "new log", "detach"])(
  "only a changed act or speech alters the visual pulse on %s", async reason => {
    const { w, audio, player, g, draw, blur } = await setup();
    w.tick += 4;
    expect(draw().out.shapes.jawOpen).toBe(.4);
    if (reason === "pause") g.pause();
    if (reason === "stop") g.stop();
    if (reason === "blur") blur();
    if (reason === "stand") player.standUp();
    if (reason === "expiry") audio.advance(.41);
    if (reason === "new act") w.men.Donnie.witness = { id, since: first + 1 };
    if (reason === "speech") { audio.advance(.04); w.men.Donnie.faceLineId = "D2.r04"; }
    if (reason === "capture") w.mode = "capture";
    if (reason === "new log") w.sound.events = [];
    if (reason === "detach") player.sync(w);
    const { out, base } = draw();
    if (reason === "speech" || reason === "new act") expect(out).toBe(base);
    else expect(out.shapes.jawOpen).toBe(.4);
    player.sync(w, g);
    expect(draw().out).toEqual(out);
    if (reason === "speech") {
      const node = audio.starts[0]!, end = audio.currentTime + .005;
      expect(player.sounding()).not.toContain("gesture:Donnie");
      expect(node.reaches(audio.destination)).toBe(true);
      expect(node.stopped).toBe(end);
      expect((node.outputs[0] as FakeGain).gain.calls.at(-1)).toEqual({ kind: "ramp", value: 0, time: end });
      audio.advance(.005);
      player.sync(w, g);
    }
    if (reason !== "stand") expect(audio.starts[0]!.reaches(audio.destination)).toBe(false);
    expect(audio.starts).toHaveLength(1);
  });

it.each(["pause", "stand", "leave", "detach", "expired", "ended"])(
  "B16860 retires a between-draw speech cut without retaining audio on %s", async action => {
    const { w, audio, player, g } = await setup();
    const node = audio.starts[0]!;
    audio.advance(.1);
    w.talk.speaking = [{ speaker: "Sal", lineId: "A1.01", what: "line", startTick: w.tick,
      endTick: w.tick + 1, cutTick: null, momentId: null }];
    g.step(w);
    w.talk.speaking = [];
    w.tick++;
    player.sync(w, g);
    expect(player.sounding()).toEqual([]);
    expect(node.stopped).toBe(audio.currentTime + .005);
    expect(node.reaches(audio.destination)).toBe(true);
    audio.advance(.002);
    player.sync(w, g);
    expect(node.reaches(audio.destination)).toBe(true);
    if (action === "pause") g.pause();
    if (action === "stand") player.standUp();
    if (action === "leave") {
      w.game.happenings = [{ kind: "player_left", tick: w.tick, hand: 1, dollars: 20, midHand: true }];
      player.sync(w, g);
    }
    if (action === "detach") player.sync(w);
    if (action === "expired") { audio.advance(.004); player.sync(w, g); }
    if (action === "ended") { audio.advance(.004); node.onended!.call(null as never, null as never); }
    expect(node.reaches(audio.destination)).toBe(false);
    expect(player.stats().playing).toBe(0);
    expect(audio.starts).toHaveLength(1);
  });

it("never borrows a missing, silent, wrong-owner or wrong-cut file; no generic jaw on a pucker", async () => {
  const { w, draw, file, lines, canonical } = await setup();
  w.tick += 4;
  for (const bad of [null, { ...file, kind: "line" }, { ...file, silent: true },
    { ...file, man: "Sal" as const }, { ...file, id }]) {
    lines.get.mockReturnValueOnce(canonical).mockReturnValueOnce(bad);
    const { base, out } = draw();
    expect(out).toBe(base);
  }
  file.curves = { mouthPucker: 51 };
  const { base, out } = draw();
  expect(out.shapes).toEqual({ ...base.shapes, mouthPucker: .2 });
});
