#!/usr/bin/env node
// The speech-to-text check of kit/addenda/009, section 5 (the manager's call M24): every cut file of a voice row is
// heard by a free tool, twice where the first hearing is not the row's own words. No ElevenLabs call, no credits.
// What the tool hears is a tool's word, never a claim about how a take sounds.
//
//   node pipeline/sound/hear.mjs --cuts [--piece <key>]   hears the cut files (all, or one piece's), writes
//        audio/records/words-heard.json and audio/records/WORDS-HEARD.md, exit 0 when no row is a fault, 3 otherwise
//   node pipeline/sound/hear.mjs --scene <take stem>      prints the words heard on a kept scene, with their times
//   node pipeline/sound/hear.mjs --languages              hears each row of pipeline/sound/row-languages.json with the
//        model of many languages, the row's language handed over and not guessed (the lead's ruling B1368 (3)), and
//        keeps the hearing in audio/records/words-heard.json with the model's name and the language beside it
//
// The tool (pinned, pipeline/sound/stt/requirements.txt): faster-whisper 1.2.1 on CTranslate2 4.9.1, models small.en
// then medium.en, CPU, int8, the audio one channel at 16 kHz. Set up once, outside what ships:
//   python3 -m venv out/work/stt/venv && out/work/stt/venv/bin/pip install -r pipeline/sound/stt/requirements.txt
// (or point SOUND_STT_PYTHON at a Python that has them). A hearing is kept by the file's sha256 and the model, so a
// file is heard once.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { hearing, twoHearings, readSameWords } from "./lib/words.mjs";
import { sendsNoWord } from "./lib/scene.mjs";
import { isLaughToken } from "./lib/laugh.mjs";

export const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
export const MODELS = ["small.en", "medium.en"];
export const TOOL = "faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz";
// The lead's ruling B1368 (3), Dec 6, 2026, 1:15 AM MT: a row that is not in English is heard "with the model of many
// languages, the language handed over and not guessed. ... The language comes from a small table of your own under
// pipeline/sound that names the row and its language". The table names the model too. The English models above
// hear such a row as English words (D1.157: "I love you" for "Jag älskar dig."), so their times are no times of
// the row's words. Section 5's verdicts (hearCuts) are not touched by it.
const languagesFile = path.join(root, "pipeline/sound/row-languages.json");
export const readLanguages = (file = languagesFile) => JSON.parse(fs.readFileSync(file, "utf8"));
export const LANGUAGE_MODEL = readLanguages().model;
/** The language the table hands over for a row, or null (an English row). */
export const languageOf = (id, table = readLanguages()) => table.rows[id]?.language ?? null;
/** The key a hearing told its language is kept by: the file's sha256, the model and the language. Pure. */
export const languageKey = (sha, language, model = LANGUAGE_MODEL) => `${sha}:${model}:${language}`;
const dataFile = path.join(root, "audio/records/words-heard.json");
const listFile = path.join(root, "audio/records/WORDS-HEARD.md");
// Decision B39: the list lives in config/showcase.json under elevenlabs.checks.sameWords.
/** A cut whose text was sent with no word in it: a cue, or a line sent as a bracket and the filler (by the cut's own record of the text sent). */
// A cut whose words were cut away (`wordsCutAway` in its record: Vince's laugh, C6.21, sent with words after the
// laugh that never ship; the ninth owner's brief, Job 1) holds no word either.
export const sentNoWord = (c) => Boolean(c.wordsCutAway) || Boolean(c.laughWrittenOut) || sendsNoWord({ kind: c.kind }, c.kind === "line" ? c.text_sent ?? "x" : "");
export const sameWords = () => readSameWords(JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8")));
const python = () => process.env.SOUND_STT_PYTHON || path.join(root, "out/work/stt/venv/bin/python");
const shaOf = (file) => createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const mtNow = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date()) + " MT";
export const readData = () => (fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, "utf8")) : { note: "", heard: {}, rows: {} });

/**
 * Hears files with one model; what was heard before (same sha256, same model, same language handed over) is not
 * heard again. `language`: handed to the tool and never guessed by it (B1368 (3)); none means the English models'
 * own English. Returns file -> { text, words }.
 */
export const hearFiles = (files, model, data = readData(), language = null) => {
  const out = new Map();
  const need = [];
  for (const f of files) {
    const key = language ? languageKey(shaOf(f), language, model) : `${shaOf(f)}:${model}`;
    if (data.heard[key]) out.set(f, data.heard[key]);
    else need.push({ f, key });
  }
  for (let i = 0; i < need.length; i += 40) {
    const part = need.slice(i, i + 40);
    const r = spawnSync(python(), [path.join(root, "pipeline/sound/stt/hear.py"), ...(language ? ["--language", language] : []), model, ...part.map((x) => x.f)], { encoding: "utf8", maxBuffer: 1 << 28 });
    if (r.status !== 0) throw new Error(`The speech-to-text tool did not run (${python()}): ${String(r.stderr || r.error).slice(-400)}`);
    const j = JSON.parse(r.stdout.slice(r.stdout.indexOf("{")));
    for (const x of part) {
      const got = { ...j.files[x.f], model, ...(language ? { language, languageBy: "handed to the tool by pipeline/sound/row-languages.json, not guessed by it" } : {}), when: mtNow(), file: path.relative(root, x.f) };
      data.heard[x.key] = got;
      out.set(x.f, got);
    }
  }
  return out;
};

/**
 * Hears each row of the table of languages (its cut file) with the table's model, the language handed over.
 * A file heard so before is not heard again. Returns [{ id, language, model, text, words }].
 */
export const hearLanguages = ({ cutsDir = path.join(root, "audio/voice/cuts"), data = readData(), table = readLanguages() } = {}) => {
  const out = [];
  for (const [id, row] of Object.entries(table.rows)) {
    const f = path.join(cutsDir, `${id}.wav`);
    if (!fs.existsSync(f)) throw new Error(`The table of languages names ${id}, and ${path.relative(root, f)} is not there.`);
    const h = hearFiles([f], table.model, data, row.language).get(f);
    out.push({ id, language: row.language, model: table.model, text: h.text, words: h.words });
  }
  return out;
};

/** Writes the record of what was heard. */
export const writeData = (data) => fs.writeFileSync(dataFile, JSON.stringify(data, null, 1) + "\n");

/** Whether the tool is set up on this machine (it is a tool of the build; nothing of it ships). */
export const toolThere = () => fs.existsSync(python());
export const SETUP = "python3 -m venv out/work/stt/venv && out/work/stt/venv/bin/pip install -r pipeline/sound/stt/requirements.txt (or SOUND_STT_PYTHON=<a python that has them>)";

/**
 * Hears each cut file of `cutsDir` (all of them, or those of one piece, or the ids named), twice where the first
 * model does not hear the row's words (kit/addenda/009, section 5, M24). Returns { rows: Map id -> verdict, cuts, again }.
 * A file heard before (same sha256, same model) is not heard again, so a machine without the tool can still read the verdicts.
 */
export const hearCuts = ({ cutsDir = path.join(root, "audio/voice/cuts"), only = null, ids = null, data = readData(), record = true } = {}) => {
  const lines = JSON.parse(fs.readFileSync(path.join(root, "script/lines.json"), "utf8"));
  const { same, wordless } = sameWords();
  const cuts = fs.readdirSync(cutsDir).filter((n) => n.endsWith(".json")).map((n) => JSON.parse(fs.readFileSync(path.join(cutsDir, n), "utf8"))).filter((c) => c && c.id && c.scene && fs.existsSync(path.join(cutsDir, `${c.id}.wav`)) && (!only || only === true || c.piece === only || c.of === only) && (!ids || ids.includes(c.id)));
  const byTake = new Map();
  for (const c of cuts) byTake.set(c.take, [...(byTake.get(c.take) ?? []), c]);
  for (const list of byTake.values()) list.sort((a, b) => a.scene.start - b.scene.start);
  const fileOf = (c) => path.join(cutsDir, `${c.id}.wav`);
  const rowOf = (id) => lines.find((l) => l.id === id) ?? {};
  const one = (c, h) => {
    const row = rowOf(c.id);
    const list = byTake.get(c.take);
    const i = list.indexOf(c);
    // kit/addenda/013, section 3.5 (M65): a cut whose text was sent with no word has no word of its own. Laugh
    // syllables pass and nothing heard passes; a word of the direction or of the row before fails it by both hearings.
    const noWord = sentNoWord(c);
    const spoken = !noWord ? row.spoken ?? row.text ?? "" : "";
    const asksWordless = noWord || Boolean(row.sound_lead || row.sound_mid || row.tag);
    // A row that was sent with no word and made alone (B582 (1), B591): a laugh the tool writes in one piece
    // ("Ahahaha", "Hehehehe") is the row's sound and no word, as lib/laugh.mjs set down for C6.21 before its call 2.
    // Written with hyphens inside it ("A-ha-ha-ha") it is the same one piece.
    const alone = noWord && c.made === "one line alone";
    const pieces = alone ? String(h.text ?? "").split(/\s+/).map((w) => (isLaughToken(w.replace(/[^\p{L}]/gu, "")) ? w.replace(/[^\p{L}]/gu, "").toLowerCase() : w)) : [];
    const written = pieces.filter((w) => isLaughToken(w) && /^[a-z]+$/.test(w));
    return hearing({ spoken, heard: alone ? pieces.join(" ") : h.text, wordless: asksWordless, before: i > 0 ? rowOf(list[i - 1].id).spoken ?? "" : "", after: [i + 1 < list.length ? rowOf(list[i + 1].id).spoken ?? "" : "", c.wordsCutAway?.words ?? ""].join(" ").trim(), direction: row.tag ?? "", same, syllables: written.length ? [...wordless.syllables, ...written] : wordless.syllables });
  };
  const first = hearFiles(cuts.map(fileOf), MODELS[0], data);
  const firstOf = new Map(cuts.map((c) => [c.id, one(c, first.get(fileOf(c)))]));
  // Decision B39: a breath syllable left out where the row asks for a wordless sound passes; both hearings stay on the record.
  const breathOf = (h) => (h?.syllablesLeftOut ?? []).filter((w) => (wordless.breath ?? []).includes(w));
  const again = cuts.filter((c) => !firstOf.get(c.id).pass || breathOf(firstOf.get(c.id)).length);
  const second = hearFiles(again.map(fileOf), MODELS[1], data);
  const rows = new Map();
  for (const c of cuts) {
    const a = firstOf.get(c.id);
    const b = second.has(fileOf(c)) ? one(c, second.get(fileOf(c))) : null;
    const alone = c.made === "one line alone";
    let v = twoHearings(a, b, { alone });
    if (v.pass && (breathOf(a).length || breathOf(b).length)) v = { ...v, listenFirst: true, tail: true, verdict: `passed: "${[...new Set([...breathOf(a), ...breathOf(b)])].join('", "')}" is heard where the row asks for a wordless sound and is not a word (Decision B39); named at the tail of those to listen to first` };
    // kit/addenda/009, section 6 (M27): a line cut at the silence between two sayings of its words ships named among those to listen to first.
    if (c.halves && v.pass) v = { ...v, listenFirst: true, verdict: `passed on the stretch kept: the take holds the row's words twice and was cut at the measured silence between them at no cost, the ${c.halves.kept} stretch kept (kit/addenda/009, M27); named among those to listen to first` };
    const row = { id: c.id, piece: c.of ?? c.piece, take: c.take, kind: c.kind, alone, spoken: !sentNoWord(c) ? rowOf(c.id).spoken ?? "" : "(no words: a cue or a wordless sound)", cut: c.scene, sha256: shaOf(fileOf(c)).slice(0, 16), first: { model: MODELS[0], heard: first.get(fileOf(c)).text, ...a }, second: b ? { model: MODELS[1], heard: second.get(fileOf(c)).text, ...b } : null, ...v, when: mtNow() };
    // The verdict of a file that has not changed keeps the time it was first given.
    const was = data.rows[c.id];
    if (was && was.sha256 === row.sha256 && JSON.stringify({ ...was, when: 0 }) === JSON.stringify({ ...row, when: 0 })) row.when = was.when;
    rows.set(c.id, row);
    if (record) data.rows[c.id] = row;
  }
  return { rows, cuts, again };
};

const isMain = process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname;
if (isMain) {
  const args = process.argv.slice(2);
  const flag = (name) => (args.indexOf(`--${name}`) >= 0 ? args[args.indexOf(`--${name}`) + 1] ?? true : null);
  const data = readData();
  data.note = `What a free speech-to-text tool heard (kit/addenda/009, section 5, M24): ${TOOL}; models ${MODELS.join(" then ")}. A tool's word, not a hearing by a person. \`heard\`: by the file's sha256 and the model; a row that is not in English (pipeline/sound/row-languages.json, the lead's ruling B1368 (3)) is also kept by its sha256, the model ${LANGUAGE_MODEL} and the language handed to it, with \`language\` beside the model. \`rows\`: the verdict of each cut file. Written by node pipeline/sound/hear.mjs.`;
  if (flag("languages")) {
    for (const h of hearLanguages({ data })) {
      console.log(`${h.id} (${h.model}, told ${h.language}; STATED by a tool): ${h.text}`);
      console.log(h.words.map((w) => `  ${w.start.toFixed(2)} ${w.end.toFixed(2)} ${w.w} (${w.p})`).join("\n"));
    }
    writeData(data);
    process.exit(0);
  }
  if (flag("scene")) {
    const f = path.join(root, "audio/voice/source", `${flag("scene")}.wav`);
    for (const model of MODELS) {
      const h = hearFiles([f], model, data).get(f);
      console.log(`${model}: ${h.text}`);
      console.log(h.words.map((w) => `  ${w.start.toFixed(2)} ${w.end.toFixed(2)} ${w.w}`).join("\n"));
    }
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 1) + "\n");
    process.exit(0);
  }
  if (flag("cuts")) {
    const only = flag("piece");
    const { cuts, again } = hearCuts({ only, data });
    writeData(data);
    const rows = Object.values(data.rows).sort((x, y) => String(x.piece).localeCompare(String(y.piece)) || x.id.localeCompare(y.id, "en", { numeric: true }));
    const cell = (t) => String(t ?? "").replace(/\|/g, "/");
    const line = (r) => `| \`${r.id}\` | ${r.piece} | ${cell(r.spoken)} | ${cell(r.first.heard) || "(nothing)"} | ${r.second ? cell(r.second.heard) || "(nothing)" : "not needed"} | ${r.verdict} |`;
    const head = ["| Row | Piece | The row's words (`spoken`) | Heard by small.en (STATED by a tool) | Heard by medium.en (STATED by a tool) | What follows |", "| --- | --- | --- | --- | --- | --- |"];
    const faults = rows.filter((r) => r.fault);
    const remakes = rows.filter((r) => !r.fault && r.remake);
    const listen = rows.filter((r) => !r.fault && !r.remake && r.listenFirst && !r.tail);
    const tail = rows.filter((r) => r.tail);
    const passed = rows.filter((r) => r.pass === true && !r.tail);
    const section = (title, list) => [`## ${title} (${list.length})`, "", ...(list.length ? [...head, ...list.map(line)] : ["None."]), ""];
    fs.writeFileSync(
      listFile,
      [
        "# The words heard in each cut file of the voice rows",
        "",
        `The speech-to-text check of \`kit/addenda/009\`, section 5 (the manager's call M24). STATED by a tool: ${TOOL}; models ${MODELS.join(" then ")}. No ElevenLabs call and no credits. It is a tool's word, not a hearing: nobody in the build can hear.`,
        "",
        "- Each cut file is heard by itself. Compared: the row's `spoken` words with the words heard, letters and digits only, case aside, a number as digits or as words, and the spellings of `config/showcase.json, key elevenlabs.checks.sameWords`. Laugh and breath syllables are not words where the row asks for a wordless sound.",
        "- Two hearings: a row the first model does not hear as its own words is heard by the second. If either hears the row's words, the row passes. A take is never failed on one hearing alone.",
        "- A cue or a wordless sound has no words: its cut passes when no word of a row beside it is heard in it.",
        "- Written by `node pipeline/sound/hear.mjs --cuts`.",
        "",
        `Counts: ${rows.length} cut files heard; ${passed.length} pass (${passed.filter((r) => r.by === "the second hearing").length} of them by the second hearing only); ${faults.length} a fault by both hearings; ${remakes.length} a line voiced alone that both hear with the same other word; ${listen.length} not failed and named to listen to first.`,
        "",
        ...section("A fault by both hearings", faults),
        ...section("A line voiced alone, both hearings hear the same other word: its one remake (kit/11-TALK.md, section 7)", remakes),
        ...section("Not failed, to listen to first, with what was heard", listen),
        ...section("Passed, and named at the tail of those to listen to first (Decision B39)", tail),
        ...section("Passed", passed),
      ].join("\n"),
    );
    console.log(`${rows.length} cut files on the record; this run: ${cuts.length} heard, ${again.length} heard twice. Faults: ${faults.map((r) => r.id).join(", ") || "none"}. A line's remake: ${remakes.map((r) => r.id).join(", ") || "none"}. To listen to first: ${listen.map((r) => r.id).join(", ") || "none"}.`);
    process.exit(faults.length ? 3 : 0);
  }
  console.error("Needs --cuts [--piece <key>], --scene <take stem> or --languages.");
  process.exit(1);
}
