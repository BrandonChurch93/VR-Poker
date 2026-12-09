// misses.mjs (the lead's B4155 (6), Dec 8, 2026): what the wordless stop-start check read on each of the ten takes
// bought of F1.01, F1.02, F1.05 and F1.17, and, beside them, the same read of every take ever bought alone of a row
// with no word (pipeline/sound/rest/first.json), sorted by the form of the words sent. Scratch (B3599); a print; no
// call; nothing written. Run from the clone's root: node pipeline/sound/scratch/look/mend/b4057/misses.mjs
// "heard" is the take's record: what faster-whisper small.en wrote (STATED by a tool; nobody in the build can hear).
import fs from "node:fs";
import path from "node:path";
import { decode } from "../../../../lib/files.mjs";
import { burstsOf, burstsWords } from "../../../../lib/noword.mjs";
const src = "audio/voice/source";
const db = (x) => (x > 0 ? 20 * Math.log10(x) : -120);
const levelOf = (mono, rate) => {
  const step = Math.round(rate * 0.01); let top = 0, peak = 0;
  for (let i = 0; i + step <= mono.length; i += step) { let s = 0; for (let k = i; k < i + step; k++) { s += mono[k] * mono[k]; peak = Math.max(peak, Math.abs(mono[k])); } top = Math.max(top, Math.sqrt(s / step)); }
  return { loudestSliceDb: db(top).toFixed(1), peakDb: db(peak).toFixed(1) };
};
const formOf = (text) => {
  const m = /^\[([^\]]*)\]\s*(.*)$/.exec(text); if (!m) return { form: "other", bracketWords: 0, after: text };
  const after = m[2].trim(); const bw = m[1].trim().split(/\s+/).length;
  if (/^\.+$/.test(after)) return { form: "A", bracketWords: bw, after };
  const tokens = after.replace(/\[[^\]]*\]/g, " ").trim().split(/\s+/).filter(Boolean);
  const letters = tokens.join("").replace(/[^A-Za-z]/g, "");
  return { form: tokens.length === 1 && letters.length <= 4 ? "B" : "C", bracketWords: bw, after };
};
const FORMS = { A: "A: a bracket and the filler \" ...\" (the kit's form for a row inside a scene)", B: "B: a bracket and ONE short syllable (Hm, Mm, Hah, Tsk, Huh, Ahem, Ugh)", C: "C: a bracket and a sound written out in repeated syllables (Hehehe, Hahaha, Hmhmhm)" };
const read = (stem) => {
  const rec = JSON.parse(fs.readFileSync(path.join(src, `${stem}.json`), "utf8"));
  const wav = path.join(src, `${stem}.wav`);
  if (!fs.existsSync(wav)) return null;
  const d = decode(wav); const b = burstsOf(d.mono, d.rate);
  const text = rec.inputs[0].text;
  return { stem, when: rec.when, text, settings: rec.history?.settings ?? null, heard: rec.wordsHeard?.scene ?? null, seconds: d.mono.length / d.rate, b, ...levelOf(d.mono, d.rate), ...formOf(text) };
};
const line = (t) => `${t.stem} (${t.when}) | sent "${t.text}" | settings ${t.settings ? JSON.stringify(t.settings) : "none on the record"} | heard by small.en: "${(t.heard ?? "").length > 60 ? `${t.heard.slice(0, 60)}... (${t.heard.length} letters)` : t.heard}" | ${t.seconds.toFixed(3)} s | ${burstsWords(t.b)} | loudest 10 ms slice ${t.loudestSliceDb} dB, peak ${t.peakDb} dB | ${t.b.stopStart.named ? `NAMED by ${t.b.stopStart.why.join("; ")}` : "not named"}`;
const stems = (id) => fs.readdirSync(src).filter((f) => f.startsWith(`${id}.take1`) && f.endsWith(".json")).map((f) => f.slice(0, -5)).sort();
console.log("THE TEN TAKES of F1.01, F1.02, F1.05, F1.17, each whole as it came, MEASURED now by the check's own counter (burstsOf, lib/noword.mjs):");
const ten = ["F1.01", "F1.02", "F1.05", "F1.17"].flatMap(stems).map(read);
for (const t of ten) console.log(`  form ${t.form} | ${line(t)}`);
const first = JSON.parse(fs.readFileSync("pipeline/sound/rest/first.json", "utf8"));
const ids = [...new Set([...first.rows.map((r) => r.id), "F1.01", "F1.02", "F1.17", "D2.r04"])];
const all = ids.flatMap(stems).map(read).filter(Boolean);
console.log(`\nEVERY TAKE BOUGHT ALONE of a row with no word (${ids.length} rows, ${all.length} takes with a wav on this disk), whole as it came, by the form of the words sent:`);
for (const f of Object.keys(FORMS)) {
  const ts = all.filter((t) => t.form === f); const ok = ts.filter((t) => !t.b.stopStart.named);
  console.log(`\n${FORMS[f]}: ${ts.length} takes, ${ok.length} not named, ${ts.length - ok.length} named.`);
  const oneBurst = ts.filter((t) => t.b.count === 1).length, two = ts.filter((t) => t.b.count === 2).length;
  console.log(`  of them ${oneBurst} came as one burst, ${two} as two bursts, ${ts.length - oneBurst - two} as three or more.`);
  for (const t of ts) console.log(`  ${t.stem} | "${t.text}" | ${t.seconds.toFixed(2)} s | ${burstsWords(t.b)} | ${t.b.stopStart.named ? `NAMED (${t.b.stopStart.by.join(", ")})` : "not named"}`);
}
const clause = all.filter((t) => t.bracketWords >= 4);
console.log(`\nBRACKETS of four words or more: ${clause.length} takes, ${clause.filter((t) => t.b.stopStart.named).length} named. Brackets of one or two words: ${all.filter((t) => t.bracketWords <= 2).length} takes, ${all.filter((t) => t.bracketWords <= 2 && t.b.stopStart.named).length} named.`);
console.log(`SETTINGS on the records: ${JSON.stringify([...new Set(all.map((t) => JSON.stringify(t.settings)))])}. No take was sent with any other setting, so what another setting does is UNKNOWN.`);
