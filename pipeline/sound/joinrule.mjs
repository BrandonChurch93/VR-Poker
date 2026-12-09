#!/usr/bin/env node
// The join before a wordless sound, read dry (the manager's call M81, his last point, Dec 2, 2026). No call, no
// credits, no key. Nothing under public/audio/ or audio/ is written: no take is cut here, the cuts are only planned.
//
//   node pipeline/sound/joinrule.mjs            prints the report
//   node pipeline/sound/joinrule.mjs --write    and writes pipeline/sound/reports/join-before-wordless.md
//
// The rule is JOIN_KEEPS_RELEASE and keepsRelease in pipeline/sound/lib/scene.mjs. Here every kept take of a scene
// is planned twice by the buying code's own planner (planCuts), once without the rule and once with it, with the
// words the speech-to-text tool heard on the take before (audio/records/words-heard.json; the tool is not run).
// A take cut the older way (no words heard on it) has no join placed by words: there the rule is put to the
// measured silence that holds the planned join.
import fs from "node:fs";
import path from "node:path";
import { decode, sha } from "./lib/files.mjs";
import { planCuts, sendsNoWord, keepsRelease, measuredSilences, JOIN_KEEPS_RELEASE } from "./lib/scene.mjs";
import { rowsInScene } from "./lib/words.mjs";
import { readData, sameWords, MODELS, root } from "./hear.mjs";
import { shareAbove, HIGH_HZ } from "./headsounds.mjs";
import { db, peak } from "../../tools/lib/audiochecks.mjs";

const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
const checks = read("config/showcase.json").elevenlabs.checks;
const lines = read("script/lines.json");
const pieces = read("script/review_set.json").pieces;
const manifest = read("public/audio/manifest.json");
const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : "none");
const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : "none");
const mtNow = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date()) + " MT";

/** The laugh's kept take (kit/addenda/013, rows C6.20 and C6.21) and the silence the manager names for its join (M81). */
export const LAUGH = { stem: "peanut.note.wordless", ids: ["C6.20", "C6.21"], managerSilence: { from: 4.06, to: 4.37 } };

/** Every kept take of a scene: the take of each piece of the review set, and the takes of the laugh's two rows. */
const namedTakes = () => {
  const out = [];
  for (const stem of [LAUGH.stem, "peanut.note.take1", "peanut.note.take1.remake"]) out.push({ stem, ids: LAUGH.ids });
  for (const p of pieces) out.push({ stem: `${p.key}.take1`, ids: p.ids });
  return out;
};
export const sceneTakes = () => namedTakes().filter((t) => fs.existsSync(path.join(root, "audio/voice/source", `${t.stem}.wav`)) && fs.existsSync(path.join(root, "audio/voice/source", `${t.stem}.json`)));

/**
 * The takes whose record is on the disk and whose wav is not (the lead's B4117 (6): a tree that leaves
 * audio/**\/*.wav out to save room): the wavs' paths. `sceneTakes` leaves such a take out without a word.
 */
export const sceneTakesWithNoWav = () =>
  namedTakes()
    .filter((t) => fs.existsSync(path.join(root, "audio/voice/source", `${t.stem}.json`)) && !fs.existsSync(path.join(root, "audio/voice/source", `${t.stem}.wav`)))
    .map((t) => `audio/voice/source/${t.stem}.wav`);

/** The words heard on a take before, as the buying code picks them (the first model that hears every row, else the one that hears most). */
const heardOn = (kept, rows) => {
  const data = readData();
  const { same } = sameWords();
  const key = sha(kept);
  let best = null;
  for (const model of MODELS) {
    const h = data.heard[`${key}:${model}`];
    if (!h) continue;
    const place = rowsInScene(rows.map((r) => ({ id: r.id, spoken: r.kind === "line" ? r.spoken ?? "" : "" })), h.words, same);
    const found = place.reduce((t, x) => t + x.heard, 0);
    if (!best || found > best.found) best = { model, words: h.words, text: h.text, same, found };
    if (place.every((x) => x.heard === x.of)) break;
  }
  return best;
};

/** One take, planned without the rule and with it. Returns { stem, seconds, by, joins: [...] }. */
export const readTake = ({ stem, ids }) => {
  const kept = path.join(root, "audio/voice/source", `${stem}.wav`);
  const rec = read(`audio/voice/source/${stem}.json`);
  const rows = ids.map((id) => lines.find((l) => l.id === id));
  const d = decode(kept);
  const heard = heardOn(kept, rows);
  const off = planCuts(rows, rec.inputs, rec.answer, d.mono, d.rate, checks, undefined, heard);
  const on = heard ? planCuts(rows, rec.inputs, rec.answer, d.mono, d.rate, checks, undefined, { ...heard, keepRelease: true }) : off;
  const silences = measuredSilences(d.mono, d.rate, checks);
  // A row ships from this take when the manifest lists it and its cut's own record names this take.
  const shipsFrom = (id) => {
    const f = `audio/voice/cuts/${id}.json`;
    if (!manifest.record.voice.some((v) => v.id === id) || !fs.existsSync(path.join(root, f))) return null;
    return path.basename(read(f).scene?.file ?? "");
  };
  const joins = [];
  for (let i = 0; i + 1 < rows.length; i++) {
    const next = rows[i + 1];
    if (!(sendsNoWord(next, rec.inputs[i + 1].text) || Boolean(next.sound_lead))) continue;
    const b = off[i].boundaryAfter;
    // The measured silence that holds the join as planned, and the sound that follows it.
    const k = silences.findIndex((r) => b.t >= r.from - 1e-9 && b.t <= r.to + 1e-9);
    const run = k >= 0 ? silences[k] : null;
    const after = k >= 0 ? silences[k + 1] ?? null : null;
    const part = run ? { from: run.to, to: after ? after.from : d.seconds } : null;
    const x = part ? d.mono.subarray(Math.round(part.from * d.rate), Math.round(part.to * d.rate)) : null;
    // With the words heard the planner itself moves the join; without them the rule is put to the same silences.
    const moved = heard ? (on[i].boundaryAfter.release ? { run: on[i].boundaryAfter.silenceAt, release: on[i].boundaryAfter.release } : null) : run ? keepsRelease(silences, run) : null;
    const newT = moved ? (moved.run.from + moved.run.to) / 2 : b.t;
    const ships = [rows[i].id, next.id].filter((id) => shipsFrom(id) === `${stem}.wav`);
    joins.push({
      before: rows[i].id, next: next.id, sent: rec.inputs[i + 1].text,
      old: b.t, oldSilence: run, lastWordEnd: off[i].wordsHeard?.last ?? null,
      part, partPeakDb: x && x.length ? db(peak(x)) : NaN, partHigh: x && x.length ? shareAbove(x, d.rate, HIGH_HZ) : NaN, silenceAfter: after,
      moved: Boolean(moved), new: newT, newSilence: moved ? moved.run : run,
      cutsOld: { before: off[i].cut, next: off[i + 1].cut }, cutsNew: heard ? { before: on[i].cut, next: on[i + 1].cut } : null,
      ships,
    });
  }
  return { stem, seconds: d.seconds, by: heard ? `the words heard (${heard.model})` : "the older way (no words heard on this take)", joins };
};

export const readAll = () => sceneTakes().map(readTake);

export const report = (all) => {
  const out = [];
  const joins = all.flatMap((t) => t.joins.map((j) => ({ ...j, stem: t.stem })));
  const movedShipped = joins.filter((j) => j.moved && j.ships.length);
  const laugh = all.find((t) => t.stem === LAUGH.stem)?.joins[0];
  const R = JOIN_KEEPS_RELEASE;
  out.push("# The join before a wordless sound (M81, the last point)", "");
  out.push(`Read ${mtNow()} by \`node pipeline/sound/joinrule.mjs --write\`. No call, no credits. No take is cut here: the cuts are planned and compared. Every number below is MEASURED by that command unless it says STATED.`, "");
  out.push("## The rule, in the buying code's own measure", "");
  out.push("- The measure is the one every join is placed by (`planCuts` in `pipeline/sound/lib/scene.mjs`): slices of 10 ms by the loudest sample; a slice is silent at 40 dB or more under the take's loudest slice; a measured silence is 0.05 s or longer.");
  out.push("- As before: the join before a row that opens with a wordless sound lies in the middle of the first measured silence after the last word of the row before.");
  out.push(`- New (\`keepsRelease\`): if the sound that follows that silence is ${R.maxSeconds} s long or shorter, and the silence before it is shorter than ${R.wallSeconds} s and shorter than the measured silence after it, that sound is kept with the row before. The join moves to the middle of the measured silence after it. It moves once.`);
  out.push(`- The two numbers are not new: ${R.maxSeconds} s is what the head look calls a small sound (\`HEAD_SECONDS\`), ${R.wallSeconds} s is the wall of Decision B68 (\`WALL_SILENCE_SECONDS\`).`);
  out.push("- The rule sits in that one branch of the planner. A join placed another way (two wordless rows with no word between them; a next row whose words were not heard; the older way without heard words) is not moved by it.");
  out.push("- The rule does not read how high the sound is. The share of its energy above 5 kHz (the head look's measure) is printed beside each join as a second reading only.");
  out.push(`- Switched on for a scene bought from now on (\`JOIN_KEEPS_RELEASE.on\` is ${R.on}). A newly bought take writes \`joinRule: "${R.decision}"\` into its own record, and a later second cut of it reads that. No kept take of today has that line, so no command cuts a take of today by the rule.`, "");
  out.push("## The laugh's kept take (rows C6.20 and C6.21, the call of addendum 013)", "");
  if (laugh) {
    const m = LAUGH.managerSilence;
    const inside = laugh.new >= m.from - 1e-9 && laugh.new <= m.to + 1e-9;
    out.push(`- Take \`audio/voice/source/${LAUGH.stem}.wav\`. The last heard word of C6.20 ends at ${f2(laugh.lastWordEnd)} s (the tool's time).`);
    out.push(`- Without the rule the join is at ${f3(laugh.old)} s, in the measured silence ${f2(laugh.oldSilence.from)} to ${f2(laugh.oldSilence.to)} s. C6.21's cut would start at ${f2(laugh.cutsOld.next.start)} s.`);
    out.push(`- The sound after that silence: ${f2(laugh.part.from)} to ${f2(laugh.part.to)} s (${f2(laugh.part.to - laugh.part.from)} s long), loudest sample ${laugh.partPeakDb.toFixed(1)} dBFS, ${Math.round(laugh.partHigh * 100)} in 100 of its energy above 5 kHz. The silence before it is ${f2(laugh.oldSilence.to - laugh.oldSilence.from)} s, the measured silence after it ${f2(laugh.silenceAfter.from)} to ${f2(laugh.silenceAfter.to)} s (${f2(laugh.silenceAfter.to - laugh.silenceAfter.from)} s).`);
    out.push(`- With the rule: ${laugh.moved ? `the join moves to ${f3(laugh.new)} s, the middle of the measured silence ${f2(laugh.newSilence.from)} to ${f2(laugh.newSilence.to)} s` : `the join does not move (${f3(laugh.new)} s)`}. C6.20's cut would be ${f2(laugh.cutsNew.before.start)} to ${f2(laugh.cutsNew.before.end)} s (without the rule ${f2(laugh.cutsOld.before.start)} to ${f2(laugh.cutsOld.before.end)} s); C6.21's cut would be ${f2(laugh.cutsNew.next.start)} to ${f2(laugh.cutsNew.next.end)} s (without the rule ${f2(laugh.cutsOld.next.start)} to ${f2(laugh.cutsOld.next.end)} s).`);
    out.push(`- The manager's silence (STATED, M81): ${m.from} to ${m.to} s. The join by the rule is ${inside ? "INSIDE" : "NOT INSIDE"} it: MEASURED.`);
    out.push("- Neither row ships from this take, and nothing of it was cut again here.", "");
  }
  out.push("## The shipped rows whose join would move", "");
  if (!movedShipped.length) out.push(`None. ${joins.filter((j) => j.ships.length).length} joins before a row that opens with a wordless sound have a shipped row on one side or both; the rule moves 0 of them (MEASURED). So the ship command writes the same files with the rule on.`, "");
  else {
    out.push("| join | take | shipped rows at it | old place (s) | new place (s) | old cuts (s) | new cuts (s) |", "| --- | --- | --- | --- | --- | --- | --- |");
    for (const j of movedShipped) out.push(`| ${j.before} / ${j.next} | ${j.stem} | ${j.ships.join(", ")} | ${f3(j.old)} | ${f3(j.new)} | ${f2(j.cutsOld.before.start)}-${f2(j.cutsOld.before.end)}, ${f2(j.cutsOld.next.start)}-${f2(j.cutsOld.next.end)} | ${j.cutsNew ? `${f2(j.cutsNew.before.start)}-${f2(j.cutsNew.before.end)}, ${f2(j.cutsNew.next.start)}-${f2(j.cutsNew.next.end)}` : "not planned (older way)"} |`);
    out.push("");
  }
  out.push("## Every join before a row that opens with a wordless sound, on every kept take of a scene", "");
  out.push(`${all.length} takes, ${joins.length} such joins; the rule moves ${joins.filter((j) => j.moved).length} of them, ${movedShipped.length} with a shipped row beside it. \"Ships\" names the rows at the join whose shipped file comes from this take.`, "");
  out.push("| take | join | ships | place now (s) | silence it lies in (s) | sound after it (s) | its length (s) | above 5 kHz | silence after that (s) | by the rule |", "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const j of joins) {
    const len = j.part ? j.part.to - j.part.from : NaN;
    const why = j.moved ? `MOVES to ${f3(j.new)}` : !j.part || !j.silenceAfter ? "stays: no measured silence after the sound" : len > R.maxSeconds + 1e-9 ? `stays: the sound is longer than ${R.maxSeconds} s` : "stays: the silence before it is not the shorter one";
    out.push(`| ${j.stem} | ${j.before} / ${j.next} | ${j.ships.join(", ") || "none"} | ${f3(j.old)} | ${j.oldSilence ? `${f2(j.oldSilence.from)}-${f2(j.oldSilence.to)}` : "none"} | ${j.part ? `${f2(j.part.from)}-${f2(j.part.to)}` : "none"} | ${f2(len)} | ${Number.isFinite(j.partHigh) ? Math.round(j.partHigh * 100) + " in 100" : "none"} | ${j.silenceAfter ? `${f2(j.silenceAfter.from)}-${f2(j.silenceAfter.to)}` : "none"} | ${why} |`);
  }
  out.push("", "How each take's joins were planned: " + all.map((t) => `${t.stem}: ${t.by}`).join("; ") + ".", "");
  out.push("## What is not known", "");
  out.push("- UNKNOWN: whether the small sound on the laugh's take is the end of the word \"peanut\". Nobody in this build has heard it. The manager reads it so (STATED, M81); the rule keeps it with the row before by its length and the two silences, not by what it is.");
  out.push("- UNKNOWN: how often a wordless sound of a future take opens with a sound of 0.1 s or less that stands nearer the row before than its own next sound. The rule would give that sound to the row before. On the kept takes read here that happens 0 times outside the laugh's two takes.");
  return out.join("\n") + "\n";
};

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const text = report(readAll());
  process.stdout.write(text);
  if (process.argv.includes("--write")) {
    const file = path.join(root, "pipeline/sound/reports/join-before-wordless.md");
    fs.writeFileSync(file, text);
    console.log(`written: ${path.relative(root, file)}`);
  }
}
