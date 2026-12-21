// A pinned, offline fixture. Do not run in a shipping tree.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prepareReferences } from "../../tools/lib/reference-setup.mjs";

process.chdir(fileURLToPath(new URL("../../", import.meta.url)));
assert.ok(process.env.VRPOKER_REFERENCE_COPY);
prepareReferences();
export const pin = "05ba42853ee9b096236071fa2959520b8299b319";
export const root = "out/work/B16982";
export const audio = "audio/manifest.json", index = "faces/index.json";
export const sha = b => createHash("sha256").update(b).digest("hex");
export const stringify = (v, n) => Buffer.from(JSON.stringify(v, null, n) + "\n");
export const id = v => sha(stringify(v));
export function reserve(mib) {
  const s = fs.statfsSync(".");
  assert.ok(s.bavail * s.bsize > (5120 + mib) * 1048576, "disk guard");
}
export function regular(f) {
  assert.equal(fs.realpathSync(f), path.resolve(f));
  assert.ok(fs.lstatSync(f).isFile());
  return fs.readFileSync(f);
}
export const json = f => JSON.parse(regular(f));
export function fresh(d) {
  assert.equal(fs.realpathSync(path.dirname(d)), path.resolve(path.dirname(d)));
  fs.mkdirSync(d, { mode: 0o700 });
}
export function put(f, b) {
  fs.mkdirSync(path.dirname(f), { recursive: true, mode: 0o700 });
  assert.equal(fs.realpathSync(path.dirname(f)), path.resolve(path.dirname(f)));
  fs.writeFileSync(f, b, { mode: 0o600, flag: "wx" });
}
export function list(d, prefix = "") {
  assert.equal(fs.realpathSync(d), path.resolve(d));
  return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => {
    if (e.isDirectory()) return list(d + "/" + e.name, prefix + e.name + "/");
    assert.ok(e.isFile());
    return [prefix + e.name];
  }).sort();
}
const tree = (...paths) => execFileSync("git", ["ls-tree", "-r", pin, "--", ...paths],
  { env: { ...process.env, GIT_NO_LAZY_FETCH: "1", GIT_ALLOW_PROTOCOL: "", GIT_NO_REPLACE_OBJECTS: "1" } });
function verifyTree(bytes) {
  const files = [];
  for (const line of bytes.toString().trimEnd().split("\n")) {
    const [, blob, f] = line.match(/^100644 blob ([a-f0-9]{40})\t(.+)$/);
    const data = regular(f);
    assert.equal(createHash("sha1").update("blob " + data.length + "\0").update(data).digest("hex"), blob, f);
    files.push(f);
  }
  return files.sort();
}
const gate = "src/sound/gesture-approval.ts";
export function stock() {
  const bytes = tree("public/audio", "public/faces");
  assert.equal(sha(bytes), "2830e105387c73ef1acbbe5d1845c28f86cca5e13abddd377a49841de24285c3");
  assert.equal(sha(regular(gate)), "1cef44c69d49dafdb73318ea91d9b1ec46d0f13579301a8cfc46e7b0e8ac43e4");
  verifyTree(tree(gate, "src/core/packs.ts", "src/faces/performance.ts", "src/sound/manifest.ts",
    "tools/pack-assets.mjs", "tools/lib/embedded-packs.mjs", "tests/B16980/measure.json", "audio/records/B16967.csv",
    "script/moments.json", "script/shop_events.json", "sound/sounds.json"));
  const paths = verifyTree(bytes).map(f => f.slice(7));
  assert.deepEqual(list("public/audio", "audio/").concat(list("public/faces", "faces/")).sort(), paths);
  return paths;
}
export const measured = json("tests/B16980/measure.json");
export function validateInputs(d, get) {
  assert.equal(sha(stringify(d, 2)), measured.delta, "delta lock");
  const { inputs, output } = d.capsule;
  assert.equal(sha(get("public/" + audio)), inputs.manifest, "stock manifest");
  assert.equal(sha(get("public/" + index)), inputs.index, "stock index");
  const ledger = get("audio/records/B16967.csv").toString().split("\n");
  for (const [i, r] of measured.readback.entries()) {
    const line = ledger.find(s => s.startsWith('"' + r.id + '",'));
    const source = sha(get("audio/voice/source/" + r.id + ".take1.wav"));
    assert.ok(line.includes(source) && line.includes(r.cut), "source");
    assert.equal(sha(get("audio/voice/cuts/" + r.id + ".wav")), r.cut, "cut");
    assert.equal(sha(get("audio/voice/cuts/" + r.id + ".json")), inputs.selected[i].json, "metadata");
    assert.equal(d.add[i].id, r.id);
    assert.equal(d.add[i].voice[1].gainDb, 0);
    assert.equal(inputs.selected[i].wav, r.cut);
  }
  assert.equal(output["public/" + audio], measured.manifest);
  assert.equal(output["public/" + index], measured.index);
}
export function load(dir) {
  const data = regular(dir + "/delta.json");
  assert.equal(sha(data), measured.delta);
  const d = JSON.parse(data);
  validateInputs(d, regular);
  const extras = new Map();
  for (const [f, digest] of Object.entries(d.capsule.output)) {
    if (f === "public/" + audio || f === "public/" + index) continue;
    const bytes = regular(dir + "/" + f);
    assert.equal(sha(bytes), digest, f);
    extras.set(f, bytes);
  }
  assert.equal(extras.size, 30);
  assert.deepEqual(list(dir), [...extras.keys(), "delta.json"].sort());
  return { d, extras };
}
export function aggregates(d) {
  const m = json("public/" + audio), f = json("public/" + index);
  const items = Object.entries(m.items);
  for (const [k, rows] of [["item", items], ["voice", m.record.voice], ["listen", m.listenFirst]]) {
    for (const entry of d.add.slice().sort((a, b) => a[k][0] - b[k][0])) {
      const [n, v] = entry[k];
      rows.splice(n, 0, k === "item" ? [entry.id, v] : v);
    }
  }
  m.items = Object.fromEntries(items);
  d.add.forEach((r, n) => { f.rows[r.id + "." + measured.readback[n].cut] = r.alias; });
  const out = new Map([[audio, stringify(m, 1)], [index, stringify(f)]]);
  assert.equal(sha(out.get(audio)), measured.manifest);
  assert.equal(sha(out.get(index)), measured.index);
  return out;
}
export function allowed(d) {
  const m = json(d + "/packs/manifest.json");
  assert.equal(m.commit, pin);
  assert.equal(m.compact, true);
  const packs = [m.faces, m.facesLater, m.audioIndex, ...m.audioPacks].sort();
  assert.deepEqual(Object.keys(m.sizes).sort(), packs);
  for (const p of packs) assert.match(p, /^packs\/(?:faces(?:-later)?|audio-index|audio-\d+)\.[0-9a-f]{8}\.(?:bin|json)$/);
  return [audio, index, "audio/mp3/decode-test.mp3", "audio/opus/decode-test.ogg", "packs/manifest.json", ...packs].sort();
}
export function snapshot(dir) {
  return Object.fromEntries(allowed(dir).map(f => [f, sha(regular(dir + "/" + f))]));
}
