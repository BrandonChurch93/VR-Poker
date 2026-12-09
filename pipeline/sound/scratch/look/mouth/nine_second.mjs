// Trial only, writes nothing in the clone: the second way (the hearings kept in audio/records/words-heard.json)
// tried on the 9 rows the aligner could not place, with the gate on the count of words opened for the trial.
import fs from "node:fs"; import path from "node:path"; import { createHash } from "node:crypto";
const R = "/home/user/workspace/VR-Poker";
const T = await import(`${R}/pipeline/sound/timing.mjs`);
const RT = await import(`${R}/pipeline/sound/lib/retime.mjs`);
const H = await import(`${R}/pipeline/sound/hear.mjs`);
const { wordsOf } = await import(`${R}/pipeline/sound/lib/words.mjs`);
const ids = "A3.16 A9.11 A9.20 A10.30 A13.06 B6.04 C11.06 D1.17 D1.157".split(" ");
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const heard = H.readData().heard ?? {};
const { same, wordless } = H.sameWords();
const sameWord = (a, b) => JSON.stringify(wordsOf(a, same)) === JSON.stringify(wordsOf(b, same));
const data = T.readAligned();
const out = [];
for (const id of ids) {
  const cut = JSON.parse(fs.readFileSync(`${R}/audio/voice/cuts/${id}.json`, "utf8"));
  const wav = `${R}/audio/voice/cuts/${id}.wav`;
  const came = T.cameOf(cut);
  const words = RT.wordsOfTiming(came).map((w) => w.w);
  const answers = T.alignFiles([{ wav, words: came.length ? undefined : [] }].filter(() => false), data, { run: false });
  const sound = T.soundOfFile(wav);
  const hearings = H.MODELS.map((m) => heard[`${sha(wav)}:${m}`]).filter((h) => h && Array.isArray(h.words)).map((h) => ({ model: h.model, words: h.words }));
  // the aligner's kept answer, found as timing.mjs finds it
  const rows = T.timeCuts({ ids: [id], write: false, run: false, data });
  const aligned = rows[0]?.aligned ?? null;
  const before = RT.timeRow({ kind: cut.kind, characters: came }, aligned, sound, RT.TIMING, null);
  const keep = RT.SECOND_WAY.moreWordsThan; RT.SECOND_WAY.moreWordsThan = 0;
  const after = RT.timeRow({ kind: cut.kind, characters: came }, aligned, sound, RT.TIMING, { hearings, sameWord, syllables: [] });
  RT.SECOND_WAY.moreWordsThan = keep;
  out.push({ id, speaker: cut.speaker, seconds: cut.seconds, words, sound: { from: sound.from, to: sound.to }, alignedKept: Boolean(aligned), hearings: hearings.map((h) => ({ model: h.model, words: h.words.map((w) => [w.w, w.start, w.end, w.p]) })), before: { passed: before.passed, state: before.state, why: before.why, wordTimes: before.wordTimes }, after: { passed: after.passed, state: after.state, by: after.by, wordTimes: after.wordTimes, moved: after.moved } });
}
fs.writeFileSync("/tmp/look/mouth/nine_second.json", JSON.stringify(out, null, 1));
for (const o of out) {
  console.log(`${o.id} ${o.speaker} ${o.seconds}s aligned kept:${o.alignedKept} | before: ${o.before.state} | after: passed=${o.after.passed} ${o.after.state} ${o.after.by ?? ""}`);
  for (const h of o.hearings) console.log(`   heard ${h.model}: ${h.words.map((w) => `${w[0]}[${w[1]}-${w[2]}]`).join(" ")}`);
  console.log(`   service: ${o.before.wordTimes.map((w) => `${w.w}[${w.start}-${w.end}]`).join(" ")}`);
  if (o.after.passed) console.log(`   placed : ${o.after.wordTimes.map((w) => `${w.w}[${w.start}-${w.end}]`).join(" ")}`);
}
