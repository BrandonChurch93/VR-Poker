// B4837: a test that reads dist reads the tree's own dist.
//
// THE FAULT (the joiner's finding, STATED; the seven files' build lines MEASURED before this commit): seven files
// of tests/page. (b2821, b3131-idlewire, b3153-facespack, b3198-portraits, b3531-worker, b3635-reload,
// b4045-reloadparts) built dist only when a part of it was missing, so with a folder left by an older commit they
// read that folder, for hours, and said nothing.
//
// THE BAR, written before the mend:
//   1. The build leaves a stamp of the tree's commit and of its uncommitted changes beside dist, outside the
//      published folder and ignored by git (dist.stamp.json at the tree's top; tools/lib/diststamp.mjs).
//   2. Each of the seven builds anew, by its own command, when the stamp is not the tree it runs on: another
//      commit, other uncommitted changes, no stamp, or another folder put in dist's place. It does not build
//      when the stamp is the tree and the parts it needs are there.
//   3. Each of the seven carries a row of its own that is red when the dist it has just read from is not the
//      tree's ("B4837: the dist these rows read was built from the tree they run on").
// No other row of the seven is changed, no limit of theirs is changed, none is taken out. In the three files
// that built inside a case (b3131, b3153, b3198) the gate also stands in a hook before the cases, with the
// 240 s the other four files' building hooks have, so that a build anew is not counted against a case's limit;
// the cases keep their own gate line and their own limits.
//
// The rows here read the gate itself with a stand-in for the build, in a folder of their own, so they are quick
// and build nothing; the build's own writing of the stamp is read by the seven files' rows, which are green
// only when a real build left a stamp that is the tree.
//
// READS (MEASURED, Dec 9 MT; the tree: the joiner's 0c9c5c51d63e with this commit's changes lying uncommitted;
// dist: a folder built from another commit, its lobby-still.json naming 2a9e23589, no stamp beside it):
//   RED first, 2:40:59 AM, the gate made to build as before (only on a missing part), no stamp written by the
//     build, no line in .gitignore: this file 6 failed, 2 passed of 8 (the two that passed: the folder of this
//     tree read as it lies; a missing part built).
//   RED first, 2:41:11 to 2:41:24 AM, the seven files' own rows with their build lines as they were: 7 of 7
//     red, each "no dist.stamp.json beside dist"; none built; the older folder was read as it lay.
//   After the mend, 2:42:20 AM: page.b3153-facespack, its row alone: built anew by its own command (3.3 s, no
//     lobby still), the stamp written, 1 passed.
//   After the mend, 2:42:48 to 2:43:27 AM: this file 8 of 8; the seven rows 7 of 7. b2821 built anew (19.3 s,
//     the lobby still was missing after b3153's build, as before this commit); the other five did not build.
//   Reads on the commit itself are in the mail that names it, not here (the commit cannot hold its own hash).
// NOT read here: two runs building at once in one tree (UNKNOWN; not kept apart before either).
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { STAMP_NAME, distForThisTree, distOfTree, treeMark, writeDistStamp } from "../tools/lib/diststamp.mjs";

const ROOT = resolve(__dirname, "..");
const SEVEN = ["b2821", "b3131-idlewire", "b3153-facespack", "b3198-portraits", "b3531-worker", "b3635-reload", "b4045-reloadparts"];

describe("B4837: a dist that is not of the tree is built anew before it is read", () => {
  let dir = "";
  let distDir = "";
  let stampPath = "";
  let builds: string[] = [];
  // The stand-in for the build: it leaves a folder and, as the build does, the stamp of the tree beside it.
  const standIn = (command: string) => {
    builds.push(command);
    writeFileSync(join(distDir, "index.html"), `<!doctype html><title>built ${builds.length}</title>`);
    writeDistStamp({ root: ROOT, distDir, stampPath });
  };
  const gate = (present = true) => distForThisTree({ root: ROOT, distDir, stampPath, command: "the file's own build", present: () => present, run: standIn });
  const stampOf = (change: (s: Record<string, unknown>) => void) => {
    const s = JSON.parse(readFileSync(stampPath, "utf8")) as Record<string, unknown>;
    change(s);
    writeFileSync(stampPath, JSON.stringify(s));
  };

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "b4837-"));
    distDir = join(dir, "dist");
    stampPath = join(dir, STAMP_NAME);
    mkdirSync(distDir);
    builds = [];
    // A folder as a build of this tree leaves it.
    writeFileSync(join(distDir, "index.html"), "<!doctype html><title>built 0</title>");
    writeDistStamp({ root: ROOT, distDir, stampPath });
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("a dist whose stamp is this tree, with its parts there, is read as it lies: no build", () => {
    expect(distOfTree({ root: ROOT, distDir, stampPath }).why).toBe("");
    expect(gate().built).toBe(false);
    expect(builds).toEqual([]);
  });

  it("a dist of another commit is built anew, once, by the file's own command; the next file to ask does not build again", () => {
    const tree = treeMark(ROOT);
    const other = (tree.commit[0] === "0" ? "1" : "0") + tree.commit.slice(1);
    stampOf((s) => (s.commit = other));
    expect(distOfTree({ root: ROOT, distDir, stampPath }).why).toContain(other.slice(0, 12));
    const first = gate();
    expect(builds).toEqual(["the file's own build"]);
    expect(first.built).toBe(true);
    expect(first.ok).toBe(true);
    expect(gate().built).toBe(false);
    expect(builds.length).toBe(1);
  });

  it("a dist with no stamp beside it is built anew (which tree it is of is not known)", () => {
    rmSync(stampPath);
    gate();
    expect(builds.length).toBe(1);
  });

  it("a storage-free embedded build cannot stand in for the standalone game or vice versa", () => {
    const here = { root: ROOT, distDir, stampPath, embedded: true };
    expect(distOfTree(here).why).toContain("embedded");
    stampOf(s => { delete s.embedded; });
    expect(gate().built).toBe(false);
    expect(distOfTree(here).ok).toBe(false);
    writeDistStamp(here);
    const checked = distForThisTree({ ...here, command: "unexpected", run: standIn });
    expect(checked).toMatchObject({ built: false, ok: true });
    expect(gate()).toMatchObject({ built: true, ok: true, why: expect.stringContaining("standalone") });
    expect(builds).toEqual(["the file's own build"]);
    expect(distOfTree(here).ok).toBe(false);
  });

  it("a dist of this commit built with other uncommitted changes is built anew", () => {
    stampOf((s) => (s.changes = "0".repeat(64)));
    gate();
    expect(builds.length).toBe(1);
  });

  it("another folder put in dist's place after the stamp was written is built anew", () => {
    writeFileSync(join(distDir, "index.html"), "<!doctype html><title>some other build</title>");
    gate();
    expect(builds.length).toBe(1);
  });

  it("a dist of this tree with a part the file needs missing is built anew, as before", () => {
    gate(false);
    expect(builds.length).toBe(1);
  });

  it("each of the seven files hands its build to the gate: none runs a build of its own on a missing part alone", () => {
    const own: string[] = [];
    for (const name of SEVEN) {
      const src = readFileSync(join(ROOT, "tests", `page.${name}.test.ts`), "utf8");
      const gated = (src.match(/distForThisTree\(/g) ?? []).length;
      const bare = (src.match(/execSync\(\s*["'`][^"'`]*npm run build/g) ?? []).length;
      if (gated === 0 || bare > 0) own.push(`${name}: ${gated} through the gate, ${bare} of its own`);
    }
    expect(own).toEqual([]);
  });

  it("the stamp lies beside dist, outside the published folder, and git ignores it", () => {
    expect(STAMP_NAME.includes("/")).toBe(false);
    let ignored = false;
    try {
      execFileSync("git", ["check-ignore", "-q", STAMP_NAME], { cwd: ROOT, stdio: "ignore" });
      ignored = true;
    } catch {
      ignored = false;
    }
    expect(ignored).toBe(true);
  });
});
