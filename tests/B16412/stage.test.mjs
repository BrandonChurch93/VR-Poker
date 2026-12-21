import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { stageGestures } from "../../pipeline/sound/gesture-pack/stage.mjs";

const voices = createRequire(import.meta.url)("../../config/showcase.json").elevenlabs.voices;
const baseline = readFileSync(new URL("../../public/audio/manifest.json", import.meta.url));
const sha = b => createHash("sha256").update(b).digest("hex");
const dest = "out/work/gesture-proposal";

// Only synthetic identification strings, as in the compiler tests. Nothing
// drawn from any real recording. All outputs stay in ignored private test roots.
function synthetic(id, man, role) {
  const original = "audio/voice/cuts/" + id + ".wav";
  const source = "audio/voice/cuts/levelled/" + id + ".wav";
  const bytes = new Map();
  for (const path of [original, source]) {
    const b = Buffer.from("RIFFtestWAVEfmt " + ".".repeat(32) + path);
    b.writeUInt16LE(1, 22);
    b.writeUInt32LE(48000, 24);
    bytes.set(path, b);
  }
  const review = { id, man, role, cut: sha(bytes.get(source)), original: sha(bytes.get(original)),
    approved: true, model: "eleven_v4", review: "synthetic isolated test" };
  const timing = { passed: true, state: "no words", by: "nothing to time",
    why: "the row has no spoken word", toleranceSeconds: 0.1, firstWordAfterSound: null,
    sound: { from: 0.06, to: 0.91 } };
  const identity = { id, piece: id, speaker: man, kind: "sound", seconds: 1 };
  const row = { ...identity, source, gainDb: -1, timing: { ...timing, words: [] }, files: {} };
  const json = Buffer.from(JSON.stringify({ ...identity, made: "one line alone",
    model: review.model, voice_id: voices[man].id, take: id + ".take1",
    scene: { file: "audio/voice/source/" + id + ".take1.wav", start: 0, end: 1 },
    words: null, characters: [], wordTimes: [], timing: { ...timing, tool: null,
      cut: review.original.slice(0, 16) } }, null, 1));
  review.timing = sha(json);
  for (const [set, data] of [
    ["opus", "OggS" + ".".repeat(24) + "OpusHead\x01\x01TEST ONLY "],
    ["mp3", "\xff\xfb\x54\xc0TEST ONLY "]
  ]) {
    const b = Buffer.from(data + id, "latin1");
    const path = "public/audio/" + set + "/voice/" + id;
    const file = path + (set === "opus" ? ".ogg" : ".mp3");
    bytes.set(file, b);
    bytes.set(path + ".json", Buffer.from(json));
    review[set] = sha(b);
    row.files[set] = { file, timing: path + ".json", bytes: b.length, sha256: sha(b).slice(0, 16),
      readBack: { pass: true }, rate: 48000, channels: 1, seconds: 1, lufs: -20, peakDb: -2 };
  }
  review.record = sha(JSON.stringify(row));
  return { review, pkg: { row, bytes } };
}

function isolated(fn) {
  const cwd = process.cwd();
  for (const dir of ["out", "out/work"]) {
    if (!lstatSync(dir, { throwIfNoEntry: false })) mkdirSync(dir, { mode: 0o700 });
    assert.ok(lstatSync(dir).isDirectory());
  }
  const root = mkdtempSync("out/work/.b16412-test-");
  try { process.chdir(root); fn(); } finally { process.chdir(cwd); }
}

test("two independent rows: all eight verified, only four path substitutions per record", () => isolated(() => {
  mkdirSync("out/work", { recursive: true });
  const batch = [synthetic("F1.12", "Sal", "breath-only"), synthetic("F1.28", "Vince", "toothpick")];
  const reviews = batch.map(e => e.review);
  const incoming = batch.map(e => e.pkg).reverse();
  const before = structuredClone(incoming);
  const result = stageGestures(baseline, reviews, incoming);
  assert.deepEqual(structuredClone(incoming), before);
  assert.equal(result.directory, dest);
  assert.deepEqual(readdirSync("out/work"), ["gesture-proposal"]);
  const report = readFileSync(dest + "/proposal.json");
  assert.deepEqual(JSON.parse(report), { audit: result.audit, proposed: result.proposed });
  const full = readFileSync(dest + "/public/audio/manifest.json");
  assert.equal(sha(full), result.audit.manifest);
  assert.equal(sha(baseline), result.audit.baseline);
  assert.deepEqual(JSON.parse(full), result.manifest);
  const original = JSON.parse(baseline);
  const { items, record } = result.manifest;
  assert.deepEqual(record.voice.slice(0, -2), original.record.voice);
  for (const [index, { review, pkg }] of batch.entries()) {
    const { id, man, role, cut } = review;
    assert.deepEqual(result.proposed[index], { id, man, role, cut });
    const row = record.voice.find(r => r.id === id);
    const audit = result.audit.rows[index];
    assert.equal(audit.originalRecord, sha(JSON.stringify(pkg.row)));
    assert.equal(audit.stagedRecord, sha(JSON.stringify(row)));
    const copy = structuredClone(pkg.row);
    const stem = "voice/" + id + "." + cut;
    assert.equal(items[id].pieces[0].file, stem);
    assert.deepEqual(items[id].timing.sound, row.timing.sound);
    assert.equal(audit.members.length, 4);
    for (const [set, ext] of [["opus", "ogg"], ["mp3", "mp3"]]) {
      const path = "public/audio/" + set + "/" + stem;
      copy.files[set].file = path + "." + ext;
      copy.files[set].timing = path + ".json";
      for (const [field, digest] of [["file", review[set]], ["timing", review.timing]]) {
        const rel = copy.files[set][field];
        assert.equal(sha(readFileSync(join(dest, rel))), digest);
        assert.deepEqual(audit.members.find(m => m.path === rel), { path: rel, sha256: digest });
        assert.equal(existsSync(join(dest, pkg.row.files[set][field])), false);
      }
    }
    assert.deepEqual(row, copy);
    delete items[id];
  }
  assert.deepEqual(items, original.items);
  assert.throws(() => stageGestures(baseline, reviews, incoming), /already exists/);
  assert.deepEqual(readFileSync(dest + "/proposal.json"), report);
}));

test("reject changed baseline, duplicate/replayed authority, wrong paths, corrupt last byte before staging", () => isolated(() => {
  mkdirSync("out/work", { recursive: true });
  const { review, pkg } = synthetic("F1.42", "Donnie", "wordless");
  const modified = JSON.parse(baseline);
  modified.record.voice.pop();
  assert.throws(() => stageGestures(Buffer.from(JSON.stringify(modified)), [review], [pkg]), /pristine/);
  assert.throws(() => stageGestures(baseline, [], [pkg]), /review/);
  assert.throws(() => stageGestures(baseline, [review, review], [pkg, pkg]), /duplicate/);
  const changed = structuredClone(pkg);
  changed.row.files.opus.file = "../../other";
  assert.throws(() => stageGestures(baseline, [{ ...review, record: sha(JSON.stringify(changed.row)) }], [changed]), /path/);
  const second = synthetic("F1.09", "Sal", "wordless");
  const b = second.pkg.bytes.get(second.pkg.row.files.mp3.timing);
  b[b.length - 1] ^= 1;
  assert.throws(() => stageGestures(baseline, [review, second.review], [pkg, second.pkg]), /unreviewed bytes/);
  assert.deepEqual(readdirSync("out/work"), []);
}));

for (const path of ["out", "out/work", dest]) test("no symlink traversal: " + path, () => isolated(() => {
  mkdirSync("elsewhere");
  if (path !== "out") mkdirSync("out");
  if (path === dest) mkdirSync("out/work");
  symlinkSync(join(process.cwd(), "elsewhere"), path);
  const { review, pkg } = synthetic("F1.13", "Sal", "breath-only");
  assert.throws(() => stageGestures(baseline, [review], [pkg]), /ENOTDIR|ELOOP|already exists/);
  assert.deepEqual(readdirSync("elsewhere"), []);
  assert.ok(lstatSync(path).isSymbolicLink());
}));
