// tools/lib/men-read.mjs: what the page says of the men, read in a browser, against the files that were
// refused (B8065). Here its pure parts with MADE-UP answers: no page, no file, no wall-time wait.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { MEN, faultsOf, menBlocked } from "../tools/lib/men-read.mjs";

const built = { drawn: "built", why: "loaded", set: "rough" };
const fell = { drawn: "stand-in", why: "a built file was not found", set: null };
const status = (men: string[]) => ({ fellBack: men.map((man) => ({ man, why: "x" })) });

describe("the read of the men in a browser", () => {
  it("a blocked word names its man", () => {
    expect(MEN).toEqual(["Sal", "Vince", "Donnie"]);
    expect(menBlocked(["vince-body"])).toEqual(["Vince"]);
    expect(menBlocked(["donnie-head", "sal-body"])).toEqual(["Sal", "Donnie"]);
    expect(menBlocked([])).toEqual([]);
  });

  it("passes when all three are named built and nothing was refused", () => {
    expect(faultsOf({ Sal: built, Vince: built, Donnie: built }, status([]), [])).toEqual([]);
  });

  it("fails when a man is not named, as the page was when it named Sal alone", () => {
    const faults = faultsOf({ Sal: built }, status([]), []);
    expect(faults).toEqual(["the page does not name Vince in info().men", "the page does not name Donnie in info().men"]);
  });

  it("a refused file: passes only when that man is said to have fallen back with a reason, and no other", () => {
    expect(faultsOf({ Sal: built, Vince: fell, Donnie: built }, status(["vince"]), ["Vince"])).toEqual([]);
    expect(faultsOf({ Sal: built, Vince: built, Donnie: built }, status([]), ["Vince"])).toHaveLength(2);
    expect(faultsOf({ Sal: built, Vince: { ...fell, why: "" }, Donnie: built }, status(["vince"]), ["Vince"])).toEqual(["Vince fell back and the page gives no reason"]);
    expect(faultsOf({ Sal: fell, Vince: fell, Donnie: built }, status(["sal", "vince"]), ["Vince"])[0]).toContain("Sal's files were served");
    expect(faultsOf({ Sal: built, Vince: fell, Donnie: built }, null, ["Vince"])).toEqual(["the page gives no info().standInStatus"]);
  });
});
