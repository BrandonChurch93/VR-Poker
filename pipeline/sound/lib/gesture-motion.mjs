import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { loadAll, makeRow } from "../../faces/faces.mjs";
import { wordlessKind } from "../../faces/lib/perform.mjs";
import { readWav } from "../../faces/lib/wav.mjs";
import { soundOfSamples } from "./retime.mjs";

function motion(perf, name) {
  const encoded = perf.curves[name];
  assert.equal(typeof encoded, "string", name + ": missing or constant");
  const bytes = Buffer.from(encoded, "base64");
  assert.equal(bytes.toString("base64"), encoded, name + ": bad encoding");
  assert.equal(bytes.length, perf.frames, name + ": length");
  assert.ok(bytes.some(Boolean) && !bytes[0] && !bytes.at(-1), name + ": motion and edge rest");
}

const hash = file => {
  assert.equal(fs.realpathSync(file), file);
  return createHash("sha256").update(fs.readFileSync(file)).digest("hex");
};

// Route by the selected script id, never by which channels a candidate supplied.
// This checks motion only; the batch still checks ownership and every proposal.
export function checkGestureMotion({ id, cut, man, role }, perf, whistleInputs) {
  assert.equal(perf.id, id + "." + cut);
  if (id !== "F1.38" && id !== "F1.39") return motion(perf, "jawOpen");
  assert.equal(man, "Donnie");
  assert.equal(role, "wordless");
  const all = loadAll({ needDict: false }), row = all.rows.find(r => r.id === id);
  assert.ok(row?.speaker === man && row.kind === "sound" && row.spoken === "" && !row.sound_id);
  assert.match(row.text, /\bwhistl(?:e|ing)\b/i);
  const { kind } = wordlessKind(all.data.wordless, row.text);
  assert.equal(kind.kind, "hum");
  assert.deepEqual(Object.keys(kind.pulse), ["mouthPucker"]);
  assert.deepEqual(Object.keys(kind.hold).sort(), ["mouthPressLeft", "mouthPressRight"]);
  for (const name of ["mouthPucker", "mouthPressLeft", "mouthPressRight"]) motion(perf, name);

  const { rawPath, pcmPath, source, side, timingSha, item, record } = whistleInputs();
  assert.equal(hash(rawPath), cut);
  assert.ok(side.id === id && side.speaker === man && side.kind === "sound");
  assert.equal(side.timing.cut, cut.slice(0, 16));
  const raw = readWav(rawPath);
  assert.equal(raw.rate, 48000);
  const { from, to } = soundOfSamples(raw.samples, raw.rate);
  assert.ok(to > from);
  assert.deepEqual(side.timing.sound, { from, to });
  assert.deepEqual(item.timing.sound, { from, to });

  // Same two inputs as stageGesture: original duration, actual playback PCM.
  // Recompute holds, accents and step picks too: moving all channels together
  // must not allow an internally consistent but off-beat alias to pass.
  const soundSha = hash(pcmPath).slice(0, 16), pcm = readWav(pcmPath);
  assert.equal(pcm.rate, raw.rate);
  assert.equal(pcm.samples.length, raw.samples.length);
  const made = makeRow(all, row, { voice: {
    ...pcm, wavFile: source, wavSeconds: raw.seconds, seconds: item.pieces[0].seconds,
    characters: [], wordTimes: [], timing: item.timing,
    timingFile: "public/audio/opus/voice/" + perf.id + ".json", timingSha, soundSha,
  } });
  assert.deepEqual(perf, { ...JSON.parse(made.text), id: perf.id }, id + ": not the PCM whistle bake");
  assert.deepEqual(record, JSON.parse(JSON.stringify(made.record)), id + ": stale pulse record");
}
