// A stand-in call the parts check cannot read must fail by name (the lead's B8041, 3a).
// tools/parts.mjs reads the id of a flag from the call's own text: standIn("id") or .standIn("id", ...). A call whose
// id is worked out as the code runs (src/hands/grips.ts: standIn(name === "pinch" ? "hands.grip.pinch" :
// "hands.grip.fist")) is a real flag the tool counted as none: 116 calls in src where it counted 115.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { flagsIn, unreadFlagsIn } from "../tools/parts.mjs";

const dir = mkdtempSync(join(tmpdir(), "parts-unread-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("a stand-in call whose id is not written in the call", () => {
  it("is named with its file, line and words: a choice, a variable, a joined string", () => {
    const text = [
      'standIn(name === "pinch" ? "hands.grip.pinch" : "hands.grip.fist");',
      "stage.standIn(id, mesh);",
      'standIn("sal." + part);',
      "standIn(\n  partOf(man),\n);",
    ].join("\n");
    expect(unreadFlagsIn(text, "x.ts")).toEqual([
      { file: "x.ts", line: 1, call: 'standIn(name === "pinch" ? "hands.grip.pinch" : "hands.grip.fist")' },
      { file: "x.ts", line: 2, call: "standIn(id, mesh)" },
      { file: "x.ts", line: 3, call: 'standIn("sal." + part)' },
      { file: "x.ts", line: 4, call: "standIn( partOf(man), )" },
    ]);
  });
  it("is not a call the tool reads, a comment, the function's own making, or another function", () => {
    const text = [
      'standIn("sal.body"); stage.standIn(\'table.felt\', mesh); standIn(`${UNIT[man]}.head`);',
      '// standIn(x)\n/* standIn(y) */ const u = "http://x";',
      "export const standIn = (partId: string): string => partId;",
      "interface Stage { standIn(partId: string, object: Object3D): void }",
      "const fake = { standIn() {}, other: 1 };",
      "function standIn(partId) { return partId; }",
      "markStandIn(partId, object); notstandIn(x);",
    ].join("\n");
    expect(unreadFlagsIn(text, "x.ts")).toEqual([]);
    expect(flagsIn(text, "x.ts").map((f: { id: string }) => f.id)).toEqual(["sal.body", "table.felt", "${UNIT[man]}.head"]);
  });
  it("the core's own forwarder is read at its callers: only where the tool is told the file forwards", () => {
    const text = "export const markStandIn = (partId, object) => {\n  standIn(partId);\n};";
    expect(unreadFlagsIn(text, "src/core/parts.ts")).toEqual([]);
    expect(unreadFlagsIn(text, "src/hands/other.ts")).toEqual([{ file: "src/hands/other.ts", line: 2, call: "standIn(partId)" }]);
  });
  it("the command fails by name on it, and passes the same tree without it", () => {
    const base = join(dir, "repo");
    mkdirSync(join(base, "parts"), { recursive: true });
    mkdirSync(join(base, "src"), { recursive: true });
    const NOTHING = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
    writeFileSync(join(base, "parts", "PARTS.json"), JSON.stringify({ rows: [{ id: "code.thing", unit: "code", what: "a thing", state: "stand-in", files: [], standInHash: NOTHING, history: [{ state: "stand-in" }] }] }));
    writeFileSync(join(base, "src", "a.ts"), 'standIn("code.thing");\n');
    const record = join(dir, "record.json");
    const run = () => spawnSync(process.execPath, ["tools/parts.mjs", "--file", join(base, "parts", "PARTS.json"), "--record", record], { encoding: "utf8" });
    const before = run();
    expect(before.stdout).not.toMatch(/cannot read/);
    expect(JSON.parse(readFileSync(record, "utf8")).unread).toEqual([]);
    writeFileSync(join(base, "src", "b.ts"), "const which = () => \"code.thing\";\nstandIn(which());\n");
    const after = run();
    expect(after.status).toBe(1);
    expect(after.stdout).toMatch(/^FAIL {2}flags this command cannot read: 1 stand-in call whose id is not written in the call: src\/b\.ts:2 standIn\(which\(\)\)/m);
    expect(JSON.parse(readFileSync(record, "utf8")).unread).toEqual([{ file: "src/b.ts", line: 2, call: "standIn(which())" }]);
    expect(JSON.parse(readFileSync(record, "utf8")).pass).toBe(false);
  });
});
