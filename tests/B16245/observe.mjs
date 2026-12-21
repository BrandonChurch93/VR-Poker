// Run once from each pinned checkout. Only the current directory supplies product code.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, statfsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const side = process.argv[2];
const [product, tree] = {
  before: ["911f0c7021b8b5ec18be237d6a26a807bfb97c06", "3d74b2a4ca653951715f972e691313f38a4ea0ed"],
  after: ["e8e20de5c9cd705988f09dbd0a09dbe757ca532b", "0ee661fbce0be391466e8241722046b00378454a"],
}[side];
const dir = new URL("../../out/work/B16245/", import.meta.url);
const read = file => readFileSync(new URL(file, dir));
const write = (file, data) => writeFileSync(new URL(file, dir), data, { flag: "wx" });
const sha = x => createHash("sha256").update(x).digest("hex");
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const clean = () => assert.equal(git("status", "--porcelain", "--untracked-files=all"), "");
clean();
assert.equal(git("rev-parse", product + "^{tree}"), tree);
const diff = git("diff", "--name-only", product, "HEAD").split("\n").filter(Boolean);
assert(diff.every(s => s.startsWith("tests/B16245/")));
const { mixTake } = await import(pathToFileURL(resolve("tools/mix.mjs")).href);
const { wavBytes } = await import(pathToFileURL(resolve("tools/lib/mixer.mjs")).href);
const cfg = JSON.parse(readFileSync("config/showcase.json"));
const raw = read("R.json");
assert.equal(sha(raw), "e941aa3db14593a135a22e379e7d273d4bbd10a6149a41477026cff3a48c8e80");
const r = JSON.parse(raw);
const id = "E1.20", item = JSON.parse(readFileSync("public/audio/manifest.json")).items[id];
const line = JSON.parse(readFileSync("script/lines.json")).find(x => x.id === id);
assert.equal(line.text, item.timing.words.map(x => x.w).join(" "));
const sound = r.sound.filter(x => x.id === id);
assert.equal(sound.length, 1);
const [row] = sound;
const talk = r.slices.talk.flatMap(([,x]) => x.started).find(x => x.lineId === id);
assert.deepEqual([row.tick, row.action, row.source, talk.endTick, talk.cutTick], [2522, "play", "Donnie.mouth", 2660, null]);
assert(!r.sound.some(x => x.key === row.key && x.tick > row.tick && x.tick < talk.endTick));
const clipFrom = row.tick - r.startTick;
const activeTicks = talk.endTick - row.tick;
const ticks = activeTicks + Math.ceil(3 * cfg.mix.roomReverbSeconds * r.clock.tickHz);
const hands = Array.from({ length: ticks + 1 }, (_, t) => {
  const head = r.slices.hands.findLast(([u]) => u <= clipFrom + t)[1].head;
  return [t, { head }];
});
const active = hands.slice(0, activeTicks).map(([,h]) => h.head);
const positions = [...new Set(active.map(h => h.p.join()))];
const orientations = new Set(active.map(h => h.q.join())).size;
assert.equal(positions.length, 1);
assert(orientations > 1);
const input = { format: r.format, startTick: row.tick, ticks, clock: r.clock, sound, slices: { hands } };
const projection = JSON.stringify(input) + "\n";
if (side === "before") write("projection.json", projection);
else assert.equal(read("projection.json").toString(), projection);
const source = "public/audio/opus/voice/E1.20.ogg";
const src = sha(readFileSync(source));
assert.equal(src, "7836d0429ccff0e06a237d2916a6075d66bc6e96e41058b000cc7a7250f521e0");
const fs = statfsSync("."), freeBytes = fs.bavail * fs.bsize;
console.log(side, { product, tree, freeBytes, positions, orientations, clipFrom, activeTicks, ticks });
assert(freeBytes >= 5 * 2 ** 30);
const m = mixTake(input, cfg, { shipped: true });
assert.equal(JSON.stringify(input) + "\n", projection);
assert.equal(m.stats.played, 1);
assert.equal(m.stats.skipped, 0);
assert(m.stats.room.on && m.stats.duck.on);
const used = Object.values(m.used)[0];
assert.equal(used.sha256, src);
assert.equal(used.road, "shipped");
assert.equal(m.played[0].seconds, used.sourceSeconds);
const name = "VR-Poker-E1.20-" + side + ".wav";
const wav = wavBytes(m.left, m.right);
write(name, wav);
const receipt = {
  product, tree, head: git("rev-parse", "HEAD"), headTree: git("rev-parse", "HEAD^{tree}"), diff,
  node: process.version, freeBytes, source, sourceBlob: git("hash-object", source),
  rSha256: sha(raw), rStart: r.startTick, clipFrom, activeTicks, ticks, orientations, positions,
  projectionSha256: sha(projection), row, talk, caption: line.text, timing: item.timing, used,
  file: name, sha256: sha(wav), bytes: wav.length, played: m.played, stats: m.stats,
};
write(side + ".json", JSON.stringify(receipt, null, 2) + "\n");
clean();
console.log(name, receipt.sha256, receipt.projectionSha256, m.stats.lufs, m.stats.truePeakDb);
