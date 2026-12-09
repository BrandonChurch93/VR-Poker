#!/usr/bin/env node
// The lead's B3745 (4): one clip for Brandon's ear, no call, from the shipped files (the opus file of each line,
// decoded by ffmpeg to 48 kHz, one channel), no gain. Run in the repo's root: node clip.mjs [out.wav]
// Parts, 1 s of digital silence between: F1.33 whole; F1.33 started 1 tick (16.67 ms) inside its file; F1.33 started
// 4 ticks (66.67 ms) inside; D2.31 whole; D2.31 started 4 ticks (66.67 ms) inside. A part that starts inside its file
// rises from 0 over 0.05 s in a straight line, as the player starts such a row (src/sound/player.ts, `into > 0 ?
// TUNING.stopFadeSeconds`). Written as 16-bit PCM (rounded to the nearest step; no dither, no gain).
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const out = process.argv[2] ?? "/dev/shm/held/held-lines.F1.33-D2.31.wav";
const R = 48000;
const LINE = Math.pow(10, -45 / 20);
const read = (id) => {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", `public/audio/opus/voice/${id}.ogg`, "-f", "f32le", "-ac", "1", "-ar", String(R), "-"], { maxBuffer: 1 << 28 });
  return new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
};
const part = (id, ticks) => {
  const s = read(id);
  const from = Math.round((ticks / 60) * R);
  const p = Float32Array.from(s.subarray(from));
  const rise = ticks > 0 ? Math.round(0.05 * R) : 0;
  for (let i = 0; i < rise && i < p.length; i++) p[i] *= i / rise;
  let head = -1, lostTop = 0;
  for (let i = 0; i < s.length; i++) if (Math.abs(s[i]) > LINE) { head = i; break; }
  for (let i = 0; i < from; i++) lostTop = Math.max(lostTop, Math.abs(s[i]));
  const lost = head >= 0 && head < from ? ((from - head) / R) * 1000 : 0;
  return { id, ticks, p, fileSeconds: s.length / R, headMs: (head / R) * 1000, lostMs: lost, lostTopDb: lostTop > 0 ? 20 * Math.log10(lostTop) : null };
};
const parts = [part("F1.33", 0), part("F1.33", 1), part("F1.33", 4), part("D2.31", 0), part("D2.31", 4)];
const gap = Math.round(1 * R);
const total = parts.reduce((n, x) => n + x.p.length, 0) + gap * (parts.length - 1);
const pcm = Buffer.alloc(total * 2);
let at = 0;
for (const [i, x] of parts.entries()) {
  x.from = at / R;
  for (let k = 0; k < x.p.length; k++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x.p[k] * 32767))), (at + k) * 2);
  at += x.p.length;
  x.to = at / R;
  if (i < parts.length - 1) at += gap;
}
const h = Buffer.alloc(44);
h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
h.writeUInt32LE(R, 24); h.writeUInt32LE(R * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
const file = Buffer.concat([h, pcm]);
writeFileSync(out, file);
console.log(`${out}: ${(total / R).toFixed(3)} s, ${file.length} bytes, 48 kHz, 16-bit, one channel, sha256 ${createHash("sha256").update(file).digest("hex")}`);
for (const x of parts) console.log(`${x.from.toFixed(3)} s to ${x.to.toFixed(3)} s: ${x.id} ${x.ticks === 0 ? "whole" : `started ${x.ticks} tick${x.ticks > 1 ? "s" : ""} (${((x.ticks / 60) * 1000).toFixed(2)} ms) inside its file, rising over 0.05 s`} (the file ${x.fileSeconds.toFixed(3)} s; its head under -45 dB for ${x.headMs.toFixed(1)} ms; over -45 dB not played ${x.lostMs.toFixed(1)} ms${x.lostTopDb === null || x.ticks === 0 ? "" : `, the loudest sample not played ${x.lostTopDb.toFixed(1)} dB`})`);
