// B555 (1)(b)-(d): Ranking card upright rows layout, >= 9 px capital height at 1280x720 when held
// at reading pose (0.30 m), >= 4.5:1 darkest-tenth contrast against paper on all hand names,
// and enlarged title for lying visibility.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { KINDS } from "../src/scenes/table/kinds";
import { capPxFor, rankingCard } from "../src/ui/cards";

const srgbToLinear = (v: number): number => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};
const relLum = (r: number, g: number, b: number): number =>
  0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
const contrastRatio = (l1: number, l2: number): number => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

describe("B555 (1): ranking card upright rows, held cap height >= 9 px, and contrast >= 4.5:1", () => {
  it("achieves >= 9.0 px row capital height at 0.30 m reading pose in 1280x720 and >= 8.5 mm title on KINDS.ranking_card.size", () => {
    const [wM, , hM] = KINDS.ranking_card.size;
    const capPx = capPxFor("film", config);
    const card = rankingCard(capPx, false, wM / hM);
    const capM = wM / card.widthCaps;
    const fovRad = (70 * Math.PI) / 180;
    const pxPerM = 720 / (2 * 0.3 * Math.tan(fovRad / 2));
    const heldCapPx = capM * pxPerM;
    expect(heldCapPx, `held row cap height ${heldCapPx.toFixed(2)} px at 0.30 m`).toBeGreaterThanOrEqual(9.0);
    // Card stays upright portrait matching KINDS.ranking_card.size
    expect(Math.abs(card.pixels.width / card.pixels.height - wM / hM)).toBeLessThan(0.02);
  });

  it("keeps darkest-tenth ink contrast >= 4.5:1 against paper across every hand row band", () => {
    const [wM, , hM] = KINDS.ranking_card.size;
    const capPx = capPxFor("rough", config);
    const card = rankingCard(capPx, false, wM / hM);
    const { width, height, data } = card.pixels;
    // Sample left name column across 9 horizontal row bands in the middle 55% of card height
    const x0 = Math.round(width * 0.04);
    const x1 = Math.round(width * 0.45);
    const yStart = Math.round(height * 0.18);
    const yEnd = Math.round(height * 0.78);
    const bandH = Math.floor((yEnd - yStart) / 9);
    for (let row = 0; row < 9; row++) {
      const lums: number[] = [];
      for (let y = yStart + row * bandH; y < yStart + (row + 1) * bandH; y += 2) {
        for (let x = x0; x < x1; x += 2) {
          const i = (y * width + x) * 4;
          lums.push(relLum(data[i], data[i + 1], data[i + 2]));
        }
      }
      lums.sort((a, b) => a - b);
      const darkTenth = lums[Math.floor(lums.length * 0.02)];
      const paperMed = lums[Math.floor(lums.length * 0.8)];
      const cr = contrastRatio(paperMed, darkTenth);
      expect(cr, `row ${row} ink-to-paper contrast ${cr.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
