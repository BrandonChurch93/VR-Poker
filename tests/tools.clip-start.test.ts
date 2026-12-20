import { describe, expect, it } from "vitest";
// @ts-expect-error The recorder is plain ESM.
import { clipStartOf } from "../tools/clip.mjs";

const defaults = { preset: "phase0.throw", seed: 2 };
const night = { format: "vr-poker-world-take", version: 1, preset: "night.later", seed: 1987 };

describe("clip scene before loadTake", () => {
  it("opens the saved game, not the default test head", () => {
    const kept = JSON.stringify(night) + "\n";
    expect(clipStartOf({ ...defaults, kept })).toEqual({
      scene: { query: { preset: "night.later" }, seed: 1987 }, take: night,
    });
  });

  it("resumes the scene and seed in the kept file even when the generator defaults differ", () => {
    const saved = { ...night, preset: "review.hand", seed: 0 };
    const { scene, take } = clipStartOf({ preset: "night.first", seed: 42, kept: JSON.stringify(saved) });
    expect(scene).toEqual({ query: { preset: "review.hand" }, seed: 0 });
    expect(take).toEqual(saved);
  });

  it("reuses the chunk planner's take without parsing the text again", () => {
    const { scene, take } = clipStartOf({ ...defaults, kept: "already parsed", sharedTake: night });
    expect(take).toBe(night);
    expect(scene).toEqual({ query: { preset: night.preset }, seed: night.seed });
  });

  it("continues to open a saved Phase 0 scene when that is what the take contains", () => {
    const kept = JSON.stringify({ format: "vr-poker-take", version: 1, preset: "phase0.still", seed: 7 });
    expect(clipStartOf({ ...defaults, kept }).scene).toEqual({ query: { preset: "phase0.still" }, seed: 7 });
  });

  it.each(["night.first", "phase0.throw"])("uses the requested %s for a fresh take", preset => {
    expect(clipStartOf({ preset, seed: 9, kept: null })).toEqual({ scene: { query: { preset }, seed: 9 }, take: null });
  });
});
