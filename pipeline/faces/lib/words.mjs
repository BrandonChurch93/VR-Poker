// The words of a row and the sounds of each word (kit/14-FACES.md, section 5, the mouth).
// The sounds come from the pinned pronouncing dictionary (in .tools/, never committed, never shipped)
// and from a short hand-written list for the words it lacks. A word with no sounds stops the bake:
// nothing is guessed.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const DICT = {
  url: "https://raw.githubusercontent.com/cmusphinx/cmudict/74790861f652b15e4ac49015a90074ad62a27690/cmudict.dict",
  sha256: "81917843c7f44ce2b094ac63873c2c7a4cf802040792c455ba3ca406891c3d22",
  file: ".tools/faces/cmudict.dict",
};

export function loadDictionary(root = ".") {
  const file = path.join(root, DICT.file);
  if (!fs.existsSync(file)) throw new Error(`the pronouncing dictionary is not at ${DICT.file}; run: npm run faces -- fetch`);
  const text = fs.readFileSync(file);
  const sha = crypto.createHash("sha256").update(text).digest("hex");
  if (sha !== DICT.sha256) throw new Error(`${DICT.file} is not the pinned dictionary (sha256 ${sha})`);
  const map = new Map();
  for (const line of text.toString("utf8").split("\n")) {
    const clean = line.split("#")[0].trim();
    if (!clean) continue;
    const [word, ...sounds] = clean.split(/\s+/);
    if (word.includes("(")) continue; // second and later ways of saying a word: the first is used
    map.set(word, sounds);
  }
  return map;
}

/** Split a row's spoken text into words, each with where its letters sit in the text. */
export function wordsOf(spoken) {
  const out = [];
  const re = /[\p{L}\p{N}']+(?:-[\p{L}\p{N}']+)*/gu;
  let m;
  while ((m = re.exec(spoken))) {
    const text = m[0], at = m.index;
    if (!/[\p{L}\p{N}]/u.test(text)) continue;
    if (!text.includes("-")) { out.push({ text, at, end: at + text.length }); continue; }
    // A stutter: single letters joined by hyphens to a word that starts with the same letter ("W-w-what").
    const parts = text.split("-");
    const last = parts[parts.length - 1];
    const singles = parts.slice(0, -1);
    if (singles.every((p) => p.length === 1 && p.toLowerCase() === last[0].toLowerCase()) && last.length > 1) {
      out.push({ text, at, end: at + text.length, stutter: singles.length, word: last });
      continue;
    }
    out.push({ text, at, end: at + text.length, hyphenated: true });
  }
  return out;
}

const VOICELESS = new Set(["P", "T", "K", "F", "TH"]);
const HISSING = new Set(["S", "Z", "SH", "ZH", "CH", "JH"]);
const bare = (sound) => sound.replace(/[0-9]/g, "");

/** The sounds of one written word. `own` is the hand-written list: { words: {..}, rows: { id: {..} } }. */
export function soundsOf(written, rowId, dict, own) {
  const w = written.toLowerCase().replace(/’/g, "'");
  const rowOwn = own.rows && own.rows[rowId] && own.rows[rowId][w];
  if (rowOwn) return { sounds: rowOwn.split(" "), from: "own list, this row" };
  if (own.words && own.words[w]) return { sounds: own.words[w].split(" "), from: "own list" };
  const tries = [w, w.replace(/'$/, ""), w.replace(/^'/, ""), w.replace(/^'|'$/g, "")];
  for (const t of tries) if (dict.has(t)) return { sounds: dict.get(t), from: t === w ? "dictionary" : `dictionary, as ${t}` };
  // Rule: a word with 's takes the word's sounds and one more.
  if (/'s$/.test(w) && dict.has(w.slice(0, -2))) {
    const base = dict.get(w.slice(0, -2));
    const last = bare(base[base.length - 1]);
    const add = HISSING.has(last) ? ["IH0", "Z"] : VOICELESS.has(last) ? ["S"] : ["Z"];
    return { sounds: [...base, ...add], from: "rule for 's" };
  }
  // Rule: a dropped g ("talkin'") is the full word with N for NG.
  if (/in'$/.test(w) && dict.has(w.slice(0, -1) + "g")) {
    const base = [...dict.get(w.slice(0, -1) + "g")];
    if (bare(base[base.length - 1]) === "NG") base[base.length - 1] = "N";
    return { sounds: base, from: "rule for a dropped g" };
  }
  return null;
}

/** Every word of a row with its sounds. Throws, naming the word, if one has none. */
export function pronounce(row, dict, own) {
  const list = [];
  for (const word of wordsOf(row.spoken || "")) {
    if (word.stutter) {
      const p = soundsOf(word.word, row.id, dict, own);
      if (!p) throw new Error(`row ${row.id}: no sounds for "${word.word}"; add it to pipeline/faces/own_words.json`);
      // The mouth makes the word's first sound once for each single letter, then says the word.
      list.push({ ...word, sounds: p.sounds, from: p.from + ", stutter", repeats: word.stutter, first: p.sounds[0] });
      continue;
    }
    let p = soundsOf(word.text, row.id, dict, own);
    if (!p && word.hyphenated) {
      const parts = word.text.split("-").map((t) => soundsOf(t, row.id, dict, own));
      if (parts.every(Boolean)) p = { sounds: parts.flatMap((x) => x.sounds), from: "dictionary, by its parts" };
    }
    if (!p) throw new Error(`row ${row.id}: no sounds for "${word.text}"; add it to pipeline/faces/own_words.json`);
    list.push({ ...word, sounds: p.sounds, from: p.from });
  }
  return list;
}
