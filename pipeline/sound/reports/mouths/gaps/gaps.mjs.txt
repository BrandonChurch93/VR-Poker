#!/usr/bin/env node
// The reading of the lead's ruling B1375 (1) and (2), Dec 6, 2026, 1:24 AM MT. Text only: no credit, no shipped
// file changed. Run in a tree that holds the list of sounds, the mouth files and the cut files:
//   cd /tmp/look/heads && node /tmp/look/mouth/gaps.mjs --out /tmp/look/mouth/gaps [--ref <git ref>]
// With --ref the list, the script and the mouth files are read from that commit (`git show`), the sound from the
// cut files of the tree (the caller says whether they are the same files).
//
// (1) The rows whose first word starts more than 0.5 s after the file's first sound, and the rows whose sound runs
//     more than 0.5 s past the last word's end. For each: its number, the man, the two gaps, what the script says
//     stands there, what moves the mouth during the stretch, and the largest opening of the jaw that the row's
//     mouth file holds inside the stretch.
// (2) The count of rows in which the file sounds for more than 0.5 s while the mouth is shut and still.
//
// What is MEASURED and how:
// - "the file sounds": slices of 0.01 s within 40 dB of the file's own peak (pipeline/sound/lib/retime.mjs,
//   soundOfSamples, the same measure the timing check uses). It is a measure of level: it does not know a voice
//   from a breath or a noise.
// - the mouth file: public/faces/<row>.json, curves at 60 a second, a byte b stands for b / 255 (FORMAT.md, 3).
// - "shut": jawOpen is not more than SHUT over its value on frame 0 (the file's rest pose).
// - "still": no mouth shape (jaw*, mouth*, viseme_*, tongueOut, cheekPuff) moves more than 1/255 from the frame
//   before.
// - a frame at time f / hz "sounds" when that time lies inside a sounding run.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const args = process.argv.slice(2);
const flag = (name) => (args.indexOf(`--${name}`) >= 0 ? args[args.indexOf(`--${name}`) + 1] : null);
const ref = flag("ref");
const outDir = flag("out") ?? "/tmp/look/mouth/gaps";
const { soundOfFile } = await import(path.join(root, "pipeline/sound/timing.mjs"));
const { wordlessKind } = await import(path.join(root, "pipeline/faces/lib/perform.mjs"));

// src/faces/laugh-sound.ts, isWordlessLaughHeard, copied here to read it without the game (STATED by that file).
const LAUGH_WORDS = new Set(["laugh", "laughs", "laughing", "laughter", "chuckle", "chuckles", "chuckling", "giggle", "giggles", "giggling", "snicker", "snickers", "snickering", "cackle", "cackles", "cackling", "teehee"]);
const LAUGH_RE = /^(?:ha|hah|heh|hehe|hee|ho|hoh)$|^(?:a|ah|b|ba|bw|bwa|mw|mwa)?(?:h[aeo]+h?){2,}$|^(?:a|ba|bwa|mwa)(?:ha)+h?$/i;
const AH_RE = /^a+h+$/i;
const liveLaugh = (heard) => { const t = String(heard ?? "").toLowerCase().replace(/[^a-z\s]/g, " ").trim().split(/\s+/).filter(Boolean); if (!t.length) return false; return t.some((x) => LAUGH_WORDS.has(x)) || t.every((x) => LAUGH_RE.test(x)) || (t.length >= 2 && t.every((x) => AH_RE.test(x) || LAUGH_RE.test(x))); };
const read = (p) => (ref ? execFileSync("git", ["show", `${ref}:${p}`], { maxBuffer: 1 << 28 }).toString() : fs.readFileSync(path.join(root, p), "utf8"));
const has = (p) => { try { read(p); return true; } catch { return false; } };
const manifest = JSON.parse(read("public/audio/manifest.json"));
const lines = new Map(JSON.parse(read("script/lines.json")).map((l) => [l.id, l]));
const wordless = JSON.parse(read("pipeline/faces/wordless.json"));

const GAP = 0.5;
const SHUTS = [0, 5, 13]; // bytes over the rest value: 0, 0.02 and 0.05 of the jaw's whole way
const r3 = (x) => Math.round(x * 1000) / 1000;
const isMouth = (name) => /^(jaw|mouth|viseme_)/.test(name) || name === "tongueOut" || name === "cheekPuff";
const bytesOf = (v, frames) => (typeof v === "number" ? new Uint8Array(frames).fill(v) : new Uint8Array(Buffer.from(v, "base64")));

const rows = [];
for (const [id, item] of Object.entries(manifest.items)) {
  if (!item.pieces?.some((p) => p.file === `voice/${id}`)) continue;
  if (!has(`public/faces/${id}.json`)) continue;
  const wav = path.join(root, "audio/voice/cuts", `${id}.wav`);
  if (!fs.existsSync(wav)) { rows.push({ id, noCut: true }); continue; }
  const face = JSON.parse(read(`public/faces/${id}.json`));
  const sound = soundOfFile(wav);
  const hz = face.hz, frames = face.frames;
  const jaw = bytesOf(face.curves.jawOpen ?? 0, frames);
  const mouth = Object.entries(face.curves).filter(([name]) => isMouth(name)).map(([, v]) => bytesOf(v, frames));
  const sounds = new Uint8Array(frames);
  for (const [a, b] of sound.runs) for (let f = Math.max(0, Math.ceil(a * hz - 1e-9)); f < frames && f / hz < b - 1e-9; f++) sounds[f] = 1;
  const still = new Uint8Array(frames);
  for (let f = 0; f < frames; f++) still[f] = f === 0 || mouth.every((c) => Math.abs(c[f] - c[f - 1]) <= 1) ? 1 : 0;
  const rest = jaw[0];
  /** Over frames a..b: the longest run and the sum of frames that sound with the mouth shut (by `shut` bytes) and still, in seconds. */
  const shutStill = (a, b, shut) => {
    let longest = 0, cur = 0, sum = 0, at = null, curAt = 0;
    for (let f = a; f <= b; f++) {
      if (sounds[f] && still[f] && jaw[f] <= rest + shut) { if (!cur) curAt = f; cur++; sum++; if (cur > longest) { longest = cur; at = curAt; } } else cur = 0;
    }
    return { longest: r3(longest / hz), from: at === null ? null : r3(at / hz), sum: r3(sum / hz) };
  };
  const whole = Object.fromEntries(SHUTS.map((s) => [s, shutStill(0, frames - 1, s)]));
  /** The same with no word on "still": the longest run and the sum of frames that sound with the jaw not over rest + shut. */
  const shutOnly = (shut) => { let longest = 0, cur = 0, sum = 0; for (let f = 0; f < frames; f++) { if (sounds[f] && jaw[f] <= rest + shut) { cur++; sum++; longest = Math.max(longest, cur); } else cur = 0; } return { longest: r3(longest / hz), sum: r3(sum / hz) }; };
  const wholeShut = Object.fromEntries(SHUTS.map((s) => [s, shutOnly(s)]));
  // What the game lays over the mouth file (STATED by src/faces/live.ts and src/faces/laugh-sound.ts, not run here):
  // inside a burst of the row's sound record (public/audio/opus/voice/<id>.json, where it holds `bursts` and `level30`),
  // and inside timing.wordlessStart where its `heard` is on the game's list. Frames inside those spans are left out here.
  let record = null; try { record = JSON.parse(read(`public/audio/opus/voice/${id}.json`)); } catch { record = null; }
  const bursts = record && Array.isArray(record.bursts) && Array.isArray(record.level30) ? record.bursts : [];
  const ws0 = item.timing?.wordlessStart;
  const spans = [...bursts, ...(ws0 && liveLaugh(ws0.heard) ? [[ws0.start, ws0.end]] : [])];
  const inGame = new Uint8Array(frames);
  for (const [a, b] of spans) for (let f = Math.max(0, Math.ceil(a * hz - 1e-9)); f < frames && f / hz < b - 1e-9; f++) inGame[f] = 1;
  const gameOf = (shut) => { let longest = 0, cur = 0, sum = 0; for (let f = 0; f < frames; f++) { if (sounds[f] && still[f] && jaw[f] <= rest + shut && !inGame[f]) { cur++; sum++; longest = Math.max(longest, cur); } else cur = 0; } return { longest: r3(longest / hz), sum: r3(sum / hz) }; };
  const wholeGame = Object.fromEntries(SHUTS.map((s) => [s, gameOf(s)]));
  const t = item.timing ?? {};
  const words = t.words ?? [];
  const line = lines.get(id) ?? {};
  const row = { id, man: line.speaker ?? face.man, kind: item.kind, passed: t.passed === true, state: t.state ?? null, seconds: face.seconds, mouthFrom: face.timing?.from ?? null, route: face.made?.route ?? null, sound: { from: sound.from, to: sound.to }, restJaw: r3(rest / 255), whole, wholeShut, wholeGame, gameSpans: spans.length, bursts: bursts.length, words: words.length };
  /** What the mouth file holds in a stretch of seconds a to b. */
  const inside = (a, b) => {
    const fa = Math.max(0, Math.ceil(a * hz - 1e-9)), fb = Math.min(frames - 1, Math.floor(b * hz + 1e-9));
    let top = 0, topAt = fa, soundFrames = 0;
    for (let f = fa; f <= fb; f++) { if (jaw[f] > top) { top = jaw[f]; topAt = f; } soundFrames += sounds[f]; }
    const beats = (face.accents ?? []).filter((x) => x[0] === "beat" && x[1] >= fa && x[1] <= fb).length;
    const marks = (face.marks ?? []).filter((m) => m[3] >= fa && m[3] <= fb).map((m) => m[0]);
    return { from: r3(a), to: r3(b), jawMax: r3(top / 255), jawMaxAt: r3(topAt / hz), sounds: r3(soundFrames / hz), beats, marks: marks.length, shutStill: Object.fromEntries(SHUTS.map((s) => [s, shutStill(fa, fb, s)])) };
  };
  if (words.length && sound.to > sound.from) {
    row.startGap = r3(words[0].start - sound.from);
    row.endGap = r3(sound.to - words[words.length - 1].end);
    row.firstWord = words[0].w;
    row.lastWord = words[words.length - 1].w;
    if (row.startGap > GAP) {
      const lead = line.sound_lead || "";
      row.start = { ...inside(sound.from, words[0].start), script: lead || null, kind: lead ? wordlessKind(wordless, lead).kind.kind : null, wordlessStart: t.wordlessStart?.heard ?? null };
    }
    if (row.endGap > GAP) row.end = { ...inside(words[words.length - 1].end, sound.to), script: null };
  }
  row.tag = line.tag ?? null;
  row.soundMid = (line.sound_mid ?? []).map((m) => `${m.tag} after word ${m.after_words}`);
  rows.push(row);
}

fs.mkdirSync(outDir, { recursive: true });
const name = ref ? ref.replace(/[^\w.-]/g, "_") : "tree";
fs.writeFileSync(path.join(outDir, `gaps.${name}.json`), JSON.stringify({ ref: ref ?? "the working tree", gapSeconds: GAP, shutBytes: SHUTS, rows }, null, 1) + "\n");

const read1 = rows.filter((r) => !r.noCut);
const withWords = read1.filter((r) => r.words > 0);
const listed = withWords.filter((r) => r.start || r.end);
const mover = (s, which) => [s.beats ? `the mouth file's pulses of the file's own loudness, ${s.beats}${s.kind ? `, in the shape of a ${s.kind}` : ""}` : which === "start" && s.script ? "no pulse (the script names a sound; the maker found none)" : "no pulse", "the mouth file's jaw following the file's loudness", ...(which === "start" && s.wordlessStart && liveLaugh(s.wordlessStart) ? ["the game's laughing face over the span (src/faces/laugh-sound.ts)"] : [])].join("; ");
const out = [];
out.push(`Read ${ref ?? "the working tree"}: ${rows.length} rows with a voice file and a mouth file (${rows.filter((r) => r.noCut).length} with no cut file), ${withWords.length} with words.`);
out.push(`Rows with the first word more than ${GAP} s after the file's first sound: ${withWords.filter((r) => r.start).length}. Rows whose sound runs more than ${GAP} s past the last word's end: ${withWords.filter((r) => r.end).length}. Both: ${withWords.filter((r) => r.start && r.end).length}. Rows listed: ${listed.length}.`);
out.push("");
out.push(["row", "man", "passed", "start gap", "end gap", "stretch", "script says", "moves the mouth", "jaw max (of 1)", "at s", "sounds s", "shut and still while it sounds, longest s (jaw at rest / +0.02 / +0.05)"].join("\t"));
for (const r of listed.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }))) {
  for (const which of ["start", "end"]) {
    const s = r[which];
    if (!s) continue;
    const says = which === "start" ? (s.script ? `sound_lead "${s.script}"${s.wordlessStart ? `; the hearing wrote "${s.wordlessStart}"` : ""}` : "nothing") + (r.soundMid.length ? `; sound_mid: ${r.soundMid.join(", ")}` : "") : "nothing (the script has no field for a sound after the last word)" + (r.soundMid.length ? `; sound_mid: ${r.soundMid.join(", ")}` : "");
    out.push([r.id, r.man, r.passed ? "yes" : "NO", r.startGap, r.endGap, `${which} ${s.from} to ${s.to}`, says, mover(s, which), s.jawMax, s.jawMaxAt, s.sounds, SHUTS.map((k) => s.shutStill[k].longest).join(" / ")].join("\t"));
  }
}
out.push("");
for (const k of SHUTS) {
  const over = read1.filter((r) => r.whole[k].longest > GAP);
  const sum = read1.filter((r) => r.whole[k].sum > GAP);
  const inStretch = listed.filter((r) => [r.start, r.end].some((s) => s && s.shutStill[k].longest > GAP));
  out.push(`(2) jaw not more than ${r3(k / 255)} over its rest, mouth still: ${over.length} rows hold one unbroken stretch over ${GAP} s in which the file sounds (${over.filter((r) => r.words > 0).length} with words, ${over.filter((r) => r.words === 0).length} with none); ${sum.length} rows hold more than ${GAP} s of it in all, broken or not; ${inStretch.length} of the listed rows hold such an unbroken stretch inside a listed stretch.`);
  out.push(`    rows (unbroken): ${over.map((r) => `${r.id} ${r.whole[k].longest}`).join(", ") || "none"}`);
  out.push(`    rows (in all): ${sum.map((r) => `${r.id} ${r.whole[k].sum}`).join(", ") || "none"}`);
  const g1 = read1.filter((r) => r.wholeGame[k].longest > GAP), g2 = read1.filter((r) => r.wholeGame[k].sum > GAP);
  out.push(`    with the game's spans left out (bursts of the sound record, ${read1.filter((r) => r.bursts).length} rows; a wordless start on the game's list, ${read1.filter((r) => r.gameSpans > r.bursts).length} rows): ${g1.length} rows unbroken (${g1.map((r) => `${r.id} ${r.wholeGame[k].longest}`).join(", ") || "none"}); ${g2.length} rows in all (${g2.map((r) => `${r.id} ${r.wholeGame[k].sum}`).join(", ") || "none"}).`);
  const so = read1.filter((r) => r.wholeShut[k].longest > GAP);
  out.push(`    with no word on "still" (the jaw alone not over ${r3(k / 255)} above rest while the file sounds): ${so.length} rows unbroken over ${GAP} s (${so.map((r) => `${r.id} ${r.wholeShut[k].longest}`).join(", ") || "none"}); ${read1.filter((r) => r.wholeShut[k].sum > GAP).length} rows in all.`);
}
fs.writeFileSync(path.join(outDir, `gaps.${name}.txt`), out.join("\n") + "\n");
console.log(out.join("\n"));
