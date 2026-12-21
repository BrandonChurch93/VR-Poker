// Offline staging only. A completed receipt is not a listening or release decision.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { setsOf, shipVoice, writeManifest, peakFlags, timingFlags, mixLevel } from "./lib/ship.mjs";
import { MEASURES } from "../../tools/lib/mixer.mjs";
import { writeFaceFields } from "./facefields.mjs";
import { loadAll, makeRow, ROOT } from "../faces/faces.mjs";
import { fileText } from "../faces/lib/format.mjs";
import { readWav } from "../faces/lib/wav.mjs";
import { voicedAttack } from "./lib/voiced-attack.mjs";
import { holdGesturePeak } from "./lib/gesture-level.mjs";
import { fromSrc } from "../../tools/lib/src.mjs";
import { gestureBakeIdentity, gesturePcm } from "../../tools/lib/gesture-pcm.mjs";

const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const sum = file => hash(fs.readFileSync(file));
const json = file => JSON.parse(fs.readFileSync(file, "utf8"));
const put = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data, { flag: "wx" });
};
const input = name => path.resolve(ROOT, name);
const inside = (name, prefix) => name.startsWith(input(prefix) + path.sep);

// Never let shipVoice/timeCuts write back to the kept source. The CLI has
// no publish mode. Stage into a previously nonexistent direct child of out/work.
export async function stageGesture({ id, cut, sha256, out }) {
  assert.match(id, /^F1\.\d\d$/);
  assert.match(sha256, /^[0-9a-f]{64}$/);
  const base = input(out), wav = input(cut), meta = wav.replace(/\.wav$/, ".json");
  assert.equal(path.dirname(base), input("out/work"), "use out/work/<new-directory>");
  assert.match(path.basename(base), /^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/);
  assert.ok(!fs.existsSync(base), "staging directory already exists");
  assert.ok(inside(wav, "audio/voice/cuts") || inside(wav, "out/work"), "unexpected cut location");
  assert.notEqual(wav, meta, "expected .wav and matching .json");
  for (const f of [wav, meta]) {
    assert.equal(fs.realpathSync(f), f, "input must not be a link");
    assert.ok(fs.lstatSync(f).isFile());
  }
  const bytes = fs.readFileSync(wav), raw = fs.readFileSync(meta), side = JSON.parse(raw);
  assert.equal(hash(bytes), sha256, "cut digest mismatch");
  const all = loadAll({ needDict: false }), { config } = all;
  const row = all.rows.find(r => r.id === id);
  const { gestureOwners } = await fromSrc("faces", "gesture-cue.ts");
  const { matches } = await fromSrc("sound", "gesture-approval.ts");
  const { readManifest } = await fromSrc("sound", "manifest.ts");
  const { readPerformance } = await fromSrc("faces", "performance.ts");
  const { readLaughSound } = await fromSrc("faces", "laugh-sound.ts");
  assert.ok(row && row.kind === "sound" && row.spoken === "" && !row.sound_id);
  assert.equal(gestureOwners.get(id), row.speaker, "not a gesture owner");
  assert.ok(!["F1.21", "F1.28", "F1.30", "F1.15", "F1.40"].includes(id), "held or exhausted");
  assert.equal(side.id, id);
  assert.equal(side.kind, "sound");
  assert.equal(side.speaker, row.speaker, "wrong speaker");
  assert.equal(side.model, "eleven_v4", "wrong model");
  assert.ok(side.voice_id && side.voice_id === config.elevenlabs.voices[row.speaker].id, "wrong voice");
  assert.ok([id, "rest9"].includes(side.piece), "not an individual cut");
  assert.ok(side.words == null && typeof side.text_sent === "string" && side.text_sent.trim());
  for (const chars of [side.characters, side.charactersAsCame ?? []]) {
    assert.ok(Array.isArray(chars) && chars.every(c => typeof c.c === "string" && !c.c.trim()), "spoken characters");
  }
  for (const words of [side.wordTimes, side.timing?.words]) if (words != null) assert.deepEqual(words, []);
  if (side.timing?.cut) assert.ok([sha256, sha256.slice(0, 16)].includes(side.timing.cut), "stale timing");
  assert.ok(!side.timing?.headTrim && side.timing?.passed !== false);
  const stem = id + "." + sha256;
  const indexPath = "public/faces/index.json", manifestPath = "public/audio/manifest.json";
  const index = json(input(indexPath)), old = all.manifest;
  assert.ok(index.rows[id]?.silent === true && index.rows[id].man === row.speaker && !index.rows[stem]);
  assert.ok(!old.items[id] && !old.record.voice.some(v => v.id === id) &&
    !old.notShipped.some(v => v.row === id), "already listed or excluded");
  assert.ok(!fs.existsSync(input("public/faces/" + stem + ".json")));
  fs.mkdirSync(input("out/work"), { recursive: true });
  assert.equal(fs.realpathSync(input("out/work")), input("out/work"));
  fs.mkdirSync(base);
  const dest = f => path.join(base, f);
  const source = "audio/voice/cuts/" + id + ".wav";
  const staged = dest(source), cutsDir = path.dirname(staged), shipDir = dest("public/audio");
  put(staged, bytes);
  put(dest(source.replace(/\.wav$/, ".json")), raw);
  const pcm = readWav(staged);
  assert.ok(pcm.rate === 48000 && pcm.samples.every(Number.isFinite), "requires 48 kHz PCM");
  assert.ok(Number.isFinite(side.seconds) && Math.abs(side.seconds - pcm.seconds) <= .001, "duration mismatch");
  const sets = setsOf(json(input("audio/FORMAT.json")));
  assert.deepEqual(sets.map(s => [s.name, s.ext]), [["opus", "ogg"], ["mp3", "mp3"]]);
  const entry = shipVoice(id, { root: base, cutsDir, shipDir, sets, checks: config.elevenlabs.checks,
    truePeakMaxDb: config.mix.truePeakMaxDb, timing: { run: false, data: { files: {} } } });
  assert.ok(entry?.timing.passed && entry.timing.state === "no words" && !entry.timing.words.length);
  const fields = writeFaceFields(id, { dir: cutsDir, ship: shipDir });
  assert.ok(fields.wordless && fields.bursts && fields.numbers, "no pulse data");
  const output = {};
  const remember = file => { output[file] = sum(dest(file)); };
  for (const set of sets) {
    const f = entry.files[set.name];
    // FFmpeg's integrated meter cannot form a block below 400 ms. Use
    // B46's actual K-weighted energy, separately on each encoded file.
    // A missing integrated result on a full block is still a failure.
    if (pcm.samples.length < .4 * pcm.rate) {
      const level = mixLevel(dest(f.file));
      assert.equal(level.measure, MEASURES.whole);
      assert.ok(Number.isFinite(level.lufs) && level.lufs > -70, "silent short cut");
      Object.assign(f, level);
    }
    assert.ok(f.readBack.pass && Number.isFinite(f.peakDb) && f.peakDb <= config.mix.truePeakMaxDb &&
      Number.isFinite(f.lufs) && f.rate === pcm.rate && f.channels === 1, "unusable codec level/readback: " + set.name);
    assert.ok(entry.timing.sound.from >= 0 && entry.timing.sound.to <= f.seconds);
    for (const key of ["file", "timing"]) {
      const next = "public/audio/" + set.name + "/voice/" + stem + (key === "file" ? "." + set.ext : ".json");
      assert.ok(!fs.existsSync(input(next)), "digest path already exists");
      fs.renameSync(dest(f[key]), dest(next));
      f[key] = next;
      remember(next);
    }
    const sidecar = json(dest(f.timing));
    assert.ok(readLaughSound(sidecar) && sidecar.timing.passed && sidecar.timing.cut === sha256.slice(0, 16));
    assert.deepEqual(sidecar.wordTimes, []);
    assert.equal(output[f.file].slice(0, 16), f.sha256);
  }
  assert.equal(output[entry.files.opus.timing], output[entry.files.mp3.timing]);
  const { gainDbOf } = await fromSrc("sound", "levels.ts");
  const level = holdGesturePeak(entry, dest, config.mix, gainDbOf);
  entry.listenFirst = ["Wordless gesture " + id + ": review the named cut; listening unknown.",
    ...peakFlags(entry, config.mix, "opus"), ...timingFlags(entry)];
  const voice = [...old.record.voice, entry].sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
  writeManifest(dest(manifestPath), { note: old.note, ...old.record, voice });
  const shipped = json(dest(manifestPath));
  for (const [key, item] of Object.entries(old.items)) assert.deepEqual(shipped.items[key], item, "unrelated item " + key);
  assert.deepEqual(shipped.notShipped, old.notShipped);
  assert.deepEqual(shipped.sets, old.sets);
  const { manifest, problems } = readManifest(shipped);
  assert.deepEqual(problems, []);
  const proposal = { id, man: row.speaker, cut: sha256,
    role: ["F1.12", "F1.13"].includes(id) ? "breath-only" : "wordless" };
  assert.ok(matches(manifest, proposal), "gesture metadata would not load");
  const item = manifest.items[id], timingFile = entry.files.opus.timing;
  assert.equal(gainDbOf("voice", item.pieces[0], config.mix).gainDb, level.after);
  const { pcmPath: faceWav, soundSha } = gesturePcm(proposal, shipped.items[id].pieces[0], entry, base, config.mix.truePeakMaxDb);
  const pcmSha256 = gestureBakeIdentity(proposal, soundSha, entry.gainDb, output[timingFile]);
  const made = makeRow(all, row, { voice: { ...readWav(faceWav), wavFile: entry.source,
    wavSeconds: pcm.seconds, seconds: item.pieces[0].seconds, characters: [], wordTimes: [],
    timing: item.timing, timingFile, timingSha: output[timingFile].slice(0, 16), soundSha: soundSha.slice(0, 16) } });
  if (pcmSha256) made.file.made.pcmSha256 = pcmSha256;
  // A second key leaves giveActFile and the button-stage silent animation untouched.
  const face = "public/faces/" + stem + ".json";
  const text = fileText({ ...voicedAttack(made.file, made.voice), id: stem });
  const perf = readPerformance(JSON.parse(text));
  assert.ok(perf && !perf.silent && !perf.words.length && perf.timing.from === "pulses" && perf.man === row.speaker);
  put(dest(face), text);
  index.rows[stem] = { man: perf.man, silent: false, seconds: perf.seconds,
    bytes: Buffer.byteLength(text), checked: perf.timing.checked };
  put(dest(indexPath), JSON.stringify(index) + "\n");
  put(dest("pulse-record.json"), JSON.stringify(made.record, null, 2) + "\n");
  for (const f of [face, indexPath, manifestPath, source, source.replace(/\.wav$/, ".json"),
    entry.source, "pulse-record.json"]) remember(f);
  const receipt = { proposal, pulse: stem, inputs: { wav: sha256, json: hash(raw),
    index: sum(input(indexPath)), manifest: sum(input(manifestPath)) }, output, level };
  put(dest("receipt.json"), JSON.stringify(receipt, null, 2) + "\n");
  return receipt;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: Object.fromEntries(["id", "cut", "sha256", "out"].map(k => [k, { type: "string" }])) });
  console.log(JSON.stringify(await stageGesture(values), null, 2));
}
