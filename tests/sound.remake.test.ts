import { describe, it, expect } from "vitest";
import fs from "node:fs";
// @ts-expect-error a plain module with no types
import { remakePrompt, remakeEntry, whereSoundsLie, judgeRemake, whatShips } from "../pipeline/sound/lib/remake.mjs";

const data = JSON.parse(fs.readFileSync("pipeline/sound/remake-words.json", "utf8"));
const sounds = JSON.parse(fs.readFileSync("sound/sounds.json", "utf8")).sounds;
const checks = JSON.parse(fs.readFileSync("config/showcase.json", "utf8")).elevenlabs.checks;

describe("a remake the manager answered for in writing (kit/addenda/009, section 6, M28; Decision B38)", () => {
  it("builds the prompt of glass.tip's remake: the row's own words with the manager's put in after the anchor, 353 characters", () => {
    const row = sounds.find((s: { id: string }) => s.id === "glass.tip");
    const entry = remakeEntry(data, "glass.tip", 1);
    const prompt = remakePrompt(row.prompt, entry);
    expect(prompt).toBe(
      "A whiskey tumbler knocked over on a felt table, the drink spilling, the glass rolling a short arc and stopping. It opens at once with the dull clunk of the thick glass landing on its side on the felt, then the spill, then the short roll to rest. The glass stays whole. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices.",
    );
    expect(prompt.length).toBe(353);
    expect(remakeEntry(data, "glass.tip", 2)).toBe(entry);
    expect(remakeEntry(data, "glass.tip", 3)).toBe(null);
    expect(remakeEntry(data, "beer.cap", 1)).toBe(null);
  });
  it("refuses when the anchor is not found exactly once, and when the length is not the one counted", () => {
    const entry = { anchor: "and stopping.", add: "More." };
    expect(() => remakePrompt("A glass rolling.", entry)).toThrow(/found 0 times/);
    expect(() => remakePrompt("Rolling and stopping. Rolling and stopping.", entry)).toThrow(/found 2 times/);
    expect(remakePrompt("Rolling and stopping. Dry.", entry)).toBe("Rolling and stopping. More. Dry.");
    expect(() => remakePrompt("Rolling and stopping. Dry.", { ...entry, characters: 353 })).toThrow(/not the 353/);
  });
  it("measures where the first sound and the loudest lie, and judges by the manager's four measures", () => {
    const rate = 48000;
    const mono = new Float32Array(rate * 4);
    const burst = (from: number, to: number, level: number) => {
      for (let i = Math.round(from * rate); i < Math.round(to * rate); i++) mono[i] = level * Math.sin((2 * Math.PI * 300 * i) / rate);
    };
    burst(0.1, 0.4, 0.9);
    burst(1.0, 2.5, 0.2);
    const where = whereSoundsLie(mono, rate, checks);
    expect(where.first).toBeCloseTo(0.1, 2);
    expect(where.loudest).toBeGreaterThanOrEqual(0.1);
    expect(where.loudest).toBeLessThan(0.4);
    const rule = data.remakes[0].judged;
    expect(judgeRemake({ machinePassed: true, where, naming: 1, described: 3 }, rule).pass).toBe(true);
    expect(judgeRemake({ machinePassed: true, where, naming: 2, described: 3 }, rule).pass).toBe(false);
    expect(judgeRemake({ machinePassed: false, where, naming: 0, described: 3 }, rule).pass).toBe(false);
    expect(judgeRemake({ machinePassed: true, where, naming: 0, described: 2 }, rule)).toMatchObject({ judged: false, pass: false });
    // The shape of the first takes: small sounds, then the loudest event after two seconds.
    const late = new Float32Array(rate * 4);
    for (let i = Math.round(2.57 * rate); i < Math.round(2.9 * rate); i++) late[i] = 0.9 * Math.sin((2 * Math.PI * 300 * i) / rate);
    const whereLate = whereSoundsLie(late, rate, checks);
    expect(whereLate.loudest).toBeGreaterThan(2.5);
    expect(judgeRemake({ machinePassed: true, where: whereLate, naming: 0, described: 3 }, rule).pass).toBe(false);
  });
  it("ships the remakes that pass and only them; the first takes when none passes or one is not judged yet", () => {
    const yes = { judged: true, pass: true };
    const no = { judged: true, pass: false };
    expect(whatShips([1, 2], { 1: yes, 2: yes }).ships).toEqual({ 1: "remake", 2: "remake" });
    expect(whatShips([1, 2], { 1: yes, 2: no }).ships).toEqual({ 1: "remake", 2: "nothing" });
    expect(whatShips([1, 2], { 1: no, 2: no })).toEqual({ ships: { 1: "first", 2: "first" }, state: "no remake passed" });
    expect(whatShips([1, 2], { 1: yes }).ships).toEqual({ 1: "first", 2: "first" });
    // The manager's later call M30: the remakes ship in place of the first takes, passed or not, once both are bought.
    const later = { call: "M30", what: "remakes" };
    expect(whatShips([1, 2], { 1: no, 2: no }, later).ships).toEqual({ 1: "remake", 2: "remake" });
    expect(whatShips([1, 2], { 1: no, 2: no }, later).state).toBe("the remakes ship by the manager's call M30");
    expect(whatShips([1, 2], { 1: no }, later).ships).toEqual({ 1: "first", 2: "first" });
    expect(data.remakes.find((r: { row: string }) => r.row === "glass.tip").ships.call).toBe("M30");
  });
});
