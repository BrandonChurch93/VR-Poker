// Offline input to the nonshipping inspection path. No stage, encoder,
// register, publication or writes into the supplied packet. The store
// independently binds all returned bytes to six fixed evidence identities.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadAll, makeRow } from "../../pipeline/faces/faces.mjs";
import { fileText } from "../../pipeline/faces/lib/format.mjs";
import { readWav } from "../../pipeline/faces/lib/wav.mjs";
import { timeCuts } from "../../pipeline/sound/timing.mjs";
import { writeFaceFields } from "../../pipeline/sound/facefields.mjs";
import { gesturePcm } from "./gesture-pcm.mjs";

export function preparePulseReview(root, selection, item, voice, sets, read) {
  const { id, cut, man } = selection;
  assert.match(id, /^F1\.(10|11|12|14|42|43)$/);
  assert.match(cut, /^[a-f0-9]{64}$/);
  const all = loadAll({ needDict: false });
  const row = all.rows.find(r => r.id === id);
  assert.ok(row && row.speaker === man && row.kind === "sound" && !row.spoken && !row.sound_id);
  assert.equal(item.pieces.length, 1);
  const piece = item.pieces[0], alias = id + "." + cut;
  assert.equal(voice.gainDb, id === "F1.42" ? -.4 : 0);
  const { rawPath, pcmPath, soundSha } = gesturePcm(selection, piece, voice, root, all.config.mix.truePeakMaxDb);
  assert.equal(rawPath === pcmPath, id !== "F1.42");
  const raw = readFileSync(rawPath), pcm = readFileSync(pcmPath);
  const stem = "audio/voice/cuts/" + id;
  assert.ok(raw.equals(read(stem + ".wav")) && pcm.equals(read(voice.source)));
  const dir = mkdtempSync(join(tmpdir(), "private-pulse-"));
  try {
    const wav = join(dir, id + ".wav"), side = join(dir, id + ".json");
    writeFileSync(wav, raw);
    writeFileSync(side, read(stem + ".json"));
    timeCuts({ cutsDir: dir, ids: [id], write: true, run: false, data: { files: {} } });
    const fields = writeFaceFields(id, { dir, ship: join(dir, "none") });
    assert.ok(fields.wordless && fields.numbers && fields.bursts);
    const timing = readFileSync(side);
    const timingFile = "public/audio/opus/voice/" + alias + ".json";
    assert.ok(timing.equals(read(timingFile)) && timing.equals(read(timingFile.replace("/opus/", "/mp3/"))));
    const timingSha = createHash("sha256").update(timing).digest("hex").slice(0, 16);
    const made = makeRow(all, row, { voice: {
      ...readWav(pcmPath), wavFile: voice.source, wavSeconds: readWav(wav).seconds,
      seconds: piece.seconds, characters: [], wordTimes: [], timing: item.timing,
      timingFile, timingSha, soundSha: soundSha.slice(0, 16),
    } });
    if (pcmPath !== rawPath) made.file.made.pcmSha256 = soundSha;
    const face = Buffer.from(fileText({ ...made.file, id: alias }));
    assert.ok(face.equals(read("public/faces/" + alias + ".json")), id + ": stale face");
    return { selection, item, voice, sets, read, regenerated: { timing, face } };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
