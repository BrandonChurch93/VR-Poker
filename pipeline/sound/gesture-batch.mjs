// Offline, additive candidates only. No register, schedule, or publication step.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { parseArgs } from "node:util";
import { ROOT } from "../faces/faces.mjs";
import { fromSrc } from "../../tools/lib/src.mjs";
import { stageGesture } from "./gesture-ship.mjs";
import { writeManifest, listenFirstOf } from "./lib/ship.mjs";
import { checkGestureMotion } from "./lib/gesture-motion.mjs";
import { gestureBakeIdentity, gesturePcm } from "../../tools/lib/gesture-pcm.mjs";

const { values: args } = parseArgs({ options: {
  out: { type: "string" }, cuts: { type: "string", default: "audio/voice/cuts" },
  list: { type: "string" }, verify: { type: "boolean" }
} });
const root = f => path.resolve(ROOT, f);
const work = root("out/work"), base = root(args.out);
assert.equal(path.dirname(base), work);
assert.match(path.basename(base), /^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/);
assert.equal(fs.realpathSync(root("out")), root("out"));
if (!args.verify && !fs.existsSync(work)) fs.mkdirSync(work);
assert.equal(fs.realpathSync(work), work);
const target = f => path.join(base, f);
const bytes = f => {
  assert.equal(fs.realpathSync(f), f);
  return fs.readFileSync(f);
};
const json = f => JSON.parse(bytes(f));
const sum = f => createHash("sha256").update(bytes(f)).digest("hex");
const put = (f, data) => {
  fs.mkdirSync(path.dirname(target(f)), { recursive: true });
  fs.writeFileSync(target(f), data, { flag: "wx" });
};
const inWork = f => f.startsWith(work + path.sep);
const list = root(args.list), cuts = root(args.cuts);
assert.ok(inWork(list) || list.startsWith(root("tests") + path.sep));
assert.ok(inWork(cuts) || cuts === root("audio/voice/cuts"));
const selected = json(list);
assert.ok(Array.isArray(selected) && selected.length);
const ids = new Set();
for (const row of selected) {
  const { id, wav, json: meta } = row;
  assert.deepEqual(row, { id, wav, json: meta });
  assert.match(id, /^F1\.\d\d$/);
  assert.ok(!ids.has(id), "duplicate selection");
  ids.add(id);
  assert.equal(sum(path.join(cuts, id + ".wav")), wav, id + " WAV");
  assert.equal(sum(path.join(cuts, id + ".json")), meta, id + " metadata");
}
selected.sort((a, b) => a.id.localeCompare(b.id, "en"));
const audio = "public/audio/manifest.json", index = "public/faces/index.json";
const inputs = { manifest: sum(root(audio)), index: sum(root(index)), selected };
const old = json(root(audio)), prior = json(root(index));
const alias = r => r.id + "." + r.wav;
const paths = r => ["opus", "mp3"].flatMap(codec => {
  const stem = "public/audio/" + codec + "/voice/" + alias(r);
  return [stem + (codec === "opus" ? ".ogg" : ".mp3"), stem + ".json"];
}).concat("public/faces/" + alias(r) + ".json");
const record = r => "review/" + r.id + ".json";
const compare = (a, b) => a.id.localeCompare(b.id, "en", { numeric: true });
if (!args.verify) {
  fs.mkdirSync(base);
  const voice = [...old.record.voice], faces = structuredClone(prior);
  for (const r of selected) {
    const out = base + "-" + r.id;
    const receipt = await stageGesture({ id: r.id, sha256: r.wav, cut: path.join(cuts, r.id + ".wav"), out });
    assert.deepEqual(receipt.inputs, { wav: r.wav, json: r.json, manifest: inputs.manifest, index: inputs.index });
    const part = f => path.join(out, f);
    const entry = json(part(audio)).record.voice.find(e => e.id === r.id);
    voice.push(entry);
    faces.rows[alias(r)] = json(part(index)).rows[alias(r)];
    for (const f of paths(r)) {
      assert.equal(sum(part(f)), receipt.output[f]);
      put(f, bytes(part(f)));
    }
    put(record(r), bytes(part("pulse-record.json")));
    if (entry.source === "audio/voice/cuts/levelled/" + r.id + ".wav")
      put(entry.source, bytes(part(entry.source)));
  }
  writeManifest(target(audio), { note: old.note, ...old.record, voice: voice.sort(compare) });
  put(index, JSON.stringify(faces) + "\n");
}

// Reopen the output: check the complete prior inventory, then the exact new files.
const next = json(target(audio)), faces = json(target(index));
const rows = next.record.voice.filter(e => ids.has(e.id));
assert.equal(rows.length, selected.length);
assert.deepEqual(next.record.voice.filter(e => !ids.has(e.id)), old.record.voice);
assert.deepEqual(next.record.voice, [...old.record.voice, ...rows].sort(compare));
assert.deepEqual(next.listenFirst.filter(e => !ids.has(e.row)), old.listenFirst);
assert.equal(next.listenFirst.length, old.listenFirst.length + rows.length);
assert.deepEqual(next.listenFirst, listenFirstOf(next.record));
const items = { ...old.items }, expected = structuredClone(prior);
const { readManifest } = await fromSrc("sound", "manifest.ts");
const { allowedGestures } = await fromSrc("sound", "gesture-approval.ts");
const { readLaughSound } = await fromSrc("faces", "laugh-sound.ts");
const { readPerformance } = await fromSrc("faces", "performance.ts");
const { gainDbOf } = await fromSrc("sound", "levels.ts");
const { manifest, problems } = readManifest(next);
assert.deepEqual(problems, []);
const { mix } = json(root("config/showcase.json"));
const files = [audio, index], proposals = [], readings = [];
for (const r of selected) {
  const id = r.id, stem = alias(r), e = rows.find(x => x.id === id);
  assert.ok(!old.items[id] && !prior.rows[stem] && prior.rows[id].silent);
  items[id] = next.items[id];
  expected.rows[stem] = faces.rows[stem];
  const pathsForRow = paths(r), [opus, timing, mp3, alt, face] = pathsForRow;
  files.push(...pathsForRow, record(r));
  const proposal = { id, cut: r.wav, man: prior.rows[id].man, role: ["F1.12", "F1.13"].includes(id) ? "breath-only" : "wordless" };
  const { rawPath, pcmPath, soundSha } = gesturePcm(proposal, items[id].pieces[0], e, base, mix.truePeakMaxDb, cuts);
  if (pcmPath !== rawPath) files.push(e.source);
  assert.equal(sum(target(timing)), sum(target(alt)));
  const side = json(target(timing)), perf = json(target(face));
  assert.ok(readLaughSound(side) && side.timing.passed && side.timing.cut === r.wav.slice(0, 16));
  assert.deepEqual(side.wordTimes, []);
  assert.deepEqual(side.timing.sound, e.timing.sound);
  assert.ok(readPerformance(perf) && perf.id === stem && !perf.silent && !perf.words.length);
  assert.equal(perf.man, prior.rows[id].man);
  assert.equal(perf.made.sound, soundSha.slice(0, 16));
  assert.equal(perf.made.pcmSha256, gestureBakeIdentity(proposal, soundSha, e.gainDb, sum(target(timing))));
  assert.equal(perf.timing.from, "pulses");
  assert.equal(perf.timing.file, timing);
  assert.equal(perf.timing.sha, sum(target(timing)).slice(0, 16));
  assert.deepEqual(faces.rows[stem], { man: perf.man, silent: false, seconds: perf.seconds,
    bytes: bytes(target(face)).length, checked: perf.timing.checked });
  checkGestureMotion(proposal, perf, () => ({
    rawPath, pcmPath,
    source: e.source, side, timingSha: sum(target(timing)).slice(0, 16),
    item: manifest.items[id], record: json(target(record(r))),
  }));
  assert.ok(!next.listenFirst.find(x => x.row === id).order.includes("another word"));
  proposals.push(proposal);
  const gain = gainDbOf("voice", manifest.items[id].pieces[0], mix);
  assert.equal(gain.missing, null);
  for (const [codec, file, meta] of [["opus", opus, timing], ["mp3", mp3, alt]]) {
    const f = e.files[codec];
    assert.equal(f.file, file);
    assert.equal(f.timing, meta);
    assert.equal(f.sha256, sum(target(file)).slice(0, 16));
    assert.ok(f.readBack.pass && f.rate === 48000 && f.channels === 1 && Number.isFinite(f.lufs));
    const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", target(file), "-f", "f32le", "-"],
      { maxBuffer: 64 * 1024 * 1024 });
    const seconds = pcm.length / 4 / 48000;
    assert.ok(Math.abs(seconds - f.seconds) <= .001 && e.timing.sound.to <= seconds);
    let peak = 0;
    for (let i = 0; i < pcm.length; i += 4) peak = Math.max(peak, Math.abs(pcm.readFloatLE(i)));
    const db = 20 * Math.log10(peak);
    assert.ok(Number.isFinite(db) && db <= mix.truePeakMaxDb);
    readings.push({ id, codec, seconds, frames: perf.frames, sound: e.timing.sound, lufs: f.lufs,
      peakDb: +db.toFixed(5), gainDb: gain.gainDb, adjustedDb: +(db + gain.gainDb).toFixed(5) });
  }
}
assert.deepEqual(allowedGestures(manifest, proposals), proposals);
assert.ok(!allowedGestures(manifest).some(x => ids.has(x.id)));
assert.deepEqual(next, { ...old, items, record: { ...old.record, voice: next.record.voice }, listenFirst: next.listenFirst });
assert.deepEqual(faces, expected);
const output = Object.fromEntries(files.sort().map(f => [f, sum(target(f))]));
const capsule = { status: "offline candidates only; listening unknown", inputs, proposals, output, readings };
assert.equal(sum(root(audio)), inputs.manifest);
assert.equal(sum(root(index)), inputs.index);
assert.ok(readings.every(x => x.adjustedDb <= mix.truePeakMaxDb), JSON.stringify(readings));
if (!args.verify) put("capsule.json", JSON.stringify(capsule, null, 2) + "\n");
assert.deepEqual(json(target("capsule.json")), capsule);
console.log(JSON.stringify({ voices: [old.record.voice.length, next.record.voice.length],
  capsule: sum(target("capsule.json")), readings }, null, 2));
