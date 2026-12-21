// Offline only. Reconstruct every draw from the two O1 displays and C1 deltas.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { strict as assert } from "node:assert";
import { gunzipSync } from "node:zlib";
import { decode, encode, restore } from "./frame.mjs";

const [folder] = process.argv.slice(2);
assert(folder);
const sha = b => createHash("sha256").update(b).digest("hex");
const receipt = JSON.parse(readFileSync(join(folder, "receipt.json"), "utf8"));
assert.equal(receipt.attempt, 2);
function read(name) {
  const bytes = readFileSync(join(folder, name));
  assert.equal(bytes.length, receipt.files[name].bytes);
  assert.equal(sha(bytes), receipt.files[name].sha256);
  return bytes;
}
function change(arm, id, base, reverse = false) {
  const d = receipt.pages[arm].deltas[id];
  if (d.changed === 0) return base;
  assert.equal(d.file, arm + "-" + id + ".gz");
  const records = gunzipSync(read(d.file), { maxOutputLength: 1280 * 720 * 12 });
  assert.equal(records.length, 12 * d.changed);
  assert.equal(sha(records), d.records);
  let last = -1;
  const out = Buffer.from(base);
  for (let j = 0; j < records.length; j += 12) {
    const i = records.readUInt32LE(j);
    assert(i > last && i < 1280 * 720);
    last = i;
    assert.equal(base.readUInt32LE(i * 4), records.readUInt32LE(j + (reverse ? 8 : 4)));
    const value = records.readUInt32LE(j + (reverse ? 4 : 8));
    assert.notEqual(value, base.readUInt32LE(i * 4));
    out.writeUInt32LE(value, i * 4);
  }
  return out;
}
const a = decode(read("A.png"));
const b = restore(a, read("pixels.csv").toString());
const verified = {};
for (const [arm, observed] of [["A", a], ["B", b]]) {
  const ref = receipt.pages[arm];
  const base = change(arm, "O1", observed, true);
  const pixels = { C0: change(arm, "C0", base), C1: base, C2: change(arm, "C2", base),
    O1: observed, O2: change(arm, "O2", base) };
  for (const [id, bytes] of Object.entries(pixels)) {
    const original = id[0] === "O" ? ref.frames[Number(id[1]) - 1] : ref.controls[id];
    assert.equal(sha(bytes), original.rgba, arm + id);
    const png = encode(bytes);
    assert(decode(png).equals(bytes));
    if (id === "O1") assert.equal(sha(png), arm === "A" ? receipt.files["A.png"].sha256 : receipt.reconstructedB);
    const file = arm + (id === "O1" ? "" : "-" + id) + ".png";
    if (file !== "A.png" && (id === "O1" || !observed.equals(bytes)))
      writeFileSync(join(folder, file), png, { flag: "wx" });
    verified[arm + id] = { raw: original.rgba, nativePNG: original.png, recoveredPNG: sha(png),
      file: observed.equals(bytes) ? arm + ".png" : file };
  }
}
writeFileSync(join(folder, "verified.json"), JSON.stringify(verified, null, 2) + "\n", { flag: "wx" });
console.log("10/10 original RGBA8 hashes verified; duplicate displays share files");
