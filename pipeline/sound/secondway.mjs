// The second way of the lead's ruling B544 (5), shown step by step for the rows named: what each kept hearing wrote
// on the cut file (audio/records/words-heard.json; nothing is heard here and nothing is written to a cut), whether
// its words are the row's one for one, where they lie after the fit to the sound, and the check's answer. No call.
//   node pipeline/sound/secondway.mjs <out.json> <id> [<id> ...]
// Written for the lead's mail B1214 (2), Dec 5, 2026: B3.05 on the road D1.07 took.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";
import { timeCuts } from "./timing.mjs";
import { TIMING, toolFault, fitToSound, heardAsToolWords, wordsOfTiming, mayHaveWordlessStart, SECOND_WAY } from "./lib/retime.mjs";
import { readData, sameWords, MODELS, TOOL } from "./hear.mjs";
import { wordsOf } from "./lib/words.mjs";
const out = { tool: TOOL, models: MODELS, rule: SECOND_WAY.rule, toleranceSeconds: TIMING.toleranceSeconds, rows: {} };
process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."));
const heard = readData().heard ?? {};
const { same, wordless } = sameWords();
const sameWord = (a, b) => JSON.stringify(wordsOf(a, same)) === JSON.stringify(wordsOf(b, same));
const leadRows = new Set(JSON.parse(fs.readFileSync("script/lines.json", "utf8")).filter((l) => l.sound_lead).map((l) => l.id));
const r3 = (x) => Math.round(x * 1000) / 1000;
for (const id of process.argv.slice(3)) {
  const r = timeCuts({ ids: [id], write: false, run: false })[0];
  const v = r.verdict;
  const sha = crypto.createHash("sha256").update(fs.readFileSync(r.wav)).digest("hex");
  const cameWords = wordsOfTiming(r.came);
  const syl = mayHaveWordlessStart(id, leadRows) ? wordless.syllables : [];
  const o = { sha256: sha, words: cameWords.map((w) => w.w), soundRuns: r.sound.runs, onTheWordlessStartList: syl.length > 0, verdict: { passed: v.passed, state: v.state, by: v.by, why: v.why, wordlessStart: v.wordlessStart ?? null, secondWay: v.secondWay ?? null }, hearings: [] };
  for (const m of MODELS) {
    const h = heard[`${sha}:${m}`];
    if (!h) { o.hearings.push({ model: m, kept: false }); continue; }
    const e = { model: m, text: h.text ?? null, words: h.words.map((w) => ({ w: w.w, start: r3(w.start), end: r3(w.end) })) };
    const pairs = cameWords.map((w, i) => ({ row: w.w, heard: h.words[i]?.w ?? null, same: h.words[i] ? sameWord(w.w, String(h.words[i].w)) : false }));
    e.wordsNotTheSame = h.words.length === cameWords.length ? pairs.filter((p) => !p.same) : `the hearing wrote ${h.words.length} words, the row has ${cameWords.length}`;
    const as = heardAsToolWords(r.came, h.words, sameWord, syl);
    e.oneForOne = Boolean(as);
    if (as) { const f = fitToSound(as, r.sound, TIMING); e.fitted = f.words.map((w) => ({ w: w.w, start: r3(w.start), end: r3(w.end) })); e.trimmed = f.trimmed; e.fault = toolFault({ words: f.words }, cameWords.length, r.sound, TIMING); e.places = !e.fault; } else e.places = false;
    o.hearings.push(e);
  }
  out.rows[id] = o;
}
const outFile = path.resolve(process.argv[2]); // a relative path is read from the repo's root
fs.writeFileSync(outFile, JSON.stringify(out, null, 1) + "\n");
for (const [id, o] of Object.entries(out.rows)) { console.log(id, o.verdict.state, "| list:", o.onTheWordlessStartList); for (const h of o.hearings) console.log("  ", h.model, h.kept === false ? "no kept hearing" : JSON.stringify({ text: h.text, notSame: h.wordsNotTheSame, oneForOne: h.oneForOne, fault: h.fault, trimmed: h.trimmed, fitted: (h.fitted ?? []).map((w) => `${w.w} ${w.start}-${w.end}`).join(" | ") })); }
