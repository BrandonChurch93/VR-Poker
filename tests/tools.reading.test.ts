// tools/reading.mjs, the reading test of kit/07-QUALITY-BAR.md, R8: the lens, the words, the answer against the key.
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the tools
import { lensFovDegrees, middlePixelsPerDegree, wordsIn, readBack, helpKey, helpMiddle, turnByQ, quietTick, readingLine } from "../tools/lib/reading-plan.mjs";
import { copy } from "../src/copy";
import { config } from "../src/core/config";
import { helpCard, capPxFor } from "../src/ui/cards";

describe("the lens of a reading frame", () => {
  it("holds the config's pixels to a degree in the middle of the picture", () => {
    const ppd = config.captions.readingPixelsPerDegree;
    for (const h of [720, 1080, 1530]) expect(middlePixelsPerDegree(h, lensFovDegrees(h, ppd))).toBeCloseTo(ppd, 9);
    // 720 px at 25 px a degree: a lens a little over 28 degrees high
    expect(lensFovDegrees(720, 25)).toBeGreaterThan(28);
    expect(lensFovDegrees(720, 25)).toBeLessThan(28.5);
  });
  it("is narrower than the seat's own view at the preview size: the seat's view holds fewer pixels to a degree", () => {
    expect(middlePixelsPerDegree(config.formats.preview.height, config.formats.seatFovDegrees)).toBeLessThan(config.captions.readingPixelsPerDegree);
  });
  it("refuses a picture with no height", () => {
    expect(() => lensFovDegrees(0, 25)).toThrow();
  });
});

describe("the words of a text", () => {
  it("are what a reader writes down: no marks, small letters, rows parted", () => {
    expect(wordsIn("Every stack is ten bucks.\nDon't lose 'em.")).toEqual(["every", "stack", "is", "ten", "bucks", "don't", "lose", "em"]);
    expect(wordsIn("Ante: 1 stack ($10)")).toEqual(["ante", "1", "stack", "$10"]);
    expect(wordsIn("Don\u2019t")).toEqual(["don't"]);
    expect(wordsIn("")).toEqual([]);
  });
});

describe("an answer against what the game wrote", () => {
  const key = "Every stack is ten bucks.";
  it("is right when every word is there in its order", () => {
    expect(readBack(key, "every stack is ten bucks")).toMatchObject({ keyWords: 5, right: 5, missing: [], wrong: [] });
  });
  it("names a missing word", () => {
    expect(readBack(key, "Every stack is bucks")).toMatchObject({ right: 4, missing: ["ten"], wrong: [] });
  });
  it("names a wrong word, and the word it stood for as missing", () => {
    expect(readBack(key, "Every stack is tan bucks")).toMatchObject({ right: 4, missing: ["ten"], wrong: ["tan"] });
  });
  it("names a word that the frame does not say", () => {
    expect(readBack(key, "Every stack is ten bucks pal")).toMatchObject({ right: 5, missing: [], wrong: ["pal"] });
  });
  it("counts nothing read as every word missing", () => {
    expect(readBack(key, "").missing).toHaveLength(5);
  });
});

describe("the key of the help card", () => {
  const h = copy.world.help;
  it("holds every word the game's copy puts on it", () => {
    const text = helpKey(h);
    for (const part of [h.title, h.setSeat, ...h.lines, h.holdHint, h.leave]) expect(text).toContain(part);
    expect(text.split("\n")).toHaveLength(4 + h.lines.length);
  });
  it("runs top to bottom as the card is drawn: the seat's item over the moves, leaving under them", () => {
    const rows = helpKey(h).split("\n");
    expect(rows[0]).toBe(h.title);
    expect(rows[1]).toBe(h.setSeat);
    expect(rows.at(-2)).toBe(h.holdHint);
    expect(rows.at(-1)).toBe(h.leave);
    // the drawer's own press spots say which item is the upper one
    const spots = helpCard({ capPx: capPxFor("rough"), hold: null }).spots;
    expect(spots.setSeat.y1).toBeLessThan(spots.leave.y0);
  });
});

describe("where the help card is", () => {
  it("turns a vector as the game does", () => {
    const half = Math.SQRT1_2;
    // a quarter turn about y carries x to -z
    const v = turnByQ([1, 0, 0], [0, half, 0, half]);
    expect(v[0]).toBeCloseTo(0, 9);
    expect(v[2]).toBeCloseTo(-1, 9);
    expect(turnByQ([0.3, -2, 5], [0, 0, 0, 1])).toEqual([0.3, -2, 5]);
  });
  it("is half the card's height up from its foot, in the wrist's own frame", () => {
    const onWrist = { foot: [0.01, 0.02, 0.03], up: [-1, 0, 0], heightM: 0.2 };
    expect(helpMiddle(onWrist, { p: [1, 1, 1], q: [0, 0, 0, 1] })).toEqual([1 + 0.01 - 0.1, 1.02, 1.03]);
  });
});

describe("a tick with no caption", () => {
  const ui = (n: number) => ({ captions: Array.from({ length: n }, () => ({})) });
  const slices = [[0, ui(0)], [100, ui(1)], [160, ui(0)], [170, ui(1)], [200, ui(0)], [400, ui(1)]];
  it("lies in the first stretch long enough, at its middle", () => {
    // ticks 160 to 169 are free but too short for 30; 200 to 399 is the stretch, its middle 299
    expect(quietTick(slices, 90, 500, 30, 1000)).toBe(299);
    expect(quietTick(slices, 100, 500, 5, 1000)).toBe(164);
  });
  it("lies no further into the stretch than the lead", () => {
    expect(quietTick(slices, 90, 500, 30, 60)).toBe(260);
    expect(quietTick(slices, 90, 500, 30)).toBe(260);
  });
  it("takes a stretch that runs to the take's end", () => {
    expect(quietTick([[0, ui(1)], [50, ui(0)]], 0, 150, 30, 1000)).toBe(100);
  });
  it("is -1 when a caption hangs to the end or no stretch is long enough", () => {
    expect(quietTick([[0, ui(1)]], 0, 100, 10)).toBe(-1);
    expect(quietTick(slices, 90, 190, 30)).toBe(-1);
  });
});

describe("the line of a frame", () => {
  const frame = { n: 1, what: "a caption", key: "Every stack is ten bucks.", whole: true };
  it("is NOT MEASURED while nobody has read it", () => {
    expect(readingLine(frame, null).verdict).toBe("NOT MEASURED");
  });
  it("never passes on a machine's reading, right or not", () => {
    const right = readingLine(frame, "Every stack is ten bucks");
    expect(right.verdict).toBe("NOT MEASURED");
    expect(right.line).toMatch(/^NOT MEASURED {2}frame 1, a caption: a machine reader, not a fresh reviewer/);
    expect(right.faults).toBe(0);
    expect(readingLine(frame, "Every stock is ten bucks").faults).toBe(2);
  });
  it("passes a fresh reviewer's right answer and fails a wrong or missing word", () => {
    expect(readingLine(frame, "every stack is ten bucks", { fresh: true, reader: "fr2" }).verdict).toBe("PASS");
    expect(readingLine(frame, "every stack is bucks", { fresh: true, reader: "fr2" }).verdict).toBe("FAIL");
    expect(readingLine(frame, "every stack is ten bucks boys", { fresh: true, reader: "fr2" }).verdict).toBe("FAIL");
  });
  it("does not fail a word outside a key that holds a part of the frame only", () => {
    const part = { n: 3, what: "the house card", key: "Smokes $10", whole: false };
    const l = readingLine(part, "Smokes $10 Buy", { fresh: true, reader: "fr2" });
    expect(l.verdict).toBe("PASS");
    expect(l.line).toMatch(/read and not in the key/);
    expect(readingLine(part, "Smokes", { fresh: true, reader: "fr2" }).verdict).toBe("FAIL");
  });
});
