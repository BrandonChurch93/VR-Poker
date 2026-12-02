// The cards whole (the lead's B145, moved on to the test talking and the radio sampler): a card whose words
// were cut, or ran past an edge, is "shortened", and the check `cardsWhole` of the record then fails.
// Cards are laid out by tools/lib/cards.py with `dry`: no picture is written. Nothing here sleeps, reads the
// time or asks the network; no video is made.
import { describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
// @ts-expect-error plain JavaScript helper
import { drawCardsWhole, cardsWholeOf } from "../tools/lib/cardvideo.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = mkdtempSync(join(tmpdir(), "cardswhole-"));
const many = (words: number) => Array.from({ length: words }, (_, i) => `word${i}`).join(" ");
const lay = (card: Record<string, unknown>) => drawCardsWhole({ width: 1280, height: 720, dry: true, cards: [{ out: join(dir, "a.png"), header: "VR Poker  |  A test", counter: "1 of 1", title: "A card", ...card }] }, join(dir, "cards.json"));

describe("a card is whole only when no word of it was cut or ran past an edge", () => {
  it("a card whose words fit is whole", () => {
    const drawn = lay({ blocks: [{ style: "body", text: "A short line." }, { style: "small", text: many(40) }], footer: "A foot of one row." });
    expect(drawn.cards[0].shortened).toBe(false);
    expect(drawn.cards[0].cut).toBeUndefined();
    expect(cardsWholeOf(drawn)).toBe(true);
  });

  it("a block cut at its last row is shortened, and the place is named", () => {
    const drawn = lay({ blocks: [{ style: "small", text: many(900) }] });
    expect(drawn.cards[0].shortened).toBe(true);
    expect(drawn.cards[0].cut).toEqual(["block 0 was shortened"]);
    expect(cardsWholeOf(drawn)).toBe(false);
  });

  it("a foot that needs more than its two rows is shortened: before, its third row was dropped and nothing said so", () => {
    const drawn = lay({ blocks: [{ style: "body", text: "A short line." }], footer: many(60) });
    expect(drawn.cards[0].shortened).toBe(true);
    expect(drawn.cards[0].cut).toEqual(["the foot needs more than its two rows"]);
    expect(lay({ blocks: [], footer: many(20) }).cards[0].shortened).toBe(false); // two rows: whole
  });

  it("a title, a top line or a caption's row wider than the card is shortened", () => {
    expect(lay({ title: many(30) }).cards[0].cut).toEqual(["the title is wider than the card at its smallest size"]);
    expect(lay({ header: many(30) }).cards[0].cut).toEqual(["the top line is wider than the card"]);
    expect(lay({ blocks: [{ style: "caption", text: many(40) }] }).cards[0].cut).toEqual(["a caption's row is wider than the card at its smallest size"]);
    expect(lay({ blocks: [{ style: "caption", text: Array.from({ length: 14 }, (_, i) => `row ${i}`).join("\n") }] }).cards[0].cut).toEqual(["the caption runs under the foot"]);
  });

  it("a block marked runOn is never shortened: it goes on, and a tool with one picture a card then says so", () => {
    const drawn = lay({ blocks: [{ style: "small", runOn: true, text: many(900) }] });
    expect(drawn.cards[0].shortened).toBe(false);
    expect(drawn.cards[0].parts.length).toBeGreaterThan(1);
    expect(cardsWholeOf(drawn)).toBe(false); // whole in words, and not on one picture
  });

  it("cardsWholeOf: every card unshortened and on one picture; a drawing of no card is not whole", () => {
    const card = (shortened: boolean, parts = 1) => ({ out: "x.png", shortened, parts: Array.from({ length: parts }, () => "x.png"), ranOn: null });
    expect(cardsWholeOf({ cards: [card(false), card(false)] })).toBe(true);
    expect(cardsWholeOf({ cards: [card(false), card(true)] })).toBe(false);
    expect(cardsWholeOf({ cards: [card(false, 2)] })).toBe(false);
    expect(cardsWholeOf({ cards: [] })).toBe(false);
  });
});

describe("the test talking and the radio sampler draw their cards whole, and check it", () => {
  const source = (name: string) => readFileSync(join(repo, "tools", name), "utf8");
  const count = (text: string, part: string) => text.split(part).length - 1;

  it("tools/talkreview.mjs: both of its videos through drawCardsWhole, each with the check cardsWhole", () => {
    const text = source("talkreview.mjs");
    expect(count(text, "drawCards(")).toBe(0);
    expect(count(text, "= drawCardsWhole({ width, height, cards }")).toBe(2);
    expect(count(text, "cardsWhole = cardsWholeOf(drawn)") + count(text, "cardsWhole: cardsWholeOf(drawn)")).toBe(2);
  });

  it("tools/radiosampler.mjs: its video through drawCardsWhole, with the check cardsWhole", () => {
    const text = source("radiosampler.mjs");
    expect(count(text, "drawCards(")).toBe(0);
    expect(count(text, "= drawCardsWhole({ width, height, cards }")).toBe(1);
    expect(count(text, "cardsWhole: cardsWholeOf(drawn)")).toBe(1);
  });

  it("a failed check stops the file: neither tool hands on a video whose check did not pass", () => {
    for (const name of ["talkreview.mjs", "radiosampler.mjs"]) expect(source(name)).toMatch(/if \(failed\.length\) throw new Error/);
  });
});

rmSync(dir, { recursive: true, force: true });
