// Scratch, never committed: what the second way and the envelope's runs would say of the three NOT MET rows. Reads only.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
const T = "/tmp/look/heads";
const { timeRow, soundOfFile, cameOf, alignFiles, readAligned } = await import(`${T}/pipeline/sound/timing.mjs`);
const { readData, sameWords, MODELS } = await import(`${T}/pipeline/sound/hear.mjs`);
const { wordsOf } = await import(`${T}/pipeline/sound/lib/words.mjs`);
const { TIMING, silenceInside } = await import(`${T}/pipeline/sound/lib/retime.mjs`);
const heard = readData().heard ?? {};
const { same } = sameWords();
const sameWord = (a, b) => JSON.stringify(wordsOf(a, same)) === JSON.stringify(wordsOf(b, same));
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const textWords = (characters) => characters.map((c) => c.c).join("").split(/\s+/).filter(Boolean);
for (const id of ["A3.16", "A10.30", "D1.157"]) {
  const wav = path.join(T, "audio/voice/cuts", `${id}.wav`);
  const cut = JSON.parse(fs.readFileSync(path.join(T, "audio/voice/cuts", `${id}.json`), "utf8"));
  const came = cameOf(cut);
  const sound = soundOfFile(wav);
  const aligned = alignFiles([{ wav, words: textWords(came) }], readAligned(), { run: false }).get(wav);
  const hearings = MODELS.map((m) => heard[`${sha(wav)}:${m}`]).filter((h) => h && Array.isArray(h.words)).map((h) => ({ model: h.model, words: h.words }));
  const v = timeRow({ kind: "line", characters: came }, aligned, sound, TIMING, { named: true, rule: "TRIAL", hearings, sameWord, syllables: [] });
  console.log(JSON.stringify({ id, seconds: sound.seconds, runs: sound.runs, silences: sound.runs.slice(1).map((r, i) => Math.round((r[0] - sound.runs[i][1]) * 1000) / 1000), aligner: (aligned?.words ?? []).map((w) => [w.w, w.start, w.end, w.score]), asNamed: { passed: v.passed, state: v.state, by: v.by, why: v.why, wordTimes: v.wordTimes, secondWay: v.secondWay } }));
}
