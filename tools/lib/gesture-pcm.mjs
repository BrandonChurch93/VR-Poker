// The grant, filename and timing belong to the reviewed raw take. The
// mouth was baked from the lossless input of the two encoders, which can
// be quieter. Neither its path nor its short face digest is proof of it.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { peakAttenuation, voiceCut } from "../../pipeline/sound/lib/cut-wav.mjs";
import { loudness } from "../../pipeline/sound/lib/files.mjs";

const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const read = file => {
  assert.equal(realpathSync(file), file, "linked gesture source");
  return readFileSync(file);
};

// Provenance only, never selection. The exception is this exact transformation,
// not any other level change or another take bearing the same script id.
export function gestureBakeIdentity({ id, cut }, soundSha, gainDb, timingSha) {
  if (id === "F1.42" && cut === "31efaec715e9c6b0e0cd822d6a582b50486fd0928ac1097b3390ad338a01f095") {
    assert.equal(gainDb, -.4);
    assert.equal(soundSha, "8711da5f7c31ee4166d3c6ac8cd50ed6da4bc3000777023b8c1f8118ec77050a");
    assert.equal(timingSha, "865cd9fab306c74acd23d4d44ebe9b71326268d1daf27d086da3ed4b2ad79a49");
    return soundSha;
  }
  assert.equal(soundSha, cut, id + ": unbound levelled bake");
  return undefined;
}

export function gesturePcm({ id, cut, man }, piece, fact, base, limit, cutsDir) {
  assert.match(id, /^F1\.\d\d$/);
  assert.match(cut, /^[a-f0-9]{64}$/);
  assert.equal(piece.id, id);
  assert.equal(piece.index, 0);
  assert.equal(piece.file, "voice/" + id + "." + cut);
  assert.equal(fact.id, id);
  assert.equal(fact.speaker, man);
  assert.equal(fact.source, piece.source);
  const rawDir = "audio/voice/cuts/", name = id + ".wav";
  const rawPath = resolve(cutsDir ?? resolve(base, rawDir), name);
  const raw = read(rawPath);
  assert.equal(hash(raw), cut, id + ": reviewed WAV changed");
  const { gainDb, peakHold } = fact;
  assert.ok(Number.isFinite(limit) && Number.isFinite(gainDb) && Number.isSafeInteger(gainDb * 10) && gainDb <= 0);
  const source = rawDir + (gainDb ? "levelled/" : "") + name;
  assert.equal(piece.source, source, id + ": wrong PCM path");
  const { truePeak } = loudness(rawPath);
  assert.ok(Number.isFinite(truePeak));
  // shipVoice gives one gain for both encodings, before any mix gain.
  let extra = 0;
  if (peakHold != null) {
    assert.ok(peakHold.held === true && peakHold.limitDb === limit);
    assert.ok(Number.isInteger(peakHold.steps) && peakHold.steps >= 1 && peakHold.steps <= 3);
    assert.ok(Number.isFinite(peakHold.turnedDownDb) && Number.isSafeInteger(peakHold.turnedDownDb * 10));
    for (const codec of ["opus", "mp3"]) {
      const file = fact.files[codec];
      assert.ok(Number.isFinite(peakHold.before[codec]));
      assert.ok(Number.isFinite(peakHold.after[codec]) && peakHold.after[codec] <= limit);
      assert.equal(peakHold.after[codec], file.samplePeakDb ?? file.peakDb);
    }
    const over = Math.max(peakHold.before.opus, peakHold.before.mp3) - limit;
    assert.ok(over > 0);
    const first = Math.round((over + .1) * 10) / 10;
    assert.ok(peakHold.steps === 1 ? peakHold.turnedDownDb === first : peakHold.turnedDownDb > first);
    extra = peakHold.turnedDownDb;
  }
  assert.equal(gainDb, Math.round((peakAttenuation(truePeak, limit) - extra) * 10) / 10,
    id + ": unexpected ship gain");
  if (!gainDb) return { rawPath, pcmPath: rawPath, soundSha: cut };

  const pcmPath = resolve(base, source), pcm = read(pcmPath);
  const dir = mkdtempSync(join(tmpdir(), "gesture-pcm-"));
  try {
    const copy = voiceCut(rawPath, join(dir, name), gainDb);
    assert.ok(pcm.equals(readFileSync(copy)), id + ": not the gain-only PCM");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  return { rawPath, pcmPath, soundSha: hash(pcm) };
}
