// B8236: Real player-hand routes for the Phase 6 shot list (menu in hand, quarters bought,
// extinguisher blast on Sal, hairspray on Vince, and flare strike), verified without modifying
// existing presets or their event times/guarantees.
import { describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { parseWorldTake, worldAt } from "../src/capture/worldtake";
// @ts-expect-error plain JavaScript helper command
import { PHASE6_SHOTS, buildPhase6Take } from "../tools/phase6takes.mjs";

describe("Phase 6 real player-hand take routes (tools/phase6takes.mjs)", () => {
  it("keeps existing press-driven presets intact", () => {
    expect(gamePresets["shop.quarters"]).toBeDefined();
    expect(gamePresets["gag.use.extinguisher.blast.sal"]).toBeDefined();
    expect(gamePresets["shop.card.in-hand"]).toBeDefined();
    expect(gamePresets["shop.quarters"].seconds).toBeGreaterThan(0);
    expect(gamePresets["gag.use.extinguisher.blast.sal"].seconds).toBeGreaterThan(0);
  });

  for (const shot of Object.keys(PHASE6_SHOTS)) {
    it(`records ${shot} via real player hands with zero faults and shipped audio`, async () => {
      const { take, text, measures } = await buildPhase6Take(shot, { seed: 1987, checkSound: true });
      expect(measures.faults).toEqual([]);
      expect(measures.handSliceChanges).toBeGreaterThanOrEqual(100);
      expect(measures.boughtTick).not.toBeNull();
      expect(measures.servedTick).not.toBeNull();
      expect(measures.soundCheck).not.toBeNull();
      expect(measures.soundCheck.missing).toBe(0);
      expect(measures.soundCheck.used).toBeGreaterThan(0);

      // Standard vr-poker-world-take round-trip (consumable by unmodified tools/clip.mjs --take)
      const parsed = parseWorldTake(text);
      expect(parsed.format).toBe("vr-poker-world-take");
      expect(parsed.version).toBe(1);
      expect(parsed.captions).toBe(true);
      const mid = worldAt(parsed, Math.floor(take.ticks / 2));
      expect(mid.hands.left.wrist.p.length).toBe(3);

      if (shot === "extinguisher-sal") {
        expect(measures.events).toContain("use.extinguisher.blast.sal");
        expect(measures.maxMarkUntil).not.toBeNull();
        expect(measures.heldTicks).toBeGreaterThanOrEqual(30);
      } else if (shot === "hairspray-vince") {
        expect(measures.events).toContain("use.hairspray.spray.vince");
        expect(measures.heldTicks).toBeGreaterThanOrEqual(30);
      } else if (shot === "flare-strike") {
        expect(measures.events).toContain("use.flare.strike");
        expect(measures.heldTicks).toBeGreaterThanOrEqual(30);
      }
    }, 30_000);
  }
});
