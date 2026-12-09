// B3361 (2): THE BUILT SCRIPT CARRIES NO KEY OF `manager` OR `repo` THAT THE PAGE'S CODE DOES NOT READ.
//
// config/showcase.json holds two groups written for the people and the tools of the build, not for the page:
// `manager` (whose chat it is, his words, how he is written to) and `repo` (addresses, limits on files). The
// page's script took the whole file in, so all of both rode in the script of the built folder, where anyone who
// opens the page's source reads them. config/showcase.json itself is unchanged; the tools and the tests read it
// from disk and see all of it.
//
// The row builds the page in memory with the build's own config (nothing is written; dist/ is not touched) and reads:
//   1. the config AS THE BUILD TAKES IT IN (after vite.config.ts, pageConfig): a key of the two groups stands
//      there only when a file of the page's own script reads it;
//   2. every key the page's code reads is still there, and still equal to the one on disk;
//   3. the startup check's list AS THE BUILD TAKES IT IN asks for no key of the two groups that was left out
//      (else the built page stops at its start with "missing key");
//   4. the text of every file the build makes: 0 of each left-out key's name where the name is the group's own,
//      and 0 of each left-out value of 12 characters or more that no file of the page writes itself.
//
// "The page's code reads it": a file that went into the built script (the build's own list of them), other than the
// config and the startup check's list, writes `<group>.<key>` outside a comment line. A file that takes a group
// WHOLE (`.repo` with no key after it) is a fault of its own here: the row could not say what it reads.
import fs from "node:fs";
import path from "node:path";
import { build, type Plugin } from "vite";
import { beforeAll, describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "..");
const GROUPS = ["manager", "repo"] as const;
const CONFIG = "config/showcase.json";
const REQUIRED = "src/core/required-keys.json";

type Dict = Record<string, unknown>;
const onDisk = JSON.parse(fs.readFileSync(path.join(ROOT, CONFIG), "utf8")) as Record<string, Dict>;
const count = (text: string, word: string): number => text.split(word).length - 1;
const slash = (id: string): string => id.split("?")[0].replace(/\\/g, "/");

let taken: Record<string, Dict | undefined> = {};
let listTaken: string[] = [];
let texts: { name: string; text: string }[] = [];
let sources: { file: string; code: string }[] = [];

beforeAll(async () => {
  // Reads what the build takes in, after the build's own plugins of the same order have had it (vite.config.ts's stand first).
  const seen: Record<string, string> = {};
  const reader: Plugin = {
    name: "b3361-reads-what-the-build-takes-in",
    enforce: "pre",
    transform(code, id) {
      for (const file of [CONFIG, REQUIRED]) if (slash(id).endsWith("/" + file)) seen[file] = code;
      return null;
    },
  };
  const made = await build({ root: ROOT, configFile: path.join(ROOT, "vite.config.ts"), logLevel: "silent", publicDir: false, build: { write: false }, plugins: [reader] });
  const outputs = (Array.isArray(made) ? made : [made]).flatMap((one) => ("output" in one ? one.output : []));
  texts = outputs.map((o) => ({ name: o.fileName, text: o.type === "chunk" ? o.code : typeof o.source === "string" ? o.source : Buffer.from(o.source).toString("latin1") }));
  taken = JSON.parse(seen[CONFIG] ?? "null") as Record<string, Dict | undefined>;
  listTaken = (JSON.parse(seen[REQUIRED] ?? "null") as { keys: string[] }).keys;
  const ids = new Set(outputs.flatMap((o) => (o.type === "chunk" ? o.moduleIds : [])).map(slash));
  sources = [...ids]
    .filter((id) => id.startsWith(ROOT.replace(/\\/g, "/") + "/") && !id.includes("/node_modules/") && fs.existsSync(id))
    .map((id) => ({ file: id.slice(ROOT.length + 1), code: fs.readFileSync(id, "utf8") }))
    .filter((s) => s.file !== CONFIG && s.file !== REQUIRED);
}, 300_000);

const codeLines = (code: string): string[] => code.split("\n").filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line));
const readers = (group: string, key: string): string[] => sources.filter((s) => codeLines(s.code).some((line) => new RegExp(`\\b${group}\\.${key}\\b`).test(line))).map((s) => s.file);
const pairs = (): { group: string; key: string; value: unknown; readBy: string[] }[] => GROUPS.flatMap((group) => Object.entries(onDisk[group]).map(([key, value]) => ({ group, key, value, readBy: readers(group, key) })));

describe("B3361 (2): the built script carries no key of manager or repo that the page's code does not read", () => {
  it("the row reads something: the build's own files, the config as the build takes it, and both groups on disk", () => {
    expect(sources.length, "files of the page's own script").toBeGreaterThan(100);
    expect(sources.some((s) => s.file === "src/core/validate.ts"), "src/core/validate.ts is one of them").toBe(true);
    expect(texts.some((t) => t.name.endsWith(".js") && t.text.length > 1_000_000), "the page's main script came out of the build").toBe(true);
    for (const group of GROUPS) expect(Object.keys(onDisk[group]).length, `${CONFIG}: ${group}`).toBeGreaterThan(5);
    // Outside the two groups nothing but words is touched: every number, yes-or-no and list of them is as on disk.
    // (The words of the other groups that the page does not read are left out since B3389 (a); tests/page.b3389-unreadstrings holds those.)
    const noWords = (v: unknown): unknown => (Array.isArray(v) ? v.map(noWords) : v !== null && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x !== "string" && !(Array.isArray(x) && x.every((one) => typeof one === "string"))).map(([k, x]) => [k, noWords(x)])) : v);
    for (const key of Object.keys(onDisk)) if (!(GROUPS as readonly string[]).includes(key) && typeof onDisk[key] !== "string") expect(noWords(taken[key]), `${key}, as the build takes it, its words aside`).toEqual(noWords(onDisk[key]));
  });

  it("no file of the page's script takes a group whole", () => {
    const whole = sources.flatMap((s) => codeLines(s.code).flatMap((line, i) => (/(\.|\[["'`])(manager|repo)(["'`]\])?(?![\w.])/.test(line) && !/\b(manager|repo)\.\w/.test(line) ? [`${s.file}: ${line.trim().slice(0, 120)}`] : [])));
    expect(whole).toEqual([]);
  });

  it("a key of manager or repo stands in the config the build takes in only when the page's code reads it", () => {
    const rows = pairs();
    const carried = rows.filter((r) => taken[r.group] !== undefined && r.key in (taken[r.group] as Dict));
    const unread = carried.filter((r) => r.readBy.length === 0).map((r) => `${r.group}.${r.key}`);
    console.info(`B3361 (2) MEASURED: ${sources.length} files of the page's own script read; of ${rows.length} keys of manager and repo on disk, read by the page's code: ${rows.filter((r) => r.readBy.length).map((r) => `${r.group}.${r.key} (${r.readBy.join(", ")})`).join("; ") || "none"}; carried by the build: ${carried.length} (${carried.map((r) => `${r.group}.${r.key}`).join(", ") || "none"}); carried and not read: ${unread.length}`);
    expect(unread).toEqual([]);
  });

  it("every key the page's code reads is there, equal to the one on disk", () => {
    for (const r of pairs().filter((p) => p.readBy.length)) expect((taken[r.group] ?? {})[r.key], `${r.group}.${r.key}, read by ${r.readBy.join(", ")}`).toEqual(r.value);
  });

  it("the startup check's list, as the build takes it, asks for no key of the two groups that was left out", () => {
    const asked = listTaken.filter((k) => (GROUPS as readonly string[]).includes(k.split(".")[0]));
    const missing = asked.filter((k) => k.split(".").reduce<unknown>((v, part) => (v !== null && typeof v === "object" ? (v as Dict)[part] : undefined), taken) === undefined);
    console.info(`B3361 (2) MEASURED: the startup check's list as the build takes it: ${listTaken.length} keys, of manager and repo ${asked.length} (${asked.join(", ") || "none"}); asked for and left out: ${missing.length}`);
    expect(missing).toEqual([]);
  });

  it("the text of every file the build makes: 0 of each left-out key's own name and of each left-out long value", () => {
    const unread = pairs().filter((r) => r.readBy.length === 0);
    // A name is the group's own when no file of the page writes the word itself.
    const names = unread.filter((r) => !sources.some((s) => new RegExp(`\\b${r.key}\\b`).test(s.code))).map((r) => ({ what: `the name ${r.group}.${r.key}`, word: new RegExp(`\\b${r.key}["'\`]?:`, "g") }));
    const values = unread.filter((r) => typeof r.value === "string" && r.value.length >= 12 && !sources.some((s) => s.code.includes((r.value as string).slice(0, 40)))).map((r) => ({ what: `the value of ${r.group}.${r.key}`, word: (r.value as string).slice(0, 40) }));
    const found = [...names.map((n) => ({ what: n.what, times: texts.reduce((sum, t) => sum + (t.text.match(n.word)?.length ?? 0), 0) })), ...values.map((v) => ({ what: v.what, times: texts.reduce((sum, t) => sum + count(t.text, v.word), 0) }))];
    console.info(`B3361 (2) MEASURED: ${texts.length} files from the build, ${texts.reduce((n, t) => n + t.text.length, 0)} characters; looked for ${names.length} names and ${values.length} values; ${found.map((f) => `${f.what}: ${f.times}`).join("; ")}`);
    expect(found.filter((f) => f.times > 0)).toEqual([]);
  });
});
