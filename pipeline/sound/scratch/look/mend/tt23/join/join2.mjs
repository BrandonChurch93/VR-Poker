// Test Talk 23 as one file (B2040 (3)). The sound: each row's mix before the coder, made again from its take by the clip
// tool's own calls (remix.mjs proved each against its clip's audio packets), set end to end with no fade, row 8 cut after
// frame 70, ONE gain for the whole found by the tree's own holdPeak (the true peak read back after the coder at or under
// mix.truePeakMaxDb), coded ONCE. The picture: the clips' own H.264 streams, copied.
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const T = "/tmp/look/tt23", S = "/tmp/look/send/tt23", J = "/tmp/look/mend/tt23/join";
const { mixTake } = await import(`${T}/tools/mix.mjs`);
const { holdPeak, twoChannels } = await import(`${T}/tools/lib/cardvideo.mjs`);
const { config } = await import(`${T}/tools/lib/cli.mjs`);
const { wavBytes, truePeakDb, integratedLufs } = await import(`${T}/tools/lib/mixer.mjs`);
const cfg = config();
const sha = (b) => createHash("sha256").update(b).digest("hex");
const rows = JSON.parse(readFileSync(`${J}/rows.json`, "utf8")), proved = JSON.parse(readFileSync(`${J}/remix.json`, "utf8"));
const OUT = process.argv[2], KEEP = Number(process.argv[3]);
if (!(KEEP > 0 && KEEP <= 75)) throw new Error("give the frames of row 8 to keep");
const L = [], R = [], parts = []; let at = 0;
for (const r of rows) {
  const rec = JSON.parse(readFileSync(`${S}/${r.base}.record.json`, "utf8"));
  const take = JSON.parse(readFileSync(`${T}/out/work/takes/${r.take}`, "utf8"));
  const m = mixTake(take, cfg, { sounds: null, fromTick: rec.from * 2, ticks: rec.frames * 2 });
  const p = proved.find((x) => x.n === r.n);
  const same = sha(wavBytes(m.left, m.right)) === p.wavSha256;
  if (!same || !p.sameAudioPacketsAsTheClip || p.trimDb !== 0) throw new Error(`${r.n}: the mix made again is not the one proven`);
  const frames = r.n === "8" ? KEEP : rec.frames, n = frames * 1600;
  L.push(Array.from(m.left.slice(0, n))); R.push(Array.from(m.right.slice(0, n)));
  parts.push({ row: r.n, clip: `${r.base}.mp4`, firstFrameInTheJoin: at / 1600, frames, samples: n, clipFrom: rec.from, clipFrames: rec.frames, rowGainDb: m.stats.programGainDb, mixBeforeTheCoderSha256: p.wavSha256, sameAudioPacketsAsTheClip: true });
  at += n;
}
const left = Float64Array.from(L.flat()), right = Float64Array.from(R.flat());
const before = { truePeakDb: +truePeakDb([left, right]).toFixed(3), lufs: +integratedLufs([left, right]).toFixed(2) };
writeFileSync(`${J}/all0.wav`, wavBytes(left, right));
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `${J}/all0.wav`, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", `${J}/all0.m4a`]);
const g0 = twoChannels(`${J}/all0.m4a`);
const held = holdPeak({ left, right, maxDb: cfg.mix.truePeakMaxDb, wav: `${J}/all.wav`, kbps: 192 });
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `${J}/video.mp4`, "-i", `${J}/all.wav`, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", OUT]);
const back = twoChannels(OUT);
// where the highest sample of the sound read back sits, and each row's own
let hi = 0, hiAt = 0; for (let i = 0; i < back[0].length; i++) { const v = Math.max(Math.abs(back[0][i]), Math.abs(back[1][i])); if (v > hi) { hi = v; hiAt = i; } }
const rowAt = (i) => parts.findLast((p) => p.firstFrameInTheJoin * 1600 <= i) ?? parts[0];
for (const p of parts) { const a = p.firstFrameInTheJoin * 1600, b = Math.min(back[0].length, a + p.samples); p.atGain0AfterTheCoder = +truePeakDb([g0[0].slice(a, b), g0[1].slice(a, b)]).toFixed(2); p.readBack = { truePeakDb: +truePeakDb([back[0].slice(a, b), back[1].slice(a, b)]).toFixed(2), lufs: +integratedLufs([back[0].slice(a, b), back[1].slice(a, b)]).toFixed(2) }; }
const out = { keep: KEEP, maxDb: cfg.mix.truePeakMaxDb, theOneGainDb: -held.trimDb, marginDb: held.marginDb, tries: held.tries, beforeTheCoderAtGain0: before, samples: left.length, allWavSha256: sha(readFileSync(`${J}/all.wav`)),
  readBackOfTheFile: { samples: back[0].length, lufs: +integratedLufs(back).toFixed(2), truePeakDb: +truePeakDb(back).toFixed(2), highestSample: { db: +(20 * Math.log10(hi)).toFixed(2), sample: hiAt, seconds: +(hiAt / 48000).toFixed(4), frame: Math.floor(hiAt / 1600), row: rowAt(hiAt).row, frameOfTheRow: Math.floor(hiAt / 1600) - rowAt(hiAt).firstFrameInTheJoin } },
  parts, fileSha256: sha(readFileSync(OUT)) };
writeFileSync(`${J}/join-${KEEP}.json`, JSON.stringify(out, null, 1)); console.log(JSON.stringify({ ...out, parts: parts.map((p) => [p.row, p.firstFrameInTheJoin, p.frames, p.readBack.lufs, p.readBack.truePeakDb].join(" ")) }, null, 1));
