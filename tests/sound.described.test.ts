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
  it("a take that fails two of three starts no remake; a mark made on a description alone is lifted (kit/addenda/009, section 6)", async () => {
    // @ts-expect-error a plain module with no types
    const { liftDescriptionMarks, firstTakeShips, DESCRIPTION_LIFTED } = await import("../pipeline/sound/lib/described.mjs");
    const remade = { ...row(`remake of take 1 of 2: failed check, ${DESCRIPTION_CHECK} (two of three fail, they name a can); kept beer.cap.take1.remake.wav; checks passed; described blind with no call (Dec 2, 2026, 2:42 AM MT): check not passed: ${DESCRIPTION_CHECK} (two of three fail)`), credits_charged: "22" };
    const measured = row("take 2 of 2; kept beer.cap.take2.wav; check not passed: one sound, no hole");
    const ledger = [
      { ...row("take 1 of 1; kept keys.drop.piece1.wav; checks passed"), row_id: "keys.drop" },
      { ...row(described), credits_charged: "22" },
      measured,
      remade,
    ];
    // Before: the take failed and its remake failed, so the unit is failed and ships nothing.
    expect(unitState(ledger, "beer.cap", "sound", 1).state).toBe("failed");
    expect(firstTakeShips(ledger, "beer.cap", 1)).toBe(false);
    const r = liftDescriptionMarks(ledger, "Dec 2, 2026, 3:50 AM MT");
    expect(r.lifted).toEqual(["beer.cap.take1.wav", "beer.cap.take1.remake.wav"]);
    expect(r.rows[1].note.endsWith(`Dec 2, 2026, 3:50 AM MT: ${DESCRIPTION_LIFTED}`)).toBe(true);
    // A take that failed a measured check is not touched, nor a take with no mark; the input is not written into.
    expect(r.rows[2]).toBe(measured);
    expect(r.rows[0]).toBe(ledger[0]);
    expect(ledger[1].note).toBe(described);
    // After: bought, no remake due; the first take ships and the remake bought on the description is not the one kept (M26).
    expect(unitState(r.rows, "beer.cap", "sound", 1).state).toBe("bought");
    expect(firstTakeShips(r.rows, "beer.cap", 1)).toBe(true);
    expect(firstTakeShips(r.rows, "beer.cap", 2)).toBe(false);
    expect(unitState(r.rows, "beer.cap", "sound", 2).state).toBe("remake due");
    // A second run lifts nothing more.
    expect(liftDescriptionMarks(r.rows, "later").lifted).toEqual([]);
    // No command marks a take failed on a description (Decision B37).
    const fs = await import("node:fs");
    expect(fs.readFileSync("pipeline/sound/described.mjs", "utf8")).not.toMatch(/args\.includes\("--apply-held"\)|check not passed: \$\{DESCRIPTION_CHECK\}/);
  });
  it("the list to listen to first is in the order of kit/addenda/009, section 6; all three naming the same must_not is told", async () => {
    // @ts-expect-error a plain module with no types
    const { sameMustNotThrice, namesMustNot, TWO_NAME_MUST_NOT, DESCRIBED_FLAG } = await import("../pipeline/sound/lib/described.mjs");
    // @ts-expect-error a plain module with no types
    const { listenFirstOf, LISTEN_ORDER, FIRST_TAKE_SHIPS } = await import("../pipeline/sound/lib/ship.mjs");
    const a = (heard: string) => ({ heard, fails: true, half: "a" });
    const door = { must_not: "a door knock, hollow box", heard: [a("Someone knocking on a door."), a("Knocking on a door."), a("Knocking on a door.")] };
    expect(sameMustNotThrice(door)).toBe("door knock");
    expect(namesMustNot(door)).toBe(3);
    expect(sameMustNotThrice({ must_not: "a door knock, hollow box", heard: [a("Knocking on a door."), a("A hollow box."), a("Knocking on a door.")] })).toBe(null);
    expect(sameMustNotThrice({ must_not: "a door knock", heard: [a("Knocking on a door."), { heard: "Knocking on a door.", fails: true, half: "b" }, a("Knocking on a door.")] })).toBe(null);
    const d = (w: string) => `${DESCRIBED_FLAG} (STATED by a tool, not a hearing): ${w}`;
    const m = {
      notShipped: [{ row: "pour.end", take: 2, why: "x" }],
      sfx: [
        { row: "money.push", id: "money.push.1", listenFirst: [d("two of three fail, they only miss the thing in sounds_like")] },
        { row: "table.knock", id: "table.knock.2", listenFirst: [d(TWO_NAME_MUST_NOT)] },
        { row: "money.push", id: "money.push.2", listenFirst: [d("two of three fail, they only miss the thing in sounds_like")] },
        { row: "bed.neon", id: "bed.neon", listenFirst: ["cut again at no cost (kit/addenda/008, section 3.3)"] },
        { row: "pour.end", id: "pour.end.1", listenFirst: [d(TWO_NAME_MUST_NOT)] },
        { row: "beer.cap", id: "beer.cap.1", listenFirst: [`${FIRST_TAKE_SHIPS}: x`, d("two of three fail, one of them names something in must_not")] },
        { row: "quiet", id: "quiet" },
      ],
    };
    // The manager's written answers (M28): one take to the head of the list, one named with the tool's words where it stands.
    // @ts-expect-error a plain module with no types
    const { withDescribedFlags, MANAGER_HEAD, MANAGER_ANSWER } = await import("../pipeline/sound/lib/described.mjs");
    const answers = [
      { file: "liquid.thrown.take1.wav", call: "M28", head: true, words: "no remake, by M25; it goes to the head of the list" },
      { file: "table.knock.piece2.wav", call: "M28", words: "no remake; it ships, named with the tool's words" },
    ];
    const marked = withDescribedFlags([{ id: "liquid.thrown.1", take_file: "liquid.thrown.take1.wav" }, { id: "table.knock.2", take_file: "table.knock.piece2.wav" }, { id: "other", take_file: "other.take1.wav" }], [], answers);
    expect(marked[0].listenFirst).toEqual([`${MANAGER_HEAD} (M28): no remake, by M25; it goes to the head of the list`]);
    expect(marked[1].listenFirst).toEqual([`${MANAGER_ANSWER} (M28): no remake; it ships, named with the tool's words`]);
    expect(marked[2].listenFirst).toBeUndefined();
    m.sfx.push({ row: "liquid.thrown", id: "liquid.thrown.1", listenFirst: [d("two of three fail, they only miss the thing in sounds_like"), ...marked[0].listenFirst] });
    m.sfx[1].listenFirst?.push(...marked[1].listenFirst);
    const list = listenFirstOf(m);
    // Decision B43: the manager's head stands before the M26 first take.
    expect(list.map((x: { id: string }) => x.id)).toEqual(["liquid.thrown.1", "beer.cap.1", "pour.end.1", "bed.neon", "table.knock.2", "money.push.1"]);
    expect(list.map((x: { order: string }) => LISTEN_ORDER.indexOf(x.order))).toEqual([0, 1, 2, 3, 4, 5]);
    expect(list[5].ids).toEqual(["money.push.1", "money.push.2"]); // one line a row
    expect(list[0].why.some((w: string) => w.startsWith(MANAGER_HEAD) && w.includes("M28"))).toBe(true);
    // The row the manager's remakes were bought for (M28, M30) stands before a take his answer only sends to the head.
    // @ts-expect-error a plain module with no types
    const { REMAKE_BY_CALL } = await import("../pipeline/sound/lib/ship.mjs");
    m.sfx.push({ row: "glass.tip", id: "glass.tip.1", listenFirst: [`${REMAKE_BY_CALL} (M30): x`] }, { row: "glass.tip", id: "glass.tip.2", listenFirst: [`${REMAKE_BY_CALL} (M30): x`] });
    expect(listenFirstOf(m).slice(0, 4).map((x: { id: string }) => x.id)).toEqual(["glass.tip.1", "glass.tip.2", "liquid.thrown.1", "beer.cap.1"]);
    expect(list[4].why.some((w: string) => w.startsWith(MANAGER_ANSWER) && w.includes("named with the tool's words"))).toBe(true);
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
    expect(out[0].listenFirst[1]).toContain("two of three fail, they only miss the thing in sounds_like; a description fails no take (kit/addenda/009, section 6)");
    expect(out[0].listenFirst[1]).toContain('1: "A lighter being struck." (fails, b); 2: no description came back (not run); 3: "Keys."; 4: "A zipper." (fails, b)');
    // A take with nothing to say is left exactly as it was.
    expect(out[1]).toBe(plain);
  });
});
