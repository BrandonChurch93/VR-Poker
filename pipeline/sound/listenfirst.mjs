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
import { noWordReasons, MEASURED_AGAIN, burstsOf, BREATH9, pitchedShare, pitchedWords, outOnTheLeadsWord } from "./lib/noword.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const f3 = (x) => Number(x).toFixed(3);

/**
 * The rows Brandon's ear is asked about before any other, each with the row's word and what both hearings wrote in
 * its place. The lead's mail B1056 (2), Dec 5, 2026: "Put the two rows first on the listen-first list with the tool's
 * two writings beside each ("twenty's" as "20's", "Lou's" as "Lose"), so Brandon's ear is asked the right thing."
 */
export const ASK_FIRST = {
  rule: "the lead's mails B1056 (2) and B1082 (1), Dec 5, 2026",
  rows: [
    { id: "B5.02", word: "twenty's", written: "20's", note: "the tool wrote the number in figures" },
    { id: "B9.06", word: "Lou's", written: "Lose", note: "the tool wrote another word of English" },
    // B1082 (1): third, with the span's reading and the tool's writing beside it; what the sound is, is not named.
    { id: "C6.04", wordlessStart: true, rule: "the lead's mail B1082 (1), Dec 5, 2026" },
  ],
};

const f2 = (x) => Number(x).toFixed(2);
const f1 = (x) => Number(x).toFixed(1);

/**
 * The reading of a stretch of a file that holds no word of its row, as Vince's C6.21 takes were read (B1082 (1)):
 * its bursts (lib/noword.mjs `burstsOf`: slices of 10 ms within 25 dB of the stretch's loudest, dips under 0.15 s
 * joined), the longest silence between two of them, and the stretch's mean level (RMS, dB against full scale)
 * beside that of the words after it. `span` and `words`: { start, end } in seconds from the file's start.
 * MEASURED on the samples given; no call. Pure.
 */
export const spanReading = (mono, rate, span, words) => {
  const part = (a, b) => mono.slice(Math.round(a * rate), Math.round(b * rate));
  const level = (x) => { let t = 0; for (const v of x) t += v * v; return x.length && t > 0 ? Math.round(200 * Math.log10(Math.sqrt(t / x.length))) / 10 : null; };
  const b = burstsOf(part(span.start, span.end), rate);
  return { start: span.start, end: span.end, bursts: b.count, lengths: b.lengths, gaps: b.gaps, widest: b.widest, levelDb: level(part(span.start, span.end)), wordsStart: words.start, wordsEnd: words.end, wordsLevelDb: level(part(words.start, words.end)) };
};

/**
 * The lines of the list's first section, in the order of ASK_FIRST. `rows`: the list's rows; `readings`: by id,
 * the reading of a row's wordless start (`spanReading` with `heard`: the hearing's writing). Pure.
 */
export const askFirstLines = (rows, readings = {}) => {
  const got = ASK_FIRST.rows.map((a) => ({ a, r: rows.find((x) => x.id === a.id), g: readings[a.id] })).filter((x) => x.r && (!x.a.wordlessStart || x.g));
  if (!got.length) return [];
  const files = (r) => r.files.map((f) => `\`${f}\``).join(", ");
  return [
    "## First of all",
    "",
    `The rows Brandon's ear is asked about before any other, in this order (${ASK_FIRST.rule}). Each is in the list below too, with every reason.`,
    "",
    ...got.map(({ a, r, g }) => a.wordlessStart
      ? `- \`${r.id}\` ${r.speaker}, "${r.spoken}" (${files(r)}): the file starts with a sound that is no word of the row, ${f2(g.start)} to ${f2(g.end)} s (MEASURED), written into its times as its wordless start (${a.rule}). The span MEASURED: ${g.bursts} burst${g.bursts === 1 ? "" : "s"} of ${g.lengths.map(f2).join(", ")} s; longest silence between two bursts ${f2(g.widest)} s; level ${f1(g.levelDb)} dBFS beside the words' ${f1(g.wordsLevelDb)} dBFS. The hearing wrote "${g.heard}" (STATED by a tool, not a hearing). UNKNOWN to the build what the sound is. The ear is asked: is the sound before the words what the line's direction asks for?`
      : `- \`${r.id}\` ${r.speaker}, "${r.spoken}" (${files(r)}): its first take, shipped because its one remake was written the same way by both hearings (kit/addenda/009, section 5): not marked failed, not silent, no third take; the row's word is "${a.word}"; both hearings wrote "${a.written}" (STATED by a tool, not a hearing; ${a.note}). UNKNOWN to the build which is said. The ear is asked: is "${a.word}" what is said?`),
    "",
  ];
};

/** The row whose other saying is named beside the one that ships (the lead's mail B1003 (2)). */
export const OTHER_SAYING = { rows: ["C9.04"], rule: "the lead's mail B1003 (2), Dec 5, 2026" };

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
  // The lead's mail B1200 (b), wired when the row was placed (B2143 (2)): a start the lead named by its MEASURED span.
  if (cut.timing?.wordlessStart?.measured) out.push(`a spoken row whose file starts with a sound that is no word of it (${cut.timing.wordlessStart.rule}): from ${f3(cut.timing.wordlessStart.start)} to ${f3(cut.timing.wordlessStart.end)} s, before the row's first word (MEASURED on the file: its first sounding slice to the end of the last sounding run before the first word as placed). No hearing wrote a syllable for it: both hearings put the row's own first word there (STATED by a tool). UNKNOWN to the build what the sound is; Brandon's ear decides at Review stop 2 whether it stays`);
  else if (cut.timing?.wordlessStart) out.push(`a spoken row whose file starts with a sound that is no word of it (${cut.timing.wordlessStart.rule}): from ${f3(cut.timing.wordlessStart.start)} to ${f3(cut.timing.wordlessStart.end)} s, before the row's first word (MEASURED: the file's first sounding slice, and the first word's start as placed), ${cut.timing.wordlessStart.by} wrote "${cut.timing.wordlessStart.heard}" (STATED by a tool, not a hearing). The row's words were placed after it by that hearing's word times. UNKNOWN to the build what the sound is`);
  // The lead's mails B827 (9) and B927 (1): "shipped named to listen to first, kept on Brandon's list".
  if (cut.secondTakeCut) out.push(`its one second take, cut at its measured silence at no call, in the place of the first take that had shipped (${cut.secondTakeCut.rule}): the take holds the row's words twice (MEASURED) and the stretch kept is the one in which the service's letters lie. On the stretch kept: ${cut.secondTakeCut.heard} (STATED by a tool, not a hearing). The first take, which shipped until then: ${cut.secondTakeCut.firstTake} (STATED by a tool). UNKNOWN to the build which word is said`);
  // The lead's mail B1003 (2), Dec 5, 2026: "The listen-first list names both: the shipped second with its reason, and
  // the first as the other choice at no call, so Brandon can say which he would rather have."
  if (OTHER_SAYING.rows.includes(cut.id) && cut.halves?.other?.file) {
    const other = cut.halves.kept === "second" ? "first" : "second";
    const heard = Object.entries(cut.halves.heard?.[other] ?? {}).map(([m, w]) => `${m} wrote "${w}"`).join(", ");
    out.push(`the ${cut.halves.kept} saying of its take ships, by the kit's rule (the stretch the service's letters lie in; kit/addenda/009, section 6). The ${other} saying is the other choice, at no call: ${cut.halves.other.file} (${(cut.halves.other.end - cut.halves.other.start).toFixed(2)} s), not shipped; it held every measure of B544 (3) (MEASURED) and ${heard || "both hearings wrote the row's words once"} for it (STATED by a tool, not a hearing). UNKNOWN to the build how either sounds. Brandon to say which he would rather have (${OTHER_SAYING.rule})`);
  }
  // The lead's mails B953 (2) and B979 (3): one third take of F1.26 with other words, "kept only if the tool does not
  // name it stop-start".
  if (/\.third$/.test(String(cut.take ?? "")) && REST9.thirdOnTheLeadsWord.sentAs[cut.id]) {
    const sound = (cut.noWord?.bursts?.lengths ?? []).reduce((t, l) => t + l, 0);
    out.push(`its one third take, bought with other words in its bracket, "${REST9.thirdOnTheLeadsWord.sentAs[cut.id]}", after its take and its remake each came as two sounds (${REST9.thirdOnTheLeadsWord.rule}; B979 (3): kept only if the tool does not name it stop-start). MEASURED: ${cut.noWord?.bursts?.count ?? "?"} burst, ${sound.toFixed(2)} s of sound in a file of ${Number(cut.seconds).toFixed(2)} s; that is under the 0.30 s the lead's rule for a stretch cut from a take of two asks (B937 (2)), which is not the rule of this take. UNKNOWN to the build how it sounds; no fourth take is bought. Brandon to say`);
  }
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

/**
 * Units not met after the take again, on this list by the lead's word (pipeline/sound/rest/listen-notmet.json; the
 * lead's mail B2346 (2), Dec 7, 2026: "Keep both takes of each on your disk and put the two units on the listen-first
 * list with the words heard beside the script's."). Nothing of such a unit is in the game's list. The words heard are
 * read from the unit's own record, where the hearings wrote them for each take: STATED by a tool, not by an ear.
 */
export const NOT_MET = "pipeline/sound/rest/listen-notmet.json";
export function notMetUnits(base = root) {
  const file = path.join(base, NOT_MET);
  if (!fs.existsSync(file)) return [];
  const lines = new Map(JSON.parse(fs.readFileSync(path.join(base, "script/lines.json"), "utf8")).map((l) => [l.id, l]));
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return JSON.parse(fs.readFileSync(file, "utf8")).units.map((u) => {
    const recordFile = `audio/records/talk.${u.unit}.md`;
    const record = fs.existsSync(path.join(base, recordFile)) ? fs.readFileSync(path.join(base, recordFile), "utf8") : "";
    const takes = record.split(/^(?=## Take )/m).filter((part) => part.startsWith("## Take ")).map((part) => {
      const wav = (part.match(/^- Scene kept: `([^`]+\.wav)`/m) ?? [])[1] ?? "";
      const bought = (part.match(/^## Take [^\n]*?\(bought ([^;)]+)/) ?? [])[1] ?? "";
      const heard = [];
      for (const id of u.rows) {
        const m = part.match(new RegExp(`${esc(id)}: the row "([^"]*)"; small\\.en heard "([^"]*)"; medium\\.en heard "([^"]*)"`));
        if (m) heard.push({ id, speaker: lines.get(id)?.speaker ?? "", script: m[1], small: m[2], medium: m[3] });
      }
      return { file: wav, onDisk: wav !== "" && fs.existsSync(path.join(base, wav)), bought, heard };
    });
    return { unit: u.unit, rows: u.rows, by: u.by, record: recordFile, takes };
  });
}
/**
 * Units whose kept take passed the machine checks and whose row is held out of the game's list for its words (the
 * lead's ruling B544 (5)), on this list by the lead's word (pipeline/sound/rest/listen-heldout.json; the lead's mail
 * B2359 (2), Dec 7, 2026: "It goes on the listen-first list beside the two units not met, with the words heard beside
 * the script's."). The words heard are read from the unit's own record, the word times' state from the cut's own data.
 */
export const HELD_OUT = "pipeline/sound/rest/listen-heldout.json";
export function heldOutUnits(base = root) {
  const file = path.join(base, HELD_OUT);
  if (!fs.existsSync(file)) return [];
  const lines = new Map(JSON.parse(fs.readFileSync(path.join(base, "script/lines.json"), "utf8")).map((l) => [l.id, l]));
  const items = JSON.parse(fs.readFileSync(path.join(base, "public/audio/manifest.json"), "utf8")).items ?? {};
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return JSON.parse(fs.readFileSync(file, "utf8")).units.map((u) => {
    const recordFile = `audio/records/talk.${u.unit}.md`;
    const record = fs.existsSync(path.join(base, recordFile)) ? fs.readFileSync(path.join(base, recordFile), "utf8") : "";
    const takes = record.split(/^(?=## Take )/m).filter((part) => part.startsWith("## Take ")).map((part) => {
      const wav = (part.match(/^- Scene kept: `([^`]+\.wav)`/m) ?? [])[1] ?? "";
      const bought = (part.match(/^## Take [^\n]*?\(bought ([^;)]+)/) ?? [])[1] ?? "";
      const sceneHeard = (part.match(/The scene as heard \(STATED by a tool\): "([^"]*)"/) ?? [])[1] ?? "";
      const heard = [];
      for (const id of u.rows) {
        const m = part.match(new RegExp(`${esc(id)}: the row "([^"]*)"; small\\.en heard "([^"]*)"; medium\\.en heard "([^"]*)"`));
        if (m) heard.push({ id, script: m[1], small: m[2], medium: m[3] });
      }
      return { file: wav, onDisk: wav !== "" && fs.existsSync(path.join(base, wav)), bought, sceneHeard, heard };
    });
    const rows = u.rows.map((id) => {
      const dataFile = path.join(base, "audio/voice/cuts", `${id}.json`);
      const cut = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, "utf8")) : null;
      const wav = `audio/voice/cuts/${id}.wav`;
      return { id, speaker: lines.get(id)?.speaker ?? "", script: lines.get(id)?.spoken ?? "", cut: wav, cutOnDisk: fs.existsSync(path.join(base, wav)), take: cut?.take ?? "", inTheList: items[id] !== undefined, timing: cut?.timing ? { passed: cut.timing.passed === true, state: cut.timing.state ?? "", why: cut.timing.why ?? "" } : null };
    });
    return { unit: u.unit, rows, by: u.by, record: recordFile, takes };
  });
}
/**
 * The rows the lead took out of the game's list by name (the lead's mail B4697 (3), Dec 8, 2026: "The take's file
 * stays in the tree, on the listen-first list for Brandon."), each with the measure of its cut. `samples`: a
 * cut's file to { samples, rate } or null.
 */
export function outRows(base = root, samples = samplesOf) {
  const rows = outOnTheLeadsWord((f) => (fs.existsSync(path.join(base, f)) ? fs.readFileSync(path.join(base, f), "utf8") : null));
  if (!rows.length) return [];
  const lines = new Map(JSON.parse(fs.readFileSync(path.join(base, "script/lines.json"), "utf8")).map((l) => [l.id, l]));
  const items = JSON.parse(fs.readFileSync(path.join(base, "public/audio/manifest.json"), "utf8")).items ?? {};
  return rows.map((r) => {
    const cut = `audio/voice/cuts/${r.id}.wav`;
    const s = fs.existsSync(path.join(base, cut)) ? samples(path.join(base, cut)) : null;
    return { id: r.id, speaker: lines.get(r.id)?.speaker ?? "", script: lines.get(r.id)?.text ?? "", take: r.take, by: r.by, why: r.why, cut, cutOnDisk: s !== null, inTheList: items[r.id] !== undefined, ear: r.ear ?? null, earOnDisk: r.ear ? fs.existsSync(path.join(base, r.ear)) : false, measure: s ? pitchedShare(s.mono ?? s.samples, s.rate) : null };
  });
}
/** The lines of the report for the rows out of the list on the lead's word. Never says how a row sounds. */
export const outLines = (rows) =>
  !rows.length
    ? []
    : [
        "## Out of the game's list on the lead's word: NOT MET by name, the cut kept for Brandon's ear",
        "",
        `Rows whose kept take the lead took out of the game's list by name (\`${BREATH9.out}\`). The cut and every take stay in the tree; the game treats the row as a stand-in. No level, speed or pitch was changed and no call is made for them without the lead's word. How each sounds is UNKNOWN until Brandon has heard it.`,
        "",
        ...rows.flatMap((r) => [
          `- \`${r.id}\` ${r.speaker}, the script "${r.script}"; the cut kept \`${r.cut}\`${r.cutOnDisk ? "" : " (NOT ON DISK)"}, of the take \`${r.take}\`; ${r.inTheList ? "IN THE GAME'S LIST" : "not in the game's list"}; ${r.by}`,
          `    - ${r.why}${r.measure ? `: ${pitchedWords(r.measure)}` : ""}`,
          ...(r.ear ? [`    - for his ear: \`${r.ear}\`${r.earOnDisk ? "" : " (NOT ON DISK)"}`] : []),
        ]),
        "",
      ];
/** The lines of the report for the units held out for their words. */
export const heldOutLines = (units) =>
  !units.length
    ? []
    : [
        "## Held out of the game's list for its words: the kept take passed its machine checks",
        "",
        `Units whose kept take passed the machine checks and whose row is held out of the game's list because the tool could not place its words (the lead's ruling B544 (5)); named here by the lead (\`${HELD_OUT}\`). Nothing of them ships and no third take is made; no bar is lowered and no script is changed to fit a take. The words heard are STATED by a tool (\`small.en\` and \`medium.en\`), read from the unit's own record; the word times' state is the forced aligner's, read from the cut's own data. Whether the voice says the words heard or the hearing writes them so is UNKNOWN: nobody in the build can hear.`,
        "",
        ...units.flatMap((u) => [
          `- \`${u.unit}\` (${u.rows.map((r) => `\`${r.id}\``).join(", ")}); ${u.by}; its record \`${u.record}\``,
          ...u.rows.map((r) => `    - \`${r.id}\` ${r.speaker}, the script "${r.script}"; the cut kept \`${r.cut}\`${r.cutOnDisk ? "" : " (NOT ON DISK)"}, of the take \`${r.take}\`; ${r.inTheList ? "IN THE GAME'S LIST" : "not in the game's list"}; its word times: ${r.timing ? `${r.timing.passed ? "passed" : r.timing.state}${r.timing.why ? `: ${r.timing.why}` : ""}` : "no data"}`),
          ...u.takes.flatMap((t, i) => [
            `    - ${i === 0 ? "the first take" : "the take again"}, bought ${t.bought}: \`${t.file}\`${t.onDisk ? "" : " (NOT ON DISK)"}; the scene as heard "${t.sceneHeard}"`,
            ...t.heard.map((h) => `        - \`${h.id}\`, the script "${h.script}"; small.en heard "${h.small}"; medium.en heard "${h.medium}"`),
          ]),
        ]),
        "",
      ];
/** The lines of the report for the units not met. */
export const notMetLines = (units) =>
  !units.length
    ? []
    : [
        "## Not met after the take again: not in the game's list, both takes kept",
        "",
        `Units whose first take and its one take again both missed a machine check (\`${NOT_MET}\`). Nothing of them ships and no third take is made; no bar is lowered and no script is changed to fit a take. The words heard are STATED by a tool (two hearings, \`small.en\` and \`medium.en\`), read from the unit's own record; a row of the unit that is not named under a take had no other word written there by both hearings. Whether the voice says the words heard or the hearing writes them so is UNKNOWN: nobody in the build can hear.`,
        "",
        ...units.flatMap((u) => [
          `- \`${u.unit}\` (${u.rows.map((r) => `\`${r}\``).join(", ")}); ${u.by}; its record \`${u.record}\``,
          ...u.takes.flatMap((t, i) => [
            `    - ${i === 0 ? "the first take" : "the take again"}, bought ${t.bought}: \`${t.file}\`${t.onDisk ? "" : " (NOT ON DISK)"}`,
            ...t.heard.map((h) => `        - \`${h.id}\` ${h.speaker}, the script "${h.script}"; small.en heard "${h.small}"; medium.en heard "${h.medium}"`),
          ]),
        ]),
        "",
      ];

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
  const notMet = notMetUnits();
  const heldOut = heldOutUnits();
  const out9 = outRows();
  // The reading of each wordless start that is asked about first: from the cut's own samples and its record.
  const readings = {};
  for (const a of ASK_FIRST.rows.filter((x) => x.wordlessStart)) {
    const f = path.join(root, "audio/voice/cuts", `${a.id}.json`);
    const ws = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")).timing : null;
    if (!ws?.wordlessStart) continue;
    const x = samplesOf(path.join(root, "audio/voice/cuts", `${a.id}.wav`));
    if (!x) continue;
    readings[a.id] = { ...spanReading(Float32Array.from(x.samples, (v) => v / 32768), x.rate, { start: ws.wordlessStart.start, end: ws.wordlessStart.end }, { start: ws.wordlessStart.end, end: ws.sound.to }), heard: ws.wordlessStart.heard };
  }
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
    ...askFirstLines(rows, readings),
    "## By reason",
    "",
    ...[...kinds].map(([k, ids]) => `- ${ids.length}: ${k}: ${ids.map((i) => `\`${i}\``).join(", ")}`),
    "",
    "## By row",
    "",
    ...rows.flatMap((r) => [`- \`${r.id}\` ${r.speaker}, "${r.spoken}" (${r.files.map((f) => `\`${f}\``).join(", ")})`, ...r.reasons.map((w) => `    - ${w}`)]),
    "",
    ...(also.length ? ["## Named by the lead, not of Job 3", "", `Rows made before Job 3 that the lead put on this list by name (\`${ALSO}\`).`, "", ...also.flatMap((r) => [`- \`${r.id}\` ${r.speaker}, "${r.spoken}" (${r.files.map((f) => `\`${f}\``).join(", ")}); ${r.by}`, ...r.reasons.map((w) => `    - ${w}`)]), ""] : []),
    ...notMetLines(notMet),
    ...heldOutLines(heldOut),
    ...outLines(out9),
  ].join("\n");
  if (process.argv.includes("--write")) {
    const dir = path.join(root, "pipeline/sound/reports");
    fs.writeFileSync(path.join(dir, "listen-first-job3.md"), out);
    fs.writeFileSync(path.join(dir, "listen-first-job3.json"), JSON.stringify({ rows: rows.length, withFile, first: ASK_FIRST.rows.filter((a) => rows.some((r) => r.id === a.id) && (!a.wordlessStart || readings[a.id])).map((a) => (readings[a.id] ? { ...a, reading: readings[a.id] } : a)), list: rows, also, notMet, heldOut, ...(out9.length ? { outOnTheLeadsWord: out9 } : {}) }, null, 2) + "\n");
    console.log(`Wrote pipeline/sound/reports/listen-first-job3.md and .json: ${rows.length} of ${withFile} rows${also.length ? `, and ${also.length} named by the lead that are not of Job 3` : ""}${notMet.length ? `, and ${notMet.length} units not met after the take again` : ""}${heldOut.length ? `, and ${heldOut.length} held out for their words` : ""}.`);
  } else console.log(out);
}
