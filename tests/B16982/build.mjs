import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { pin, root, sha, regular, fresh, put, list, stock, load, aggregates, snapshot, id, reserve, stringify } from "./input.mjs";
import { packDistAssets } from "../../tools/pack-assets.mjs";
import { embeddedMembers } from "../../tools/lib/embedded-packs.mjs";

process.umask(0o077);
reserve(820);
const paths = stock();
const tar = regular(process.argv[2]);
assert.equal(sha(tar), "181de66193bc3baf3e15b0f4fbe628bc35bb1f0d4bac2514b42eb0ac33ccc143");
for (const dir of ["out", "out/work"]) {
  if (!fs.existsSync(dir)) fresh(dir);
  assert.ok(fs.lstatSync(dir).isDirectory());
}
fresh(root);
const builds = {};
for (const [i, name] of ["stock", "A", "B"].entries()) {
  reserve(820 - 260 * i);
  const home = root + "/" + name, dir = home + "/dist";
  fresh(home);
  fresh(dir);
  const inputs = new Map();
  if (i) {
    execFileSync("tar", ["-xzf", "-", "--no-same-owner", "--no-same-permissions", "-C", home], { input: tar });
    const { d, extras } = load(home + "/B16980-pack");
    for (const [f, b] of aggregates(d)) inputs.set(f, b);
    for (const [f, b] of extras) if (f.startsWith("public/")) {
      assert.ok(!paths.includes(f.slice(7)));
      inputs.set(f.slice(7), b);
    }
    assert.equal(inputs.size, 27);
  }
  for (const f of paths) if (!inputs.has(f)) put(dir + "/" + f, regular("public/" + f));
  for (const [f, b] of inputs) put(dir + "/" + f, b);
  const count = list(dir).length;
  assert.equal(count, paths.length + (i ? 25 : 0));
  reserve(820 - 260 * i - 115);
  const p = packDistAssets({ distDir: dir, compact: true, holdForWorker: false, commitSha: pin });
  const members = embeddedMembers(dir, true);
  assert.equal(members.length, p.packedOggCount + p.packedMp3Count + p.packedFaceCount + p.packedTimingCount + 1);
  assert.equal(members.length, count - 1);
  assert.equal(members.filter(m => m.probe).length, 2);
  const image = snapshot(dir);
  builds[name] = { sourceFiles: count, members: members.length, probes: 2, opus: p.packedOggCount,
    mp3: p.packedMp3Count, timing: p.packedTimingCount, faces: p.packedFaceCount,
    binaryPacks: p.audioPackCount, imageFiles: Object.keys(image).length, imageHash: id(image) };
  console.log(name, builds[name]);
}
assert.deepEqual(builds.A, builds.B);
assert.equal(builds.A.members, builds.stock.members + 25);
assert.deepEqual(paths, stock());
put(root + "/build.json", stringify(builds, 2));
