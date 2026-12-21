// Raw PCM only. No decoder, resampling, gain, mixing, automatic clip selection or publishing.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const root = fileURLToPath(new URL("../../", import.meta.url));
const resolve = f => path.resolve(root, f);
const hash = data => createHash("sha256").update(data).digest("hex");
const read = f => {
  assert.equal(fs.realpathSync(f), f, "no linked inputs");
  return fs.readFileSync(f);
};
const rate = 48000, edge = rate / 2, gap = 3 * rate / 4;
const fmt = Buffer.from("0100010080bb00000077010002001000", "hex");
function samples(wav) {
  assert.equal(wav.toString("latin1", 0, 4), "RIFF");
  assert.equal(wav.readUInt32LE(4), wav.length - 8);
  assert.equal(wav.toString("latin1", 8, 12), "WAVE");
  let format, data, offset = 12;
  while (offset < wav.length) {
    const tag = wav.toString("latin1", offset, offset + 4);
    const size = wav.readUInt32LE(offset + 4);
    offset += 8;
    assert.ok(offset + size <= wav.length, "truncated WAV");
    const chunk = wav.subarray(offset, offset + size);
    if (tag === "fmt ") {
      assert.ok(!format && chunk.equals(fmt), "expected 48 kHz mono PCM16 little-endian");
      format = true;
    } else if (tag === "data") {
      assert.ok(format && !data && size > 0 && size % 2 === 0, "expected one complete data chunk");
      data = chunk;
    } else assert.ok(["LIST", "JUNK", "bext", "fact"].includes(tag), "unexpected WAV chunk");
    offset += size + size % 2;
  }
  assert.ok(data && offset === wav.length);
  return data;
}
function wrap(pcm) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  fmt.copy(h, 20);
  h.write("data", 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

const { values: args } = parseArgs({ options: {
  cuts: { type: "string", default: "audio/voice/cuts" }, list: { type: "string" },
  out: { type: "string" }, verify: { type: "boolean" }
} });
const cuts = resolve(args.cuts), list = resolve(args.list), out = resolve(args.out);
const work = resolve("out/work");
assert.ok(cuts === resolve("audio/voice/cuts") || cuts.startsWith(work + path.sep));
assert.ok(list.startsWith(work + path.sep) || list.startsWith(resolve("tests") + path.sep));
assert.equal(path.dirname(out), work);
assert.match(path.basename(out), /^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/);
const selected = JSON.parse(read(list));
assert.ok(Array.isArray(selected) && selected.length > 0);
const seen = new Set(), chunks = [], rows = [];
let frame = 0;
for (const { id, wav } of selected) {
  assert.match(id, /^F1\.\d\d$/);
  assert.ok(!seen.has(id), "duplicate ID");
  seen.add(id);
  const source = read(path.join(cuts, id + ".wav"));
  assert.equal(hash(source), wav, "wrong WAV for " + id);
  const pcm = samples(source), pad = frame ? gap : edge;
  chunks.push(Buffer.alloc(pad * 2), pcm);
  frame += pad;
  rows.push({ id, start: frame, end: frame += pcm.length / 2, pcmSha256: hash(pcm) });
}
chunks.push(Buffer.alloc(edge * 2));
const time = n => (n / rate).toFixed(6);
const sheet = ["ID\tStart (s)\tEnd (s)", ...rows.map(r => [r.id, time(r.start), time(r.end)].join("\t"))].join("\n") + "\n";
const file = name => path.join(out, name);
if (!args.verify) {
  for (const dir of [resolve("out"), work]) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    assert.equal(fs.realpathSync(dir), dir);
  }
  fs.mkdirSync(out, { mode: 0o700 });
  const put = (name, data) => fs.writeFileSync(file(name), data, { flag: "wx", mode: 0o600 });
  put("audition.wav", wrap(Buffer.concat(chunks)));
  put("times.tsv", sheet);
}
const wav = read(file("audition.wav")), data = samples(wav);
assert.equal(read(file("times.tsv")).toString(), sheet);
assert.equal(data.length, (frame + edge) * 2);
let previous = 0;
for (const r of rows) {
  assert.equal(r.start - previous, previous ? gap : edge);
  assert.ok(!data.subarray(previous * 2, r.start * 2).some(Boolean));
  assert.equal(hash(data.subarray(r.start * 2, r.end * 2)), r.pcmSha256, r.id);
  previous = r.end;
}
assert.ok(!data.subarray(previous * 2).some(Boolean));
console.log(JSON.stringify({ wav: hash(wav), sheet: hash(sheet), frames: frame + edge, rows }, null, 2));
