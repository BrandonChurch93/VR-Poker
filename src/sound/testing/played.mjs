#!/usr/bin/env node
// npm run sound:played [-- --check]
// WHAT PLAYS EACH SOUND OF THE GAME'S OWN (the manager's call M49, job 3): one table, made by this
// tool and never by hand, written to src/sound/PLAYED.md. For each row of sound/sounds.json that is
// not the shop's: the lines of the game's code that write that sound into the log today, or, where
// no line does, the unit and phase that will. The code names no unit and no phase for a sound that
// nothing plays, so such a row says UNKNOWN. Nothing is guessed.
// The plan for such a row (`src/sound/plan.json`, the lead's ruling B206) is read, checked and printed
// in a column of its own: PROPOSED or UNKNOWN, never "plays today".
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
export const playedTable = (rows, files, papers = null, plan = null) => {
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
    return { id: r.id, group: r.group, source: r.source ?? "", when: r.when ?? "", plays: p, named: named.get(r.id), will: p.length ? null : "UNKNOWN", stated: stated ? stated.get(r.id) : null, plan: plan ? (plan.entries.find((e) => e.id === r.id) ?? null) : null };
  });
  const faults = plan ? planFaults(out, plan, stated) : [];
  return { rows: out, played: out.filter((r) => r.plays.length).map((r) => r.id), unknown: out.filter((r) => !r.plays.length).map((r) => r.id), unread, missingRoads, files: files.length, planned: !!plan, faults };
};

/**
 * THE PLAN (the lead's ruling B206, 11:51 AM MT, Dec 2, 2026): `src/sound/plan.json` holds one entry
 * for each row of the game's own that nothing plays today: the thing that makes the sound (the row's
 * own `source`, word for word), the unit of config/showcase.json's seven that builds that thing, and
 * the phase in which kit/08-BUILD-ORDER.md builds that unit. An entry is PROPOSED (with `says`, words
 * of the row, and `holds`, words of the unit, and a line of why) until the lead rules it, or UNKNOWN
 * with what is missing. The tool reads the file, checks it and prints it; nothing of it is typed here.
 * `plan` is { entries, units: { name: { what, lookSample } }, phaseOf: { name: phase } }.
 */
export const PLAN = "src/sound/plan.json";
export const MARKS = ["PROPOSED", "UNKNOWN"];

/** The phase that builds each unit, READ in the build order's headings: the look sample's unit in the phase of "the look sample", the shop in the phase of "the buy menu", the others in the phase of "the remaining units". */
export const phaseOfUnits = (units, orderText) => {
  const heads = [...orderText.matchAll(/^## Phase (\d+) · (.+)$/gm)].map((m) => ({ n: Number(m[1]), title: m[2].toLowerCase() }));
  const phase = (word) => heads.find((h) => h.title.includes(word))?.n ?? null;
  const out = {};
  for (const [name, u] of Object.entries(units)) out[name] = u.lookSample ? phase("look sample") : name === "shop" ? phase("buy menu") : phase("remaining units");
  return out;
};

/** What is wrong with the plan, one line each; an empty list is a plan that holds. `rows` are the table's rows. */
export const planFaults = (rows, plan, stated = null) => {
  const faults = [];
  const names = Object.keys(plan.units);
  const count = new Map();
  for (const e of plan.entries) count.set(e.id, (count.get(e.id) ?? 0) + 1);
  for (const [id, n] of count) {
    if (n > 1) faults.push(`${id}: ${n} entries in the plan; one is allowed`);
    if (!rows.some((r) => r.id === id)) faults.push(`${id}: in the plan and not a row of the game's own`);
  }
  for (const r of rows) {
    const e = plan.entries.find((x) => x.id === r.id);
    if (r.plays.length && e) faults.push(`${r.id}: played today (${r.plays[0].file}:${r.plays[0].line}) and in the plan; it may be one only`);
    if (!r.plays.length && !e) faults.push(`${r.id}: nothing plays it today and it has no entry in the plan`);
    if (!e) continue;
    const kitPhases = stated?.get(r.id)?.phases.map((p) => p.n) ?? [];
    if (e.thing !== r.source) faults.push(`${r.id}: the plan's thing "${e.thing}" is not the row's own source "${r.source}"`);
    if (!MARKS.includes(e.mark)) faults.push(`${r.id}: the mark "${e.mark}" is not one of ${MARKS.join(", ")}`);
    if (e.mark === "UNKNOWN") {
      if (e.unit !== "UNKNOWN") faults.push(`${r.id}: marked UNKNOWN and names the unit "${e.unit}"`);
      if (!e.missing) faults.push(`${r.id}: marked UNKNOWN and does not say what is missing`);
      if (e.phase !== "UNKNOWN" && !kitPhases.includes(e.phase)) faults.push(`${r.id}: the phase ${e.phase} is stated for it by no page of the kit the tool reads`);
      continue;
    }
    if (!names.includes(e.unit)) {
      faults.push(`${r.id}: the unit "${e.unit}" is not one of the seven (${names.join(", ")})`);
      continue;
    }
    if (e.phase !== plan.phaseOf[e.unit] && !kitPhases.includes(e.phase)) faults.push(`${r.id}: the phase ${e.phase} is not the phase that builds ${e.unit} (${plan.phaseOf[e.unit]}) and no page of the kit states it for the row`);
    if (!e.says || !(r.source.includes(e.says) || r.when.includes(e.says))) faults.push(`${r.id}: "${e.says}" is not in the row's own words`);
    if (!e.holds || !plan.units[e.unit].what.includes(e.holds)) faults.push(`${r.id}: "${e.holds}" is not in the words of the unit ${e.unit}`);
    if (!e.why) faults.push(`${r.id}: PROPOSED with no line of why`);
  }
  return faults;
};

export const planCell = (e) => {
  if (!e) return "no entry";
  if (e.mark === "UNKNOWN") return `UNKNOWN. Thing: ${e.thing}. Unit: UNKNOWN. Phase: ${e.phase === "UNKNOWN" ? "UNKNOWN" : `${e.phase} (STATED by the kit, see the column before)`}. Missing: ${e.missing}`;
  return `${e.mark}. Thing: ${e.thing}. Unit: ${e.unit}. Phase: ${e.phase}. Why: ${e.why}`;
};

export const readPlan = (root = ROOT) => {
  const units = JSON.parse(readFileSync(join(root, "config/showcase.json"), "utf8")).units;
  const order = readFileSync(join(root, "kit/08-BUILD-ORDER.md"), "utf8");
  const file = JSON.parse(readFileSync(join(root, PLAN), "utf8"));
  return { entries: file.entries, units, phaseOf: phaseOfUnits(units, order) };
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
  // The count of files read is on the tool's own line and not in the file (the lead's ruling B225): a join that adds a .ts file does not make the file stale.
  o.push(`Rows: ${t.rows.length}. Played today by a line of the code: ${t.played.length}. UNKNOWN: ${t.unknown.length}.`, "");
  const unplayed = t.rows.filter((r) => !r.plays.length);
  const withPhase = unplayed.filter((r) => r.stated && r.stated.phases.length);
  const withName = unplayed.filter((r) => r.stated && (r.stated.kit.length || r.stated.script.length));
  o.push("The last column is what the kit and the script STATE of a row nothing plays, found by this tool: the lines of `kit/NN-*.md` and `script/moments.json` that name the id, and a phase of `kit/08-BUILD-ORDER.md` where a kit file that names the id is in that phase's \"Read first\" line or where the name of the row's group stands in that phase's heading. It is what those pages say, not what the code does, and it is not an order to anyone. No page names a unit for a sound. The addenda are not read (they speak of how files are bought and cut).", "");
  o.push(`Of the ${unplayed.length} UNKNOWN rows: ${withName.length} are named by a page of the kit or the script; ${withPhase.length} have a phase STATED that way; ${unplayed.length - withPhase.length} have none.`, "");
  if (t.planned) {
    const es = unplayed.map((r) => r.plan).filter(Boolean);
    const by = (f) => es.filter(f).length;
    o.push(`THE PLAN, in a column of its own (the lead's ruling B206): \`${PLAN}\` holds an entry for each row nothing plays today: the thing that makes the sound (the row's own source), the unit of config/showcase.json's seven that builds that thing, and the phase in which kit/08-BUILD-ORDER.md builds that unit. This tool reads the file and checks it (a row is played today or has an entry, never both; a unit is one of the seven; the phase is the unit's own, or one the kit states for the row; the words quoted are in the row and in the unit). A PROPOSED entry is a proposal of the sound engine's fifth owner from the row's own words: nobody has ruled it, and it is not "plays today". The lead rules each. An UNKNOWN entry says what is missing.`, "");
    o.push(`Plan entries: ${es.length}. PROPOSED: ${by((e) => e.mark === "PROPOSED")} (${[...new Set(es.filter((e) => e.mark === "PROPOSED").map((e) => e.unit))].sort().map((u) => `${u} ${by((e) => e.mark === "PROPOSED" && e.unit === u)}`).join(", ")}). UNKNOWN unit: ${by((e) => e.mark === "UNKNOWN")}, of them ${by((e) => e.mark === "UNKNOWN" && e.phase !== "UNKNOWN")} with a phase the kit states. Faults of the plan: ${t.faults.length}.`, "");
  }
  o.push(`| sound | group | plays it today (file:line, how) | the unit and phase that will | lines that name it and play nothing | the list's own words: source; when | what the kit and the script state of it |${t.planned ? " the plan (PROPOSED or UNKNOWN; never \"plays today\") |" : ""}`, `|---|---|---|---|---|---|---|${t.planned ? "---|" : ""}`);
  for (const r of t.rows)
    o.push(`| ${r.id} | ${r.group} | ${r.plays.length ? r.plays.map((p) => `${p.file}:${p.line} (${cell(p.how)})`).join("; ") : "nothing"} | ${r.will ?? "plays today"} | ${r.named.length ? r.named.map((p) => `${p.file}:${p.line}`).join("; ") : "none"} | ${cell(r.source)}; ${cell(r.when)} | ${r.plays.length ? "" : cell(statedText(r.stated))} |${t.planned ? ` ${r.plays.length ? "" : cell(planCell(r.plan))} |` : ""}`);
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
  const t = playedTable(gameRows(), readTree(), readPapers(), readPlan());
  if (t.faults.length) {
    for (const f of t.faults) console.error(`sound:played: the plan (${PLAN}): ${f}`);
    return 2;
  }
  if (t.missingRoads.length) {
    for (const r of t.missingRoads) console.error(`sound:played: the stretch "${r.from}" of ${r.file} is not found; the tool must be taught where it went.`);
    return 2;
  }
  const text = playedText(t);
  const file = join(ROOT, OUT);
  if (process.argv.includes("--check")) {
    const same = existsSync(file) && readFileSync(file, "utf8") === text;
    console.log(same ? `sound:played: ${OUT} is what the tool writes now (${t.rows.length} rows, ${t.played.length} played today, ${t.unknown.length} UNKNOWN; ${t.files} files read).` : `sound:played: ${OUT} is NOT what the tool writes now. Run npm run sound:played.`);
    return same ? 0 : 1;
  }
  writeFileSync(file, text);
  console.log(`sound:played: ${OUT} written: ${t.rows.length} rows, ${t.played.length} played today by a line of the code, ${t.unknown.length} UNKNOWN, ${t.unread.length} writer calls with no id read, ${t.files} files read.`);
  return 0;
};

if (process.argv[1] && resolve(process.argv[1]) === new URL(import.meta.url).pathname) process.exit(main());
