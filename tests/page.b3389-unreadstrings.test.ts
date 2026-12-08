// B3389 (a): EVERY STRING VALUE OF THE CONFIG THAT THE BUILT SCRIPT CARRIES AND THE PAGE'S CODE DOES NOT READ.
//
// config/showcase.json holds, beside the numbers and names the page reads, words written for the people and the
// tools of the build: notes, quoted words, file names of the exports. The page's script took the whole file in,
// so they stood in the script of the built folder. The build now takes in only what the page reads
// (vite.config.ts, pageConfig); config/showcase.json itself is unchanged.
//
// The row builds the page in memory with the build's own config (nothing is written; dist/ is not touched), reads
// the config AS THE BUILD TAKES IT IN, and finds which of its string values the page's own files read:
//   READ THROUGH THE TYPE: a copy of src/ is made in the machine's temporary folder beside a copy of the config
//     in which every key that holds a string (or a list of strings) carries one more letter, a different one for
//     each key; the repo's own `tsc` is run over the copy, and every error in a file of the page's script that
//     names such a key is a read of it (`c.clock.note` no longer compiles when `note` is gone). An error that
//     names the key without its letter counts as a read of EVERY key of that name.
//   READ BY A PATH WRITTEN AS A STRING: a file of the page's script writes the key's dotted path in quotes
//     (src/core/validate.ts reads so); that is counted as a read of everything under it.
//   HANDED ON WHOLE: a file of the page's script names an object of the config with nothing read from it on the
//     spot (`Object.keys(c.elevenlabs.voices)`, a cast, an argument, a loop). The checker cannot be asked what
//     becomes of it, so everything under every object of that name is counted as read.
// So the row may call a value read that is not; it is built not to call a value unread that is read. It does not
// see a read through a key put together at run time. tsc over the page's files with the config as the build takes
// it, and the built page run to the seat, are the mend's own checks beside this row.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { build, type Plugin } from "vite";
import { beforeAll, describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "..").replace(/\\/g, "/");
const CONFIG = "config/showcase.json";
/** The file whose quoted words are read as paths of the config even when they are one word long. */
const PATH_READERS = ["src/core/validate.ts"];
const FIRST_LETTER = 0x4e00; // one letter a key, from a run of letters no key of the config uses

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
const onDisk = JSON.parse(fs.readFileSync(path.join(ROOT, CONFIG), "utf8")) as { [key: string]: Json };
const slash = (id: string): string => id.split("?")[0].replace(/\\/g, "/");
const at = (root: Json, dotted: string): Json | undefined => (dotted === "" ? root : dotted.split(".").reduce<Json | undefined>((v, k) => (v !== null && typeof v === "object" ? (Array.isArray(v) ? v[Number(k)] : v[k]) : undefined), root));
const strings = (v: Json | undefined, p: string[] = [], out: { path: string; value: string }[] = []): { path: string; value: string }[] => {
  if (typeof v === "string") out.push({ path: p.join("."), value: v });
  else if (Array.isArray(v)) v.forEach((x, i) => strings(x, [...p, String(i)], out));
  else if (v !== null && typeof v === "object") for (const [k, x] of Object.entries(v)) strings(x, [...p, k], out);
  return out;
};
/** The key to leave out for a value: the value's own key, or its list's when it is a plain value of a list. */
const keyOf = (dotted: string): string => dotted.replace(/(\.\d+)+$/, "");
const escape = (word: string): string => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

let taken: { [key: string]: Json } = {};
let texts: { name: string; text: string }[] = [];
let files: string[] = [];
const read = new Set<string>(); // a key that holds a string or a list of strings, read through the type
const under = new Set<string>(); // everything under this path
const otherErrors: string[] = [];
let tscLines = 0;

const analyse = (): void => {
  const sources = files.filter((f) => /\.(ts|tsx|mjs|js)$/.test(f)).map((file) => ({ file, code: fs.readFileSync(path.join(ROOT, file), "utf8") }));
  const all = sources.map((s) => s.code).join("\n");

  // 1. Read through the type: the repo's tsc over a copy with every string's key renamed.
  const keys = [...new Set(strings(taken).map((s) => keyOf(s.path)))];
  const letterOf = new Map(keys.map((key, i) => [key, String.fromCharCode(FIRST_LETTER + i)]));
  const pathOfLetter = new Map([...letterOf].map(([key, letter]) => [letter, key]));
  const renamed = (v: Json, p: string[]): Json => (Array.isArray(v) ? v.map((x, i) => renamed(x, [...p, String(i)])) : v !== null && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k + (letterOf.get([...p, k].join(".")) ?? ""), renamed(x, [...p, k])])) : v);
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), "b3389-"));
  try {
    fs.cpSync(path.join(ROOT, "src"), path.join(copy, "src"), { recursive: true });
    fs.cpSync(path.join(ROOT, "config"), path.join(copy, "config"), { recursive: true });
    // The page's files that stand outside src/ (lists of lines and sounds, the emulator the tests reach for), so that every import of the copy finds its file.
    fs.cpSync(path.join(ROOT, "tools/emulator"), path.join(copy, "tools/emulator"), { recursive: true });
    for (const file of files.filter((f) => !f.startsWith("src/") && !f.startsWith("config/") && !f.startsWith("tools/emulator/"))) { fs.mkdirSync(path.dirname(path.join(copy, file)), { recursive: true }); fs.copyFileSync(path.join(ROOT, file), path.join(copy, file)); }
    fs.writeFileSync(path.join(copy, CONFIG), JSON.stringify(renamed(taken, [])));
    fs.symlinkSync(path.join(ROOT, "node_modules"), path.join(copy, "node_modules"), "dir");
    const base = JSON.parse(fs.readFileSync(path.join(ROOT, "tsconfig.json"), "utf8")) as { compilerOptions: object };
    fs.writeFileSync(path.join(copy, "tsconfig.json"), JSON.stringify({ compilerOptions: base.compilerOptions, include: ["src"] }));
    let printed = "";
    try { printed = execFileSync(process.execPath, [path.join(ROOT, "node_modules/typescript/lib/tsc.js"), "--noEmit", "--pretty", "false", "-p", copy], { cwd: copy, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { printed = String((e as { stdout?: string }).stdout ?? ""); }
    const names = new Map<string, string[]>(); // a key's last word -> the keys of that name
    for (const key of keys) { const last = key.split(".").pop() as string; names.set(last, [...(names.get(last) ?? []), key]); }
    // An error is its first line and the indented lines under it.
    const errors = printed.split(/\n(?=\S)/).filter((e) => /\): error TS\d+/.test(e));
    tscLines = errors.length;
    for (const error of errors) {
      const file = slash(error.split("(")[0]);
      if (!files.includes(file)) continue;
      const quoted = [...error.matchAll(/'([^'\n]+)'/g)].map((m) => m[1]);
      let named = false;
      for (const word of quoted) {
        const letter = [...word].find((ch) => pathOfLetter.has(ch));
        if (letter && word.length <= 80) { read.add(pathOfLetter.get(letter) as string); named = true; }
        else if (names.has(word)) { for (const key of names.get(word) as string[]) read.add(key); named = true; }
      }
      // A long type printed in the error names its keys with their letters: each is counted.
      for (const ch of error) if (pathOfLetter.has(ch) && !named) { read.add(pathOfLetter.get(ch) as string); }
      if (!named && ![...error].some((ch) => pathOfLetter.has(ch))) otherErrors.push(error.split("\n")[0].slice(0, 200));
    }
  } finally {
    fs.rmSync(copy, { recursive: true, force: true });
  }

  // 2. Read by a path written as a string, and 3. handed on whole.
  const objects: string[] = [];
  const walk = (v: Json, p: string[]): void => {
    if (v === null || typeof v !== "object") return;
    if (p.length && (!Array.isArray(v) || v.some((x) => x !== null && typeof x === "object"))) objects.push(p.join("."));
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, [...p, String(i)]));
    else for (const [k, x] of Object.entries(v)) walk(x, [...p, k]);
  };
  walk(taken, []);
  const everyPath = new Set<string>([...objects, ...strings(taken).flatMap((s) => [s.path, keyOf(s.path)])]);
  const readers = sources.filter((s) => PATH_READERS.includes(s.file)).map((s) => s.code).join("\n");
  for (const dotted of everyPath) {
    const where = dotted.includes(".") ? all : readers;
    if (["\"", "'", "`"].some((q) => where.includes(q + dotted + q)) || where.includes("`" + dotted + ".${") || where.includes(dotted + ".${")) under.add(dotted);
  }
  const lastWords = new Set(objects.filter((o) => !/^\d+$/.test(o.split(".").pop() as string)).map((o) => o.split(".").pop() as string));
  const whole = new Set<string>();
  for (const word of lastWords) {
    const use = new RegExp(`(?:\\.|\\?\\.)${escape(word)}\\b(?!\\s*(?:\\.|\\?\\.|\\[)|[\\w$])|[{,]\\s*${escape(word)}\\s*(?::\\s*\\w+\\s*)?[,}][^;=]*=`, "g");
    for (const s of sources) {
      for (const m of s.code.matchAll(use)) {
        // `const T = config.talk;` and then `T.` everywhere: the type goes on with the name, tsc sees what is read.
        const lineStart = s.code.lastIndexOf("\n", m.index) + 1;
        const lineEnd = s.code.indexOf("\n", m.index);
        const line = s.code.slice(lineStart, lineEnd < 0 ? undefined : lineEnd);
        if (/^\s*(\/\/|\*|\/\*)/.test(line)) continue;
        const alias = line.match(/^\s*(?:export\s+)?const\s+(\w+)\s*=\s*[\w.]+;\s*(?:\/\/.*)?$/);
        if (alias) {
          const uses = [...s.code.matchAll(new RegExp(`\\b${alias[1]}\\b(.?.?)`, "g"))].filter((u) => u.index < lineStart || u.index > (lineEnd < 0 ? s.code.length : lineEnd));
          if (!line.startsWith("export") && uses.every((u) => /^(\.|\?\.|\[)/.test(u[1]))) continue;
        }
        whole.add(word);
      }
    }
  }
  for (const o of objects) if (whole.has(o.split(".").pop() as string)) under.add(o);
};

const isRead = (dotted: string): boolean => {
  if (read.has(dotted) || read.has(keyOf(dotted))) return true;
  const parts = dotted.split(".");
  for (let n = parts.length; n >= 1; n--) if (under.has(parts.slice(0, n).join("."))) return true;
  return false;
};

beforeAll(async () => {
  const seen: Record<string, string> = {};
  const reader: Plugin = { name: "b3389-reads-what-the-build-takes-in", enforce: "pre", transform(code, id) { if (slash(id).endsWith("/" + CONFIG)) seen[CONFIG] = code; return null; } };
  const made = await build({ root: ROOT, configFile: path.join(ROOT, "vite.config.ts"), logLevel: "silent", publicDir: false, build: { write: false }, plugins: [reader] });
  const outputs = (Array.isArray(made) ? made : [made]).flatMap((one) => ("output" in one ? one.output : []));
  texts = outputs.map((o) => ({ name: o.fileName, text: o.type === "chunk" ? o.code : typeof o.source === "string" ? o.source : Buffer.from(o.source).toString("latin1") }));
  taken = JSON.parse(seen[CONFIG] ?? "null") as { [key: string]: Json };
  files = [...new Set(outputs.flatMap((o) => (o.type === "chunk" ? o.moduleIds : [])).map(slash))].filter((id) => id.startsWith(ROOT + "/") && !id.includes("/node_modules/") && fs.existsSync(id)).map((id) => id.slice(ROOT.length + 1));
  analyse();
}, 300_000);

describe("B3389 (a): the built script carries no string value of the config that the page's code does not read", () => {
  it("the row reads something: the page's files, the config as the build takes it, the checker's reads", () => {
    expect(files.length, "files of the page's own script").toBeGreaterThan(100);
    expect(strings(onDisk).length, "string values of config/showcase.json").toBeGreaterThan(400);
    expect(read.size, "keys tsc saw read through the config's type").toBeGreaterThan(10);
    expect(tscLines, "errors tsc printed over the copy").toBeGreaterThan(10);
  });

  it("no file of the page's script hands the whole config to something that lists its keys or writes it out", () => {
    const found = files.filter((f) => /\.(ts|mjs)$/.test(f)).filter((f) => /Object\.(keys|values|entries)\(\s*(config|raw)\s*\)|JSON\.stringify\(\s*(config|raw)\s*[,)]|\.\.\.(config|raw)\b(?!\.)/.test(fs.readFileSync(path.join(ROOT, f), "utf8")));
    expect(found).toEqual([]);
    expect(otherErrors, "errors of tsc over the copy, in files of the page, that name no key of the config").toEqual([]);
  });

  it("no string value the page's code does not read stands in the config the build takes in", () => {
    const all = strings(onDisk);
    const carried = strings(taken);
    const unread = carried.filter((s) => !isRead(s.path));
    const byGroup = new Map<string, Set<string>>();
    for (const s of unread) { const g = s.path.split(".")[0]; byGroup.set(g, (byGroup.get(g) ?? new Set()).add(keyOf(s.path))); }
    console.info(`B3389 (a) MEASURED: ${files.length} files of the page's script; tsc over the copy printed ${tscLines} errors, ${read.size} keys read through the type, ${under.size} paths read whole; ${all.length} string values on disk (${all.reduce((n, s) => n + s.value.length, 0)} characters), read by the page's code ${all.filter((s) => isRead(s.path)).length}; carried by the build ${carried.length} (${carried.reduce((n, s) => n + s.value.length, 0)} characters); carried and not read ${unread.length} (${unread.reduce((n, s) => n + s.value.length, 0)} characters) in ${byGroup.size} groups`);
    // What the row calls read only because it cannot tell (an object handed on whole, or a path in quotes), and the notes among it: still carried.
    const byType = carried.filter((s) => read.has(s.path) || read.has(keyOf(s.path)));
    const cautious = carried.filter((s) => isRead(s.path) && !byType.includes(s));
    const notes = [...new Set(cautious.filter((s) => /note|words/i.test(s.path.split(".").filter((part) => !/^\d+$/.test(part)).pop() as string)).map((s) => keyOf(s.path).replace(/\.\d+(?=\.|$)/g, ".*")))];
    console.info(`B3389 (a) MEASURED: of the ${carried.length} carried, read through the type ${byType.length}; counted as read because the row cannot tell ${cautious.length} (${cautious.reduce((n, s) => n + s.value.length, 0)} characters); of those, keys named note or words ${notes.length}: ${notes.join(", ")}`);
    for (const [group, keys] of byGroup) console.info(`B3389 (a) carried and not read, ${group} (${keys.size}): ${[...keys].join(", ")}`);
    expect(unread.map((s) => s.path)).toEqual([]);
  });

  it("every string value the page's code reads is there, equal to the one on disk", () => {
    const gone = strings(onDisk).filter((s) => isRead(s.path) && at(taken, s.path) !== s.value).map((s) => s.path);
    expect(gone).toEqual([]);
  });

  it("the text of every file the build makes holds none of the long values left out", () => {
    const sources = files.filter((f) => f !== CONFIG).map((f) => fs.readFileSync(path.join(ROOT, f), "utf8"));
    const kept = strings(taken);
    // Looked for: a value left out, long enough to be told apart, whose first 40 characters no file of the page writes itself and no value still carried holds.
    const left = strings(onDisk).filter((s) => at(taken, s.path) === undefined && s.value.length >= 24 && !sources.some((code) => code.includes(s.value.slice(0, 40))) && !kept.some((k) => k.value.includes(s.value.slice(0, 40))));
    const found = left.map((s) => ({ path: s.path, times: texts.reduce((n, t) => n + t.text.split(s.value.slice(0, 40)).length - 1, 0) })).filter((f) => f.times > 0);
    console.info(`B3389 (a) MEASURED: ${texts.length} files from the build, ${texts.reduce((n, t) => n + t.text.length, 0)} characters; looked for the first 40 characters of ${left.length} values left out; found ${found.length}`);
    expect(found).toEqual([]);
  });
});
