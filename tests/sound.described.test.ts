// The blind description of kept takes of the sounds (kit/12-SOUND.md, section 6; kit/addenda/006; the manager's
// calls M18 and M19, Dec 2, 2026, 2:19 AM MT). Nothing is bought and no tool is asked here.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { DESCRIPTION_CHECK, DESCRIPTION_REMAKE_CAP, descriptionRemakes, descriptionRemakeWords } from "../pipeline/sound/lib/described.mjs";
// @ts-expect-error a plain module with no types
import { unitState } from "../pipeline/sound/lib/plan.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sounds = JSON.parse(readFileSync(join(root, "sound/sounds.json"), "utf8")).sounds as { id: string; prompt: string }[];
const row = (note: string, charged = "22") => ({ row_id: "beer.cap", kind: "sound", credits_charged: charged, planned_credits: "22", note });
const kept = "take 1 of 2; format pcm_48000; kept beer.cap.take1.wav; checks passed";
const described = `${kept}; described blind with no call (Dec 2, 2026, 2:28 AM MT): check not passed: ${DESCRIPTION_CHECK} (two of three fail, they name a can)`;

describe("the blind description of a kept take", () => {
  it("a kept take that fails two of three descriptions has its one remake due, and no second one after it", () => {
    expect(unitState([row(kept)], "beer.cap", "sound", 1).state).toBe("bought");
    expect(unitState([row(described)], "beer.cap", "sound", 1).state).toBe("remake due");
    const remade = row(`remake of take 1 of 2: failed check, ${DESCRIPTION_CHECK} (two of three fail, they name a can); kept beer.cap.take1.remake.wav; checks passed`);
    expect(unitState([row(described), remade], "beer.cap", "sound", 1).state).toBe("bought");
  });
  it("counts the remakes bought on a description alone, and stops at ten (M19)", () => {
    const remade = row(`remake of take 1 of 2: failed check, ${DESCRIPTION_CHECK} (two of three fail, they name a can); kept x; checks passed`);
    const other = row("remake of take 2 of 2: failed check, one sound, no hole; kept y; check not passed: one sound, no hole");
    expect(descriptionRemakes([row(kept), row(described), remade, other])).toHaveLength(1);
    expect(DESCRIPTION_REMAKE_CAP).toBe(10);
  });
  it("beer.cap's remake adds the manager's sentence to the row's own words (M18); a row with no words given sends the same words", () => {
    const cap = sounds.find((s) => s.id === "beer.cap")!;
    expect(descriptionRemakeWords(cap)).toBe(`${cap.prompt} One short metallic pop of the cap before a brief hiss.`);
    expect(descriptionRemakeWords(sounds.find((s) => s.id === "fan.tick")!)).toBeNull();
  });
});

describe("a failed description stays the last word on a take (the lead's ruling B, Dec 2, 2026)", () => {
  it("knows a ledger note that says two of three descriptions failed, also on a remake bought for a description", async () => {
    // @ts-expect-error a plain module with no types
    const { failedByDescription, DESCRIBED_MARK, DESCRIPTION_CHECK } = await import("../pipeline/sound/lib/described.mjs");
    // @ts-expect-error a plain module with no types
    const { checksSay } = await import("../pipeline/sound/lib/plan.mjs");
    const remake = "remake of take 1 of 2: failed check, the blind description (two of three fail, descriptions 2 and 3 name a can); format pcm_48000; kept beer.cap.take1.remake.wav; checks passed";
    // The remake's own reason holds the words "blind description": that alone marks nothing.
    expect(remake.includes(DESCRIPTION_CHECK)).toBe(true);
    expect(failedByDescription(remake)).toBe(false);
    expect(checksSay(remake)).toBe("passed");
    const marked = `${remake}; ${DESCRIBED_MARK} (Dec 2, 2026, 2:42 AM MT): check not passed: ${DESCRIPTION_CHECK} (two of three fail, description 1 names a can)`;
    expect(failedByDescription(marked)).toBe(true);
    expect(checksSay(marked)).toBe("not passed");
    expect(failedByDescription("take 1 of 1; kept bed.neon.take1.wav; check not passed: not silent")).toBe(false);
    expect(failedByDescription(undefined)).toBe(false);
  });
});
