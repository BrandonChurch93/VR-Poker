// The Phase 2 gate's lines (tools/lib/gate2.mjs, used by `npm run gate -- --phase 2`): each line passes on
// a made-up record or a made-up kit/PROGRESS.md that holds its thing, and fails when the thing is missing.
// The records live in a temp folder; no command of the gate is run here, no network, no wall-time wait.
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { asItWas, bare, captureLine, determinismLine, emulatorFresh, emulatorLine, hostcheckLine, judgedLine, judgedViews, liveLine, partsLine, sectionOf, statusLine, testsLine, testsRunLine, failedRowsOf } from "../tools/lib/gate2.mjs";
// @ts-expect-error plain JavaScript helper command
import { filmingDocLine, freezeLine, partsPassLine, signedOutLine } from "../tools/gate.mjs";

const dir = mkdtempSync(join(tmpdir(), "vrp-gate-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
let n = 0;
const file = (value: unknown) => {
  const f = join(dir, `record.${++n}.json`);
  writeFileSync(f, typeof value === "string" ? value : JSON.stringify(value));
  return f;
};
const nowhere = join(dir, "not-there.json");
const head = "abc1234";
type Line = { ok: boolean; detail: string };

describe("c. every test of the repo, and the typecheck", () => {
  const report = (passed: number, failed: number, total = passed + failed) => ({ numTotalTests: total, numPassedTests: passed, numFailedTests: failed, testResults: [{}, {}] });
  it("passes when every test passed and both commands gave 0", () => {
    const r: Line = testsLine(report(661, 0), 0, 0);
    expect(r.ok).toBe(true);
    expect(r.detail).toContain("661 of 661 tests passed in 2 files");
  });
  it("fails on a red test, a skipped test, no test, no report, or a red typecheck", () => {
    expect(testsLine(report(660, 1), 1, 0).ok).toBe(false);
    expect(testsLine(report(660, 0, 661), 0, 0).ok).toBe(false);
    expect(testsLine(report(0, 0), 0, 0).ok).toBe(false);
    expect(testsLine(null, 1, 0).ok).toBe(false);
    expect(testsLine(report(661, 0), 0, 2).ok).toBe(false);
    expect(testsLine(report(661, 0), 1, 0).ok).toBe(false);
  });
  // The lead's B1622 (5): a red tests line names its rows. (MEASURED before this: 83 minutes of the gate, and its line held vitest's last output line and no row.)
  const row = (fullName: string, status = "failed", message = "AssertionError: expected 1801 to be less than or equal to 1800\n    at somewhere") => ({ fullName, status, failureMessages: status === "failed" ? [message] : [] });
  const made = {
    numTotalTests: 6, numPassedTests: 2, numFailedTests: 3,
    testResults: [
      { name: "/repo/tests/shop.guard.test.ts", status: "failed", assertionResults: [row("the guard a whole night"), row("the guard another", "passed")] },
      { name: "/repo/tests/pipeline-faces.test.ts", status: "failed", assertionResults: [row("the checks no check fails", "failed", "AssertionError: expected [ Array(1) ] to deeply equal []"), row("the checks the bytes", "failed", ""), row("the checks one skipped", "skipped")] },
      { name: "/repo/tests/fine.test.ts", status: "passed", assertionResults: [row("fine", "passed")] },
      { name: "/repo/tests/broken.test.ts", status: "failed", message: "SyntaxError: Unexpected token\n at x", assertionResults: [] },
    ],
  };
  it("failedRowsOf: every failed row by its file and name with its first line, and a file that failed with no row", () => {
    expect(failedRowsOf(made, "/repo")).toEqual([
      "tests/shop.guard.test.ts > the guard a whole night (AssertionError: expected 1801 to be less than or equal to 1800)",
      "tests/pipeline-faces.test.ts > the checks no check fails (AssertionError: expected [ Array(1) ] to deeply equal [])",
      "tests/pipeline-faces.test.ts > the checks the bytes",
      "tests/broken.test.ts: the file itself failed (SyntaxError: Unexpected token)",
    ]);
    expect(failedRowsOf(report(661, 0), "/repo")).toEqual([]);
    expect(failedRowsOf(null, "/repo")).toEqual([]);
    // A long first line is cut, and the colours of a terminal are taken out.
    const long = failedRowsOf({ testResults: [{ name: "/repo/tests/a.test.ts", status: "failed", assertionResults: [row("a", "failed", "\u001b[31mAssertionError\u001b[39m: " + "x".repeat(400))] }] }, "/repo")[0];
    expect(long.length).toBeLessThanOrEqual(200);
    expect(long).not.toContain("\u001b");
  });
  it("the line of phases 2 and 7 names the failed rows", () => {
    const r: Line = testsLine(made, 1, 0, "/repo");
    expect(r.ok).toBe(false);
    expect(r.detail).toContain("2 of 6 tests passed in 4 files (3 failed, 1 skipped or not run), vitest exit 1; typecheck exit 0");
    expect(r.detail).toContain("failed: tests/shop.guard.test.ts > the guard a whole night (AssertionError: expected 1801 to be less than or equal to 1800); tests/pipeline-faces.test.ts > the checks no check fails");
    expect(r.detail).toContain("tests/broken.test.ts: the file itself failed");
    expect(testsLine(report(661, 0), 0, 0, "/repo").detail).not.toContain("failed:");
  });
  it("phase 0's line: the bar stays vitest's exit code, and a red run names its rows where it gave vitest's last line", () => {
    const green: Line = testsRunLine({ numTotalTests: 10, numPassedTests: 9, numFailedTests: 0, testResults: [{}, {}] }, 0, "/repo");
    expect(green).toEqual({ ok: true, detail: "`npx vitest run` exit 0. 9 of 10 tests passed in 2 files (0 failed, 1 skipped or not run)" });
    const red: Line = testsRunLine(made, 1, "/repo", "out/work/gate-phase0.vitest.json");
    expect(red.ok).toBe(false);
    expect(red.detail).toContain("`npx vitest run` exit 1. 2 of 6 tests passed in 4 files (3 failed, 1 skipped or not run); failed: tests/shop.guard.test.ts > the guard a whole night");
    expect(red.detail).toContain("tests/pipeline-faces.test.ts > the checks the bytes");
    expect(red.detail).toContain("the whole report: out/work/gate-phase0.vitest.json");
    // Vitest gave 1 and the report holds no failed row: an error outside the tests. It fails and says so.
    const outside: Line = testsRunLine({ numTotalTests: 10, numPassedTests: 10, numFailedTests: 0, testResults: [{ name: "/repo/tests/a.test.ts", status: "passed", assertionResults: [] }] }, 1, "/repo");
    expect(outside.ok).toBe(false);
    expect(outside.detail).toContain("no failed row in the report: an error outside the tests");
    expect(testsRunLine(null, 1, "/repo")).toEqual({ ok: false, detail: "`npx vitest run` exit 1. vitest gave no report" });
    // More rows than the line holds: the first 12 named, the rest counted.
    const many = { numTotalTests: 20, numPassedTests: 0, numFailedTests: 20, testResults: [{ name: "/repo/tests/m.test.ts", status: "failed", assertionResults: Array.from({ length: 20 }, (_, i) => row(`row ${i}`, "failed", "")) }] };
    const m = testsRunLine(many, 1, "/repo").detail;
    expect(m).toContain("tests/m.test.ts > row 11");
    expect(m).not.toContain("tests/m.test.ts > row 12");
    expect(m).toContain("and 8 more");
  });
});

describe("d. determinism of the whole hand", () => {
  const record = (over: object = {}) => ({
    commit: head,
    preset: "hand.whole",
    pass: true,
    checks: [
      { name: "ticks one at a time and in one group", pass: true, detail: "97 ticks" },
      { name: "a take made twice on two fresh loads", pass: true, detail: "5400 ticks, sha256 5337 and 5337" },
      { name: "frame 33 drawn twice in a row", pass: true, detail: "PNG a and a" },
    ],
    ...over,
  });
  const ask = (r: unknown, exit = 0): Line => determinismLine(typeof r === "string" ? r : file(r), { preset: "hand.whole", head, exit });
  it("passes on a record of this commit and this preset whose every check passed", () => {
    const r = ask(record());
    expect(r.ok).toBe(true);
    expect(r.detail).toContain("3 of 3 checks");
    expect(r.detail).toContain("sha256 5337 and 5337");
  });
  it("fails when the record is missing, of another preset or commit, red, or the command failed", () => {
    expect(ask(nowhere).ok).toBe(false);
    expect(ask(record({ preset: "phase0.throw" })).ok).toBe(false);
    expect(ask(record({ commit: "fff9999" })).ok).toBe(false);
    expect(ask(record({ pass: false })).ok).toBe(false);
    expect(ask(record({ checks: [] })).ok).toBe(false);
    expect(ask(record({ checks: [{ name: "a take made twice on two fresh loads", pass: false, detail: "x and y" }] })).ok).toBe(false);
    expect(ask(record({ checks: [{ name: "frame 33 drawn twice in a row", pass: true, detail: "a and a" }] })).ok).toBe(false);
    expect(ask(record(), 1).ok).toBe(false);
  });
});

describe("e. hostcheck", () => {
  const warning = { name: "the sound that ships", pass: true, warn: true, detail: "not shipped yet: the built site has no audio/manifest.json" };
  const record = (over: object = {}) => ({ commit: head, pass: true, cleanBuild: true, lines: [{ name: "the whole site", pass: true, detail: "9.86 MB" }, warning], ...over });
  const ask = (r: unknown, o: object = {}): Line => hostcheckLine(typeof r === "string" ? r : file(r), { head, strict: false, exit: 0, changed: [], ...o });
  it("passes on pass, a clean build and the commit of HEAD, and prints the warning in its detail", () => {
    const r = ask(record());
    expect(r.ok).toBe(true);
    expect(r.detail).toContain("without --strict");
    expect(r.detail).toContain("WARNING, 1: the sound that ships: not shipped yet");
  });
  it("fails when the record is missing, not a pass, not a clean build, or of another commit", () => {
    expect(ask(nowhere).ok).toBe(false);
    expect(ask("{ not json").ok).toBe(false);
    expect(ask(record({ pass: false })).ok).toBe(false);
    expect(ask(record({ cleanBuild: false })).ok).toBe(false);
    expect(ask(record({ commit: "fff9999" })).ok).toBe(false);
    expect(ask(record({ commit: undefined })).ok).toBe(false);
    expect(ask(record(), { exit: 1 }).ok).toBe(false);
    expect(ask(record({ lines: [{ name: "the first load", pass: false, detail: "30 MB" }] })).ok).toBe(false);
  });
  it("with --strict a warning is a failure", () => {
    expect(ask(record(), { strict: true }).ok).toBe(false);
    const clean = ask(record({ lines: [{ name: "the sound that ships", pass: true, detail: "two sets" }] }), { strict: true });
    expect(clean.ok).toBe(true);
    expect(clean.detail).toContain("with --strict");
  });
  it("a record made with uncommitted changes is of HEAD only when no changed file is a source of the site", () => {
    const made = record({ commit: head + "+changes" });
    expect(ask(made, { changed: ["tools/emulator/records/emulator_hands.json", "kit/PROGRESS.md"] }).ok).toBe(true);
    expect(ask(made, { changed: ["kit/PROGRESS.md", "src/main.ts"] }).ok).toBe(false);
    expect(ask(made, { changed: ["public/audio/manifest.json"] }).ok).toBe(false);
    expect(ask(made, { changed: ["config/showcase.json"] }).ok).toBe(false);
    expect(ask(made, { changed: [] }).ok).toBe(false);
  });
});

describe("f. a scripted hand to its end in capture", () => {
  const take = (over: Record<string, unknown> = {}) => ({
    format: "vr-poker-world-take",
    preset: "hand.whole",
    seed: 1987,
    mode: "capture",
    ticks: 5400,
    standIns: ["things", "sal", "room"],
    slices: { game: [[0, { happenings: [{ kind: "hand_started" }] }], [4000, { happenings: [{ kind: "pot_pushed" }, { kind: "hand_ended" }] }]] },
    ...over,
  });
  const ask = (t: unknown, exit = 0): Line => captureLine(typeof t === "string" ? t : file(t), { preset: "hand.whole", seed: 1987, exit });
  it("passes when the happenings hold hand_ended and the player's hands are no stand-in", () => {
    const r = ask(take());
    expect(r.ok).toBe(true);
    expect(r.detail).toContain("hand_ended at tick 4000 of 5400");
  });
  it("fails when the hand does not end, the hands or their move reader are a stand-in, or the take is not the one asked for", () => {
    const open = ask(take({ slices: { game: [[0, { happenings: [{ kind: "hand_started" }] }]] } }));
    expect(open.ok).toBe(false);
    expect(open.detail).toContain("no hand_ended");
    const standIn = ask(take({ standIns: ["hands", "things", "moves"] }));
    expect(standIn.ok).toBe(false);
    expect(standIn.detail).toContain("the player's hands are a stand-in (systems hands, moves)");
    expect(ask(take({ standIns: ["moves"] })).ok).toBe(false);
    expect(ask(take({ standIns: undefined })).ok).toBe(false);
    expect(ask(take({ slices: {} })).ok).toBe(false);
    expect(ask(take({ preset: "hand.ante" })).ok).toBe(false);
    expect(ask(take({ seed: 3 })).ok).toBe(false);
    expect(ask(take({ mode: "live" })).ok).toBe(false);
    expect(ask(nowhere, 1).ok).toBe(false);
    expect(ask(take(), 1).ok).toBe(false);
  });
});

describe("g. the same in the emulator", () => {
  const hand = (seed: number, over: object = {}) => ({ seed, handEnded: true, endedAtTick: 4965, ticks: 4966, xrFramesStepped: 4975, everyTick: { ticksWithoutJoints: 0 }, ...over });
  const record = (over: object = {}) => ({ what: "emulated tracked hands against the real game and the FAKE table of src/hands/fake-table.ts", commit: head, emulator: { profile: "Meta Quest 3", xrFrames: 4363 }, hands: [hand(2), hand(4, { handEnded: false, endedAtTick: -1 })], ...over });
  const ask = (r: unknown, o: object = {}): Line => emulatorLine(typeof r === "string" ? r : file(r), { head, ran: true, exit: 0, ...o });
  it("passes when a hand reached its end by emulated tracked hands, and says it is not a headset", () => {
    const r = ask(record());
    expect(r.ok).toBe(true);
    expect(r.detail).toContain("emulator, not a headset");
    expect(r.detail).toContain("1 of 2 hands reached their end");
    expect(r.detail).toContain("by emulated tracked hands");
    expect(r.detail).toContain("NOT ended: seeds 4");
    expect(r.detail).toContain("FAKE");
  });
  it("never reports a controller replay as joint tracking", () => {
    const replay = record({ emulator: { input: "controller", profile: "Meta Quest 3", xrFrames: 4363 } });
    const r = ask(replay);
    expect(r.ok).toBe(true);
    expect(r.detail).toContain("--input controller");
    expect(r.detail).toContain("by emulated controllers");
    expect(ask(replay, { ran: false }).detail).not.toContain("tracked hands");
  });
  it("fails when no hand ended, no frame was stepped, the record is missing or of another commit", () => {
    const none = ask(record({ hands: [hand(2, { handEnded: false, endedAtTick: -1 })] }));
    expect(none.ok).toBe(false);
    expect(none.detail).toContain("emulator, not a headset");
    expect(ask(record({ hands: [] })).ok).toBe(false);
    expect(ask(record({ hands: [hand(2, { xrFramesStepped: 0 })] })).ok).toBe(false);
    expect(ask(record({ emulator: { profile: "Meta Quest 3", xrFrames: 0 } })).ok).toBe(false);
    expect(ask(record({ commit: "fff9999+changes" })).ok).toBe(false);
    expect(ask(nowhere).ok).toBe(false);
  });
  it("a record is read without a new run only when it is of this commit", () => {
    expect(emulatorFresh(file(record()), head)).toBe(true);
    expect(emulatorFresh(file(record({ commit: head + "+changes" })), head)).toBe(true);
    expect(emulatorFresh(file(record({ commit: "4cabdcb+changes" })), head)).toBe(false);
    expect(emulatorFresh(nowhere, head)).toBe(false);
    expect(bare("4cabdcb+changes")).toBe("4cabdcb");
  });
});

const progressOf = (o: { live?: string; judged?: string; phase2?: string } = {}) =>
  [
    "# Progress",
    "",
    "## Status",
    "",
    "- Build: in progress",
    o.live ?? "- Live address: https://example.test/a/vr-poker (the Phase 2 blockout). MEASURED Dec 2, 2026, 3:10 AM MT: deployed from `dist/` at commit `abc1234`, 30 files.",
    "- Extensions: 0",
    "",
    "## Phases",
    "",
    "| Phase | What | Brandon receives | State |",
    "| --- | --- | --- | --- |",
    "| 1 | The game on paper | One night on paper | done |",
    o.phase2 ?? "| 2 | Engine and blockout | The live address with stand-ins, screenshots, and a short preview of one hand with captions | done Dec 2, 2026, 3:30 AM MT: the live address, the screenshots and the preview of one hand went to Brandon with Status 14 |",
    "| 3 | The look sample | Review stop 1 | pending |",
    "",
    "## Judged list",
    "",
    o.judged ?? "none",
    "",
    "## Look lock",
    "",
    "none",
    "",
  ].join("\n");
const sameSite = (c: string) => (c.startsWith("abc1234") ? { ok: true, why: "it is HEAD" } : { ok: false, why: "src/, public/ or index.html changed between it and HEAD" });

describe("h. the blockout plays from the deployed address", () => {
  it("passes when the Live address line holds Phase 2 blockout, MEASURED and a commit whose site is HEAD's", () => {
    const r: Line = liveLine(progressOf(), sameSite);
    expect(r.ok).toBe(true);
    expect(r.detail).toContain("not opened by the gate");
    expect(r.detail).toContain("commit abc1234");
  });
  it("fails when any of them is missing, or the commit's site is not the site of HEAD", () => {
    const ask = (live: string) => liveLine(progressOf({ live }), sameSite) as Line;
    expect(ask("- Live address: https://example.test/a (the Phase 0 test page). MEASURED Dec 1: deployed at commit abc1234.").ok).toBe(false);
    expect(ask("- Live address: https://example.test/a (the Phase 2 blockout). STATED: deployed at commit abc1234.").ok).toBe(false);
    expect(ask("- Live address: https://example.test/a (the Phase 2 blockout). MEASURED: deployed.").ok).toBe(false);
    expect(ask("- Live address: https://example.test/a (the Phase 2 blockout). MEASURED: deployed at commit abc12.").ok).toBe(false);
    expect(ask("- Live address: none: not deployed. Phase 2 blockout, MEASURED, commit abc1234.").ok).toBe(false);
    const moved = ask("- Live address: https://example.test/a (the Phase 2 blockout). MEASURED: deployed at commit `fff9999`.");
    expect(moved.ok).toBe(false);
    expect(moved.detail).toContain("fff9999: src/, public/ or index.html changed");
    expect(liveLine("## Status\n\n- Build: in progress\n", sameSite).ok).toBe(false);
    // The line is read under Status only.
    expect(liveLine(progressOf({ live: "- Phase: 2" }) + "\n## Notes\n\n- Live address: https://example.test/a Phase 2 blockout MEASURED commit abc1234\n", sameSite).ok).toBe(false);
  });
  it("an older deploy on the same line does not hide the newer one", () => {
    const r: Line = liveLine(progressOf({ live: "- Live address: https://example.test/a. MEASURED Dec 1: the Phase 0 page at commit fff9999. MEASURED Dec 2: the Phase 2 blockout at commit abc1234." }), sameSite);
    expect(r.ok).toBe(true);
  });
});

describe("i. every part registered", () => {
  const register = (rows: object[]) => file({ rows });
  const rows = [{ id: "sal.body", state: "stand-in" }, { id: "sal.head", state: "built" }, { id: "room.fan", state: "fallback" }];
  const parts = (over: object = {}) => file({ what: "parts", register: { found: true, rows: 3 }, flags: 36, strays: [], ...over });
  it("passes when the register is what its sources give, every flag names a row and every row has a state", () => {
    const r: Line = partsLine({ checkExit: 0, partsRecordFile: parts(), registerFile: register(rows) });
    expect(r.ok).toBe(true);
    expect(r.detail).toContain("36 stand-in flags in src, each names a row");
    expect(r.detail).toContain("3 of 3 rows have a state (1 stand-in, 1 built, 1 fallback)");
  });
  it("fails when the check fails, a flag has no row, a row has no state, or a record is missing", () => {
    expect(partsLine({ checkExit: 1, checkTail: "PARTS.json is not what the sources give", partsRecordFile: parts(), registerFile: register(rows) }).ok).toBe(false);
    const stray: Line = partsLine({ checkExit: 0, partsRecordFile: parts({ strays: [{ id: "sal.hat", file: "src/scenes/sal/build.ts" }] }), registerFile: register(rows) });
    expect(stray.ok).toBe(false);
    expect(stray.detail).toContain("sal.hat (src/scenes/sal/build.ts)");
    const stateless: Line = partsLine({ checkExit: 0, partsRecordFile: parts(), registerFile: register([...rows.slice(0, 2), { id: "room.fan" }]) });
    expect(stateless.ok).toBe(false);
    expect(stateless.detail).toContain("room.fan (none)");
    expect(partsLine({ checkExit: 0, partsRecordFile: parts(), registerFile: register([...rows.slice(0, 2), { id: "room.fan", state: "done" }]) }).ok).toBe(false);
    expect(partsLine({ checkExit: 0, partsRecordFile: parts(), registerFile: register([]) }).ok).toBe(false);
    expect(partsLine({ checkExit: 0, partsRecordFile: nowhere, registerFile: register(rows) }).ok).toBe(false);
    expect(partsLine({ checkExit: 0, partsRecordFile: parts(), registerFile: nowhere }).ok).toBe(false);
    expect(partsLine({ checkExit: 0, partsRecordFile: parts({ register: { found: true, faults: ["rows is not a list"] }, flags: undefined, strays: undefined }), registerFile: register(rows) }).ok).toBe(false);
    expect(partsLine({ checkExit: 0, partsRecordFile: parts({ register: { found: true, rows: 2 } }), registerFile: register(rows) }).ok).toBe(false);
  });
});

const bar = [
  "# Quality bar",
  "",
  "## Judged views",
  "",
  "A clip is `quality.clipSeconds` long, at `formats.preview`.",
  "",
  "| Unit | Still 1 | Still 2 | Clip |",
  "| --- | --- | --- | --- |",
  "| `sal` | `sal.seat`: from the seat; beside V1 | `sal.sheet`: laid out as P1 | `sal.clip`: he says a line |",
  "| `room` | `room.v1`; beside V1 | `room.lampoff`: lamp off (`kit/04-LOOK.md`) | `room.clip`: a slow look |",
  "",
  "- The whole product: `whole.hand`, the preview of one whole hand (`export.files.previewWholeHand`).",
  "- A measure, not one of the four: `men.lineup`, the three men standing side by side as in L.",
  "- The fixed test views are `sal.seat` and `room.v1`.",
  "",
  "## Reviewer packs",
  "",
  "`pack.neutral` is not a view.",
  "",
].join("\n");
const allViews = ["sal.seat", "sal.sheet", "sal.clip", "room.v1", "room.lampoff", "room.clip", "whole.hand", "men.lineup"];
const table = (views: string[]) => ["| View | Take | Tier | Newest file |", "| --- | --- | --- | --- |", ...views.map((v) => `| \`${v}\` | hand.whole s1987 | preview | none yet |`)].join("\n");

describe("j. the judged list", () => {
  it("reads the judged views from the quality bar's own section, the repo's file among them", () => {
    expect(judgedViews(bar)).toEqual(allViews);
    const real: string[] = judgedViews(readFileSync(join(process.cwd(), "kit", "07-QUALITY-BAR.md"), "utf8"));
    expect(real).toHaveLength(37);
    for (const v of ["sal.seat", "vince.faces", "donnie.clip", "room.lampoff", "table.crate", "hands.h3", "shop.hair", "whole.hand", "men.lineup"]) expect(real).toContain(v);
  });
  it("passes when the Judged list has a row for each of them", () => {
    const r: Line = judgedLine(progressOf({ judged: table(allViews) }), bar);
    expect(r.ok).toBe(true);
    expect(r.detail).toContain("each of the 8 judged views");
  });
  it("fails while the list is none, when a view has no row, when it is only named in a sentence, or when the views cannot be read", () => {
    expect(judgedLine(progressOf(), bar).ok).toBe(false);
    const short: Line = judgedLine(progressOf({ judged: table(allViews.filter((v) => v !== "men.lineup" && v !== "room.clip")) }), bar);
    expect(short.ok).toBe(false);
    expect(short.detail).toContain("room.clip, men.lineup");
    expect(judgedLine(progressOf({ judged: table(allViews.slice(0, 7)) + "\n\nmen.lineup comes later.\n" }), bar).ok).toBe(false);
    expect(judgedLine(progressOf({ judged: table(allViews.slice(0, 7)) + "\n| `men.lineup` |\n" }), bar).ok).toBe(false);
    expect(judgedLine(progressOf({ judged: table(allViews) }), "# Quality bar\n\n## Judged views\n\nnone\n").ok).toBe(false);
    expect(judgedLine(progressOf({ judged: table(allViews) }), bar.replace("- The whole product: `whole.hand`", "- The whole thing: `whole.hand`")).ok).toBe(false);
  });
});

describe("k. a status delivered with the blockout", () => {
  const ask = (phase2: string) => statusLine(progressOf({ phase2 })) as Line;
  it("passes when the Phase 2 row names the status that carried the live address, the screenshots and the preview of one hand", () => {
    const r: Line = statusLine(progressOf());
    expect(r.ok).toBe(true);
    expect(r.detail).toContain("Status 14");
  });
  it("fails when the row is missing, names no status, or leaves one of the three out; what Brandon receives is not the state", () => {
    const what = "| 2 | Engine and blockout | The live address with stand-ins, screenshots, and a short preview of one hand with captions |";
    expect(ask(`${what} in progress since Dec 2, 2026, 12:50 AM MT |`).ok).toBe(false);
    expect(ask(`${what} done: the live address, the screenshots and the preview of one hand went to Brandon |`).ok).toBe(false);
    expect(ask(`${what} done: the screenshots and the preview of one hand went to Brandon with Status 14 |`).ok).toBe(false);
    expect(ask(`${what} done: the live address and the preview of one hand went to Brandon with Status 14 |`).ok).toBe(false);
    expect(ask(`${what} done: the live address and the screenshots went to Brandon with Status 14 |`).ok).toBe(false);
    expect(ask("| 4 | The remaining units | Each unit's screenshots | pending |").ok).toBe(false);
    expect(sectionOf(progressOf(), "Judged list").trim()).toBe("none");
  });
});

describe("g. a gate run leaves the tracked emulator record as it found it", () => {
  it("keeps what the run wrote under another name and puts the tracked file back byte for byte, also when the run fails or the file was not there", () => {
    const tracked = join(dir, "tracked.emulator_hands.json");
    const kept = join(dir, "kept", "phase2.emulator_hands.json");
    const old = JSON.stringify({ commit: "0ld0ld0", hands: [] }) + "\n";
    writeFileSync(tracked, old);
    const fresh = JSON.stringify({ commit: head, hands: [{ seed: 2 }] }) + "\n";
    const gave = asItWas(tracked, kept, () => {
      writeFileSync(tracked, fresh);
      return { exit: 0 };
    });
    expect(gave).toEqual({ exit: 0 });
    expect(readFileSync(tracked, "utf8")).toBe(old);
    expect(readFileSync(kept, "utf8")).toBe(fresh);
    expect(emulatorFresh(kept, head)).toBe(true);
    expect(emulatorFresh(tracked, head)).toBe(false);
    // A run that writes nothing keeps nothing, and an older kept record is not taken for this run's.
    expect(asItWas(tracked, kept, () => ({ exit: 3 }))).toEqual({ exit: 3 });
    expect(existsSync(kept)).toBe(false);
    expect(readFileSync(tracked, "utf8")).toBe(old);
    // A run that writes and then throws: the tracked file is still put back.
    expect(() =>
      asItWas(tracked, kept, () => {
        writeFileSync(tracked, "half a record");
        throw new Error("the browser fell over");
      }),
    ).toThrow("the browser fell over");
    expect(readFileSync(tracked, "utf8")).toBe(old);
    expect(readFileSync(kept, "utf8")).toBe("half a record");
    // No tracked file before the run: none after it.
    const absent = join(dir, "never-tracked.json");
    asItWas(absent, kept, () => writeFileSync(absent, fresh));
    expect(existsSync(absent)).toBe(false);
    expect(readFileSync(kept, "utf8")).toBe(fresh);
  });
});

describe("Phase 7 gate helpers (tools/gate.mjs)", () => {
  it("partsPassLine passes only when all parts pass and 0 stand-in flags remain, and names waiting units otherwise", () => {
    const allBuilt = file({
      pass: true,
      flags: 0,
      strays: [],
      register: { rows: 10 },
      byUnit: { sal: { parts: 4, pass: 4, standIn: 0 }, code: { parts: 6, pass: 6, standIn: 0 } },
    });
    const ok: Line = partsPassLine(allBuilt, { exit: 0 });
    expect(ok.ok).toBe(true);
    expect(ok.detail).toContain("10 of 10 parts pass");

    const waiting = file({
      pass: false,
      flags: 202,
      strays: [],
      register: { rows: 436 },
      byUnit: { sal: { parts: 398, pass: 0, standIn: 398 }, shop: { parts: 38, pass: 0, standIn: 38 } },
    });
    const fail: Line = partsPassLine(waiting, { exit: 1 });
    expect(fail.ok).toBe(false);
    expect(fail.detail).toContain("0 of 436 parts pass");
    expect(fail.detail).toContain("202 stand-in flags");
    expect(fail.detail).toContain("sal (0/398)");
    expect(fail.detail).toContain("shop (0/38)");

    // A call the parts check cannot read is a flag left, whatever else the record says.
    const unread: Line = partsPassLine(file({ pass: true, flags: 0, strays: [], unread: [{ file: "src/hands/grips.ts", line: 419, call: "standIn(x)" }], register: { rows: 10 }, byUnit: { code: { parts: 10, pass: 10, standIn: 0 } } }), { exit: 0 });
    expect(unread.ok).toBe(false);
    expect(unread.detail).toContain("src/hands/grips.ts:419");

    expect(partsPassLine(nowhere, { exit: 1 }).ok).toBe(false);
  });

  it("filmingDocLine requires FILMING.md with capture/film, camera interface, 1920x1080 & 3840x2160, and MEASURED/UNKNOWN", () => {
    expect(filmingDocLine(nowhere).ok).toBe(false);
    const full = file("# Filming\nRun capture at the film tier using window.vrPoker and setCamera.\n1920x1080: 70 s; 3840x2160: 233 s.\nMEASURED on CPU; UNKNOWN on Quest 3.\n");
    expect(filmingDocLine(full).ok).toBe(true);
    const incomplete = file("# Filming\nRun capture at the film tier.\n");
    const bad: Line = filmingDocLine(incomplete);
    expect(bad.ok).toBe(false);
    expect(bad.detail).toContain("1920x1080");
    expect(bad.detail).toContain("3840x2160");
  });

  it("freezeLine passes when Phase 7 freeze is logged under Phases or Status and fails otherwise", () => {
    expect(freezeLine("## Phases\n| 7 | The whole game | Stop 3 | in progress |\n## Status\n- Build: running\n").ok).toBe(false);
    expect(freezeLine("## Phases\n| 7 | The whole game | Stop 3 | frozen at commit abc1234 |\n").ok).toBe(true);
    expect(freezeLine("## Status\n- Build: frozen for Phase 8\n").ok).toBe(true);
  });

  it("signedOutLine passes when a MEASURED signed-out open is logged under Status and fails otherwise", () => {
    expect(signedOutLine("## Status\n- Live address: https://example.com (signed in only)\n").ok).toBe(false);
    expect(signedOutLine("## Status\n- Signed-out check: MEASURED open signed out at https://example.com\n").ok).toBe(true);
    expect(signedOutLine("## Status\n- Live address: https://example.com, MEASURED signed out on Dec 4\n").ok).toBe(true);
  });
});
