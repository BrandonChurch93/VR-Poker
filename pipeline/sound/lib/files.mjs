// Sound files on disk: decode, measure, hash, write. ffmpeg and ffprobe do the work; nothing here calls the API.
import fs from "node:fs";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";

export const wavHeader = (bytes, rate, channels) => {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + bytes, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(channels, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * channels * 2, 28);
  h.writeUInt16LE(channels * 2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(bytes, 40);
  return h;
};

/** Decodes any file to its channels as Float32Arrays, at its own rate. Throws if it does not decode. */
export const decode = (file) => {
  const probe = spawnSync("ffprobe", ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=sample_rate,channels,codec_name", "-of", "json", file], { encoding: "utf8" });
  const stream = JSON.parse(probe.stdout || "{}").streams?.[0];
  if (!stream) throw new Error(`The file does not decode: ${file}`);
  const rate = Number(stream.sample_rate);
  const channels = Number(stream.channels);
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-acodec", "pcm_f32le", "pipe:1"], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`The file does not decode: ${file}`);
  const all = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, Math.floor(r.stdout.byteLength / 4));
  const n = Math.floor(all.length / channels);
  const chans = Array.from({ length: channels }, () => new Float32Array(n));
  for (let i = 0; i < n; i++) for (let c = 0; c < channels; c++) chans[c][i] = all[i * channels + c];
  const mono = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let c = 0; c < channels; c++) s += chans[c][i];
    mono[i] = s / channels;
  }
  return { rate, channels, chans, mono, seconds: n / rate, codec: stream.codec_name };
};

/** Integrated loudness and true peak, by ffmpeg's ebur128. */
export const loudness = (file) => {
  const r = spawnSync("ffmpeg", ["-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" });
  const text = r.stderr || "";
  const tail = text.slice(text.lastIndexOf("Summary:"));
  const lufs = Number((tail.match(/I:\s*(-?[\d.]+) LUFS/) || [])[1]);
  const truePeak = Number((tail.match(/Peak:\s*(-?[\d.]+) dBFS/) || [])[1]);
  return { lufs, truePeak };
};

export const sha = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
