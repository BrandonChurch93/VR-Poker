// Private only: node --import tsx tests/B16956/sink.mjs
// A new live game per witness; no replay, fabricated events or registry mocks.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { startNight } from "../../src/capture/worldtake.ts";
import { clockNumbers, config } from "../../src/core/config.ts";
import { giveActFile } from "../../src/faces/acts.ts";
import { readPerformance } from "../../src/faces/performance.ts";
import { gestureAliases } from "../../src/sound/gesture-approval.ts";
import { readManifest } from "../../src/sound/manifest.ts";
import { createPlayer } from "../../src/sound/player.ts";
import { FakeAudio, FakeBuffer, FakePanner, FakeGain } from "../../src/sound/testing/fake-audio.ts";
import { readTheList } from "../../src/sound/testing/listread.ts";
import { prepareBurstWindows } from "../../src/sound/wordless-bursts.ts";
import { liveGestures } from "../../src/sound/wordless.ts";
import { firstSpeech } from "../../src/talk/system.ts";

const sha = b => createHash("sha256").update(b).digest("hex");
const read = f => readFileSync((process.env.B16922_ROOT ?? "out/work/B16881") + "/" + f);
const receipt = read("receipt.json");
assert.equal(sha(receipt), "a73228d5d1e6109c0f36112b593794d7e7b04a1a79eca411111fc53e6f804ed1");
const { proposal, output, pulse } = JSON.parse(receipt);
const { id } = proposal;
const verified = path => {
  const bytes = read(path);
  assert.equal(sha(bytes), output[path]);
  return bytes;
};
const windows = await prepareBurstWindows([proposal], output, read);
assert.equal(windows[pulse].endFrame, 20640);
const raw = JSON.parse(verified("public/audio/manifest.json"));
const { manifest } = readManifest(raw);
const face = JSON.parse(verified("public/faces/" + pulse + ".json"));
const pair = readPerformance(face);
const act = readPerformance(JSON.parse(readFileSync("public/faces/F1.43.json")));
assert.ok(act.silent && !pair.silent && pair.man === act.man && pair.id === pulse);
assert.equal(face.made.sound, proposal.cut.slice(0, 16));
assert.equal(pair.timing.from, "pulses");
assert.equal(face.timing.sha, output[face.timing.file].slice(0, 16));
assert.equal(gestureAliases().size, 0);
giveActFile(act);
await readTheList();
const frames = s => Math.round(48000 * s);
const buffers = new Map();
for (const key of [id, "A6.45", "A6.48"]) {
  const piece = manifest.items[key].pieces[0];
  const file = "public/audio/opus/" + piece.file + ".ogg";
  const ogg = key === id ? verified(file) : execFileSync("git", ["show", "HEAD:" + file]);
  if (key !== id) assert.equal(sha(ogg).slice(0,16), raw.record.voice.find(r => r.id === key).files.opus.sha256);
  const pcm = execFileSync("ffmpeg", ["-v","error","-i","pipe:0","-ar","48000","-ac","1","-f","f32le","pipe:1"], { input: ogg });
  const buffer = new FakeBuffer(1, pcm.length / 4, 48000);
  buffer.getChannelData(0).set(new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length / 4));
  assert.equal(buffer.length, frames(piece.seconds));
  assert.ok(buffer.getChannelData(0).some(x => Math.abs(x) > .001));
  buffers.set(piece.file, buffer);
}
const target = buffers.get("voice/" + pulse);
assert.ok(target.getChannelData(0).subarray(1440, 20640).some(x => Math.abs(x) > .01));

async function sink(mode) {
  const audio = new FakeAudio();
  let resident = mode !== "cold", asks = 0;
  const loader = {
    pieces: k => manifest.items[k]?.pieces ?? [],
    fileState: k => k === id && !resident ? "absent" : manifest.items[k] ? "loaded" : "absent",
    buffer(k, i = 0) {
      if (k === id && !resident) return;
      const p = manifest.items[k]?.pieces[i];
      if (!p) return;
      // Unrelated sounds need only their actual manifest clocks.
      return buffers.get(p.file) ?? { duration:p.seconds, length:frames(p.seconds), sampleRate:48000,
        numberOfChannels:1, getChannelData(){ throw Error("duration only"); } };
    },
    lineTiming: k => manifest.items[k]?.timing,
    want(ids) { assert.ok(!ids.includes(id)); }, release() {},
  };
  const gate = liveGestures(manifest, config, k => {
    asks++;
    return k === id && loader.buffer(k) === target;
  }, mode === "default" ? undefined : [proposal], mode === "missing" ? undefined : windows,
  mode === "prior" ? "same" : "table");
  assert.equal(!!gate, mode !== "default");
  const player = createPlayer({ audio, config, clock:clockNumbers(config), loader, canResumeBed:() => true });
  await player.resume();
  return { mode, audio, player, gate, load(){ resident = true; }, asks:() => asks,
    starts:b => audio.starts.filter(s => s.buffer === b) };
}

async function witness(seed, onset, replacement, speech, keep) {
  const {engine} = startNight({preset:"night.later", mode:"live", seed, autoplay:true});
  const w = engine.world, sound = engine.systems.find(s => s.name === "sound");
  const word = buffers.get("voice/" + speech);
  engine.step(onset - 2);
  assert.equal(w.tick, onset - 2);
  const sinks = await Promise.all(["default","prior","table","missing","cold","pause"].map(sink));
  const original = sound.step;
  sound.step = function(world, ...rest) {
    for (const s of sinks) s.gate?.step(world);
    return original.call(this, world, ...rest);
  };
  try {
    for (;;) {
      const t = w.tick;
      if (t === onset) {
        console.log({seed, t, pending:firstSpeech(w)});
        assert.ok(firstSpeech(w).some(q => q.lineId === speech && q.due + 1 === replacement));
      }
      if (t === replacement) assert.ok(w.talk.started.some(l =>
        l.speaker === "Sal" && l.startTick === t - 1 && l.lineId === speech));
      const before = sha(JSON.stringify(w));
      for (const s of sinks) {
        const {audio, mode, gate, player} = s;
        const play = mode === "prior" || keep && ["table","pause"].includes(mode);
        const now = audio.currentTime;
        player.sync(w, gate);
        if (t === onset) {
          s.load(); // too late, even with a repeat draw on this tick
          player.sync(w, gate);
        }
        const hits = s.starts(target), words = s.starts(word);
        assert.equal(hits.length, Number(t >= onset && play), [seed,t,mode,"gesture"].join("/"));
        assert.equal(words.length, Number(t >= replacement), [seed,t,mode,"speech"].join("/"));
        if (t === replacement) {
          assert.ok(words[0].reaches(audio.destination));
          assert.equal(frames(words[0].started.when - now), 0);
          assert.equal(words[0].started.offset, 0);
        }
        const hit = hits[0];
        if (!hit) continue;
        if (t === onset) {
          assert.equal(frames(hit.started.when - now), 0);
          assert.equal(hit.started.offset, 0);
          assert.equal(hit.playbackRate.value, 1);
          const pan = audio.made.find(n => n instanceof FakePanner && hit.reaches(n));
          assert.deepEqual(pan.at, w.men.Donnie.headDrawn.mouth);
          assert.ok(pan.reaches(audio.destination));
        }
        if (mode === "pause" && t === onset + 2) {
          gate.pause();
          assert.equal(hit.stopped, now);
          player.sync(w, gate);
        }
        if (mode === "pause" && t >= onset + 2 || t > replacement) {
          assert.ok(!hit.reaches(audio.destination));
        } else if (t < replacement) {
          assert.equal(hit.stopped, null);
          assert.ok(hit.reaches(audio.destination));
        } else {
          const full = frames(now - hit.started.when);
          assert.equal(full, (replacement - onset) * 800);
          assert.equal(full >= windows[pulse].endFrame, keep);
          assert.equal(frames(hit.stopped - now), 240);
          assert.ok(audio.made.some(n => n instanceof FakeGain && hit.reaches(n) &&
            n.gain.calls.some(c => c.kind === "ramp" && c.value === 0 && c.time === hit.stopped)));
          console.log({seed, mode, full, release:frames(hit.stopped - now), speech, t});
        }
      }
      assert.equal(sha(JSON.stringify(w)), before);
      assert.ok(!w.sound.events.some(e => e.id === id));
      if (t === replacement + 3) break;
      for (const s of sinks) {
        s.audio.advance(1 / 60);
        for (const hit of s.starts(target)) if (hit.stopped !== null && hit.stopped <= s.audio.currentTime) hit.onended?.();
      }
      engine.step();
    }
    for (const s of sinks) assert.equal(s.asks(), Number(s.mode === "prior" ||
      keep && ["table","cold","pause"].includes(s.mode)), s.mode);
  } finally { sound.step = original; }
}
await witness(7, 3125, 3158, "A6.45", true);
await witness(5, 10149, 10161, "A6.48", false);
assert.equal(gestureAliases().size, 0);
console.log("B16956 passed");
