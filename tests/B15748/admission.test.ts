// Offline contract: only authentic shipped metadata can yield a record.
// Negative probes remove or contradict evidence; they create no takes or durations.
import { readFileSync } from "node:fs";
import { afterEach, expect, it } from "vitest";
import { inspectWordless } from "../../pipeline/faces/wordless-admission";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld } from "../../src/core/world";
import { createNight } from "../../src/game/night";
import type { MoveMade } from "../../src/game/events";
import { lineSecondsFrom, readManifest } from "../../src/sound/manifest";
import { talkJoin } from "../../src/talk/system";
import { actFileOf, forgetActFiles, giveActFile, ACT_SECONDS } from "../../src/faces/acts";
import { readPerformance } from "../../src/faces/performance";
import { stepWitness, witnessAt } from "../../src/faces/witness";
import { hisRow, wordlessOf, wordlessWanted } from "../../src/faces/wordless";

const read = (file: string) => readFileSync(file, "utf8");
const manifest = "public/audio/manifest.json", index = "public/faces/index.json";
const audio = JSON.parse(read(manifest)), faces = JSON.parse(read(index));
const seconds = lineSecondsFrom(readManifest(audio).manifest);
const kept = "F1.45", absent = "F1.43";
const face = (id: string) => readPerformance(JSON.parse(read("public/faces/" + id + ".json")))!;

it("admits the shipped F1.45 under its own identity, with a frozen scalar result", () => {
  const result = inspectWordless(kept);
  const f = JSON.parse(read("public/faces/F1.45.json"));
  expect(result).toEqual({ reason: null, row: {
    id: kept, man: "Donnie", seconds: seconds(kept), cut: f.made.sound, timingSha: f.timing.sha,
  } });
  expect(Object.isFrozen(result.row)).toBe(true);
  expect(result.row!.seconds).toBe(faces.rows[kept].seconds);
  expect(faces.rows[kept].checked).toBe(false); // Pulse timing, not word alignment.
});

it("does not infer a voice from a silent face, a removed row or a story cue", () => {
  expect(faces.rows[absent].silent).toBe(true);
  expect(seconds(absent)).toBeUndefined();
  expect(inspectWordless(absent)).toEqual({ row: null, reason: "missing or ambiguous shipped voice" });
  expect(inspectWordless("F1.17")).toEqual({ row: null, reason: "excluded or incomplete manifest" });
  expect(inspectWordless("D2.r04").row).toBeNull();
  expect(inspectWordless("../F1.45").row).toBeNull();
});

it("refuses mismatches, duplicate evidence and failed timing or codec checks", () => {
  function reject(file: string, change: (doc: any) => void, reason: string) {
    const doc = JSON.parse(read(file));
    change(doc);
    const result = inspectWordless(kept, path => path === file ? JSON.stringify(doc) : read(path));
    expect(result).toEqual({ row: null, reason });
  }
  const voice = (doc: any) => doc.record.voice.find((r: { id: string }) => r.id === kept);
  reject(manifest, m => m.record.voice.push(voice(m)), "missing or ambiguous shipped voice");
  reject(manifest, m => { voice(m).speaker = faces.rows["F1.23"].man; }, "voice identity or duration");
  reject(manifest, m => { delete m.items[kept].pieces[0].source; }, "voice identity or duration");
  reject(manifest, m => { m.items[kept].timing.passed = false; }, "unverified wordless timing");
  reject(manifest, m => { voice(m).files.mp3.readBack.pass = false; }, "missing or failed mp3 readback");
  reject(manifest, m => { delete voice(m).files.opus; }, "missing or failed opus readback");
  reject(index, idx => { idx.rows[kept].silent = true; }, "unmatched or silent face");
  reject(index, idx => { idx.rows[kept].seconds = idx.rows[absent].seconds; }, "unmatched or silent face");
  const timing = "public/audio/opus/voice/F1.45.json";
  reject(timing, t => { delete t.noWord.bursts.stopStart; }, "wordless sidecar or stop-start check");
  // Even unaltered fields no longer match the bake if the sidecar bytes have changed.
  const changed = inspectWordless(kept, path => path === timing ? read(path) + "\n" : read(path));
  expect(changed).toEqual({ row: null, reason: "unmatched or silent face" });
});

afterEach(forgetActFiles);
function edge(change: Partial<MoveMade>) {
  const w = emptyWorld(config, 2);
  const ctx = { config, clock: clockNumbers(), random: createRandom(w.seed) };
  talkJoin({ lineSeconds: seconds }).hook(w, ctx);
  w.game.view = { ...createNight({ seed: w.seed, player: null }).game.view(),
    stage: "before_draw", handNumber: 1, phase: "early", round: "before_draw" };
  w.men.Donnie.nextBusinessAt = Number.MAX_SAFE_INTEGER;
  const move: MoveMade = { kind: "move", tick: 199, hand: 1, seat: "You", move: "raise",
    round: "before_draw", raisedWhose: "Donnie", stacks: 2, dollars: 2 * config.game.stackValue,
    lastRaiseAllowed: false, allIn: false, foldedWhenCheckWasFree: false, stacksSlidBack: 0, why: null, ...change };
  w.game.happenings = [move];
  w.tick = 199;
  stepWitness(w, "Donnie", 200, config);
  return { w, ctx };
}

for (const move of ["raise", "fold"] as const) {
  it("keeps the file-backed F1.43 " + move + " witness with no voice request or start", () => {
    const { w, ctx } = edge(move === "raise" ? {} :
      { move, raisedWhose: null, foldedWhenCheckWasFree: true, stacks: 0, dollars: 0 });
    expect(w.men.Donnie.witness).toEqual({ id: absent, since: 200 });
    const original = face(absent);
    expect(original.silent).toBe(true);
    expect(witnessAt(w, "Donnie", 213, config)).toBeNull();
    giveActFile(original);
    expect(inspectWordless(absent).row).toBeNull();
    expect(actFileOf(absent)).toBe(original);
    w.game.happenings = [];
    const end = 200 + Math.round(ACT_SECONDS * ctx.clock.tickHz);
    for (let t = 201; t <= end; ++t) {
      w.tick = t - 1;
      expect(hisRow(w, "Donnie", t, ctx, undefined)).toBeUndefined();
      expect(wordlessWanted(w)).toEqual([]);
      stepWitness(w, "Donnie", t, config);
      if (t === 213) expect(witnessAt(w, "Donnie", t, config)?.values.eyeSquintLeft).toBeGreaterThan(0);
    }
    expect(w.men.Donnie.witness).toBeUndefined();
    expect(wordlessOf(w)).toEqual([]);
    expect(w.sound.events).toEqual([]);
    expect(w.talk.started).toEqual([]);
  });
}

it("neither a stale raise, another seat's bet nor a paid fold supplies that edge", () => {
  expect(edge({ tick: 198 }).w.men.Donnie.witness).toBeUndefined();
  expect(edge({ raisedWhose: "Sal" }).w.men.Donnie.witness).toBeUndefined();
  expect(edge({ move: "fold", raisedWhose: null, stacks: 0, dollars: 0 }).w.men.Donnie.witness).toBeUndefined();
});
