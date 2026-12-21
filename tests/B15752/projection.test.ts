import { readFileSync } from "node:fs";
import { afterEach, expect, it } from "vitest";
import { projectWitnessVoices, requireOriginal, requireVoice, witnessPolicy } from "../../pipeline/faces/witness-voices";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld } from "../../src/core/world";
import { createNight } from "../../src/game/night";
import type { MoveMade } from "../../src/game/events";
import { lineSecondsFrom, readManifest } from "../../src/sound/manifest";
import { talkJoin } from "../../src/talk/system";
import { ACT_SECONDS, actFileOf, forgetActFiles, giveActFile } from "../../src/faces/acts";
import { readPerformance } from "../../src/faces/performance";
import { stepWitness, witnessAt } from "../../src/faces/witness";
import { hisRow, wordlessOf, wordlessWanted } from "../../src/faces/wordless";

const read = (file: string) => readFileSync(file, "utf8");
const seconds = lineSecondsFrom(readManifest(JSON.parse(read("public/audio/manifest.json"))).manifest);
const targets = [{ id: "F1.07", man: "Sal" }, { id: "F1.43", man: "Donnie" }] as const;
const missing = { cut: "", timingSha: "", receiptSha256: "" };

it("renders exactly the empty frozen module without a shipped file or CLI", () => {
  const bytes = Buffer.from("export const witnessVoices = Object.freeze({\n});\n");
  expect(Buffer.from(projectWitnessVoices())).toEqual(bytes);
  expect(Buffer.from(projectWitnessVoices([]))).toEqual(bytes);
});

it("limits eligibility to the two owners once each, never by alias or duplicate", () => {
  const eligible = witnessPolicy(targets);
  expect(eligible).toEqual(targets.map(t => ({ ...t, most: 1 })));
  expect(eligible.every(Object.isFrozen)).toBe(true);
  expect(() => witnessPolicy([...targets, targets[0]])).toThrow(/duplicate/);
  expect(() => witnessPolicy([{ ...targets[0], man: targets[1].man }])).toThrow(/owner/);
});

it("verifies a real recording only as itself, not as a witness", () => {
  const face = JSON.parse(read("public/faces/F1.45.json"));
  const actual = { id: face.id, man: face.man, cut: face.made.sound, timingSha: face.timing.sha };
  expect(requireVoice(actual)).toEqual({ ...actual, seconds: seconds("F1.45") });
  expect(() => requireVoice({ ...actual, timingSha: "" })).toThrow(/differs/);
  expect(() => requireVoice({ ...actual, cut: "" })).toThrow(/differs/);
  expect(() => projectWitnessVoices([{ ...actual, receiptSha256: "" }])).toThrow(/not a witness/);
});

afterEach(forgetActFiles);
for (const target of targets) {
  const { id, man } = target;
  const text = read("public/faces/" + id + ".json");
  it(id + " has the original file but neither a separate fallback nor a voice", () => {
    expect(requireOriginal(id, text)).toHaveLength(64);
    expect(() => requireOriginal(id, text + "\n")).toThrow(/changed/);
    expect(() => requireOriginal(id, undefined)).toThrow(/missing/);
    expect(() => projectWitnessVoices([{ ...target, ...missing }])).toThrow(/silent gesture/);
    expect(seconds(id)).toBeUndefined();
    expect(() => requireVoice({ ...target, ...missing })).toThrow(id + ":");
  });

  for (const move of ["raise", "fold"] as const) {
    if (move === "fold" && man === "Sal") continue;
    it(man + " keeps the silent file on a public " + move + " with no request, start or log", () => {
      const w = emptyWorld(config, 2);
      const ctx = { config, clock: clockNumbers(), random: createRandom(w.seed) };
      talkJoin({ lineSeconds: seconds }).hook(w, ctx);
      w.game.view = { ...createNight({ seed: w.seed, player: null }).game.view(),
        stage: "before_draw", handNumber: 1, phase: "early", round: "before_draw" };
      const actor = w.men[man];
      if (man === "Sal") actor.action = "turn to the player";
      actor.nextBusinessAt = Number.MAX_SAFE_INTEGER;
      const stacks = move === "raise" ? 2 : 0;
      const event: MoveMade = { kind: "move", tick: 199, hand: 1, seat: "You", move,
        round: "before_draw", raisedWhose: stacks ? man : null, stacks, dollars: stacks * config.game.stackValue,
        lastRaiseAllowed: false, allIn: false, foldedWhenCheckWasFree: !stacks, stacksSlidBack: 0, why: null };
      w.game.happenings = [event];
      const file = readPerformance(JSON.parse(text))!;
      expect(file.silent).toBe(true);
      giveActFile(file);
      const end = 200 + Math.round(ACT_SECONDS * ctx.clock.tickHz);
      for (let t = 200; t <= end; ++t) {
        w.tick = t - 1;
        expect(hisRow(w, man, t, ctx, undefined)).toBeUndefined();
        stepWitness(w, man, t, config);
        expect(wordlessWanted(w)).toEqual([]);
        if (t === 200) expect(actor.witness).toEqual({ id, since: 200 });
        if (t === 213) {
          const channel = man === "Sal" ? "browDownLeft" : "eyeSquintLeft";
          expect(witnessAt(w, man, t, config)?.values[channel]).toBeGreaterThan(0);
        }
        w.game.happenings = [];
      }
      expect(actFileOf(id)).toBe(file);
      expect(actor.witness).toBeUndefined();
      expect(wordlessOf(w)).toEqual([]);
      expect(w.sound.events).toEqual([]);
      expect(w.talk.started).toEqual([]);
    });
  }
}
