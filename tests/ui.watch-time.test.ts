import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import * as cards from "../src/ui/cards";

const repoRoot = resolve(__dirname, "..");

describe("watch dial time: single source on both rough and film tiers (B1240 1)", () => {
  it("exports watchDialTime as the single time source", () => {
    const fn = (cards as Record<string, unknown>).watchDialTime as
      | ((tick: number, tickHz: number) => {
          second: number;
          totalSec: number;
          hrAngle: number;
          minAngle: number;
          secAngle: number;
        })
      | undefined;
    expect(typeof fn).toBe("function");
    const a = fn!(4681, 60);
    const b = fn!(4680, 60);
    expect(a).toEqual(b);
    expect(a.second).toBe(78);
    expect(a.totalSec).toBe(10 * 3600 + 10 * 60 + 35 + 78);
  });

  it("watchFaceCard quantizes fractional ticks to the same second as watchFaceLume", () => {
    // At tick=4681, tickHz=60 (78.0167s) vs tick=4739, tickHz=60 (78.9833s),
    // both fall in second 78 so the dial pixels must be identical.
    const atStart = cards.watchFaceCard(192, 4680, 60);
    const atEnd = cards.watchFaceCard(192, 4739, 60);
    expect(Array.from(atEnd.data)).toEqual(Array.from(atStart.data));

    const lumeStart = cards.watchFaceLume(192, 4680, 60);
    const lumeEnd = cards.watchFaceLume(192, 4739, 60);
    expect(Array.from(lumeEnd.data)).toEqual(Array.from(lumeStart.data));
  });

  it("both film (watch3d.ts) and rough (words3d.ts + roughbatch.ts) read watch time from watchDialTime", () => {
    const watch3d = readFileSync(resolve(repoRoot, "src/ui/watch3d.ts"), "utf8");
    const words3d = readFileSync(resolve(repoRoot, "src/ui/words3d.ts"), "utf8");
    const roughbatch = readFileSync(resolve(repoRoot, "src/ui/roughbatch.ts"), "utf8");

    expect(watch3d).toContain("watchDialTime(");
    expect(words3d).toContain("watchDialTime(");
    expect(watch3d).not.toContain("Math.floor(Math.max(0, tick)");
    expect(words3d).not.toContain("Math.floor(Math.max(0, frame.tick)");
    expect(roughbatch).not.toContain("watchFaceCard(192, 0, 60)");
  });
});
