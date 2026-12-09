// The lead's B4155 (6), Dec 8, 2026: the words I would send for the first rows to be bought, checked before they go
// to the lead. No call, no credit, no key; nothing is written into pipeline/sound/rest/first.json by this tool.
// For each string: is it already in first.json or in any take's record (a string is never sent twice), and is what
// stands outside its bracket a sound and no word by the check's own isNoWord (lib/noword.mjs) and the config's list.
// Credits: Math.round(0.44 x characters), which gives the ledger's charge on every eleven_v4 call of 60 characters
// or fewer (275 calls, MEASURED Dec 8, 2026); a reckoning, not a price the service has stated.
// Run from the clone's root: node pipeline/sound/scratch/look/mend/b4057/words.mjs
import fs from "node:fs";
const { isNoWord } = await import(process.cwd() + "/pipeline/sound/lib/noword.mjs");
const syl = JSON.parse(fs.readFileSync("config/showcase.json", "utf8")).elevenlabs.checks.sameWords.wordless.syllables;
const first = fs.readFileSync("pipeline/sound/rest/first.json", "utf8");
const recs = fs.readdirSync("audio/voice/source").filter((f) => f.endsWith(".json")).map((f) => fs.readFileSync("audio/voice/source/" + f, "utf8")).join("\n");
const ROWS = [
  ["F1.05", "Sal", "[chuckles] Hmhm.", "[low] Hmhmhm."],
  ["F1.06", "Sal", "[pained] Ugh.", "[sour] Ugh."],
  ["F1.08", "Sal", "[tired] Ahh.", "[weary] Ahh."],
  ["F1.15", "Sal", "[tuneless] Hmmhmmhmm.", "[idle] Hmmhmmhmm."],
  ["F1.16", "Sal", "[strained] Mm.", "[strained] Ugh."],
  ["F1.40", "Donnie", "[cheerful] Hmmhmmhmmhmm.", "[easy] Hmmhmmhmmhmm."],
  ["F1.45", "Donnie", "[happy] Ahh.", "[content] Ahh."],
];
const seen = new Set();
const sum = { "first take": 0, "a take again": 0 };
for (const [id, man, a, b] of ROWS) for (const [which, s] of [["first take", a], ["a take again", b]]) {
  const inner = JSON.stringify(s).slice(1, -1);
  const out = s.replace(/^\[[^\]]*\]\s*/, "");
  const twice = seen.has(s); seen.add(s); sum[which] += Math.round(0.44 * s.length);
  console.log(`${id} | ${man} | ${which} | ${JSON.stringify(s)} | ${s.length} characters, reckoned ${Math.round(0.44 * s.length)} credits | in first.json: ${first.includes(inner) ? "YES" : "no"} | in a take's record: ${recs.includes(inner) ? "YES" : "no"} | twice in this list: ${twice ? "YES" : "no"} | outside the bracket "${out}": ${isNoWord(out, syl) ? "a sound, no word (isNoWord)" : "NOT a sound by isNoWord"}`);
}
console.log(`SUM reckoned: the seven first takes ${sum["first take"]} credits; every take again ${sum["a take again"]}; both ${sum["first take"] + sum["a take again"]}.`);
