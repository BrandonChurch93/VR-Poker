// Test Talk 24 as one file (the lead's B2638 (7), B2728 (3), B2749 (1)). The picture: the rows' own H.264 streams, copied.
// The sound: each row's mix before the coder (the clip's kept sound.wav, its own trim taken back), end to end with no fade,
// ONE gain for the whole by the tree's holdPeak, coded ONCE. usage: node join.mjs <out.mp4>   (rows from rows.txt)
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const T = "/home/user/workspace/VR-Poker", D = "/tmp/look/mend/tt24", K = `${D}/keep`;
const { holdPeak, twoChannels } = await import(`${T}/tools/lib/cardvideo.mjs`);
const { config } = await import(`${T}/tools/lib/cli.mjs`);
const { truePeakDb, integratedLufs } = await import(`${T}/tools/lib/mixer.mjs`);
const cfg = config();
const sha = (b) => createHash("sha256").update(b).digest("hex");
// rows2.txt: "<row> <ticks>": the frames of the row that go into the join are ticks / 2, the whole frames before the tick the
// night's next line begins on (cut by the sound). A clip drawn longer is cut after that frame (the clip tool codes no B frames).
// A part (the lead's B2770 (2): parts of 6 rows, each mailed when drawn): node join.mjs <out.mp4> <first row, from 0> <rows> <tag>; left out: all rows.
const FIRST = Number(process.argv[3] ?? 0), COUNT = Number(process.argv[4] ?? 1e9), TAG = process.argv[5] ?? "all";
const plan = readFileSync(`${D}/rows3.txt`, "utf8").split("\n").filter(Boolean).map((l) => l.split(" ")).slice(FIRST, FIRST + COUNT);
const rows = plan.map((l) => l[0]), framesOf = new Map(plan.map((l) => [l[0], Number(l[1]) / 2]));
const mkdirp = (d) => execFileSync("mkdir", ["-p", d]);
const W = `${D}/join-${TAG}`; mkdirp(`${W}/cut`);
const OUT = process.argv[2];
const ff = (args) => execFileSync("ffmpeg", ["-v", "error", "-nostdin", "-y", ...args], { maxBuffer: 1 << 30 });
const L = [], R = [], parts = []; let at = 0;
for (const row of rows) {
  const rec = JSON.parse(readFileSync(`${K}/${row}/clip.record.json`, "utf8"));
  const frames = framesOf.get(row);
  if (!(frames >= 1 && frames <= rec.frames)) throw new Error(`${row}: ${frames} frames asked of a clip of ${rec.frames}`);
  const trimDb = rec.sound.finished.trimDb, g = Math.pow(10, trimDb / 20), n = frames * 1600;
  const [l0, r0] = twoChannels(`${K}/${row}/sound.wav`);
  if (l0.length !== rec.frames * 1600) throw new Error(`${row}: sound.wav is ${l0.length} samples; ${rec.frames} frames are ${rec.frames * 1600}`);
  const l = l0.slice(0, n), r = r0.slice(0, n);
  // The take's own list: every voice row that plays in it, with its tick; any but the row itself inside the kept frames is named.
  const take = JSON.parse(readFileSync(`${K}/${row}/take.json`, "utf8"));
  const voices = take.sound.filter((e) => e.action === "play" && (e.kind === "line" || e.kind === "cue" || /mouth/.test(String(e.source)))).map((e) => ({ id: e.id, tick: e.tick - take.startTick }));
  const own = voices.find((v) => v.id === row);
  if (!own || own.tick !== 0) throw new Error(`${row}: the row does not play from tick 0 of its take`);
  const inside = voices.filter((v) => v.id !== row && v.tick < frames * 2), next = voices.filter((v) => v.id !== row && v.tick >= frames * 2).sort((a, b) => a.tick - b.tick)[0] ?? null;
  ff(["-i", `${K}/${row}/clip.mp4`, "-an", "-c:v", "copy", "-frames:v", String(frames), `${W}/cut/${row}.mp4`]);
  // The level at the cut, read from the row's own mix: the mean square of its last 50 ms, and of what the cut leaves out.
  const ms = (x, y, a, b) => { let q = 0, c = 0; for (let i = Math.max(0, a); i < Math.min(x.length, b); i++) { q += x[i] ** 2 + y[i] ** 2; c += 2; } return c ? +(10 * Math.log10(q / c * g * g + 1e-12)).toFixed(2) : null; };
  L.push(Float64Array.from(l, (v) => v * g)); R.push(Float64Array.from(r, (v) => v * g));
  parts.push({ row, firstFrameInTheJoin: at / 1600, frames, clipFrames: rec.frames, samples: n, otherVoiceRowsInside: inside, nextVoiceRowOfTheTake: next, last50msOfTheRowsMixDb: ms(l0, r0, n - 2400, n), leftOutAfterTheCutDb: rec.frames > frames ? ms(l0, r0, n, l0.length) : null, words: rec.words ?? null, plateWords: rec.plateWords ?? null, standIns: rec.standIns ?? null, clipTrimDbTakenBack: trimDb, rowGainDb: rec.sound.stats?.programGainDb ?? null, clipSha256: rec.output.sha256, soundWavSha256: sha(readFileSync(`${K}/${row}/sound.wav`)), captions: rec.captions ?? null, commit: rec.commit ?? null });
  at += n;
}
const cat = (xs) => { const o = new Float64Array(at); let i = 0; for (const x of xs) { o.set(x, i); i += x.length; } return o; };
const left = cat(L), right = cat(R);
const before = { truePeakDb: +truePeakDb([left, right]).toFixed(3), lufs: +integratedLufs([left, right]).toFixed(2) };
writeFileSync(`${W}/list.txt`, rows.map((row) => `file '${W}/cut/${row}.mp4'\n`).join(""));
ff(["-f", "concat", "-safe", "0", "-i", `${W}/list.txt`, "-an", "-c:v", "copy", `${W}/video.mp4`]);
const held = holdPeak({ left, right, maxDb: cfg.mix.truePeakMaxDb, wav: `${W}/all.wav`, kbps: 192 });
ff(["-i", `${W}/video.mp4`, "-i", `${W}/all.wav`, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", OUT]);
// The picture proven: the md5 of every decoded frame of the join against the rows' own, in order.
const md5s = (f) => execFileSync("ffmpeg", ["-v", "error", "-i", f, "-map", "0:v:0", "-f", "framemd5", "-"], { maxBuffer: 1 << 30 }).toString().split("\n").filter((l) => l && !l.startsWith("#")).map((l) => l.split(",").pop().trim());
const joined = md5s(OUT), own = rows.flatMap((row) => md5s(`${K}/${row}/clip.mp4`).slice(0, framesOf.get(row)));
const sameFrames = joined.length === own.length && joined.every((m, i) => m === own[i]);
const back = twoChannels(OUT);
let hi = 0, hiAt = 0; for (let i = 0; i < back[0].length; i++) { const v = Math.max(Math.abs(back[0][i]), Math.abs(back[1][i])); if (v > hi) { hi = v; hiAt = i; } }
const rowAt = (i) => parts.findLast((p) => p.firstFrameInTheJoin * 1600 <= i) ?? parts[0];
const rms = (a, b) => { let s = 0, n = 0; for (let i = Math.max(0, a); i < Math.min(back[0].length, b); i++) { s += back[0][i] ** 2 + back[1][i] ** 2; n += 2; } return n ? +(10 * Math.log10(s / n + 1e-12)).toFixed(2) : null; };
for (const p of parts) { const a = p.firstFrameInTheJoin * 1600, b = Math.min(back[0].length, a + p.samples); p.readBack = { truePeakDb: +truePeakDb([back[0].slice(a, b), back[1].slice(a, b)]).toFixed(2), lufs: +integratedLufs([back[0].slice(a, b), back[1].slice(a, b)]).toFixed(2), last50msMeanSquareDb: rms(b - 2400, b) }; }
const out = { maxDb: cfg.mix.truePeakMaxDb, theOneGainDb: -held.trimDb, marginDb: held.marginDb, tries: held.tries, beforeTheCoderAtGain0: before, samples: left.length, frames: at / 1600, seconds: at / 48000, allWavSha256: sha(readFileSync(`${W}/all.wav`)),
  picture: { framesOfTheJoin: joined.length, framesOfTheRows: own.length, everyFrameTheSameMd5: sameFrames },
  readBackOfTheFile: { samples: back[0].length, lufs: +integratedLufs(back).toFixed(2), truePeakDb: +truePeakDb(back).toFixed(2), highestSample: { db: +(20 * Math.log10(hi)).toFixed(2), seconds: +(hiAt / 48000).toFixed(4), frame: Math.floor(hiAt / 1600), row: rowAt(hiAt).row } },
  parts, fileSha256: sha(readFileSync(OUT)) };
writeFileSync(`${W}/join.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ ...out, parts: parts.map((p) => [p.row, p.firstFrameInTheJoin, p.frames, "of", p.clipFrames, "trim", p.clipTrimDbTakenBack, "lufs", p.readBack.lufs, "tp", p.readBack.truePeakDb, "last50ms", p.readBack.last50msMeanSquareDb, "inside", p.otherVoiceRowsInside.map((v) => v.id + "@" + v.tick).join(",") || "none", "next", p.nextVoiceRowOfTheTake ? p.nextVoiceRowOfTheTake.id + "@" + p.nextVoiceRowOfTheTake.tick : "none"].join(" ")) }, null, 1));
