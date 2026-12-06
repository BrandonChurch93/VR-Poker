import { describe, expect, it } from "vitest";
import * as lights from "../src/world/lights";

describe("B1724 Vince brow-to-lid socket fill (both tiers, neutral-tinted)", () => {
  it("exports VINCE_BROW_BAND_STRENGTH = 0.25 and a non-red tint (G > R) for both tiers", () => {
    const strength = (lights as Record<string, unknown>).VINCE_BROW_BAND_STRENGTH;
    const tint = (lights as Record<string, unknown>).VINCE_BROW_BAND_TINT as readonly [number, number, number] | undefined;
    expect(strength).toBe(0.25);
    expect(tint).toBeDefined();
    expect(tint![1]).toBeGreaterThan(tint![0]);
  });
});
