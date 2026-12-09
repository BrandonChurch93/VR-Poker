// The men's builder's question (the lead's B4677, Dec 8, 2026): what do the sound's own measures say a cut IS:
// a pitched (voiced) sound or a breath with no pitch? No call. Run in the repo's root: node <this> <id> <id> ...
// Reads audio/voice/cuts/<id>.wav (16-bit PCM, one channel). Numbers only; nobody in the build can hear.
import fs from "node:fs";
import { voicedFrames, PITCH } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/pitch.mjs";
import { laughShape, laughPulses } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/laugh.mjs";
import { humNotes } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/noword.mjs";
const wav = (p) => {
  const b = fs.readFileSync(p);
  let at = 12, fmt = null, data = null;
  while (at + 8 <= b.length) { const id = b.toString("ascii", at, at + 4); const n = b.readUInt32LE(at + 4); if (id === "fmt ") fmt = { ch: b.readUInt16LE(at + 10), rate: b.readUInt32LE(at + 12), bits: b.readUInt16LE(at + 22) }; if (id === "data") data = b.subarray(at + 8, at + 8 + n); at += 8 + n + (n % 2); }
  if (!fmt || !data || fmt.bits !== 16) throw new Error(`${p}: not 16-bit PCM`);
  const n = data.length / 2 / fmt.ch; const x = new Float64Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < fmt.ch; c++) s += data.readInt16LE(2 * (i * fmt.ch + c)); x[i] = s / fmt.ch / 32768; }
  return { x, rate: fmt.rate, ch: fmt.ch };
};
for (const id of process.argv.slice(2)) {
  const p = `audio/voice/cuts/${id}.wav`;
  const { x, rate } = wav(p);
  const seconds = x.length / rate;
  const V = voicedFrames(x, rate);
  // frames above the pitch tool's silence line (40 dB under the cut's peak): the tool's own count of what sounds
  let top = 0; for (const s of x) top = Math.max(top, Math.abs(s));
  const line = top * 10 ** (-PITCH.silenceDbUnderPeak / 20);
  const len = Math.round(PITCH.frameSeconds * rate), hop = Math.round(PITCH.hopSeconds * rate);
  let sounding = 0; for (let a = 0; a + len <= x.length; a += hop) { let m = 0; for (let i = 0; i < len; i++) m = Math.max(m, Math.abs(x[a + i])); if (m >= line) sounding++; }
  const hz = V.map((v) => v.hz).sort((a, b) => a - b);
  const med = hz.length ? Math.round(hz[hz.length >> 1]) : null;
  const S = laughShape(x, rate);
  const P = laughPulses(x, rate);
  const N = humNotes(x, rate);
  console.log(`${id}: ${seconds.toFixed(3)} s; frames that sound (40 ms, every 5 ms, within ${PITCH.silenceDbUnderPeak} dB of the peak): ${sounding}; of them with a pitch found (autocorrelation peak at or over ${PITCH.clarity}, ${PITCH.minHz} to ${PITCH.maxHz} Hz): ${V.length} = ${sounding ? Math.round((100 * V.length) / sounding) : 0} in 100${V.length ? `, from ${V[0].t.toFixed(2)} to ${V[V.length - 1].t.toFixed(2)} s, median ${med} Hz (${Math.round(hz[0])} to ${Math.round(hz[hz.length - 1])})` : ""}; pulses ${P.length}${P.length ? ` (tops at ${P.map((q) => q.peak.toFixed(3)).join(", ")} s)` : ""}; syllables ${S.syllables}, pitched ${S.pitched}, Hz ${JSON.stringify(S.hz)}; held notes (the hum rule's count) ${N.length}${N.length ? ` (${N.map((q) => `${q.hz} Hz ${q.start.toFixed(2)} to ${q.end.toFixed(2)} s`).join("; ")})` : ""}`);
}
