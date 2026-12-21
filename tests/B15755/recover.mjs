// Offline reconstruction. Never touches the game, browser or GPU.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { strict as assert } from "node:assert";
import { decode, encode, restore } from "./frame.mjs";

const [folder, destination] = process.argv.slice(2);
assert(folder && destination);
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const read = f => readFileSync(join(folder, f));
const receipt = JSON.parse(read("receipt.json"));
const png = read("A.png"), csv = read("pixels.csv");
assert.equal(sha(png), receipt.files["A.png"].sha256);
assert.equal(sha(csv), receipt.files["pixels.csv"].sha256);
const a = decode(png), b = restore(a, csv.toString());
assert.equal(sha(a), receipt.pages.A.frames[0].rgba);
assert.equal(sha(b), receipt.pages.B.frames[0].rgba);
const result = encode(b);
assert(decode(result).equals(b));
assert.equal(sha(result), receipt.reconstructedB);
writeFileSync(destination, result, { flag: "wx" });
console.log("Recovered 1280 x 720; RGBA and PNG verified:", sha(result));
