// Whole events of a `perf` row over a take and its remake (the lead's Decision B82; the manager's call M32;
// kit/addenda/007, section 4: "A piece must still be a whole event"). Made numbers; the last block reads the
// repo's own record and ledger. Nothing is bought.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain .mjs module with no types
import { planWholeEvents, namedNotWhole, shortWords, countedNote, readWholeEvents, WHOLE_EVENT_UNDER_LOUDEST_DB } from "../pipeline/sound/lib/events.mjs";
// @ts-expect-error a plain .mjs module with no types
import { checksSay, unitState } from "../pipeline/sound/lib/plan.mjs";
// @ts-expect-error a plain .mjs module with no types
import { waitsOnNoCostRoads, NO_CUT_PASSES } from "../pipeline/sound/lib/shape.mjs";
// @ts-expect-error a plain .mjs module with no types
import { readLedger } from "../pipeline/sound/lib/ledger.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
type Piece = { n: number; start: number; end: number; peakDb: number; beginsWithFile: boolean; endsWithFile: boolean };
const piece = (n: number, start: number, end: number, peakDb: number, edge: "" | "begins" | "ends" = ""): Piece => ({ n, start, end, peakDb, beginsWithFile: edge === "begins", endsWithFile: edge === "ends" });

// A first take of four stretches, the third of them named not a whole event.
const first = { file: "x.take1.wav", pieces: [piece(1, 0.2, 0.8, -5), piece(2, 1.1, 2.2, -8), piece(3, 2.9, 3.3, -26), piece(4, 3.8, 4.6, -1)] };
const notWhole = [{ file: "x.take1.wav", start: 2.9, end: 3.27, why: "the take between its events (made for the test)" }];

describe("a stretch named not a whole event", () => {
  it("is found by its file and its place, and by nothing else", () => {
    expect(namedNotWhole("x.take1.wav", first.pieces[2], notWhole)).toBeTruthy();
    expect(namedNotWhole("x.take1.wav", first.pieces[1], notWhole)).toBeNull();
    expect(namedNotWhole("x.take1.remake.wav", first.pieces[2], notWhole)).toBeNull();
    // A stretch that only touches the named one is not it.
    expect(namedNotWhole("x.take1.wav", piece(9, 2.0, 3.0, -3), notWhole)).toBeNull();
  });
});

describe("which pieces of the row ship (B82)", () => {
  it("leaves the named stretch out and says the row is short while there is no remake", () => {
    const plan = planWholeEvents({ keep: 4, first, second: null, notWhole });
    expect(plan.kept.map((k: { n: number }) => k.n)).toEqual([1, 2, 4]);
    expect(plan.firstWhole).toBe(3);
    expect(plan.short).toBe(1);
    expect(plan.left).toHaveLength(1);
    expect(plan.left[0].why).toContain("not a whole event");
    expect(shortWords(plan.firstWhole, 1, 4)).toBe("three whole events in take 1, keep asks 4");
  });

  it("keeps the first take's whole events and fills the row with the loudest whole stretch of the remake", () => {
    const second = { file: "x.take1.remake.wav", pieces: [piece(1, 0.1, 1.2, -6), piece(2, 1.6, 2.5, -4), piece(3, 3.4, 4.4, -9)] };
    const plan = planWholeEvents({ keep: 4, first, second, notWhole });
    expect(plan.kept).toEqual([
      { file: "x.take1.wav", n: 1, from: "first" },
      { file: "x.take1.wav", n: 2, from: "first" },
      { file: "x.take1.wav", n: 4, from: "first" },
      { file: "x.take1.remake.wav", n: 2, from: "second" },
    ]);
    expect(plan.fromSecond).toBe(1);
    expect(plan.short).toBe(0);
    expect(plan.left.filter((l: { file: string }) => l.file === "x.take1.remake.wav")).toHaveLength(2);
  });

  it("takes two from the remake, in the order they lie in it, where the row lacks two", () => {
    const second = { file: "x.take1.remake.wav", pieces: [piece(1, 0.1, 1.2, -6), piece(2, 1.6, 2.5, -9), piece(3, 3.4, 4.4, -4)] };
    const plan = planWholeEvents({ keep: 5, first, second, notWhole });
    expect(plan.kept.filter((k: { from: string }) => k.from === "second").map((k: { n: number }) => k.n)).toEqual([1, 3]);
    expect(plan.short).toBe(0);
  });

  it("does not take a stretch of the remake that may be cut off, or that lies far under the take's loudest", () => {
    const second = { file: "x.take1.remake.wav", pieces: [piece(1, 0.0, 1.0, -2, "begins"), piece(2, 1.6, 2.5, -4 - WHOLE_EVENT_UNDER_LOUDEST_DB - 0.1), piece(3, 4.0, 5.0, -3, "ends")] };
    const plan = planWholeEvents({ keep: 4, first, second, notWhole });
    expect(plan.fromSecond).toBe(0);
    expect(plan.short).toBe(1);
    expect(plan.kept.map((k: { n: number }) => k.n)).toEqual([1, 2, 4]);
    const why = plan.left.filter((l: { file: string }) => l.file === "x.take1.remake.wav").map((l: { why: string }) => l.why).join(" | ");
    expect(why).toContain("begins with the file");
    expect(why).toContain("runs to the end of the file");
    expect(why).toContain("not counted as a whole event");
  });

  it("takes a stretch that lies just inside the number", () => {
    const second = { file: "x.take1.remake.wav", pieces: [piece(1, 0.5, 1.0, -2), piece(2, 1.6, 2.5, -2 - WHOLE_EVENT_UNDER_LOUDEST_DB)] };
    const plan = planWholeEvents({ keep: 5, first, second, notWhole });
    expect(plan.fromSecond).toBe(2);
  });

  it("takes nothing from the remake where the first take holds what the row keeps", () => {
    const second = { file: "x.take1.remake.wav", pieces: [piece(1, 0.5, 1.0, -2)] };
    const plan = planWholeEvents({ keep: 3, first, second, notWhole });
    expect(plan.fromSecond).toBe(0);
    expect(plan.kept).toHaveLength(3);
  });
});

describe("what the ledger note says after the count, and what the order's plan reads from it", () => {
  const base = { time_mt: "t", row_id: "x", kind: "sound", model: "m", seconds_or_characters: "5", planned_credits: "55", credits_charged: "55", running_total: "55", account_remaining: "1" };
  const noCut = `${NO_CUT_PASSES} (made for the test)`;

  it("a first take that is short fails separate pieces, with every road at no cost ruled out: its one remake is due", () => {
    const note = `take 1 of 1; kept x.take1.wav; checks passed; ${countedNote({ when: "now", decision: "Decision B82", whole: 3, keep: 4, noCut })}`;
    expect(checksSay(note)).toBe("not passed");
    expect(waitsOnNoCostRoads(note)).toBe(false);
    expect(unitState([{ ...base, note }], "x", "sound", 1).state).toBe("remake due");
  });

  it("without the words that no cut passes, the take waits on the roads at no cost (M16)", () => {
    const note = `take 1 of 1; kept x.take1.wav; checks passed; ${countedNote({ when: "now", decision: "Decision B82", whole: 3, keep: 4, noCut: "" })}`;
    expect(waitsOnNoCostRoads(note)).toBe(true);
  });

  it("a remake that fills the row passes, and the row is bought; one that does not leaves the row failed", () => {
    const firstNote = `take 1 of 1; kept x.take1.wav; checks passed; ${countedNote({ when: "now", decision: "Decision B82", whole: 3, keep: 4, noCut })}`;
    const remade = "remake of take 1 of 1: separate pieces; kept x.take1.remake.wav; check not passed: separate pieces";
    expect(unitState([{ ...base, note: firstNote }, { ...base, note: remade }], "x", "sound", 1).state).toBe("failed");
    const filled = `${remade}; ${countedNote({ when: "now", decision: "Decision B82", whole: 4, keep: 4, noCut: "" })}`;
    expect(checksSay(filled)).toBe("passed");
    expect(unitState([{ ...base, note: firstNote }, { ...base, note: filled }], "x", "sound", 1).state).toBe("bought");
  });
});

describe("the repo's own record (money.drop, B82)", () => {
  const we = readWholeEvents().rows["money.drop"];
  const manifest = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
  const sounds = JSON.parse(readFileSync(join(root, "sound/sounds.json"), "utf8")).sounds as { id: string; keep: number }[];
  type Sfx = { id: string; row: string; take_file: string; piece: number; cut: { start: number; end: number } };
  const mine = (manifest.record.sfx as Sfx[]).filter((e) => e.row === "money.drop");
  const listen = (manifest.listenFirst as { row: string; id: string; why: string[] }[]).filter((e) => e.row === "money.drop");

  it("names the stretch 2.90 to 3.27 s of take 1 and the decision", () => {
    expect(we.decision).toContain("B82");
    expect(we.notWhole).toHaveLength(1);
    expect(we.notWhole[0]).toMatchObject({ file: "money.drop.take1.wav", start: 2.9, end: 3.27 });
  });

  it("ships no file cut from that stretch", () => {
    for (const e of mine.filter((x) => x.take_file === "money.drop.take1.wav")) expect(e.cut.end <= 2.9 || e.cut.start >= 3.27).toBe(true);
  });

  it("ships as many pieces as the row keeps, each from take 1 or from its one remake", () => {
    expect(mine).toHaveLength(sounds.find((s) => s.id === "money.drop")!.keep);
    for (const e of mine) expect(["money.drop.take1.wav", "money.drop.take1.remake.wav"]).toContain(e.take_file);
    expect(mine.filter((e) => e.take_file === "money.drop.take1.wav")).toHaveLength(3);
  });

  it("names the piece from the remake among the things to listen to first", () => {
    const fromRemake = mine.filter((e) => e.take_file === "money.drop.take1.remake.wav");
    expect(fromRemake).toHaveLength(1);
    const named = listen.find((l) => l.id === fromRemake[0].id);
    expect(named).toBeTruthy();
    expect(named!.why.join(" ")).toContain("a piece from the row's remake");
    // The stretch of take 1 that left the shipped set is on no list: it ships no file.
    expect(manifest.items["money.drop"].pieces).toHaveLength(mine.length);
  });

  it("has one remake of the row in the ledger and no more", () => {
    const rows = (readLedger(join(root, "audio/LEDGER.csv")) as { row_id: string; note: string }[]).filter((r) => r.row_id === "money.drop");
    expect(rows.filter((r) => /^remake of take 1\b/.test(r.note))).toHaveLength(1);
    expect(rows).toHaveLength(2);
  });
});
