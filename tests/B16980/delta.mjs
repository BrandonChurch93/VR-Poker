// Offline only. Immutable five-cue overlay, never a game root or approval list.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prepareReferences } from "../../tools/lib/reference-setup.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
process.chdir(root);
assert.ok(process.env.VRPOKER_REFERENCE_COPY);
prepareReferences();
const mode = process.argv[2];
assert.ok(["pack", "stage", "controls"].includes(mode) && process.argv.length === 3);
const work = "out/work/B16980-";
const input = work + "input", pack = work + "pack", stage = work + "stage";
const audio = "public/audio/manifest.json", index = "public/faces/index.json";
const gate = "src/sound/gesture-approval.ts";
const lock = "3d498807de2804e46ef36fd91e0f5bd281cce008853f35d2d4565eae081d0e6f";
const gateHash = "1cef44c69d49dafdb73318ea91d9b1ec46d0f13579301a8cfc46e7b0e8ac43e4";
const ids = ["F1.10", "F1.11", "F1.12", "F1.14", "F1.43"];
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const encode = (o, indent) => Buffer.from(JSON.stringify(o, null, indent) + "\n");
function directory(dir, create = false) {
  let p = ".";
  for (const part of dir.split("/")) {
    assert.ok(part && part !== "..");
    p = path.join(p, part);
    if (create && !fs.lstatSync(p, { throwIfNoEntry: false })) fs.mkdirSync(p, { mode: 0o700 });
    assert.ok(fs.lstatSync(p).isDirectory(), "linked directory");
  }
}
function read(file) {
  directory(path.dirname(file));
  assert.ok(fs.lstatSync(file).isFile(), "linked file");
  return fs.readFileSync(file);
}
function write(dir, files) {
  directory(path.dirname(dir));
  fs.mkdirSync(dir, { mode: 0o700 });
  for (const [file, bytes] of files) {
    directory(path.dirname(dir + "/" + file), true);
    fs.writeFileSync(dir + "/" + file, bytes, { flag: "wx", mode: 0o600 });
    assert.ok(read(dir + "/" + file).equals(bytes));
  }
}
function inventory(dir, prefix = "") {
  directory(dir);
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const name = prefix + e.name;
    if (e.isDirectory()) return inventory(dir + "/" + e.name, name + "/");
    assert.ok(e.isFile());
    return [name];
  }).sort();
}
function pinned(spec, digest) {
  const blob = execFileSync("git", ["show", spec], { env: { ...process.env, GIT_NO_LAZY_FETCH: "1", GIT_ALLOW_PROTOCOL: "" } });
  assert.equal(hash(blob), digest);
  return JSON.parse(blob);
}
const stock = () => [read(audio), read(index), read(gate)];
const [before, faces, registry] = stock();
const source = mode === "pack" ? input : pack;
const get = file => read(source + "/" + file);
const delta = mode === "pack" ? { capsule: JSON.parse(get("capsule.json")) } : JSON.parse(get("delta.json"));
const capsule = delta.capsule;
assert.equal(hash(encode(capsule, 2)), lock);
const paths = Object.keys(capsule.output).filter(f => f !== audio && f !== index).sort();
assert.equal(paths.length, 30);
const files = new Map(paths.map(f => [f, get(f)]));
const raws = ids.map(id => ["wav", "json"].map(ext => read("audio/voice/cuts/" + id + "." + ext)));
if (mode === "pack") {
  const old = pinned("8527da032ad912b87b9dccc2558c32fa98f994ec:tests/B16918/capsule-receipt.json",
    "9e3016863bb66d88d0bd8acbf35f2747ea0ebb99d18f0971090ce6be54e6af83");
  const closure = pinned("45aeafdd33112fb2f8f367eb368f12c2535537df:tests/B16965/closure.json",
    "f7dee0365f0e3c5886869ea9ac889bc62ad3cab4ad87957307c56ad0b662e690");
  const csv = read("audio/records/B16967.csv");
  assert.equal(hash(csv), "9994eaf75461c033b6ffe588f89d0cf94c491bb5bbe8c8c8d94d839f78aa7c02");
  assert.equal(hash(get("capsule.json")), lock);
  for (const f of paths) assert.equal(capsule.output[f], old.output[f]);
  for (const f of [audio, index]) assert.equal(hash(get(f)), capsule.output[f]);
  const manifest = JSON.parse(get(audio)), face = JSON.parse(get(index));
  delta.add = ids.map((id, i) => {
    const r = closure.rows.find(x => x.id === id);
    assert.deepEqual([r.recordingKey, r.state, r.hearing], [id, "private-only", "unknown"]);
    const take = closure.recordings.find(x => x.id === r.recordingKey);
    const raw = take.sources.find(x => x.take === take.cut.take).raw;
    const cut = hash(raws[i][0]), alias = id + "." + cut;
    assert.equal(cut, take.cut.sha256);
    const line = csv.toString().split("\n").find(x => x.startsWith('"' + id + '",'));
    assert.ok(line.includes(raw.sha256) && line.includes(cut) && line.includes('"UNKNOWN","UNAPPROVED"'));
    assert.deepEqual(capsule.inputs.selected[i], old.inputs.selected.find(x => x.id === id));
    for (const [j, ext] of ["wav", "json"].entries())
      assert.ok(raws[i][j].equals(get("audio/voice/cuts/" + id + "." + ext)));
    const canonical = "public/faces/" + id + ".json";
    assert.ok(read(canonical).equals(get(canonical)));
    const item = Object.entries(manifest.items).findIndex(([key]) => key === id);
    const voice = manifest.record.voice.findIndex(x => x.id === id);
    const listen = manifest.listenFirst.findIndex(x => x.row === id);
    return { id, item: [item, manifest.items[id]], voice: [voice, manifest.record.voice[voice]],
      listen: [listen, manifest.listenFirst[listen]], alias: face.rows[alias] };
  });
} else {
  assert.deepEqual(inventory(pack), [...paths, "delta.json"].sort());
  assert.ok(get("delta.json").equals(encode(delta, 2)));
}

function assemble(d, assets, base, cuts) {
  const [m, f, g] = base;
  assert.equal(hash(g), gateHash, "registry");
  assert.equal(hash(encode(d.capsule, 2)), lock, "capsule");
  assert.deepEqual(Object.keys(d), ["capsule", "add"]);
  assert.equal(hash(m), capsule.inputs.manifest, "manifest base");
  assert.equal(hash(f), capsule.inputs.index, "index base");
  assert.deepEqual([...assets.keys()].sort(), paths);
  for (const file of paths) assert.equal(hash(assets.get(file)), capsule.output[file], "asset " + file);
  assert.deepEqual(d.add.map(x => x.id), ids);
  const next = JSON.parse(m), face = JSON.parse(f), entries = Object.entries(next.items);
  for (const [i, row] of d.add.entries()) {
    const { id, item, voice, listen, alias } = row;
    assert.deepEqual(Object.keys(row), ["id", "item", "voice", "listen", "alias"]);
    const cut = hash(cuts[i][0]), name = id + "." + cut;
    const man = id === "F1.43" ? "Donnie" : "Sal";
    assert.deepEqual(capsule.inputs.selected[i], { id, wav: cut, json: hash(cuts[i][1]) }, "raw");
    assert.deepEqual(capsule.proposals[i], { id, cut, man, role: id === "F1.12" ? "breath-only" : "wordless" });
    assert.ok(!next.items[id] && face.rows[id].silent && !face.rows[name]);
    assert.equal(item[1].pieces[0].file, "voice/" + name);
    assert.equal(voice[1].gainDb, 0);
    assert.equal(voice[1].source, "audio/voice/cuts/" + id + ".wav");
    assert.equal(listen[1].row, id);
    face.rows[name] = alias;
  }
  // Positions are final offsets, not offsets in the old arrays.
  for (const [key, arr] of [["item", entries], ["voice", next.record.voice], ["listen", next.listenFirst]]) {
    for (const r of [...d.add].sort((a, b) => a[key][0] - b[key][0])) {
      const [at, value] = r[key];
      assert.ok(Number.isSafeInteger(at) && at >= 0 && at <= arr.length && r[key].length === 2);
      arr.splice(at, 0, key === "item" ? [r.id, value] : value);
    }
  }
  next.items = Object.fromEntries(entries);
  const out = new Map([[audio, encode(next, 1)], [index, encode(face)], ...assets]);
  for (const file of [audio, index]) assert.equal(hash(out.get(file)), capsule.output[file], "aggregate " + file);
  return out;
}
const base = [before, faces, registry];
const output = assemble(delta, files, base, raws);
const encoded = encode(delta, 2);
assert.equal(hash(encoded), "f94c3fd5646ce0f701ebe0c74c44849c4ccd01c9b6349f1fa8fd87bea7d3313a");
const proof = { delta: hash(encoded), manifest: hash(output.get(audio)), index: hash(output.get(index)),
  files: output.size, stockVoice: JSON.parse(before).record.voice.length,
  stagedVoice: JSON.parse(output.get(audio)).record.voice.length, approved: 0 };
if (mode === "pack") {
  proof.readback = delta.add.map(({ id, voice }, i) => {
    const e = voice[1], cut = hash(raws[i][0]), stem = id + "." + cut;
    const face = JSON.parse(files.get("public/faces/" + stem + ".json"));
    const review = JSON.parse(files.get("review/" + id + ".json"));
    const jaw = Buffer.from(face.curves.jawOpen, "base64");
    assert.deepEqual([face.man, face.id, face.silent, face.made.route, face.made.sound, face.words],
      [e.speaker, stem, false, "pulses", cut.slice(0, 16), []]);
    assert.ok(jaw.length === face.frames && jaw.some(Boolean) && !jaw[0] && !jaw.at(-1) && face.marks.length);
    assert.deepEqual(review.timing, face.timing);
    assert.equal(review.sound, e.source);
    const side = files.get(e.files.opus.timing);
    assert.ok(files.get(e.files.mp3.timing).equals(side));
    assert.equal(face.timing.sha, hash(side).slice(0, 16));
    assert.equal(face.timing.file, e.files.opus.timing);
    const data = JSON.parse(side);
    assert.deepEqual(data.pulses, JSON.parse(raws[i][1]).pulses);
    assert.deepEqual([data.id, data.wordTimes, data.timing.cut, data.timing.passed, data.timing.sound],
      [id, [], cut.slice(0, 16), true, e.timing.sound]);
    const codecs = ["opus", "mp3"].map(codec => {
      const t = e.files[codec], inputBytes = files.get(t.file);
      const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_entries",
        "stream=codec_name,sample_rate,channels", "-of", "json", source + "/" + t.file]));
      assert.deepEqual(probe.streams, [{ codec_name: codec, sample_rate: "48000", channels: 1 }]);
      const pcm = execFileSync("ffmpeg", ["-v", "error", "-xerror", "-i", source + "/" + t.file, "-f", "f32le", "-"]);
      let peak = 0;
      for (let j = 0; j < pcm.length; j += 4) peak = Math.max(peak, Math.abs(pcm.readFloatLE(j)));
      assert.ok(peak > 0 && peak < 1 && t.readBack.pass && Math.abs(pcm.length / 192000 - e.seconds) <= .001);
      return { codec, sha256: hash(inputBytes), samples: pcm.length / 4, peakDbFS: +(20 * Math.log10(peak)).toFixed(5) };
    });
    return { id, cut, frames: jaw.length, active: jaw.filter(Boolean).length, marks: face.marks.length,
      timing: hash(side), mouth: hash(files.get("public/faces/" + stem + ".json")), codecs };
  });
  write(pack, new Map([["delta.json", encoded], ...files]));
} else if (mode === "stage") {
  write(stage, output);
  assert.deepEqual(inventory(stage), [...output.keys()].sort());
} else {
  proof.rejected = [];
  function reject(label, mutate, reason) {
    const args = [structuredClone(delta), new Map(files), [...base], raws.map(a => [...a])];
    mutate(...args);
    assert.throws(() => assemble(...args), reason);
    proof.rejected.push(label);
  }
  const bad = Buffer.from("changed");
  for (const [n, cause] of ["manifest base", "index base", "registry"].entries())
    reject(cause, (_, __, b) => b[n] = bad, new RegExp(cause));
  for (const ext of [".ogg", ".mp3", ".json", "public/faces/", "review/"])
    reject(ext, (_, a) => a.set(paths.find(f => f.includes(ext)), bad), /asset /);
  reject("raw", (_, __, ___, cuts) => cuts[0][0] = bad, /raw/);
  reject("role", d => d.capsule.proposals[2].role = "wordless", /capsule/);
  reject("digest substitution", d => d.capsule.output[paths[0]] = hash(bad), /capsule/);
  reject("voice", d => d.add[0].voice[1].seconds++, /aggregate/);
  reject("alias", d => d.add[1].alias.silent = true, /aggregate/);
  assert.throws(() => write(stage, output), { code: "EEXIST" });
  proof.rejected.push("overwrite");
  for (const [file, bytes] of output) assert.ok(read(stage + "/" + file).equals(bytes));
}
assert.deepEqual(stock(), base);
console.log(JSON.stringify(proof, null, 2));
