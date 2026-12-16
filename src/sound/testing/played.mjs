#!/usr/bin/env node
// npm run sound:played [-- --check]
// WHAT PLAYS EACH SOUND OF THE GAME'S OWN (the manager's call M49, job 3): one table, made by this
// tool and never by hand, written to src/sound/PLAYED.md. For each row of sound/sounds.json that is
// not the shop's: the lines of the game's code that write that sound into the log today, or, where
// no line does, the unit and phase that will. The code names no unit and no phase for a sound that
// nothing plays, so such a row says UNKNOWN. Nothing is guessed.
// The plan for such a row (`src/sound/plan.json`, the lead's rulings B206, B215 and B234) is read,
// checked and printed in a column of its own. Since B234 every entry is RULED by the lead, and the
// cell "the unit and phase that will" is that ruling. An entry is never "plays today".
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
// --shop-music: the table of the shop's rows and the music instead (src/sound/PLAYED-SHOP-MUSIC.md), by
// src/sound/testing/playedshop.mjs (the lead's B8034 (4), Dec 15, 2026); it takes --check and --json too.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { shopRoad } from "./shophooks.mjs";

const here = dirname(new URL(import.meta.url).pathname);
export const ROOT = resolve(here, "../../..");
export const OUT = "src/sound/PLAYED.md";
const WRITERS = ["sounding", "addSound", "startBed"];

/** Stretches of code whose ids reach a writer indirectly. A road that is not found is a failure, not a silence. */
export const ROADS = [
  { file: "src/sound/system.ts", from: "export const soundOfHappening", to: "\n};", why: "returned by soundOfHappening; stepGame hands it to `sounding`" },
  { file: "src/sound/system.ts", from: "const BEDS:", to: "\n];", why: "a row of BEDS; stepBeds starts it by `startBed`" },
  { file: "src/sound/system.ts", from: "export const MARK_SOUNDS", to: "\n];", why: "a row of MARK_SOUNDS; stepMarks hands it to `sounding` on each mark, or at the row's point, of the man's action" },
  { file: "src/sound/things.ts", from: "export const THING_SOUNDS", to: "\n];", why: "a row of THING_SOUNDS; stepThings hands it to `sounding` on the tick the table says the thing landed, hit, tipped or was eaten" },
  { file: "src/sound/gesture.ts", from: "export const GESTURE_CLOTH", to: " as const;", why: "a row of GESTURE_CLOTH; stepGestures hands it to `sounding` on the first drawn step of a man's hand answering a touch" },
];

/**
 * THE TABLE'S ACTIONS (the lead's B8051, Dec 15, 2026; src/core/CONTRACT.md, "An action with a thing"). A line of
 * ACTIVITY_SOUNDS (`{ cue: "pour.own", ... id: "pour.glug" }`) plays its sound on the tick a unit writes a row
 * `{ what: "activity", cue }` to world.things.happened. The sound listens only. So the line counts as a play only
 * where a file of `src/` outside `src/sound/` SAYS that cue: a line of code that holds the word `cue` and the cue
 * as a string (the lead's B8034: built is "the page reaches it", by script). A cue nobody says yet plays nothing
 * today: its row stays planned and the line is listed under "The table's actions the sound listens for". A cue
 * said through a name the tool cannot follow is missed and stays "listens": it under-claims, never over-claims.
 */
/**
 * Files that READ the cues and say none (the lead's B8147, Dec 15, 2026: src/core/activity.ts held 'beer.pop' and
 * `cue` on one line and counted as a sayer, MEASURED by the lead): the sound's own folder, and the core's reader.
 */
export const ACTIVITY_READERS = ["src/sound/", "src/core/activity.ts"];
/**
 * A line says a cue where it holds the word `cue`, or a name in capitals that ends in `_CUE` (a table of cues by
 * kind: `const BREAK_CUE = { glass: "glass.smash", ... }` of src/scenes/table/things.ts, read as `cue` two lines on),
 * or a call `activity("...")` with a string first, or a choice of two strings first (the shop's own writer of the
 * row, ShopEngine.activity of src/shop/engine.ts: `this.activity(miss ? "lighter.miss" : "lighter.open", lighter.id,
 * lighter.p)`, the lead's line of Dec 16, 2026; until then `this.activity("lighter.open", ...)`).
 */
export const SAYS_A_CUE = /(?<![\w$])cue(?![\w$])|(?<![\w$])[A-Z][A-Z0-9_]*_CUE(?![\w$])|(?<![\w$])activity\(\s*(?:[\w$.!\s]+\?\s*)?["'`]/;
export const ACTIVITY_ROAD = { file: "src/sound/things.ts", from: "export const ACTIVITY_SOUNDS", to: "\n];", caller: "stepActivities" };

/** The lines of ACTIVITY_SOUNDS and who says each cue: [{ cue, id, line, said: [{ file, line }] }]; `broken` when the caller is there and the list is not. Pure. */
export const activityRoad = (code, ids) => {
  const file = code.find(([p]) => p === ACTIVITY_ROAD.file);
  if (!file) return { lines: [], broken: false };
  const start = file[1].indexOf(ACTIVITY_ROAD.from);
  const end = start < 0 ? -1 : file[1].indexOf(ACTIVITY_ROAD.to, start);
  if (start < 0 || end < 0) return { lines: [], broken: new RegExp(`(?<![\\w$.])${ACTIVITY_ROAD.caller}\\(`).test(file[1]) };
  const lines = [];
  for (const m of file[1].slice(start, end).matchAll(/\{[^{}\n]*\bcue:\s*["'`]([^"'`\n]+)["'`][^{}\n]*\bid:\s*["'`]([^"'`\n]+)["'`][^{}\n]*\}/g)) {
    if (!ids.has(m[2])) continue;
    const quoted = new RegExp(`["'\`]${escape(m[1])}["'\`]`);
    const said = [];
    for (const [path, text] of code) {
      if (ACTIVITY_READERS.some((r) => path.startsWith(r))) continue;
      text.split("\n").forEach((l, i) => SAYS_A_CUE.test(l) && quoted.test(l) && said.push({ file: path, line: i + 1 }));
    }
    lines.push({ cue: m[1], id: m[2], line: lineAt(file[1], start + m.index), said });
  }
  return { lines, broken: false };
};

/**
 * WAITING FOR A CALLER. A file of `src/sound` whose one function writes a row for a unit that is not
 * built yet. While no other file of `src/` calls the function, its writer calls play nothing today,
 * and the tool does not count them: the rows stay planned, and the file's lines are listed under
 * "named". The day a file calls it, they count as plays like any other (and a row still in the plan
 * is then a fault, as for every row played today). `name` is the function; the whole file waits with it.
 */
export const WAITING = [{ file: "src/sound/peanut.ts", name: "peanutOnHead", why: "the manager's call M60: the unit that sees a peanut land on a head calls it (phases 3 and 4)" }];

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
export const playedTable = (rows, files, papers = null, plan = null, { shop = true } = {}) => {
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
  const waiting = [];
  for (const [path, text] of code) {
    const waits = WAITING.filter((w) => w.file === path && !code.some(([p, t]) => p !== path && new RegExp(`(?<![\\w$.])${escape(w.name)}\\(`).test(t)));
    if (waits.length) {
      waiting.push(...waits);
      continue;
    }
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
  // The table's actions (the lead's B8051): a line of ACTIVITY_SOUNDS plays where a unit says its cue.
  const activity = activityRoad(code, ids);
  if (activity.broken) missingRoads.push({ file: ACTIVITY_ROAD.file, from: ACTIVITY_ROAD.from });
  for (const a of activity.lines)
    if (a.said.length) add(a.id, { file: ACTIVITY_ROAD.file, line: a.line, how: `a line of ACTIVITY_SOUNDS; stepActivities hands it to \`sounding\` on the tick a unit says the action \`${a.cue}\` (${a.said.map((w) => `${w.file}:${w.line}`).join(", ")})` });
  // The shop's hooks (the lead's B8034 (b), Dec 15, 2026: "the page reaches it: a line of code ... names the id"). A
  // hook of the shop that names a row of the game's own plays it: ShopEngine hands every hook to `addSound`.
  // Where a hook names one and the road's end is not found, the tool stops as for any road it was taught.
  if (shop) {
    const road = shopRoad(files, ids);
    missingRoads.push(...road.broken.map((b) => ({ file: b.file, from: b.from })));
    for (const [id, list] of road.plays) for (const at of list) add(id, at);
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
    return { id: r.id, group: r.group, source: r.source ?? "", when: r.when ?? "", plays: p, named: named.get(r.id), will: p.length ? null : willOf(plan ? (plan.entries.find((e) => e.id === r.id) ?? null) : null), stated: stated ? stated.get(r.id) : null, plan: plan ? (plan.entries.find((e) => e.id === r.id) ?? null) : null, planHolds: plan ? planHolds(plan.entries.find((e) => e.id === r.id) ?? null, plan) : null };
  });
  // The plan's faults: what is wrong in an entry, and (the lead's ruling B234) every entry that is not RULED.
  const faults = plan ? [...planFaults(out, plan, stated), ...notRuled(plan.entries), ...noteFaults(plan.notes ?? [])] : [];
  // `unknown`: the rows nothing plays today. `ruled`: those of them with a unit and a phase the lead ruled. `open`: those that still say UNKNOWN.
  return { listens: activity.lines, rows: out, played: out.filter((r) => r.plays.length).map((r) => r.id), unknown: out.filter((r) => !r.plays.length).map((r) => r.id), ruled: out.filter((r) => !r.plays.length && r.will !== "UNKNOWN").map((r) => r.id), open: out.filter((r) => r.will === "UNKNOWN").map((r) => r.id), unread, missingRoads, waiting, notes: plan?.notes ?? [], files: files.length, planned: !!plan, faults };
};

/**
 * THE PLAN (the lead's ruling B206, 11:51 AM MT, Dec 2, 2026): `src/sound/plan.json` holds one entry
 * for each row of the game's own that nothing plays today: the thing that makes the sound (the row's
 * own `source`, word for word), the unit of config/showcase.json's seven that builds that thing, and
 * the phase in which kit/08-BUILD-ORDER.md builds that unit. An entry is PROPOSED (with `says`, words
 * of the row, and `holds`, words of the unit, and a line of why) until the lead rules it, or UNKNOWN
 * with what is missing. The tool reads the file, checks it and prints it; nothing of it is typed here.
 * `plan` is { entries, units: { name: { what, lookSample } }, phaseOf: { name: phase }, kitWords: { name: [{ words, line, by }] } }.
 *
 * THE KIT'S OWN TABLE (the lead's ruling B215, 12:08 PM MT, Dec 2, 2026): kit/03-METHOD.md has the
 * table "Part or group | Unit | Method section". It names the unit that builds each thing. The tool
 * reads it (`kitTable`, `kitWordsOf`), and an entry's `holds` may stand in a row of that table for the
 * unit: the kit's words first, config/showcase.json's `what` second. The cell says which it was.
 * Where the row's thing is "the man", an entry may carry `units` (two or more of the seven) in place
 * of `unit`. Its `phase` is then one number (the phase the kit states for the row, or the phase of
 * every one of its units when they share one) or a list { unit: phase } with each unit's own.
 *
 * THE RULINGS (the lead's ruling B234, 12:52 PM MT, Dec 2, 2026): the lead ruled all the entries.
 * An entry the lead has ruled is marked RULED and names the decision in `ruling` ("B234"); the lead's
 * own words for it, where he gave some, stand in `lead`. A RULED entry is checked as a PROPOSED one
 * was (unit, phase, `says`, `holds`, `why`). From B234 on an entry marked PROPOSED or UNKNOWN is a
 * fault of the plan (`notRuled`): the tool writes nothing while there is one.
 */
export const PLAN = "src/sound/plan.json";
export const MARKS = ["RULED", "PROPOSED", "UNKNOWN"];
/** The marks of an entry the lead has not ruled. */
export const OPEN_MARKS = ["PROPOSED", "UNKNOWN"];

/** B234: every entry that is not RULED, one line each. An empty list is a plan the lead has ruled whole. */
export const notRuled = (entries) => entries.filter((e) => OPEN_MARKS.includes(e.mark)).map((e) => `${e.id}: marked ${e.mark}; since the lead's ruling B234 every entry is RULED, and one that is not is a fault`);

/** The cell "the unit and phase that will": the lead's ruling for the row, or UNKNOWN where there is none. */
export const willOf = (e) => {
  if (!e || e.mark !== "RULED") return "UNKNOWN";
  const each = e.phase !== null && typeof e.phase === "object";
  const who = each ? Object.entries(e.phase).map(([u, n]) => `${u} Phase ${n}`).join(", ") : `${unitsOf(e).join(", ")}, Phase ${e.phase}`;
  return `${who} (RULED ${e.ruling})`;
};
export const KIT_TABLE = "kit/03-METHOD.md";

/** The rows of the kit's table "Part or group | Unit | Method section": the first cell, the units in backticks of the second, the line. Pure. */
export const kitTable = (text) => {
  const lines = text.split("\n");
  const head = lines.findIndex((l) => /^\|\s*Part or group\s*\|\s*Unit\s*\|/.test(l));
  const out = [];
  if (head < 0) return out;
  for (let i = head + 2; i < lines.length && lines[i].startsWith("|"); i++) {
    const cells = lines[i].split("|").slice(1, -1).map((c) => c.trim());
    out.push({ words: cells[0] ?? "", units: [...(cells[1] ?? "").matchAll(/`([^`]+)`/g)].map((m) => m[1]), line: i + 1 });
  }
  return out;
};

/**
 * The kit's words for each unit: { unit: [{ words, line, by }] }. A row that ends in "the same"
 * ("Vince and Donnie, the same") stands for the row above it, so its units get that row's words too;
 * `by` is then the line of the row that says "the same", and `line` is the line the words are on.
 */
export const kitWordsOf = (table) => {
  const out = {};
  const add = (unit, w) => (out[unit] ??= []).push(w);
  table.forEach((row, i) => {
    for (const u of row.units) {
      add(u, { words: row.words, line: row.line, by: null });
      if (/\bthe same$/.test(row.words) && i > 0) add(u, { words: table[i - 1].words, line: table[i - 1].line, by: row.line });
    }
  });
  return out;
};

/** The units an entry names: its `units`, or its one `unit`. */
export const unitsOf = (e) => (Array.isArray(e.units) ? e.units : [e.unit]);

/**
 * Where an entry's `holds` words stand for one unit: in the kit's table first ({ from: "kit", line, by }),
 * in config/showcase.json's `what` second ({ from: "config" }); null when in neither. The kit's row is
 * read without regard to capitals (a cell's first word has one); the config's words are read as they are.
 */
export const holdsWhere = (holds, unit, plan) => {
  if (!holds) return null;
  const k = (plan.kitWords?.[unit] ?? []).find((w) => w.words.toLowerCase().includes(String(holds).toLowerCase()));
  if (k) return { unit, from: "kit", line: k.line, by: k.by };
  if (plan.units[unit]?.what.includes(holds)) return { unit, from: "config" };
  return null;
};

/** For the cell: where the `holds` of a RULED or PROPOSED entry stands, one answer a unit. */
export const planHolds = (e, plan) => (e && e.mark !== "UNKNOWN" ? unitsOf(e).filter((u) => plan.units[u]).map((u) => holdsWhere(e.holds, u, plan) ?? { unit: u, from: "nowhere" }) : null);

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
    // B234: a RULED entry names the lead's decision; no other entry does.
    if (e.mark === "RULED" && !/^B\d+$/.test(String(e.ruling ?? ""))) faults.push(`${r.id}: marked RULED and names no decision of the lead (\`ruling\`, written as "B234")`);
    if (e.mark !== "RULED" && e.ruling !== undefined) faults.push(`${r.id}: names the decision ${e.ruling} and is not marked RULED`);
    if (e.unit !== undefined && e.units !== undefined) faults.push(`${r.id}: names both \`unit\` and \`units\`; it may be one only`);
    if (e.mark === "UNKNOWN") {
      if (e.units !== undefined) faults.push(`${r.id}: marked UNKNOWN and names units`);
      else if (e.unit !== "UNKNOWN") faults.push(`${r.id}: marked UNKNOWN and names the unit "${e.unit}"`);
      if (!e.missing) faults.push(`${r.id}: marked UNKNOWN and does not say what is missing`);
      if (e.phase !== "UNKNOWN" && !kitPhases.includes(e.phase)) faults.push(`${r.id}: the phase ${e.phase} is stated for it by no page of the kit the tool reads`);
      continue;
    }
    if (e.units !== undefined && (!Array.isArray(e.units) || e.units.length < 2 || new Set(e.units).size !== e.units.length)) {
      faults.push(`${r.id}: \`units\` is a list of two or more different units; one unit is written as \`unit\``);
      continue;
    }
    // More than one unit is for a row whose thing is "the man" (B215): the men whose units build it.
    if (e.units !== undefined && !r.source.includes("the man")) faults.push(`${r.id}: names \`units\` and its thing "${r.source}" is not "the man"; one unit is written as \`unit\``);
    const us = unitsOf(e);
    const strange = us.filter((u) => !names.includes(u));
    if (strange.length) {
      for (const u of strange) faults.push(`${r.id}: the unit "${u}" is not one of the seven (${names.join(", ")})`);
      continue;
    }
    if (e.phase !== null && typeof e.phase === "object") {
      // A phase for each unit: every unit of the entry, and each one's own phase.
      if (!e.units) faults.push(`${r.id}: a phase for each unit is for an entry with \`units\``);
      else if (Object.keys(e.phase).length !== us.length || us.some((u) => e.phase[u] !== plan.phaseOf[u])) faults.push(`${r.id}: the phases ${JSON.stringify(e.phase)} are not each unit's own (${us.map((u) => `${u} ${plan.phaseOf[u]}`).join(", ")})`);
    } else if (!us.every((u) => e.phase === plan.phaseOf[u]) && !kitPhases.includes(e.phase)) {
      faults.push(e.units ? `${r.id}: the phase ${e.phase} is not the phase that builds every one of ${us.join(", ")} (${us.map((u) => `${u} ${plan.phaseOf[u]}`).join(", ")}) and no page of the kit states it for the row` : `${r.id}: the phase ${e.phase} is not the phase that builds ${e.unit} (${plan.phaseOf[e.unit]}) and no page of the kit states it for the row`);
    }
    if (!e.says || !(r.source.includes(e.says) || r.when.includes(e.says))) faults.push(`${r.id}: "${e.says}" is not in the row's own words`);
    for (const u of us) if (!holdsWhere(e.holds, u, plan)) faults.push(`${r.id}: "${e.holds}" is not in a row of the kit's table for the unit ${u} (${KIT_TABLE}) and is not in the words of the unit ${u}`);
    if (!e.why) faults.push(`${r.id}: ${e.mark} with no line of why`);
  }
  return faults;
};

/** The plan's cell. `holds` is `planHolds` of the entry: with it the cell says where the entry's `holds` words stand. */
export const planCell = (e, holds = null) => {
  if (!e) return "no entry";
  if (e.mark === "UNKNOWN") return `UNKNOWN. Thing: ${e.thing}. Unit: UNKNOWN. Phase: ${e.phase === "UNKNOWN" ? "UNKNOWN" : `${e.phase} (STATED by the kit, see the column before)`}. Missing: ${e.missing}`;
  const unit = e.units ? `Units: ${e.units.join(", ")}` : `Unit: ${e.unit}`;
  const phase = e.phase !== null && typeof e.phase === "object" ? Object.entries(e.phase).map(([u, n]) => `${u} ${n}`).join(", ") : e.phase;
  const one = (h) => (h.from === "kit" ? `${KIT_TABLE}:${h.line}${h.by ? `, by "the same" of line ${h.by}` : ""}` : h.from === "config" ? "config/showcase.json, not the kit's table" : "nowhere");
  let where = "";
  if (holds && holds.length) {
    const same = holds.every((h) => one(h) === one(holds[0]));
    const body = !e.units ? one(holds[0]) : same ? `every unit: ${one(holds[0])}` : holds.map((h) => `${h.unit}: ${one(h)}`).join("; ");
    where = ` Holds "${e.holds}": ${holds.some((h) => h.from === "kit") ? "the kit's table" : "the unit's words"} (${body}).`;
  }
  // A RULED entry names the decision, and ends with the lead's own words where he gave some.
  const mark = e.mark === "RULED" ? `RULED (${e.ruling})` : e.mark;
  return `${mark}. Thing: ${e.thing}. ${unit}. Phase: ${phase}.${where} Why: ${e.why}${e.mark === "RULED" && e.lead ? `${/[.!?]$/.test(e.why) ? "" : "."} The lead's words (${e.ruling}): ${e.lead}` : ""}`;
};

export const readPlan = (root = ROOT) => {
  const units = JSON.parse(readFileSync(join(root, "config/showcase.json"), "utf8")).units;
  const order = readFileSync(join(root, "kit/08-BUILD-ORDER.md"), "utf8");
  const file = JSON.parse(readFileSync(join(root, PLAN), "utf8"));
  const table = kitTable(readFileSync(join(root, KIT_TABLE), "utf8"));
  if (!table.length) throw new Error(`The table "Part or group | Unit | Method section" is not found in ${KIT_TABLE}: the kit's words for the units cannot be read.`);
  return { entries: file.entries, units, phaseOf: phaseOfUnits(units, order), kitWords: kitWordsOf(table), notes: file.notes ?? [] };
};

/**
 * THE RULED LINES (the lead's ruling B2384 (3), Dec 7, 2026): `notes` of `src/sound/plan.json` holds the
 * lines the lead ruled to be written in this file, each { ruling, line }. The tool prints each line as
 * it stands there, under a heading of its own, after everything it reads from the code; it reads none of
 * them from the code. A note with no decision's number, or whose line does not end on that number in
 * brackets, or that stands twice, is a fault: the tool writes nothing and says which.
 */
export const NOTES_HEADING = "## What the lead ruled to be written in this file";
export const noteFaults = (notes) => {
  if (!Array.isArray(notes)) return ["notes: not a list"];
  const faults = [];
  notes.forEach((n, i) => {
    const at = `notes[${i}]`;
    if (typeof n?.ruling !== "string" || !/^B\d+( \(\d+\))?$/.test(n.ruling)) faults.push(`${at}: no ruling of the lead's (a decision's number, as "B2359 (3)")`);
    else if (typeof n.line !== "string" || !n.line.endsWith(`(${n.ruling}).`)) faults.push(`${at}: its line does not end on its ruling, "(${n.ruling})."`);
    else if (notes.findIndex((m) => m?.line === n.line) !== i) faults.push(`${at}: the same line stands twice`);
  });
  return faults;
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

/**
 * The counts of the plan, for the file and for the tool's own line (B234, point 4). `byKey`: the RULED
 * entries by the unit or units each one names, as written. `byUnit`: each unit counted in every row
 * that names it. `byPhase`: by the phase as the entry gives it ("Phase 4", or "sal Phase 3, vince
 * Phase 4, donnie Phase 4" where each unit has its own).
 */
export const planCounts = (t) => {
  const rows = t.rows.filter((r) => !r.plays.length && r.plan);
  const es = rows.map((r) => r.plan);
  const ruled = rows.filter((r) => r.plan.mark === "RULED");
  const tally = (keys) => {
    const m = new Map();
    for (const k of keys) m.set(k, (m.get(k) ?? 0) + 1);
    return [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  };
  const phaseKey = (e) => (e.phase !== null && typeof e.phase === "object" ? Object.entries(e.phase).map(([u, n]) => `${u} Phase ${n}`).join(", ") : `Phase ${e.phase}`);
  return {
    entries: es.length,
    ruled: ruled.length,
    proposed: es.filter((e) => e.mark === "PROPOSED").length,
    unknown: es.filter((e) => e.mark === "UNKNOWN").length,
    kitHeld: ruled.filter((r) => unitsOf(r.plan).every((u) => r.planHolds?.find((h) => h.unit === u)?.from === "kit")).length,
    many: ruled.filter((r) => unitsOf(r.plan).length > 1).length,
    byKey: tally(ruled.map((r) => (r.plan.units ? r.plan.units.join(" and ") : r.plan.unit))),
    byUnit: tally(ruled.flatMap((r) => unitsOf(r.plan))),
    byPhase: tally(ruled.map((r) => phaseKey(r.plan))),
  };
};

export const playedText = (t) => {
  const o = [];
  o.push("# What plays each sound of the game's own", "");
  o.push("MADE BY A TOOL, never by hand: `npm run sound:played` (src/sound/testing/played.mjs) reads `sound/sounds.json` and every `.ts` file of `src/` but `src/sound/testing/`, and writes this file. Do not edit it: run the tool. `tests/livesound.played.test.ts` holds that every row of the list is here once and that the rows marked as played are those the code plays now.", "");
  o.push("\"The game's own\" is every row of the list that is not in the group `shop`. \"Plays it today\" is READ in the code: a line that writes that sound into the log (`sounding`, `addSound`, `startBed`), or a stretch of code whose ids reach one (named in the cell). It is not MEASURED in a night: a line may stand in code that no night reaches. A line that only names the id and writes no sound is in its own column.", "");
  o.push(t.planned ? `"The unit and phase that will": the code names no unit and no phase for a sound that nothing plays (in \`parts/PARTS.json\` every sound's unit is \`sound\`). So the cell is the lead's ruling for the row, read from \`${PLAN}\`: the unit (or, where the row's thing is "the man", the units) of config/showcase.json's seven that builds the thing which makes the sound, the phase of kit/08-BUILD-ORDER.md that builds it, and the number of the lead's decision. A row with no ruled entry says UNKNOWN. It is RULED by the lead, not read in the code and not MEASURED. The list's own words for the source and the moment are beside it; they are STATED by the list.` : "\"The unit and phase that will\": the code names no unit and no phase for a sound that nothing plays (in `parts/PARTS.json` every sound's unit is `sound`). So each such row says UNKNOWN. The list's own words for the source and the moment are beside it; they are STATED by the list, and they are not an answer to who builds it or when.", "");
  // The count of files read is on the tool's own line and not in the file (the lead's ruling B225): a join that adds a .ts file does not make the file stale.
  // `open` is the rows that say UNKNOWN; a table made before B234's lists were added has `unknown` only.
  const open = t.open ?? t.unknown;
  const ruled = t.ruled ?? [];
  // The name of the rows nothing plays: with a plan most or all of them have a ruling, so "UNKNOWN rows" would be wrong.
  const idle = t.planned ? "rows nothing plays today" : "UNKNOWN rows";
  o.push(`Rows: ${t.rows.length}. Played today by a line of the code: ${t.played.length}. UNKNOWN: ${open.length}.${t.planned ? ` Planned (nothing plays it today; the lead ruled its unit and phase): ${ruled.length}.` : ""}`, "");
  const unplayed = t.rows.filter((r) => !r.plays.length);
  const withPhase = unplayed.filter((r) => r.stated && r.stated.phases.length);
  const withName = unplayed.filter((r) => r.stated && (r.stated.kit.length || r.stated.script.length));
  o.push(`The ${t.planned ? "column before the last" : "last column"} is what the kit and the script STATE of a row nothing plays, found by this tool: the lines of \`kit/NN-*.md\` and \`script/moments.json\` that name the id, and a phase of \`kit/08-BUILD-ORDER.md\` where a kit file that names the id is in that phase's "Read first" line or where the name of the row's group stands in that phase's heading. It is what those pages say, not what the code does, and it is not an order to anyone. No page names a unit for a sound. The addenda are not read (they speak of how files are bought and cut).`, "");
  o.push(`Of the ${unplayed.length} ${idle}: ${withName.length} are named by a page of the kit or the script; ${withPhase.length} have a phase STATED that way; ${unplayed.length - withPhase.length} have none.`, "");
  if (t.planned) {
    const c = planCounts(t);
    o.push(`THE PLAN, in a column of its own (the lead's rulings B206, B215 and B234): \`${PLAN}\` holds an entry for each row nothing plays today: the thing that makes the sound (the row's own source), the unit of config/showcase.json's seven that builds that thing, and the phase in which kit/08-BUILD-ORDER.md builds that unit. Where the row's thing is "the man", an entry names more than one unit (\`units\`): the men whose units build it. This tool reads the file and checks it (a row is played today or has an entry, never both; a unit is one of the seven; the phase is the unit's own, or one the kit states for the row; the words quoted from the row are in the row; the words quoted for the unit, \`holds\`, are in a row of the kit's own table for that unit, \`${KIT_TABLE}\`, "Part or group / Unit / Method section", or, second, in the unit's words in config/showcase.json, and the cell says which). The lead ruled every entry (B234, 12:52 PM MT, Dec 2, 2026): an entry is marked RULED with the number of the decision, and the lead's own words for it, where he gave some, end its cell. An entry marked PROPOSED or UNKNOWN is a fault of the plan since then. A ruling is not "plays today".`, "");
    o.push(`Plan entries: ${c.entries}. RULED: ${c.ruled} (${c.byKey.map(([k, n]) => `${k} ${n}`).join(", ")}); of them ${c.kitHeld} with their words in the kit's table and ${c.ruled - c.kitHeld} with them in config/showcase.json only. PROPOSED: ${c.proposed}. UNKNOWN unit: ${c.unknown}. Faults of the plan: ${t.faults.length}.`, "");
    o.push(`THE COUNTS of the table (the manager's call M49). Rows played today: ${t.played.length}. Rows planned: ${c.ruled}. Planned rows by unit, each unit counted in every row that names it: ${c.byUnit.map(([k, n]) => `${k} ${n}`).join(", ")} (${c.many} rows name more than one unit, so the sum is ${c.byUnit.reduce((a, [, n]) => a + n, 0)}). Planned rows by phase: ${c.byPhase.map(([k, n]) => `${k}: ${n}`).join("; ")}.`, "");
  }
  o.push(`| sound | group | plays it today (file:line, how) | the unit and phase that will | lines that name it and play nothing | the list's own words: source; when | what the kit and the script state of it |${t.planned ? " the plan (RULED by the lead; never \"plays today\") |" : ""}`, `|---|---|---|---|---|---|---|${t.planned ? "---|" : ""}`);
  for (const r of t.rows)
    o.push(`| ${r.id} | ${r.group} | ${r.plays.length ? r.plays.map((p) => `${p.file}:${p.line} (${cell(p.how)})`).join("; ") : "nothing"} | ${r.will ?? "plays today"} | ${r.named.length ? r.named.map((p) => `${p.file}:${p.line}`).join("; ") : "none"} | ${cell(r.source)}; ${cell(r.when)} | ${r.plays.length ? "" : cell(statedText(r.stated))} |${t.planned ? ` ${r.plays.length ? "" : cell(planCell(r.plan, r.planHolds))} |` : ""}`);
  o.push("", "## The rows that say UNKNOWN", "", open.length ? open.join(", ") : "none", "");
  o.push(`## The ${idle} with a phase stated by the kit`, "");
  for (const r of withPhase) o.push(`- ${r.id}: ${r.stated.phases.map((p) => `Phase ${p.n}`).join(", ")}`);
  if (!withPhase.length) o.push("none");
  o.push("", `## The ${idle} with no phase stated anywhere the tool reads`, "", unplayed.filter((r) => !withPhase.includes(r)).map((r) => r.id).join(", ") || "none", "");
  o.push("## Calls of a writer the tool read no id of the list from", "", "Each is a call whose id is not a string or a name the tool can follow (a variable, a row of another list). They are listed so that a sound played by such a call is not taken as unplayed without a look.", "");
  for (const u of t.unread) o.push(`- ${u.file}:${u.line} \`${cell(u.text).replace(/`/g, "'")}\``);
  if (!t.unread.length) o.push("none");
  o.push("", "## Functions that write a row and wait for a caller", "", "No file of `src/` calls these yet, so their rows are not played today and stay planned.", "");
  for (const w of t.waiting ?? []) o.push(`- ${w.file}, \`${w.name}\`: ${cell(w.why)}`);
  if (!(t.waiting ?? []).length) o.push("none");
  // The table's actions (the lead's B8051): only where the tree has the list.
  const listens = t.listens ?? [];
  if (listens.length) {
    const said = listens.filter((a) => a.said.length);
    o.push("", "## The table's actions the sound listens for", "", `A unit writes a row \`{ what: "activity", cue }\` to \`world.things.happened\` at the instant of an action (the lead's B8051; src/core/CONTRACT.md). ACTIVITY_SOUNDS of ${ACTIVITY_ROAD.file} names the sound of a cue. The sound listens only: a line plays where a file of \`src/\` outside \`src/sound/\` says its cue (a line of code with the word \`cue\` and the cue as a string). Lines: ${listens.length}. Said by a unit in this tree: ${said.length}. Listening, said by nobody yet: ${listens.length - said.length}.`, "");
    for (const a of listens) o.push(`- \`${a.cue}\` plays ${a.id} (${ACTIVITY_ROAD.file}:${a.line}): ${a.said.length ? `said at ${a.said.map((w) => `${w.file}:${w.line}`).join(", ")}` : "said by nobody in this tree; the line plays nothing today"}`);
  }
  // The lines the lead ruled into the file (B2384 (3)): as they stand in the plan, and only where there are some.
  const notes = t.notes ?? [];
  if (notes.length) {
    o.push("", NOTES_HEADING, "", `Each line below is a ruling of the lead's, kept in \`${PLAN}\` (\`notes\`) and printed here as it stands there. None is read from the code, and the tool checks none against it.`, "");
    for (const n of notes) o.push(`- ${n.line}`);
  }
  return o.join("\n") + "\n";
};

export const gameRows = (root = ROOT) => JSON.parse(readFileSync(join(root, "sound/sounds.json"), "utf8")).sounds.filter((r) => r.group !== "shop");

const main = async () => {
  // The shop's rows and the music have a table of their own (the lead's B8034 (4)): src/sound/testing/playedshop.mjs.
  if (process.argv.includes("--shop-music")) return (await import("./playedshop.mjs")).shopMusicMain(process.argv.slice(2).filter((a) => a !== "--shop-music"));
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
    console.log(same ? `sound:played: ${OUT} is what the tool writes now (${t.rows.length} rows, ${t.played.length} played today, ${t.ruled.length} planned (RULED), ${t.open.length} UNKNOWN; ${t.files} files read).` : `sound:played: ${OUT} is NOT what the tool writes now. Run npm run sound:played.`);
    return same ? 0 : 1;
  }
  writeFileSync(file, text);
  const c = planCounts(t);
  console.log(`sound:played: ${OUT} written: ${t.rows.length} rows, ${t.played.length} played today by a line of the code, ${t.ruled.length} planned (RULED by the lead), ${t.open.length} UNKNOWN, ${t.unread.length} writer calls with no id read, ${t.files} files read.`);
  console.log(`sound:played: planned rows by unit (each unit counted in every row that names it; ${c.many} rows name more than one): ${c.byUnit.map(([k, n]) => `${k} ${n}`).join(", ")}. By phase: ${c.byPhase.map(([k, n]) => `${k}: ${n}`).join("; ")}. Plan entries ${c.entries}: RULED ${c.ruled}, PROPOSED ${c.proposed}, UNKNOWN ${c.unknown}; faults ${t.faults.length}.`);
  return 0;
};

if (process.argv[1] && resolve(process.argv[1]) === new URL(import.meta.url).pathname) main().then((code) => process.exit(code));
