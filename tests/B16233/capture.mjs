// Run from the root. Writes only under ignored out/work, never over an existing take.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, statfsSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { fromSrc } from "../../tools/lib/src.mjs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const hash = x => createHash("sha256").update(x).digest("hex");
const product = "80e827fab2c4a5e5d71fa7c59907467ee7d76c73";
const tree = "0942d302109307624c062ee4135077f997fdbb5b";
const dir = "out/work/B16233/";
const write = (name, content) => writeFileSync(dir + name, content, { flag: "wx" });
const sources = git("diff", "--name-only", product, "HEAD").split("\n");
assert(sources.every(s => s.startsWith("tests/B16233/")));
assert.equal(git("rev-parse", product + "^{tree}"), tree);
assert.equal(git("status", "--porcelain"), "");
const file = dir + "B14962.inputs.json.gz";
const blob = git("hash-object", file);
assert.equal(blob, "168b336594c2e068bd5deb4299d402f4eb086c19");
const gz = readFileSync(file), raw = gunzipSync(gz);
assert.equal(hash(gz), "0183669c9f045657d12f76d09c866d5533fa08349cc88451ce239b01035ff2e1");
assert.equal(hash(raw), "5d0c5c363f8f5ff3c840afc866aa20a8ec38498cc5617f4108a81af786f54f5e");
const script = JSON.parse(raw);
assert.equal(script.length, 3539);
assert(script.every((r, t) => r.tick === t && r.left.tracked && r.right.tracked));
const scriptDigest = hash(JSON.stringify(script));
const { makeWorldTake, parseWorldTake, worldTakeText, worldAt } = await fromSrc("capture", "worldtake.ts");
const { readTheList } = await fromSrc("sound/testing", "listread.ts");
const { shoulderOf, SLEEVE } = await fromSrc("hands", "sleeve.ts");
const { REACH } = await fromSrc("hands", "reach.ts");
const { config } = await fromSrc("core", "config.ts");
assert(REACH.on);
const list = await readTheList();
console.log(list.said);
const options = { preset: "night.later", seed: 1987, autoplay: false, byHands: true, captions: true, ticks: script.length };
const fs = statfsSync("."), freeBytes = fs.bavail * fs.bsize;
console.log({ options, freeBytes, scriptDigest });
assert(freeBytes >= 5 * 2 ** 30);
const text = worldTakeText(makeWorldTake({ ...options, script }));
write("flame.take.json", text);
const take = parseWorldTake(text);
const events = take.sound.filter(r => r.id === "lighter.flame");
console.log("Take", text.length, hash(text), events);
assert.equal(hash(JSON.stringify(take.script)), scriptDigest);
assert.equal(take.startTick, 0);
assert.equal(take.ticks, options.ticks);
assert.deepEqual(events.map(r => r.action), ["play", "stop"]);
const [play, stop] = events;
assert.equal(play.source, "thing:lighter");
assert(play.loop && play.key === stop.key);
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;
const home = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const max = { left: 0, right: 0, lean: 0 };
const motion = [];
for (let t = 1; t <= take.ticks; ++t) {
  const world = worldAt(take, t), head = world.hands.head.p;
  const lean = head.map((v,i) => v - home[i]);
  max.lean = Math.max(max.lean, Math.hypot(...lean));
  for (const side of ["left", "right"]) {
    const diff = shoulderOf(side, config).map((v,i) => world.hands[side].wrist.p[i] - v - lean[i]);
    max[side] = Math.max(max[side], Math.hypot(...diff));
  }
  if (t < play.tick || t > stop.tick + 1) continue;
  const lighter = world.things.list.find(x => x.id === "lighter");
  motion.push({ state: t, head, lighter: lighter.p, dx: lighter.p[0] - head[0], held: lighter.heldBy, lit: world.shop.lighterLit });
}
const burning = motion.filter(x => x.state > play.tick && x.state <= stop.tick);
const dx = burning.map(x => x.dx);
const summary = {
  product, tree, observer: git("rev-parse", "HEAD"), observerTree: git("rev-parse", "HEAD^{tree}"), sources,
  input: { blob, compressedSha256: hash(gz), sha256: hash(raw), scriptDigest },
  options, node: process.version, list, freeBytes, reach: { arm, max, allowedLean: REACH.leanMostM },
  capture: { bytes: Buffer.byteLength(text), sha256: hash(text), hz: take.clock.tickHz, ticks: take.ticks,
    startTick: take.startTick, things: take.slices.things.length, hands: take.slices.hands.length,
    soundRows: take.sound.length, events, fire: take.sound.filter(x => x.id === "fire.ball"),
    minDx: Math.min(...dx), maxDx: Math.max(...dx), positions: new Set(burning.map(x => x.lighter.join())).size,
    firstRight: burning.find(x => x.dx > 0)?.state, released: motion.at(-1), standIns: take.standIns },
};
write("capture.json", JSON.stringify(summary, null, 2) + "\n");
write("motion.jsonl", motion.map(x => JSON.stringify(x)).join("\n") + "\n");
console.log("Reach", summary.reach, "Capture", summary.capture);
assert(max.left <= arm && max.right <= arm && max.lean <= REACH.leanMostM);
assert(burning.every(x => x.lit && x.held === "left"));
assert(!motion.at(-1).lit);
assert(summary.capture.minDx < 0 && summary.capture.maxDx > 0);
assert.equal(git("status", "--porcelain"), "");
console.log("Capture verified");
