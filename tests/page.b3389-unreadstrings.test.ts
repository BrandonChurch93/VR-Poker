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
//   HANDED ON (B3427 (5), the finer row): the type checker itself is asked, through TypeScript's programming
//     interface (tools/lib/configreads.mjs, where the rules are written out): of every name in a file of the page
//     which key of the config it is (NAMED: read), and of every expression that is an object of the config what is
//     done with it on the spot. A key read from it, a plain name, a test, a loop: the walk goes on where the name
//     stands next. Handed to a written shape: the keys that shape names are read. Handed to a type that holds
//     anything, or used in a way the row has no rule for: EVERYTHING under the object counts as read, and the row
//     prints the object, the file and line, the reason and how many string values stay in for it.
//   THE CONFIG AS THE BUILD TAKES IT COMPILES: the repo's tsc over the same copy with the config the build takes
//     in, unrenamed: an error in a file of the page's script is a read of something left out.
// So the row may call a value read that is not; it is built not to call a value unread that is read. It does not
// see: a key put together at run time further down than the object's own values (`c.seat[name]` counts the values
// of seat itself); an object that HOLDS the config handed to a function that takes anything, other than
// JSON.stringify, structuredClone, Object.values/entries/assign, postMessage, console.* and a cast to any or
// unknown; a file the build does not put into the page's script. The built page run to the seat and a same-tick
// pair of frames are the mend's own checks beside this row.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { build, type Plugin } from "vite";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { configReads, norm } from "../tools/lib/configreads.mjs";
import { validateConfig } from "../src/core/validate";

// The startup check is run here with its list of keys empty: asking whether a key is THERE reads no value (the
// build takes a key off the built list with the key itself, vite.config.ts); every other question it asks does.
vi.mock("../src/core/required-keys.json", () => ({ default: { keys: [] } }));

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
const keyOf = (dotted: string): string => { const parts = dotted.split("."); while (parts.length > 1 && /^\d+$/.test(parts[parts.length - 1]) && Array.isArray(at(onDisk, parts.slice(0, -1).join(".")))) parts.pop(); return parts.join("."); };
const escape = (word: string): string => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

let taken: { [key: string]: Json } = {};
let texts: { name: string; text: string }[] = [];
let files: string[] = [];
const read = new Set<string>(); // a key that holds a string or a list of strings, read through the type
const readExact = new Set<string>(); // of those, the ones an error of tsc names by their own letter
const under = new Set<string>(); // everything under this path
const otherErrors: string[] = [];
let tscLines = 0;
let named = new Map<string, string[]>(); // the checker: a key of the config (list places as *) -> the places that name it
let handed = new Map<string, string[]>(); // the checker: an object handed on whole -> the places and the reason
let rowCounts = { files: 0, places: 0, objects: 0, spreadObjects: 0, twins: 0 };
let noRule: [string, number][] = [];
const startup = new Set<string>(); // the startup check, run for real: the keys whose string value it got
let sites = new Set<string>(); // the checker: every place that names a key, as file:line:name
const bare = { errors: 0, compared: [] as string[], others: 0 }; // tsc over the copy with every string's key taken out: the places it finds a key missing
let plainErrors: string[] | null = null; // tsc over the copy with the config as the build takes it, errors in the page's files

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
    fs.symlinkSync(path.join(ROOT, "node_modules"), path.join(copy, "node_modules"), "dir");
    const base = JSON.parse(fs.readFileSync(path.join(ROOT, "tsconfig.json"), "utf8")) as { compilerOptions: object };
    fs.writeFileSync(path.join(copy, "tsconfig.json"), JSON.stringify({ compilerOptions: base.compilerOptions, include: ["src"] }));
    // 0. The config as the build takes it, unrenamed: an error in a file of the page is a read of something left out.
    fs.writeFileSync(path.join(copy, CONFIG), JSON.stringify(taken));
    let plain = "";
    try { plain = execFileSync(process.execPath, [path.join(ROOT, "node_modules/typescript/lib/tsc.js"), "--noEmit", "--pretty", "false", "-p", copy], { cwd: copy, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { plain = String((e as { stdout?: string }).stdout ?? ""); }
    plainErrors = plain.split(/\n(?=\S)/).filter((e) => /\): error TS\d+/.test(e) && files.includes(slash(e.split("(")[0]))).map((e) => e.split("\n")[0].slice(0, 220));
    // 0b. Every key that holds a string or a list of strings taken out: each place tsc then finds a key missing is a read through the type, by file, line and name.
    const without = (v: Json, p: string[]): Json => (Array.isArray(v) ? v.map((x, i) => without(x, [...p, String(i)])) : v !== null && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([k]) => !letterOf.has([...p, k].join("."))).map(([k, x]) => [k, without(x, [...p, k])])) : v);
    fs.writeFileSync(path.join(copy, CONFIG), JSON.stringify(without(taken, [])));
    let missing = "";
    try { missing = execFileSync(process.execPath, [path.join(ROOT, "node_modules/typescript/lib/tsc.js"), "--noEmit", "--pretty", "false", "-p", copy], { cwd: copy, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { missing = String((e as { stdout?: string }).stdout ?? ""); }
    for (const error of missing.split(/\n(?=\S)/).filter((e) => /\): error TS\d+/.test(e))) {
      const head = error.split("\n")[0]; const where = head.match(/^(.*)\((\d+),\d+\): error TS\d+: /);
      if (!where || !files.includes(slash(where[1]))) continue;
      bare.errors++;
      const key = head.match(/Property '([^']+)' does not exist on type/);
      if (key) bare.compared.push(`${slash(where[1])}:${where[2]}:${key[1]}`); else bare.others++;
    }
    fs.writeFileSync(path.join(copy, CONFIG), JSON.stringify(renamed(taken, [])));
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
      // Told apart: a short quoted word that carries a key's letter (`Property 'note' does not exist ... Did you mean 'note\u4e07'?`) is a read of that one key.
      const exact = quoted.filter((word) => /^[\w$]+$/.test(word.slice(0, -1)) && pathOfLetter.has(word.slice(-1))).map((word) => pathOfLetter.get(word.slice(-1)) as string);
      for (const key of exact) { read.add(key); readExact.add(key); }
      let named = exact.length > 0;
      if (!named) {
        named = quoted.some((word) => names.has(word));
        // Not told apart: the error prints a long type with many keys' letters (each is counted), or names a key without its letter (every key of that name is counted).
        for (const ch of error) if (pathOfLetter.has(ch)) read.add(pathOfLetter.get(ch) as string);
        for (const word of quoted) for (const key of names.get(word) ?? []) read.add(key);
      }
      if (!named && ![...error].some((ch) => pathOfLetter.has(ch))) otherErrors.push(error.split("\n")[0].slice(0, 200));
    }
  } finally {
    fs.rmSync(copy, { recursive: true, force: true });
  }

  // 2. Read by a path written as a string, (3., handed on, is asked of the checker in beforeAll).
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
};

/** Why a value counts as read: the checker names its key; the startup check got it when run; it is under an object handed on whole (which one). */
const why = (dotted: string): { how: "named" | "startup" | "handed"; object?: string } | null => {
  if (named.has(norm(dotted)) || named.has(norm(keyOf(dotted)))) return { how: "named" };
  if (startup.has(dotted) || startup.has(keyOf(dotted))) return { how: "startup" };
  const normed = norm(dotted).split(".");
  for (let n = normed.length - 1; n >= 0; n--) if (handed.has(normed.slice(0, n).join("."))) return { how: "handed", object: normed.slice(0, n).join(".") };
  return null;
};
/** What the two older rules said, no longer counted (printed beside the result): a bare name or a long type in an error of tsc over the renamed copy; a path in quotes in a file of the page. */
const olderRules = (dotted: string): boolean => {
  if (read.has(dotted) || read.has(keyOf(dotted))) return true;
  const parts = dotted.split(".");
  for (let n = parts.length; n >= 1; n--) if (under.has(parts.slice(0, n).join("."))) return true;
  return false;
};
const isRead = (dotted: string): boolean => why(dotted) !== null;

beforeAll(async () => {
  const seen: Record<string, string> = {};
  const reader: Plugin = { name: "b3389-reads-what-the-build-takes-in", enforce: "pre", transform(code, id) { if (slash(id).endsWith("/" + CONFIG)) seen[CONFIG] = code; return null; } };
  const made = await build({ root: ROOT, configFile: path.join(ROOT, "vite.config.ts"), logLevel: "silent", publicDir: false, build: { write: false }, plugins: [reader] });
  const outputs = (Array.isArray(made) ? made : [made]).flatMap((one) => ("output" in one ? one.output : []));
  texts = outputs.map((o) => ({ name: o.fileName, text: o.type === "chunk" ? o.code : typeof o.source === "string" ? o.source : Buffer.from(o.source).toString("latin1") }));
  taken = JSON.parse(seen[CONFIG] ?? "null") as { [key: string]: Json };
  files = [...new Set(outputs.flatMap((o) => (o.type === "chunk" ? o.moduleIds : [])).map(slash))].filter((id) => id.startsWith(ROOT + "/") && !id.includes("/node_modules/") && fs.existsSync(id)).map((id) => id.slice(ROOT.length + 1));
  analyse();
  const asked = await configReads({ root: ROOT, files: files.filter((f) => /\.(ts|tsx)$/.test(f)), pathReaders: PATH_READERS });
  named = asked.named; handed = asked.handed; sites = asked.sites;
  // The startup check run for real over the config on disk, every value it gets written down. Its facts are given one made-up row each, so that every question it asks of the config inside a loop over a fact is asked once.
  const recording = (v: Json, p: string[]): Json => (v !== null && typeof v === "object" ? new Proxy(v, { get(target, key, receiver) {
    const x = Reflect.get(target, key, receiver) as Json;
    if (typeof key !== "string" || !Object.prototype.hasOwnProperty.call(target, key)) return x;
    const here = [...p, key].join(".");
    if (typeof x === "string") { startup.add(here); startup.add(keyOf(here)); }
    return x !== null && typeof x === "object" ? recording(x, [...p, key]) : x;
  } }) : v);
  const row = { id: "x", speaker: "Sal", kind: "line", lands: "x", gap_seconds: 1, sound_id: "x" };
  for (const facts of [{}, { files: [], look: {} }, { files: ["x"], musicFiles: ["x"], lines: [row], sounds: [{ id: "x" }], reviewSet: { pieces: [{ key: "x", ids: ["x"] }] }, look: {}, parts: { rows: [{ id: "x", unit: "x", state: "x", grip: "x" }] }, grips: ["x"] }]) validateConfig(recording(onDisk, []), facts); rowCounts = asked.counts; noRule = asked.noRule;
}, 300_000);

describe("B3389 (a): the built script carries no string value of the config that the page's code does not read", () => {
  it("the row reads something: the page's files, the config as the build takes it, the checker's reads", () => {
    expect(files.length, "files of the page's own script").toBeGreaterThan(100);
    expect(strings(onDisk).length, "string values of config/showcase.json").toBeGreaterThan(400);
    expect(read.size, "keys tsc saw read through the config's type").toBeGreaterThan(10);
    expect(tscLines, "errors tsc printed over the copy").toBeGreaterThan(10);
    expect(rowCounts.files, "files of the page the checker was asked about").toBeGreaterThan(100);
    expect(rowCounts.objects, "places where the checker found an object of the config").toBeGreaterThan(1000);
    expect(named.size, "keys of the config the checker found named").toBeGreaterThan(100);
    expect(startup.size, "keys whose string value the startup check got when run").toBeGreaterThan(20);
  });

  it("the checker names every key tsc saw read over the renamed copy, and the page's files compile against the config as the build takes it", () => {
    const exactOnly = [...readExact].filter((key) => !named.has(norm(key)));
    const tscOnly = [...read].filter((key) => !named.has(norm(key)));
    console.info(`B3427 (5) MEASURED: keys tsc saw read over the renamed copy ${read.size}, ${readExact.size} of them told apart by the key's own letter; told apart and not named by the checker ${exactOnly.length}${exactOnly.length ? ": " + exactOnly.join(", ") : ""}; not told apart (a long type or a bare name in the error) and not named by the checker ${tscOnly.length - exactOnly.length}: ${[...new Set(tscOnly.filter((key) => !exactOnly.includes(key)).map(norm))].join(", ")}; errors of tsc in the page's files with the config as the build takes it ${plainErrors?.length ?? "not run"}`);
    const unseen = bare.compared.filter((place) => !sites.has(place));
    console.info(`B3427 (5) MEASURED: with every key that holds a string taken out of the copy's config, tsc printed ${bare.errors} errors in the page's files; ${bare.compared.length} of them name a key missing at a file and line (${new Set(bare.compared).size} places), ${bare.others} say something else; places where tsc misses a key and the checker named none ${unseen.length}${unseen.length ? ": " + unseen.slice(0, 40).join(", ") : ""}; places the checker names a key at ${sites.size}`);
    expect(unseen, "places where tsc finds a key of the config missing and the checker named none").toEqual([]);
    expect(bare.compared.length, "places tsc finds a key missing at").toBeGreaterThan(20);
    expect(exactOnly, "keys tsc saw read by their own letter that the checker does not name").toEqual([]);
    expect(plainErrors).toEqual([]);
    expect(noRule, "uses of an object of the config the row has no rule for (each counted as read whole)").toEqual([]);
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
    // How each carried value counts as read, and what stays in only because the row cannot tell (B3458: each object, its place, its reason, its count).
    const by = (how: string): { path: string; value: string }[] => carried.filter((s) => why(s.path)?.how === how);
    const chars = (list: { value: string }[]): number => list.reduce((n, s) => n + s.value.length, 0);
    console.info(`B3427 (5) MEASURED: the checker was asked about ${rowCounts.files} files, ${rowCounts.places} places, ${rowCounts.objects} of them an object of the config (${rowCounts.spreadObjects} new objects with one spread into them, ${rowCounts.twins} pairs of objects of one shape the checker gives one type); of the ${carried.length} carried: the checker names the key of ${by("named").length} (${chars(by("named"))} characters); the startup check gets ${by("startup").length} more when run (${chars(by("startup"))} characters); under an object handed on whole ${by("handed").length} (${chars(by("handed"))} characters); none of these ${unread.length} (${chars(unread)} characters)`);
    const kept = by("handed");
    const objects = [...handed].map(([object, places]) => ({ object, places, values: kept.filter((s) => why(s.path)?.object === object) }));
    console.info(`B3427 (5) MEASURED: objects of the config that fall to the cautious side ${objects.length}; string values kept in for them ${kept.length} (${chars(kept)} characters), in ${objects.filter((o) => o.values.length > 0).length} of the objects`);
    for (const o of objects.sort((a, b) => b.values.length - a.values.length || a.object.localeCompare(b.object))) console.info(`B3427 (5) cautious: ${o.object === "" ? "(the whole config)" : o.object}: ${o.values.length} string values kept (${chars(o.values)} characters)${o.values.length ? ": " + [...new Set(o.values.map((s) => norm(keyOf(s.path))))].join(", ") : ""}; ${o.places.join("; ")}`);
    const onlyStartup = [...new Set(by("startup").map((s) => norm(keyOf(s.path))))];
    console.info(`B3427 (5) MEASURED: keys carried for the startup check alone ${onlyStartup.length}: ${onlyStartup.join(", ")}`);
    const older = unread.filter((s) => olderRules(s.path));
    console.info(`B3427 (5) MEASURED: of the ${unread.length} not read, the two older rules (a bare name or a long type in an error of tsc over the renamed copy; a path in quotes in a file of the page) would have counted ${older.length} as read (${chars(older)} characters)`);
    const notes = [...new Set(carried.filter((s) => why(s.path) !== null && /note|words/i.test(s.path.split(".").filter((part) => !/^\d+$/.test(part)).pop() as string)).map((s) => `${norm(keyOf(s.path))} (${why(s.path)?.how})`))];
    console.info(`B3427 (5) MEASURED: keys named note or words still carried ${notes.length}: ${notes.join(", ")}`);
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
