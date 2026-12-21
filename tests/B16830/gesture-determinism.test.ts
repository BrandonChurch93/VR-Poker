// No recordings, sound browser, assets or renderer. Build a disposable pair
// of face rows, use the real packer and loaders, compare the whole Face.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { resetPackCaches } from "../../src/core/packs";
import { emptyWorld } from "../../src/core/world";
import { actFileOf, forgetActFiles, giveActFile } from "../../src/faces/acts";
import { faceAt } from "../../src/faces/face";
import { gestureMouth, gesturePairReady } from "../../src/faces/gesture-pulse";
import { readPerformance } from "../../src/faces/performance";
import { beginDeferredFaces, deferFaces, facesButtonReady, loadFaceIndex, loadPerformances,
  type Performances } from "../../src/faces/store";
import type { Face, Performance } from "../../src/faces/types";
import { gestureAliases, type Acceptance } from "../../src/sound/gesture-approval";
import type { Manifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer } from "../../src/sound/testing/fake-audio";
import { liveGestures } from "../../src/sound/wordless";
// @ts-expect-error The build's JS packer has no declaration file.
import { packDistAssets } from "../../tools/pack-assets.mjs";

vi.mock("../../src/sound/gesture-approval", async importOriginal => {
  const real = await importOriginal<typeof import("../../src/sound/gesture-approval")>();
  return { ...real, gestureAliases: (rows?: Acceptance[]) => real.gestureAliases(rows ?? [
    { id: "F1.43", man: "Donnie", role: "wordless", cut: "a".repeat(64) },
    { id: "F1.07", man: "Sal", role: "wordless", cut: "b".repeat(64) },
    { id: "F1.28", man: "Vince", role: "toothpick", cut: "c".repeat(64) },
  ]) };
});
const first = 400, id = "F1.43", cut = "a".repeat(64), alias = id + "." + cut;
const accepted: Acceptance = { id, man: "Donnie", role: "wordless", cut };
const silent = { v: 1, id, man: "Donnie", kind: "sound", silent: true, seconds: 1.2, frames: 73,
  hz: 60, timing: { from: "silent", checked: false }, curves: { browDownLeft: 113, jawOpen: 204 } };
const curve = Buffer.from(Array.from({ length: 25 }, (_, i) => i === 6 ? 102 : i === 18 ? 51 : 0)).toString("base64");
const pulse = { ...silent, id: alias, silent: false, seconds: .4, frames: 25,
  timing: { from: "pulses", checked: false, file: "public/audio/opus/voice/" + alias + ".json" },
  made: { route: "pulses", sound: cut.slice(0, 16) }, steps: { hz: 15, per: 4, picks: ["2222220"] },
  curves: { jawOpen: curve, browDownLeft: 255, eyeBlinkRight: 255 } };
const manifest: Manifest = { version: 1, sets: {}, items: { [id]: {
  kind: "line", pieces: [{ file: "voice/" + alias, seconds: .4, loop: null, lufs: -19, peakDb: -4 }],
  timing: { passed: true, firstWordAfterSound: null, state: "no words", by: "test",
    sound: { from: .01, to: .38 }, words: [] },
} } };

let dir: string | undefined;
afterEach(() => {
  deferFaces(false);
  resetPackCaches();
  forgetActFiles();
  vi.unstubAllGlobals();
  if (dir) rmSync(dir, { recursive: true, force: true });
  dir = undefined;
});

function pack(compact: boolean, missing = false) {
  dir = mkdtempSync(join(tmpdir(), "gesture-b16830-"));
  mkdirSync(join(dir, "faces"));
  const save = (name: string, row: unknown) => writeFileSync(join(dir!, "faces", name + ".json"), JSON.stringify(row));
  save("index", { v: 1, hz: 60, stepHz: 15, rows: { [id]: { man: "Donnie", silent: true },
    [alias]: { man: "Donnie", silent: false } } });
  save(id, silent);
  if (!missing) save(alias, pulse);
  const built = packDistAssets({ distDir: dir, compact, commitSha: "fixture" });
  const read = (name: string) => JSON.parse(readFileSync(join(dir!, name), "utf8"));
  const names = read("packs/manifest.json");
  expect(read(names.faces).rows[alias]).toEqual(missing ? undefined : pulse);
  expect(read(names.facesLater).rows).toEqual({});
  expect(built.packedFaceCount).toBe(missing ? 1 : 2);
  expect(built.audioPackCount).toBe(0);
  const asks: string[] = [];
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("fetch", async (url: string) => {
    asks.push(url);
    const key = url.replace(/^\//, "");
    return Response.json(read(key));
  });
  return asks;
}

async function preload(deferred: boolean) {
  deferFaces(deferred);
  const index = await loadFaceIndex("/faces");
  const lines = await loadPerformances({ url: "/faces", ids: Object.keys(index!.rows) });
  if (deferred) {
    const run = beginDeferredFaces();
    await facesButtonReady();
    expect(lines.get(id)?.silent).toBe(true);
    await run;
  }
  return lines;
}

type Mode = "immediate" | "delayed" | "none" | "capture";
async function trace(mode: Mode, lines: Performances, stepped: boolean) {
  const w = emptyWorld(config, 16830, mode === "capture" ? "capture" : "live");
  w.tick = first - 1;
  w.ui.screen = "seated";
  w.game.started = true;
  const point: [number, number, number] = [.12, 1.04, -.5];
  w.men.Donnie.headDrawn = { p: point, q: [0, 0, 0, 1], halfM: [.1, .1, .1], radiusM: .1, mouth: point };
  const audio = mode === "immediate" || mode === "delayed" ? new FakeAudio() : null;
  const ready = () => mode === "immediate" || w.tick >= first + 2;
  const g = audio ? liveGestures(manifest, config, key => gesturePairReady(key) && ready(), [accepted]) : undefined;
  const player = audio && createPlayer({ audio, config, clock: clockNumbers(config), canResumeBed: () => true,
    loader: { pieces: key => manifest.items[key]?.pieces ?? [], fileState: () => "loaded",
      buffer: key => key === id && ready() ? new FakeBuffer(1, 19200, 48000) : undefined,
      want: vi.fn(), release: vi.fn() } });
  await player?.resume();
  const faces: Face[] = [];
  for (let age = -1; age <= 73; age++) {
    w.tick = first + age;
    if (age === 0) w.men.Donnie.witness = { id, since: first };
    const before = structuredClone(w);
    // The actual desktop draws the man before syncing its positional audio.
    const base = faceAt({ man: "Donnie", world: w, tick: w.tick, config, stepped });
    const out = gestureMouth(w, w.tick, base, config, lines, stepped);
    const expected = stepped ? age >= 4 && age < 8 ? .4 : age >= 16 && age < 20 ? .2 : 0 :
      age === 6 ? .4 : age === 18 ? .2 : 0;
    const oracle = expected ? { ...base, shapes: { ...base.shapes, jawOpen: expected } } : base;
    expect(out).toEqual(oracle);
    faces.push(out);
    player?.sync(w, g);
    audio?.advance(1 / config.clock.tickHz);
    expect(w).toEqual(before);
  }
  expect(audio?.starts.length ?? 0).toBe(mode === "immediate" ? 1 : 0);
  // A backwards seek with no reader cannot revive, lose or advance a beat.
  w.tick = first + 6;
  const base = faceAt({ man: "Donnie", world: w, tick: w.tick, config, stepped });
  expect(gestureMouth(w, w.tick, base, config, lines, stepped)).toEqual(faces[7]);
  return faces;
}

it.each([false, true])("same whole faces across capture, immediate/delayed decode and no audio; compact=%s", async compact => {
  const asks = pack(compact);
  const offline = await preload(false);
  expect(offline.get(alias)?.id).toBe(alias);
  expect(gesturePairReady(id)).toBe(true);
  resetPackCaches();
  const desktop = await preload(true);
  expect(desktop.get(alias)?.id).toBe(alias);
  expect(gesturePairReady(id)).toBe(true);
  expect(asks.every(url => url.includes("/packs/") && !url.includes("audio"))).toBe(true);
  const before = asks.slice();
  for (const stepped of [true, false]) {
    const reference = await trace("capture", offline, stepped);
    for (const mode of ["immediate", "delayed", "none"] as const)
      expect(await trace(mode, desktop, stepped)).toEqual(reference);
  }
  expect(asks).toEqual(before);
}, 15000);

it("a missing pulse does not prevent a compact start or replace the canonical silent response", async () => {
  pack(true, true);
  const lines = await preload(true);
  expect(lines.get(alias)).toBeNull();
  expect(gesturePairReady(id)).toBe(false);
  expect(lines.get(id)).toBe(actFileOf(id));
  const w = emptyWorld(config, 16830, "capture");
  w.men.Donnie.witness = { id, since: first };
  for (let age = 0; age <= 72; age++) {
    w.tick = first + age;
    const base = faceAt({ man: "Donnie", world: w, tick: w.tick, config });
    expect(gestureMouth(w, w.tick, base, config, lines)).toBe(base);
  }
});

it("an unavailable pair at onset cannot sound halfway through, or inherit another generation's readiness", async () => {
  pack(false);
  const lines = await preload(true);
  expect(gesturePairReady(id)).toBe(true);
  deferFaces(true);
  expect(gesturePairReady(id)).toBe(false);
  const w = emptyWorld(config, 16830, "live");
  w.ui.screen = "seated";
  w.game.started = true;
  w.men.Donnie.headDrawn = { mouth: [0, 1, 0], p: [0, 1, 0], q: [0, 0, 0, 1], halfM: [.1, .1, .1], radiusM: .1 };
  const loaded = vi.fn(() => true);
  const g = liveGestures(manifest, config, key => gesturePairReady(key) && loaded(), [accepted])!;
  w.tick = first - 1;
  expect(g.read(w, true)).toBeUndefined();
  w.men.Donnie.witness = { id, since: first };
  w.tick++;
  expect(g.read(w, true)).toBeUndefined();
  await preload(true);
  expect(gesturePairReady(id)).toBe(true);
  expect(g.read(w, true)).toBeUndefined();
  w.tick++;
  expect(g.read(w, true)).toBeUndefined();
  expect(loaded).not.toHaveBeenCalled();
  w.tick++;
  w.men.Donnie.witness = { id, since: w.tick };
  expect(g.read(w, true)?.id).toBe(id);
  expect(loaded).toHaveBeenCalledTimes(1);
  giveActFile(lines.get(id));
  expect(gesturePairReady(id)).toBe(false);
});

it("refuses a near digest, duplicate, invalid speaker, stale clock and interrupted gesture", async () => {
  expect(gestureAliases([]).size).toBe(0);
  expect(gestureAliases([accepted, accepted]).size).toBe(0);
  expect(gestureAliases([{ ...accepted, man: "Vince" }]).size).toBe(0);
  expect(gestureAliases([{ ...accepted, cut: cut.toUpperCase() }]).size).toBe(0);
  pack(false);
  const lines = await preload(false);
  const w = emptyWorld(config, 16830, "capture");
  w.tick = first + 4;
  w.men.Donnie.witness = { id, since: first };
  const base = faceAt({ man: "Donnie", world: w, tick: w.tick, config });
  const wrong = { ...lines.get(alias)!, id: alias.slice(0, -1) + "b" };
  const near = { get: (key: string): Performance | null => key === alias ? wrong : lines.get(key) };
  expect(gestureMouth(w, w.tick, base, config, near)).toBe(base);
  w.men.Donnie.witness.since = first + 1;
  expect(gestureMouth(w, w.tick, base, config, lines)).toBe(base);
  w.men.Donnie.witness = { id, since: first, cut: w.tick };
  expect(gestureMouth(w, w.tick, base, config, lines)).toBe(base);
});

it("simultaneous witness and body clocks use only their owner's approved curve", () => {
  const rows = new Map<string, Performance>();
  const w = emptyWorld(config, 16830, "capture");
  w.tick = first + 4;
  w.men.Sal.witness = { id: "F1.07", since: first };
  Object.assign(w.men.Vince, { action: "idle", actionSince: first - 33, actionUntil: first - 25, variant: 0 });
  w.men.Donnie.witness = { id, since: first };
  const before = structuredClone(w);
  const owners = [["Sal", "F1.07", "b", 51], ["Vince", "F1.28", "c", 102], ["Donnie", id, "a", 153]] as const;
  for (const [man, key, hash, amount] of owners) {
    const act = readPerformance({ ...silent, man, id: key })!;
    giveActFile(act);
    rows.set(key, act);
    const name = key + "." + hash.repeat(64);
    rows.set(name, readPerformance({ ...pulse, id: name, man, curves: { mouthPucker: amount } })!);
  }
  const lines = { get: (key: string) => rows.get(key) ?? null };
  for (const [man, , , amount] of owners) {
    const base = faceAt({ man, world: w, tick: w.tick, config });
    const out = gestureMouth(w, w.tick, base, config, lines);
    expect(out).toEqual({ ...base, shapes: { ...base.shapes, mouthPucker: amount / 255 } });
  }
  expect(w).toEqual(before);
});
