// A reader and a writer of 16 bit wav, whole samples kept as they are (no float in between). Machine-only.
import fs from "node:fs";
export const readWav = (p) => {
  const b = fs.readFileSync(p);
  let at = 12, fmt = null, data = null;
  while (at + 8 <= b.length) { const id = b.toString("ascii", at, at + 4); const n = b.readUInt32LE(at + 4); if (id === "fmt ") fmt = { ch: b.readUInt16LE(at + 10), rate: b.readUInt32LE(at + 12), bits: b.readUInt16LE(at + 22) }; if (id === "data") data = b.subarray(at + 8, Math.min(b.length, at + 8 + n)); at += 8 + n + (n & 1); }
  if (!fmt || !data || fmt.bits !== 16 || fmt.ch !== 1) throw new Error(`not a 16 bit wav of one channel: ${p}`);
  const n = data.length / 2; const int = new Int16Array(n);
  for (let i = 0; i < n; i++) int[i] = data.readInt16LE(2 * i);
  return { int, rate: fmt.rate, x: Float64Array.from(int, (v) => v / 32768) };
};
export const writeWav = (p, int, rate) => {
  const d = Buffer.alloc(44 + 2 * int.length);
  d.write("RIFF", 0); d.writeUInt32LE(36 + 2 * int.length, 4); d.write("WAVEfmt ", 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22); d.writeUInt32LE(rate, 24); d.writeUInt32LE(2 * rate, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34); d.write("data", 36); d.writeUInt32LE(2 * int.length, 40);
  for (let i = 0; i < int.length; i++) d.writeInt16LE(int[i], 44 + 2 * i);
  fs.writeFileSync(p, d);
};
