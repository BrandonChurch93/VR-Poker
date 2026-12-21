// Run with node --import tsx. No browser, Web Audio, image, video or WAV output.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { config } from "../../src/core/config.ts";
import { makeWorldTake, startNight, worldAt } from "../../src/capture/worldtake.ts";
import { pokerKeys } from "../../src/hands/shortcuts.ts";
import { scriptedHands } from "../../src/hands/sources/scripted.ts";
import { tablePort } from "../../src/hands/table-port.ts";
import { readTheList } from "../../src/sound/testing/listread.ts";
import { readManifest } from "../../src/sound/manifest.ts";
import { liveGestures } from "../../src/sound/wordless.ts";
import { giveActFile } from "../../src/faces/acts.ts";
import { readPerformance } from "../../src/faces/performance.ts";
import { gesturesAt } from "../../src/faces/gesture-cue.ts";
import { leastFadeArgs, mixTake, soundLogOf, sourceTrackOf } from "../../tools/mix.mjs";
import { RATE, voicesOf } from "../../tools/lib/mixer.mjs";

const sha = b => createHash("sha256").update(b).digest("hex");
const digest = path => sha(readFileSync(path));
const json = path => JSON.parse(readFileSync(path, "utf8"));
const log = (tag, data) => console.log(tag, JSON.stringify(data));
const work = realpathSync("out/work");
const scratch = path => {
  const p = realpathSync(path);
  assert.ok(p.startsWith(work + "/"));
  return p;
};
const stage = scratch(process.argv[2]), speech = scratch(process.argv[3]);
const receipt = join(stage, "receipt.json");
assert.equal(digest(receipt), "a73228d5d1e6109c0f36112b593794d7e7b04a1a79eca411111fc53e6f804ed1");
const { proposal, inputs, output } = json(receipt);
const { id } = proposal, reply = "B1.13", manifestPath = "public/audio/manifest.json";
assert.equal(id, "F1.43");
assert.equal(digest(manifestPath), inputs.manifest);
for (const [file, hash] of Object.entries(output)) assert.equal(digest(scratch(join(stage, file))), hash);
const ogg = "public/audio/opus/voice/" + reply + ".ogg", wav = "audio/voice/cuts/" + reply + ".wav";
assert.equal(digest(scratch(join(speech, ogg))), "0db18c682a9f6a5282a75de703f0b6bbba6de75c2db77d87fefb9ed2f007306e");
assert.equal(digest(scratch(join(speech, wav))), "9728c2841623972ac284b9b50265901d670ca4b78e3b2f95e67088030b1a7440");
const { manifest, problems } = readManifest(json(join(stage, manifestPath)));
assert.deepEqual(problems, []);
const { file } = manifest.items[id].pieces[0];
const candidate = "public/audio/opus/" + file + ".ogg";
assert.equal(file, "voice/" + id + "." + proposal.cut);
assert.equal(liveGestures(manifest, config, () => true), undefined);
assert.equal(liveGestures(manifest, config, () => true, [{ ...proposal, man: "Sal" }]), undefined);
const face = readPerformance(json("public/faces/" + id + ".json"));
assert.ok(face?.silent);
giveActFile(face);
log("timing", (await readTheList()).said);

// Stock makeWorldTake takes named moves, not live-only desktop shortcuts.
// The public result and reply below must agree with the keyed live run.
const options = { preset: "night.later", seed: 268, autoplay: false };
const take = makeWorldTake({ ...options, ticks: 1484, script: [
  { tick: 355, moves: [{ do: "push_stacks", stacks: 1 }] },
  { tick: 1409, moves: [{ do: "cards_past_line", cards: [0, 1, 2, 3, 4] }] },
] });
const onset = 1410, cut = 1422, per = RATE / take.clock.tickHz;
assert.equal(per, 800);
const witness = w => {
  assert.ok(w.game.happenings.some(e => e.kind === "move" && e.seat === "You" &&
    e.move === "fold" && e.foldedWhenCheckWasFree && e.tick === onset - 1));
  assert.deepEqual(w.men.Donnie.witness, { id, since: onset });
};
witness(worldAt(take, onset));
const cues = t => gesturesAt(worldAt(take, t), "Donnie", config).some(g => g.id === id);
assert.ok(cues(onset) && cues(cut - 1) && !cues(cut));
assert.ok(worldAt(take, cut).talk.started.some(l => l.lineId === reply && l.startTick === cut - 1));
const privateRow = r => r.id === id || r.key?.startsWith("gesture:");
const logRows = soundLogOf(take);
assert.ok(!take.sound.some(privateRow) && !logRows.some(privateRow));
const sal = logRows.find(r => r.id === reply && r.action === "play");
assert.equal(sal.tick, cut - 1);
assert.equal(sal.key, "line:Sal");
const soundHash = sha(JSON.stringify(take.sound));
log("stock take", { format: take.format, seed: take.seed, onset, cut, rows: take.sound.length,
  soundHash, mixerRows: logRows.length, privateRows: 0, sal });

// Reader observations only. Not a player rerun. No returned offer is ever
// appended to the live log or to the stock take.
const n = startNight({ ...options, mode: "live", byHands: true });
const { engine } = n, w = engine.world, keys = pokerKeys();
const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
n.setSource({ name: "scripted", at(t, world) {
  const input = hands.at(t, world);
  if (t === 355 || t === 1409) {
    const press = keys.press(world, t === 355 ? "a" : "x");
    assert.ok(press);
    input.presses.push(press);
  }
  return input;
} });
const reader = ready => liveGestures(manifest, config, ready, [proposal]);
const selected = reader(() => true), cold = reader(() => w.tick > onset), fresh = reader(() => true);
const replaced = reader(() => true);
let offer, cancel, seatStop;
engine.step(onset - 1);
while (w.tick <= cut + 1) {
  if (w.tick === onset) witness(w);
  if (w.tick === cut) assert.ok(w.talk.started.some(l => l.lineId === reply && l.startTick === cut - 1));
  assert.equal(cold.read(w, true), undefined); // warmer next tick cannot catch up
  if (w.tick >= onset) assert.equal(fresh.read(w, true), undefined); // new reader has no onset history
  if (w.tick <= onset) {
    const spare = replaced.read(w, true);
    if (w.tick === onset) {
      const active = replaced.claim(w, spare).row;
      replaced.attach(active, fade => { seatStop = { fade }; });
    }
  }
  const row = selected.read(w, true);
  if (row) {
    assert.equal(w.tick, onset);
    assert.equal(offer, undefined);
    offer = selected.claim(w, row).row;
    assert.ok(selected.matchesFile(offer, file));
    selected.attach(offer, fade => { cancel = { tick: w.tick, fade }; });
  }
  engine.step(1);
}
assert.equal(offer.tick, onset - 1);
assert.equal(offer.key, "gesture:Donnie");
assert.deepEqual(cancel, { tick: cut, fade: true });
assert.ok(!w.sound.events.some(privateRow));
const newNight = startNight({ ...options, seed: 3, mode: "live", byHands: true }).engine;
assert.notEqual(newNight.world.sound.events, w.sound.events);
assert.equal(replaced.read(newNight.world, true), undefined);
assert.deepEqual(seatStop, { fade: false });
log("live reader only", { offer, cancel, fresh: 0, seatStop, cold: 0, wrongOwner: 0, production: 0 });

const root = mkdtempSync(join(work, "b16878-"));
const peak = (m, a, b) => {
  let p = 0;
  for (const ch of [m.left, m.right]) for (let i = a; i < b; i++) {
    assert.ok(Number.isFinite(ch[i]));
    p = Math.max(p, Math.abs(ch[i]));
  }
  return p;
};
const pcm = m => [m.left, m.right].map(ch => sha(Buffer.from(ch.buffer, ch.byteOffset, ch.byteLength)));
const where = (m, start, end, value) => {
  for (const channel of ["left", "right"]) for (let i = start; i < end; i++) {
    if (Math.abs(m[channel][i]) === value) return { channel, frame: i, seconds: i / RATE,
      dBFS: value ? 20 * Math.log10(value) : "-Infinity" };
  }
  throw Error("Peak not found");
};
try {
  // Same manifest and Sal assets in both roots. Isolate the two voices by
  // filesystem availability, never by editing the game's event stream.
  const ready = join(root, "ready"), absent = join(root, "absent");
  const put = (from, to, f) => {
    mkdirSync(dirname(join(to, f)), { recursive: true });
    copyFileSync(join(from, f), join(to, f));
  };
  for (const base of [ready, absent]) {
    for (const f of [ogg, wav]) put(speech, base, f);
    put(stage, base, manifestPath);
    put(resolve("."), base, "sound/sounds.json");
  }
  for (const f of [candidate, "audio/voice/cuts/" + id + ".wav"]) put(stage, ready, f);
  const key = "line|" + id + "|0", ordinary = "line|" + reply + "|0";
  const mix = (t, base, reverb, shipped = true) => mixTake(t, config, { base, reverb, shipped });
  for (const shipped of [true, false]) for (const reverb of [false, true]) {
    const a = mix(take, ready, reverb, shipped), b = mix(take, absent, reverb, shipped);
    assert.deepEqual(Object.keys(a.used), [ordinary]);
    assert.ok(!(key in a.missing) && !(key in b.missing));
    assert.deepEqual(pcm(a), pcm(b));
    const before = peak(a, offer.tick * per, sal.tick * per), after = peak(a, sal.tick * per, a.left.length);
    // First probe failed at 4.021053441930454e-15 with the room on.
    // Limit only room-fold numerical residue; full PCM equality above is exact.
    if (reverb) assert.ok(before < 1e-10);
    else assert.equal(before, 0);
    assert.ok(after > 0);
    log("stock", { shipped, reverb, before, peakAt: where(a, offer.tick * per, sal.tick * per, before),
      after, identical: true, hashes: pcm(a), road: a.used[ordinary].road });
  }
  const freshSeat = makeWorldTake({ ...options, seed: 3, ticks: 30 });
  for (const reverb of [false, true]) {
    const m = mix(freshSeat, ready, reverb);
    assert.ok(!soundLogOf(freshSeat).some(privateRow) && !(key in m.used));
    assert.equal(peak(m, 0, m.left.length), 0);
    log("fresh seat", { seed: freshSeat.seed, reverb, isolatedPeak: 0 });
  }

  // Counterfactual only. Pass copied events to the same mixTake via its
  // flat-log format. No fabricated signal and no change to the stock take.
  const start = offer.tick - 6, at = (sal.tick - start) * per;
  const flat = rows => ({ format: "vr-poker-take", clock: take.clock, ticks: 75,
    events: rows.map(r => ({ ...r, tick: r.tick - start })) });
  const stop = { ...offer, tick: sal.tick, action: "stop", fadeTicks: 0 };
  const wrong = { ...offer, key: "gesture:Sal", source: "Sal.mouth" };
  const both = voicesOf(flat([offer, sal]).events, 75).voices;
  assert.equal(both[0].endTick, null);
  assert.equal(sourceTrackOf(take, config)(offer), null);
  const generic = leastFadeArgs().leastFadeSeconds * RATE;
  assert.equal(generic, 2400);
  for (const reverb of [false, true]) {
    const run = (...rows) => mix(flat(rows), ready, reverb);
    const alone = run(offer), foreign = run(wrong), stopped = run(offer, stop), overlap = run(offer, sal);
    const missing = mix(flat([offer]), absent, reverb);
    assert.equal(alone.used[key].sha256, output[candidate]);
    assert.equal(peak(missing, 0, missing.left.length), 0);
    assert.deepEqual(pcm(alone), pcm(foreign));
    assert.ok(peak(alone, 0, at) > 0 && peak(stopped, at + 240, at + generic) > 0);
    assert.ok(overlap.used[key] && overlap.used[ordinary]);
    const tail = peak(stopped, at + generic, stopped.left.length);
    assert.equal(tail > 0, reverb);
    let end = stopped.left.length;
    while (end && !stopped.left[end - 1] && !stopped.right[end - 1]) end--;
    if (!reverb) assert.equal(end - at, generic);
    log("diagnostic only", { reverb, foreignEqualsCopy: true, coldPeak: 0, overlapEndTick: both[0].endTick,
      copiedPeak: peak(alone, 0, at), after5ms: peak(stopped, at + 240, at + generic),
      after50ms: tail, endFramesAfterStop: end - at, track: false });
  }
  assert.equal(sha(JSON.stringify(take.sound)), soundHash);
} finally {
  rmSync(root, { recursive: true, force: true });
}
