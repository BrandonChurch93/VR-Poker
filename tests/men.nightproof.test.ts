import { describe, expect, it } from "vitest";
import { checkReading, MEN, mergeNights, readNightProof } from "../src/scenes/men/nightproof.tool";
import saved from "../src/scenes/men/drawnnight.rows.json";

const commit = "a".repeat(40), at = "Dec 16, 2026, 8:25 AM MT";
const valid = [
  "NIGHT\tnight.first\t1987\t4\ttrue",
  ...MEN.flatMap(man => [
    `DRAWN\t${man}\t${man.toLowerCase()}.action.idle-at-the-table.1\t4`,
    `ACTION\t${man}\tidle\t4`,
  ]),
].join("\n");
const merge = (...logs: string[]) => mergeNights(logs.map((text, i) => ({ file: `${i}.log`, text })), commit, at);

describe("whole-night evidence", () => {
  it("checks the stored counts as well as the raw logs", () => {
    expect(readNightProof(saved).nights.length).toBeGreaterThan(0);
    const other = valid.replace("night.first", "night.later").replace("idle-at-the-table.1", "idle-at-the-table.2");
    const proof = merge(valid, other.replaceAll("\n", "\r\n"));
    expect(proof.drawn.Sal["sal.action.idle-at-the-table.1"]).toEqual([4, 0]);
    expect(proof.drawn.Sal["sal.action.idle-at-the-table.2"]).toEqual([0, 4]);
    expect(proof.actions.Donnie.idle).toEqual([4, 4]);
    expect(readNightProof(JSON.parse(JSON.stringify(proof)), commit)).toEqual(proof);
  });
  it("does not turn partial or duplicated play into a whole run", () => {
    expect(() => merge()).toThrow();
    expect(() => merge(valid, valid)).toThrow(/duplicate night/);
    expect(() => merge(valid + "\n" + valid)).toThrow(/duplicate/);
    expect(() => merge(valid.split("\n").slice(1).join("\n"))).toThrow();
    expect(() => merge(valid.replace("true", "false"))).toThrow();
    expect(() => merge(valid.split("\n").slice(0, -1).join("\n"))).toThrow(/Donnie actions/);
    expect(() => merge(valid.replace("Sal\tidle\t4", "Sal\tidle\t3").replace("Vince\tidle\t4", "Vince\tidle\t5"))).toThrow(/Sal actions/);
    expect(() => merge(valid.replace(".1\t4", ".1\t3"))).toThrow(/Sal drawn/);
    for (const row of ["ACTION\tSal\tidle\t4", "DRAWN\tSal\tsal.action.idle-at-the-table.1\t4",
      "DRAWN\tSal\tunknown\t4", "ACTION\tSal\tknock\t1\t2", "ERROR", "ACTION\tSal\tknock\t0"]) {
      expect(() => merge(valid + "\n" + row)).toThrow();
    }
  });
  it("accepts only well formed rows, known keys and entire night presets", () => {
    for (const [was, bad] of [
      ["Sal", "You"], ["Sal", "__proto__"], ["sal.action", "vince.action"],
      ["Sal\tidle", "Sal\tconstructor"], ["Sal\tidle", "Sal\t"], ["night.first", "hand.ante"],
      ["1987", ""], ["1987", "-1"], ["1987", "1.4"], ["1987", "0x08"], ["1987", "4294967296"],
      ["4\ttrue", "0\ttrue"], ["4\ttrue", "4.2\ttrue"], ["4\ttrue", "4\ttrue\tbad"],
      ["idle\t4", "idle\t4e0"], ["idle\t4", "idle\t-1"], ["idle\t4", "idle\tNaN"],
    ]) expect(() => merge(valid.replace(was, bad)), bad).toThrow();
  });
  it("rechecks width, numbers, keys and revision after serialization", () => {
    expect(() => readNightProof(merge(valid), "b".repeat(40))).toThrow(/another commit/);
    for (const counts of [[], [0], [4, 0], [3], [-1], [4.2], [NaN], [Infinity], ["4"], [null]]) {
      const p = merge(valid);
      Object.assign(p.actions.Vince, { idle: counts });
      expect(() => readNightProof(p)).toThrow();
    }
    const p = merge(valid);
    p.drawn.Donnie["vince.action.idle-at-the-table.1"] = [4];
    expect(() => readNightProof(p)).toThrow(/unknown/);
    expect(() => readNightProof({ ...p, nights: [] })).toThrow(/no nights/);
    expect(() => readNightProof({ ...p, nights: [{ ...p.nights[0], over: "true" }] })).toThrow(/incomplete/);
  });
  it("never attributes a reading to an unknown revision or an impossible date", () => {
    for (const value of ["", "f5f23f3", "q".repeat(40)]) expect(() => checkReading(value, at)).toThrow();
    for (const value of ["UNKNOWN", "Dec 16, 2026, 8:80 AM MT", "Feb 29, 2026, 12:00 PM MT", "Apr 31, 2026, 6:30 PM MT"])
      expect(() => checkReading(commit, value)).toThrow();
    expect(() => checkReading(commit, "Feb 29, 2028, 12:00 PM MT")).not.toThrow();
  });
});
