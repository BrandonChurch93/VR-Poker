// Independent PCM16 / EBU R128 audit. This process imports no game or mixer code.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, statfsSync } from "node:fs";

const dir = "out/work/B16245/";
const read = name => readFileSync(dir + name);
const hash = b => createHash("sha256").update(b).digest("hex");
const json = name => JSON.parse(read(name));
const save = (name, data) => writeFileSync(dir + name, data, { flag: "wx" });
const projection = read("projection.json"), view = JSON.parse(projection);
const before = json("before.json"), after = json("after.json");
assert.deepEqual(before.used, after.used);
assert.deepEqual(before.row, after.row);
assert.deepEqual(before.timing, after.timing);
assert.deepEqual(before.played, after.played);
assert.deepEqual(before.stats.levels, after.stats.levels);
assert.notEqual(before.sha256, after.sha256);
const hz = view.clock.tickHz;
const report = { projectionSha256: hash(projection), ffmpeg: execFileSync("ffmpeg", ["-version"], { encoding: "utf8" }).split("\n")[0] };
const round = x => Number(x.toFixed(5));
function audit(side, info) {
  const fs = statfsSync("."), freeBytes = fs.bavail * fs.bsize;
  assert(freeBytes >= 5 * 2 ** 30);
  assert.equal(info.projectionSha256, report.projectionSha256);
  const pcm = read(info.file);
  assert.equal(hash(pcm), info.sha256);
  assert.equal(pcm.toString("ascii", 0, 4), "RIFF");
  assert.equal(pcm.toString("ascii", 36, 40), "data");
  const rate = pcm.readUInt32LE(24);
  const frames = (pcm.length - 44) / 4;
  assert.deepEqual([pcm.readUInt16LE(20), pcm.readUInt16LE(22), rate, pcm.readUInt16LE(34)], [1,2,48000,16]);
  assert.equal(frames, view.ticks * rate / hz);
  const samples = (i,c) => pcm.readInt16LE(44 + 4*i + c*2);
  const peaks = [0,1].map(c => {
    let peak = 0;
    for (let i = 0; i < frames; i++) peak = Math.max(peak, Math.abs(samples(i,c)));
    return round(20 * Math.log10(peak / 32768));
  });
  const span = ({ w, start, end }) => {
    const a = Math.round(start*rate), b = Math.round(end*rate);
    let l = 0, r = 0;
    for (let i = a; i < b; ++i) {
      l += samples(i,0) ** 2;
      r += samples(i,1) ** 2;
    }
    assert(l && r);
    return { w, start, end, samples: [a,b], rightOverLeftDb: round(10*Math.log10(r/l)),
      qAtStart: view.slices.hands[Math.floor(start * hz)][1].head.q };
  };
  const words = info.timing.words.map(span);
  const windows = [{w:"early Yeah",start:0.101,end:0.201},{w:"late Yeah",start:0.243,end:0.343},
    {w:"the last guy",start:0.706,end:1.271}].map(span);
  const meter = spawnSync("ffmpeg", ["-hide_banner", "-nostdin", "-nostats", "-i", dir + info.file,
    "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding:"utf8" });
  save(side + "-r128.log", meter.stderr);
  assert.equal(meter.status, 0);
  const ebu = meter.stderr.split("Summary:").at(-1).trim();
  return { freeBytes, name: info.file, sha256: hash(pcm), rate, frames, samplePeaksDbFS: peaks, ebu, words, windows };
}
report.before = audit("before", before);
report.after = audit("after", after);
report.changeDb = report.after.words.map((word,i) => round(word.rightOverLeftDb - report.before.words[i].rightOverLeftDb));
save("pcm.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report));
