// "DEAL THE DRAW" AS A CHAIN (M83): played.ts (chainFor, chainAt, performanceAt) and played.tool.ts (drawnByPlaceOf).
// Synthetic rows only (no body file needed): today's body holds no `chain` key, so its tables and seconds.json move nothing.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { chainAt, chainFor, chainMetrics, HOME_PERFORMANCE, performanceAt, type ChainRow } from "../src/scenes/sal/built/played";
import { drawnByPlaceOf } from "../src/scenes/sal/built/played.tool";

const K = config.clock.tickHz / config.clock.puppetStepHz;
const STEP_HZ = config.clock.puppetStepHz;

const SYNTHETIC: ChainRow[] = [
  { name: "sal.draw.takeup.1", steps: 10, chain: { piece: "takeUp", startPose: "home", endPose: "deck_ready", leadSteps: 0 } },
  { name: "sal.draw.card.donnie.1", steps: 8, chain: { piece: "card", to: "Donnie", startPose: "deck_ready", endPose: "deck_ready", leadSteps: 1 }, cardLeaves: [{ step: 5, to: "Donnie" }] },
  { name: "sal.draw.card.you.1", steps: 9, chain: { piece: "card", to: "You", startPose: "deck_ready", endPose: "deck_ready", leadSteps: 1 }, cardLeaves: [{ step: 6, to: "You" }] },
  { name: "sal.draw.card.sal.1", steps: 7, chain: { piece: "card", to: "Sal", startPose: "deck_ready", endPose: "deck_ready", leadSteps: 1 }, cardLeaves: [{ step: 4, to: "Sal" }] },
  { name: "sal.draw.putdown.1", steps: 9, chain: { piece: "putDown", startPose: "deck_ready", endPose: "home", leadSteps: 1 } },
];
const NAMES = new Set([...SYNTHETIC.map((r) => r.name), "sal.action.deal-the-draw.1", "sal.action.deal-the-draw.2", "sal.action.deal-the-draw.3"]);

describe("deal the draw as a chain (M83, synthetic rows)", () => {
  it("assembles [takeUp, card (x count), putDown] end-to-start with no home step between, trimming leadSteps on following pieces", () => {
    const seq = chainFor("deal the draw", ["Donnie", 2], NAMES, SYNTHETIC)!;
    expect(seq).not.toBeNull();
    expect(seq.map((p) => [p.name, p.fromStep, p.length])).toEqual([
      ["sal.draw.takeup.1", 0, 10],
      ["sal.draw.card.donnie.1", 1, 7],
      ["sal.draw.card.donnie.1", 1, 7],
      ["sal.draw.putdown.1", 1, 8],
    ]);
    const metrics = chainMetrics(seq);
    expect(metrics.steps).toBe(32);
    // Card leaves: 10 + (5 - 1) = 14; 17 + (5 - 1) = 21
    expect(metrics.cardLeaves).toEqual([14, 21]);

    // Walk every step through performanceAt: no HOME_PERFORMANCE step between pieces, HOLD once past the end
    const world = emptyWorld(config, 1);
    const s = world.men.Sal;
    s.action = "deal the draw";
    s.variant = 0;
    s.args = ["Donnie", 2];
    s.actionSince = 400;
    s.actionUntil = 400 + 40 * K;

    const played = Array.from({ length: 32 }, (_, step) => performanceAt(s, 400 + step * K, K, NAMES, {}, undefined, false, SYNTHETIC));
    expect(played.every((p) => p.as === "PLAYS" && p.name !== HOME_PERFORMANCE)).toBe(true);
    expect(played[0]).toEqual({ name: "sal.draw.takeup.1", step: 0, as: "PLAYS" });
    expect(played[9]).toEqual({ name: "sal.draw.takeup.1", step: 9, as: "PLAYS" });
    expect(played[10]).toEqual({ name: "sal.draw.card.donnie.1", step: 1, as: "PLAYS" });
    expect(played[16]).toEqual({ name: "sal.draw.card.donnie.1", step: 7, as: "PLAYS" });
    expect(played[17]).toEqual({ name: "sal.draw.card.donnie.1", step: 1, as: "PLAYS" });
    expect(played[24]).toEqual({ name: "sal.draw.putdown.1", step: 1, as: "PLAYS" });
    expect(played[31]).toEqual({ name: "sal.draw.putdown.1", step: 8, as: "PLAYS" });
    expect(performanceAt(s, 400 + 32 * K, K, NAMES, {}, undefined, false, SYNTHETIC)).toEqual({ name: HOME_PERFORMANCE, step: 0, as: "HOLD" });
    expect(chainAt(seq, -1)).toBeNull();
  });

  it("handles \"dealer draws\" with no seat name in args (defaults to Sal)", () => {
    const world = emptyWorld(config, 1);
    const s = world.men.Sal;
    s.action = "dealer draws";
    s.variant = 0;
    s.args = [3];
    s.actionSince = 100;
    s.actionUntil = 100 + 50 * K;
    const seq = chainFor("dealer draws", [3], NAMES, SYNTHETIC)!;
    expect(chainMetrics(seq).steps).toBe(10 + 3 * 6 + 8);
    expect(performanceAt(s, 100 + 10 * K, K, NAMES, {}, undefined, false, SYNTHETIC)).toEqual({ name: "sal.draw.card.sal.1", step: 1, as: "PLAYS" });
  });

  it("falls back to playedFor untouched when any piece is missing, poses do not match, or chains is empty", () => {
    const world = emptyWorld(config, 1);
    const s = world.men.Sal;
    s.action = "deal the draw";
    s.variant = 1;
    s.args = ["Vince", 2];
    s.actionSince = 200;
    s.actionUntil = 200 + 40 * K;

    // Vince has no card piece in SYNTHETIC -> falls back to playedFor ("sal.action.deal-the-draw.1", since puppet has 1 variant and file has 3)
    expect(chainFor("deal the draw", ["Vince", 2], NAMES, SYNTHETIC)).toBeNull();
    expect(performanceAt(s, 200, K, NAMES, {}, undefined, false, SYNTHETIC)).toEqual({ name: "sal.action.deal-the-draw.1", step: 0, as: "PLAYS" });

    // Empty chains (today's body) -> falls back to playedFor even for Donnie
    s.args = ["Donnie", 2];
    expect(performanceAt(s, 200, K, NAMES, {}, undefined, false, [])).toEqual({ name: "sal.action.deal-the-draw.1", step: 0, as: "PLAYS" });

    // Broken pose continuity -> rejected
    const badPose: ChainRow[] = SYNTHETIC.map((r) => (r.name === "sal.draw.putdown.1" ? { ...r, chain: { ...r.chain, startPose: "wrong_pose" } } : r));
    expect(chainFor("deal the draw", ["Donnie", 1], NAMES, badPose)).toBeNull();
  });

  it("drawnByPlaceOf returns null with no chain rows (today's seconds.json unchanged) and writes only complete places when present", () => {
    expect(drawnByPlaceOf([{ name: "sal.action.deal-the-draw.1", steps: 50 }], NAMES, STEP_HZ, 3)).toBeNull();

    const byPlace = drawnByPlaceOf(SYNTHETIC, NAMES, STEP_HZ, 3);
    expect(byPlace).toEqual({
      sal: {
        "deal the draw": {
          // Donnie: 10 + 7*n + 8 = 25, 32, 39 steps at 15 Hz
          Donnie: [25, 32, 39].map((st) => Math.round((st / STEP_HZ) * 1e6) / 1e6),
          // You: 10 + 8*n + 8 = 26, 34, 42 steps at 15 Hz
          You: [26, 34, 42].map((st) => Math.round((st / STEP_HZ) * 1e6) / 1e6),
          // Vince omitted (missing card piece)
        },
        "dealer draws": {
          // Sal: 10 + 6*n + 8 = 24, 30, 36 steps at 15 Hz
          Sal: [24, 30, 36].map((st) => Math.round((st / STEP_HZ) * 1e6) / 1e6),
        },
      },
    });
  });
});
