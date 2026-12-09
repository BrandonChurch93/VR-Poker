// B2795 (2): each of the two bought takes of F1.17 cut at its silence to the first burst alone, by the pipeline's own
// cut at a silence (halves.mjs twoHalves; fades of HALVES.fadeSeconds), and the wordless row's check lines read on it.
// No call. Nothing is written in the repo. Read under load (a draw runs beside it).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
const root = "/home/user/workspace/VR-Poker";
const imp = (p) => import(`file://${root}/${p}`);
const { twoHalves, HALVES } = await imp("pipeline/sound/halves.mjs");
const { decode, loudness } = await imp("pipeline/sound/lib/files.mjs");
const { burstsOf, burstsLine, noWordReasons, faceFields } = await imp("pipeline/sound/lib/noword.mjs");
const { clipRuns, peak, rms, db, NOT_SILENT_MIN_DB } = await imp("tools/lib/audiochecks.mjs");
const { hearCuts, readData, MODELS } = await imp("pipeline/sound/hear.mjs");
const checks = JSON.parse(fs.readFileSync(`${root}/config/showcase.json`, "utf8")).elevenlabs.checks;
const out = "/tmp/look/mend/b2795";
const r3 = (x) => Math.round(x * 1000) / 1000;
const r1 = (x) => Math.round(x * 10) / 10;
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const data = readData();
const result = { made: new Date().toISOString(), rule: "B2795 (2)", tree: spawnSync("git", ["-C", root, "rev-parse", "HEAD"], { encoding: "utf8" }).stdout.trim(), rows: [] };

const measure = (file, label) => {
  const d = decode(file);
  const loud = loudness(file);
  const top = peak(d.mono);
  const b = burstsOf(d.mono, d.rate);
  const face = faceFields ? faceFields(d.mono, d.rate) : null;
  const n50 = Math.round(0.05 * d.rate);
  const tail50 = db(rms(d.mono.subarray(d.mono.length - n50)));
  const head50 = db(rms(d.mono.subarray(0, n50)));
  const n10 = Math.round(0.01 * d.rate);
  const lastSlicePeak = db(peak(d.mono.subarray(d.mono.length - n10)));
  const firstSlicePeak = db(peak(d.mono.subarray(0, n10)));
  const lastBurstEnd = face?.bursts?.length ? face.bursts[face.bursts.length - 1][1] : null;
  return { label, file, sha256: sha(file), seconds: r3(d.seconds), rate: d.rate, channels: d.channels, samplePeakDb: r1(db(top)), truePeakDb: loud.truePeak, lufs: loud.lufs, rmsDb: r1(db(rms(d.mono))), bursts: { count: b.count, lengths: b.lengths, gaps: b.gaps, stopStart: b.stopStart }, burstTimes: face?.bursts ?? null, level30: face?.level30 ?? null, tail: { last50msRmsDb: r1(tail50), first50msRmsDb: r1(head50), last10msPeakDb: r1(lastSlicePeak), first10msPeakDb: r1(firstSlicePeak), secondsAfterTheLastBurst: lastBurstEnd === null ? null : r3(d.seconds - lastBurstEnd), secondsBeforeTheFirstBurst: face?.bursts?.length ? face.bursts[0][0] : null }, clipRuns: clipRuns(d.mono, checks.clipRunSamples), d, b };
};

for (const stem of ["F1.17.take1", "F1.17.take1.remake"]) {
  const wav = `${root}/audio/voice/source/${stem}.wav`;
  const raw = spawnSync("ffmpeg", ["-v", "error", "-i", wav, "-f", "s16le", "-ac", "1", "-"], { maxBuffer: 1 << 28 }).stdout;
  const samples = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
  const rate = 48000;
  const h = twoHalves(samples, rate);
  if (!h.silence) { result.rows.push({ stem, miss: "no measured silence between two sounds" }); continue; }
  const s = h.stretches[0];
  const dir = path.join(out, stem);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "F1.17.wav");
  const len = s.end - s.start;
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", String(s.start), "-t", String(len), "-i", wav, "-af", `afade=t=in:st=0:d=${HALVES.fadeSeconds},afade=t=out:st=${Math.max(0, len - HALVES.fadeSeconds)}:d=${HALVES.fadeSeconds}`, "-c:a", "pcm_s16le", file]);
  if (r.status !== 0) throw new Error(String(r.stderr));
  // The pipeline's own record of this take's cut (its work folder), with the stretch's times; for the hearing's verdict.
  const was = JSON.parse(fs.readFileSync(`${root}/out/work/sound/rest-cuts/${stem}/F1.17.json`, "utf8"));
  fs.writeFileSync(path.join(dir, "F1.17.json"), JSON.stringify({ ...was, scene: { ...was.scene, start: r3(s.start), end: r3(s.end) }, seconds: r3(len), halves: undefined }, null, 1));
  const m = measure(file, `${stem}, cut to its first burst`);
  const take = decode(wav);
  const a0 = Math.round(s.start * take.rate);
  const stretch = take.mono.subarray(a0, a0 + Math.round(len * take.rate));
  const takeTop = peak(take.mono);
  const silenceLineTake = db(takeTop) - checks.silenceBelowPeakDb;
  const n10 = Math.round(0.01 * take.rate);
  const edgeStart = db(peak(stretch.subarray(0, n10)));
  const edgeEnd = db(peak(stretch.subarray(stretch.length - n10)));
  const lines = [];
  lines.push({ name: "no clipping", pass: m.clipRuns === 0, detail: `${m.clipRuns} runs of ${checks.clipRunSamples} or more samples at full scale` });
  lines.push({ name: "not silent", pass: m.samplePeakDb >= NOT_SILENT_MIN_DB, detail: `the cut's loudest sample is ${m.samplePeakDb} dB (not silent at or above ${NOT_SILENT_MIN_DB} dB)` });
  lines.push({ name: "the cut is placed in silence at both ends", pass: (edgeStart <= silenceLineTake || s.start === 0) && edgeEnd <= silenceLineTake, detail: `the take's 10 ms at the cut's start peaks at ${r1(edgeStart)} dB${s.start === 0 ? " (the cut begins at the take's own start)" : ""}, the 10 ms at its end at ${r1(edgeEnd)} dB; the silence line is ${r1(silenceLineTake)} dB (${checks.silenceBelowPeakDb} dB under the take's peak ${r1(db(takeTop))} dB)` });
  const holds = Math.abs(m.seconds - len) <= 0.002 && Math.abs(db(peak(m.d.mono)) - db(peak(stretch))) <= 1;
  lines.push({ name: "the file written holds its cut", pass: holds, detail: `${m.seconds} s written against ${r3(len)} s cut; loudest sample ${r1(db(peak(m.d.mono)))} dB against the take's ${r1(db(peak(stretch)))} dB over the same stretch` });
  lines.push(burstsLine(m.b, m.seconds));
  let hear = null;
  try {
    const { rows } = hearCuts({ cutsDir: dir, ids: ["F1.17"], data, record: false });
    const row = rows.get("F1.17");
    hear = { first: row.first, second: row.second ?? null, verdict: row.verdict, pass: row.pass, fault: row.fault ?? false, listenFirst: row.listenFirst ?? false, remake: row.remake ?? false, alone: row.alone };
    lines.push({ name: "the words heard in the cut file (speech-to-text)", pass: !row.fault, detail: `STATED by a tool: ${row.first.model} heard "${row.first.heard}"${row.second ? `; ${row.second.model} heard "${row.second.heard}"` : ""} (${row.verdict})` });
  } catch (e) {
    hear = { error: String(e.message ?? e).slice(-500) };
    lines.push({ name: "the words heard in the cut file (speech-to-text)", pass: null, detail: `NOT READ TO ITS END: ${hear.error}` });
  }
  const reasons = noWordReasons(m.b, m.seconds);
  delete m.d; delete m.b;
  result.rows.push({ stem, take: { seconds: r3(take.seconds), peakDb: r1(db(takeTop)), runs: h.runs.map((x) => [r3(x.from), r3(x.to)]), silence: { from: r3(h.silence.from), to: r3(h.silence.to), seconds: r3(h.silence.to - h.silence.from) } }, cut: { start: r3(s.start), end: r3(s.end), seconds: r3(len), sound: { from: r3(s.sound.from), to: r3(s.sound.to) }, fadeSeconds: HALVES.fadeSeconds, keepSilenceSeconds: HALVES.keepSilenceSeconds, leftOut: { from: r3(s.end), to: r3(take.seconds), peakDb: r1(db(peak(take.mono.subarray(Math.round(s.end * take.rate))))) } }, measured: m, lines, passed: lines.every((l) => l.pass === true), hear, reasons });
}
const dm = measure(`${root}/audio/voice/cuts/D2.r04.wav`, "D2.r04 as it lies under audio/voice/cuts (the row in Vince's pool now)");
const dlines = [burstsLine(dm.b, dm.seconds)];
delete dm.d; delete dm.b;
result.beside = { measured: dm, lines: dlines };
// The files that ship for D2.r04 (after the game's gain), if there.
result.models = MODELS;
fs.writeFileSync(path.join(out, "result.json"), JSON.stringify(result, null, 1) + "\n");
const show = (m) => `${m.seconds} s | sample peak ${m.samplePeakDb} dB, true peak ${m.truePeakDb} dB | ${m.lufs} LUFS, rms ${m.rmsDb} dB | bursts ${m.bursts.count} (${m.bursts.lengths.join(", ")} s; gaps ${m.bursts.gaps.join(", ") || "none"}) at ${JSON.stringify(m.burstTimes)} | tail: ${m.tail.secondsAfterTheLastBurst} s after the last burst, last 50 ms rms ${m.tail.last50msRmsDb} dB, last 10 ms peak ${m.tail.last10msPeakDb} dB | head: ${m.tail.secondsBeforeTheFirstBurst} s before the first burst, first 50 ms rms ${m.tail.first50msRmsDb} dB`;
for (const x of result.rows) {
  if (x.miss) { console.log(x.stem, "MISS:", x.miss); continue; }
  console.log(`\n== ${x.stem}: take ${x.take.seconds} s, runs ${JSON.stringify(x.take.runs)}, silence ${x.take.silence.from}-${x.take.silence.to} (${x.take.silence.seconds} s); cut ${x.cut.start}-${x.cut.end} (${x.cut.seconds} s), sound ${x.cut.sound.from}-${x.cut.sound.to}; left out ${x.cut.leftOut.from}-${x.cut.leftOut.to} peak ${x.cut.leftOut.peakDb} dB`);
  console.log("  " + show(x.measured));
  console.log("  level30 " + JSON.stringify(x.measured.level30));
  for (const l of x.lines) console.log(`  [${l.pass === true ? "pass" : l.pass === false ? "MISS" : "not read"}] ${l.name}: ${String(l.detail).slice(0, 700)}`);
  console.log("  stopStart " + JSON.stringify(x.measured.bursts.stopStart));
  console.log("  reasons " + JSON.stringify(x.reasons).slice(0, 900));
  console.log("  sha256 " + x.measured.sha256);
}
console.log("\n== beside: " + dm.label);
console.log("  " + show(dm));
console.log("  level30 " + JSON.stringify(dm.level30));
console.log("  stopStart " + JSON.stringify(dm.bursts.stopStart));
for (const l of dlines) console.log(`  [${l.pass ? "pass" : "MISS"}] ${l.name}: ${String(l.detail).slice(0, 500)}`);
