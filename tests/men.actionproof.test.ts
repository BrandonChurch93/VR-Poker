import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { liveSalProof, passedCases, responseProofs, salProofs, ticksFor, voiceProof, type Evidence } from "../src/scenes/men/actionproof.tool";
import { readNightProof } from "../src/scenes/men/nightproof.tool";
import { advance, livePartArg, loadActor, readBody } from "../src/scenes/men/partsrows.tool";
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

type Case = { file: string; title: string; suite: string; status: string };
const liveReport = (cases: Case[]) => ({
  ...report(), numPassedTests: cases.filter(c => c.status === "passed").length, numTotalTests: cases.length,
  testResults: [...new Set(cases.map(c => c.file))].map(file => ({
    name: "/game/tests/" + file + ".test.ts", status: "passed",
    assertionResults: cases.filter(c => c.file === file).map(c => result(c.status, c.title, c.suite)),
  })),
});

describe("one live Sal move at a time", () => {
  const swap = "sal.action.swap-cards", extra = "sal.act.B5.01";
  it("never falls back to the whole-night path for a malformed or repeated --part", () => {
    expect(livePartArg(["--reports", "whole.json"])).toBeNull();
    for (const part of [swap, extra]) expect(livePartArg(["--part", part])).toBe(part);
    for (const args of [["--part"], ["--part", ""], ["--part", "--reports"], ["--part", "sal.act.H2.02"],
      ["--part", swap, "--part", extra], ["--part", swap, "--part", swap], ["--part=" + extra]]) {
      expect(() => livePartArg(args)).toThrow(/--part/);
    }
    for (const id of ["", "sal.act.H2.02", swap + ".1", extra + ".1"])
      expect(() => liveSalProof(id, () => {})).toThrow("Part proof: unsupported live part " + id);
  });

  it.each([swap, extra])("%s needs every exact case of its own, independently of other reports and unused clips", part => {
    const cases: Case[] = [];
    liveSalProof(part, (file, title, suite) => {
      expect(suite).toBeTruthy();
      cases.push({ file, title, suite: suite!, status: "passed" });
    });
    const inFile = (file: string) => cases.filter(c => c.file === file);
    if (part === swap) {
      expect(cases).toHaveLength(13);
      for (const tier of ["rough", "film"]) {
        const drawn = inFile("men.salswap").filter(c => c.suite.includes("exchange on " + tier + ":"));
        expect(drawn).toHaveLength(5);
        for (const seed of [2, 1987])
          expect(drawn.some(c => c.title.startsWith(`seed ${seed}: each card he gives up`))).toBe(true);
        for (const phrase of ["switch on and off", "only on some ticks", "cut before a let go"])
          expect(drawn.some(c => c.title.includes(phrase))).toBe(true);
      }
      const stamps = inFile("table.handsteps");
      expect(stamps).toHaveLength(3);
      for (const phrase of ["night.first, seed 2", "all nine go alone", "let-go tick itself"])
        expect(stamps.some(c => c.title.includes(phrase))).toBe(true);
    } else {
      expect(cases).toHaveLength(16);
      const story = inFile("men.storyphysical");
      expect(story.filter(c => c.suite.startsWith("B5.01 (Sal, B5.m01)"))).toHaveLength(8);
      expect(story.some(c => c.title.startsWith("the control:") && c.title.includes("sends nothing back"))).toBe(true);
      expect(story.filter(c => c.suite.startsWith("B5.01, the event through his hand:")).map(c => c.title.split(":")[0]).sort())
        .toEqual(["seed 1, film", "seed 1, rough", "seed 2, rough"]);
      const hand = inFile("men.salslideback");
      expect(hand.filter(c => c.suite.startsWith("the plan of Sal's hand"))).toHaveLength(3);
      expect(hand.some(c => c.title.includes("autoplay night of seed 1"))).toBe(true);
      expect(hand.filter(c => c.suite.startsWith("Sal's right hand")).map(c => c.title.split(":")[0]).sort()).toEqual(["film", "rough"]);
    }
    const prove = (list: Case[]) => liveSalProof(part, passedCases([liveReport(list)]));
    expect(prove(cases)).toMatchObject({ part, clips: [], note: expect.stringMatching(/^MEASURED /) });
    for (const c of cases) {
      const rest = cases.filter(other => other !== c);
      expect(() => prove(rest)).toThrow(/missing pass/);
      for (const bad of [{ status: "skipped" }, { file: "wrong" }, { suite: "other" }, { title: part + ".1" }])
        expect(() => prove([...rest, { ...c, ...bad }])).toThrow(/missing pass/);
      const otherTier = (text: string) => text.replace(/rough|film/g, t => t === "rough" ? "film" : "rough");
      if (/rough|film/.test(c.title + c.suite))
        expect(() => prove([...rest, { ...c, title: otherTier(c.title), suite: otherTier(c.suite) }])).toThrow(/missing pass|duplicate/);
      expect(() => prove([...cases, c])).toThrow(/duplicate/);
    }
  });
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
