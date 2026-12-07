// B2714 (2) (Dec 7, 2026): tools/faces_head_measure.mjs must read each line's length from
// the sound list (public/audio/manifest.json) rather than hardcoding 240 ticks or faking
// PEAK_SOUND via route interception.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

const TOOL_PATH = resolve("tools/faces_head_measure.mjs");
const MANIFEST_PATH = resolve("public/audio/manifest.json");

describe("B2714 (2): tools/faces_head_measure.mjs reads line length from the sound list", () => {
  it("does not hardcode 240 ticks or intercept voice JSON with synthetic PEAK_SOUND", () => {
    const src = readFileSync(TOOL_PATH, "utf8");
    expect(src, "must not hardcode baseTick + 240").not.toMatch(/baseTick\s*\+\s*240/);
    expect(src, "must not fake PEAK_SOUND").not.toContain("PEAK_SOUND");
    expect(src, "must read public/audio/manifest.json").toContain("public/audio/manifest.json");
  });

  it("resolves F1.03 (533 ticks), D2.r04 (44 ticks), and F1.31 (124 ticks) from the sound list", async () => {
    const manifest = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
    const mod = (await import(pathToFileURL(TOOL_PATH).href)) as { lineLengthTicks: (id: string) => number };
    expect(typeof mod.lineLengthTicks, "exports lineLengthTicks(lineId)").toBe("function");
    for (const [id, want] of [
      ["F1.03", 533],
      ["D2.r04", 44],
      ["F1.31", 124],
    ] as const) {
      const fromList = Math.round(manifest.items[id].pieces[0].seconds * 60);
      expect(fromList).toBe(want);
      expect(mod.lineLengthTicks(id), `${id} ticks from sound list`).toBe(want);
    }
  });
});
