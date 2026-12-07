import { describe, expect, it } from "vitest";
import * as lights from "../src/world/lights";

describe("B1724 / B2765 / B2802 Vince brow-to-lid socket & fold fill (both tiers)", () => {
  it("exports VINCE_BROW_BAND_STRENGTH = 0.105 (0.42x) and a non-red tint (G > R) for both tiers", () => {
    const strength = (lights as Record<string, unknown>).VINCE_BROW_BAND_STRENGTH;
    const tint = (lights as Record<string, unknown>).VINCE_BROW_BAND_TINT as readonly [number, number, number] | undefined;
    expect(strength).toBe(0.105);
    expect(tint).toBeDefined();
    expect(tint![1]).toBeGreaterThan(tint![0]);
  });

  it("sets Vince rough feltStrength = 0.161 (0.52x) and film feltStrengthFilm = 0.205 (0.66x) to clear all B2765 (2) floors", () => {
    const vince = lights.MEN_SKIN_GRADE.vince;
    expect(vince.feltStrength).toBe(0.161);
    expect(vince.feltStrengthFilm).toBe(0.205);
  });

  it("exports B2765 (2) / B2802 lid-fold floors and rejects failing fold, brow-step, and over-disc readings on both tiers", () => {
    const floors = (lights as Record<string, unknown>).VINCE_LID_FOLD_FLOORS as
      | { maxPctSkinUnderLum15: number; minBrowLowerOutlineStep: number; minLumOverDisc: number }
      | undefined;
    const check = (lights as Record<string, unknown>).checkVinceLidFoldFloors as
      | ((m: { pctSkinUnderLum15: number; browLowerOutlineStep?: number; minLumOverDisc: number }) => string[])
      | undefined;
    expect(floors).toEqual({
      maxPctSkinUnderLum15: 2.0,
      minBrowLowerOutlineStep: 50,
      minLumOverDisc: 12,
    });
    expect(check).toBeTypeOf("function");
    // Trial 1 rough/cards fails all three floors
    expect(check!({ pctSkinUnderLum15: 25.88, browLowerOutlineStep: 27.0, minLumOverDisc: -1.8 })).toEqual([
      "fold_lt15",
      "brow_step",
      "over_disc",
    ]);
    // Trial 2 film/cards at 0.52x fails +12 over-disc floor (+8.4)
    expect(check!({ pctSkinUnderLum15: 0.21, browLowerOutlineStep: 53.0, minLumOverDisc: 8.4 })).toEqual(["over_disc"]);
    // Carried rough (0.52x) and film (0.66x) clear all floors on both tiers
    expect(check!({ pctSkinUnderLum15: 0.40, browLowerOutlineStep: 51.6, minLumOverDisc: 16.0 })).toEqual([]);
    expect(check!({ pctSkinUnderLum15: 0.10, browLowerOutlineStep: 57.1, minLumOverDisc: 12.5 })).toEqual([]);
  });
});
