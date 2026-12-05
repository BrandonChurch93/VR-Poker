// B690 (2)(b): Help card contrast (>= 4.5:1), clear separation between red action words and dark colons,
// and clean rough-tier cardstock edges without shadow-map acne dots.
import { describe, expect, it } from "vitest";
import { helpCard } from "../src/ui/cards";
import { RoughLitWordsBatch } from "../src/ui/roughbatch";

const relLum = (r: number, g: number, b: number): number => {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

describe("B690 (2)(b): help card contrast, clear colons, and clean rough edges", () => {
  it("renders deep black ink on bright ivory cardstock with contrast well above 4.5:1", () => {
    const card = helpCard({ capPx: 40, hold: null });
    const { data, width, height } = card.pixels;
    let paperR = 0;
    let paperG = 0;
    let paperB = 0;
    let paperCount = 0;
    let darkestL = 1;
    for (let y = Math.floor(height * 0.15); y < Math.floor(height * 0.85); y++) {
      for (let x = Math.floor(width * 0.1); x < Math.floor(width * 0.9); x++) {
        const i = (y * width + x) * 4;
        const r = data[i]!;
        const g = data[i + 1]!;
        const b = data[i + 2]!;
        const l = relLum(r, g, b);
        if (r > 210 && g > 200 && b > 185) {
          paperR += r;
          paperG += g;
          paperB += b;
          paperCount++;
        }
        if (l < darkestL) darkestL = l;
      }
    }
    expect(paperCount).toBeGreaterThan(1000);
    const paperL = relLum(paperR / paperCount, paperG / paperCount, paperB / paperCount);
    const ratio = (paperL + 0.05) / (darkestL + 0.05);
    expect(ratio, `help card ink vs paper contrast ${ratio.toFixed(2)}:1`).toBeGreaterThan(10);
  });

  it("separates red action words from dark colons with clean ivory paper between them", () => {
    const card = helpCard({ capPx: 40, hold: null });
    const { data, width, height } = card.pixels;
    // Scan the moves band (roughly 30%..75% height) for red-dominant columns followed by a clean paper gap
    // before the dark neutral colon pixels.
    let foundSeparatedColon = false;
    for (let y = Math.floor(height * 0.3); y < Math.floor(height * 0.72); y += 8) {
      let lastRedX = -1;
      for (let x = 10; x < Math.floor(width * 0.45); x++) {
        const i = (y * width + x) * 4;
        const r = data[i]!;
        const g = data[i + 1]!;
        const b = data[i + 2]!;
        if (r - g > 45 && r - b > 45) lastRedX = x;
      }
      if (lastRedX < 0) continue;
      // Verify at least 4 px of clean paper immediately after lastRedX before any dark colon pixel.
      let gap = 0;
      let hitDarkNeutral = false;
      for (let x = lastRedX + 1; x < Math.min(width - 1, lastRedX + 32); x++) {
        let colDark = false;
        let colRed = false;
        for (let dy = -12; dy <= 12; dy++) {
          const yy = Math.max(0, Math.min(height - 1, y + dy));
          const i = (yy * width + x) * 4;
          const r = data[i]!;
          const g = data[i + 1]!;
          const b = data[i + 2]!;
          if (r - g > 45) colRed = true;
          else if (r < 90 && g < 90 && b < 90) colDark = true;
        }
        if (colRed) continue;
        if (colDark) {
          hitDarkNeutral = true;
          break;
        }
        gap++;
      }
      if (hitDarkNeutral && gap >= 4) {
        foundSeparatedColon = true;
        break;
      }
    }
    expect(foundSeparatedColon, "red action word separated from dark colon by clean paper gap").toBe(true);
  });

  it("disables shadow-map acne on rough lit cardstock batch", () => {
    const batch = new RoughLitWordsBatch();
    expect(batch.mesh.receiveShadow).toBe(false);
    batch.dispose();
  });
});
