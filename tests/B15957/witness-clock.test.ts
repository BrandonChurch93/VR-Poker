// Two public event fixtures. No night, drawer, surrogate voice or admission shortcut.
// The candidate window is B15727's proposal, NOT a running audio rule.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld } from "../../src/core/world";
import { ACT_SECONDS, forgetActFiles, giveActFile } from "../../src/faces/acts";
import { faceAt } from "../../src/faces/face";
import { readPerformance } from "../../src/faces/performance";
import { stepWitness, witnessAt } from "../../src/faces/witness";
import { hisRow, SETTLE_SECONDS, wordlessOf, wordlessWanted } from "../../src/faces/wordless";
import type { MoveMade, TableView } from "../../src/game/events";
import { lineSecondsFrom, readManifest } from "../../src/sound/manifest";
import { hasCaption } from "../../src/talk/captions";
import { hasLineFile, talkJoin } from "../../src/talk/system";

const man = "Donnie", id = "F1.43";
const clock = clockNumbers(), per = clock.tickHz / clock.faceStepHz;
const span = Math.round(ACT_SECONDS * clock.tickHz);
const first = 1 + Math.round(SETTLE_SECONDS * clock.tickHz);
const json = (path: string) => JSON.parse(readFileSync("public/" + path + ".json", "utf8"));
const file = readPerformance(json("faces/" + id))!;
const index = json("faces/index").rows[id];
const seconds = lineSecondsFrom(readManifest(json("audio/manifest")).manifest);

function fixture(move: "raise" | "fold", phase = 0) {
  const w = emptyWorld(config, 2, "live");
  const ctx = { config, clock, random: createRandom(w.seed) };
  // Bind the list lookup only. Do not make a night, start the talk or deal cards.
  talkJoin({ lineSeconds: seconds }).system.init(w, ctx);
  expect(hasLineFile(w, "F1.45")).toBe(true);
  expect(hasLineFile(w, id)).toBe(false);
  const since = 200 + phase;
  const s = w.men.Donnie;
  s.cards = "held";
  s.nextBusinessAt = Number.MAX_SAFE_INTEGER;
  // Deliberately only the public fields read by the witness. No private hand.
  w.game.view = { handNumber: 1, stage: "before_draw", round: "before_draw",
    nightOver: false, seats: { Donnie: { tellsShowing: [] } } } as TableView;
  const stacks = move === "raise" ? 2 : 0;
  const event: MoveMade = { kind: "move", tick: since - 1, hand: 1, seat: "You", move,
    round: "before_draw", raisedWhose: stacks ? man : null, stacks, dollars: stacks * config.game.stackValue,
    foldedWhenCheckWasFree: !stacks, stacksSlidBack: 0, lastRaiseAllowed: false, allIn: false, why: null };
  function step(age: number) {
    const t = since + age;
    w.tick = t - 1;
    w.game.happenings = age === 0 ? [event] : [];
    // Match puppet/system.ts: the mouth reads the prior marker before stepWitness.
    const prior = s.witness && { ...s.witness };
    expect(hisRow(w, man, t, ctx, undefined)).toBeUndefined();
    expect(wordlessWanted(w)).not.toContain(id);
    stepWitness(w, man, t, config);
    w.tick = t;
    return prior;
  }
  return { w, s, since, step };
}

function extent(series: number[]) {
  const active = series.flatMap((value, t) => value > 0 ? [t] : []);
  const peak = Math.max(...series);
  return { first: active[0], last: active.at(-1), count: active.length,
    peak, peakAt: series.indexOf(peak), peakThrough: series.lastIndexOf(peak) };
}

it.each(["raise", "fold"] as const)("%s: the proposed onset window misses the actual expression", move => {
  expect(index).toMatchObject({ man, silent: true, seconds: ACT_SECONDS });
  expect(file).toMatchObject({ id, man, silent: true, kind: "sound", seconds: ACT_SECONDS });
  expect(hasCaption(id)).toBe(false);
  expect([span, first, span - first, per]).toEqual([72, 52, 20, 4]);
  giveActFile(file);
  try {
    // Check every alignment with the 15 Hz face grid, not just the file's 60 Hz curve.
    for (let phase = 0; phase < per; phase++) {
      const { w, s, since, step } = fixture(move, phase);
      const raw: number[] = [], squint: number[] = [], stepped: number[] = [], changed: number[] = [];
      for (let age = 0; age <= span; age++) {
        const prior = step(age);
        if (age === 0) expect(prior).toBeUndefined();
        else expect(prior).toEqual({ id, since });
        if (age < span) expect(s.witness).toEqual({ id, since });
        else expect(s.witness).toBeUndefined();
        const sample = witnessAt(w, man, w.tick, config);
        if (sample) expect(sample.frame).toBe(age);
        raw.push(sample ? 1 : 0);
        squint.push(sample?.values.eyeSquintLeft ?? 0);
        const bare = { ...w, men: { ...w.men, Donnie: { ...s, witness: undefined } } };
        const read = (world: typeof w) => faceAt({ world, man, tick: w.tick, config, stepped: true }).shapes;
        const on = read(w), off = read(bare);
        stepped.push((on.eyeSquintLeft ?? 0) - (off.eyeSquintLeft ?? 0));
        changed.push(Object.keys(on).some(k => on[k] !== off[k]) ? 1 : 0);
        expect(on.jawOpen).toBe(off.jawOpen);
      }
      console.log({ move, phase, raw: extent(raw), squint: extent(squint), stepped: extent(stepped),
        changed: extent(changed), candidateOverlap: changed.slice(first, span).reduce((a, b) => a + b, 0) });
      expect(extent(squint).peak).toBeGreaterThan(.2);
      expect(extent(stepped).peak).toBeGreaterThan(.2);
      expect(raw.slice(first).some(Boolean)).toBe(false);
      expect(changed.slice(first).some(Boolean)).toBe(false);
      expect(wordlessOf(w)).toHaveLength(0);
      expect(w.sound.events).toHaveLength(0);
      expect(w.ui.captions).toHaveLength(0);
      expect(w.talk.started).toHaveLength(0);
    }
  } finally {
    forgetActFiles();
  }
});

it.each(["hit", "busy", "tell"] as const)("%s: prior uncut marker is insufficient on the proposed first tick", cause => {
  const { s, since, step } = fixture("raise");
  for (let t = 0; t < first; ++t) step(t);
  if (cause === "hit") s.startledAt = since + first - 1;
  if (cause === "busy") s.busyUntil = since + first + 1;
  if (cause === "tell") s.tells = ["donnie_goes_quiet"];
  expect(step(first)).toEqual({ id, since });
  expect(s.witness).toEqual({ id, since, cut: since + first });
  // Easing keeps a cut marker in the world, not a second admission.
  expect(step(first + 1)).toEqual({ id, since, cut: since + first });
  for (let t = first + 2; t <= span; ++t) step(t);
  expect(s.witness).toBeUndefined();
});
