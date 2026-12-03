// The first line of the note under the picture says what is drawn, from the page's own state (the manager's
// call M53, Dec 2, 2026; B208). The sentences below are the manager's own, written out here letter for letter;
// the build writes no sentence of its own (M45).
import { describe, expect, it } from "vitest";
import { builtUnits, manInfoOf, type ManInfo } from "../src/capture/meninfo";
import { buildNote } from "../src/capture/pagewords";
import { copy } from "../src/copy";
import { config } from "../src/core/config";

const TODAY = "VR Poker: Phase 2. The whole game on plain stand-in shapes.";
const man = (drawn: ManInfo["drawn"]): ManInfo => ({ drawn, why: "", set: drawn === "built" ? "film" : null });

describe("the note under the picture says what is drawn (M53)", () => {
  it("nothing built is drawn: today's sentence, unchanged", () => {
    expect(buildNote([], 40)).toBe(TODAY);
    expect(buildNote(builtUnits(null), 40)).toBe(TODAY);
    expect(buildNote(builtUnits({ Sal: man("not built yet") }), 40)).toBe(TODAY);
  });

  it("Sal is built and drawn beside stand-ins: the manager's sentence, word for word", () => {
    expect(buildNote(builtUnits({ Sal: man("built") }), 40)).toBe("VR Poker, still being built. Sal is built but not finished; everything else is a plain stand-in shape.");
  });

  it("two are joined by \"and\", more by commas and \"and\", with \"are\" for \"is\"", () => {
    expect(buildNote(["sal", "vince"], 1)).toBe("VR Poker, still being built. Sal and Vince are built but not finished; everything else is a plain stand-in shape.");
    expect(buildNote(["sal", "vince", "donnie"], 1)).toBe("VR Poker, still being built. Sal, Vince and Donnie are built but not finished; everything else is a plain stand-in shape.");
    expect(buildNote(["sal", "room", "table", "hands", "shop"], 1)).toBe(
      "VR Poker, still being built. Sal, the room, the table, your hands and the buy menu are built but not finished; everything else is a plain stand-in shape.",
    );
  });

  it("the names come in the manager's order whatever order the page gives them in, and a sentence begins with a capital", () => {
    expect(buildNote(["shop", "hands", "table", "room", "donnie", "vince", "sal"], 1)).toBe(
      "VR Poker, still being built. Sal, Vince, Donnie, the room, the table, your hands and the buy menu are built but not finished; everything else is a plain stand-in shape.",
    );
    expect(buildNote(["table", "room"], 1)).toBe("VR Poker, still being built. The room and the table are built but not finished; everything else is a plain stand-in shape.");
  });

  it("a name that is plural by itself takes \"are\" also where it stands alone, with the sentence's capital (the manager, Dec 2, 2026, 2:36 PM MT)", () => {
    expect(buildNote(["hands"], 1)).toBe("VR Poker, still being built. Your hands are built but not finished; everything else is a plain stand-in shape.");
    // Every other name alone keeps "is".
    for (const [unit, name] of copy.seated.units) {
      if (unit === "hands") continue;
      expect(buildNote([unit], 1)).toBe(`VR Poker, still being built. ${name[0].toUpperCase()}${name.slice(1)} is built but not finished; everything else is a plain stand-in shape.`);
    }
    // The plural names are units of the kit.
    for (const unit of copy.seated.plural) expect(Object.keys(config.units)).toContain(unit);
  });

  it("the names are the kit's units, every one and no other", () => {
    expect(copy.seated.units.map(([unit]) => unit).sort()).toEqual(Object.keys(config.units).sort());
    expect(copy.seated.units.map(([, name]) => name)).toEqual(["Sal", "Vince", "Donnie", "the room", "the table", "your hands", "the buy menu"]);
    // A name that is no unit is not named.
    expect(buildNote(["nobody"], 3)).toBe(TODAY);
  });

  it("no stand-in is drawn: no note", () => {
    expect(buildNote([], 0)).toBeNull();
    expect(buildNote(["sal", "vince", "donnie", "room", "table", "hands", "shop"], 0)).toBeNull();
  });

  it("a man whose files fell back to the stand-in is not named as built", () => {
    const sceneBuilt = { drawn: "built" as const, why: "", man: { root: { userData: { set: "film" } } } };
    // The scene gave its built man, and the puppet drew the stand-in because the files came too late (B208).
    const late = manInfoOf(sceneBuilt as never, { drawn: "stand-in", why: "his built files did not come within 30 seconds (B208): the stand-in is drawn" });
    expect(late.drawn).toBe("stand-in");
    expect(buildNote(builtUnits({ Sal: late }), 40)).toBe(TODAY);
    // The scene itself fell back (a file missing or wrong).
    expect(buildNote(builtUnits({ Sal: man("stand-in") }), 40)).toBe(TODAY);
    // And the same scene with the puppet's word "given" is named.
    expect(buildNote(builtUnits({ Sal: manInfoOf(sceneBuilt as never, { drawn: "given", why: "" }) }), 40)).toMatch(/^VR Poker, still being built\. Sal is built but not finished;/);
  });

  it("the second form holds no phase number", () => {
    expect(copy.seated.builtNote("Sal", false)).not.toMatch(/Phase|\d/);
  });
});
