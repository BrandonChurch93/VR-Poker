// node --test tests/B16902/check.mjs (requires ffmpeg; no API or public writes).
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync,
  rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { gesturePcm } from "../../tools/lib/gesture-pcm.mjs";
import { voiceCut } from "../../pipeline/sound/lib/cut-wav.mjs";
import { loudness } from "../../pipeline/sound/lib/files.mjs";

const id = "F1.42", man = "Donnie", limit = -1;
const original = new URL("../../audio/voice/cuts/F1.42.wav", import.meta.url);
const reviewed = "31efaec715e9c6b0e0cd822d6a582b50486fd0928ac1097b3390ad338a01f095";
const levelled = "8711da5f7c31ee4166d3c6ac8cd50ed6da4bc3000777023b8c1f8118ec77050a";
const hash = file => createHash("sha256").update(readFileSync(file)).digest("hex");
function fixture(t, { external = false, quiet = false, gainDb = quiet ? 0 : -.4 } = {}) {
  const dir = mkdtempSync(join(realpathSync(tmpdir()), "B16902-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const base = join(dir, "batch"), cutsDir = external ? join(dir, "input") : undefined;
  const rawDir = "audio/voice/cuts/", source = rawDir + (gainDb ? "levelled/" : "") + id + ".wav";
  const rawPath = join(cutsDir ?? join(base, rawDir), id + ".wav");
  mkdirSync(dirname(rawPath), { recursive: true });
  assert.equal(hash(original), reviewed);
  if (quiet) voiceCut(original.pathname, rawPath, -6);
  else copyFileSync(original, rawPath);
  const cut = hash(rawPath), pcmPath = voiceCut(rawPath, join(base, source), gainDb);
  const a = { id, man, cut }, piece = { id, index: 0, file: "voice/" + id + "." + cut, source };
  const fact = { id, speaker: man, source, gainDb };
  const verify = (grant = a, p = piece, record = fact, ceiling = limit) =>
    gesturePcm(grant, p, record, base, ceiling, cutsDir);
  return { a, piece, fact, rawPath, pcmPath, verify };
}
for (const external of [false, true]) {
  const mode = external ? "external batch cuts" : "offline mix tree";
  test(mode + ": reviewed identity plus the exact gain-only face input", t => {
    const { a, rawPath, pcmPath, verify } = fixture(t, { external });
    assert.equal(loudness(rawPath).truePeak, -.6);
    assert.equal(hash(pcmPath), levelled);
    assert.equal(a.cut, reviewed);
    assert.deepEqual(verify(), { rawPath, pcmPath, soundSha: levelled });
    assert.equal(hash(rawPath), reviewed);
    assert.equal(hash(pcmPath), levelled);
  });
  test(mode + ": an unattenuated voice uses the input itself", t => {
    const { a, rawPath, pcmPath, verify } = fixture(t, { external, quiet: true });
    assert.equal(pcmPath, rawPath);
    assert.deepEqual(verify(), { rawPath, pcmPath, soundSha: a.cut });
  });
}
for (const path of ["rawPath", "pcmPath"]) {
  test("changing even one sample fails: " + path, t => {
    const f = fixture(t), b = readFileSync(f[path]);
    b[804] ^= 1;
    writeFileSync(f[path], b);
    assert.throws(() => f.verify(), path === "rawPath" ? /reviewed WAV/ : /gain-only PCM/);
  });
  test("a link to identical bytes is not the named file: " + path, t => {
    const f = fixture(t), file = f[path];
    renameSync(file, file + ".copy");
    symlinkSync(file + ".copy", file);
    assert.throws(() => f.verify(), /linked gesture source/);
  });
}
test("speaker, row, digest, alias, piece number and the two source records must agree", t => {
  const { verify, a, piece, fact } = fixture(t);
  for (const change of [{ man: "Vince" }, { id: "F1.43" }, { id: "../F1.42" }, { cut: a.cut.slice(0, 16) }])
    assert.throws(() => verify({ ...a, ...change }));
  const cut = reviewed.slice(0, 63) + "4";
  assert.throws(() => verify({ ...a, cut }, { ...piece, file: "voice/" + id + "." + cut }), /reviewed WAV/);
  for (const change of [{ file: "voice/" + id + "." + levelled }, { index: 1 }, { id: "F1.43" }])
    assert.throws(() => verify(a, { ...piece, ...change }));
  for (const source of ["audio/voice/cuts/F1.42.wav", "audio/voice/cuts/levelled/F1.43.wav",
    "audio/voice/cuts/levelled/../levelled/F1.42.wav"]) {
    assert.throws(() => verify(a, piece, { ...fact, source }));
    assert.throws(() => verify(a, { ...piece, source }, { ...fact, source }), /wrong PCM path/);
  }
});
test("reject invalid gain, omitted attenuation and the wrong gain even with matching WAV bytes", t => {
  const { a, piece, fact, verify } = fixture(t);
  for (const gainDb of [null, NaN, Infinity, -Infinity, .4, "-0.4", -.41, -.6, 0])
    assert.throws(() => verify(a, piece, { ...fact, gainDb }));
  assert.throws(() => verify(a, piece, fact, NaN));
  for (const gainDb of [0, -.5]) {
    const wrong = fixture(t, { gainDb });
    assert.throws(() => wrong.verify(), /unexpected ship gain/);
  }
});
test("a decoded overshoot needs a consistent, successful ship hold, not the mix peak", t => {
  const { a, piece, fact, verify, pcmPath } = fixture(t, { gainDb: -.7 });
  const peakHold = { before: { opus: -.8, mp3: -1.1 }, after: { opus: -1.1, mp3: -1.4 },
    steps: 1, held: true, limitDb: -1, turnedDownDb: .3 };
  const files = { opus: { samplePeakDb: -1.1, peakDb: -.9 }, mp3: { peakDb: -1.4 } };
  const check = change => verify(a, piece, { ...fact, files, peakHold: { ...peakHold, ...change } });
  assert.equal(check({}).soundSha, hash(pcmPath));
  for (const change of [{ held: false }, { steps: 0 }, { steps: 4 }, { limitDb: -.8 }, { turnedDownDb: .1 },
    { before: { opus: -1, mp3: -1.1 } }, { before: { opus: -.5, mp3: -1.1 } },
    { after: { opus: -.9, mp3: -1.4 } }, { after: { opus: -1.2, mp3: -1.4 } }])
    assert.throws(() => check(change));
});
