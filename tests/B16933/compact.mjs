// Strip the full working catalogues. Keep one additive, offline review only.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, mkdirSync, writeFileSync, realpathSync } from "node:fs";
import { resolve } from "node:path";
const bytes = file => readFileSync(file);
const json = file => JSON.parse(bytes(file));
const sha = file => createHash("sha256").update(bytes(file)).digest("hex");
const input = resolve("out/work/B16933-stage"), dest = resolve("tests/B16933/private");
const capsule = input + "/capsule.json";
assert.equal(sha(capsule), "06355db935ab9e34fb689f795c2917172724aa9584e41b68205b5ed0e5d01ff7");
const receipt = json(capsule), [proposal] = receipt.proposals;
const { id, cut } = proposal, alias = id + "." + cut;
assert.deepEqual(receipt.inputs.selected,json("tests/B16933/selection.json"));
assert.equal(id,"F1.42");
const audio = "public/audio/manifest.json", faces = "public/faces/index.json";
assert.equal(sha(audio),receipt.inputs.manifest);
assert.equal(sha(faces),receipt.inputs.index);
const catalog = json(input + "/" + audio), index = json(input + "/" + faces);
const position = catalog.listenFirst.findIndex(e => e.row === id);
assert.ok(position >= 0);
const delta = { receipt, item: catalog.items[id], voice: catalog.record.voice.find(e => e.id === id),
  face: index.rows[alias], listenFirst: catalog.listenFirst[position], position };
const payload = [];
for(const [name, hash] of Object.entries(receipt.output)) {
  const file = input + "/" + name;
  assert.equal(realpathSync(file),file);
  assert.equal(sha(file),hash);
  if(name === audio || name === faces) continue;
  assert.match(name,/^([a-z0-9]+\/)+F1\.42[.a-z0-9]+$/);
  payload.push([name,bytes(file)]);
}
assert.equal(payload.length,7);
mkdirSync(dest);
for(const [name,data] of payload) {
  mkdirSync(resolve(dest,name,".."),{recursive:true});
  writeFileSync(resolve(dest,name),data,{flag:"wx"});
}
writeFileSync(dest+"/delta.json",JSON.stringify(delta,null,2)+"\n",{flag:"wx"});
