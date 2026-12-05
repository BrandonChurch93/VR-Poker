import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { captionCard, captionSize } from "../src/ui/cards.js";

const MEN = ["sal", "vince", "donnie"] as const;
const sha256Of = (file: string): string => createHash("sha256").update(readFileSync(file)).digest("hex");

interface SourceRow {
  file: string;
  sha256: string;
}
interface PortraitRow {
  file: string;
  sha256: string;
  sources?: SourceRow[];
}

describe("face pictures (B555 (2), B560)", () => {
  it("lists every source file drawn from (head and body) with matching sha256 in portraits.json", () => {
    const manifest = JSON.parse(readFileSync("public/assets/ui/portraits.json", "utf8")) as {
      heads: Record<string, PortraitRow>;
    };
    for (const man of MEN) {
      const row = manifest.heads[man];
      expect(row, man).toBeDefined();
      expect(existsSync(`public/assets/ui/${row.file}`), row.file).toBe(true);
      expect(Array.isArray(row.sources), `${man}.sources`).toBe(true);
      const files = (row.sources ?? []).map((s) => s.file);
      expect(files).toContain(`public/assets/men/${man}-head.film.glb`);
      expect(files).toContain(`public/assets/men/${man}-body.film.glb`);
      for (const s of row.sources ?? []) {
        expect(existsSync(s.file), s.file).toBe(true);
        expect(s.sha256, s.file).toBe(sha256Of(s.file));
      }
    }
  });

  it("draws the portrait ring round within 3% with the plate square to the eye", () => {
    const rows = ["There he is!"];
    const sz = captionSize(rows);
    const card = captionCard({ rows, face: null, speaker: "Sal", capPx: 48 });
    const texAspect = card.pixels.width / card.pixels.height;
    const sizeAspect = sz.widthCaps / sz.heightCaps;
    expect(Math.abs(texAspect / sizeAspect - 1)).toBeLessThanOrEqual(0.03);

    // Measure the brass ring's bounding box directly in the drawn caption texture.
    const { width, height, data } = card.pixels;
    let minX = width;
    let maxX = -1;
    let minY = height;
    let maxY = -1;
    // Left third of card holds the portrait ring; detect warm brass rim pixels (R > 130, R > G > B).
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < Math.floor(width * 0.35); x++) {
        const i = (y * width + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        if (r > 130 && r - b > 45 && g > b + 15) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    const ringW = maxX - minX + 1;
    const ringH = maxY - minY + 1;
    expect(ringW).toBeGreaterThan(40);
    expect(Math.abs(ringH / ringW - 1)).toBeLessThanOrEqual(0.03);
  });
});
