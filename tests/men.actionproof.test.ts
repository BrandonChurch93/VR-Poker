import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { passedCases, responseProofs, salProofs, ticksFor, voiceProof, type Evidence } from "../src/scenes/men/actionproof.tool";
import { readNightProof } from "../src/scenes/men/nightproof.tool";
import { advance, loadActor, readBody } from "../src/scenes/men/partsrows.tool";
import saved from "../src/scenes/men/drawnnight.rows.json";

const at = "Dec 16, 2026, 8:35 AM MT", commit = "a".repeat(40);
const rowId = "sal.action.call-the-ante", root = "src/scenes/sal/built/";
const raw = (file: string) => readFileSync(file);
const suite = "Two acts and 55 answers at the table (rough)";
const title = "keeps all 57 IDs even after the parts register changes";
const file = "men.57-runtime";
const result = (status: string, test = title, group = suite) => ({
  title: test, ancestorTitles: [group], status, fullName: group + " " + test, duration: 7, failureMessages: [] as string[],
});
const report = () => ({
  success: true, numFailedTests: 0, numFailedTestSuites: 0, numPassedTests: 1, numTotalTests: 3,
  testResults: [{ name: "/game/tests/" + file + ".test.ts", status: "passed",
    assertionResults: [result("passed"), result("skipped", "filtered"), result("todo", "not built")] }],
});

describe("only measured actions move in the register", () => {
  it("requires the exact passing test in its own file and tier; ignored, todo or similarly named tests never stand in", () => {
    const passed = passedCases([report()]);
    passed(file, title, suite);
    expect(() => passed(file, title, suite.replace("rough", "film"))).toThrow(/missing pass/);
    expect(() => passed("lookalike", title)).toThrow();
    expect(() => passed(file, "filtered")).toThrow();
    expect(() => passed(file, "not built")).toThrow();
    expect(() => responseProofs(passed)).toThrow(/film/);
    expect(() => salProofs(passed, readNightProof(saved))).toThrow(/men.salante/);
    expect(() => voiceProof("F1.26", passed, raw)).toThrow(/faces.wordless/);
    expect(() => passedCases([report(), report()])).toThrow(/duplicate/);
  });

  it("rejects failed, partial, unreadable or inconsistent reports, even with a passing test", () => {
    for (const broken of [{success:false}, {numFailedTests:1}, {numFailedTestSuites:1}, {numTotalTests:4}, {numPassedTests:0}]) {
      expect(() => passedCases([{...report(), ...broken}])).toThrow();
    }
    for (const broken of [{failureMessages:["bad"]}, {status:"failed"}, {fullName:"wrong"}, {duration:-1}]) {
      const r = report();
      Object.assign(r.testResults[0].assertionResults[0], broken);
      expect(() => passedCases([r])).toThrow();
    }
    const r = report();
    r.testResults[0].name = "/not-tests/" + file + ".test.ts";
    expect(() => passedCases([r])).toThrow();
  });

  it("accepts no unplayed variant, no missing record and no wordless stand-in", () => {
    const proof = structuredClone(readNightProof(saved));
    const action = Object.keys(proof.drawn.Sal)[0];
    expect(ticksFor(proof, [action])).toContain(action);
    proof.drawn.Sal[action].fill(0);
    expect(() => ticksFor(proof, [action])).toThrow(/no playback/);
    expect(() => ticksFor(proof, ["sal.invented"])).toThrow(/no playback/);
    const ok = () => {};
    expect(voiceProof("F1.24", ok, raw).part).toBe("vince.performance.F1.24");
    expect(() => voiceProof("F1.24", ok, f => f.endsWith(".ogg") ? Buffer.alloc(500) : raw(f))).toThrow(/voice/);
    expect(() => voiceProof("F1.26", ok, f => f.endsWith("F1.26.json") && f.includes("/faces/")
      ? raw(f.replace("26.", "24.")) : raw(f))).toThrow(/face or timing/);
    expect(() => voiceProof("F1.24", ok, f => f.endsWith("voice/F1.24.json") ? Buffer.concat([raw(f), Buffer.from("\n")]) : raw(f))).toThrow(/timing/);
  });

  it("requires real skins, distinct motion, both tiers and the built drawer in the running game", () => {
    const actor = loadActor("Vince");
    const body = actor.files[0];
    const b = raw(body);
    expect(() => readBody(b.subarray(0, 700), body)).toThrow(/not a GLB/);
    expect(() => loadActor("Vince", f => f.endsWith("shipped.ts") ? Buffer.from(raw(f).toString().replace("= true;", "= false;")) : raw(f))).toThrow(/drawer/);
    expect(() => loadActor("Vince", f => f.endsWith("/index.ts") ? Buffer.from("// drawer: builtVince()") : raw(f))).toThrow(/drawer/);
    expect(() => loadActor("Vince", f => f.endsWith(".film.glb") ? raw(f.replace("vince-body", "donnie-body")) : raw(f))).toThrow(/differs/);
    for (const [before, after] of [["JOINTS_0","OTHER__0"], ["WEIGHTS_0","OTHER___0"], ['"channels":','"noMotion":']]) {
      const copy = Buffer.from(b);
      const where = copy.indexOf(before);
      expect(where).toBeGreaterThan(0);
      copy.write(after, where);
      expect(() => readBody(copy, body)).toThrow(/missing bound skin|duplicate or empty clip/);
    }
  });

  it("keeps old files, hashes, history and built rows; rejects mismatched units, variants, flags and evidence", () => {
    const id = rowId;
    const row = { id, unit: "sal", group: "action", state: "stand-in", what: "Sal: call the ante (at least 3 performances)",
      files: [root + "seconds.json"], standInHash: "0".repeat(64), history: [{state:"stand-in", at, by:"test"}] };
    const built = JSON.stringify({ id: "sal.other", state: "built" });
    const input = "[\n  " + JSON.stringify(row) + ",\n  " + built + "\n]\n";
    const e: Evidence = { part:id, clips:[1,2,3].map(i=>id+"."+i), files:[root+"played.ts"], note:"MEASURED in a fixture" };
    const actors = { sal: {names:new Set(e.clips), files:[root+"index.ts"]} };
    const apply = (p = e, flags: {id:string;file:string;line:number}[] = [], text = input) =>
      advance(text, new Map([[id, p]]), at, commit, actors, flags);
    const changed = apply();
    expect(changed.added).toEqual([id]);
    const updated = JSON.parse(changed.text)[0];
    expect(updated.standInHash).toEqual(row.standInHash);
    expect(updated.files).toEqual([root+"index.ts", root+"played.ts", root+"seconds.json"]);
    expect(updated.history.slice(0, -1)).toEqual(row.history);
    expect(updated.history.at(-1)).toMatchObject({state:"built", at, commit, note:e.note});
    expect(changed.text.endsWith("  " + built + "\n]\n")).toBe(true);
    expect(apply(e, [], changed.text)).toEqual({added:[],text:changed.text});
    expect(() => apply({ ...e, part:"sal.action.other" })).toThrow(/different action/);
    expect(() => apply({ ...e, clips:[e.clips[0],e.clips[0],e.clips[1]] })).toThrow(/missing variants/);
    expect(() => apply({ ...e, clips:[...e.clips, "vince.other"] })).toThrow(/missing vince/);
    expect(() => apply({ ...e, note:"STATED not measured" })).toThrow();
    expect(() => apply(e, [{id,file:"src/scenes/sal/index.ts",line:1}])).toThrow(/flagged/);
    expect(() => apply(e, [], input.replace('"unit":"sal"', '"unit":"vince"'))).toThrow();
    expect(() => apply(e, [], input.replace(id,"sal.other"))).toThrow(/missing row/);
  });
});
