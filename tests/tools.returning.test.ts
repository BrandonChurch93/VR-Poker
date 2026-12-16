// The rules tools/returning.mjs judges a returning visitor's page by (kit/09-QA-GAUNTLET.md, "The product": the
// browser closed and opened again; the storage removed or broken). No browser here.
import { describe, expect, it } from "vitest";
import { readMemory, writeMemory, firstNightMemory } from "../src/talk";
import { STORAGE_KEY } from "../src/core/storage";
// @ts-expect-error a plain module of tools/
import { CASES, caseNamed, storageScript, faultsOf, writeFaults, lineOf } from "../tools/lib/returning-plan.mjs";

const good = (c: { night: number; moment: string }) => ({ seated: true, night: c.night, firstLine: { lineId: "X.01", moment: c.moment, tick: 9 }, pageErrors: [] });

describe("the cases of a returning visitor", () => {
  it("each case's night is the one the game's own reader of the storage gives", () => {
    expect(CASES.length).toBe(7);
    for (const c of CASES) {
      const memory = c.storage === "plain" ? readMemory(c.text) : firstNightMemory();
      expect(memory.nightsPlayed + 1, c.name).toBe(c.night);
      expect(c.moment, c.name).toBe(memory.nightsPlayed === 0 ? "E1.m01" : memory.lastNightBust ? "B12.m06" : "E3.m01");
    }
    expect(caseNamed("second").text).toBe(writeMemory({ nightsPlayed: 1, lastNightBust: false, heard: [] }));
    expect(caseNamed("nobody")).toBeNull();
  });
  it("the script of a case puts its text under the game's key, or makes the storage throw", () => {
    const store = new Map<string, string>();
    const localStorage = { setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
    const run = (text: string) => new Function("localStorage", text)(localStorage);
    run(storageScript(STORAGE_KEY, caseNamed("second")));
    expect(readMemory(store.get(STORAGE_KEY)).nightsPlayed).toBe(1);
    run(storageScript(STORAGE_KEY, caseNamed("broken")));
    expect(store.get(STORAGE_KEY)).toBe("{not a memory");
    run(storageScript(STORAGE_KEY, caseNamed("first")));
    expect(store.has(STORAGE_KEY)).toBe(false);
    expect(storageScript(STORAGE_KEY, caseNamed("refusing"))).toContain("SecurityError");
    expect(storageScript(STORAGE_KEY, caseNamed("throwing"))).toContain("Storage.prototype");
  });
  it("a reading as the case says has no fault; each thing that differs is one fault", () => {
    for (const c of CASES) expect(faultsOf(c, good(c)), c.name).toEqual([]);
    const c = caseNamed("second");
    expect(faultsOf(c, { ...good(c), night: 1 })).toEqual(["second: the night is number 1, not 2"]);
    expect(faultsOf(c, { ...good(c), firstLine: { lineId: "E1.01", moment: "E1.m01", tick: 3 } })).toEqual(["second: the first line E1.01 is of moment E1.m01, not E3.m01"]);
    expect(faultsOf(c, { ...good(c), firstLine: null })).toEqual(["second: no line was said in the ticks read"]);
    expect(faultsOf(c, { ...good(c), seated: false })).toHaveLength(1);
    expect(faultsOf(c, { ...good(c), pageErrors: ["TypeError: x"] })).toEqual(["second: the page threw: TypeError: x"]);
    expect(lineOf(c, good(c), [])).toContain("night 2, first line X.01 of E3.m01 at tick 9, 0 page errors");
    expect(lineOf(c, { ...good(c), firstLine: null }, ["f"])).toContain("FAULT");
  });
  it("the written half: a night that did not end is no fault and no pass; an ended night must be kept and read again", () => {
    expect(writeFaults({ over: false, text: null, before: 0 }, null)).toEqual([]);
    const text = writeMemory({ nightsPlayed: 1, lastNightBust: true, heard: [] });
    expect(writeFaults({ over: true, text, before: 0 }, { night: 2 })).toEqual([]);
    expect(writeFaults({ over: true, text: null, before: 0 }, { night: 1 })).toEqual(["the night ended and the storage holds nothing under the game's key"]);
    expect(writeFaults({ over: true, text, before: 0 }, { night: 1 })).toEqual(["opened again, the night is number 1, not 2"]);
    expect(writeFaults({ over: true, text, before: 3 }, { night: 2 })).toEqual(["the kept memory counts 1 nights after night 4 ended"]);
    expect(writeFaults({ over: true, text, before: 0 }, null)).toEqual(["the page was not opened again"]);
  });
});
