// Makes each row's mix before the coder again (the clip tool's own sound.wav was removed with the rows' working folders):
// the same calls as tools/clip.mjs (mixTake over the same stretch of the same take, then holdPeak), into join/<n>.wav.
// Then proves it: the wav through the clip tool's own coder call gives the audio packets of the row's clip, or it does not.
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const T = "/tmp/look/tt23";
const { mixTake } = await import(`${T}/tools/mix.mjs`);
const { holdPeak } = await import(`${T}/tools/lib/cardvideo.mjs`);
const { config } = await import(`${T}/tools/lib/cli.mjs`);
const cfg = config();
const S = "/tmp/look/send/tt23", J = "/tmp/look/mend/tt23/join";
const rows = JSON.parse(readFileSync(`${J}/rows.json`, "utf8"));
const md5 = (args) => execFileSync("ffmpeg", ["-v", "error", ...args, "-f", "md5", "-"]).toString().trim();
const out = [];
for (const r of rows) {
  const rec = JSON.parse(readFileSync(`${S}/${r.base}.record.json`, "utf8"));
  const text = readFileSync(`${T}/out/work/takes/${r.take}`, "utf8");
  const sha = createHash("sha256").update(text).digest("hex");
  if (sha !== rec.take.sha256) throw new Error(`${r.n}: the take's sha256 ${sha} is not the record's ${rec.take.sha256}`);
  const take = JSON.parse(text);
  const m = mixTake(take, cfg, { sounds: null, fromTick: rec.from * 2, ticks: rec.frames * 2 });
  const wav = `${J}/${r.n}.wav`;
  const held = holdPeak({ left: m.left, right: m.right, maxDb: cfg.mix.truePeakMaxDb, wav, kbps: 192 });
  const coded = `${J}/${r.n}.check.m4a`;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", wav, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", coded]);
  const a = md5(["-i", coded, "-map", "0:a", "-c", "copy"]), b = md5(["-i", `${S}/${r.base}.mp4`, "-map", "0:a", "-c", "copy"]);
  const row = { n: r.n, samples: m.left.length, frames: rec.frames, trimDb: held?.trimDb ?? null, programGainDb: m.stats?.programGainDb ?? null, recordGainDb: rec.sound.stats.programGainDb, recordTrimDb: rec.sound.finished.trimDb, codedMd5: a, clipAudioMd5: b, sameAudioPacketsAsTheClip: a === b, wavSha256: createHash("sha256").update(readFileSync(wav)).digest("hex") };
  out.push(row); console.log(JSON.stringify(row));
}
writeFileSync(`${J}/remix.json`, JSON.stringify(out, null, 1));
