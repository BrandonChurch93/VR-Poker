#!/usr/bin/env node
// kit/addenda/009, section 4 (M23): the timing data that ships beside a voice file is checked against that
// file's own sound. Every word starts and ends inside the file's sounding stretch, and its start lies within
// a tolerance (0.1 s to start) of where a free tool finds that word in the file. The tool is the pinned
// speech-to-text of section 5 (its word times, kept in audio/records/words-heard.json by sha256 and model).
//
//   node pipeline/sound/timing.mjs            checks every cut under audio/voice/cuts/, writes audio/records/TIMING.md and timing.json
//
// THIS COMMAND ONLY MEASURES AND NAMES. It times no row again: that step of section 4 is not built yet
// (see the record's last section). No call is made; nothing here says how a voice sounds.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readData, sameWords, MODELS, TOOL } from "./hear.mjs";
import { wordsOf } from "./lib/words.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
/** kit/addenda/009, section 4: "The tolerance starts at 0.1 s". Sound: 40 dB under the file's own peak, 10 ms slices. */
export const TIMING = { toleranceSeconds: 0.1, sliceSeconds: 0.01, silenceDbUnderPeak: 40, edgeSlackSeconds: 0.02 };
const isLetter = (c) => /[\p{L}\p{N}]/u.test(c);

/** The words of a file's timing data: each run of characters between spaces that holds a letter, from its first letter to its last. Pure. */
export const wordsOfTiming = (characters) => {
  const out = [];
  let cur = null;
  for (const ch of characters) {
    if (/\s/.test(ch.c)) {
      if (cur) out.push(cur);
      cur = null;
      continue;
    }
    if (!cur) cur = { w: "", start: null, end: null };
    cur.w += ch.c;
    if (isLetter(ch.c)) {
      if (cur.start === null) cur.start = ch.start;
      cur.end = ch.end;
    }
  }
  if (cur) out.push(cur);
  return out.filter((w) => w.start !== null);
};

/** Each word as its compared tokens (a number as its words), every token carrying its word's times. Pure. */
const tokens = (words, same) => words.flatMap((w) => wordsOf(w.w, same).map((t) => ({ t, start: w.start, end: w.end })));

/** The pairs of the longest common run of tokens, in order. Pure. */
export const pairUp = (a, b) => {
  const n = a.length;
  const m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i].t === b[j].t ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = [];
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (a[i].t === b[j].t) out.push([a[i++], b[j++]]);
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  return out;
};

/** One row's verdict from its timing words, the tool's words and the file's sounding stretch. Pure. */
export const checkTiming = (timingWords, toolWords, sound, same = [], n = TIMING) => {
  const a = tokens(timingWords, same);
  const b = tokens(toolWords, same);
  const pairs = pairUp(a, b);
  const diffs = pairs.map(([x, y]) => Math.abs(x.start - y.start));
  const worst = diffs.length ? Math.max(...diffs) : null;
  const outside = timingWords.filter((w) => w.start < sound.from - n.edgeSlackSeconds || w.end > sound.to + n.edgeSlackSeconds);
  const allFound = pairs.length === a.length;
  const within = worst !== null && worst <= n.toleranceSeconds;
  const state = !a.length ? "no words" : outside.length ? "outside the sound" : !pairs.length ? "not found by the tool" : !within ? "outside the tolerance" : allFound ? "within" : "within, not every word found by the tool";
  return { words: a.length, found: pairs.length, worst, outside: outside.map((w) => w.w), state, worstPair: diffs.length ? pairs[diffs.indexOf(worst)].map((x) => ({ t: x.t, start: x.start })) : null };
};

const isMain = process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname;
if (isMain) {
  const cutsDir = path.join(root, "audio/voice/cuts");
  const data = readData();
  const { same } = sameWords();
  const f3 = (x) => (x === null ? "n/a" : x.toFixed(3));
  const mtNow = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date()) + " MT";
  const rows = [];
  for (const name of fs.readdirSync(cutsDir).filter((x) => x.endsWith(".json")).sort((x, y) => x.localeCompare(y, "en", { numeric: true }))) {
    const cut = JSON.parse(fs.readFileSync(path.join(cutsDir, name), "utf8"));
    const wav = path.join(cutsDir, `${cut.id}.wav`);
    if (!cut.id || !fs.existsSync(wav)) continue;
    const sha = createHash("sha256").update(fs.readFileSync(wav)).digest("hex");
    const verdict = data.rows[cut.id];
    // The hearing that passed, else the first.
    const model = verdict && !verdict.first.pass && verdict.second?.pass ? MODELS[1] : MODELS[0];
    const heard = data.heard[`${sha}:${model}`];
    const raw = spawnSync("ffmpeg", ["-v", "error", "-i", wav, "-f", "s16le", "-ac", "1", "-ar", "48000", "-"], { maxBuffer: 1 << 28 }).stdout;
    const s = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
    const step = Math.round(48000 * TIMING.sliceSeconds);
    let top = 0;
    for (let i = 0; i < s.length; i++) top = Math.max(top, Math.abs(s[i]));
    const line = top * 10 ** (-TIMING.silenceDbUnderPeak / 20);
    let from = null;
    let to = 0;
    for (let i = 0; i < s.length; i += step) {
      let m = 0;
      for (let j = i; j < Math.min(s.length, i + step); j++) m = Math.max(m, Math.abs(s[j]));
      if (m >= line && top > 0) {
        if (from === null) from = i / 48000;
        to = i / 48000 + TIMING.sliceSeconds;
      }
    }
    const sound = { from: from ?? 0, to };
    const tw = cut.kind === "line" ? wordsOfTiming(cut.characters ?? []) : [];
    const r = heard ? checkTiming(tw, heard.words ?? [], sound, same) : { words: tw.length, found: 0, worst: null, outside: [], state: "not heard yet: run node pipeline/sound/hear.mjs --cuts", worstPair: null };
    rows.push({ id: cut.id, piece: cut.of ?? cut.piece, model, sound, ...r });
  }
  const count = (st) => rows.filter((r) => r.state === st).length;
  const states = [...new Set(rows.map((r) => r.state))];
  const off = rows.filter((r) => !r.state.startsWith("within") && r.state !== "no words");
  fs.writeFileSync(path.join(root, "audio/records/timing.json"), JSON.stringify({ note: "kit/addenda/009, section 4 (M23). Written by node pipeline/sound/timing.mjs. Measures only; no row was timed again.", when: mtNow(), tool: TOOL, numbers: TIMING, rows }, null, 1) + "\n");
  const md = [
    "# The timing data that ships, checked against each file's own sound (M23)",
    "",
    `Written ${mtNow()} by \`node pipeline/sound/timing.mjs\`. Rule: \`kit/addenda/009\`, section 4. No call was made. Nobody in the build can hear; the word times are those of a tool (${TOOL}), STATED, not a hearing.`,
    "",
    `- How: each cut file's timing data (\`audio/voice/cuts/<row>.json\`) is read as words, from a word's first letter to its last. The file's sounding stretch is MEASURED (${TIMING.silenceDbUnderPeak} dB under the file's own peak, slices of ${TIMING.sliceSeconds} s). The tool's word times are those of the hearing that passed (else the first hearing). Words are paired in order; a word's start may differ by ${TIMING.toleranceSeconds} s at most, and every word must lie inside the sounding stretch (${TIMING.edgeSlackSeconds} s of slack at each end).`,
    `- ${rows.length} cut files: ${states.map((st) => `${count(st)} ${st}`).join("; ")}.`,
    "- THIS RECORD ONLY MEASURES. No row was timed again and no shipped timing was changed: the second half of section 4 (a row outside the tolerance is timed again with the tool at no cost) is not built. The tool's word times are coarse (a speech-to-text model, not a forced aligner): a row named here is a row to time again or to look at, not a proven fault.",
    "",
    "## Rows not within the tolerance",
    "",
    off.length ? "| Row | Piece | State | Words | Found by the tool | Worst start difference (s) | The worst pair (word: timing data, tool) | Words outside the sound |" : "None.",
    ...(off.length ? ["|---|---|---|---|---|---|---|---|"] : []),
    ...off.map((r) => `| \`${r.id}\` | ${r.piece} | ${r.state} | ${r.words} | ${r.found} | ${f3(r.worst)} | ${r.worstPair ? `${r.worstPair[0].t}: ${f3(r.worstPair[0].start)}, ${f3(r.worstPair[1].start)}` : "n/a"} | ${r.outside.join(" ") || "none"} |`),
    "",
    "## Every row",
    "",
    "| Row | Piece | State | Words | Found | Worst start difference (s) | Sound (s) |",
    "|---|---|---|---|---|---|---|",
    ...rows.map((r) => `| \`${r.id}\` | ${r.piece} | ${r.state} | ${r.words} | ${r.found} | ${f3(r.worst)} | ${f3(r.sound.from)} to ${f3(r.sound.to)} |`),
    "",
  ].join("\n");
  fs.writeFileSync(path.join(root, "audio/records/TIMING.md"), md);
  console.log(`${rows.length} cut files: ${states.map((st) => `${count(st)} ${st}`).join("; ")}.`);
  for (const r of off) console.log(`  ${r.id} (${r.piece}): ${r.state}; worst ${f3(r.worst)} s${r.worstPair ? ` (${r.worstPair[0].t}: ${f3(r.worstPair[0].start)} in the timing data, ${f3(r.worstPair[1].start)} by the tool)` : ""}${r.outside.length ? `; outside the sound: ${r.outside.join(" ")}` : ""}`);
}
