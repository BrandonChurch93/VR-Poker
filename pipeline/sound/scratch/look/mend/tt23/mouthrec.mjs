// SCRATCH: the night's mouths as a record under pipeline/sound/reports/mouths/ (no frames; the three rows with no sound named).
import fs from "node:fs";
import { execSync } from "node:child_process";
const when = execSync("TZ=America/Boise date '+%b %-d, %Y, %-I:%M %p MT'").toString().trim();
const j = JSON.parse(fs.readFileSync("/tmp/look/mend/tt23/pm.night.s3.json", "utf8"));
const m = j.mouths;
const silent = new Set(["E2.05", "B3.05", "A6.53"]);
const starts = m.starts.map(({ readFrom, ...s }) => (silent.has(s.id) ? { ...s, soundingFromTick: null, firstWordTick: null, afterSoundingTicks: null, afterFirstWordTicks: null, noSound: "the page plays no file for this row (it is not in the game's list); soundBeginsTick is the tick the row begins" } : s));
const S = starts.filter((s) => !s.noSound);
const spread = {}; for (const s of S) spread[s.afterSoundBeginsTicks] = (spread[s.afterSoundBeginsTicks] ?? 0) + 1;
const worstBy = (key) => { const by = new Map(); for (const s of S) { if (s[key] === null || s[key] === undefined) continue; const o = by.get(s.id); if (!o || s[key] > o[key]) by.set(s.id, s); } return [...by.values()].sort((a, b) => b[key] - a[key]); };
const wa = worstBy("afterSoundBeginsTicks"), wf = worstBy("afterFirstWordTicks");
const byMan = {}; for (const s of S) (byMan[s.man] ??= []).push(s.afterSoundBeginsTicks);
const again = new Map(); for (const s of S) (again.get(s.id) ?? again.set(s.id, []).get(s.id)).push(s.afterSoundBeginsTicks);
const more = [...again.values()].filter((a) => a.length > 1);
const out = {
  what: "The mouth against the sound over a whole night, THE JAW'S CHANNEL only (the lead's B1981 (5), B2080 (4), B2097 (3), B2104 (6)): for every row play, the first drawn frame in which the speaker's jaw is over the rest band, against the tick the row's sound begins and the tick of its first word. With the vowels' shapes the lips can part while this channel is at rest. A reading for the page's builder and the faces' owner: it sets no bar and mends nothing (B2080 (5)). The rest band (5 of 255 over the man's lowest drawn jaw) and the 30 dB rule are the sound's owner's numbers (B2097 (1)). Frames are on even ticks, so a tick here is the frame's tick: a jaw can have left rest one tick sooner. How a mouth looks and how anything sounds: UNKNOWN.",
  written: when,
  source: { ...j.source, tree: "scratch tree detached at 399243c1b60fa01740b067bb9b00c5974364738d", tool: "node pipeline/sound/platesound.mjs --preset night.first --seed 3 --mouths", begun: "Dec 6, 2026, 9:39:28 PM MT", ended: "Dec 6, 2026, 9:56:08 PM MT", exit: 0, frameSize: m.frameSize, framesDrawn: m.framesDrawn, secondsToDraw: m.secondsToDraw, secondsNote: "read under load: a Node night test and file reads ran beside it" },
  aRowIsDrawn: m.aRowIsDrawn, restBand: m.restBand,
  note: "The run used the reader as it stood before the mend of B2104: it took the cuts of E2.05 and B3.05 on disk as played. The page plays no file for E2.05, B3.05 and A6.53; in this record those three row plays carry no sound ticks and are left out of every count below. Their jaw readings are kept: the jaw leaves rest in each of them.",
  rowPlays: starts.length, rowPlaysWithSound: S.length, read: S.filter((s) => s.jawLeavesRestTick !== null).length, unknown: m.unknown, offRestBeforeTheRow: m.offRestBeforeTheRow,
  ticksAfterSoundBeginsAndHowManyRowPlays: spread,
  jawLeavesRestMoreThan2TicksAfterTheFirstWord: { rowPlays: S.filter((s) => s.afterFirstWordTicks !== null && s.afterFirstWordTicks > 2).length, differentRows: wf.filter((s) => s.afterFirstWordTicks > 2).length, ofDifferentRowsWithAFirstWord: wf.length },
  jawLeavesRestBeforeTheRowFirstSounds: S.filter((s) => s.afterSoundingTicks !== null && s.afterSoundingTicks < 0).length,
  rowPlaysWithNoFirstWord: S.filter((s) => s.firstWordTick === null).length,
  byMan: Object.fromEntries(Object.entries(byMan).map(([k, a]) => { a.sort((x, y) => x - y); return [k, { rowPlays: a.length, median: a[a.length >> 1], most: a[a.length - 1] }]; })),
  rowsPlayedMoreThanOnce: { rows: more.length, whoseReadingsDifferByMoreThan1Tick: more.filter((a) => Math.max(...a) - Math.min(...a) > 1).length },
  longestAfterTheSoundBegins: wa.slice(0, 12).map((s) => ({ id: s.id, man: s.man, ticks: s.afterSoundBeginsTicks, afterFirstWordTicks: s.afterFirstWordTicks })),
  longestAfterTheFirstWord: wf.slice(0, 12).map((s) => ({ id: s.id, man: s.man, ticks: s.afterFirstWordTicks, afterSoundBeginsTicks: s.afterSoundBeginsTicks })),
  rowsWithNoSoundWhoseJawLeavesRest: starts.filter((s) => s.noSound).map((s) => ({ id: s.id, man: s.man, rowBeginsTick: s.soundBeginsTick, jawLeavesRestTick: s.jawLeavesRestTick, ticksAfterTheRowBegins: s.afterSoundBeginsTicks })),
  starts,
};
fs.writeFileSync("pipeline/sound/reports/mouths/night-first-s3-jaw.json", JSON.stringify(out, null, 0).replace(/\},\{"n"/g, '},\n{"n"') + "\n");
console.log(JSON.stringify({ ...out, starts: undefined, what: undefined }, null, 1));
