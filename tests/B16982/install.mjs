// Run once, offline, after build.mjs. No service worker, page, server or activation.
import assert from "node:assert/strict";
import fs from "node:fs";
import { root, sha, regular, fresh, put, list, stock, load, snapshot, id, reserve, stringify,
  audio, index, json, measured, validateInputs, allowed } from "./input.mjs";
import { embeddedMembers } from "../../tools/lib/embedded-packs.mjs";
import * as reader from "../../src/core/packs.ts";
import { readPerformance, curveAt } from "../../src/faces/performance.ts";
import { readManifest } from "../../src/sound/manifest.ts";

process.umask(0o077);
reserve(240);
const before = stock();
const original = "acbe6126fd094c9c39262085c84411ce7779f5391763c0ec90cbff56aae5d3ea";
const wanted = "372f2ef78f8960e4919e0ef3398894b33a5659bb99ca9ab63fd8794af8a988ec";
const build = json(root + "/build.json");
assert.deepEqual(build.A, build.B);
const { d, extras } = load(root + "/A/B16980-pack");
const second = load(root + "/B/B16980-pack");
assert.deepEqual(d, second.d);
assert.deepEqual(extras, second.extras);
const home = root + "/install";
const current = home + "/current", candidate = home + "/candidate", previous = home + "/previous";
const retired = home + "/retired";
const summary = { build, rejected: [], rows: [], fetches: [] };
function checkImage(image, expected) {
  assert.equal(id(image), expected, "image lock");
}
function materialize(from, to, expected) {
  const image = snapshot(from);
  checkImage(image, expected);
  fresh(to);
  for (const f of Object.keys(image)) put(to + "/" + f, regular(from + "/" + f));
  return verify(to, expected);
}
function verify(dir, expected) {
  const image = snapshot(dir);
  checkImage(image, expected);
  assert.deepEqual(list(dir), allowed(dir));
  const members = embeddedMembers(dir);
  assert.equal(members.length, expected === original ? build.stock.members : build.A.members);
  assert.equal(members.filter(m => m.direct).length, 3);
  return image;
}
fresh(home);
const initial = materialize(root + "/stock/dist", current, original);
reserve(125);
const incoming = materialize(root + "/A/dist", candidate, wanted);
assert.deepEqual(incoming, snapshot(root + "/B/dist"));
summary.stock = id(initial);
summary.candidate = id(incoming);
summary.installedFiles = Object.keys(incoming).length;
summary.installBytes = Object.keys(incoming).reduce((n, f) => n + fs.statSync(candidate + "/" + f).size, 0);

// Compare the meaning of all other members, even when their pack/offset shifted.
function memberMap(dir) {
  const m = json(dir + "/packs/manifest.json");
  const lookup = json(dir + "/" + m.audioIndex);
  const pages = lookup.packs.map(f => regular(dir + "/" + f));
  const members = new Map();
  for (const [file, [page, start, length]] of Object.entries(lookup.entries))
    members.set(file, sha(pages[page].subarray(start, start + length)));
  for (const file of [m.faces, m.facesLater]) {
    const pack = json(dir + "/" + file);
    for (const [name, face] of Object.entries(pack.rows)) members.set("faces/" + name + ".json", id(face));
    for (const [name, side] of Object.entries(pack.sidecars)) members.set("side:" + name, id(side));
  }
  return members;
}
const old = memberMap(current), added = memberMap(candidate);
for (const [f, digest] of old) {
  assert.equal(added.get(f), digest, f);
  added.delete(f);
}
summary.unchanged = { members: [...old.keys()].filter(k => !k.startsWith("side:")).length,
  sidecarViews: [...old.keys()].filter(k => k.startsWith("side:")).length };
assert.equal(summary.unchanged.members, build.stock.members - 1);
const expectedNew = [...extras.keys()].filter(k => k.startsWith("public/")).map(k => k.slice(7)).sort();
assert.deepEqual([...added.keys()].filter(k => !k.startsWith("side:")).sort(), expectedNew);
for (const k of added.keys()) if (k.startsWith("side:")) assert.ok(expectedNew.includes(k.slice(5)));
summary.newMembers = expectedNew.length;
const stripped = json(candidate + "/" + audio), faceIndex = json(candidate + "/" + index);
for (const row of measured.readback) {
  delete stripped.items[row.id];
  delete faceIndex.rows[row.id + "." + row.cut];
  stripped.record.voice = stripped.record.voice.filter(r => r.id !== row.id);
  stripped.listenFirst = stripped.listenFirst.filter(r => r.row !== row.id);
}
assert.deepEqual(stripped, json(current + "/" + audio));
assert.deepEqual(faceIndex, json(current + "/" + index));
summary.unchanged.items = Object.keys(stripped.items).length;
summary.unchanged.voice = stripped.record.voice.length;
summary.unchanged.index = Object.keys(faceIndex.rows).length;

function reject(label, fn, reason) {
  assert.throws(fn, reason);
  summary.rejected.push(label);
}
const changed = Buffer.from("altered");
for (const [name, file] of [["source", "audio/voice/source/F1.10.take1.wav"], ["cut", "audio/voice/cuts/F1.11.wav"],
  ["metadata", "audio/voice/cuts/F1.12.json"], ["stock manifest", "public/" + audio], ["stock index", "public/" + index]])
  reject(name, () => validateInputs(d, f => f === file ? changed : regular(f)), new RegExp(name));
for (const [label, mutate] of [
  ["wrong role", x => x.capsule.proposals[2].role = "wordless"],
  ["crossed owner", x => x.capsule.proposals[4].man = "Sal"],
  ["wrong gain", x => x.add[0].voice[1].gainDb = -1],
  ["approval inserted", x => x.approved = x.capsule.proposals],
  ["extra entry", x => x.add.push(x.add[0])],
]) {
  const altered = structuredClone(d);
  mutate(altered);
  reject(label, () => validateInputs(altered, regular), /delta lock/);
}
const packs = json(candidate + "/packs/manifest.json");
for (const f of [audio, index, packs.audioIndex, packs.faces, packs.audioPacks[0], "index.html", "extra.wav"])
  reject("image:" + f, () => checkImage({ ...incoming, [f]: sha(changed) }, wanted), /image lock/);

// Bind every installed record and read-back to an independent full hash or source object.
function verifyJoin(row, entry, face, timings, sounds) {
  const stem = row.id + "." + row.cut;
  const proof = d.add.find(r => r.id === row.id);
  assert.deepEqual(entry, proof.voice[1], "voice binding");
  assert.deepEqual(face, JSON.parse(extras.get("public/faces/" + stem + ".json")), "face binding");
  assert.equal(face.made.sound, row.cut.slice(0, 16));
  assert.equal(face.timing.file, entry.files.opus.timing);
  assert.equal(face.timing.sha, row.timing.slice(0, 16));
  const perf = readPerformance(face);
  assert.ok(perf && !perf.silent && perf.id === stem && perf.man === entry.speaker && perf.seconds === entry.seconds);
  const jaw = Buffer.from(perf.curves.jawOpen);
  assert.deepEqual([jaw.length, jaw.filter(Boolean).length, perf.marks.length], [row.frames, row.active, row.marks]);
  for (let i = 0; i < jaw.length; i++) assert.equal(curveAt(perf, "jawOpen", i), jaw[i] / 255);
  const out = { id: row.id, frames: jaw.length, active: row.active, jaw: sha(jaw), marks: perf.marks.length, codecs: [] };
  for (const expected of row.codecs) {
    const codec = expected.codec, t = timings[codec], b = sounds[codec];
    assert.equal(sha(t), row.timing, "timing binding");
    assert.equal(sha(b), expected.sha256, "codec binding");
    assert.ok(t.equals(extras.get(entry.files[codec].timing)) && b.equals(extras.get(entry.files[codec].file)));
    const side = JSON.parse(t);
    assert.deepEqual([side.id, side.speaker, side.timing.cut, side.timing.sound, side.wordTimes],
      [row.id, entry.speaker, row.cut.slice(0, 16), entry.timing.sound, []]);
    assert.deepEqual(side.pulses, json("audio/voice/cuts/" + row.id + ".json").pulses);
    out.codecs.push({ codec, bytes: b.length, audio: sha(b), timing: sha(t) });
  }
  return out;
}
console.log("Preflight", summary.unchanged, summary.rejected.length, "rejections");
const blocked = [];
globalThis.document = { querySelector: q => q === 'meta[name="vr-poker-packs"]' ? {} : null };
globalThis.__VR_POKER_EMBEDDED__ = true;
globalThis.fetch = async url => {
  const file = String(url).replace(/^\.\//, "");
  if (!file.startsWith("packs/") || !Object.hasOwn(incoming, file)) {
    blocked.push(file);
    throw new Error("not an installed pack");
  }
  const body = regular(current + "/" + file);
  assert.equal(sha(body), incoming[file]);
  summary.fetches.push(file);
  return new Response(body, { headers: { "content-length": String(body.length),
    "content-type": file.endsWith(".json") ? "application/json" : "application/octet-stream" } });
};
fs.renameSync(current, previous);
try {
  fs.renameSync(candidate, current);
  assert.deepEqual(verify(current, wanted), incoming);
  const raw = json(current + "/" + audio), { manifest, problems } = readManifest(raw);
  assert.deepEqual(problems, []);
  const first = await reader.getFacesPack();
  assert.ok(first, "first face pack");
  assert.deepEqual(first.index, json(current + "/" + index));
  for (const row of measured.readback) {
    const alias = row.id + "." + row.cut, face = first.rows[alias];
    assert.ok(first.index.rows[row.id].silent && !first.index.rows[alias].silent);
    const entry = raw.record.voice.find(e => e.id === row.id);
    const piece = manifest.items[row.id].pieces[0];
    assert.equal(piece.file, "voice/" + alias);
    const timings = {}, sounds = {};
    for (const set of [manifest.sets.first, manifest.sets.second]) {
      const base = "audio/" + set.dir + "/" + piece.file, f = base + "." + set.ext;
      assert.equal("public/" + f, entry.files[set.dir].file);
      assert.equal("public/" + base + ".json", entry.files[set.dir].timing);
      sounds[set.dir] = Buffer.from(await reader.fetchPackedAudio("./" + f));
      timings[set.dir] = Buffer.from(await reader.fetchPackedAudio("./" + base + ".json"));
    }
    const out = verifyJoin(row, entry, face, timings, sounds);
    summary.rows.push(out);
    console.log(out.id, out.frames, out.active, out.marks, out.codecs.map(c => c.bytes));
    if (row === measured.readback[0]) {
      reject("record swap", () => verifyJoin(row, d.add[1].voice[1], face, timings, sounds), /voice binding/);
      const broken = structuredClone(face);
      broken.curves.jawOpen = "";
      reject("jaw erased", () => verifyJoin(row, entry, broken, timings, sounds), /face binding/);
      for (const codec of ["opus", "mp3"]) {
        const cut = sounds[codec].subarray(1);
        reject(codec + " truncated", () => verifyJoin(row, entry, face, timings, { ...sounds, [codec]: cut }), /codec binding/);
        reject(codec + " timing", () => verifyJoin(row, entry, face, { ...timings, [codec]: changed }, sounds), /timing binding/);
      }
    }
  }
  assert.deepEqual(blocked, []);
  assert.ok(summary.fetches.includes(packs.audioIndex) && summary.fetches.includes(packs.faces));
  summary.looseRequests = blocked.length;
  summary.installed = id(verify(current, wanted));
} finally {
  reader.resetPackCaches();
  if (fs.existsSync(current)) fs.renameSync(current, retired);
  fs.renameSync(previous, current);
  const restored = verify(current, original);
  assert.deepEqual(restored, initial);
  assert.deepEqual(stock(), before);
  summary.rollback = id(restored);
  summary.stockFilesVerified = before.length;
  summary.approvals = 0;
  console.log("Restored", summary.rollback);
}
put(root + "/receipt.json", stringify(summary, 2));
console.log("Installed and rolled back", summary.rows.length, "joins,", summary.rejected.length, "rejections");
