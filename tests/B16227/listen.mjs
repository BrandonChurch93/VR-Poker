// Read-only diagnostic. No game, browser, capture producer, or changes to the original log.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, statfsSync } from "node:fs";
import { listenerOf, mixTake } from "../../tools/mix.mjs";
import { RATE, integratedLufs, truePeakDb, wavBytes } from "../../tools/lib/mixer.mjs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const json = file => JSON.parse(readFileSync(file, "utf8"));
const free = () => {
  const s = statfsSync(".");
  const bytes = s.bavail * s.bsize;
  assert(bytes >= 5 * 2 ** 30);
  return bytes;
};
const product = "c929271d399d4525e66ba2418a896f3c59b856ce";
const tree = "467c50a594affc3647277cbc05dcf42147b7e47d";
assert.equal(git("rev-parse", product + "^{tree}"), tree);
const clean = () => assert.equal(git("status", "--porcelain", "--untracked-files=all"), "");
clean();
const diff = git("diff", "--name-only", product, "HEAD").split("\n").filter(Boolean);
assert(diff.every(f => f.startsWith("tests/B16227/")));
const root = "out/work/B16227-input/";
const out = process.argv[2];
assert(/^out\/work\/B16227-[a-zA-Z0-9]+$/.test(out));
const cfg = json("config/showcase.json");
const native = readFileSync(root + "listener.json");
assert.equal(hash(native), "7dbc7c6a83a4ab8b4e8c14bfa93c07dde82101aee23795de41d0de4b713301d2");
const range = a => [Math.min(...a), Math.max(...a)];
const extent = ps => [0, 1, 2].map(i => range(ps.map(p => p[i])));
const nativeP = JSON.parse(native).map(h => h.p);
const bytes = readFileSync(root + "R.json");
assert.equal(hash(bytes), "e941aa3db14593a135a22e379e7d273d4bbd10a6149a41477026cff3a48c8e80");
const r = JSON.parse(bytes);
const id = "D4.05";
const [row] = r.sound.filter(x => x.id === id);
const origin = row.tick - r.startTick;
const hz = r.clock.tickHz;
assert.equal(hz, cfg.clock.tickHz);
assert.equal(origin, 1668);
assert.equal(row.action, "play");
assert.equal(row.source, "Donnie.mouth");
assert.equal(row.offsetTicks, 0);
assert.equal(row.rate, 1);
const talk = r.slices.talk.flatMap(([,x]) => x.started).find(x => x.lineId === id);
assert.equal(talk.startTick, row.tick);
assert.equal(talk.cutTick, null);
const line = json("script/lines.json").find(l => l.id === id);
const { pieces, timing } = json("public/audio/manifest.json").items[id];
const piece = pieces.find(x => x.index === row.take);
assert.equal(timing.words.map(x => x.w).join(" "), line.text);
const source = "public/audio/opus/" + piece.file + ".ogg";
const blob = git("hash-object", source);
assert.equal(blob, "df62c34ceb7aa7cc66f829e709a815b669073ebe");
const ticks = Math.ceil((piece.seconds + cfg.mix.roomReverbSeconds * 3) * hz);
assert(!r.sound.some(x => x.key === row.key && x.tick > row.tick && x.tick < row.tick + ticks));
const head = listenerOf(r, cfg);
const ps = Array.from({ length: ticks + 1 }, (_, i) => head(origin + i));
const varying = ps.slice(0, Math.ceil(piece.seconds * hz));
const event = { ...row, tick: 0 };
const receipt = {
  purpose: "Isolated line, not a game take. Both use the current offline mixer, facing -Z.",
  product, tree, observer: git("rev-parse", "HEAD"), observerTree: git("rev-parse", "HEAD^{tree}"), diff,
  node: process.version, ffmpeg: execFileSync("ffmpeg", ["-version"], { encoding: "utf8" }).split("\n")[0],
  native: { sha256: hash(native), count: nativeP.length, xyzRangeM: extent(nativeP) },
  scripted: { sha256: hash(bytes), seed: r.seed, startTick: r.startTick, origin, hz, row, talk,
    headSlices: r.slices.hands.length, lineXyzRangeM: extent(varying), lineDistinctP: new Set(varying.map(p => p.join())).size },
  caption: line.text, timing, piece, source, blob, sourceSha256: hash(readFileSync(source)),
  isolate: { event, ticks, roomSeconds: cfg.mix.roomReverbSeconds, rate: RATE, wordMetric: "10 log10(sum R^2 / sum L^2), signed dB, final PCM16, including room" },
  outputs: {},
};
const round = x => Number(x.toFixed(5));
const wordMetrics = ([left, right]) => timing.words.map(({ w, start, end }) => {
  const energy = ch => ch.subarray(Math.round(start * RATE), Math.round(end * RATE)).reduce((s, v) => s + v*v, 0);
  const l = energy(left), r = energy(right);
  assert(l > 0 && r > 0);
  return { w, start, end, rightOverLeftDb: round(10 * Math.log10(r / l)) };
});
mkdirSync(out);
for (const mode of ["fixed", "recorded"]) {
  const hands = (mode === "fixed" ? ps.slice(0, 1) : ps).map((p, t) => [t, { head: { p } }]);
  // Only use this in-memory event dispatch format. No producer metadata or synthetic world state.
  const input = { format: "vr-poker-take", ticks, clock: r.clock, events: [event], slices: { hands } };
  const freeBytes = free();
  const m = mixTake(input, cfg, { shipped: true });
  assert.equal(m.stats.played, 1);
  assert.equal(m.stats.skipped, 0);
  assert(m.stats.room.on && m.stats.duck.on);
  const used = Object.values(m.used)[0];
  assert.equal(used.road, "shipped");
  assert.equal(used.sha256, receipt.sourceSha256);
  assert.equal(m.played[0].seconds, used.sourceSeconds);
  assert(Math.abs(used.sourceSeconds - piece.seconds) <= 0.005);
  const file = "VR-Poker-D4.05-" + mode + ".wav";
  const wav = wavBytes(m.left, m.right);
  writeFileSync(out + "/" + file, wav, { flag: "wx" });
  const pcm = readFileSync(out + "/" + file);
  assert.equal(hash(pcm), hash(wav));
  const channels = [0, 1].map(side => Float32Array.from({ length: (pcm.length - 44) / 4 },
    (_, i) => pcm.readInt16LE(44 + 4*i + 2*side) / 32768));
  const peaks = channels.map(c => round(20 * Math.log10(c.reduce((a, x) => Math.max(a, Math.abs(x)), 0))));
  const truePeak = truePeakDb(channels);
  assert(truePeak <= cfg.mix.truePeakMaxDb);
  receipt.outputs[mode] = { freeBytes, file, bytes: pcm.length, sha256: hash(pcm), used, played: m.played[0],
    stats: m.stats, pcm: { samplePeakDbFS: peaks, truePeakDbTP: round(truePeak), lufs: round(integratedLufs(channels)),
      words: wordMetrics(channels) } };
}
const { fixed, recorded } = receipt.outputs;
assert.deepEqual(fixed.used, recorded.used);
assert.deepEqual(fixed.played, recorded.played);
assert.deepEqual(fixed.stats.levels, recorded.stats.levels);
assert.notEqual(fixed.sha256, recorded.sha256);
receipt.wordChanges = recorded.pcm.words.map(({ w, start, end, rightOverLeftDb }, i) => ({
  w, start, end, deltaDb: round(rightOverLeftDb - fixed.pcm.words[i].rightOverLeftDb),
  headAtWordM: ps[Math.floor(start * hz)]
}));
assert(Math.abs(receipt.wordChanges[0].deltaDb) < 0.02);
assert(receipt.wordChanges.at(-1).deltaDb < -1);
clean();
writeFileSync(out + "/receipt.json", JSON.stringify(receipt, null, 2) + "\n", { flag: "wx" });
console.log(receipt.wordChanges, fixed.sha256, recorded.sha256);
