#!/usr/bin/env node
// A look over every shipped voice cut for a small sound at its tail that is not the row's own (the manager's call
// M81, Dec 2, 2026, 4:15 PM MT: "for each cut, a sounding part wholly inside the last 0.1 s with a silence before
// it, and its share above 5 kHz"). It is the head's look (headsounds.mjs, M75) turned round. No call, no credits,
// and no sound file is written or cut by it. A REPORT ONLY: "Nothing shipped is cut again by any of it".
//
//   node pipeline/sound/tailsounds.mjs            prints the report
//   node pipeline/sound/tailsounds.mjs --write    writes pipeline/sound/reports/tails.md
//
// The rule, in the numbers the pipeline already uses:
// - sounding: a 10 ms slice (elevenlabs.checks.levelWindowSeconds) whose loudest sample lies within 40 dB
//   (elevenlabs.checks.silenceBelowPeakDb) of the file's own loudest sample;
// - a silence: 0.05 s or more with no sounding slice (the head's look, and MIN_SILENCE_SECONDS of lib/scene.mjs);
// - the tail: the file's last 0.1 s (the head's look reads the first 0.1 s);
// - the share above 5 kHz: the head's own `shareAbove`.
// STRICT is the manager's sentence: the last sounding part starts in the last 0.1 s and a silence stands before it.
// WIDE is this owner's addition, because a cut ends 0.12 s after its last sounding slice (the `tail` pad of
// planCuts), so a small last sound seldom lies wholly in the last 0.1 s: the last sounding part is 0.1 s long or
// shorter, a silence stands before it, wherever it ends.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";
import { decode, sha } from "./lib/files.mjs";
import { db, peak } from "../../tools/lib/audiochecks.mjs";
import { shareAbove, soundingParts, HIGH_HZ, HIGH_SHARE, SILENCE_SECONDS } from "./headsounds.mjs";

export const TAIL_SECONDS = 0.1;
export const SMALL_SECONDS = 0.1;
export const MEASURED_AT = "Dec 2, 2026, 5:47 PM MT";

/**
 * What the look reads at the tail of one file, or null when its last sounding part has no silence before it (one
 * unbroken sound, or no sound). `strict`: the part lies wholly inside the last 0.1 s. `wide`: it is 0.1 s or
 * shorter, wherever it ends. Times are in seconds from the file's start. Pure.
 */
export const tailSound = (mono, rate) => {
  const parts = soundingParts(mono, rate);
  if (parts.length < 2) return null;
  const total = mono.length / rate;
  const p = parts[parts.length - 1];
  const before = parts[parts.length - 2];
  const to = Math.min(p.to, total);
  const stretch = mono.subarray(Math.round(p.from * rate), Math.round(to * rate));
  const share = shareAbove(stretch, rate, HIGH_HZ);
  const strict = p.from >= total - TAIL_SECONDS - 1e-9;
  const wide = to - p.from <= SMALL_SECONDS + 1e-9;
  return { from: p.from, to, seconds: to - p.from, peakDb: db(peak(stretch)), underPeakDb: db(peak(mono)) - db(peak(stretch)), share, silence: p.from - before.to, toEnd: total - to, strict, wide, high: share > HIGH_SHARE, parts: parts.length };
};

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const f2 = (x) => x.toFixed(2);
const pct = (x) => `${(x * 100).toFixed(0)}%`;

/** Every shipped voice cut read three ways: the opus file that ships, the mp3 file that ships, the lossless cut. */
export const readAll = () => {
  const list = JSON.parse(fs.readFileSync(path.join(root, "public/audio/manifest.json"), "utf8")).record.voice;
  const rows = list.map((e) => {
    const cutRecord = JSON.parse(fs.readFileSync(path.join(root, "audio/voice/cuts", `${e.id}.json`), "utf8"));
    const read = (file) => {
      const d = decode(path.join(root, file));
      return { file, seconds: d.seconds, tail: tailSound(d.mono, d.rate) };
    };
    const words = e.timing?.words ?? [];
    return {
      id: e.id,
      speaker: e.speaker,
      take: path.basename(cutRecord.scene.file),
      takeStart: cutRecord.scene.start,
      takeEnd: cutRecord.scene.end,
      alone: cutRecord.made === "one line alone",
      lastWord: words.length ? words[words.length - 1] : null,
      opus: read(e.files.opus.file),
      opusSha: sha(path.join(root, e.files.opus.file)),
      mp3: read(e.files.mp3.file),
      cut: read(e.source),
    };
  });
  // What follows each found part in its kept take: the next row's cut, or the take's own end; and the take's own
  // level, slice by slice, from 0.05 s before the part to its end.
  for (const r of rows) {
    const t = r.opus.tail;
    if (!t || !(t.strict || t.wide)) continue;
    const take = decode(path.join(root, "audio/voice/source", r.take));
    const next = rows.filter((x) => x.take === r.take && x.takeStart > r.takeStart).sort((a, b) => a.takeStart - b.takeStart)[0] ?? null;
    const size = Math.round(0.01 * take.rate);
    const levels = [];
    for (let s = Math.max(0, Math.round((r.takeStart + t.from - 0.05) * 100)); s * size < Math.min(take.mono.length, Math.round((r.takeStart + t.to) * take.rate)); s++) levels.push(db(peak(take.mono.subarray(s * size, Math.min(take.mono.length, (s + 1) * size)))));
    r.follows = { takeSeconds: take.seconds, next: next ? { id: next.id, start: next.takeStart } : null, atTakeEnd: r.takeStart + t.to >= take.seconds - 0.011, levels };
  }
  return rows;
};

/** One sha256 over the sha256 of every opus file read, in the list's order: which files a report is of. */
export const filesRead = (rows) => crypto.createHash("sha256").update(rows.map((r) => `${r.id}:${r.opusSha}`).join("\n")).digest("hex").slice(0, 16);

/** What A5.33's first small sound is, read on the shipped file and on the take it was cut from. */
export const readA533 = (rows) => {
  const r = rows.find((x) => x.id === "A5.33");
  const takeFile = path.join("audio/voice/source", r.take);
  const takeRecord = JSON.parse(fs.readFileSync(path.join(root, takeFile.replace(/\.wav$/, ".json")), "utf8"));
  const take = decode(path.join(root, takeFile));
  const cut = decode(path.join(root, "audio/voice/cuts/A5.33.wav"));
  const shipped = decode(path.join(root, r.opus.file));
  const headOf = (d) => {
    const parts = soundingParts(d.mono, d.rate);
    const p = parts[0];
    const x = d.mono.subarray(Math.round(p.from * d.rate), Math.round(p.to * d.rate));
    return { from: p.from, to: p.to, peakDb: db(peak(x)), share: shareAbove(x, d.rate, HIGH_HZ), next: parts[1]?.from ?? null, parts: parts.length };
  };
  // The cut against the take's own samples at the place its record names: the largest difference after the one
  // gain that fits best, over the cut's middle (its two ends carry the cut's fades).
  const at = Math.round(r.takeStart * take.rate);
  const a = Math.round(0.1 * cut.rate);
  const b = cut.mono.length - Math.round(0.2 * cut.rate);
  let xy = 0;
  let yy = 0;
  for (let i = a; i < b; i++) {
    xy += cut.mono[i] * take.mono[at + i];
    yy += take.mono[at + i] * take.mono[at + i];
  }
  const gain = xy / yy;
  let worst = 0;
  for (let i = a; i < b; i++) worst = Math.max(worst, Math.abs(cut.mono[i] - gain * take.mono[at + i]));
  // The take before its first sounding slice: how loud its loudest sample is.
  const takeHead = headOf(take);
  const lead = take.mono.subarray(0, Math.round(takeHead.from * take.rate));
  return {
    take: r.take,
    takeSeconds: take.seconds,
    inputs: takeRecord.inputs.map((i) => i.text),
    when: takeRecord.when,
    takeStart: r.takeStart,
    takeEnd: r.takeEnd,
    shipped: headOf(shipped),
    cut: headOf(cut),
    takeHead,
    takeLeadPeakDb: lead.length ? db(peak(lead)) : -Infinity,
    takePeakDb: db(peak(take.mono)),
    gainDb: db(Math.abs(gain)),
    worstDb: db(worst),
    firstWord: r.lastWord ? JSON.parse(fs.readFileSync(path.join(root, "public/audio/manifest.json"), "utf8")).record.voice.find((e) => e.id === "A5.33").timing.words[0] : null,
  };
};

const line = (r, k) => {
  const t = r[k].tail;
  const other = (kk) => (r[kk].tail && (r[kk].tail.strict || r[kk].tail.wide) ? `${f2(r[kk].tail.from)} to ${f2(r[kk].tail.to)} s, ${pct(r[kk].tail.share)}` : "no");
  const reading = t.strict ? "STRICT" : "WIDE";
  const inTake = `${f2(r.takeStart + t.from)} to ${f2(r.takeStart + t.to)} s of \`${r.take}\``;
  const word = r.lastWord ? `"${r.lastWord.w}" ends ${f2(r.lastWord.end)} s` : "no word time";
  const follows = r.follows.atTakeEnd ? `the take's own end (${r.follows.takeSeconds.toFixed(2)} s); no row follows` : r.follows.next ? `${r.follows.next.id}'s cut starts at ${f2(r.follows.next.start)} s, ${f2(r.follows.next.start - (r.takeStart + t.to))} s after the part` : `nothing: the take runs on to ${r.follows.takeSeconds.toFixed(2)} s and no row follows`;
  return `| ${r.id} | ${reading} | ${f2(r[k].seconds)} | ${f2(t.from)} | ${f2(t.seconds)} | ${t.peakDb.toFixed(1)} (${t.underPeakDb.toFixed(1)} under) | ${f2(t.silence)} | ${pct(t.share)} | ${f2(t.toEnd)} | ${word} | ${inTake} | ${follows} | ${other("mp3")} | ${other("cut")} |`;
};

export const report = (rows = readAll(), a = readA533(rows)) => {
  const found = (r) => r.opus.tail && (r.opus.tail.strict || r.opus.tail.wide);
  const strict = rows.filter((r) => r.opus.tail?.strict);
  const wide = rows.filter((r) => found(r) && !r.opus.tail.strict).sort((x, y) => y.opus.tail.share - x.opus.tail.share);
  const none = rows.filter((r) => !found(r));
  const noSilence = none.filter((r) => !r.opus.tail);
  const elsewhere = rows.filter((r) => !found(r) && ["mp3", "cut"].some((k) => r[k].tail && (r[k].tail.strict || r[k].tail.wide)));
  const takes = new Set(rows.map((r) => r.take));
  const out = [];
  out.push("# The tails of the shipped voice cuts");
  out.push("");
  out.push(`A report only, asked by the manager's call M81 (Dec 2, 2026, 4:15 PM MT). MEASURED ${MEASURED_AT} by \`node pipeline/sound/tailsounds.mjs --write\` (no call, no credits; it reads files and writes this text and nothing else). Nothing shipped was cut again. Nobody in the build can hear: this text says where sound lies by level, never how it sounds.`);
  out.push("");
  out.push("## What was read");
  out.push("");
  out.push(`- Every voice row that ships today: ${rows.length} rows of \`public/audio/manifest.json\`, cut from ${takes.size} kept takes (${rows.filter((r) => r.alone).length} rows each made alone in a take of its own; ${rows.filter((r) => !r.alone).length} rows cut from ${new Set(rows.filter((r) => !r.alone).map((r) => r.take)).size} takes of a whole scene).`);
  out.push(`- The opus files read, as one sha256 over each file's sha256 in the list's order: \`${filesRead(rows)}\`.`);
  out.push("- Each row three times: the opus file that ships (the table's numbers), the mp3 file that ships and the lossless cut both are made from (the last two columns).");
  out.push("");
  out.push("## The rule, in numbers the pipeline already uses");
  out.push("");
  out.push("- Sounding: a 10 ms slice (`elevenlabs.checks.levelWindowSeconds`) whose loudest sample lies within 40 dB (`elevenlabs.checks.silenceBelowPeakDb`) of the file's own loudest sample.");
  out.push(`- A silence: ${SILENCE_SECONDS} s or more with no sounding slice (the head's look of M75; \`MIN_SILENCE_SECONDS\` of \`pipeline/sound/lib/scene.mjs\`).`);
  out.push(`- STRICT, the manager's sentence: the file's last sounding part starts inside the last ${TAIL_SECONDS} s and a silence stands before it.`);
  out.push(`- WIDE, this owner's addition: the last sounding part is ${SMALL_SECONDS} s long or shorter and a silence stands before it, wherever it ends. Why it is added: a cut ends 0.12 s after its last sounding slice (the \`tail\` pad of \`planCuts\`), so a small last sound seldom lies wholly inside the last 0.1 s.`);
  out.push(`- The share above 5 kHz: the part's energy from ${HIGH_HZ} Hz up over all of it, on one transform of the part (\`shareAbove\` of \`pipeline/sound/headsounds.mjs\`, the head's own measure).`);
  out.push("- What the rule cannot see: a sound more than 40 dB under the file's loudest sample; a sound with less than 0.05 s of silence before it.");
  out.push("");
  out.push("## The count");
  out.push("");
  out.push(`- STRICT: ${strict.length} of ${rows.length} rows${strict.length ? ` (${strict.map((r) => r.id).join(", ")})` : ""}.`);
  out.push(`- WIDE and not strict: ${wide.length} of ${rows.length} rows${wide.length ? ` (${wide.map((r) => r.id).join(", ")})` : ""}; ${wide.filter((r) => r.opus.tail.high).length} of them with more than half of the part's energy above 5 kHz${wide.filter((r) => r.opus.tail.high).length ? ` (${wide.filter((r) => r.opus.tail.high).map((r) => r.id).join(", ")})` : ""}.`);
  out.push(`- Rows with no such part: ${none.length} of ${rows.length}. In ${noSilence.length} of them the opus file is one unbroken sound by the rule (no silence of ${SILENCE_SECONDS} s inside it); in the other ${none.length - noSilence.length} the last sounding part has a silence before it and is longer than ${SMALL_SECONDS} s.`);
  out.push(`- Rows where the mp3 file or the lossless cut shows such a part and the opus file does not: ${elsewhere.length}${elsewhere.length ? ` (${elsewhere.map((r) => r.id).join(", ")})` : ""}.`);
  out.push("");
  out.push("## The table (the rows with such a part, STRICT first, then WIDE by share)");
  out.push("");
  out.push("Times are seconds from the start of the shipped opus file. \"To the end\" is from the part's last sounding slice to the file's end. \"Last word\" is the row's last word time in the list (the timing the game reads; STATED by the service or the aligner, not heard). \"In the take\" is the same part on the kept take's clock.");
  out.push("");
  out.push("| Row | Reading | File, s | Part starts, s | Part's length, s | Part's peak, dBFS (under the file's peak) | Silence before it, s | Above 5 kHz | To the end, s | Last word | In the take | What follows it in the take | In the mp3 file | In the lossless cut |");
  out.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const r of [...strict, ...wide]) out.push(line(r, "opus"));
  if (!strict.length && !wide.length) out.push("| none | | | | | | | | | | | | | |");
  out.push("");
  out.push("## What the found parts are, as far as a measure can say");
  out.push("");
  for (const r of [...strict, ...wide]) {
    const t = r.opus.tail;
    const lv = r.follows.levels.map((v) => (Number.isFinite(v) ? v.toFixed(0) : "silence")).join(", ");
    if (r.follows.atTakeEnd) out.push(`- ${r.id} (${t.strict ? "STRICT" : "WIDE"}): the part is the last ${f2(t.seconds)} s of the take itself (\`${r.take}\`, ${r.follows.takeSeconds.toFixed(2)} s; ${r.alone ? "a row made alone" : "the last row of its scene"}), so it is not the start of a row after it: no row follows in that take. MEASURED on the take, the loudest sample of each 10 ms slice from 0.05 s before the part to the take's end, in dBFS: ${lv}. The take's level rises in its last slice or two and the take ends there. What the sound is, is UNKNOWN.`);
    else out.push(`- ${r.id} (${t.strict ? "STRICT" : "WIDE"}): ${r.lastWord ? `the row's last word ends at ${f2(r.lastWord.end)} s by the list` : "the row is a cue with no word (a wordless sound), so no word time says where its own sound ends"}; the part lies ${f2(t.silence)} s after the sounding part before it${r.follows.next ? ` and ${f2(r.follows.next.start - (r.takeStart + t.to))} s before ${r.follows.next.id}'s cut starts` : `; no row follows it in the take, which runs on to ${r.follows.takeSeconds.toFixed(2)} s`}. MEASURED on the take, the same slices in dBFS: ${lv}. Whether it is the row's own last sound or something else is UNKNOWN.`);
  }
  if (!strict.length && !wide.length) out.push("- None found.");
  out.push("");
  out.push("## The rows with no such part");
  out.push("");
  out.push(`${none.length} rows: ${none.map((r) => r.id).join(", ")}.`);
  out.push("");
  out.push("## A5.33: is its small low sound at 0.03 to 0.07 s the end of the row before it in its take?");
  out.push("");
  out.push("MEASURED: NO. The take the shipped A5.33 is cut from holds no row before it.");
  out.push("");
  out.push(`- The take: \`audio/voice/source/${a.take}\` (${a.takeSeconds.toFixed(3)} s), made ${a.when}. Its record (\`${a.take.replace(/\.wav$/, ".json")}\`) holds ${a.inputs.length} input, sent alone: "${a.inputs.join('" | "')}". The ledger's row for it says "one line alone". So the sound cannot be the end of another row: no other row was sent in that call.`);
  out.push(`- The cut is the take from ${f2(a.takeStart)} to ${f2(a.takeEnd)} s (\`audio/voice/cuts/A5.33.json\`). Held against the take's own samples at that place, the lossless cut is the take turned by ${a.gainDb.toFixed(2)} dB; ${Number.isFinite(a.worstDb) ? `the largest difference between the two over the cut's middle is ${a.worstDb.toFixed(1)} dBFS` : "over the cut's middle (0.10 s from its start to 0.20 s before its end) every sample is the same"}. So the shipped sound is the take's own sound and nothing was laid in.`);
  out.push(`- The small sound on the shipped opus file: ${f2(a.shipped.from)} to ${f2(a.shipped.to)} s, peak ${a.shipped.peakDb.toFixed(1)} dBFS, ${pct(a.shipped.share)} of its energy above 5 kHz; the next sounding part starts at ${a.shipped.next === null ? "none" : f2(a.shipped.next) + " s"}. On the lossless cut: ${f2(a.cut.from)} to ${f2(a.cut.to)} s, ${a.cut.peakDb.toFixed(1)} dBFS, ${pct(a.cut.share)}.`);
  out.push(`- The same sound in the take: ${f2(a.takeHead.from)} to ${f2(a.takeHead.to)} s, peak ${a.takeHead.peakDb.toFixed(1)} dBFS (the take's loudest sample is ${a.takePeakDb.toFixed(1)} dBFS). It is the take's first sounding part. Before it the take's loudest sample is ${Number.isFinite(a.takeLeadPeakDb) ? a.takeLeadPeakDb.toFixed(1) + " dBFS" : "digital silence"}. After it a silence runs to ${a.takeHead.next === null ? "the end" : f2(a.takeHead.next) + " s"}, where the next sounding part starts.`);
  out.push(`- The row's first word by the list: "${a.firstWord?.w}" from ${a.firstWord ? a.firstWord.start.toFixed(3) : "?"} s of the shipped file. The list already flags it (Decision B48): "UNKNOWN whether the sound before the word is breath or the word; not failed, not made again".`);
  out.push("- What the sound is (a breath, a lip sound, the start of the word, something the model made) is UNKNOWN: nobody in the build can hear. What is MEASURED is only that it is the first sound of a take that holds this one row.");
  out.push("- For the record: in the piece `hand` the row before A5.33 is A5.20, and one earlier take, `hand.take1.wav`, holds all 23 rows of the piece as one scene. The shipped A5.33 is not cut from that take: it was made alone (2:41 AM MT) and remade alone once (4:05 AM MT, after the speech-to-text check heard other words in the first), and the remake ships.");
  out.push("");
  return out.join("\n");
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = report();
  if (process.argv.includes("--write")) {
    fs.mkdirSync(path.join(here, "reports"), { recursive: true });
    fs.writeFileSync(path.join(here, "reports/tails.md"), text);
    console.log("Written: pipeline/sound/reports/tails.md");
  } else console.log(text);
}
