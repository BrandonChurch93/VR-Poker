const T = "/tmp/look/heads";
const { heardAsToolWords, fitToSound, toolFault, TIMING } = await import(`${T}/pipeline/sound/lib/retime.mjs`);
const { soundOfFile, cameOf } = await import(`${T}/pipeline/sound/timing.mjs`);
const { sameWords } = await import(`${T}/pipeline/sound/hear.mjs`);
const { wordsOf } = await import(`${T}/pipeline/sound/lib/words.mjs`);
import fs from "node:fs";
const { same } = sameWords();
const sameWord = (a, b) => JSON.stringify(wordsOf(a, same)) === JSON.stringify(wordsOf(b, same));
const cut = JSON.parse(fs.readFileSync(`${T}/audio/voice/cuts/A3.16.json`, "utf8"));
const sound = soundOfFile(`${T}/audio/voice/cuts/A3.16.wav`);
const as = heardAsToolWords(cameOf(cut), [{ w: "40", start: 0, end: 0.56 }, { w: "to", start: 0.56, end: 1.14 }, { w: "you.", start: 1.14, end: 1.4 }], sameWord, []);
console.log("one for one:", !!as, "sameWord(Forty,40):", sameWord("Forty", "40"));
if (as) { const f = fitToSound(as, sound, TIMING); console.log("fault:", toolFault({ words: f.words }, 3, sound, TIMING)); }
// the same with "to" started after the silence it spans
if (as) { const as2 = heardAsToolWords(cameOf(cut), [{ w: "40", start: 0, end: 0.56 }, { w: "to", start: 0.89, end: 1.14 }, { w: "you.", start: 1.14, end: 1.4 }], sameWord, []); const f = fitToSound(as2, sound, TIMING); console.log("fault with to from 0.89:", toolFault({ words: f.words }, 3, sound, TIMING)); }
