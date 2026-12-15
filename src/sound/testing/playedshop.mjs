#!/usr/bin/env node
// npm run sound:played -- --shop-music [--check] [--json]
// WHAT PLAYS EACH SOUND OF THE SHOP AND EACH PIECE OF MUSIC (the lead's B8034 (4), Dec 15, 2026: "extend the
// played tool to the shop group and the music"). One table, made by this tool and never by hand, written to
// src/sound/PLAYED-SHOP-MUSIC.md. The table of the game's own (src/sound/PLAYED.md, played.mjs) is not touched.
// For each row of the group `shop` of sound/sounds.json and each piece of its `music`, the two proofs of the
// lead's B8034, both READ by this script and neither MEASURED in a night:
//   (a) THE FILE IS REAL: the row is an item of the list the page loads (public/audio/manifest.json) and every
//       piece of it is on disk in both sets (opus and mp3), with more than no bytes;
//   (b) THE PAGE REACHES IT: a line of the game's code writes a play row of that id into the sound log.
// A row with both is PLAYED. A row with (a) alone is MADE, NOT PLAYED. A row with (b) alone is PLAYED BY THE
// CODE, NO FILE (the page plays its stand-in). A row with neither is NOT MADE, NOT PLAYED. Nothing is guessed.
//
// How a line counts as "plays it":
//   1. THE SHOP'S HOOKS. The shop writes no row itself: its code pushes a hook { id, tick, source } to a list
//      named `sounds` (`sounds.push(`, `this.sounds.push(`, `sounds: [`, `const sounds = [`), and ShopEngine
//      hands every hook to `addSound` (the road's end, found in src/shop/engine.ts or the tool fails). A hook
//      counts where the id stands in the call as a string, or as a name whose `const` just above holds it.
//      A hook that says action "stop" ends a sound: it is listed apart and is not a play.
//   2. THE CONFIG'S MUSIC. A piece of the radio is written by src/sound/system.ts (`addSound` of
//      world.room.radio.pieceId, kind "music"), and the room takes that id from config.music.radio; the tape
//      by a hook of the shop whose id is `music.tape.id`. Such a piece counts when its id is a row of that
//      list in config/showcase.json (the config the page loads) and the line that writes it is found.
//   3. A WRITER of the game's own (`sounding(`, `addSound(`, `startBed(`) that holds the id, as played.mjs reads it.
// The shop's system must be one of the page's systems (src/core/systems.ts), or no hook reaches the page.
// A hook the tool reads no id from (a relay: `this.sounds.push(s)`) is listed, so that nothing hides.
// --check: writes nothing; exit 1 when the file is not what the tool would write now. --json: the table to stdout.
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { playedTable, readTree, ROOT } from "./played.mjs";

export const OUT_SHOP_MUSIC = "src/sound/PLAYED-SHOP-MUSIC.md";
export const SHOP_DIR = "src/shop/";
export const ROAD_END = { file: "src/shop/engine.ts", from: "const s = this.sounds[i]", needs: "addSound(world, {", why: "ShopEngine hands every hook of `this.sounds` to `addSound`" };
export const PAGE_SYSTEMS = { file: "src/core/systems.ts", needs: /\bshopSystem\(/, why: "the shop's system is one of the page's systems" };
export const RADIO_WRITER = { file: "src/sound/system.ts", needs: /addSound\(world,\s*\{\s*id:\s*wanted,\s*kind:\s*"music"/, why: "`addSound` of world.room.radio.pieceId, which the room takes from config.music.radio" };
export const VERDICTS = ["PLAYED", "MADE, NOT PLAYED", "PLAYED BY THE CODE, NO FILE", "NOT MADE, NOT PLAYED"];

const lineAt = (text, index) => text.slice(0, index).split("\n").length;
const noComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (m, a) => a + " ".repeat(m.length - a.length));
/** The text from an opening bracket to the one that closes it. */
const span = (text, open, a, b) => {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === a) depth++;
    else if (text[i] === b && --depth === 0) return text.slice(open, i + 1);
  }
  return text.slice(open);
};
const STRING = /["'`]([^"'`\n]+)["'`]/g;
const TAPE_ID = /\b(?:\w+\.)*music\.tape\.id\b/;

/**
 * The hooks of the shop's code. Pure. `files`: [[path, text]]; `ids`: a Set of the ids looked for; `tapeId`:
 * the id `music.tape.id` stands for. Returns { plays: Map id -> [{ file, line, how }], stops: the same,
 * relays: [{ file, line, text }] }.
 */
export const shopHooks = (files, ids, tapeId = null) => {
  const plays = new Map();
  const stops = new Map();
  const relays = [];
  const put = (map, id, at) => {
    const list = map.get(id) ?? [];
    if (!list.some((p) => p.file === at.file && p.line === at.line)) list.push(at);
    map.set(id, list);
  };
  for (const [path, raw] of files) {
    if (!path.startsWith(SHOP_DIR)) continue;
    const text = noComments(raw);
    const hooks = [];
    for (const m of text.matchAll(/(?<![\w$])(?:this\.)?sounds\.push\(/g)) hooks.push({ index: m.index, at: m.index + m[0].length - 1, body: span(text, m.index + m[0].length - 1, "(", ")"), how: "a hook pushed to the shop's `sounds`" });
    for (const m of text.matchAll(/(?<![\w$.])sounds(?::\s*[\w$.<>[\]]+)?\s*[:=]\s*\[/g)) hooks.push({ index: m.index, at: m.index + m[0].length - 1, body: span(text, m.index + m[0].length - 1, "[", "]"), how: "a hook in a list `sounds` of the shop" });
    for (const h of hooks) {
      const stop = /\baction:\s*["'`]stop["'`]/.test(h.body);
      const found = [];
      for (const s of h.body.matchAll(STRING)) if (ids.has(s[1])) found.push([s[1], h.at + s.index]);
      if (tapeId && ids.has(tapeId) && TAPE_ID.test(h.body)) found.push([tapeId, h.at + h.body.search(TAPE_ID)]);
      // `{ id, ...}` or `id: NAME`: the name's own `const` just above the hook, read to its end.
      const name = /\{\s*id\s*[,}]/.test(h.body) ? "id" : (/\bid:\s*([A-Za-z_$][\w$]*)\s*[,}]/.exec(h.body)?.[1] ?? null);
      if (name && !found.length) {
        const before = text.slice(Math.max(0, h.index - 400), h.index);
        const at = before.search(new RegExp(`\\bconst\\s+${name}\\s*(?::[^=\\n]+)?=(?![\\s\\S]*\\bconst\\s+${name}\\s*(?::[^=\\n]+)?=)`));
        if (at >= 0) {
          const from = Math.max(0, h.index - 400) + at;
          const stmt = text.slice(from, text.indexOf(";", from) + 1);
          for (const s of stmt.matchAll(STRING)) if (ids.has(s[1])) found.push([s[1], from + s.index]);
        }
      }
      if (!found.length) {
        // An empty list is no hook; anything else the tool read no id from is told.
        if (!/^[[(]\s*[\])]$/.test(h.body)) relays.push({ file: path, line: lineAt(text, h.index), text: text.slice(h.index, h.index + 90).split("\n")[0].trim() });
        continue;
      }
      for (const [id, index] of found) put(stop ? stops : plays, id, { file: path, line: lineAt(text, index), how: h.how });
    }
  }
  return { plays, stops, relays };
};

/** The line of `needle` (a string or a regular expression) in a file of `files`, or 0. */
const lineOf = (files, file, needle, after = null) => {
  const f = files.find(([p]) => p === file);
  if (!f) return 0;
  const text = noComments(f[1]);
  const start = after ? text.indexOf(after) : 0;
  if (start < 0) return 0;
  const at = typeof needle === "string" ? text.indexOf(needle, start) : text.slice(start).search(needle) + (text.slice(start).search(needle) < 0 ? 0 : start);
  return at < 0 || (typeof needle !== "string" && text.slice(start).search(needle) < 0) ? 0 : lineAt(text, at);
};

/**
 * The table. Pure: the test feeds it a made-up tree.
 * `rows`: the shop's rows of the list [{ id, group, source, when }]. `music`: its pieces [{ id, title, when }].
 * `files`: [[path, text]] of src/. `config`: { text, music: { radio: [{ id }], tape: { id } } } of config/showcase.json.
 * `shipped(id)`: null when the id is no item of the list that ships, else { pieces, missing: [paths not on disk] }.
 * `gameOwn`: the rows of the game's own (not the shop's), so that a hook of the shop that plays one of them is
 * named and not left among the hooks with no id read. They are no rows of this table.
 */
export const shopMusicTable = (rows, music, files, config, shipped, gameOwn = []) => {
  const radioIds = (config.music?.radio ?? []).map((p) => p.id);
  const tapeId = config.music?.tape?.id ?? null;
  const all = [...rows.map((r) => ({ ...r, music: false })), ...music.map((p) => ({ id: p.id, group: "music", source: radioIds.includes(p.id) ? "the radio" : p.id === tapeId ? "Donnie's tape" : "", when: p.when ?? "", title: p.title ?? "", music: true }))];
  const ids = new Set(all.map((r) => r.id));
  const faults = [];
  const endLine = lineOf(files, ROAD_END.file, ROAD_END.needs, ROAD_END.from);
  if (!endLine) faults.push(`the road's end is not found: "${ROAD_END.from}" followed by "${ROAD_END.needs}" in ${ROAD_END.file}; the tool must be taught where it went`);
  const pageLine = lineOf(files, PAGE_SYSTEMS.file, PAGE_SYSTEMS.needs);
  if (!pageLine) faults.push(`${PAGE_SYSTEMS.file} does not make the shop's system: no hook of the shop reaches the page`);
  const radioLine = lineOf(files, RADIO_WRITER.file, RADIO_WRITER.needs);
  if (radioIds.length && !radioLine) faults.push(`the radio's writer is not found in ${RADIO_WRITER.file}; the tool must be taught where it went`);
  const hooks = shopHooks(files, new Set([...ids, ...gameOwn.map((r) => r.id)]), tapeId);
  // The game's own sounds a hook of the shop plays, and whether a writer of the game's own plays each too (played.mjs's reading).
  const ownByWriter = gameOwn.length ? playedTable(gameOwn, files) : { played: [] };
  const ownHooked = gameOwn.filter((r) => hooks.plays.has(r.id)).map((r) => ({ id: r.id, group: r.group, plays: hooks.plays.get(r.id), byAWriterToo: ownByWriter.played.includes(r.id) }));
  // The game's own writers, as played.mjs reads them (no plan, no papers).
  const own = playedTable(all.map((r) => ({ id: r.id, group: r.group, source: r.source, when: r.when })), files);
  const configLine = (id) => {
    const at = config.text.indexOf(`"id": "${id}"`);
    return at < 0 ? 0 : lineAt(config.text, at);
  };
  const code = files.map(([path, text]) => [path, noComments(text)]);
  const out = all.map((r) => {
    const plays = [...(hooks.plays.get(r.id) ?? []).map((p) => ({ ...p, how: `${p.how}; ${ROAD_END.why} (${ROAD_END.file}:${endLine})` })), ...own.rows.find((x) => x.id === r.id).plays.filter((p) => !(hooks.plays.get(r.id) ?? []).some((h) => h.file === p.file && h.line === p.line))];
    if (r.music && radioIds.includes(r.id) && radioLine) plays.push({ file: RADIO_WRITER.file, line: radioLine, how: `${RADIO_WRITER.why}; the id is a row of music.radio (config/showcase.json:${configLine(r.id)})` });
    if (r.music && r.id === tapeId) for (const p of plays) if (p.file.startsWith(SHOP_DIR)) p.how = `${p.how}; the hook's id is music.tape.id (config/showcase.json:${configLine(r.id)})`;
    plays.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line));
    const stops = hooks.stops.get(r.id) ?? [];
    const named = [];
    for (const [path, text] of code)
      for (const s of text.matchAll(STRING))
        if (s[1] === r.id) {
          const line = lineAt(text, s.index);
          if (![...plays, ...stops].some((p) => p.file === path && p.line === line) && !named.some((n) => n.file === path && n.line === line)) named.push({ file: path, line });
        }
    const file = shipped(r.id);
    const real = !!file && file.pieces > 0 && file.missing.length === 0;
    const verdict = plays.length ? (real ? VERDICTS[0] : VERDICTS[2]) : real ? VERDICTS[1] : VERDICTS[3];
    return { id: r.id, group: r.group, title: r.title ?? "", source: r.source ?? "", when: r.when ?? "", plays, stops, named, file: file ? { pieces: file.pieces, missing: file.missing } : null, real, verdict };
  });
  const count = (v, g = null) => out.filter((r) => r.verdict === v && (!g || r.group === g)).length;
  return { rows: out, relays: hooks.relays, ownHooked, faults, counts: Object.fromEntries(VERDICTS.map((v) => [v, { all: count(v), shop: count(v, "shop"), music: count(v, "music") }])), roadEnd: `${ROAD_END.file}:${endLine}`, page: `${PAGE_SYSTEMS.file}:${pageLine}`, radio: `${RADIO_WRITER.file}:${radioLine}`, files: files.length };
};

const cell = (s) => String(s).replace(/\|/g, "/").replace(/\n/g, " ");
const at = (list) => list.map((p) => `${p.file}:${p.line}`).join("; ");

export const shopMusicText = (t) => {
  const o = [];
  const shop = t.rows.filter((r) => r.group === "shop").length;
  const music = t.rows.length - shop;
  o.push("# What plays each sound of the shop and each piece of music", "");
  o.push("MADE BY A TOOL, never by hand: `npm run sound:played -- --shop-music` (src/sound/testing/playedshop.mjs) reads the group `shop` and the `music` of `sound/sounds.json`, every `.ts` file of `src/` but `src/sound/testing/`, `config/showcase.json` and the list the page loads (`public/audio/manifest.json`), and writes this file. Do not edit it: run the tool. `tests/livesound.playedshop.test.ts` holds that every row is here once and that this file is what the tool writes now. The lead's B8034 (4), Dec 15, 2026.", "");
  o.push("The two proofs of B8034, both READ by the script, neither MEASURED in a night (a line may stand in code that a night never reaches): (a) THE FILE IS REAL: the row is an item of the list the page loads and every piece of it is on disk in both sets; (b) THE PAGE REACHES IT: a line of the game's code writes a play row of that id into the sound log. PLAYED has both. MADE, NOT PLAYED has (a) alone. PLAYED BY THE CODE, NO FILE has (b) alone: the page plays its stand-in. NOT MADE, NOT PLAYED has neither. A hook that says action \"stop\" ends a sound and is no play; it stands in a column of its own.", "");
  o.push(`How (b) is read: the shop pushes hooks to a list \`sounds\`, and ${ROAD_END.why} (${t.roadEnd}); ${PAGE_SYSTEMS.why} (${t.page}). A piece of the radio is written by ${t.radio} (${RADIO_WRITER.why}); the tape by a hook of the shop whose id is \`music.tape.id\`. A piece of music counts when its id is a row of that list in config/showcase.json.`, "");
  o.push(`Rows: ${t.rows.length} (shop ${shop}, music ${music}). ${VERDICTS.map((v) => `${v}: ${t.counts[v].all} (shop ${t.counts[v].shop}, music ${t.counts[v].music})`).join(". ")}.`, "");
  o.push("| sound | group | verdict | (b) plays it today (file:line, how) | hooks that stop it | lines that name it and play nothing | (a) in the list the page loads | the list's own words: source; when |", "|---|---|---|---|---|---|---|---|");
  for (const r of t.rows)
    o.push(`| ${r.id} | ${r.group} | ${r.verdict} | ${r.plays.length ? r.plays.map((p) => `${p.file}:${p.line} (${cell(p.how)})`).join("; ") : "nothing"} | ${r.stops.length ? at(r.stops) : "none"} | ${r.named.length ? at(r.named) : "none"} | ${r.file ? (r.file.missing.length ? `an item of ${r.file.pieces} pieces; NOT ON DISK: ${r.file.missing.join(", ")}` : `an item of ${r.file.pieces} ${r.file.pieces === 1 ? "piece" : "pieces"}, each on disk in both sets`) : "no item"} | ${cell(r.title ? `${r.title}; ${r.source}` : r.source)}; ${cell(r.when)} |`);
  for (const v of VERDICTS.slice(1)) o.push("", `## ${v}`, "", t.rows.filter((r) => r.verdict === v).map((r) => r.id).join(", ") || "none");
  const hooked = t.ownHooked ?? [];
  o.push("", "## Sounds of the game's own that a hook of the shop plays", "", `These are rows of the list outside the group \`shop\`, so they are rows of src/sound/PLAYED.md and not of this table. A hook of the shop writes each into the log by the same road as the shop's own (${t.roadEnd}). src/sound/PLAYED.md reads the writers of the game's own only (\`sounding\`, \`addSound\`, \`startBed\`) and not the shop's hooks: where the last word here is "planned there", that file says nothing plays the row today, and this line of the shop's code does. READ, not MEASURED in a night. Count: ${hooked.length}, of them ${hooked.filter((r) => !r.byAWriterToo).length} planned there.`, "");
  for (const r of hooked) o.push(`- ${r.id} (${r.group}): ${at(r.plays)}; ${r.byAWriterToo ? "played there too" : "planned there"}`);
  if (!hooked.length) o.push("none");
  o.push("", "## Hooks the tool read no id of the list from", "", "Each is a hook whose id is not a string or a name the tool can follow (a relay of hooks made elsewhere, an id given at run time). They are listed so that a sound played by such a hook is not taken as unplayed without a look.", "");
  for (const u of t.relays) o.push(`- ${u.file}:${u.line} \`${cell(u.text).replace(/`/g, "'")}\``);
  if (!t.relays.length) o.push("none");
  return o.join("\n") + "\n";
};

/** What the tree gives the table: the rows, the music, the config and the list that ships with its files looked for on disk. */
export const readShopMusic = (root = ROOT) => {
  const list = JSON.parse(readFileSync(join(root, "sound/sounds.json"), "utf8"));
  const text = readFileSync(join(root, "config/showcase.json"), "utf8");
  const manifestFile = join(root, "public/audio/manifest.json");
  const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, "utf8")) : { sets: {}, items: {} };
  const shipped = (id) => {
    const item = manifest.items?.[id];
    if (!item) return null;
    const missing = [];
    for (const p of item.pieces ?? [])
      for (const set of Object.values(manifest.sets ?? {})) {
        const rel = `public/audio/${set.dir}/${p.file}.${set.ext}`;
        if (!existsSync(join(root, rel)) || statSync(join(root, rel)).size === 0) missing.push(rel);
      }
    return { pieces: (item.pieces ?? []).length, missing };
  };
  return { rows: list.sounds.filter((r) => r.group === "shop"), gameOwn: list.sounds.filter((r) => r.group !== "shop").map((r) => ({ id: r.id, group: r.group, source: r.source ?? "", when: r.when ?? "" })), music: list.music?.pieces ?? [], config: { text, music: JSON.parse(text).music }, shipped };
};

export const shopMusicMain = (argv = process.argv.slice(2), root = ROOT) => {
  const r = readShopMusic(root);
  const t = shopMusicTable(r.rows, r.music, readTree(root), r.config, r.shipped, r.gameOwn);
  if (t.faults.length) {
    for (const f of t.faults) console.error(`sound:played --shop-music: ${f}`);
    return 2;
  }
  if (argv.includes("--json")) {
    console.log(JSON.stringify({ by: "src/sound/testing/playedshop.mjs", counts: t.counts, theGamesOwnPlayedByAHookOfTheShop: t.ownHooked.map((x) => ({ id: x.id, part: `sound.${x.id}`, plays: x.plays.map((p) => `${p.file}:${p.line}`), plannedInPLAYEDmd: !x.byAWriterToo })), rows: t.rows.map((x) => ({ id: x.id, part: `sound.${x.id}`, group: x.group, verdict: x.verdict, fileIsReal: x.real, plays: x.plays.map((p) => `${p.file}:${p.line}`), stops: x.stops.map((p) => `${p.file}:${p.line}`) })) }, null, 1));
    return 0;
  }
  const text = shopMusicText(t);
  const file = join(root, OUT_SHOP_MUSIC);
  const said = `${t.rows.length} rows; ${VERDICTS.map((v) => `${v} ${t.counts[v].all}`).join(", ")}; ${t.ownHooked.length} sounds of the game's own played by a hook of the shop (${t.ownHooked.filter((x) => !x.byAWriterToo).length} of them planned in src/sound/PLAYED.md); ${t.relays.length} hooks with no id read; ${t.files} files read`;
  if (argv.includes("--check")) {
    const same = existsSync(file) && readFileSync(file, "utf8") === text;
    console.log(same ? `sound:played --shop-music: ${OUT_SHOP_MUSIC} is what the tool writes now (${said}).` : `sound:played --shop-music: ${OUT_SHOP_MUSIC} is NOT what the tool writes now. Run npm run sound:played -- --shop-music.`);
    return same ? 0 : 1;
  }
  writeFileSync(file, text);
  console.log(`sound:played --shop-music: ${OUT_SHOP_MUSIC} written: ${said}.`);
  return 0;
};

if (process.argv[1] && resolve(process.argv[1]) === new URL(import.meta.url).pathname) process.exit(shopMusicMain());
