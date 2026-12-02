#!/usr/bin/env node
// npm run sound:played [-- --check]
// WHAT PLAYS EACH SOUND OF THE GAME'S OWN (the manager's call M49, job 3): one table, made by this
// tool and never by hand, written to src/sound/PLAYED.md. For each row of sound/sounds.json that is
// not the shop's: the lines of the game's code that write that sound into the log today, or, where
// no line does, the unit and phase that will. The code names no unit and no phase for a sound that
// nothing plays, so such a row says UNKNOWN. Nothing is guessed.
// Beside it stands what the kit and the script STATE of such a row (`statedOf`): the lines that name
// its id, and a phase where a page gives one. That is what a page says, not what the code does.
//
// How a line counts as "plays it": the tool reads every .ts file of src/ (not src/sound/testing/,
// which is made-up nights for tests) and finds
//   1. a call of a WRITER (`sounding(`, `addSound(`, `startBed(`) that holds the id as a string, or a
//      name that stands for it: `const NAME = "id"`, or `OBJ.key` of `const OBJ = { key: "id" }`,
//      in the file that defines the name or one that imports it;
//   2. the ROADS below: a stretch of code whose ids reach a writer by a loop or a returned value.
// A line that only names the id (a talk fact of the same name, a level rule) is listed apart and is
// not a play. An id built from parts at run time would be missed: the tool says how many writer
// calls it could not read an id from, and lists them, so that nothing hides.
// --check: writes nothing; exit 1 when src/sound/PLAYED.md is not what the tool would write now.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const here = dirname(new URL(import.meta.url).pathname);
export const ROOT = resolve(here, "../../..");
export const OUT = "src/sound/PLAYED.md";
const WRITERS = ["sounding", "addSound", "startBed"];

/** Stretches of code whose ids reach a writer indirectly. A road that is not found is a failure, not a silence. */
export const ROADS = [
  { file: "src/sound/system.ts", from: "export const soundOfHappening", to: "\n};", why: "returned by soundOfHappening; stepGame hands it to `sounding`" },
  { file: "src/sound/system.ts", from: "const BEDS:", to: "\n];", why: "a row of BEDS; stepBeds starts it by `startBed`" },
];

const walk = (dir, out = []) => {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith(".ts") && !name.endsWith(".d.ts") && !name.endsWith(".test.ts")) out.push(p);
  }
  return out;
};

/** The files the tool reads: [path from the root, text]. */
export const readTree = (root = ROOT) =>
  walk(join(root, "src"))
    .map((p) => [relative(root, p).split("\\").join("/"), readFileSync(p, "utf8")])
    .filter(([p]) => !p.startsWith("src/sound/testing/"));

const lineAt = (text, index) => text.slice(0, index).split("\n").length;
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Comments blanked out, the length and the line breaks kept, so that a word in a comment is no code. */
const noComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (m, a) => a + " ".repeat(m.length - a.length));

/** The text of a call from its opening bracket to the matching one. */
const callText = (text, open) => {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === "(") depth++;
    else if (text[i] === ")" && --depth === 0) return text.slice(open, i + 1);
  }
  return text.slice(open);
};

/**
 * The table's facts from the list's rows and the files. Pure: the test feeds it a made-up tree.
 * `rows`: [{ id, group, source, when }]. `files`: [[path, text]].
 */
export const playedTable = (rows, files, papers = null) => {
  const ids = new Set(rows.map((r) => r.id));
  const code = files.map(([path, text]) => [path, noComments(text)]);
  // Names that stand for an id: const NAME = "id", and OBJ.key of const OBJ = { key: "id" }.
  const names = []; // { file, ref (a regular expression's source), id }
  for (const [path, text] of code) {
    for (const m of text.matchAll(/\bconst\s+([A-Za-z_$][\w$]*)\s*(?::[^=\n]+)?=\s*["'`]([^"'`\n]+)["'`]/g)) if (ids.has(m[2])) names.push({ file: path, name: m[1], ref: `(?<![\\w$.])${escape(m[1])}(?![\\w$])`, id: m[2] });
    for (const m of text.matchAll(/\bconst\s+([A-Za-z_$][\w$]*)\s*(?::[^=\n]+)?=\s*\{/g)) {
      const open = m.index + m[0].length - 1;
      let depth = 0;
      let end = open;
      for (; end < text.length; end++) {
        if (text[end] === "{") depth++;
        else if (text[end] === "}" && --depth === 0) break;
      }
      for (const k of text.slice(open, end).matchAll(/([A-Za-z_$][\w$]*)\s*:\s*["'`]([^"'`\n]+)["'`]/g)) if (ids.has(k[2])) names.push({ file: path, name: m[1], ref: `(?<![\\w$.])${escape(m[1])}\\.${escape(k[1])}(?![\\w$])`, id: k[2] });
    }
  }
  const sees = (path, text, n) => n.file === path || new RegExp(`import[^;]*[{,\\s]${escape(n.name)}[\\s,}][^;]*from\\s*["'][^"']*${escape(n.file.split("/").pop().replace(/\.ts$/, ""))}["']`).test(text);

  const plays = new Map(rows.map((r) => [r.id, []]));
  const add = (id, at) => {
    const list = plays.get(id);
    if (list && !list.some((p) => p.file === at.file && p.line === at.line)) list.push(at);
  };
  const unread = [];
  for (const [path, text] of code) {
    const mine = names.filter((n) => sees(path, text, n));
    for (const m of text.matchAll(new RegExp(`(?<![\\w$.])(${WRITERS.join("|")})\\(`, "g"))) {
      const open = m.index + m[0].length - 1;
      const call = callText(text, open);
      const found = [];
      for (const s of call.matchAll(/["'`]([^"'`\n]+)["'`]/g)) if (ids.has(s[1])) found.push([s[1], open + s.index]);
      for (const n of mine) for (const s of call.matchAll(new RegExp(n.ref, "g"))) found.push([n.id, open + s.index]);
      for (const [id, index] of found) add(id, { file: path, line: lineAt(text, index), how: `\`${m[1]}\`` });
      // A writer's own definition (`const sounding = (`) is no call; a call with no id the tool can read is told.
      if (!found.length) unread.push({ file: path, line: lineAt(text, m.index), writer: m[1], text: text.slice(m.index, m.index + 90).split("\n")[0].trim() });
    }
  }
  const missingRoads = [];
  for (const road of ROADS) {
    const file = code.find(([p]) => p === road.file);
    const start = file ? file[1].indexOf(road.from) : -1;
    const end = start < 0 ? -1 : file[1].indexOf(road.to, start);
    if (start < 0 || end < 0) {
      missingRoads.push(road);
      continue;
    }
    for (const s of file[1].slice(start, end).matchAll(/["'`]([^"'`\n]+)["'`]/g)) if (ids.has(s[1])) add(s[1], { file: road.file, line: lineAt(file[1], start + s.index), how: road.why });
  }
  // Lines that name the id and play nothing.
  const named = new Map(rows.map((r) => [r.id, []]));
  for (const [path, text] of code)
    for (const s of text.matchAll(/["'`]([^"'`\n]+)["'`]/g))
      if (ids.has(s[1])) {
        const line = lineAt(text, s.index);
        if (!plays.get(s[1]).some((p) => p.file === path && p.line === line)) named.get(s[1]).push({ file: path, line });
      }
  const stated = papers ? statedOf(rows, papers) : null;
  const out = rows.map((r) => {
    const p = plays.get(r.id).sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line));
    return { id: r.id, group: r.group, source: r.source ?? "", when: r.when ?? "", plays: p, named: named.get(r.id), will: p.length ? null : "UNKNOWN", stated: stated ? stated.get(r.id) : null };
  });
  return { rows: out, played: out.filter((r) => r.plays.length).map((r) => r.id), unknown: out.filter((r) => !r.plays.length).map((r) => r.id), unread, missingRoads, files: files.length };
};

/**
 * WHAT THE KIT AND THE SCRIPT STATE of a row (the lead's mail of 11:42 AM MT, Dec 2, 2026). The code
 * names no unit and no phase for a sound nothing plays, so the cell "UNKNOWN" stays. Beside it this
 * gives what is written down elsewhere, found by the tool and not by a reader:
 *   - the lines of the kit's own files (`kit/NN-*.md`) and of `script/moments.json` that name the id;
 *   - a phase of `kit/08-BUILD-ORDER.md`, where a kit file that names the id is in that phase's
 *     "Read first" line, or where the name of the row's group stands in that phase's heading.
 * It is STATED by those pages, never MEASURED, and it names no unit: no page names one for a sound.
 * The addenda are not read: they speak of how the files are bought and cut, not of who plays them.
 * Pure: `papers` is { kit: [[path, text]], order: [path, text], script: [[path, text]], groups: { group: name } }.
 */
export const statedOf = (rows, papers) => {
  const phases = [];
  papers.order[1].split("\n").forEach((l, i) => {
    const m = /^## Phase (\d+) · (.+)$/.exec(l);
    if (m) phases.push({ n: Number(m[1]), title: m[2].trim(), line: i + 1, reads: [], readLine: null });
    else if (phases.length && l.startsWith("Read first:") && phases[phases.length - 1].readLine === null) {
      const p = phases[phases.length - 1];
      p.readLine = i + 1;
      p.reads = [...l.matchAll(/`(kit\/[^`]+\.md)`/g)].map((x) => x[1]);
    }
  });
  const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const linesOf = (id, sets) => {
    const re = new RegExp(`(^|[^A-Za-z0-9_.])${esc(id)}(?![A-Za-z0-9_]|\\.[A-Za-z0-9_])`);
    const out = [];
    for (const [file, text] of sets) text.split("\n").forEach((l, i) => re.test(l) && out.push({ file, line: i + 1 }));
    return out;
  };
  const out = new Map();
  for (const r of rows) {
    const kit = linesOf(r.id, papers.kit);
    const script = linesOf(r.id, papers.script);
    const found = [];
    const name = papers.groups?.[r.group] ?? null;
    for (const p of phases) {
      const why = [];
      const files = [...new Set(kit.map((k) => k.file))].filter((f) => p.reads.includes(f));
      for (const f of files) why.push(`${f} names it and is read first there (${papers.order[0]}:${p.readLine})`);
      if (name && p.title.toLowerCase().includes(name.toLowerCase())) why.push(`the name of its group, "${name}", stands in that heading (${papers.order[0]}:${p.line})`);
      if (why.length) found.push({ n: p.n, title: p.title, why });
    }
    out.set(r.id, { kit, script, phases: found });
  }
  return out;
};

export const statedText = (st) => {
  if (!st) return "not looked for";
  const at = (list) => list.map((k) => `${k.file}:${k.line}`).join(", ");
  const parts = [];
  if (st.kit.length) parts.push(`named in ${at(st.kit)}`);
  if (st.script.length) parts.push(`named in ${at(st.script)}`);
  for (const p of st.phases) parts.push(`Phase ${p.n} (${p.title}): ${p.why.join("; ")}`);
  return parts.length ? `${parts.join(". ")}. Unit: named nowhere` : "nothing found";
};

export const readPapers = (root = ROOT) => {
  const kit = readdirSync(join(root, "kit")).filter((f) => /^\d\d-.*\.md$/.test(f)).sort().map((f) => [`kit/${f}`, readFileSync(join(root, "kit", f), "utf8")]);
  const order = kit.find(([f]) => f === "kit/08-BUILD-ORDER.md");
  if (!order) throw new Error("kit/08-BUILD-ORDER.md is not found: the phases cannot be read.");
  const script = ["script/moments.json"].filter((f) => existsSync(join(root, f))).map((f) => [f, readFileSync(join(root, f), "utf8")]);
  return { kit: kit.filter(([f]) => f !== order[0]), order, script, groups: JSON.parse(readFileSync(join(root, "sound/sounds.json"), "utf8")).groups ?? {} };
};

const cell = (s) => String(s).replace(/\|/g, "/").replace(/\n/g, " ");
export const playedText = (t) => {
  const o = [];
  o.push("# What plays each sound of the game's own", "");
  o.push("MADE BY A TOOL, never by hand: `npm run sound:played` (src/sound/testing/played.mjs) reads `sound/sounds.json` and every `.ts` file of `src/` but `src/sound/testing/`, and writes this file. Do not edit it: run the tool. `tests/livesound.played.test.ts` holds that every row of the list is here once and that the rows marked as played are those the code plays now.", "");
  o.push("\"The game's own\" is every row of the list that is not in the group `shop`. \"Plays it today\" is READ in the code: a line that writes that sound into the log (`sounding`, `addSound`, `startBed`), or a stretch of code whose ids reach one (named in the cell). It is not MEASURED in a night: a line may stand in code that no night reaches. A line that only names the id and writes no sound is in its own column.", "");
  o.push("\"The unit and phase that will\": the code names no unit and no phase for a sound that nothing plays (in `parts/PARTS.json` every sound's unit is `sound`). So each such row says UNKNOWN. The list's own words for the source and the moment are beside it; they are STATED by the list, and they are not an answer to who builds it or when.", "");
  o.push(`Rows: ${t.rows.length}. Played today by a line of the code: ${t.played.length}. UNKNOWN: ${t.unknown.length}. Files read: ${t.files}.`, "");
  const unplayed = t.rows.filter((r) => !r.plays.length);
  const withPhase = unplayed.filter((r) => r.stated && r.stated.phases.length);
  const withName = unplayed.filter((r) => r.stated && (r.stated.kit.length || r.stated.script.length));
  o.push("The last column is what the kit and the script STATE of a row nothing plays, found by this tool: the lines of `kit/NN-*.md` and `script/moments.json` that name the id, and a phase of `kit/08-BUILD-ORDER.md` where a kit file that names the id is in that phase's \"Read first\" line or where the name of the row's group stands in that phase's heading. It is what those pages say, not what the code does, and it is not an order to anyone. No page names a unit for a sound. The addenda are not read (they speak of how files are bought and cut).", "");
  o.push(`Of the ${unplayed.length} UNKNOWN rows: ${withName.length} are named by a page of the kit or the script; ${withPhase.length} have a phase STATED that way; ${unplayed.length - withPhase.length} have none.`, "");
  o.push("| sound | group | plays it today (file:line, how) | the unit and phase that will | lines that name it and play nothing | the list's own words: source; when | what the kit and the script state of it |", "|---|---|---|---|---|---|---|");
  for (const r of t.rows)
    o.push(`| ${r.id} | ${r.group} | ${r.plays.length ? r.plays.map((p) => `${p.file}:${p.line} (${cell(p.how)})`).join("; ") : "nothing"} | ${r.will ?? "plays today"} | ${r.named.length ? r.named.map((p) => `${p.file}:${p.line}`).join("; ") : "none"} | ${cell(r.source)}; ${cell(r.when)} | ${r.plays.length ? "" : cell(statedText(r.stated))} |`);
  o.push("", "## The rows that say UNKNOWN", "", t.unknown.length ? t.unknown.join(", ") : "none", "");
  o.push("## The UNKNOWN rows with a phase stated by the kit", "");
  for (const r of withPhase) o.push(`- ${r.id}: ${r.stated.phases.map((p) => `Phase ${p.n}`).join(", ")}`);
  if (!withPhase.length) o.push("none");
  o.push("", "## The UNKNOWN rows with no phase stated anywhere the tool reads", "", unplayed.filter((r) => !withPhase.includes(r)).map((r) => r.id).join(", ") || "none", "");
  o.push("## Calls of a writer the tool read no id of the list from", "", "Each is a call whose id is not a string or a name the tool can follow (a variable, a row of another list). They are listed so that a sound played by such a call is not taken as unplayed without a look.", "");
  for (const u of t.unread) o.push(`- ${u.file}:${u.line} \`${cell(u.text).replace(/`/g, "'")}\``);
  if (!t.unread.length) o.push("none");
  return o.join("\n") + "\n";
};

export const gameRows = (root = ROOT) => JSON.parse(readFileSync(join(root, "sound/sounds.json"), "utf8")).sounds.filter((r) => r.group !== "shop");

const main = () => {
  const t = playedTable(gameRows(), readTree(), readPapers());
  if (t.missingRoads.length) {
    for (const r of t.missingRoads) console.error(`sound:played: the stretch "${r.from}" of ${r.file} is not found; the tool must be taught where it went.`);
    return 2;
  }
  const text = playedText(t);
  const file = join(ROOT, OUT);
  if (process.argv.includes("--check")) {
    const same = existsSync(file) && readFileSync(file, "utf8") === text;
    console.log(same ? `sound:played: ${OUT} is what the tool writes now (${t.rows.length} rows, ${t.played.length} played today, ${t.unknown.length} UNKNOWN).` : `sound:played: ${OUT} is NOT what the tool writes now. Run npm run sound:played.`);
    return same ? 0 : 1;
  }
  writeFileSync(file, text);
  console.log(`sound:played: ${OUT} written: ${t.rows.length} rows, ${t.played.length} played today by a line of the code, ${t.unknown.length} UNKNOWN, ${t.unread.length} writer calls with no id read, ${t.files} files read.`);
  return 0;
};

if (process.argv[1] && resolve(process.argv[1]) === new URL(import.meta.url).pathname) process.exit(main());
