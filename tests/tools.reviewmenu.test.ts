// tools/lib/reviewmenu-plan.mjs: the lines of the review menu's report (kit/09-QA-GAUNTLET.md, row 18), read
// from the kit's own sentence, README.md's own table and what the tool read from the page.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of tools/
import { kitParameters, readmeExamples, valueIn, repairOf, took, repaired, reviewLines, lastLine, PASS, FAIL } from "../tools/lib/reviewmenu-plan.mjs";
import { readAddress } from "../src/core/address";

const kitText = readFileSync("kit/05-ARCHITECTURE.md", "utf8");
const readmeText = readFileSync("README.md", "utf8");
const NINE = ["tier", "seed", "preset", "cards", "line", "gag", "captions", "stats", "view"];
const info = (over: Record<string, unknown> = {}) => ({ tier: "rough", sceneTier: "rough", seed: 1987, preset: "night.first", captions: true, diagnostic: "none", ...over });
const clean = (over: Record<string, unknown> = {}) => ({ info: info(), notes: [], errors: [], ...over });

describe("the review menu's report", () => {
  it("reads the kit's nine parameters from the kit's own sentence, and one example for each from README.md", () => {
    expect(kitParameters(kitText)).toEqual(NINE);
    const rows = readmeExamples(readmeText);
    for (const name of NINE) {
      const row = rows.find((r: { name: string }) => r.name === name);
      expect(row, name).toBeTruthy();
      expect(valueIn(row.example, name), name).not.toBeNull();
    }
    expect(kitParameters("no such sentence")).toEqual([]);
  });

  it("reads the game's own repair note, the one src/core/address.ts writes", () => {
    const known = { modes: ["live"], stubModes: [], tiers: ["rough", "preview", "film"], presets: ["night.first"], views: ["none", "standins"], cameras: ["eyes"], lines: [], gags: [], defaults: { mode: "live", tier: "rough", preset: "night.first", view: "none", camera: "eyes", seed: 2, width: 1280, height: 720, captions: true } };
    const a = readAddress("?tier=ruogh", known as never);
    expect(a.notes).toHaveLength(1);
    expect(repairOf(a.notes[0])).toEqual({ name: "tier", given: "ruogh", used: "rough" });
    expect(repairOf("VR Poker: mode=probe is a stub in this phase: the page says so and shows the live game.")).toBeNull();
  });

  it("a value the page took passes; another value, a repair note or a page error fails", () => {
    expect(took("tier", "film", clean({ info: info({ tier: "film", sceneTier: "film" }) })).ok).toBe(true);
    expect(took("tier", "film", clean()).ok).toBe(false);
    expect(took("tier", "film", clean({ info: info({ tier: "film", sceneTier: "rough" }) })).words).toContain('the scene was built at "rough"');
    expect(took("seed", "1987", clean()).ok).toBe(true);
    expect(took("seed", "7", clean()).ok).toBe(false);
    expect(took("captions", "0", clean({ info: info({ captions: false }) })).ok).toBe(true);
    expect(took("captions", "0", clean()).ok).toBe(false);
    expect(took("view", "standins", clean({ info: info({ diagnostic: "standins" }) })).ok).toBe(true);
    expect(took("preset", "night.first", clean({ notes: ["VR Poker: preset=x is not usable; using night.first."] })).ok).toBe(false);
    expect(took("preset", "night.first", clean({ errors: ["TypeError: x"] })).words).toContain("1 page errors");
    expect(took("preset", "night.first", { failed: "Timeout" }).ok).toBe(false);
    expect(took("preset", "night.first", null).ok).toBe(false);
  });

  it("stats is read from the note under the picture; cards, line and gag from the night", () => {
    const meter = { shown: true, text: "42.5 ms a frame, worst 350.1 ms, 23.5 frames a second, tier rough" };
    const note = { shown: true, text: "a\ntick 1, seed 3, 212 draws, 9000 triangles, 1 samples\nb" };
    const without = { shown: false };
    expect(took("stats", "1", clean({ stats: { meter, note, without } })).ok).toBe(true);
    expect(took("stats", "1", clean({ stats: { meter: { ...meter, shown: false }, note, without } })).ok).toBe(false);
    expect(took("stats", "1", clean({ stats: { meter: { shown: true, text: "counting" }, note, without } })).ok).toBe(false);
    expect(took("stats", "1", clean({ stats: { meter, note: { ...note, shown: false }, without } })).words).toContain("once seated, the note under the picture is not shown");
    expect(took("stats", "1", clean({ stats: { meter, note: { shown: true, text: "Hand 0" }, without } })).ok).toBe(false);
    expect(took("stats", "1", clean({ stats: { meter, note, without: { shown: true } } })).words).toContain("shown without stats");
    expect(took("stats", "1", clean({ stats: { meter, note } })).ok).toBe(false);
    const five = [{ rank: 14, suit: "s" }, { rank: 13, suit: "d" }, { rank: 10, suit: "h" }, { rank: 9, suit: "c" }, { rank: 2, suit: "s" }];
    expect(took("cards", "x", clean({ cards: { wanted: five, held: [...five].reverse(), ticks: 300, tick: 300 } })).ok).toBe(true);
    expect(took("cards", "x", clean({ cards: { wanted: five, held: [...five.slice(0, 4), { rank: 3, suit: "s" }], ticks: 300, tick: 300 } })).ok).toBe(false);
    expect(took("cards", "x", clean({ cards: { wanted: five, held: [], ticks: 7200, tick: 7200 } })).words).toContain("no five cards");
    expect(took("line", "A1.01", clean({ line: { started: true, tick: 0 } })).ok).toBe(true);
    expect(took("line", "A1.01", clean({ line: { started: false, tick: null } })).ok).toBe(false);
    expect(took("gag", "buy.flare", clean({ gag: { buys: ["flare"], inShop: ["flare"], ticks: 60 } })).ok).toBe(true);
    expect(took("gag", "buy.flare", clean({ gag: { buys: ["flare"], inShop: [], ticks: 600 } })).ok).toBe(false);
    expect(took("gag", "nothing", clean({ gag: { buys: [], inShop: [], ticks: 600 } })).ok).toBe(false);
    expect(took("cards", "x", clean()).ok).toBe(false);
  });

  it("a bad value passes only with the game's own note for it and the page using what the note says", () => {
    const bad = { name: "tier", given: "ruogh" };
    const note = "VR Poker: tier=ruogh is not usable; using rough.";
    expect(repaired(bad, { notes: [note], used: "rough", errors: [] }).ok).toBe(true);
    expect(repaired(bad, { notes: [], used: "rough", errors: [] }).ok).toBe(false);
    expect(repaired(bad, { notes: [note], used: "film", errors: [] }).words).toContain("the page uses film");
    expect(repaired(bad, { notes: ["VR Poker: seed=abc is not usable; using 2."], used: "rough", errors: [] }).ok).toBe(false);
    expect(repaired(bad, { notes: [note], used: "rough", errors: ["Error: x"] }).ok).toBe(false);
    expect(repaired({ name: "seed", given: "abc" }, { notes: ["VR Poker: seed=abc is not usable; using 2."], used: 2, errors: [] }).ok).toBe(true);
    expect(repaired(bad, { failed: "Timeout" }).ok).toBe(false);
  });

  it("one line for each parameter of the kit and each bad value; a parameter with no row in README.md fails", () => {
    const r = {
      kit: ["tier", "seed"],
      readme: [{ name: "tier", example: "?tier=film" }],
      reads: { tier: clean({ info: info({ tier: "film", sceneTier: "film" }) }) },
      bad: [{ name: "tier", given: "ruogh", example: "?tier=ruogh", read: { notes: ["VR Poker: tier=ruogh is not usable; using rough."], used: "rough", errors: [] } }],
    };
    const lines = reviewLines(r);
    expect(lines.map((l: { state: string }) => l.state)).toEqual([PASS, FAIL, PASS]);
    expect(lines[0].name).toBe("`tier` works with the example in `README.md` (`?tier=film`)");
    expect(lines[1].words).toContain("no row with an example");
    expect(lines[2].name).toBe("a bad value is repaired with a console note (`?tier=ruogh`)");
    expect(lastLine(lines)).toBe("Review menu: FAIL, 1 of 3 lines not passed.");
    expect(lastLine([lines[0], lines[2]])).toBe("Review menu: PASS, 2 lines.");
  });

  it("with no bad value tried, no kit sentence, or a failed run, it is red", () => {
    expect(reviewLines({ kit: ["tier"], readme: [{ name: "tier", example: "?tier=film" }], reads: {}, bad: [] }).every((l: { state: string }) => l.state === FAIL)).toBe(true);
    expect(reviewLines({ kit: [], readme: [], reads: {}, bad: [] }).every((l: { state: string }) => l.state === FAIL)).toBe(true);
    expect(reviewLines({ failed: "no browser" })).toHaveLength(1);
    expect(reviewLines({ kit: ["tier"], readme: [{ name: "tier", example: "?seed=1" }], reads: {}, bad: [] })[0].words).toContain("does not set tier");
  });
});
