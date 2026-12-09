import fs from "node:fs"; import { spawnSync } from "node:child_process"; import { createHash } from "node:crypto";
import { soundOfSamples, silenceInside, onSound, TIMING } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/retime.mjs";
const r3 = (x) => Math.round(x * 1000) / 1000;
const rows = {};
for (const id of ["E2.05", "B3.05"]) {
  const wav = `audio/voice/cuts/${id}.wav`;
  const got = spawnSync("ffmpeg", ["-v", "error", "-i", wav, "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
  const x = new Float32Array(got.stdout.buffer, got.stdout.byteOffset, got.stdout.length / 4);
  const sound = soundOfSamples(x, 48000);
  const j = JSON.parse(fs.readFileSync(`audio/voice/cuts/${id}.json`, "utf8"));
  const words = j.wordTimes.map((w) => ({ w: w.w, start: w.start, end: w.end, seconds: r3(w.end - w.start), startOnSound: onSound(sound, w.start), endOnSound: onSound(sound, w.end), longestSilenceInside: silenceInside(sound, w.start, w.end) }));
  rows[id] = {
    man: j.speaker, words: j.text_sent.replace(/\[[^\]]*\]\s*/g, "").trim(), file: wav, sha256: createHash("sha256").update(fs.readFileSync(wav)).digest("hex"), seconds: sound.seconds,
    soundingRuns: sound.runs, sound: { from: sound.from, to: sound.to },
    placedBy: "by hand from the wave: the anchors are the service's letter times as they came (the row's own wordTimes), each edge then read against the file's sounding runs (slices of 0.01 s within 40 dB of the file's peak)",
    proofs: {
      everyEdgeOnSound: words.every((w) => w.startOnSound && w.endOnSound), edgesOffSound: words.filter((w) => !w.startOnSound || !w.endOnSound).map((w) => `${w.w} ${!w.startOnSound ? "start" : ""}${!w.endOnSound ? " end" : ""}`.trim()),
      longestSilenceInsideAWord: words.reduce((m, w) => (w.longestSilenceInside > m.s ? { w: w.w, s: w.longestSilenceInside } : m), { w: null, s: 0 }), toleranceSeconds: TIMING.toleranceSeconds,
      lastWordEndLessSoundEnd: r3(words[words.length - 1].end - sound.to), firstWordStartLessSoundStart: r3(words[0].start - sound.from),
      shortestSpan: words.reduce((m, w) => (w.seconds < m.s ? { w: w.w, s: w.seconds } : m), { w: null, s: 9 }),
    },
    theToolSaid: j.timing.why, wordTimes: words,
  };
}
rows["E2.05"].stands = "B1165 (3): the take is written \"stacks of bet\" by two hearings and the letter model where the script has \"stacks a bet\" (STATED by tools; nobody has heard it). The word \"a\" is placed where the service put it, 2.37 to 2.45 s. Whether the row goes into the game's list is the lead's to say.";
rows["B3.05"].stands = "B1200/B1214: \"stung.\" holds a silence of 0.12 s (3.03 to 3.15 s) between its hiss and its burst, over the 0.1 s tolerance; no placement on the wave can pass that check without cutting the hiss off the word. The sound before the first word, 0.03 to 1.24 s, is on the lead's list of wordless starts (B1200). Whether the row goes into the game's list is the lead's to say.";
const out = { what: "The words of E2.05 and B3.05 placed by hand from the wave, at no credits (the lead's B2104 (2), Dec 6, 2026). A record: NOTHING HERE IS IN THE GAME'S LIST. Both rows are held out of public/audio/manifest.json (B544 (5)); the page plays them with a plate and no sound. Nobody in the build can hear: every number is MEASURED on the file; what a tool wrote is STATED.", written: process.argv[2], rows };
fs.writeFileSync("pipeline/sound/reports/placing/by-hand-B2104.json", JSON.stringify(out, null, 1) + "\n");
for (const [id, r] of Object.entries(rows)) console.log(id, JSON.stringify(r.proofs));
