// What must not ship (kit/09-QA-GAUNTLET.md, Hosting and the machine: "`npm run hostcheck`: ... nothing listed
// in `.vercelignore` is in `dist/`"; kit/05-ARCHITECTURE.md, Hosting and the live address: "`.vercelignore`
// lists what must not ship, each folder rule starting with a slash"; the lead's rulings B7879, B7899,
// B7912 and B7918, Dec 14, 2026): node tools/hostcheck.mjs holds the rules of the repo's .vercelignore against every file of
// the site, and fails for a listed file, a rule in a form it does not read, a folder rule without a slash at
// its start, a rule that holds a control character, an ignore file with no rule in it, and no ignore file at all. Each `dist` here is made up in a
// scratch folder. Nothing here sleeps, reads the time or asks the network: each run of the command is waited for.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { IGNORE_FILE, ignoreRules, ignoredBy, ignoreRow } from "../tools/hostcheck.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const slow = 300_000; // a limit, not a wait
const hostcheck = (...args: string[]) => {
  const r = spawnSync(process.execPath, [join(repo, "tools", "hostcheck.mjs"), ...args], { cwd: repo, encoding: "utf8" });
  return { code: r.status, out: r.stdout.trim(), err: r.stderr.trim() };
};

type Rule = { line: number; rule: string; top: boolean; folder: boolean; parts: string[]; read: boolean };
const NAME = "nothing listed in .vercelignore is in the site";
/** The repo's own ignore file, as it stands. */
const today = readFileSync(join(repo, ".vercelignore"), "utf8");
const files = (...names: string[]) => names.map((file) => ({ file }));
const ruleOf = (rule: string): Rule => ignoreRules(rule)[0];

let dir = "";
/** A made-up site of three files, as tests/tools.files.test.ts makes its small site. */
const siteOf = (name: string) => {
  const dist = join(dir, name);
  mkdirSync(join(dist, "assets"), { recursive: true });
  writeFileSync(join(dist, "index.html"), '<!doctype html><html><head><meta charset="utf-8"><script type="module" src="./assets/a.js"></script></head><body></body></html>');
  writeFileSync(join(dist, "assets", "a.js"), "window.vrPoker = { ready: Promise.resolve() };\n");
  writeFileSync(join(dist, "assets", "never-asked.bin"), Buffer.alloc(5000));
  return dist;
};

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "vrpoker-hostignore-"));
});
afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe("hostcheck: the ignore file's row", () => {
  it("names the file it reads", () => {
    expect(IGNORE_FILE).toBe(".vercelignore");
  });

  it("passes when none is listed: the file of today over a small site", () => {
    const row = ignoreRow(today, files("index.html", "assets/a.js", "assets/never-asked.bin"));
    expect(row).toMatchObject({ name: NAME, pass: true, rules: 15, unread: [], listed: 0, matched: [] });
    expect(row.detail).toBe("15 rules read (13 with a slash at the start, 2 without); 3 files of the site, none listed");
  });

  it("FAILS for a listed file, and names the file, the rule and the rule's line", () => {
    const row = ignoreRow("/kit/\n*.blend\n", files("index.html", "kit/a.md", "models/room.blend", "assets/kit/b.md", "kit"));
    expect(row.pass).toBe(false);
    expect(row.detail).toBe("2 of 5 files of the site are listed: kit/a.md (line 1, /kit/); models/room.blend (line 2, *.blend)");
    expect(row).toMatchObject({ rules: 2, unread: [], listed: 2 });
    // assets/kit/b.md is not listed (a slash at the start holds the rule to the top), nor is a file named kit (the rule names a folder).
    expect(row.matched).toEqual([
      { file: "kit/a.md", rule: "/kit/", line: 1 },
      { file: "models/room.blend", rule: "*.blend", line: 2 },
    ]);
  });

  it("FAILS for a rule in a form it does not read, by name: it is never passed over", () => {
    const row = ignoreRow("# what must not ship\n/kit/\n!kit/keep.md\ndocs/**/draft\n", files("index.html"));
    expect(row.pass).toBe(false);
    expect(row.detail).toBe("2 of 3 rules are in a form this check does not read: line 3, !kit/keep.md; line 4, docs/**/draft");
    expect(row).toMatchObject({ rules: 3, unread: ["!kit/keep.md", "docs/**/draft"], listed: 0 });
  });

  it("FAILS for an ignore file with no rule in it", () => {
    for (const text of ["# nothing\n\n", ""]) {
      const row = ignoreRow(text, files("index.html"));
      expect(row.pass).toBe(false);
      expect(row.detail).toBe(".vercelignore holds no rule");
      expect(row.rules).toBe(0);
    }
  });

  it("FAILS when there is no ignore file", () => {
    const row = ignoreRow(null, files("index.html"));
    expect(row.pass).toBe(false);
    expect(row.detail).toBe("there is no .vercelignore at the top of the repo: what must not ship is listed nowhere (kit/05-ARCHITECTURE.md, Hosting and the live address)");
    expect(row).toMatchObject({ name: NAME, rules: 0, unread: [], noSlash: [], listed: 0, matched: [] });
  });

  it("says two causes at once, each whole", () => {
    const row = ignoreRow("/kit/\n!x\n", files("kit/a.md"));
    expect(row.pass).toBe(false);
    expect(row.detail).toBe("1 of 2 rules are in a form this check does not read: line 2, !x. 1 of 1 files of the site are listed: kit/a.md (line 1, /kit/)");
    expect(row).toMatchObject({ rules: 2, unread: ["!x"], listed: 1 });
  });

  it("says three causes at once in one order: not read, no slash, listed", () => {
    // Four cannot hold at once: a file with no rule has none unread, none without a slash and none listed.
    const row = ignoreRow("/kit/\n!x\nnode_modules/\n", files("index.html", "kit/a.md"));
    expect(row.pass).toBe(false);
    expect(row.detail).toBe(
      "1 of 3 rules are in a form this check does not read: line 2, !x. 1 of 2 folder rules do not start with a slash: line 3, node_modules/. 1 of 2 files of the site are listed: kit/a.md (line 1, /kit/)",
    );
    expect(row).toMatchObject({ rules: 3, unread: ["!x"], noSlash: ["node_modules/"], listed: 1 });
  });

  it("names the first 5 of each cause and keeps the first 50 listed files, and counts them all", () => {
    const six = [1, 2, 3, 4, 5, 6];
    const text = ["/kit/", ...six.map((n) => `!a${n}`), ...six.map((n) => `f${n}/`)].join("\n") + "\n"; // lines 1, 2 to 7, 8 to 13
    const listed = Array.from({ length: 60 }, (_, i) => `kit/f${String(i).padStart(2, "0")}.md`);
    const row = ignoreRow(text, files("index.html", ...listed));
    expect(row.pass).toBe(false);
    expect(row.detail).toBe(
      "6 of 13 rules are in a form this check does not read: line 2, !a1; line 3, !a2; line 4, !a3; line 5, !a4; line 6, !a5. " +
        "6 of 7 folder rules do not start with a slash: line 8, f1/; line 9, f2/; line 10, f3/; line 11, f4/; line 12, f5/. " +
        "60 of 61 files of the site are listed: kit/f00.md (line 1, /kit/); kit/f01.md (line 1, /kit/); kit/f02.md (line 1, /kit/); kit/f03.md (line 1, /kit/); kit/f04.md (line 1, /kit/)",
    );
    expect(row.rules).toBe(13);
    expect(row.unread).toEqual(["!a1", "!a2", "!a3", "!a4", "!a5", "!a6"]); // the record keeps every rule not read
    expect(row.noSlash).toEqual(["f1/", "f2/", "f3/", "f4/", "f5/", "f6/"]); // and every folder rule without a slash
    expect(row.listed).toBe(60);
    expect(row.matched).toHaveLength(50);
    expect(row.matched[0]).toEqual({ file: "kit/f00.md", rule: "/kit/", line: 1 });
    expect(row.matched[49]).toEqual({ file: "kit/f49.md", rule: "/kit/", line: 1 });
  });

  it("FAILS for a rule that holds a control character, by name, and never prints the character raw", () => {
    const site = files("index.html", "kit/a.md", "models/room.blend");
    // A carriage return alone is not taken as a line end: the two rules below are one line, and it is said, not passed over.
    const row = ignoreRow("/kit/\r*.blend\r", site);
    expect(row.pass).toBe(false);
    expect(row.detail).toBe("1 of 1 rules are in a form this check does not read: line 1, /kit/\\r*.blend (control character, code 13)");
    expect(row).toMatchObject({ rules: 1, unread: ["/kit/\r*.blend"], noSlash: [], listed: 0 }); // the record keeps the rule as the file has it
    // The same two rules with line ends that are read fail for what they list.
    expect(ignoreRow("/kit/\n*.blend\n", site).detail).toBe("2 of 3 files of the site are listed: kit/a.md (line 1, /kit/); models/room.blend (line 2, *.blend)");
    // A tab inside a rule, and the code 127.
    expect(ignoreRow("/kit/\t/x/", site).detail).toBe("1 of 1 rules are in a form this check does not read: line 1, /kit/\\t/x/ (control character, code 9)");
    expect(ignoreRow("a\x7fb", site).detail).toBe("1 of 1 rules are in a form this check does not read: line 1, a\\x7fb (control character, code 127)");
  });

  it("FAILS for a folder rule that does not start with a slash, by name", () => {
    const row = ignoreRow("/kit/\nnode_modules/\nreferences/cache/\n", files("index.html"));
    expect(row.pass).toBe(false);
    expect(row.detail).toBe("2 of 3 folder rules do not start with a slash: line 2, node_modules/; line 3, references/cache/");
    expect(row).toMatchObject({ rules: 3, unread: [], noSlash: ["node_modules/", "references/cache/"], listed: 0 });
  });

  it("passes the file of today: each of its folder rules starts with a slash", () => {
    const rules: Rule[] = ignoreRules(today);
    expect(rules.filter((r) => r.folder && !r.top)).toEqual([]);
    const row = ignoreRow(today, files("index.html"));
    expect(row.pass).toBe(true);
    expect(row.noSlash).toEqual([]);
  });
});

describe("hostcheck: one rule of the ignore file against one path of the site", () => {
  it.each([
    ["/kit/", "kit/a.md", true],
    ["/kit/", "kit", false],
    ["/kit/", "assets/kit/a.md", false],
    ["/AGENTS.md", "AGENTS.md", true],
    ["/AGENTS.md", "docs/AGENTS.md", false],
    ["/AGENTS.md", "AGENTS.md/x.txt", true], // a folder of that name
    ["*.blend", "a.blend", true],
    ["*.blend", "deep/er/a.blend", true],
    ["*.blend", "a.blend1", false],
    ["*.blend", "ablend", false], // the dot is a dot
    ["*.blend", "a.blend/x.glb", true], // a folder of that name
    ["*.blend1", "a.blend", false],
    ["/references/drafts/", "references/drafts/a.png", true],
    ["/references/drafts/", "references/approved/a.png", false],
    ["/references/drafts/", "references/drafts", false],
    ["/references/drafts/", "x/references/drafts/a.png", false],
    ["references/cache/", "x/references/cache/a.png", false], // a slash in the middle holds it to the top
    ["node_modules/", "a/node_modules/b.js", true],
    ["node_modules/", "a/node_modules", false],
    ["/.tools/", "xtools/a", false],
  ] as [string, string, boolean][])("%s against %s: %s", (rule, file, answer) => {
    expect(ignoredBy(file, ruleOf(rule))).toBe(answer);
  });
});

describe("hostcheck: the rules of the ignore file as they are read", () => {
  it("reads the file of today: 15 rules on lines 4 to 18, 13 with a slash at the start, 11 of folders, all read", () => {
    const rules: Rule[] = ignoreRules(today);
    expect(rules).toHaveLength(15);
    expect(rules.map((r) => r.line)).toEqual([4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]);
    expect(rules.filter((r) => r.top)).toHaveLength(13);
    expect(rules.filter((r) => r.folder)).toHaveLength(11);
    expect(rules.filter((r) => r.read)).toHaveLength(15);
  });

  it("takes a rule with spaces after it, and a file with Windows line ends, as the rule alone", () => {
    expect(ignoreRules("/kit/   \n").map((r: Rule) => r.rule)).toEqual(["/kit/"]);
    expect(ignoreRules("/kit/\r\n*.blend\r\n").map((r: Rule) => r.rule)).toEqual(["/kit/", "*.blend"]);
  });

  it("marks as not read every form it does not hold", () => {
    for (const rule of ["!a", "a?", "[ab]", "a\\b", "a/**/b", "/", "a//b", "./a", "../a"]) expect(ruleOf(rule).read, rule).toBe(false);
  });
});

describe("hostcheck: the row in the tool whole", () => {
  it("prints the row for a small site and keeps it in the record", () => {
    const dist = siteOf("small");
    const record = join(dir, "small.json");
    const r = hostcheck("--skip-build", "--dist", dist, "--record", record);
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    expect(r.out).toContain(`PASS  ${NAME}: 15 rules read (13 with a slash at the start, 2 without); 3 files of the site, none listed`);
    const rec = JSON.parse(readFileSync(record, "utf8"));
    expect(rec.ignore).toEqual({ file: ".vercelignore", there: true, rules: 15, unread: [], noSlash: [], listed: 0, matched: [] });
    expect(rec.lines.filter((l: { name: string }) => l.name === NAME)).toMatchObject([{ name: NAME, pass: true }]); // the row, once, by its name
  }, slow);

  // A failure with and without --strict. With --strict the sound's line fails as well: the made-up site ships no sound.
  it.each([
    ["plain", [], 1],
    ["with --strict", ["--strict"], 2],
  ] as [string, string[], number][])("REFUSES the same site with a file of an ignored folder in it, %s", (how, more, failedLines) => {
    const dist = siteOf(`listed-${more.length}`);
    mkdirSync(join(dist, "kit"), { recursive: true });
    writeFileSync(join(dist, "kit", "a.md"), "not for the site\n");
    const record = join(dir, `listed-${more.length}.json`);
    const r = hostcheck(...more, "--skip-build", "--dist", dist, "--record", record);
    expect(r.code, how).toBe(1);
    expect(r.out).toContain(`FAIL  ${NAME}: 1 of 4 files of the site are listed: kit/a.md (line 4, /kit/)`);
    const rec = JSON.parse(readFileSync(record, "utf8"));
    expect(rec.pass).toBe(false);
    expect(rec.sound.strict).toBe(more.length === 1);
    const failed: string[] = rec.lines.filter((l: { pass: boolean }) => !l.pass).map((l: { name: string }) => l.name);
    expect(failed).toContain(NAME);
    expect(failed).toHaveLength(failedLines); // nothing else is wrong with this site
    expect(rec.ignore).toMatchObject({ there: true, rules: 15, listed: 1, matched: [{ file: "kit/a.md", rule: "/kit/", line: 4 }] });
  }, slow);
});
