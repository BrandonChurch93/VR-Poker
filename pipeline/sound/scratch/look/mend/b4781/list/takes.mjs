// The lead's B4781, the costed list: a read of takes ALREADY BOUGHT, no call, nothing written. Run in the repo's
// root: node <this> <wav> <wav> ... Each file whole (16-bit PCM, one channel), by the sound's own measures:
// pitchedShare (BREATH9: a row the script calls a breath, at most 5 in 100), burstsOf with the stop-start lines
// (noWordReasons), humNotes (HUM9: three notes or more). Numbers only; nobody in the build can hear.
import fs from "node:fs";
import { burstsOf, burstsLine, noWordReasons, pitchedShare, humNotes, BREATH9, HUM9 } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/noword.mjs";
const wav = (p) => {
  const b = fs.readFileSync(p);
  let at = 12, fmt = null, data = null;
  while (at + 8 <= b.length) { const id = b.toString("ascii", at, at + 4); const n = b.readUInt32LE(at + 4); if (id === "fmt ") fmt = { ch: b.readUInt16LE(at + 10), rate: b.readUInt32LE(at + 12), bits: b.readUInt16LE(at + 22) }; if (id === "data") data = b.subarray(at + 8, at + 8 + n); at += 8 + n + (n & 1); }
  if (!fmt || !data || fmt.bits !== 16) throw new Error(`${p}: not 16-bit PCM`);
  const n = data.length / 2 / fmt.ch; const x = new Float64Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < fmt.ch; c++) s += data.readInt16LE(2 * (i * fmt.ch + c)); x[i] = s / fmt.ch / 32768; }
  return { x, rate: fmt.rate };
};
for (const p of process.argv.slice(2)) {
  const { x, rate } = wav(p);
  const seconds = x.length / rate;
  const ps = pitchedShare(x, rate);
  const b = burstsOf(x, rate);
  let reasons; try { reasons = noWordReasons(b, seconds); } catch (e) { reasons = [`(noWordReasons threw: ${e.message})`]; }
  let notes; try { notes = humNotes(x, rate); } catch (e) { notes = { error: e.message }; }
  let line; try { line = burstsLine(b, seconds); } catch (e) { line = JSON.stringify(b).slice(0, 300); }
  console.log(`${p}: ${seconds.toFixed(3)} s`);
  console.log(`  pitchedShare: ${ps.pitched} of ${ps.sounding} sounding frames = ${ps.in100} in 100 (a breath's bar: at most ${BREATH9.maxPitchedIn100})`);
  console.log(`  bursts: ${line}`);
  console.log(`  stop-start lines named: ${reasons.length ? JSON.stringify(reasons).slice(0, 500) : "none"}`);
  console.log(`  humNotes: ${JSON.stringify(notes).slice(0, 400)} (a hum's bar: ${HUM9.minNotes} notes or more)`);
}
