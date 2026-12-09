import { readFileSync } from "node:fs";
import { laughWords } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/laugh.mjs";
const config = JSON.parse(readFileSync("config/showcase.json", "utf8"));
const w = config.elevenlabs.checks.sameWords.wordless;
console.log(JSON.stringify(w).slice(0, 900));
for (const t of ["Hahahahahahaha!", "Ahahahaha!", "Ha-ha-ha-ha-ha!", "Ah ha ha ha ha", "Hahahahahahahahahaha", "Bahahaha", "Aha ha ha", "Ha ha ha ha, oh", "Heh heh heh heh", "Hehehehe", "Oh ho ho ho", "Mwahaha", "Hah hah hah"]) {
  const r = laughWords([{ model: "a", text: t }, { model: "b", text: t }], { direction: "[x]", before: "That is now a three-dollar whiskey with a free peanut.", cutAway: "", same: [], syllables: w.syllables });
  console.log(t, "=>", r.pass, r.each[0].words);
}
