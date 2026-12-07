// Every silence the timing check finds inside one word, over every shipped voice file (the lead's mail B1200 (a),
// Dec 5, 2026). No call. Reads: public/audio/manifest.json (the shipped rows), audio/voice/cuts/<id>.wav and .json,
// audio/records/aligned.json (the forced aligner's kept answer for each file). Writes JSON to the path given.
//   node pipeline/sound/inword.mjs pipeline/sound/reports/inword-silences.json
// A silence is a stretch between two sounding runs of the file (slices of 0.01 s within 40 dB of its peak, MEASURED).
// It is counted for a word when it lies wholly inside the word, from the word's first letter to its last. The
// letters on both sides are read twice: by the aligner's own letters (kept for every file, used or refused, so not
// cut off at the tolerance) and by the shipped letters. Letters are a tool's (STATED).
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { soundOfFile } from "./timing.mjs";
import { TIMING } from "./lib/retime.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const out = process.argv[2];
const manifest = JSON.parse(fs.readFileSync(path.join(root, "public/audio/manifest.json"), "utf8"));
const aligned = JSON.parse(fs.readFileSync(path.join(root, "audio/records/aligned.json"), "utf8")).files;
const byFile = new Map();
for (const [k, v] of Object.entries(aligned)) byFile.set(k.split(":")[0], [...(byFile.get(k.split(":")[0]) ?? []), v]);
const r3 = (x) => Math.round(x * 1000) / 1000;
const isLetter = (c) => /[A-Za-z]/.test(c);
const STOPS = new Set(["t", "k", "p", "d", "g", "b"]);

/** The sound a letter of a word most likely starts, by its spelling alone: "ch", a stop letter, a hard c or q, or the letter. */
const soundAt = (letters, i) => {
  const c = letters[i].c.toLowerCase();
  const next = (letters[i + 1]?.c ?? "").toLowerCase();
  if (c === "c" && next === "h") return { as: "ch", group: "stop" };
  if (STOPS.has(c)) return { as: c, group: "stop" };
  if (c === "q" || (c === "c" && !"eiyh".includes(next || "-"))) return { as: `${c} (a k by its spelling)`, group: "hard c or q" };
  return { as: c, group: "other" };
};

/** The silences of `sound` that touch the word: each with its length inside the word, and the letters on both sides. */
const silencesOf = (word, letters, sound) => {
  const found = [];
  const runs = sound.runs ?? [];
  for (let i = 0; i + 1 < runs.length; i++) {
    const g0 = runs[i][1];
    const g1 = runs[i + 1][0];
    const lo = Math.max(word.start, g0);
    const hi = Math.min(word.end, g1);
    if (hi - lo < 0.01 - 1e-9) continue;
    const mid = (lo + hi) / 2;
    let b = -1;
    for (let k = 0; k < letters.length; k++) if ((letters[k].start + letters[k].end) / 2 <= mid) b = k;
    const a = b + 1 < letters.length ? b + 1 : -1;
    const after = a >= 0 ? soundAt(letters, a) : null;
    found.push({
      w: word.w, from: r3(lo), to: r3(hi), seconds: r3(hi - lo), wholeSilence: r3(g1 - g0),
      whollyInside: g0 >= word.start - 1e-9 && g1 <= word.end + 1e-9,
      before: b >= 0 ? letters[b].c : null, after: a >= 0 ? letters[a].c : null,
      afterAs: after?.as ?? null,
      // The groups: the letter after the silence starts a stop (the lead's list: t, k, p, d, g, b, ch); or is a hard c
      // or a q; or the letter BEFORE it is a stop letter and the one after is not (the aligner's mark for a stop
      // often stands before its closure: "Trips" p | s); or neither.
      group: b < 0 || a < 0 ? "at the word's edge" : after.group !== "other" ? after.group : soundAt(letters, b).group !== "other" ? "after a stop letter" : "other",
      burstAfter: a >= 0 ? r3(letters[a].start - hi) : null,
    });
  }
  return found;
};

/** The words of a row's shipped characters, each with its letters. */
const shippedWords = (characters) => {
  const words = [];
  let cur = null;
  for (const ch of characters) {
    if (/\s/.test(ch.c)) { cur = null; continue; }
    if (!cur) { cur = { w: "", start: ch.start, end: ch.end, letters: [] }; words.push(cur); }
    cur.w += ch.c;
    if (isLetter(ch.c)) cur.letters.push({ c: ch.c, start: ch.start, end: ch.end });
  }
  // A word runs from its first letter's start to its last letter's end: a mark has no length and is no part of it.
  return words.filter((w) => w.letters.length).map((w) => ({ ...w, start: w.letters[0].start, end: w.letters.at(-1).end }));
};

const rows = [];
const shippedIds = Object.entries(manifest.items).filter(([, item]) => item.kind === "line").map(([id]) => id);
// The cuts on disk that do not ship (held out, or not kept) are read as well and marked: a row over the tolerance
// could not ship, so the shipped files alone are cut off at the tolerance.
const cutsDir = path.join(root, "audio/voice/cuts");
const others = fs.readdirSync(cutsDir).filter((x) => x.endsWith(".json")).map((x) => x.slice(0, -5)).filter((id) => !shippedIds.includes(id) && fs.existsSync(path.join(cutsDir, `${id}.wav`)));
for (const id of [...shippedIds, ...others]) {
  // The check runs on the cut as it was cut (audio/voice/cuts/<id>.wav); a levelled copy differs by its gain alone.
  const wav = path.join(root, "audio/voice/cuts", `${id}.wav`);
  const cut = JSON.parse(fs.readFileSync(wav.replace(/\.wav$/, ".json"), "utf8"));
  if (cut.kind !== "line") continue;
  const sound = soundOfFile(wav);
  const sha = createHash("sha256").update(fs.readFileSync(wav)).digest("hex");
  const tool = (byFile.get(sha) ?? []).at(-1) ?? null;
  const shipped = shippedWords(cut.characters ?? []).flatMap((w) => silencesOf(w, w.letters, sound));
  const byTool = (tool?.words ?? []).flatMap((w) => silencesOf(w, (w.letters ?? []).filter((l) => isLetter(l.c)), sound));
  rows.push({ id, ships: shippedIds.includes(id), speaker: cut.speaker, seconds: sound.seconds, passed: cut.timing?.passed ?? null, state: cut.timing?.state ?? null, by: cut.timing?.by ?? null, toolAnswers: (byFile.get(sha) ?? []).length, shipped, byTool });
}
fs.writeFileSync(out, JSON.stringify({ rule: `slices of 0.01 s within ${TIMING.silenceDbUnderPeak} dB of the file's peak are sound; the tolerance of the check is ${TIMING.toleranceSeconds} s`, rows }, null, 1));
console.log(rows.length, "rows;", rows.reduce((n, r) => n + r.shipped.length, 0), "silences by the shipped letters;", rows.reduce((n, r) => n + r.byTool.length, 0), "by the aligner's letters;", rows.filter((r) => !r.toolAnswers).length, "rows with no kept answer of the aligner");
