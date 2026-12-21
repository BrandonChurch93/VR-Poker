// Read-only: reconstruct the original bake from a private standalone stage.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, realpathSync } from "node:fs";
import { resolve, sep } from "node:path";
import { loadAll, makeRow } from "../../pipeline/faces/faces.mjs";
import { fileText, shownFrame } from "../../pipeline/faces/lib/format.mjs";
import { readWav } from "../../pipeline/faces/lib/wav.mjs";
import { voicedAttack } from "../../pipeline/sound/lib/voiced-attack.mjs";
import { faceFields } from "../../pipeline/sound/lib/noword.mjs";
import { voicedFrames } from "../../pipeline/sound/lib/pitch.mjs";

const dir = resolve(process.argv[2]);
assert.ok(dir.startsWith(resolve("out/work") + sep));
const hash = data => createHash("sha256").update(data).digest("hex");
const read = file => {
  const p = resolve(dir, file);
  assert.ok(p.startsWith(dir + sep));
  assert.equal(realpathSync(p), p);
  return readFileSync(p);
};
const id = "F1.07", cut = "5f2aa93077b04da938dda4e2c5e02eca4977349cf7aa815b19015214bbdae19d";
const stem = id + "." + cut;
const wavFile = "audio/voice/cuts/F1.07.wav", timingFile = "public/audio/opus/voice/" + stem + ".json";
const sideHash = "fd0b232bf686528b58be964dcab713b0efa69d92904f31e10343fb321705d9b0";
const media = {
  [wavFile]: cut, [timingFile]: sideHash,
  ["public/audio/mp3/voice/" + stem + ".json"]: sideHash,
  ["public/audio/opus/voice/" + stem + ".ogg"]: "85f91b3c25474bcd00dffeb8d51e9e581b257ab1f25187576b86e85a34800085",
  ["public/audio/mp3/voice/" + stem + ".mp3"]: "102792ac39f4fd8be6959130fa84d5d73012e60c25b192e950b385f8e747504b",
};
const verify = () => { for (const [file, digest] of Object.entries(media)) assert.equal(hash(read(file)), digest); };
verify();
const wav = readWav(resolve(dir, wavFile)), side = JSON.parse(read(timingFile));
const fields = faceFields(wav.samples, wav.rate);
assert.deepEqual(fields.level30, side.level30);
assert.deepEqual(fields.bursts, side.bursts);
const item = JSON.parse(read("public/audio/manifest.json")).items[id];
const all = loadAll({needDict:false}), row = all.rows.find(r => r.id === id);
const made = makeRow(all, row, {voice:{...wav, wavFile, wavSeconds:wav.seconds, seconds:item.pieces[0].seconds,
  characters:[], wordTimes:[], timing:item.timing, timingFile, timingSha:sideHash.slice(0,16), soundSha:cut.slice(0,16)}});
const serialize = file => fileText({...file, id:stem});
const before = serialize(made.file);
assert.equal(hash(before), "d8d28a8314a4e08d418d1fe363dde4e30b07c60d522598aa34e049156030e012");
assert.equal(before, read("public/faces/" + stem + ".json").toString());
const baseline = JSON.parse(before);
const next = JSON.parse(serialize(voicedAttack(made.file, made.voice)));
assert.equal(serialize(made.file), before);
const jaw = face => [...Buffer.from(face.curves.jawOpen, "base64")];
const a = jaw(baseline), b = jaw(next);
const stepped = file => [0,1,2,3].map(step => jaw(file)[shownFrame(file,0,step)]);
console.log(JSON.stringify({cut, sideHash, level30:side.level30.slice(0,8), sound:side.timing.sound,
  bursts:side.bursts, baseline:hash(before), corrected:hash(fileText(next)), old:a, next:b,
  stepsBefore:stepped(baseline), stepsAfter:stepped(next)}));
for (let f = 3; f <= 16; f++) {
  const end = Math.round(f * wav.rate / next.hz);
  const w = wav.samples.subarray(end - Math.round(.04 * wav.rate), end);
  const db = 10 * Math.log10(w.reduce((p,x) => p + x*x, 0) / w.length);
  console.log(JSON.stringify({f, dBFS:db, pitch:voicedFrames(w,wav.rate)[0]?.hz ?? null, old:a[f], next:b[f]}));
}
assert.deepEqual({...next, curves:{...next.curves, jawOpen:baseline.curves.jawOpen}}, baseline);
assert.equal(a.findIndex(Boolean),14);
assert.equal(b.findIndex(Boolean),8);
assert.ok(b.slice(8,14).every(x => x > 0 && x <= a[14]));
assert.deepEqual(b.slice(14),a.slice(14));
assert.deepEqual(stepped(baseline).slice(0,3),[0,0,0]);
assert.ok(stepped(next)[2] > 0);
for (let phase = 0; phase < next.steps.per; phase++) {
  const shown = [...next.steps.picks[phase]].map((_, step) => shownFrame(next,phase,step));
  assert.ok(shown.some(f => f >= 8 && f < 12 && b[f] > 0));
}
verify();
console.log("PASS: exact baseline, causal onset, all step phases, preserved media, timing and motion");
