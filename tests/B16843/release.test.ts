import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld } from "../../src/core/world";
import { forgetActFiles, giveActFile } from "../../src/faces/acts";
import { faceAt } from "../../src/faces/face";
import { gestureMouth, gesturePairReady, installGesturePairs } from "../../src/faces/gesture-pulse";
import { readPerformance } from "../../src/faces/performance";
import { stepWitness } from "../../src/faces/witness";
import { createNight } from "../../src/game/night";
import { DONNIE } from "../../src/scenes/donnie/character";
import { makeManSystem } from "../../src/scenes/sal/puppet/system";
import type { Acceptance } from "../../src/sound/gesture-approval";
import type { Manifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, FakeGain } from "../../src/sound/testing/fake-audio";
import { liveGestures } from "../../src/sound/wordless";

const cuts = vi.hoisted(() => ({
  "F1.36": "351596ebc6eda64f077bd13a2e125a6452b6a1a625a1f4323ab9cbdb1a36f46d",
  "F1.43": "a1a72476aacf0821550421b02c8e50790b9b0011847bf09961dbb5f39513cf74",
}));
type Id = keyof typeof cuts;
vi.mock("../../src/sound/gesture-approval", async original => {
  const real = await original<typeof import("../../src/sound/gesture-approval")>();
  return { ...real, gestureAliases: () => real.gestureAliases(Object.entries(cuts).map(([id, cut]) =>
    ({ id, cut, man: "Donnie", role: "wordless" }))) };
});
afterEach(() => { forgetActFiles(); installGesturePairs(); });

const root = process.env.B16843_ROOT;
const json = (file: string) => JSON.parse(readFileSync(file, "utf8"));
function pair(id: Id, codec?: "ogg" | "mp3") {
  const alias = id + "." + cuts[id], seconds = id === "F1.36" ? 1.38 : .63;
  const frames = Math.round(seconds * 60) + 1;
  const raw = { v: 1, id, man: "Donnie", kind: "sound", silent: true, seconds: 1.2, frames: 73,
    hz: 60, timing: { from: "silent", checked: false }, curves: { browDownLeft: 110 } };
  const dir = root + (id === "F1.36" ? "/stage/out/work/long" : "/short");
  const act = readPerformance(codec ? json(root + "/stage/public/faces/" + id + ".json") : raw)!;
  const pulse = readPerformance(codec ? json(dir + "/public/faces/" + alias + ".json") :
    { ...raw, id: alias, seconds, frames, silent: false, curves: { jawOpen: 160 },
      timing: { from: "pulses", checked: false } })!;
  const list: Manifest = codec ? json(dir + "/public/audio/manifest.json") : {
    version: 1, sets: {}, items: { [id]: { kind: "line",
      pieces: [{ file: "voice/" + alias, loop: null, seconds, lufs: -19, peakDb: -5 }],
      timing: { sound: { from: .03, to: seconds - .05 }, words: [], passed: true,
        by: "test", state: "no words", firstWordAfterSound: null } } } };
  const buffer = new FakeBuffer(1, Math.round(seconds * 48000), 48000);
  if (codec) {
    const path = dir + "/public/audio/" + (codec === "ogg" ? "opus" : "mp3") + "/voice/" + alias + "." + codec;
    expect(createHash("sha256").update(readFileSync(dir + "/audio/voice/cuts/" + id + ".wav")).digest("hex")).toBe(cuts[id]);
    const bytes = execFileSync("ffmpeg", ["-v", "error", "-i", path, "-f", "f32le", "-"]);
    expect(bytes.length).toBe(buffer.length * 4);
    buffer.getChannelData(0).set(new Float32Array(bytes.buffer, bytes.byteOffset, buffer.length));
    expect(pulse.frames).toBe(frames);
    expect(pulse.seconds).toBe(seconds);
  }
  return { act, pulse, buffer, list, alias, seconds };
}

type Cut = "Sal" | "Donnie" | "dismiss" | "exit" | "leave";
async function run(id: Id, p: ReturnType<typeof pair>, mode: "live" | "capture" | "missing",
  cut?: Cut, when = 7) {
  const { act, pulse, buffer, list, alias, seconds } = p;
  const accepted: Acceptance = { id, cut: cuts[id], man: "Donnie", role: "wordless" };
  const files = new Map([[id as string, act], [alias, mode === "missing" ? null : pulse]]);
  giveActFile(act);
  installGesturePairs(files);
  const w = emptyWorld(config, 16843, mode === "capture" ? "capture" : "live");
  const first = 400, s = w.men.Donnie;
  w.game.started = true;
  w.ui.screen = "seated";
  s.headDrawn = { p: [0, 1, 0], q: [0, 0, 0, 1], halfM: [.1, .1, .1], radiusM: .1, mouth: [.1, 1, 0] };
  const audio = mode === "capture" ? null : new FakeAudio();
  const g = audio ? liveGestures(list, config, gesturePairReady, [accepted]) : undefined;
  const player = audio && createPlayer({ audio, config, clock: clockNumbers(config), canResumeBed: () => true,
    loader: { pieces: key => list.items[key]?.pieces ?? [], fileState: () => "loaded",
      buffer: key => key === id ? buffer : undefined, want: vi.fn(), release: vi.fn() } });
  await player?.resume();
  const draw = (snapshot: typeof w) => {
    const base = faceAt({ world: snapshot, tick: snapshot.tick, man: "Donnie", config, stepped: false });
    const out = gestureMouth(snapshot, snapshot.tick, base, config, { get: key => files.get(key) ?? null }, false);
    return { out, base };
  };
  let seek: typeof w | undefined;
  const trace = [];
  const initial = structuredClone({ game: w.game, sound: w.sound, seed: w.seed });
  for (let age = -1; age <= 86; age++) {
    w.tick = first + age;
    if (age === 0) s.witness = { id, since: first };
    w.game.happenings = age === when && cut === "leave" ?
      [{ kind: "player_left", tick: w.tick - 1, hand: 1, dollars: 20, midHand: true }] : [];
    if (age === when && cut === "dismiss") s.action = "look away";
    if (age === when && cut === "exit") w.game.over = true;
    if (age === when + 2) { w.game.over = false; w.talk.speaking = []; s.action = "idle"; }
    if (age > 0) stepWitness(w, "Donnie", w.tick, config);
    // Talk steps after the men. Drop even the history after two ticks:
    // a skipped or unlogged reply must not let the old pulse rise again.
    if (age === when && (cut === "Donnie" || cut === "Sal"))
      w.talk.speaking = [{ speaker: cut, lineId: "reply", what: "line", startTick: w.tick - 1,
        endTick: w.tick + 2, cutTick: null, momentId: null }];
    if (!cut || cut === "Sal") expect(!!s.witness).toBe(age >= 0 && age < 72);
    const { out, base } = draw(w);
    const active = mode !== "missing" && age >= 0 && age < seconds * 60 && (!cut || age < when);
    const jaw = pulse.curves.jawOpen!;
    const value = active ? (typeof jaw === "number" ? jaw : jaw[age]!) / 255 : 0;
    if (value > (base.shapes.jawOpen ?? 0)) {
      expect(out.shapes.jawOpen, "jaw at " + age).toBeCloseTo(value);
      expect({ ...out, shapes: base.shapes }).toEqual(base);
    } else expect(out, "no extra motion at " + age).toEqual(base);
    if (age === 76) seek = structuredClone(w);
    trace.push(out);
    player?.sync(w, g);
    if (audio) {
      const fading = age === when && (cut === "Sal" || cut === "Donnie") && age < seconds * 60;
      expect(audio.starts[0]?.reaches(audio.destination) ?? false, "source at " + age).toBe(active || fading);
      if (fading) {
        const node = audio.starts[0]!, end = audio.currentTime + .005;
        expect(player!.sounding()).not.toContain("gesture:Donnie");
        expect(node.stopped).toBe(end);
        expect((node.outputs[0] as FakeGain).gain.calls.at(-1)).toEqual({ kind: "ramp", value: 0, time: end });
      }
    }
    audio?.advance(1 / 60);
  }
  expect(audio?.starts.length ?? 0).toBe(mode === "live" ? 1 : 0);
  expect(draw(seek!).out).toEqual(trace[77]);
  expect({ game: w.game, sound: w.sound, seed: w.seed }).toEqual(initial);
  return trace;
}

it("allows only the measured private tail; no player needed for a seek", async () => {
  const p = pair("F1.36");
  expect(await run("F1.36", p, "live")).toEqual(await run("F1.36", p, "capture"));
  await run("F1.36", p, "missing");
});
for (const cut of ["Sal", "Donnie", "dismiss", "exit", "leave"] as const)
  it.each([7, 75])("no restart after " + cut + " at age %i", async when => {
    const p = pair("F1.36");
    expect(await run("F1.36", p, "live", cut, when)).toEqual(await run("F1.36", p, "capture", cut, when));
  });

if (root) for (const id of ["F1.36", "F1.43"] as const)
  it.each(["ogg", "mp3"] as const)("scratch " + id + " %s", async codec => {
    const p = pair(id, codec);
    expect(await run(id, p, "live")).toEqual(await run(id, p, "capture"));
    await run(id, p, "live", "Sal", id === "F1.43" ? 12 : 32);
  });

it("a public pot push and a reset leave poker, log and every used stream identical", () => {
  const { act, pulse, alias } = pair("F1.36");
  const sample = (installed: boolean) => {
    giveActFile(act);
    installGesturePairs(new Map([[act.id, act], [alias, installed ? pulse : null]]));
    const seed = 16843, w = emptyWorld(config, seed);
    const random = createRandom(seed), streams = new Set<string>();
    const ctx = { config, clock: clockNumbers(config), random: { seed,
      stream(name: string) { streams.add(name); return random.stream(name); } } };
    const puppet = makeManSystem(DONNIE);
    puppet.init(w, ctx);
    const night = createNight({ seed, random: ctx.random });
    w.game.started = true;
    w.game.pending = { what: "end_hand", actor: "Sal" };
    w.game.waitingSince = 399;
    w.game.happenings = [{ kind: "pot_pushed", tick: 399 }] as typeof w.game.happenings;
    w.game.view = { ...night.game.view(), stage: "pot", showdown: {
      endedBy: "showdown", winners: ["You"], potStacks: config.game.smallPotUnder / config.game.stackValue,
      tie: null, shown: [{ seat: "You", handKind: "pair", name: "pair" },
        { seat: "Vince", handKind: "high_card", name: "high card" }] } };
    // A bounded parallel poker trace sharing the puppet's real random
    // streams. The public pot fixture is not a claim about this seed.
    for (let age = 0; age <= 76; ++age) {
      w.tick = 400 + age;
      stepWitness(w, "Donnie", w.tick, config);
      if (age === 0) expect(w.men.Donnie.witness).toEqual({ id: "F1.36", since: 400 });
      w.game.happenings = [];
      night.step();
    }
    expect(w.men.Donnie.witness).toBeUndefined();
    expect(!!w.men.Donnie.witnessRelease).toBe(installed);
    puppet.init(w, ctx);
    expect(w.men.Donnie.witnessRelease).toBeUndefined();
    expect(night.events.length).toBeGreaterThan(0);
    return { events: night.events, view: night.game.view(), sound: w.sound, man: w.men.Donnie,
      states: [...streams].map(name => [name, random.stream(name).save()]) };
  };
  expect(sample(true)).toEqual(sample(false));
});
