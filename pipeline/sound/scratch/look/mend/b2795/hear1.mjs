const root = "/home/user/workspace/VR-Poker";
const { hearFiles, readData, sameWords } = await import(`file://${root}/pipeline/sound/hear.mjs`);
const { hearing } = await import(`file://${root}/pipeline/sound/lib/words.mjs`);
const { isLaughToken } = await import(`file://${root}/pipeline/sound/lib/laugh.mjs`);
const fs = await import("node:fs");
const data = readData();
const { same, wordless } = sameWords();
const row = JSON.parse(fs.readFileSync(`${root}/script/lines.json`, "utf8")).find((l) => l.id === "F1.17");
console.log("row", JSON.stringify({ id: row.id, kind: row.kind, text: row.text, spoken: row.spoken, tag: row.tag, sound_lead: row.sound_lead }));
console.log("wordless lists", JSON.stringify(wordless));
for (const stem of ["F1.17.take1", "F1.17.take1.remake"]) {
  const f = `/tmp/look/mend/b2795/${stem}/F1.17.wav`;
  const h = hearFiles([f], "small.en", data).get(f);
  const pieces = String(h.text ?? "").split(/\s+/).map((w) => (isLaughToken(w.replace(/[^\p{L}]/gu, "")) ? w.replace(/[^\p{L}]/gu, "").toLowerCase() : w));
  const written = pieces.filter((w) => isLaughToken(w) && /^[a-z]+$/.test(w));
  const v = hearing({ spoken: "", heard: pieces.join(" "), wordless: true, before: "", after: "", direction: row.tag ?? "", same, syllables: written.length ? [...wordless.syllables, ...written] : wordless.syllables });
  console.log(stem, JSON.stringify({ heard: h.text, words: h.words, verdict: v }));
}
