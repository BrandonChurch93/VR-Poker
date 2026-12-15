// The lines of tools/keyboardpass.mjs (kit/09-QA-GAUNTLET.md, row 17): "The page by keyboard only | Every
// control reached and worked; each has an accessible name and shows focus; no surface pure black or pure
// white; no em dash or exclamation point in `src/copy.ts`". The pass itself needs a browser.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of tools/
import { keyboardLines, lastLine, copyFaults, stringsOf, ringShown, PASS, FAIL } from "../tools/lib/keyboardpass-plan.mjs";
import { copy } from "../src/copy";

type Line = { state: string; name: string; words: string };
const ring = { style: "solid", width: "3px", colour: "rgb(240, 200, 120)" };
const good = (over: Record<string, unknown> = {}) => ({
  first: {
    controls: [
      { id: "sit", name: "Sit down at the table and start the night" },
      { id: "how-open", name: "How to play" },
      { id: "credits-open", name: "Credits" },
    ],
    tabbed: [
      { id: "sit", name: "Sit down at the table and start the night", ring },
      { id: "how-open", name: "How to play", ring },
      { id: "credits-open", name: "Credits", ring },
    ],
  },
  dialogs: [
    { opener: "how-open", key: "Enter", opened: true, focusInside: true, controls: [{ id: "how-close", name: "Close", ring }], closedBy: "Escape", closed: true, focusBack: true },
    { opener: "credits-open", key: "Space", opened: true, focusInside: true, controls: [{ id: "close", name: "Close", ring }], closedBy: "Enter on its Close", closed: true, focusBack: true },
  ],
  sit: { key: "Enter", seated: true, state: "seated", canvasShown: true, controls: [] },
  seat: { helpOpen: true, left: true, reason: "left", stateAfter: "first", focusAfter: "sit", sitShown: true },
  pure: [
    { where: "the first view", found: [] },
    { where: "the seated page", found: [] },
  ],
  copy: [],
  copyStrings: 120,
  errors: [],
  ...over,
});
const lines = (over: Record<string, unknown> = {}): Line[] => keyboardLines(good(over));
const named = (l: Line[], name: string) => l.find((x) => x.name === name)!;

describe("the page by keyboard only, by the words of the gauntlet's row 17", () => {
  it("six lines in the row's own words, all PASS when the pass was clean", () => {
    const l = lines();
    expect(l.map((x) => x.name)).toEqual(["every control reached", "every control worked", "each has an accessible name", "each shows focus", "no surface pure black or pure white", "no em dash or exclamation point in `src/copy.ts`"]);
    expect(l.every((x) => x.state === PASS)).toBe(true);
    expect(lastLine(l)).toBe("Keyboard pass: PASS, 6 lines.");
  });
  it("a control that Tab does not reach, or a card with the focus outside it, fails", () => {
    const g = good();
    expect(named(lines({ first: { ...g.first, tabbed: g.first.tabbed.slice(0, 2) } }), "every control reached").words).toMatch(/Tab did not reach credits-open/);
    expect(named(lines({ dialogs: [{ ...g.dialogs[0], focusInside: false }, g.dialogs[1]] }), "every control reached").state).toBe(FAIL);
    expect(named(lines({ dialogs: [{ ...g.dialogs[0], controls: [] }, g.dialogs[1]] }), "every control reached").state).toBe(FAIL);
    expect(named(lines({ first: { controls: [], tabbed: [] } }), "every control reached").state).toBe(FAIL);
  });
  it("a card that does not open, does not close, or loses the focus fails; so does a seat not taken, a help not opened, a table not left", () => {
    const g = good();
    const worked = (over: Record<string, unknown>) => named(lines(over), "every control worked");
    expect(worked({ dialogs: [{ ...g.dialogs[0], opened: false }, g.dialogs[1]] }).words).toMatch(/Enter on how-open did not open it/);
    expect(worked({ dialogs: [g.dialogs[0], { ...g.dialogs[1], closed: false }] }).words).toMatch(/Enter on its Close did not close credits-open/);
    expect(worked({ dialogs: [{ ...g.dialogs[0], focusBack: false }, g.dialogs[1]] }).state).toBe(FAIL);
    expect(worked({ dialogs: [g.dialogs[0]] }).words).toMatch(/1 of the two cards/);
    expect(worked({ sit: { ...g.sit, seated: false } }).words).toMatch(/did not seat the player/);
    expect(worked({ seat: { ...g.seat, helpOpen: false } }).words).toMatch(/did not open the help/);
    expect(worked({ seat: { ...g.seat, left: false } }).words).toMatch(/did not leave the table/);
    expect(worked({ seat: { ...g.seat, focusAfter: "how-open" } }).words).toMatch(/not on "Sit down"/);
    expect(worked({ seat: null }).state).toBe(FAIL);
    expect(worked({ errors: ["boom"] }).words).toMatch(/1 page errors: boom/);
  });
  it("a control with no name fails; a control with no ring fails", () => {
    const g = good();
    const nameless = { ...g.first, tabbed: [{ id: "sit", name: "", ring }, ...g.first.tabbed.slice(1)] };
    expect(named(lines({ first: nameless }), "each has an accessible name").words).toMatch(/no name on sit/);
    const dull = { ...g.first, tabbed: [{ id: "sit", name: "Sit down", ring: { style: "none", width: "0px", colour: "" } }, ...g.first.tabbed.slice(1)] };
    expect(named(lines({ first: dull }), "each shows focus").words).toMatch(/no focus ring .* on sit/);
    expect(ringShown({ style: "solid", width: "1px" })).toBe(false);
    expect(ringShown({ style: "solid", width: "2px" })).toBe(true);
    expect(ringShown(null)).toBe(false);
  });
  it("a pure black or pure white surface anywhere fails, and a pass that read no surface is not PASS", () => {
    expect(named(lines({ pure: [{ where: "the first view", found: ["button#sit color rgb(255, 255, 255)"] }] }), "no surface pure black or pure white").words).toMatch(/the first view: button#sit color rgb\(255, 255, 255\)/);
    expect(named(lines({ pure: [] }), "no surface pure black or pure white").state).toBe(FAIL);
  });
  it("an em dash or an exclamation point in the page's words is found; the game's own copy has neither", () => {
    expect(copyFaults({ a: { b: ["fine", "no \u2014 dash"] }, c: "Hello!" })).toEqual(["an em dash in copy.a.b[1]", "an exclamation point in copy.c"]);
    expect(copyFaults({ a: "fine" }, "// a comment \u2014 with a dash")).toEqual(["1 em dashes in the file's own text"]);
    expect(stringsOf({ a: "x", b: [1, "y"], c: { d: "z" } }).map((s: { path: string }) => s.path)).toEqual(["copy.a", "copy.b[1]", "copy.c.d"]);
    expect(copyFaults(copy, readFileSync("src/copy.ts", "utf8"))).toEqual([]);
    expect(named(lines({ copy: ["an em dash in copy.title"] }), "no em dash or exclamation point in `src/copy.ts`").state).toBe(FAIL);
    expect(named(lines({ copy: undefined }), "no em dash or exclamation point in `src/copy.ts`").state).toBe(FAIL);
  });
  it("a run that failed is one FAIL line", () => {
    const l: Line[] = keyboardLines({ failed: "the page did not load" });
    expect(l).toEqual([{ state: FAIL, name: "every control reached", words: "the run failed: the page did not load" }]);
    expect(lastLine(l)).toBe("Keyboard pass: FAIL, 1 of 1 lines not passed.");
  });
});
