// B2246 (2): The note under the picture holds no sentence about a stand-in unless the scene's own list of
// stand-ins is not empty, and names no unit by hand: "VR Poker, still being built." when standIns > 0, null when 0.
import { describe, expect, it } from "vitest";
import { builtUnits, manInfoOf, type ManInfo } from "../src/capture/meninfo";
import { buildNote } from "../src/capture/pagewords";

const STILL_BUILT = "VR Poker, still being built.";
const man = (drawn: ManInfo["drawn"]): ManInfo => ({ drawn, why: "", set: drawn === "built" ? "film" : null });

describe("the note under the picture (B2246 (2))", () => {
  it("holds no sentence about a stand-in when the scene's own list of stand-ins is empty", () => {
    expect(buildNote([], 0)).toBeNull();
    expect(buildNote(["sal"], 0)).toBeNull();
    expect(buildNote(["sal", "vince", "donnie", "room", "table", "hands", "shop"], 0)).toBeNull();
  });

  it("prints only 'VR Poker, still being built.' when stand-ins remain, naming no unit by hand and making no stand-in claim", () => {
    for (const built of [
      [],
      builtUnits(null),
      builtUnits({ Sal: man("not built yet") }),
      builtUnits({ Sal: man("built") }),
      ["sal", "vince"],
      ["sal", "vince", "donnie", "room", "table", "hands", "shop"],
      ["nobody"],
    ]) {
      const note = buildNote(built, 1);
      expect(note).toBe(STILL_BUILT);
      expect(note).not.toMatch(/Sal|Vince|Donnie|room|table|hands|buy menu|stand-in|Phase|\d/i);
    }
    expect(buildNote(["sal"], 40)).toBe(STILL_BUILT);
  });

  it("builtUnits still excludes a man whose files fell back to the stand-in", () => {
    const sceneBuilt = { drawn: "built" as const, why: "", man: { root: { userData: { set: "film" } } } };
    const late = manInfoOf(sceneBuilt as never, { drawn: "stand-in", why: "his built files did not come within 30 seconds (B208): the stand-in is drawn" });
    expect(late.drawn).toBe("stand-in");
    expect(builtUnits({ Sal: late })).toEqual([]);
    expect(builtUnits({ Sal: man("stand-in") })).toEqual([]);
    expect(builtUnits({ Sal: manInfoOf(sceneBuilt as never, { drawn: "given", why: "" }) })).toEqual(["sal"]);
  });
});
