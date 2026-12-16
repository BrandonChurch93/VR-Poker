// WHAT THE PAGE SAYS IS BUILT AND WHAT IS STILL A STAND-IN (the lead's ruling B8065; src/capture/meninfo.ts,
// src/capture/api.ts, tools/lib/facts.mjs). All three men are read from their own scenes; the count of
// stand-ins is the register's own (parts/PARTS.json, counted by the build) with the page's flags, and no
// count or name is written by hand. The states of the men are MADE UP here: no built file is on this machine.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { builtUnits, manInfoOf, registerOf, standInStatusOf, standInUnitsOf, type ManInfo, type RegisterFacts, type SceneState } from "../src/capture/meninfo";
import { builtState as salState } from "../src/scenes/sal/built";
import { builtState as vinceState } from "../src/scenes/vince/built";
import { builtDonnieState } from "../src/scenes/donnie/built";
import { menDrawn } from "../src/scenes/sal/puppet/limit";
// @ts-expect-error plain JavaScript helper shared with the tools
import { pageFacts, registerFacts } from "../tools/lib/facts.mjs";

const UNITS = Object.keys(config.units);
const built = (): ManInfo => ({ drawn: "built", why: "loaded", set: "rough" });
const fell = (why: string): ManInfo => ({ drawn: "stand-in", why, set: null });
const REGISTER: RegisterFacts = { rows: 10, standIn: 3, byUnit: { sal: 1, sound: 2 }, ids: ["sal.action.sip", "sound.voice.a", "sound.voice.b"] };

describe("the men of info().men: all three, each from his own scene (B8065)", () => {
  it("each man's scene gives a state of the shape that is read, and the puppet has a word for each", () => {
    for (const [man, state] of [["Sal", salState()], ["Vince", vinceState()], ["Donnie", builtDonnieState()]] as const) {
      const scene: SceneState = state;
      expect(["not built yet", "stand-in", "built"]).toContain(scene.drawn);
      expect(typeof scene.why).toBe("string");
      expect(["not built yet", "stand-in", "built"]).toContain(manInfoOf(scene, menDrawn(man)).drawn);
    }
  });

  it("the page reads all three scenes where the game's scene is built, not Sal alone", () => {
    const src = readFileSync(resolve("src/capture/api.ts"), "utf8");
    expect(src).toContain('Sal: manInfoOf(builtState(), menDrawn("Sal"))');
    expect(src).toContain('Vince: manInfoOf(builtVinceState(), menDrawn("Vince"))');
    expect(src).toContain('Donnie: manInfoOf(builtDonnieState(), menDrawn("Donnie"))');
  });

  it("built names every man drawn from his files; a man whose files fell back is not among them and is a stand-in unit", () => {
    const men = { Sal: built(), Vince: fell("404 vince-body.rough.glb"), Donnie: built() };
    expect(builtUnits(men)).toEqual(["sal", "donnie"]);
    expect(standInUnitsOf({ units: UNITS, hasGameScene: true, men, standInSystems: [] })).toEqual(["vince"]);
    expect(builtUnits({ Sal: built(), Vince: built(), Donnie: built() })).toEqual(["sal", "vince", "donnie"]);
  });
});

describe("what is still a stand-in: the register's totals and the page's flags (B8065)", () => {
  it("the build counts the register itself: its rows, its stand-in rows, by unit and by id", () => {
    const parts = JSON.parse(readFileSync(resolve("parts/PARTS.json"), "utf8")) as { rows: { id: string; unit: string; state: string }[] };
    const standIns = parts.rows.filter((r) => r.state === "stand-in");
    const facts = registerFacts() as RegisterFacts;
    expect(facts.rows).toBe(parts.rows.length);
    expect(facts.standIn).toBe(standIns.length);
    expect(facts.ids).toEqual(standIns.map((r) => r.id).sort());
    expect(Object.values(facts.byUnit).reduce((a, b) => a + b, 0)).toBe(standIns.length);
    for (const [unit, n] of Object.entries(facts.byUnit)) expect(n).toBe(standIns.filter((r) => r.unit === unit).length);
    // the page is given the same count, and reads it back whole
    expect(registerOf(pageFacts())).toEqual(facts);
  });

  it("a made-up register is counted the same way; a file that is not a register gives null", () => {
    const made = { rows: [{ id: "b.two", unit: "b", state: "stand-in" }, { id: "a.one", unit: "a", state: "built" }, { id: "b.one", unit: "b", state: "stand-in" }] };
    expect(registerFacts(made)).toEqual({ rows: 3, standIn: 2, byUnit: { b: 2 }, ids: ["b.one", "b.two"] });
    expect(registerFacts({})).toBe(null);
    expect(registerOf({})).toBe(null);
    expect(registerOf({ register: { rows: 3 } })).toBe(null);
    expect(registerOf(null)).toBe(null);
  });

  it("the total is the register's stand-in rows and the flags together, an id counted once", () => {
    const s = standInStatusOf({ units: UNITS, register: REGISTER, flagged: ["sal.action.sip", "hands.grip.cigar", "hands.grip.cigar"], men: { Sal: built(), Vince: built(), Donnie: built() } });
    expect(s.total).toBe(4);
    expect(s.flagged).toEqual(["hands.grip.cigar", "sal.action.sip"]);
    expect(s.flaggedNotInRegister).toEqual(["hands.grip.cigar"]);
    expect(s.units).toEqual([...UNITS.filter((u) => u === "sal" || u === "hands"), "sound"]);
    expect([s.registerKnown, s.registerRows, s.registerStandIns, s.continuing]).toEqual([true, 10, 3, true]);
    expect(s.fellBack).toEqual([]);
  });

  it("nothing flagged on the page does not end it: the register's rows still stand", () => {
    const s = standInStatusOf({ units: UNITS, register: REGISTER, flagged: [], men: { Sal: built(), Vince: built(), Donnie: built() } });
    expect([s.total, s.continuing]).toEqual([3, true]);
  });

  it("it ends only when the register holds no stand-in row, the page flagged none and no man fell back", () => {
    const none: RegisterFacts = { rows: 10, standIn: 0, byUnit: {}, ids: [] };
    const men = { Sal: built(), Vince: built(), Donnie: built() };
    expect(standInStatusOf({ units: UNITS, register: none, flagged: [], men })).toMatchObject({ total: 0, continuing: false, units: [] });
    expect(standInStatusOf({ units: UNITS, register: none, flagged: ["vince.action.sip"], men })).toMatchObject({ total: 1, continuing: true, units: ["vince"], flaggedNotInRegister: ["vince.action.sip"] });
    const back = standInStatusOf({ units: UNITS, register: none, flagged: [], men: { ...men, Donnie: fell("his built files did not come within 30 seconds") } });
    expect(back).toMatchObject({ total: 0, continuing: true, units: ["donnie"], fellBack: [{ man: "donnie", why: "his built files did not come within 30 seconds" }] });
  });

  it("with no register in the build the total is the flags alone, and it says the register is not known", () => {
    const s = standInStatusOf({ units: UNITS, register: null, flagged: ["hands.controllers"], men: null });
    expect(s).toMatchObject({ registerKnown: false, registerRows: null, registerStandIns: null, total: 1, flaggedNotInRegister: [], continuing: true, units: ["hands"] });
  });

  it("a count of 0 does not end it where a man fell back or the build had no register (B8068)", () => {
    const men = { Sal: built(), Vince: built(), Donnie: built() };
    const none: RegisterFacts = { rows: 10, standIn: 0, byUnit: {}, ids: [] };
    expect(standInStatusOf({ units: UNITS, register: null, flagged: [], men })).toMatchObject({ total: 0, registerKnown: false, continuing: true });
    expect(standInStatusOf({ units: UNITS, register: none, flagged: [], men: { ...men, Sal: fell("404 sal-head.rough.glb") } })).toMatchObject({ total: 0, continuing: true });
    expect(standInStatusOf({ units: UNITS, register: none, flagged: [], men })).toMatchObject({ total: 0, continuing: false });
  });

  it("the page's drawn() carries the same word, so the note under the picture can be held by it", () => {
    const src = readFileSync(resolve("src/capture/api.ts"), "utf8");
    expect(src).toContain("standIns: status.total, registerKnown: status.registerKnown, continuing: status.continuing");
    expect(src).toContain("const register = registerOf(facts);");
  });

  it("no count of stand-ins and no unit's name is written by hand where the page reports them", () => {
    const src = readFileSync(resolve("src/capture/meninfo.ts"), "utf8");
    const body = src.slice(src.indexOf("export const standInStatusOf"));
    expect(body).not.toMatch(/"(sal|vince|donnie|room|table|hands|shop|sound|code|moves)"/);
    expect(body).not.toMatch(/\b(?!0\b|1\b)\d{2,}\b/);
  });
});
