// Isolate only the keyed lighter loop. The full game's capture remains untouched.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, statfsSync, writeFileSync } from "node:fs";
import { fromSrc } from "../../tools/lib/src.mjs";
import { mixTake } from "../../tools/mix.mjs";
import { RATE, integratedLufs, truePeakDb, wavBytes } from "../../tools/lib/mixer.mjs";

const dir = "out/work/B16233/";
const hash = x => createHash("sha256").update(x).digest("hex");
const read = name => readFileSync(dir + name);
const save = (name, data) => writeFileSync(dir + name, data, { flag: "wx" });
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const clean = () => assert.equal(git("status", "--porcelain"), "");
const round = x => Number(x.toFixed(5));
const free = () => {
  const fs = statfsSync("."), bytes = fs.bavail * fs.bsize;
  assert(bytes >= 5 * 2 ** 30);
  return bytes;
};
clean();
const summary = JSON.parse(read("capture.json"));
assert.equal(summary.product, "80e827fab2c4a5e5d71fa7c59907467ee7d76c73");
assert.equal(git("rev-parse", summary.product + "^{tree}"), summary.tree);
const diff = git("diff", "--name-only", summary.product, "HEAD").split("\n");
assert(diff.every(s => s.startsWith("tests/B16233/")));
const { parseWorldTake, worldAt } = await fromSrc("capture", "worldtake.ts");
const cfg = JSON.parse(readFileSync("config/showcase.json", "utf8"));
const takeBytes = read("flame.take.json");
assert.equal(hash(takeBytes), summary.capture.sha256);
const t = parseWorldTake(takeBytes.toString());
const sound = t.sound.filter(x => x.id === "lighter.flame");
assert.deepEqual(sound, summary.capture.events);
const [play, stop] = sound, hz = t.clock.tickHz;
assert.equal(hz, 60);
assert.equal(t.startTick, 0);
assert.deepEqual([play.tick, stop.tick, stop.fadeTicks], [1447, 1748, 3]);
const startTick = play.tick - 12;
const end = stop.tick + stop.fadeTicks + Math.ceil(2 * cfg.mix.roomReverbSeconds * hz) + 12;
const ticks = end - startTick;
assert(end <= t.ticks);
// Exact unrounded state at each integer tick including the end. Local slice times,
// original absolute event ticks. Project only the fields used by this mix.
const hands = [], things = [];
for (let i = 0; i <= ticks; i++) {
  const w = worldAt(t, startTick + i);
  const { id, kind, heldBy, where, p } = w.things.list.find(x => x.id === "lighter");
  hands.push([i, { head: { p: w.hands.head.p } }]);
  things.push([i, { list: [{ id, kind, heldBy, where, p }] }]);
}
const view = { format: t.format, startTick, ticks, clock: t.clock, sound, slices: { hands, things } };
const projection = JSON.stringify(view) + "\n";
save("projection.json", projection);
const src = "public/audio/opus/sfx/lighter.flame.ogg";
const blob = git("hash-object", src);
assert.equal(blob, "5f2292e8979a9ef8a25151410893676897c3d822");
const receipt = {
  purpose: "Isolated flame loop. Both use the same recorded listener facing -Z. Control fixes lighter p at ignition only.",
  product: summary.product, productTree: summary.tree, observer: git("rev-parse", "HEAD"),
  observerTree: git("rev-parse", "HEAD^{tree}"), diff, node: process.version,
  ffmpeg: execFileSync("ffmpeg", ["-version"], { encoding: "utf8" }).split("\n")[0],
  takeSha256: hash(takeBytes), projectionSha256: hash(projection), headSha256: hash(JSON.stringify(hands)),
  src, blob, sourceSha256: hash(readFileSync(src)), hz, startTick, ticks, sound,
  windows: "Half-open original state ticks; levels from final stored PCM, null dB for silence. Signed R/L energy dB includes room.",
  outputs: {},
};
const spans = [
  ["pre", startTick, 1447], ["initial", 1452, 1470], ["approach", 1490, 1510],
  ["center", 1530, 1600], ["backLeft", 1656, 1670], ["cross", 1680, 1690],
  ["right", 1718, 1748], ["stopFade", 1748, 1751], ["earlyTail", 1751, 1763],
  ["lateTail", 1763, 1811], ["afterRoom", 1811, end],
];
const dB = x => x > 0 ? round(10 * Math.log10(x)) : null;
const sec = tick => round((tick - startTick) / hz);
const stride = RATE / hz;
function measure(pcm) {
  assert.equal(pcm.length, 44 + ticks * stride * 4);
  const ch = [0, 1].map(s => Float32Array.from({ length: ticks * stride },
    (_, i) => pcm.readInt16LE(44 + 4 * i + 2 * s) / 32768));
  const windows = spans.map(([name, a, b]) => {
    const [l, r] = ch.map(c => c.subarray((a - startTick)*stride, (b - startTick)*stride).reduce((e, x) => e + x*x, 0));
    return { name, ticks: [a,b], seconds: [sec(a), sec(b)], stereoRmsDbFS: dB((l+r) / (2*(b-a)*stride)),
      rightOverLeftDb: l && r ? dB(r / l) : null };
  });
  return {
    lufs: round(integratedLufs(ch)), truePeakDbTP: round(truePeakDb(ch)),
    samplePeakDbFS: ch.map(c => dB(c.reduce((v, x) => Math.max(v, x*x), 0))), windows,
  };
}
for (const mode of ["fixed", "moving"]) {
  const input = structuredClone(view);
  if (mode === "fixed") for (const [, slice] of input.slices.things) slice.list[0].p = play.at.slice();
  assert.deepEqual(input.sound, sound);
  assert.deepEqual(input.slices.hands, hands);
  const freeBytes = free();
  console.log(mode, "free bytes", freeBytes);
  const m = mixTake(input, cfg, { shipped: true });
  const used = Object.values(m.used)[0];
  assert.equal(used.road, "shipped");
  assert.equal(used.sha256, receipt.sourceSha256);
  assert.equal(m.stats.played, 1);
  assert.equal(m.stats.skipped, 0);
  assert(m.stats.room.on && m.stats.duck.on);
  const file = "VR-Poker-Flame-" + mode + ".wav";
  const bytes = wavBytes(m.left, m.right);
  save(file, bytes);
  const pcm = read(file);
  assert.equal(hash(pcm), hash(bytes));
  const measures = measure(pcm);
  receipt.outputs[mode] = { file, sha256: hash(pcm), bytes: pcm.length, freeBytes, used,
    headSha256: hash(JSON.stringify(input.slices.hands)), played: m.played, stats: m.stats, pcm: measures };
  console.log(mode, hash(pcm), JSON.stringify(measures));
}
assert.equal(JSON.stringify(view) + "\n", projection);
const { fixed, moving } = receipt.outputs;
assert.deepEqual(fixed.used, moving.used);
assert.deepEqual(fixed.played, moving.played);
assert.equal(fixed.headSha256, moving.headSha256);
save("receipt.json", JSON.stringify(receipt, null, 2) + "\n");
for (const output of [fixed, moving]) {
  assert(output.pcm.truePeakDbTP <= cfg.mix.truePeakMaxDb);
  assert.equal(output.pcm.windows[0].stereoRmsDbFS, null);
  assert.equal(output.pcm.windows.at(-1).stereoRmsDbFS, null);
}
const side = (m, name) => m.pcm.windows.find(w => w.name === name).rightOverLeftDb;
assert(Math.abs(side(fixed, "initial") - side(moving, "initial")) < 0.05);
assert(side(moving, "initial") < 0 && side(moving, "backLeft") < 0);
assert(side(fixed, "right") < 0 && side(moving, "right") > 0);
clean();
console.log("Paired proof verified");
