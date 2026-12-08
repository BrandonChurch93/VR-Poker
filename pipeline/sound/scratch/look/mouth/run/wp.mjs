import { readFileSync } from "node:fs";
import { writePins, sharedOutIn } from "/home/user/workspace/VR-Poker/pipeline/sound/marknumbers.mjs";
const w = readFileSync("tests/talk.wordtimes.test.ts","utf8"), l = readFileSync("tests/livesound.listread.test.ts","utf8");
const pins = { rows: 901, passed: 892, kept: 887, notPassed: ["A5.07", "D1.13", "Z9.99"], passedWithNoWord: ["C6.21", "D1.r01", "D1.r03", "D2.r01", "D2.r04", "F1.33", "F1.35"], noWordKinds: ["C6.21 line", "D1.r01 cue", "D1.r03 cue", "D2.r01 cue", "D2.r04 cue", "F1.33 sound", "F1.35 sound"], late: 333, latePassed: 331, tick: 71234, soundRows: 2001 };
const out = writePins(w, l, pins);
for (const t of ["3 did not pass (A5.07, D1.13, Z9.99), and C6.21 has no word to keep", "expect(passed.length).toBe(892);", "expect(read).toEqual({ rows: 901, kept: 887 });", '.sort()).toEqual(["A5.07", "D1.13", "Z9.99"]);', 'for (const id of ["A5.07", "C6.21", "D1.13", "Z9.99"]) expect(wordTimesOf(id)).toBeNull();']) console.log(out.wordText.includes(t), t.slice(0,70));
console.log(JSON.stringify(sharedOutIn(w)));
// and back again to none
const back = writePins(out.wordText, out.listText, { ...pins, notPassed: [] });
console.log(back.wordText.includes('.sort()).toEqual([]);'), back.wordText.includes('for (const id of ["C6.21"]) expect(wordTimesOf(id)).toBeNull();'), back.wordText.includes("0 did not pass (none)"));
