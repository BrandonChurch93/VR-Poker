// B1846 (2): Blind-sheet tool guard — row first.
// Two tiers of one sheet must differ in pixels, and every cell's record must carry the sha256
// of the head file it drew (plus read-back tick per B1557 (2)).
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  assertTwoTiersDiffer,
  buildCellRecord,
  countDifferingBytes,
  headFileInfo,
} from "../tools/lib/blind-sheet.mjs";

describe("B1846 (2): blind-sheet tool tier-difference and head-sha256 guards", () => {
  it("records the real sha256 and byte length of Sal's rough and film head files and they differ", () => {
    const rough = headFileInfo("Sal", "rough");
    const film = headFileInfo("Sal", "film");
    expect(rough.headFile).toBe("public/assets/men/sal-head.rough.glb");
    expect(film.headFile).toBe("public/assets/men/sal-head.film.glb");
    expect(rough.headSha256).toMatch(/^[0-9a-f]{64}$/);
    expect(film.headSha256).toMatch(/^[0-9a-f]{64}$/);
    expect(rough.headSha256).not.toBe(film.headSha256);
    expect(rough.headBytes).toBeGreaterThan(1_000_000);
    expect(film.headBytes).toBeGreaterThan(1_000_000);
  });

  it("buildCellRecord carries headFile, headSha256, tier, askedTick, readBackTick, and pngSha256", () => {
    const png = Buffer.from("fake-png-bytes-rough");
    const rec = buildCellRecord({
      cell: "1",
      man: "Sal",
      tier: "rough",
      condition: "zero",
      lensDeg: 26.286,
      askedTick: 245,
      readBackTick: 245,
      png,
    });
    expect(rec.headFile).toBe("public/assets/men/sal-head.rough.glb");
    expect(rec.headSha256).toMatch(/^[0-9a-f]{64}$/);
    expect(rec.pngSha256).toBe(createHash("sha256").update(png).digest("hex"));
    expect(rec.readBackTick).toBe(245);
  });

  it("throws when two tiers of one condition/lens have identical pixels (the Sheet p2 fault)", () => {
    const samePng = Buffer.from([1, 2, 3, 4, 5, 6, 7, 8]);
    const roughRec = buildCellRecord({
      cell: "6",
      man: "Sal",
      tier: "rough",
      condition: "zero",
      lensDeg: 26.286,
      askedTick: 245,
      readBackTick: 245,
      png: samePng,
    });
    const filmRec = buildCellRecord({
      cell: "1",
      man: "Sal",
      tier: "film",
      condition: "zero",
      lensDeg: 26.286,
      askedTick: 245,
      readBackTick: 245,
      png: Buffer.from(samePng),
    });
    expect(countDifferingBytes(samePng, Buffer.from(samePng))).toBe(0);
    expect(() =>
      assertTwoTiersDiffer([
        { record: roughRec, png: samePng },
        { record: filmRec, png: Buffer.from(samePng) },
      ]),
    ).toThrow(/identical|differ/i);
  });

  it("passes when rough and film cells of the same condition/lens differ in pixels", () => {
    const roughPng = Buffer.from([1, 2, 3, 4, 5, 6, 7, 8]);
    const filmPng = Buffer.from([1, 2, 3, 9, 5, 6, 7, 8]);
    const roughRec = buildCellRecord({
      cell: "6",
      man: "Sal",
      tier: "rough",
      condition: "zero",
      lensDeg: 26.286,
      askedTick: 245,
      readBackTick: 245,
      png: roughPng,
    });
    const filmRec = buildCellRecord({
      cell: "1",
      man: "Sal",
      tier: "film",
      condition: "zero",
      lensDeg: 26.286,
      askedTick: 245,
      readBackTick: 245,
      png: filmPng,
    });
    expect(() =>
      assertTwoTiersDiffer([
        { record: roughRec, png: roughPng },
        { record: filmRec, png: filmPng },
      ]),
    ).not.toThrow();
  });
});
