#!/usr/bin/env node
// B2850: reads the page's own render of a take with no guard and with the guard (pagepeak.mjs, the copy of
// src/sound/testing/takepeak.mjs that keeps the two channels) and says what the guard did at the highest sample.
// It also runs the page's guard in node on the no-guard render (limiterCore of src/sound/limiter.ts, then guardOut
// of src/sound/player.ts by sample) and says how far that stands from the browser's own guarded render.
// usage: node guardread.mjs PREFIX   (PREFIX.noguard.{json,left.f32,right.f32} and PREFIX.guard.*)
import { readFileSync } from "node:fs";
const R = "file:///home/user/workspace/VR-Poker/";
const { fromSrc } = await import(R + "tools/lib/src.mjs");
const { truePeakDb } = await import(R + "tools/lib/mixer.mjs");
const { limiterCore } = await fromSrc("sound", "limiter.ts");
const { guardOut } = await fromSrc("sound", "player.ts");
const { TUNING } = await fromSrc("sound", "tuning.ts");
const p = process.argv[2];
const f32 = (f) => { const b = readFileSync(f); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const read = (w) => ({ rec: JSON.parse(readFileSync(`${p}.${w}.json`, "utf8")), ch: [f32(`${p}.${w}.left.f32`), f32(`${p}.${w}.right.f32`)] });
const no = read("noguard"), yes = read("guard");
const db = (v) => (v > 0 ? 20 * Math.log10(v) : -Infinity);
const top = (ch) => { let v = 0, n = -1, side = 0; for (let c = 0; c < 2; c++) for (let i = 0; i < ch[c].length; i++) { const a = Math.abs(ch[c][i]); if (a > v) { v = a; n = i; side = c; } } return { v, n, side }; };
const lineDb = no.rec.truePeakMaxDb;
const line = Math.pow(10, lineDb / 20);
const ceiling = Math.pow(10, TUNING.guardCeilingDb / 20);
const n = no.ch[0].length;
// The guard in node.
const core = limiterCore(48000, line, TUNING.limiterLookSeconds, TUNING.limiterReleaseSeconds, TUNING.limiterLandOver);
const pad = core.delay;
const inL = new Float32Array(n + pad), inR = new Float32Array(n + pad);
inL.set(no.ch[0]); inR.set(no.ch[1]);
const oL = new Float32Array(n + pad), oR = new Float32Array(n + pad), gain = new Float64Array(n + pad);
core.run(inL, inR, oL, oR, n + pad, gain);
for (let i = 0; i < n + pad; i++) { oL[i] = guardOut(oL[i], line, ceiling); oR[i] = guardOut(oR[i], line, ceiling); }
// out frame i + delay is in frame i.
const a = top(no.ch);
const gAtTop = gain[a.n + pad];
let low = 1, lowAt = -1, turned = 0;
for (let i = pad; i < n + pad; i++) { if (gain[i] < 1) turned++; if (gain[i] < low) { low = gain[i]; lowAt = i - pad; } }
// The browser's guarded render against node's: by the lag that fits best near the top.
let best = null;
for (let lag = 0; lag <= 1200; lag++) {
  let worst = 0, cnt = 0;
  for (let i = Math.max(0, a.n - 2000); i < Math.min(n - lag, a.n + 2000); i++) { const d = Math.abs(yes.ch[a.side][i + lag] - (a.side === 0 ? oL : oR)[i + pad]); if (d > worst) worst = d; cnt++; }
  if (!best || worst < best.worst) best = { lag, worst, cnt };
}
const b = top(yes.ch);
const out = {
  take: no.rec.take, linesTimed: no.rec.linesTimed, rows: no.rec.rows, files: no.rec.files, started: no.rec.stats?.started, notOnList: no.rec.notOnList?.length, limiterOnThePage: yes.rec.stats?.limiter, limiterWhy: yes.rec.stats?.limiterWhy ?? null,
  noGuard: { truePeakDb: no.rec.truePeakDbFine, lufs: no.rec.lufsFine, highestSampleDb: Number(db(a.v).toFixed(3)), atSeconds: Number((a.n / 48000).toFixed(4)), ear: a.side === 0 ? "left" : "right", samplesOverTheLine: no.rec.samplesOver },
  guard: { truePeakDb: yes.rec.truePeakDbFine, lufs: yes.rec.lufsFine, highestSampleDb: Number(db(b.v).toFixed(6)), atSeconds: Number((b.n / 48000).toFixed(4)), ear: b.side === 0 ? "left" : "right", samplesOverTheLine: yes.rec.samplesOver, verdict: yes.rec.verdict, count: { holds: yes.rec.stats?.guardHolds, heldSeconds: yes.rec.stats?.guardHeldSeconds, deepestDb: yes.rec.stats?.guardDeepestDb } },
  inNode: {
    limiterDelayFrames: pad, gainAtTheHighestSampleDb: Number(db(gAtTop).toFixed(3)), lowestGainDb: Number(db(low).toFixed(3)), lowestGainAtSeconds: lowAt >= 0 ? Number((lowAt / 48000).toFixed(4)) : null, framesTurned: turned, secondsTurned: Number((turned / 48000).toFixed(4)),
    truePeakDbAfterTheGuard: Number(truePeakDb([oL, oR]).toFixed(4)),
    againstTheBrowser: { lagFrames: best.lag, worstDifference: best.worst, worstDifferenceDb: Number(db(best.worst).toFixed(1)), framesCompared: best.cnt, around: "2000 frames each side of the highest sample, that ear" },
  },
  browserAtTheHighestSample: { inDb: Number(db(a.v).toFixed(3)), outDb: Number(db(Math.abs(yes.ch[a.side][a.n + best.lag])).toFixed(3)), reductionDb: Number((db(Math.abs(yes.ch[a.side][a.n + best.lag])) - db(a.v)).toFixed(3)) },
};
console.log(JSON.stringify(out, null, 1));
