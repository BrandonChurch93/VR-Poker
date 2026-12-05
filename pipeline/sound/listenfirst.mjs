#!/usr/bin/env node
// The listen-first rows of Job 3 (the lines without a voice) as ONE list, each with its reason: for the samplers at
// Review stop 2 (the lead's ruling B559 (6), Dec 5, 2026, 2:34 AM MT). No call is made and no file under
// public/audio/ is touched. It reads the manifest's own list (what `ship` wrote: a hearing that heard another word,
// a cut at the silence between two sayings, words placed by a hearing, a late first word, a level held by its
// peak), and adds what is measured here on the take's sound and stands nowhere else:
//   - a one-word take with a short sound after its word (less than B559.wordSoundSeconds: not a second saying);
//   - a cut whose last sound was counted as the word's own stop and release (B559 (2));
//   - every row with no word that was bought alone and first on the lead's word (B582 (1), B591), with its bursts.
// Nobody in the build can hear: every reason is a number or a tool's words, never that a line is good or bad.
// Run: node pipeline/sound/listenfirst.mjs [--write]   (writes pipeline/sound/reports/listen-first-job3.md and .json)
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { oneWordTwice, wordsSpoken, B559 } from "./halves.mjs";
import { REST9 } from "./lib/rest.mjs";
import { noWordReasons, MEASURED_AGAIN } from "./lib/noword.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const f3 = (x) => Number(x).toFixed(3);

/** The reasons measured here for one cut of Job 3. `take`: { samples, rate } of the take, or null. Pure. */
export const measuredReasons = (cut, spoken, take) => {
  const out = [];
  if (take && wordsSpoken(spoken).length === 1 && !cut.halves) {
    const r = oneWordTwice(take.samples, take.rate, spoken);
    if (r.applies && !r.twice && r.silence) out.push(`a one-word take with a short sound after its word (MEASURED): ${f3(r.soundBefore)} s of sound, a silence of ${f3(r.silence)} s, then ${f3(r.soundAfter)} s of sound; less than ${B559.wordSoundSeconds} s is not counted as a second saying of the word (${B559.rule}, point 3; the number is the sound owner's). UNKNOWN what the short sound is`);
  }
  // A row with no word, bought alone and first (B582 (1): "each in the listen-first list"). Its reason is the one
  // its cut's record carries: its bursts, measured, and that nobody has heard it.
  // Written here from the bursts its record carries, so that every such row has its length and what the four lines
  // of B612 (2) say of it, and a row over 6.0 s is marked with its length (B612 (3), (5)).
  if (cut.noWord?.bursts && typeof cut.seconds === "number") out.push(...noWordReasons(cut.noWord.bursts, cut.seconds, { inScene: cut.noWord.inScene === true }));
  else if (cut.noWord?.listenFirst) out.push(cut.noWord.listenFirst);
  // The lead's mails B612 (3) and B637 (2): "marked as first takes kept by the bursts, with a snort or a cough UNKNOWN to the tool".
  if (MEASURED_AGAIN.keys.includes(cut.id)) out.push(`a first take kept whole by its bursts (the lead's mails B612 (3) and B637 (2)): it missed the 0.3 s number of B591 and was measured again with no call by the four lines of B612 (2), which do not name it (MEASURED). Both hearings write only "ha" on it (STATED by a tool): no word of its bracket is heard. The tool writes no token for a snort or a cough: UNKNOWN whether it holds one`);
  // The lead's mail B777 (2): "each such row on the listen-first list with that reason".
  if (cut.madeWith?.settings) out.push(`its one second take, made with ${Object.entries(cut.madeWith.settings).map(([k, v]) => `settings.${k} ${v}`).join(", ")} where every other voice call sent no settings (${cut.madeWith.rule}): the service states that this setting holds a take closest to its text and is the least moved by a direction (STATED). Read back off the call's history item: ${cut.madeWith.readBack ? `${JSON.stringify(cut.madeWith.readBack)}, ${cut.madeWith.same ? "the setting sent" : "NOT the setting sent"} (MEASURED)` : "the item holds no settings, UNKNOWN whether the setting was used"}. UNKNOWN what the setting does to how the row sounds beside the man's other rows`);
  // The lead's mail B801 (1): "it stays on the listen-first list with what was heard on both takes".
  // The lead's mail B827 (4): "if every check holds it ships, listen-first, with what was heard" (a first take, C5.02).
  if (cut.measuredAgain?.take === 1) out.push(`a first take that passes only by a pair of the same words said, ${cut.measuredAgain.says}: ${cut.measuredAgain.heard} (STATED by a tool, not a hearing). No second take of it was bought. UNKNOWN to the build which words are said`);
  else if (cut.measuredAgain) out.push(`a second take that passes only by a pair of the same words said, ${cut.measuredAgain.says}: ${cut.measuredAgain.heard} (STATED by a tool, not a hearing). It took the place of the first take, which had shipped by kit/addenda/009, section 5. UNKNOWN to the build which words are said`);
  // kit/addenda/009, section 5, and the lead's mail B777 (1).
  if (cut.firstTakeShips) out.push(`its first take, shipped because its one remake was not kept (${cut.firstTakeShips.rule}): not marked failed and not silent. ${cut.firstTakeShips.heard || "Both hearings heard the same other word in a word's place on it"} (STATED by a tool). UNKNOWN to the build which word is said`);
  // The lead's mail B937 (2): "Each ships named to listen to first, none is called a laugh" (pipeline/sound/onesound.mjs).
  if (cut.oneSound) out.push(`one sound cut from a take of two, at no call (${cut.oneSound.rule}): the take ${cut.oneSound.take} holds two sounds with a silence of ${(cut.oneSound.silence.to - cut.oneSound.silence.from).toFixed(2)} s between them (MEASURED), and the ${cut.oneSound.kept} one is kept (peaks: first ${cut.oneSound.peaksDb.first} dBFS, second ${cut.oneSound.peaksDb.second} dBFS; sounds of ${cut.oneSound.soundSeconds.first.toFixed(2)} and ${cut.oneSound.soundSeconds.second.toFixed(2)} s). UNKNOWN to the build whether the sound left out is the row a second time or a part of it; every other stretch is under pipeline/sound/proposals/vince-one-sound/ and can be put in at no call. It is not called a laugh. Brandon to say`);
  // The lead's mails B827 (5) and B854 (3): "both listen-first".
  if (cut.timing?.wordlessStart) out.push(`a spoken row whose file starts with a sound that is no word of it (${cut.timing.wordlessStart.rule}): from ${f3(cut.timing.wordlessStart.start)} to ${f3(cut.timing.wordlessStart.end)} s, before the row's first word (MEASURED: the file's first sounding slice, and the first word's start as placed), ${cut.timing.wordlessStart.by} wrote "${cut.timing.wordlessStart.heard}" (STATED by a tool, not a hearing). The row's words were placed after it by that hearing's word times. UNKNOWN to the build what the sound is`);
  // The lead's mails B827 (9) and B927 (1): "shipped named to listen to first, kept on Brandon's list".
  if (cut.secondTakeCut) out.push(`its one second take, cut at its measured silence at no call, in the place of the first take that had shipped (${cut.secondTakeCut.rule}): the take holds the row's words twice (MEASURED) and the stretch kept is the one in which the service's letters lie. On the stretch kept: ${cut.secondTakeCut.heard} (STATED by a tool, not a hearing). The first take, which shipped until then: ${cut.secondTakeCut.firstTake} (STATED by a tool). UNKNOWN to the build which word is said`);
  const kept = cut.halves?.b544?.measures?.[cut.halves?.kept];
  if (kept?.release) out.push(`the stretch kept ends in a short sound counted as the word's own stop and release (MEASURED; ${B559.rule}, point 2): ${f3(kept.release.seconds)} s of sound after a quiet of ${f3(kept.release.quietBefore)} s. UNKNOWN to the build whether it is the release or a breath`);
  return out;
};

/** A cut of Job 3: a line made alone (`of`), or a row of a scene of Job 3 (its take is named `rest.<moment>.take<n>`). */
export const ofJob3 = (cut) => cut.of === REST9.of || /^rest\./.test(String(cut.take ?? ""));

const samplesOf = (wav) => {
  if (!fs.existsSync(wav)) return null;
  const rate = Number(spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=sample_rate", "-of", "csv=p=0", wav], { encoding: "utf8" }).stdout.trim());
  const raw = spawnSync("ffmpeg", ["-v", "error", "-i", wav, "-f", "s16le", "-ac", "1", "-"], { maxBuffer: 1 << 28 }).stdout;
  return { rate, samples: new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + (raw.length & ~1))) };
};

export const ALSO = "pipeline/sound/rest/listen-also.json";

export function listenFirstJob3(base = root) {
  const m = JSON.parse(fs.readFileSync(path.join(base, "public/audio/manifest.json"), "utf8"));
  const lines = new Map(JSON.parse(fs.readFileSync(path.join(base, "script/lines.json"), "utf8")).map((l) => [l.id, l]));
  const cutsDir = path.join(base, "audio/voice/cuts");
  const byId = new Map((m.listenFirst ?? []).map((x) => [x.id, x]));
  const rows = [];
  for (const v of m.record?.voice ?? []) {
    const file = path.join(cutsDir, `${v.id}.json`);
    if (!fs.existsSync(file)) continue;
    const cut = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!ofJob3(cut)) continue;
    const line = lines.get(v.id);
    const spoken = line?.spoken ?? line?.text ?? "";
    const stem = cut.halves?.takeBefore ?? cut.take;
    const take = cut.made === "one line alone" ? samplesOf(path.join(base, "audio/voice/source", `${stem}.wav`)) : null;
    const reasons = [...(byId.get(v.id)?.why ?? []), ...measuredReasons(cut, spoken, take)];
    if (reasons.length) rows.push({ id: v.id, speaker: v.speaker, spoken, files: Object.values(v.files ?? {}).map((x) => x.file), reasons });
  }
  rows.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
  const withFile = (m.record?.voice ?? []).filter((v) => { const f = path.join(cutsDir, `${v.id}.json`); return fs.existsSync(f) && ofJob3(JSON.parse(fs.readFileSync(f, "utf8"))); }).length;
  // Rows that are not of Job 3 and that the lead put on this list by name, each with its line (pipeline/sound/rest/listen-also.json).
  const alsoFile = path.join(base, ALSO);
  const also = (fs.existsSync(alsoFile) ? JSON.parse(fs.readFileSync(alsoFile, "utf8")).rows : []).map((a) => {
    const v = (m.record?.voice ?? []).find((x) => x.id === a.id);
    const line = lines.get(a.id);
    return { id: a.id, speaker: v?.speaker ?? line?.speaker ?? "", spoken: line?.spoken ?? "", files: Object.values(v?.files ?? {}).map((x) => x.file), reasons: [...(byId.get(a.id)?.why ?? []), ...a.reasons], by: a.by };
  });
  return { rows, withFile, also };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { rows, withFile, also } = listenFirstJob3();
  const head = (w) => String(w).split(/[:(]/)[0].trim();
  const kinds = new Map();
  for (const r of rows) for (const w of r.reasons) kinds.set(head(w), [...(kinds.get(head(w)) ?? []), r.id]);
  const out = [
    "# The listen-first rows of Job 3 (the lines without a voice): one list, each with its reason",
    "",
    "For the samplers at Review stop 2 (the lead's ruling B559 (6)). Written by `node pipeline/sound/listenfirst.mjs --write`; no call. Nobody in the build can hear: each reason is a measured number (MEASURED) or a tool's words (STATED), never a judgement of how a line sounds.",
    "",
    `${rows.length} of the ${withFile} rows of Job 3 that have a file in the game's list are named here.`,
    "",
    "## By reason",
    "",
    ...[...kinds].map(([k, ids]) => `- ${ids.length}: ${k}: ${ids.map((i) => `\`${i}\``).join(", ")}`),
    "",
    "## By row",
    "",
    ...rows.flatMap((r) => [`- \`${r.id}\` ${r.speaker}, "${r.spoken}" (${r.files.map((f) => `\`${f}\``).join(", ")})`, ...r.reasons.map((w) => `    - ${w}`)]),
    "",
    ...(also.length ? ["## Named by the lead, not of Job 3", "", `Rows made before Job 3 that the lead put on this list by name (\`${ALSO}\`).`, "", ...also.flatMap((r) => [`- \`${r.id}\` ${r.speaker}, "${r.spoken}" (${r.files.map((f) => `\`${f}\``).join(", ")}); ${r.by}`, ...r.reasons.map((w) => `    - ${w}`)]), ""] : []),
  ].join("\n");
  if (process.argv.includes("--write")) {
    const dir = path.join(root, "pipeline/sound/reports");
    fs.writeFileSync(path.join(dir, "listen-first-job3.md"), out);
    fs.writeFileSync(path.join(dir, "listen-first-job3.json"), JSON.stringify({ rows: rows.length, withFile, list: rows, also }, null, 2) + "\n");
    console.log(`Wrote pipeline/sound/reports/listen-first-job3.md and .json: ${rows.length} of ${withFile} rows${also.length ? `, and ${also.length} named by the lead that are not of Job 3` : ""}.`);
  } else console.log(out);
}
