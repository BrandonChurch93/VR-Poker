// B15967: one offline preview of B15970's timestamped event log. No replay or browser.
// Supply the immutable B15970 evidence commit (fetched into the local Git object database).
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, statfsSync, writeFileSync } from "node:fs";
import { config } from "../../tools/lib/cli.mjs";
import { listenerOf, mixTake, soundLogOf, linesOverRestOf } from "../../tools/mix.mjs";
import { RATE, wavBytes } from "../../tools/lib/mixer.mjs";

const J = "0df5bb02224f0ceb82410a564d7eed6f2e5b9648";
const evidence = process.argv[2];
assert.match(evidence, /^[0-9a-f]{40}$/);
const sha = data => createHash("sha256").update(data).digest("hex");
const git = (...args) => execFileSync("git", args, { maxBuffer: 32 * 1024 ** 2 });
const files = {};
const digest = path => sha(readFileSync(path));
const get = name => {
  const bytes = git("show", evidence + ":tests/B15970/observed/" + name + ".json");
  files[name] = { bytes: bytes.length, sha256: sha(bytes) };
  return JSON.parse(bytes);
};
const cfg = config();
const stat = statfsSync(".");
const free = { disk: stat.bavail * stat.bsize,
  memory: Number(readFileSync("/proc/meminfo","utf8").match(/MemAvailable:\s+(\d+)/)[1]) * 1024 };
assert(Math.min(free.disk, free.memory) >= 5 * 1024 ** 3);
git("diff", "--exit-code", J, "--", "config", "tools", "public/audio", "src", "script", "sound");
const visit = get("visit"), heads = get("listener-api"), events = get("sound-events-api");
const { meta, finalTick, gaps } = visit;
assert.equal(visit.manifest, "bdc0d08882125a1741780c46dfc64591df9d66c34077de4125feaab41e339212");
assert.equal(visit.audioManifest, "2741c7de44c7778bd7511287ccfcb4993fe2c24199e5fd1dddd22fd9fdd025fc");
assert.equal(digest("public/audio/manifest.json"), "60d0b0e2e7afceccb073d47b763ac649ac61261e0c2e0b62c8e1078801c8870a");
assert.equal(meta.mode, "live");
assert.equal(meta.seed, 17);
assert.equal(meta.autoplay, false);
assert.equal(meta.game.autoplay, false);
assert.equal(meta.tickHz, cfg.clock.tickHz);
assert.deepEqual(gaps, []);
assert.equal(events.length, visit.soundCount);
assert.equal(heads.length, visit.headCount);
const startTick = meta.game.startTick;
const ticks = finalTick - startTick;
assert.equal(startTick, 0);
assert.equal(heads.length, ticks + 1);
assert(ticks > 0 && Number.isSafeInteger(ticks));
const ended = visit.game.find(item => item.rows.some(row => row.kind === "hand_ended"));
assert(ended && ended.state.tick <= finalTick);
const handEndedAt = ended.rows.find(r => r.kind === "hand_ended").tick;
assert.equal(ended.state.tick, handEndedAt + 1);
assert(visit.input.some(row => row.type === "keydown" && row.trusted));
assert(!events.some(row => row.id === "shop.under"));
for (const [i, e] of events.entries()) {
  assert(Number.isSafeInteger(e.tick) && e.tick >= startTick && e.tick < finalTick);
  assert(i === 0 || events[i - 1].tick <= e.tick);
  assert(["play","set","stop"].includes(e.action));
  for (const field of ["id","kind","at","source","gain","take","rate","loop","key","offsetTicks","fadeTicks"])
    assert(Object.hasOwn(e, field), "incomplete event " + i + " " + field);
}
// src/sound/system.ts init() calls stepBeds BEFORE stepping. The first
// observation is independently cross-checked against the pre-seat snapshot.
assert.equal(visit.beforeSit.tick, 0);
assert.equal(visit.beforeSit.count, 4);
assert(visit.beforeSit.ms <= heads[0].ms);
assert.deepEqual(events.slice(0,4).map(e => e.id),
  ["bed.room_tone","bed.fan_motor","bed.neon","bed.street"]);
assert(events.slice(0,4).every(e => e.tick === 0 && e.action === "play" && e.loop));
let count = visit.beforeSit.count;
for (const [i, h] of heads.entries()) {
  assert.equal(h.tick, startTick + i);
  assert(Number.isFinite(h.ms) && (i === 0 || heads[i-1].ms <= h.ms));
  assert(h.p.length === 3 && h.q.length === 4 && [...h.p, ...h.q].every(Number.isFinite));
  // State T is after the step of T-1. This does NOT shift the pose or event tick.
  while (count < events.length && events[count].tick < h.tick) count++;
  assert.equal(h.count, count, "event prefix at state " + h.tick);
}
assert.equal(count, events.length);
// Dispatch token only. This is not a WorldTake, never serialized as one. No guessed
// producer fields, missing poses, action times, fabricated soundCount or shop history.
const input = { format: "vr-poker-world-take", clock: { tickHz: meta.tickHz }, startTick, ticks,
  sound: events, slices: { hands: heads.map(({tick,p,q}) => [tick - startTick, {head:{p,q}}]) } };
assert.deepEqual(soundLogOf(input), events);
const position = listenerOf(input, cfg);
for (const e of events) assert.deepEqual(position(e.tick), heads[e.tick].p);
const before = sha(JSON.stringify(events));
const out = "out/work/B15967";
mkdirSync("out/work", { recursive:true });
mkdirSync(out);
console.log("native log accepted", { evidence, free, ticks, rows: events.length, poses: heads.length });
const { left, right, duck, ...mix } = mixTake(input, cfg, { shipped:true });
assert.equal(sha(JSON.stringify(events)), before);
assert.equal(left.length, ticks * RATE / meta.tickHz);
assert.equal(right.length, left.length);
const bytes = wavBytes(left, right);
const wav = out + "/B15970-event-preview.wav";
writeFileSync(wav, bytes, { flag:"wx" });
assert.equal(digest(wav), sha(bytes));
const ff = spawnSync("ffmpeg", ["-hide_banner", "-nostdin", "-nostats", "-i", wav,
  "-af", "loudnorm=I=-18:TP=-1:LRA=11:print_format=json", "-f", "null", "-"], { encoding:"utf8" });
// Discard filter output. Only its input_* statistics concern the written PCM.
const raw = ff.stderr?.match(/\{[^{}]*"input_i"[^{}]*\}/)?.[0];
const probe = raw ? JSON.parse(raw) : null;
const s = mix.stats, threshold = cfg.mix.voiceOverRestMinDb;
const byLine = linesOverRestOf(s.lines, threshold);
// No transcription. Rows of kind sound or cue have no caption. Do not infer a
// missing ending from the actor's schedule or assert that captions were visible.
const script = new Map(JSON.parse(readFileSync("script/lines.json")).map(r => [r.id,r]));
const lineCues = events.filter(e => e.kind === "line" && e.action === "play").map(e => {
  const row = script.get(e.id);
  const started = visit.talk.flatMap(t => t.rows).filter(t => t.lineId === e.id && t.startTick === e.tick);
  const measured = s.lines.filter(l => l.id === e.id && l.tick === e.tick);
  return { id:e.id, tick:e.tick, eventSeconds:e.tick / meta.tickHz, silent:e.silent === true,
    speaker:row?.speaker ?? null, scriptKind:row?.kind ?? null,
    scriptCaption:row?.kind === "line" ? row.text : null,
    started, preview:measured, skipped:mix.skipped.filter(l => l.id === e.id && l.tick === e.tick) };
});
const checks = {
  noSkippedRows: s.skipped === 0, shippedOnly: Object.values(mix.used).every(row => row.road === "shipped"),
  truePeak: s.truePeakDb === null ? null : s.truePeakDb <= cfg.mix.truePeakMaxDb,
  program: s.lufs === null ? null : Math.abs(s.lufs - cfg.mix.programLufs) <= 0.5 || s.heldByPeak,
  aggregate: typeof s.voiceOverRestDb === "number" ? s.voiceOverRestDb >= threshold : null,
  everyLine: byLine?.all ?? null, independentPeak: probe ? Number(probe.input_tp) <= cfg.mix.truePeakMaxDb : null,
  independentProgramWithinHalfLU: probe ? Math.abs(Number(probe.input_i) - cfg.mix.programLufs) <= 0.5 : null,
};
const report = {
  purpose:"Offline event preview of a stepped, native-key visit; not a take or browser audio.",
  limits:"Game ticks only. Fixed -Z listener, no live scheduling or decode delays. The line interval measures the entire speech bus including overlaps, not an isolated actor. No device, hearing or perceptual claim.",
  J, evidence, files, free, observer: digest("tests/B15967/preview.mjs"), config: digest("config/showcase.json"),
  publicManifest:digest("public/audio/manifest.json"), packagedManifest:visit.audioManifest, packIndex:visit.manifest,
  meta, startTick, finalTick, handEndedAt, handEndedObservedAt:ended.state.tick, phase:"Entire recorded interval, not just hand 1",
  script:digest("script/lines.json"), lineCues,
  textBasis:"Joined only by ID to the public script, not transcription. Preview times from the mixer's file spans, not visible caption or phoneme timing; started snapshots can precede later cuts.",
  first:heads[0], last:heads.at(-1), headCount:heads.length, eventCount:events.length,
  mixConfig:cfg.mix, byLine, checks, ...mix,
  overlapPairs:s.lines.flatMap((a,i) => s.lines.slice(i+1).filter(b => Math.max(a.fromSeconds,b.fromSeconds) < Math.min(a.toSeconds,b.toSeconds)).map(b => [[a.id,a.tick],[b.id,b.tick]])),
  edgeLines:s.lines.filter(l => l.toSeconds >= Number(s.seconds.toFixed(3))),
  below:s.lines.filter(l => typeof l.overRestDb === "number" && l.overRestDb < threshold),
  unmeasured:s.lines.filter(l => l.overRestDb === null),
  output:{ wav, bytes:bytes.length, sha256:sha(bytes), frames:left.length, rate:RATE, channels:2, pcmBits:16 },
  ffmpeg:{ status:ff.status, input:probe ? {lufs:probe.input_i,truePeakDb:probe.input_tp,lra:probe.input_lra} : null,
    log: ff.stderr, error:ff.error?.message },
};
writeFileSync(out + "/receipt.json", JSON.stringify(report,null,2)+"\n", { flag:"wx" });
console.log({ checks, byLine, below:report.below, output:report.output, independent:report.ffmpeg.input });
