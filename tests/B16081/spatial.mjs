// Isolated receipt comparison. No night, replay, stored PCM or device.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import * as stock from "../../tools/mix.mjs";
import { RATE, renderMix, integratedLufs, truePeakDb, placeOf } from "../../tools/lib/mixer.mjs";
import { fromSrc } from "../../tools/lib/src.mjs";

const { config, clockNumbers } = await fromSrc("core", "config.ts");
const { createPlayer } = await fromSrc("sound", "player.ts");
const { FakeAudio, FakePanner } = await fromSrc("sound", "testing", "fake-audio.ts");
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const log = (name, digest) => {
  const bytes = readFileSync(join(process.argv[2], name));
  assert.equal(sha(bytes), digest);
  const records = bytes.toString().split("\n").filter(l => l.startsWith('{"tick":12120,')).map(l => JSON.parse(l));
  assert.equal(records.length, 1);
  assert.equal(records[0].e.move, "raise");
  assert.equal(records[0].rows.length, 1);
  return records[0];
};
const old = log("red.log", "6b419dcda13ff7cdef7e64a999b6fff9d5996b8f82855d9a5c0cc6fa76179bb2");
const paid = log("green.log", "e188b657e14ac165ffd86ddf245f6f863699bcfcd63bdcf38ddd99d69a5453c4");
assert.deepEqual({ ...old, rows: [{ ...old.rows[0], at: paid.center }] }, paid);
assert.notDeepEqual(old.rows[0].at, paid.center);
const rows = [old, paid].map(r => ({ ...r.rows[0], tick: 0 }));
const manifest = stock.readManifest();
const input = stock.mixerInputOf(rows[0], config, { shipped: true, manifest });
assert.equal(input.road.road, "shipped");
const digest = sha(readFileSync(input.file));
assert.equal(digest, "af708abae0124911ff3648acda1faa21126d995cd50fbbd1c87d616f29d04185");
const listener = stock.listenerOf({}, config); // deliberately no measured head
const position = listener(0);
const tickHz = config.clock.tickHz, ticks = 2 * tickHz;
assert(input.samples.length / RATE + config.mix.roomReverbSeconds + 0.1 < ticks / tickHz);
console.log(JSON.stringify({ controlledSeatNotVisit: position, originalTick: 12120, rows, digest, RATE,
  samples: input.samples.length, totalSeconds: ticks / tickHz, referenceM: stock.referenceDistanceM }));

// Only the audio host and already-loaded buffer provider are test doubles.
async function bind(row) {
  const audio = new FakeAudio();
  const buffer = audio.createBuffer(1, input.samples.length, RATE);
  buffer.getChannelData(0).set(input.samples);
  const loader = {
    pieces: id => manifest.items[id]?.pieces ?? [],
    buffer: (id, n) => id === row.id && n === row.take ? buffer : undefined,
    want() {}, release() {}, fileState: () => "loaded",
  };
  const player = createPlayer({ audio, loader, config, clock: clockNumbers(config) });
  await player.resume();
  player.sync({ tick: 1, hands: { head: { p: position, q: [0, 0, 0, 1] } },
    things: { list: [] }, sound: { events: [row] } });
  const starts = audio.starts.filter(s => s.buffer === buffer);
  assert.equal(starts.length, 1);
  const chain = audio.made.filter(n => n instanceof FakePanner && starts[0].reaches(n));
  assert.equal(chain.length, 1);
  const [p] = chain;
  const heardFrom = ["positionX", "positionY", "positionZ"].map(k => audio.listener[k].value);
  const graph = { at: p.at, model: p.panningModel, distance: p.distanceModel, ref: p.refDistance,
    rolloff: p.rolloffFactor, heardFrom };
  console.log(JSON.stringify({ graph }));
  assert.deepEqual(heardFrom, position);
  assert.deepEqual(p.at, row.at);
  assert.equal(p.panningModel, "HRTF");
  assert.equal(p.distanceModel, "inverse");
  assert.equal(p.refDistance, stock.referenceDistanceM);
  assert.equal(p.rolloffFactor, stock.SOUND_TUNING.pannerRolloff);
  player.standUp();
}
for (const row of rows) await bind(row);

const db = x => 20 * Math.log10(x);
const rms = x => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
const bedIds = stock.bedIdsOf();
const mix = config.mix;
function stereo(row, reverb) {
  const out = renderMix({ events: [row], ticks, tickHz, mix, load: () => input.samples, listener,
    bedIds, reverb, noPlace: "page", aboveDb: stock.tapeAboveRadioDbOf, ...stock.roomArgsOf(mix),
    referenceDistanceM: stock.referenceDistanceM, classOfRow: stock.classOf, fallsWithDistance: stock.fallsWithDistance,
    speakerBand: stock.speakerBand, listed: () => input.c.listed, gainOf: stock.gainDbOf,
    duck: stock.duckFor(mix, bedIds, false, config.music.tape.id), ...stock.leastFadeArgs() });
  assert.equal(out.stats.played, 1);
  assert.equal(out.stats.skipped, 0);
  const g = out.programGain;
  assert(g > 0 && Number.isFinite(g));
  // mixer.mjs multiplies both Float32 channels by g. Reverse only that
  // operation, as mixerRoomOf does; no WAV quantization or level matching.
  const pair = [out.left, out.right].map(x => Float64Array.from(x, v => v / g));
  const check = { lufs: integratedLufs(pair), truePeakDb: truePeakDb(pair) };
  const before = out.stats.beforeProgram;
  for (const k of Object.keys(check)) assert(Math.abs(check[k] - before[k]) <= 0.00501);
  const [l, r] = pair.map(rms);
  const place = placeOf(row.at, position, stock.referenceDistanceM);
  console.log(JSON.stringify({ reverb, at: row.at, gRemoved: g, before, check, place,
    rms: [l, r], dBFS: [db(l), db(r)], leftOverRightDb: db(l / r) }));
  if (!reverb) assert(Math.abs(db(l / r) - db(place.left / place.right)) < 0.00001);
  return pair;
}
for (const reverb of [false, true]) {
  const [a, b] = rows.map(row => stereo(row, reverb));
  const delta = b.map((channel, i) => rms(channel.map((v, n) => v - a[i][n])));
  console.log(JSON.stringify({ reverb, differenceRms: delta, changeDb: b.map((x, i) => db(rms(x) / rms(a[i]))) }));
  assert(delta.every(v => v > 0));
  if (!reverb) assert(rms(b[0]) > rms(b[1]));
}
