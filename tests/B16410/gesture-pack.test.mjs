import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { compileGestures } from "../../pipeline/sound/gesture-pack/compile.mjs";

const load = createRequire(import.meta.url);
const { items } = load("../../public/audio/manifest.json");
const { voices } = load("../../config/showcase.json").elevenlabs;
const lines = load("../../script/lines.json");
const sha = b => createHash("sha256").update(b).digest("hex");
const fresh = () => ({ items, files: new Map() });

// Identification bytes and text only. No playable media, disk files or approvals.
function sample(id = "F1.07", gainDb = 0, change = () => {}) {
  const man = lines.find(x => x.id === id).speaker;
  const role = ["F1.12", "F1.13"].includes(id) ? "breath-only" : id === "F1.28" ? "toothpick" : "wordless";
  const bytes = new Map();
  const original = "audio/voice/cuts/" + id + ".wav";
  const source = gainDb ? "audio/voice/cuts/levelled/" + id + ".wav" : original;
  for (const path of [original, source]) {
    const b = Buffer.from("RIFFtestWAVEfmt " + ".".repeat(32) + path);
    b.writeUInt16LE(1, 22);
    b.writeUInt32LE(48000, 24);
    bytes.set(path, b);
  }
  const a = { id, man, role, approved: true, model: "eleven_v4", review: "test only",
    original: sha(bytes.get(original)), cut: sha(bytes.get(source)) };
  const timing = { passed: true, state: "no words", by: "nothing to time",
    why: "the row has no spoken word", toleranceSeconds: 0.1,
    sound: { from: 0.01, to: 0.92 }, firstWordAfterSound: null };
  const row = { id, piece: id, speaker: man, kind: "sound", source, gainDb, seconds: 1,
    timing: { ...timing, words: [] }, files: {} };
  const side = { id, piece: id, speaker: man, kind: "sound", model: a.model, voice_id: voices[man].id,
    made: "one line alone", take: id + ".take1", seconds: 1, words: null, characters: [], wordTimes: [],
    scene: { file: "audio/voice/source/" + id + ".take1.wav", start: 0, end: 1 },
    timing: { ...timing, tool: null, cut: a.original.slice(0, 16) } };
  const encodes = {
    opus: Buffer.from("OggS" + ".".repeat(24) + "OpusHead\x01\x01TEST ONLY " + id),
    mp3: Buffer.from("\xff\xfb\x54\xc0TEST ONLY " + id, "latin1")
  };
  for (const [set, b] of Object.entries(encodes)) {
    const stem = "public/audio/" + set + "/voice/" + id;
    a[set] = sha(b);
    row.files[set] = { file: stem + (set === "opus" ? ".ogg" : ".mp3"), timing: stem + ".json",
      bytes: b.length, seconds: 1, rate: 48000, channels: 1, sha256: a[set].slice(0, 16),
      lufs: set === "opus" ? -19 : -21, peakDb: -3, readBack: { pass: true } };
  }
  change(row, side, a);
  const json = Buffer.from(JSON.stringify(side, null, 1) + "\n");
  a.timing = sha(json);
  a.record = sha(JSON.stringify(row));
  for (const [set, f] of Object.entries(row.files)) {
    bytes.set(f.file, encodes[set]);
    bytes.set(f.timing, Buffer.from(json));
  }
  return { a, pkg: { row, bytes } };
}
const run = ({ a, pkg }, destination = fresh()) => compileGestures([a], [pkg], destination);

test("20 missing, eligible F1 rows; first-set projection, both sets, only hashed paths", () => {
  const batch = lines.filter(l => l.block === "F1" && !items[l.id] &&
    !["F1.17", "F1.44"].includes(l.id)).map(l => sample(l.id));
  assert.equal(batch.length, 20);
  const result = compileGestures(batch.map(x => x.a), batch.map(x => x.pkg), fresh());
  const files = result.files;
  assert.equal(files.size, 80);
  for (const { a, pkg } of batch) {
    const stem = "voice/" + a.id + "." + a.cut;
    assert.deepEqual(result.items[a.id], { kind: "line", pieces: [{ file: stem, seconds: 1,
      loop: null, lufs: -19, peakDb: -3, index: 0, id: a.id, take: 1, source: pkg.row.source }],
      timing: { passed: true, state: "no words", by: "nothing to time", sound: { from: 0.01, to: 0.92 },
        firstWordAfterSound: null, words: [] } });
    for (const set of ["opus", "mp3"]) {
      const path = "public/audio/" + set + "/" + stem;
      assert.equal(sha(files.get(path + (set === "opus" ? ".ogg" : ".mp3"))), a[set]);
      assert.equal(sha(files.get(path + ".json")), a.timing);
    }
    assert.equal(items[a.id], undefined);
  }
});

test("levelled cut names stem; no mutable references in or out", () => {
  const x = sample("F1.12", -2);
  const result = run(x);
  assert.notEqual(x.a.original, x.a.cut);
  assert.equal(result.items[x.a.id].pieces[0].file, "voice/F1.12." + x.a.cut);
  const [path, b] = result.files.entries().next().value;
  b.fill(0);
  for (const buf of x.pkg.bytes.values()) buf.fill(0);
  assert.equal(sha(result.files.get(path)), x.a.opus);
  assert.throws(() => { result.items[x.a.id].timing.sound.to = 2; });
});

test("no implicit approval, substitutes or collisions", () => {
  const x = sample(), y = sample("F1.28");
  const { a, pkg } = x;
  for (const id of ["F1.17", "F1.44", "F1.01"])
    assert.throws(() => run(sample(id), { items: {}, files: new Map() }), /ineligible/);
  assert.throws(() => run(sample("F1.01")), /occupied/);
  for (const id of ["F1.12", "F1.13", "F1.28"])
    assert.throws(() => run(sample(id, 0, (_, __, r) => { r.role = "wordless"; })), /ineligible/);
  for (const patch of [{ approved: false }, { review: "" }, { model: "v3" }, { man: "Other" },
    { man: "Vince" }, { role: "toothpick" }, { alias: "D2.r04" }, { cut: a.cut.slice(0, 16) }])
    assert.throws(() => run({ a: { ...a, ...patch }, pkg }), /refused/);
  for (const [list, packs] of [[[], []], [[], [pkg]], [[a, a], [pkg, pkg]], [[a, y.a], [pkg, pkg]]])
    assert.throws(() => compileGestures(list, packs, fresh()), /refused/);
  assert.throws(() => run(x, { ...fresh(), items: { [a.id]: {} } }), /occupied/);
  assert.throws(() => run(x, { items, files: run(x).files }), /fresh/);
});

test("every input independently hash-bound, including both WAVs and both JSON copies", () => {
  for (const path of sample("F1.28", -2).pkg.bytes.keys()) {
    const x = sample("F1.28", -2);
    x.pkg.bytes.get(path)[0] ^= 1;
    assert.throws(() => run(x), /unreviewed bytes/);
  }
  const x = sample();
  x.pkg.row.files.opus.lufs = -20;
  assert.throws(() => run(x), /record/);
  const y = sample();
  y.pkg.bytes.set("../file", Buffer.from("extra"));
  assert.throws(() => run(y), /input count/);
});

test("even freshly hashed metadata must pass identity, timing, path and level gates", () => {
  for (const change of [
    r => r.source = "../other.wav", r => r.files.opus.file = "../other.ogg",
    r => r.files.mp3.timing = "/tmp/else.json", r => r.gainDb = -1, r => r.piece = "F1.09",
    r => r.kind = "line", r => r.speaker = "Donnie", r => r.timing.words.push("spoken"),
    r => r.timing.sound.to = 1.01, r => r.timing.sound.from = -1, r => r.timing.sound.to = 0,
    r => r.files.mp3.seconds = 0.4, r => r.files.opus.lufs = null, r => r.files.mp3.lufs = -70,
    r => r.files.opus.peakDb = -0.1, r => r.files.mp3.peakDb = -60, r => r.files.mp3.rate = 44100,
    r => r.files.opus.readBack.pass = false, r => r.files.opus.bytes++, r => r.files.mp3.sha256 = "",
    (_, s) => s.words = "hello", (_, s) => s.characters.push({ c: "x" }), (_, s) => s.wordTimes.push({}),
    (_, s) => s.take = "F1.09.take1", (_, s) => s.scene.end = 2, (_, s) => s.timing.passed = false,
    (_, s) => s.model = "other", (_, s) => s.voice_id = voices.Vince.id,
    (_, s) => s.timing.cut = "wrong", (_, s) => s.timing.movedBy = {}, (_, s) => s.timing.sound = { from: 0, to: 1 },
  ]) assert.throws(() => run(sample("F1.07", 0, change)), /refused/, String(change));
});
