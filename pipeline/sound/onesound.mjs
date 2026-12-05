#!/usr/bin/env node
// The lead's mail B937 (2), Dec 5, 2026, 11:26 AM MT: "Vince's five silent rows (F1.22, F1.25, F1.26, F1.27, F1.29):
// YES, at no call. Cut each take at its silence and keep one sound: the stretch with the higher peak if it is 0.30 s
// or longer and passes the stop-start check by itself, else the other; the ends by the tool's own rule. Keep both
// stretches in the proposals folder so the other can be put in at no call. Each ships named to listen to first, none
// is called a laugh, and they go on Brandon's list as one line ... If neither stretch of a row passes, the row stays
// silent."
//
//   node pipeline/sound/onesound.mjs --row F1.22          cuts, writes the cut, its record and the ledger note
//   node pipeline/sound/onesound.mjs --row F1.22 --look   measures only; writes the stretches into the proposals folder
//
// Then, by hand: `node pipeline/sound/hear.mjs --cuts --piece <row>`, `sound.mjs ship --piece <row>`,
// `listenfirst.mjs --write`. No call is made and no credits are spent. Nobody in the build can hear: nothing here
// says what a stretch sounds like, only what was measured on it.
//
// The sound owner's own choices, where the lead's words leave one open (told to the lead):
//   - the row's FIRST take is read first; its remake only if no stretch of the first take can be kept;
//   - "0.30 s or longer" is read on the stretch's own sound as the stop-start check counts it (the kit's burst
//     counter on the stretch by itself: the sum of its bursts);
//   - "the ends by the tool's own rule" is the rule of halves.mjs: 0.15 s of the silence kept each side of the
//     sound, never past the middle of the silence, a fade of 5 ms at each end.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { twoHalves, HALVES, restCutOf } from "./halves.mjs";
import { burstsOf, burstsWords, noWordReasons, NOWORD9, STOPSTART9 } from "./lib/noword.mjs";
import { pulsesFields } from "./lib/laugh.mjs";
import { readLedger, writeLedger } from "./lib/ledger.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rel = (x) => path.relative(root, x);
const f2 = (x) => (Math.round(x * 100) / 100).toFixed(2);
const r3 = (x) => Math.round(x * 1000) / 1000;
const r1 = (x) => Math.round(x * 10) / 10;
const mtNow = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).format(new Date()) + " MT";

/** The lead's rule and its numbers. `rows`: the only rows this road is for. */
export const ONE_SOUND = {
  rule: "the lead's mail B937 (2), Dec 5, 2026, 11:26 AM MT",
  rows: ["F1.22", "F1.25", "F1.26", "F1.27", "F1.29"],
  minSoundSeconds: 0.3,
  folder: "pipeline/sound/proposals/vince-one-sound",
  says: "the take holds two sounds and was cut at the measured silence between them, one sound kept",
};

/**
 * Which stretch of a take is kept. `stretches`: [{ peakDb, soundSeconds, stopStart }] (first, second), each measured
 * on the stretch by itself. The one with the higher peak if its sound is `minSoundSeconds` or longer and the
 * stop-start check does not name it; else the other, if the check does not name that one; else none (-1). Pure.
 */
export const pickOneSound = (stretches, n = ONE_SOUND) => {
  if (stretches.length !== 2) return -1;
  const louder = stretches[1].peakDb > stretches[0].peakDb ? 1 : 0;
  const a = stretches[louder];
  if (a.soundSeconds >= n.minSoundSeconds - 1e-9 && !a.stopStart) return louder;
  return stretches[1 - louder].stopStart ? -1 : 1 - louder;
};

const decode16 = (wav) => {
  const rate = Number(spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=sample_rate", "-of", "csv=p=0", wav], { encoding: "utf8" }).stdout.trim());
  const raw = spawnSync("ffmpeg", ["-v", "error", "-i", wav, "-f", "s16le", "-ac", "1", "-"], { maxBuffer: 1 << 28 }).stdout;
  const samples = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + (raw.length & ~1)));
  return { rate, samples, mono: Float32Array.from(samples, (x) => x / 32768) };
};

/** Every stretch of every take of a row, cut into the proposals folder and measured. No call. */
export const stretchesOf = (id, base = root) => {
  const source = path.join(base, "audio/voice/source");
  const folder = path.join(base, ONE_SOUND.folder);
  fs.mkdirSync(folder, { recursive: true });
  const stems = [`${id}.take1`, `${id}.take1.remake`].filter((s) => fs.existsSync(path.join(source, `${s}.wav`)));
  return stems.map((stem) => {
    const wav = path.join(source, `${stem}.wav`);
    const take = decode16(wav);
    const h = twoHalves(take.samples, take.rate);
    let takeTop = 0;
    for (const x of take.samples) takeTop = Math.max(takeTop, Math.abs(x));
    const takePeakDb = r1(20 * Math.log10(Math.max(1, takeTop) / 32768));
    if (!h.silence) return { stem, wav, why: `no measured silence of ${HALVES.minBetweenSeconds} s or longer between two sounds (${h.runs.length} sounding runs)`, stretches: [] };
    const stretches = h.stretches.map((s, i) => {
      const which = i === 0 ? "first" : "second";
      const file = path.join(folder, `${stem}.${which}.wav`);
      const len = s.end - s.start;
      const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", String(s.start), "-t", String(len), "-i", wav, "-af", `afade=t=in:st=0:d=${HALVES.fadeSeconds},afade=t=out:st=${Math.max(0, len - HALVES.fadeSeconds)}:d=${HALVES.fadeSeconds}`, "-c:a", "pcm_s16le", file]);
      if (r.status !== 0) throw new Error(`ffmpeg could not cut ${rel(wav)}: ${r.stderr}`);
      const cut = decode16(file);
      let top = 0;
      let full = 0;
      for (const x of cut.samples) {
        top = Math.max(top, Math.abs(x));
        if (Math.abs(x) >= 32767) full++;
      }
      const edge = (from, to) => {
        let m = 0;
        for (let k = from; k < to; k++) m = Math.max(m, Math.abs(cut.samples[k]));
        return r1(20 * Math.log10(Math.max(1, m) / 32768));
      };
      const n20 = Math.round(0.02 * cut.rate);
      const bursts = burstsOf(cut.mono, cut.rate);
      return {
        which, file, start: r3(s.start), end: r3(s.end), sound: { from: r3(s.sound.from), to: r3(s.sound.to) }, seconds: r3(cut.samples.length / cut.rate),
        peakDb: r1(20 * Math.log10(Math.max(1, top) / 32768)), fullScale: full, first20Db: edge(0, n20), last20Db: edge(cut.samples.length - n20, cut.samples.length),
        bursts, soundSeconds: Math.round(bursts.lengths.reduce((t, l) => t + l, 0) * 100) / 100, stopStart: bursts.apart, mono: cut.mono, rate: cut.rate,
      };
    });
    return { stem, wav, takePeakDb, silence: { from: r3(h.silence.from), to: r3(h.silence.to) }, runs: h.runs.map((x) => [r3(x.from), r3(x.to)]), stretches, pick: pickOneSound(stretches) };
  });
};

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const id = args[args.indexOf("--row") + 1];
  const look = args.includes("--look");
  if (!ONE_SOUND.rows.includes(id)) {
    console.error(`${id} is not a row of ${ONE_SOUND.rule} (${ONE_SOUND.rows.join(", ")}). Nothing was done.`);
    process.exit(7);
  }
  const takes = stretchesOf(id);
  for (const t of takes) {
    if (!t.stretches.length) { console.log(`${t.stem}: ${t.why}`); continue; }
    console.log(`${t.stem}: sounding runs ${t.runs.map((x) => `${f2(x[0])} to ${f2(x[1])}`).join(", ")} s; the silence between ${f2(t.silence.from)} and ${f2(t.silence.to)} s (${f2(t.silence.to - t.silence.from)} s)`);
    for (const s of t.stretches) console.log(`  ${s.which} stretch ${f2(s.start)} to ${f2(s.end)} s (${f2(s.seconds)} s): peak ${s.peakDb} dBFS; ${burstsWords(s.bursts)}; its sound ${f2(s.soundSeconds)} s (${s.soundSeconds >= ONE_SOUND.minSoundSeconds - 1e-9 ? "0.30 s or longer" : "shorter than 0.30 s"}); the stop-start check ${s.stopStart ? `names it: ${s.bursts.stopStart.why.join("; ")}` : "does not name it"}; first 20 ms ${s.first20Db} dBFS, last 20 ms ${s.last20Db} dBFS; ${s.fullScale} samples at full scale; ${rel(s.file)}`);
    console.log(`  kept by the rule: ${t.pick < 0 ? "neither stretch" : `the ${t.stretches[t.pick].which} stretch`}`);
  }
  const from = takes.find((t) => t.pick >= 0);
  if (!from) {
    console.log(`${id}: no stretch of its takes can be kept by the rule. Nothing was written into the game; the row stays silent.`);
    process.exit(look ? 0 : 9);
  }
  const s = from.stretches[from.pick];
  const checks = [
    { name: "no clipping", pass: s.fullScale < 3, detail: `${s.fullScale} samples at full scale` },
    { name: "not silent", pass: s.peakDb >= -45, detail: `the file's loudest sample is ${s.peakDb} dBFS` },
    { name: "one sound: the stop-start check does not name the stretch by itself", pass: !s.stopStart, detail: burstsWords(s.bursts) },
    { name: `both ends of the cut lie in the take's silence (${HALVES.silenceDbUnderPeak} dB or more under the take's loudest sample, the tool's own line)`, pass: Math.max(s.first20Db, s.last20Db) <= from.takePeakDb - HALVES.silenceDbUnderPeak + 1e-9, detail: `first 20 ms ${s.first20Db} dBFS, last 20 ms ${s.last20Db} dBFS, the take's peak ${from.takePeakDb} dBFS, the file's peak ${s.peakDb} dBFS` },
  ];
  for (const c of checks) console.log(`  ${c.pass ? "PASS" : "FAIL"}: ${c.name}: ${c.detail}`);
  const passed = checks.every((c) => c.pass);
  if (look) process.exit(0);
  if (!passed) {
    console.log(`${id}: the stretch kept by the rule misses a check. Nothing was written into the game; the row stays silent.`);
    process.exit(9);
  }
  const workRecord = restCutOf(from.stem, id);
  if (!fs.existsSync(workRecord)) {
    console.error(`${id}: the record of the take's cut is not at ${rel(workRecord)} (measure the take again first: sound.mjs scene --rest ${id} --measure). Nothing was done.`);
    process.exit(7);
  }
  const record = JSON.parse(fs.readFileSync(workRecord, "utf8"));
  const cuts = path.join(root, "audio/voice/cuts");
  fs.copyFileSync(s.file, path.join(cuts, `${id}.wav`));
  const sha = createHash("sha256").update(fs.readFileSync(s.file)).digest("hex").slice(0, 16);
  const others = takes.flatMap((t) => t.stretches.filter((x) => x !== s).map((x) => ({ file: rel(x.file), take: t.stem, which: x.which, start: x.start, end: x.end, seconds: x.seconds, peakDb: x.peakDb, soundSeconds: x.soundSeconds, bursts: x.bursts.count, namedStopStart: x.stopStart })));
  const now = {
    ...record,
    take: from.stem,
    scene: { file: rel(from.wav), start: s.start, end: s.end },
    seconds: s.seconds,
    // The one space of the take's timing data, moved with the cut and held inside the file.
    characters: (record.characters ?? []).map((c) => ({ c: c.c, start: r3(Math.min(s.seconds, Math.max(0, c.start + (record.scene?.start ?? 0) - s.start))), end: r3(Math.min(s.seconds, Math.max(0, c.end + (record.scene?.start ?? 0) - s.start))) })),
    noWord: { rule: NOWORD9.rule, stopStart: STOPSTART9.rule, bursts: s.bursts, seconds: s.seconds, listenFirst: noWordReasons(s.bursts, s.seconds)[0] },
    ...pulsesFields(s.mono, s.rate),
    oneSound: {
      rule: ONE_SOUND.rule,
      when: mtNow(),
      take: from.stem,
      runs: from.runs,
      silence: from.silence,
      takePeakDb: from.takePeakDb,
      kept: s.which,
      keptFile: rel(s.file),
      sha256: sha,
      peaksDb: Object.fromEntries(from.stretches.map((x) => [x.which, x.peakDb])),
      soundSeconds: Object.fromEntries(from.stretches.map((x) => [x.which, x.soundSeconds])),
      first20Db: s.first20Db,
      last20Db: s.last20Db,
      others,
      note: "Two sounds with a measured silence between them were in each take of this row; one is kept. UNKNOWN to the build whether the other sound is the row made a second time or a part of it (a breath in before a breath out). Every other stretch of the row's takes is kept under the proposals folder and can be put in its place at no call.",
    },
  };
  delete now.wordTimes;
  delete now.timing;
  fs.writeFileSync(path.join(cuts, `${id}.json`), JSON.stringify(now, null, 1) + "\n");
  const ledger = path.join(root, "audio/LEDGER.csv");
  const rows = readLedger(ledger);
  const index = rows.findIndex((r) => r.row_id === id && r.kind === "voice" && r.note.includes(`kept ${from.stem}.wav`));
  if (index < 0) {
    console.error(`${id}: the ledger has no row of the take ${from.stem}. The cut is written; the ledger is not.`);
    process.exit(8);
  }
  rows[index].note = `${rows[index].note}; cut again with no call (${mtNow()}): ${ONE_SOUND.says}, the ${s.which} stretch (${ONE_SOUND.rule}): checks passed`;
  writeLedger(ledger, rows);
  console.log(`${id}: kept the ${s.which} stretch of ${from.stem}: ${f2(s.seconds)} s, ${burstsWords(s.bursts)}. Wrote ${rel(path.join(cuts, `${id}.wav`))} and .json; the ledger's row of the take says so.`);
}
