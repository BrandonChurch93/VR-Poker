import assert from "node:assert/strict";
import { decode } from "../../../tools/lib/loader.mjs";
import { truePeakDb } from "../../../tools/lib/mixer.mjs";
import { loudness } from "./files.mjs";

// B50 uses ONE piece for either codec. The manifest writer takes its
// peak from the first set. A nearest-tenth *sample* peak can grant more
// gain than either actual decoder or its inter-sample peaks can take.
// Hold only the private playback gain, never relevel the immutable cut.
export function holdGesturePeak(entry, dest, mix, gainDbOf) {
  const first = entry.files.opus;
  const gain = piece => {
    const g = gainDbOf("voice",piece,mix);
    assert.ok(g.missing === null && Number.isFinite(g.gainDb));
    return g.gainDb;
  };
  const before = gain(first), limit = mix.truePeakMaxDb;
  const readings = ["opus","mp3"].map(codec => {
    const file = entry.files[codec], path = dest(file.file);
    const samples = decode(path);
    assert.ok(samples.length && samples.every(Number.isFinite));
    const sampleDb = 20 * Math.log10(samples.reduce((p,v)=>Math.max(p,Math.abs(v)),0));
    const mixerDb = truePeakDb([samples]);
    const ebuDb = loudness(path).truePeak;
    assert.ok([sampleDb,mixerDb,ebuDb].every(Number.isFinite), "missing decoded peak: " + codec);
    assert.ok(sampleDb <= limit, "decoded sample above ceiling: " + codec);
    // FFmpeg ebur128 reports the nearest tenth. Include its upper
    // rounding edge instead of assuming its displayed value is exact.
    const boundDb = Math.max(sampleDb,mixerDb,ebuDb + .05);
    return {codec, lufs:file.lufs, listedSampleDb:file.peakDb, sampleDb, mixerDb, ebuDb, boundDb};
  });
  const worst = Math.max(...readings.map(r=>r.boundDb));
  if (before + worst > limit) {
    first.samplePeakDb = first.peakDb;
    first.peakBasis = "shared decoded peak upper bound (Opus/MP3, mixer and EBU R128), rounded up";
    first.peakDb = Math.ceil(worst * 10) / 10;
  }
  const after = gain(first);
  assert.ok(after <= before && readings.every(r=>r.boundDb + after <= limit),
    "unsafe shared gesture gain");
  return {limit, before, after, correctionDb:after-before, playbackPeakDb:first.peakDb, readings};
}
