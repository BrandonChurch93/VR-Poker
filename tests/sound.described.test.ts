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

describe("every answer on the record, the mark held (the lead's Decision B34, Dec 2, 2026, 3:22 AM MT)", () => {
  const ask = (c: "p" | "a" | "b" | "n") => (c === "n" ? { heard: "No audio was provided.", fails: false, notRun: true } : { heard: "x", fails: c !== "p", ...(c === "p" ? {} : { half: c }) });
  it("an answer that is no description at all is known as one, and a description is not", async () => {
    // @ts-expect-error a plain module with no types
    const { isNoDescription } = await import("../pipeline/sound/lib/described.mjs");
    for (const t of ["Nothing.", "Silence.", "No audio file was provided. Please attach the audio.", "Nothing. (No audio file was provided or attached).", "No audio provided.", ""]) expect(isNoDescription(t)).toBe(true);
    for (const t of ["Glass breaking.", "Silence followed by a click.", "A clock ticking, nothing else."]) expect(isNoDescription(t)).toBe(false);
  });
  it("an ask that was not run counts neither as a pass nor as a fail; the rule of addendum 006 holds on the rest", async () => {
    // @ts-expect-error a plain module with no types
    const { takeVerdict } = await import("../pipeline/sound/lib/described.mjs");
    expect(takeVerdict([ask("p")])).toMatchObject({ verdict: "not failed", failed: false, listenFirst: false });
    expect(takeVerdict([ask("n"), ask("p"), ask("b"), ask("b")])).toMatchObject({ verdict: "not failed", failed: false, listenFirst: true });
    expect(takeVerdict([ask("b"), ask("p"), ask("p")])).toMatchObject({ verdict: "not failed: one fail of three", failed: false, listenFirst: true });
    expect(takeVerdict([ask("b"), ask("n"), ask("p"), ask("b")])).toMatchObject({ verdict: "failed: two of three", failed: true, half: "b" });
    expect(takeVerdict([ask("b"), ask("a"), ask("p")])).toMatchObject({ verdict: "failed: two of three", failed: true, half: "a" });
    expect(takeVerdict([ask("n"), ask("n"), ask("n"), ask("n")])).toMatchObject({ verdict: "not run", failed: false });
    expect(takeVerdict([ask("b"), ask("p"), ask("n"), ask("n"), ask("n"), ask("n")])).toMatchObject({ verdict: "not decided: an ask was not run", failed: false });
    // A fourth description is never counted: two of the first three decide.
    expect(takeVerdict([ask("b"), ask("p"), ask("p"), ask("b")])).toMatchObject({ verdict: "not failed: one fail of three" });
  });
  it("a held take leaves its ledger row as it is; the letter, applied, marks exactly the held takes and nothing else", async () => {
    // @ts-expect-error a plain module with no types
    const { applyHeld, failedByDescription, HELD_BY, DESCRIBED_MARK } = await import("../pipeline/sound/lib/described.mjs");
    const ledger = [
      { ...row("take 1 of 1; kept keys.drop.piece1.wav; checks passed"), row_id: "keys.drop" },
      { ...row("take 1 of 1; kept keys.drop.piece2.wav; checks passed"), row_id: "keys.drop" },
      row(described),
    ];
    const data = [
      { file: "keys.drop.piece1.wav", row: "keys.drop", verdict: "failed: two of three", held: HELD_BY, why: "descriptions 1 and 2 name another thing; and more", when: "Dec 2, 2026, 3:40 AM MT" },
      { file: "keys.drop.piece2.wav", row: "keys.drop", verdict: "not failed", why: "", when: "Dec 2, 2026, 3:40 AM MT" },
      { file: "beer.cap.take1.wav", row: "beer.cap", verdict: "failed: two of three", why: "they name a can", when: "Dec 2, 2026, 2:28 AM MT" },
    ];
    // Held: the plan still reads the piece as bought, so the row ships and no remake is due.
    expect(unitState(ledger, "keys.drop", "sound", 1).state).toBe("bought");
    const r = applyHeld(data, ledger);
    expect(r.marked).toEqual(["keys.drop.piece1.wav"]);
    expect(failedByDescription(r.rows[0].note)).toBe(true);
    expect(r.rows[0].note.split(DESCRIBED_MARK)).toHaveLength(2);
    expect(r.rows[0].note).not.toContain("thing; and");
    expect(r.rows[1]).toEqual(ledger[1]);
    expect(r.rows[2]).toEqual(ledger[2]);
    expect(r.data[0].held).toBeUndefined();
    expect(r.data[0].wasHeldBy).toBe(HELD_BY);
    // The input is not written into, and a second run marks nothing more.
    expect(ledger[0].note).toBe("take 1 of 1; kept keys.drop.piece1.wav; checks passed");
    expect(applyHeld(r.data, r.rows).marked).toEqual([]);
  });
  it("a held take is named to listen to first with the tool's words; a flag of an earlier run is taken away", async () => {
    // @ts-expect-error a plain module with no types
    const { withDescribedFlags, describedFlags, HELD_BY, DESCRIBED_FLAG } = await import("../pipeline/sound/lib/described.mjs");
    const data = [
      { file: "keys.drop.piece1.wav", verdict: "failed: two of three", held: HELD_BY, listenFirst: true, heard: [{ heard: "A lighter being struck.", fails: true, half: "b" }, { heard: "No audio was provided.", fails: false, notRun: true }, { heard: "Keys.", fails: false }, { heard: "A zipper.", fails: true, half: "b" }] },
      { file: "keys.drop.piece2.wav", verdict: "not failed", heard: [{ heard: "Keys jingling.", fails: false }] },
    ];
    expect([...describedFlags(data).keys()]).toEqual(["keys.drop.piece1.wav"]);
    const plain = { id: "keys.drop.2", take_file: "keys.drop.piece2.wav" };
    const out = withDescribedFlags([{ id: "keys.drop.1", take_file: "keys.drop.piece1.wav", listenFirst: ["far from the others", `${DESCRIBED_FLAG}: an older flag`] }, plain], data);
    expect(out[0].listenFirst).toHaveLength(2);
    expect(out[0].listenFirst[0]).toBe("far from the others");
    expect(out[0].listenFirst[1]).toContain("STATED by a tool, not a hearing");
    expect(out[0].listenFirst[1]).toContain("failed two of three, the mark held by Decision B34");
    expect(out[0].listenFirst[1]).toContain('1: "A lighter being struck." (fails, b); 2: no description came back (not run); 3: "Keys."; 4: "A zipper." (fails, b)');
    // A take with nothing to say is left exactly as it was.
    expect(out[1]).toBe(plain);
  });
});
