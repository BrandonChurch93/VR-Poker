import fs from "node:fs";
import { aloneFaults } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/noword.mjs";
import { takeTexts } from "/home/user/workspace/VR-Poker/pipeline/sound/restplan.mjs";
const config = JSON.parse(fs.readFileSync("config/showcase.json", "utf8"));
const syl = config.elevenlabs.checks.sameWords.wordless.syllables;
const file = JSON.parse(fs.readFileSync("pipeline/sound/rest/first.json", "utf8"));
const rows = [
  ["F1.14", "Sal", "one", "[satisfied] Ahh.", "[pleased] Ahh."],
  ["F1.10", "Sal", "a run", "[gruff] Ahem.", "[solemn] Ahem."],
  ["F1.11", "Sal", "a run", "[hoarse] Ahem.", "[wheezy] Ahem."],
  ["F1.38", "Donnie", "one", "[impressed] Whew.", "[awed] Whew."],
  ["F1.42", "Donnie", "one", "[startled] Ah.", "[shocked] Hah."],
  ["F1.43", "Donnie", "one", "[dismissive] Pfft.", "[scornful] Pfft."],
  ["F1.41", "Donnie", "one", "[muffled] Ugh.", "[defeated] Ugh."],
  ["F1.46", "Donnie", "one", "[sleepy] Ahh.", "[drowsy] Ahh."],
  ["F1.07", "Sal", "one", "[loud] Bah.", "[disgusted] Bah."],
  ["F1.09", "Sal", "one", "[amused] Ohh.", "[gloating] Ohh."],
  ["F1.36", "Donnie", "one", "[awed] Ohhh.", "[hushed] Ohhh."],
  ["F1.37", "Donnie", "one", "[wincing] Ooh.", "[pained] Ooh."],
  ["F1.12", "Sal", "one", "[slow] Phew.", "[heavy] Phew."],
  ["F1.13", "Sal", "a run", "[quick] Pfftpfftpfft.", "[nervous] Pfftpfftpfft."],
];
const have = new Set(file.rows.map((r) => r.id));
for (const [id, man, sound, sentAs, again] of rows) { if (have.has(id)) { console.log("ALREADY A ROW", id); continue; } file.rows.push({ id, man, sound, sentAs, again }); file.aloneRule.rows.push(id); }
const faults = aloneFaults(file, takeTexts(), syl);
const R = (s) => Math.round(0.44 * s.length);
let one = 0, two = 0;
for (const [id, man, sound, sentAs, again] of rows) { const f = faults.filter((x) => x.startsWith(id)); one += R(sentAs); two += R(sentAs) + R(again); console.log(`${id} | ${man} | ${sound} | ${sentAs} (${sentAs.length} ch, ${R(sentAs)}) | ${again} (${again.length} ch, ${R(again)}) | ${f.length ? f.map((x) => x.replace(/^.*?: /, "")).join(" ;; ") : "no fault"}`); }
console.log("sum one take each", one, "with every take again", two);
