#!/usr/bin/env node
// npm run faces: makes each row's performance file (kit/14-FACES.md, section 5; FORMAT.md beside
// this file), scores it on the mesh, and runs the checks of section 9. Run with `help` for the list.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { DICT, loadDictionary, pronounce, wordsOf } from "./lib/words.mjs";
import { readWav } from "./lib/wav.mjs";
import { perform, wordlessKind, RULES } from "./lib/perform.mjs";
import { fileText, closuresKeptAfterStepping, decodeCurve, FORMAT_VERSION } from "./lib/format.mjs";
import { prepareHead, scoreFile } from "./lib/score.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
// path.resolve, not path.join: a head or a checkout named by its whole path (--look-from /tmp/look) is kept as it is.
const at = (...p) => path.resolve(ROOT, ...p);
const readJson = (...p) => JSON.parse(fs.readFileSync(at(...p), "utf8"));
const sha16 = (data) => crypto.createHash("sha256").update(data).digest("hex").slice(0, 16);
const writeIfChanged = (file, text) => { fs.mkdirSync(path.dirname(file), { recursive: true }); if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== text) fs.writeFileSync(file, text); };

/** Where each man's head is read from for the checks on the mesh. A work file: built by its owner's one command. */
export const HEADS = { Sal: "out/work/look/ict_facekit/sal-head.film.glb" };
export const OUT = "public/faces", RECORDS = "pipeline/faces/records";

/** Everything the bake reads, loaded once. `dict` may be handed in (a test's small word list). */
export function loadAll({ dict = null, needDict = true, soundFrom = null, lookFrom = null } = {}) {
  // `lookFrom`: another checkout to read the men's rest and mood faces (pipeline/blender/<man>/<man>.json)
  // and their built heads from (the head owner's branch before it is joined). For scoring ahead of a join.
  const lookAt = (...p) => (lookFrom ? path.resolve(ROOT, lookFrom, ...p) : at(...p));
  const heads = Object.fromEntries(Object.entries(HEADS).map(([m, f]) => [m, lookFrom ? path.join(lookFrom, f) : f]));
  // `soundFrom`: another checkout to read the sound, its manifest and its timing from (the sound
  // owner's branch before it is joined). The script, the config and the faces data stay this checkout's.
  const soundRoot = soundFrom ? path.resolve(ROOT, soundFrom) : ROOT;
  const config = readJson("config/showcase.json");
  const rows = readJson("script/lines.json");
  const manifestFile = path.join(soundRoot, "public/audio/manifest.json");
  const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, "utf8")) : { items: {}, sets: {} };
  const data = { table: readJson("pipeline/faces/phoneme_to_viseme.json"), moods: readJson("pipeline/faces/moods.json"), style: readJson("pipeline/faces/style.json"), wordless: readJson("pipeline/faces/wordless.json") };
  const rowMoods = fs.existsSync(at("pipeline/faces/row_moods.json")) ? readJson("pipeline/faces/row_moods.json") : null;
  const own = readJson("pipeline/faces/own_words.json");
  const presets = {};
  for (const man of new Set(rows.map((r) => r.speaker))) {
    const file = `pipeline/blender/${man.toLowerCase()}/${man.toLowerCase()}.json`;
    if (fs.existsSync(lookAt(file))) { const text = fs.readFileSync(lookAt(file)); presets[man] = { from: file, sha: sha16(text), presets: JSON.parse(text).presets }; }
    else { const p = { ...data.moods.presetsWhenAManHasNone }; delete p.note; presets[man] = { from: "pipeline/faces/moods.json, presetsWhenAManHasNone (the man has no head script yet)", sha: null, presets: p }; }
  }
  if (!dict && needDict) dict = loadDictionary(ROOT);
  return { config, rows, manifest, data, rowMoods, own, presets, dict, soundRoot, soundFrom, lookFrom, heads };
}

/**
 * Whether a row's timing record carries no word (kit/addenda/013, section 3.5: a line sent as a sound, "[...] ...").
 * So when the record's `words` is empty and none of its timed characters is a letter or a digit. Such a row is
 * baked as a wordless sound over its whole cut: no mouth shape is hung on a letter time, whatever its caption says.
 */
export function recordHasNoWord(t) {
  return !t.words && !(t.characters || []).some((c) => /[\p{L}\p{N}]/u.test(c.c || ""));
}

/** The voice of a row, or null when it has none yet. */
export function voiceOf(all, row) {
  const item = all.manifest.items && all.manifest.items[row.id];
  const piece = item && item.pieces && item.pieces.find((p) => p.file === `voice/${row.id}`);
  if (!piece) return null;
  const wavFile = piece.source || `audio/voice/cuts/${row.id}.wav`;
  const timingFile = `public/audio/${all.manifest.sets.first.dir}/voice/${row.id}.json`;
  const inSound = (f) => path.join(all.soundRoot, f);
  if (!fs.existsSync(inSound(wavFile)) || !fs.existsSync(inSound(timingFile))) throw new Error(`row ${row.id}: the manifest lists its voice, but ${wavFile} or ${timingFile} is not there`);
  const wavBytes = fs.readFileSync(inSound(wavFile)), timingText = fs.readFileSync(inSound(timingFile));
  const t = JSON.parse(timingText), wav = readWav(inSound(wavFile));
  // the checked timing (kit/addenda/009, section 4): the manifest's items.<row>.timing, the same in the timing file
  const timing = item.timing || t.timing || null;
  return { ...wav, wavFile, wavPath: inSound(wavFile), wavSeconds: wav.seconds, seconds: piece.seconds, characters: t.characters || [], wordTimes: (timing && timing.words) || t.wordTimes || null, timing, timingFile, timingSha: sha16(timingText), soundSha: sha16(wavBytes), noWord: recordHasNoWord(t) };
}

/** Make one row's file and record in memory. `voice` false forces the silent way (a test uses it). */
export function makeRow(all, row, { route = "letters", model = null, voice = undefined } = {}) {
  if (!all.rowMoods || !all.rowMoods.rows[row.id]) throw new Error(`row ${row.id} has no mood in pipeline/faces/row_moods.json; run: npm run faces -- moods`);
  const v = voice === undefined ? voiceOf(all, row) : voice;
  const noWord = !!(v && v.noWord);
  const words = noWord ? [] : pronounce(row, all.dict, all.own);
  const made = perform({ noWord, row, config: all.config, data: { ...all.data, rowMood: all.rowMoods.rows[row.id], presets: all.presets[row.speaker].presets, ownSheet: all.presets[row.speaker].sha !== null }, words, voice: v, route, model, wordsSha: row.spoken ? sha16(row.spoken) : null });
  if (v && Math.abs(v.wavSeconds - v.seconds) > 0.03) made.record.warnings.push(`the sound read is ${v.wavSeconds.toFixed(3)} s long, the manifest says ${v.seconds} s`);
  made.record.presets = all.presets[row.speaker].from;
  made.record.rules = RULES;
  if (noWord && row.spoken) made.record.timingRecordHasNoWord = true;
  if (v) made.record.sound = v.wavFile;
  return { ...made, text: fileText(made.file), voice: v };
}

/** The mood of every row, from its `how` and `to` (made once, committed, read by the bake). */
export function makeRowMoods(all) {
  const mw = readJson("pipeline/faces/mood_words.json");
  const moodOf = new Map();
  for (const [mood, list] of Object.entries(mw.moods)) for (const w of list) if (!moodOf.has(w) || mood !== "flat") { if (!moodOf.has(w)) moodOf.set(w, mood); }
  const out = {};
  for (const row of all.rows) {
    const scale = row.to === "himself" ? mw.strength.toHimselfTimes : 1;
    const round = (v) => Math.round(v * scale * 100) / 100;
    if (!row.how) {
      const hasWords = wordsOf(row.spoken || "").length > 0;
      if (hasWords) { out[row.id] = [["plain", round(mw.strength.plain), 0]]; continue; }
      const { kind } = wordlessKind(all.data.wordless, row.text || row.tag || "");
      const [mood, strength] = mw.wordless[kind.kind] || mw.wordless.sound;
      out[row.id] = [[mood, round(strength), 0]];
      continue;
    }
    const parts = row.how.split(/,?\s+then\s+/i).filter((p) => p.trim());
    const list = [];
    parts.forEach((part, i) => {
      const found = part.toLowerCase().split(/[^a-z]+/).filter(Boolean);
      const hit = found.map((w) => moodOf.get(w)).find((m) => m && m !== "flat") || (found.some((w) => moodOf.get(w) === "flat") ? "flat" : "plain");
      const strength = hit === "plain" ? mw.strength.plain : found.some((w) => mw.strong.includes(w)) ? mw.strength.strong : found.some((w) => mw.soft.includes(w)) ? mw.strength.soft : mw.strength.usual;
      const start = Math.round((i / parts.length) * 100) / 100;
      const prev = list[list.length - 1];
      if (prev && prev[0] === hit && prev[1] === round(strength)) return;
      list.push([hit, round(strength), start]);
    });
    out[row.id] = list;
  }
  const note = "The mood of every row: [mood, strength, where it starts as a share of the row's words]. Made by `npm run faces -- moods` from the row's `how` and `to` with mood_words.json. Committed; the bake reads it and never guesses. A test fails when it no longer matches the script. To change one row's mood by hand, change mood_words.json or tell the owner: a hand edit here is overwritten by the next run.";
  return `{\n "note": ${JSON.stringify(note)},\n "rows": {\n${Object.entries(out).map(([id, list]) => `  ${JSON.stringify(id)}: ${JSON.stringify(list)}`).join(",\n")}\n }\n}\n`;
}

const round3 = (v) => Math.round(v * 1000) / 1000;

/** The model's curves for a row: run once, kept under .tools/ (never committed, never shipped). */
function modelCurves(all, row, voice) {
  const dir = at(".tools/faces/model");
  const cache = path.join(dir, `${row.id}.${voice.soundSha}.json`);
  if (!fs.existsSync(cache)) {
    const python = at(".tools/venv-faces/bin/python");
    if (!fs.existsSync(python) || !fs.existsSync(at(".tools/models/wav2arkit_cpu/wav2arkit_cpu.onnx"))) throw new Error("the model is not fetched; follow the steps at the top of pipeline/faces/measure_model.py (a venv and the model, both under .tools/)");
    fs.mkdirSync(dir, { recursive: true });
    const wav16 = path.join(dir, `${row.id}.16k.wav`);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", voice.wavPath, "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", wav16]);
    execFileSync(python, [at("pipeline/faces/run_model.py"), wav16, cache], { stdio: ["ignore", "inherit", "inherit"] });
  }
  return JSON.parse(fs.readFileSync(cache, "utf8"));
}

function rowsWanted(all, args) {
  if (args.row) { const ids = String(args.row).split(","); const rows = ids.map((id) => all.rows.find((r) => r.id === id)); rows.forEach((r, i) => { if (!r) throw new Error(`no row ${ids[i]} in script/lines.json`); }); return rows; }
  if (args.piece) { const piece = readJson(all.config.talk.reviewSet).pieces.find((p) => p.key === args.piece); if (!piece) throw new Error(`no piece ${args.piece} in ${all.config.talk.reviewSet}`); return piece.ids.map((id) => all.rows.find((r) => r.id === id)); }
  if (args.all) return all.rows;
  throw new Error("say which rows: --row <id>[,<id>], --piece <key> or --all");
}

/** Bake rows to disk. Returns what was written. */
function bake(all, args) {
  const rows = rowsWanted(all, args), route = args.route || "letters";
  const outDir = at(args.out || OUT), recordDir = args.out ? path.join(outDir, "records") : at(RECORDS, "rows");
  let bytes = 0, largest = { id: null, bytes: 0 };
  for (const row of rows) {
    const voice = voiceOf(all, row);
    const model = route !== "letters" && voice && wordsOf(row.spoken || "").length ? modelCurves(all, row, voice) : null;
    const made = makeRow(all, row, { route, model, voice });
    writeIfChanged(path.join(outDir, `${row.id}.json`), made.text);
    writeIfChanged(path.join(recordDir, `${row.id}.json`), JSON.stringify(made.record, null, 1) + "\n");
    const size = Buffer.byteLength(made.text); bytes += size; if (size > largest.bytes) largest = { id: row.id, bytes: size };
  }
  if (!args.out) writeIndex(all);
  console.log(`faces: ${rows.length} row(s) made by the ${route} route into ${path.relative(ROOT, outDir)}; ${bytes} bytes in all, the largest ${largest.id} at ${largest.bytes} bytes`);
}

/** The index and the bake's record, from the files that stand in public/faces. */
function writeIndex(all) {
  const index = { v: FORMAT_VERSION, hz: all.config.faces.bakeHz, stepHz: all.config.faces.stepHz, rows: {} };
  const count = { rows: 0, voiced: 0, silent: 0, checked: 0, bytes: 0, largest: { id: null, bytes: 0 }, byTiming: {}, byRoute: {}, withWarnings: 0 };
  const sizes = {};
  for (const row of all.rows) {
    const file = at(OUT, `${row.id}.json`);
    if (!fs.existsSync(file)) continue;
    const text = fs.readFileSync(file, "utf8"), f = JSON.parse(text);
    index.rows[row.id] = { man: f.man, silent: f.silent, seconds: f.seconds, bytes: Buffer.byteLength(text), checked: f.timing.checked };
    sizes[row.id] = Buffer.byteLength(text);
    count.rows++; count.bytes += Buffer.byteLength(text); if (f.silent) count.silent++; else count.voiced++; if (f.timing.checked) count.checked++;
    if (Buffer.byteLength(text) > count.largest.bytes) count.largest = { id: row.id, bytes: Buffer.byteLength(text) };
    count.byTiming[f.timing.from] = (count.byTiming[f.timing.from] || 0) + 1; count.byRoute[f.made.route] = (count.byRoute[f.made.route] || 0) + 1;
    const rec = at(RECORDS, "rows", `${row.id}.json`);
    if (fs.existsSync(rec) && JSON.parse(fs.readFileSync(rec, "utf8")).warnings.length) count.withWarnings++;
  }
  const indexText = JSON.stringify(index) + "\n";
  writeIfChanged(at(OUT, "index.json"), indexText);
  writeIfChanged(at(RECORDS, "bake.json"), JSON.stringify({ note: "What `npm run faces -- --all` wrote into public/faces. Counted from the files themselves. No date stands here, so the same input gives the same record. A voiced file made on `service` timing is not final (kit/addenda/009, section 4).", command: "npm run faces -- --all", rules: RULES, rowsInScript: all.rows.length, ...count, indexBytes: Buffer.byteLength(indexText), meanBytes: count.rows ? Math.round(count.bytes / count.rows) : 0, presets: Object.fromEntries(Object.entries(all.presets).map(([m, p]) => [m, { from: p.from, sha: p.sha }])), bytesOfEachRow: sizes }, null, 1) + "\n");
  return count;
}

/** Score files on a head. Returns { rows: [...], totals }. */
export function scoreRows(all, rows, { dir = OUT, heads = all.heads || HEADS, route = "letters", prepared = {} } = {}) {
  const out = [], notRun = [];
  for (const row of rows) {
    const file = at(dir, `${row.id}.json`);
    if (!fs.existsSync(file)) { notRun.push({ id: row.id, why: "no file" }); continue; }
    const f = JSON.parse(fs.readFileSync(file, "utf8"));
    if (f.silent || !f.words.length) continue; // the shares are over voiced lines
    const headFile = heads[row.speaker];
    if (!headFile || !fs.existsSync(at(headFile))) { notRun.push({ id: row.id, why: `no head for ${row.speaker}` }); continue; }
    prepared[row.speaker] ||= prepareHead(at(headFile));
    // the sounds and their times, and the loudness, as the bake has them (the same for every route)
    const again = makeRow(all, row, { route: "letters" });
    const s = scoreFile(f, again.record.sounds, again.loud, prepared[row.speaker], all.config.faces.checks, { alsoEarlierBy: all.data.style.mouthLead.seconds });
    delete s.series;
    out.push({ man: row.speaker, ...s });
  }
  // Only a line whose timing passed the check counts (kit/addenda/009, section 4, the manager's call M27).
  // The others are scored too, for knowing, and named: their numbers are not final.
  const c = all.config.faces.checks;
  const totalsOf = (list) => {
    const sum = (pick) => list.reduce((a, r) => a + pick(r), 0);
    const cw = sum((r) => r.closures.wanted), cr = sum((r) => r.closures.reached), tw = sum((r) => r.lipToTeeth.wanted), tr = sum((r) => r.lipToTeeth.reached);
    const jaws = list.filter((r) => r.jaw).map((r) => r.jaw.correlation).sort((a, b) => a - b);
    return {
      lines: list.length,
      closures: { wanted: cw, reached: cr, share: cw ? round3(cr / cw) : null, min: c.closuresHitShareMin },
      lipToTeeth: { wanted: tw, reached: tr, share: tw ? round3(tr / tw) : null, min: c.lipToTeethHitShareMin, lipsAlsoShut: sum((r) => r.lipToTeeth.lipsAlsoShut), pointDistanceMm: (() => { const d = list.flatMap((r) => r.lipToTeeth.list.map((x) => x.pointDistanceMm)).filter((v) => v !== null && v !== undefined).sort((a, b) => a - b); return d.length ? { smallest: d[0], median: d[Math.floor(d.length / 2)], largest: d[d.length - 1] } : null; })() },
      jaw: { lines: jaws.length, lowest: jaws[0] ?? null, median: jaws.length ? jaws[Math.floor(jaws.length / 2)] : null, linesAtOrOverMin: jaws.filter((v) => v >= c.jawLoudnessCorrelationMin).length, share: jaws.length ? round3(jaws.filter((v) => v >= c.jawLoudnessCorrelationMin).length / jaws.length) : null, min: c.jawLoudnessCorrelationMin },
      range: { topValue: list.length ? Math.max(...list.map((r) => r.topValue)) : null, linesPastTop: list.filter((r) => r.pastTop).length, max: c.maxShapeValue },
    };
  };
  const final = out.filter((r) => r.timingChecked), notFinal = out.filter((r) => !r.timingChecked);
  const totals = { ...totalsOf(final), notRun: notRun.length, timing: out.reduce((a, r) => { a[r.timing] = (a[r.timing] || 0) + 1; return a; }, {}), notFinal: { why: "timing that did not pass the check; left out of the shares above", ids: notFinal.map((r) => r.id), ...totalsOf(notFinal) } };
  // the worst twenty lines: most misses first, then the weakest jaw
  const misses = (r) => r.closures.wanted - r.closures.reached + (r.lipToTeeth.wanted - r.lipToTeeth.reached);
  const worst = (final.length ? final : out).slice().sort((a, b) => misses(b) - misses(a) || (a.jaw ? a.jaw.correlation : 1) - (b.jaw ? b.jaw.correlation : 1)).slice(0, 20)
    .map((r) => ({ id: r.id, man: r.man, timing: r.timing, closures: `${r.closures.reached}/${r.closures.wanted}`, lipToTeeth: `${r.lipToTeeth.reached}/${r.lipToTeeth.wanted}`, jaw: r.jaw ? r.jaw.correlation : null, top: r.topValue }));
  return { rows: out, totals, worst, notRun, heads: Object.fromEntries(Object.entries(prepared).map(([m, p]) => [m, { file: path.relative(ROOT, p.file), sha: sha16(fs.readFileSync(p.file)), openGapMm: round3(p.openGap * 1000), lipToTeethPointToPointMm: p.lipToTeethMm, found: p.mouth.counts }])) };
}

/** The checks of kit/14, section 9, that are the bake's. Returns a list of { name, state: PASS|FAIL|NOT RUN, detail }. */
export function runChecks(all, { heads = all.heads || HEADS, dir = OUT } = {}) {
  const lines = [], c = all.config.faces.checks;
  const say = (name, state, detail, more) => lines.push({ name, state, detail, ...more });
  // 1. every row has a file, well made, and every shape of it is a shape of its man
  const faults = [], files = new Map();
  for (const row of all.rows) {
    const file = at(dir, `${row.id}.json`);
    if (!fs.existsSync(file)) { faults.push(`${row.id}: no file`); continue; }
    let f; try { f = JSON.parse(fs.readFileSync(file, "utf8")); } catch { faults.push(`${row.id}: not JSON`); continue; }
    files.set(row.id, f);
    const names = new Set([...all.config.faces.shapes.arkit, ...all.config.faces.shapes.visemes, ...((all.config.faces.shapes.extras || {})[row.speaker] || [])]);
    if (f.v !== FORMAT_VERSION || f.id !== row.id || f.man !== row.speaker || f.hz !== all.config.faces.bakeHz || f.frames !== Math.round(f.seconds * f.hz) + 1) faults.push(`${row.id}: the head of the file is wrong`);
    for (const [n, v] of Object.entries(f.curves)) { if (!names.has(n)) faults.push(`${row.id}: ${n} is not a shape of ${row.speaker} in faces.shapes`); if (n.startsWith("eyeLook")) faults.push(`${row.id}: writes ${n}`); try { decodeCurve(v, f.frames); } catch (e) { faults.push(`${row.id}: ${n}: ${e.message}`); } }
  }
  say("every row has a performance file and its shapes are shapes of its man (faces.shapes)", faults.length ? "FAIL" : "PASS", faults.length ? `${faults.length} fault(s): ${faults.slice(0, 5).join("; ")}` : `${files.size} of ${all.rows.length} rows`);
  // 2. the shapes exist on the man's head
  const prepared = {};
  for (const man of [...new Set(all.rows.map((r) => r.speaker))]) {
    const headFile = heads[man];
    if (!headFile || !fs.existsSync(at(headFile))) { say(`every shape of ${man}'s files exists on ${man}'s head`, "NOT RUN", headFile ? `${headFile} is not built on this machine` : `no head is named for ${man} yet (HEADS in pipeline/faces/faces.mjs)`); continue; }
    prepared[man] = prepareHead(at(headFile));
    const lost = new Set();
    for (const f of files.values()) if (f.man === man) for (const n of Object.keys(f.curves)) if (!prepared[man].names.has(n)) lost.add(n);
    say(`every shape of ${man}'s files exists on ${man}'s head`, lost.size ? "FAIL" : "PASS", lost.size ? `not on ${headFile}: ${[...lost].join(", ")}` : `${headFile}, ${prepared[man].names.size} shapes`);
  }
  // 3. closures, lip to teeth, jaw and range over every voiced line
  let score = null;
  if (all.dict) {
    score = scoreRows(all, all.rows, { heads, prepared, dir });
    const t = score.totals, n = t.notFinal;
    const on = `${t.lines} voiced line(s) on checked timing; ${n.lines} on timing that did not pass the check (left out, not final); ${t.notRun} with no head`;
    const state = (ok) => (t.lines === 0 ? "NOT RUN" : ok ? "PASS" : "FAIL");
    const also = (text) => (n.lines ? `; not final, on unchecked timing: ${text}` : "");
    say("closures reached", state(t.closures.share === null || t.closures.share >= c.closuresHitShareMin), `${t.closures.reached} of ${t.closures.wanted} = ${t.closures.share} (min ${c.closuresHitShareMin}); ${on}${also(`${n.closures.reached} of ${n.closures.wanted}`)}`);
    say("lip-to-teeth sounds reached, by height on the mesh", state(t.lipToTeeth.share === null || t.lipToTeeth.share >= c.lipToTeethHitShareMin), `${t.lipToTeeth.reached} of ${t.lipToTeeth.wanted} = ${t.lipToTeeth.share} (min ${c.lipToTeethHitShareMin}); on ${t.lipToTeeth.lipsAlsoShut} of them the lips were also shut. Read on the mesh by height only: the top of the lower lip stands at or above the edge of the upper teeth. This does not prove the lip touches the teeth${t.lipToTeeth.pointDistanceMm ? `: point to point the lower lip was ${t.lipToTeeth.pointDistanceMm.smallest} to ${t.lipToTeeth.pointDistanceMm.largest} mm from the upper teeth at those sounds (median ${t.lipToTeeth.pointDistanceMm.median})` : ""}. Whether the head's F shape touches the teeth is the head's check${also(`${n.lipToTeeth.reached} of ${n.lipToTeeth.wanted}`)}`);
    say("the jaw follows the loudness", state(t.jaw.linesAtOrOverMin === t.jaw.lines), `${t.jaw.linesAtOrOverMin} of ${t.jaw.lines} lines at or over ${c.jawLoudnessCorrelationMin} = ${t.jaw.share}; lowest ${t.jaw.lowest}, median ${t.jaw.median}${also(`${n.jaw.linesAtOrOverMin} of ${n.jaw.lines} lines, lowest ${n.jaw.lowest}`)}`);
    for (const [man, p] of Object.entries(prepared)) if (p.chinAt) say(`where the jaw is read on ${man}'s head (for knowing)`, "INFO", `point ${p.chinAt.point} of the middle column, the one jawOpen moves most (${p.chinAt.jawOpenMovesItMm} mm, of it ${p.chinAt.jawOpenDropsItMm} mm down), ${p.chinAt.underTheLowerLipMm} mm under the lowest point of the lower lip${p.chinAt.theShapeThatLiftsItMost ? `; the shape that lifts it most is ${p.chinAt.theShapeThatLiftsItMost.shape}, ${p.chinAt.theShapeThatLiftsItMost.upMm} mm` : ""}. A point close under the lip is moved by the lips' shapes too, and the jaw's number reads lower`);
    say("nothing past the top of a shape's range", state(t.range.linesPastTop === 0), `top value ${t.range.topValue} (max ${c.maxShapeValue})${also(`top value ${n.range.topValue}`)}`);
    if (score.worst.length) say("the worst twenty lines (for knowing)", "INFO", score.worst.map((w) => `${w.id} closures ${w.closures} teeth ${w.lipToTeeth} jaw ${w.jaw}${w.timing === "checked" ? "" : " (not final)"}`).join("; "));
  } else say("closures, lip to teeth, jaw and range over every voiced line", "NOT RUN", `the dictionary is not at ${DICT.file}; run: npm run faces -- fetch`);
  // the voiced lines whose word timing did not pass the sound's check (kit/addenda/009): named, never scored as final
  {
    const not = [...files.values()].filter((f) => !f.silent && f.timing.from === "service").map((f) => f.id);
    const yes = [...files.values()].filter((f) => f.timing.checked).length;
    say("which timing the voiced lines stand on", "INFO", `${yes} on timing that passed the check; ${not.length} on the service's timing as it came${not.length ? ` (not final: ${not.slice(0, 12).join(", ")}${not.length > 12 ? ", ..." : ""})` : ""}`);
  }
  // 4. after stepping every closure still has its step
  const lost = [];
  let closures = 0;
  for (const f of files.values()) { closures += f.marks.filter((m) => m[0] === "closed").length; const bad = closuresKeptAfterStepping(f); if (bad.length) lost.push(`${f.id} (${bad.length})`); }
  say("after stepping every closure still has its step", lost.length ? "FAIL" : files.size ? "PASS" : "NOT RUN", lost.length ? `${lost.length} row(s): ${lost.slice(0, 10).join(", ")}` : `${closures} closures in ${files.size} files, each start of the line on the step grid tried (${all.config.faces.bakeHz / all.config.faces.stepHz})`);
  // 5. the same input gives the same file
  if (all.dict) {
    const differ = [];
    for (const row of all.rows) { const file = at(dir, `${row.id}.json`); if (!fs.existsSync(file)) continue; const f = files.get(row.id); try { const route = f && ["model", "hybrid"].includes(f.made.route) ? null : "letters"; if (route && makeRow(all, row, { route }).text !== fs.readFileSync(file, "utf8")) differ.push(row.id); } catch (e) { differ.push(`${row.id} (${e.message})`); } }
    say("the same input gives the same file", differ.length ? "FAIL" : files.size ? "PASS" : "NOT RUN", differ.length ? `${differ.length} row(s) made again differ from the file on disk: ${differ.slice(0, 10).join(", ")}` : `${files.size} rows made again in memory, each the same bytes as its file`);
  } else say("the same input gives the same file", "NOT RUN", `the dictionary is not at ${DICT.file}`);
  return { lines, score };
}

function parse(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (a.startsWith("--")) { const [k, v] = a.slice(2).split("="); args[k] = v !== undefined ? v : argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true; } else args._.push(a); }
  return args;
}

const HELP = `npm run faces -- <what>
  fetch                         fetch the pinned pronouncing dictionary into .tools/ (git-ignored)
  moods                         make pipeline/faces/row_moods.json from the script (committed data)
  --row <id>[,<id>] | --piece <key> | --all   make the performance files (public/faces) and their records
        [--route letters|model|hybrid] [--out <folder>]   another route, another place (for the measured choice)
        [--sound-from <checkout>]   read the sound, its manifest and its timing from another checkout (any command)
        [--look-from <checkout>]    read the men's rest and mood faces and their built heads from another checkout (any command)
  score [--row .. | --piece .. | --all] [--dir <folder>]  score voiced lines on the mesh; writes ${RECORDS}/score.json with --all
  check [--strict] [--dir <folder>]   the checks of kit/14, section 9; exit 1 on a FAIL (--strict: also on a NOT RUN)
  choice [--row <id>]           the measured choice "Which mouth": three routes on one voiced Sal line, scored
  sheet --row <id> [--route ..] [--dir ..] [--to <folder>]   a sheet of stills of the head saying the line, the word under each frame`;

async function main() {
  const args = parse(process.argv.slice(2)), what = args._[0];
  if (what === "help" || args.help) return console.log(HELP);
  if (what === "fetch") {
    const file = at(DICT.file);
    if (!fs.existsSync(file)) { fs.mkdirSync(path.dirname(file), { recursive: true }); execFileSync("curl", ["-sL", "--fail", "-o", file, DICT.url]); }
    loadDictionary(ROOT);
    return console.log(`faces: the dictionary is at ${DICT.file} and is the pinned one (sha256 ${DICT.sha256.slice(0, 16)}...)`);
  }
  if (what === "moods") { const all = loadAll({ needDict: false }); const text = makeRowMoods(all); writeIfChanged(at("pipeline/faces/row_moods.json"), text); const n = {}; for (const list of Object.values(JSON.parse(text).rows)) for (const [m] of list) n[m] = (n[m] || 0) + 1; return console.log(`faces: row_moods.json written for ${all.rows.length} rows; spans by mood: ${JSON.stringify(n)}`); }
  const all = loadAll({ soundFrom: args["sound-from"] || null, lookFrom: args["look-from"] || null });
  if (what === "score") {
    const rows = rowsWanted(all, args.row || args.piece ? args : { all: true });
    const s = scoreRows(all, rows, { dir: args.dir || OUT });
    if (!args.row && !args.piece && !args.dir) writeIfChanged(at(RECORDS, "score.json"), JSON.stringify({ note: "MEASURED by `npm run faces -- score` on the mesh, with no camera. A line scored on `service` timing is not final (kit/addenda/009, section 4). Run again when a head changes.", command: "npm run faces -- score", ...s }, null, 1) + "\n");
    console.log(JSON.stringify({ heads: s.heads, totals: s.totals, worst: s.worst, notRun: s.notRun.length }, null, 1));
    return;
  }
  if (what === "check") {
    const { lines } = runChecks(all, { dir: args.dir || OUT });
    for (const l of lines) console.log(`${l.state.padEnd(7)} ${l.name}: ${l.detail}`);
    const fail = lines.some((l) => l.state === "FAIL" || (args.strict && l.state === "NOT RUN"));
    console.log(fail ? "faces check: FAIL" : lines.some((l) => l.state === "NOT RUN") ? "faces check: no FAIL, but not everything could be run (see NOT RUN)" : "faces check: PASS");
    process.exitCode = fail ? 1 : 0;
    return;
  }
  if (what === "choice") return (await import("./choice.mjs")).choice(all, args, { bake, scoreRows, at, sha16, modelCurves, makeRow, voiceOf });
  if (what === "sheet") return (await import("./choice.mjs")).sheet(all, args, { at, makeRow, voiceOf });
  if (what) throw new Error(`faces: no such thing to do: ${what}\n${HELP}`);
  bake(all, args);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
