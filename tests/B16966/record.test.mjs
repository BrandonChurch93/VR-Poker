import { expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { startNight, TAKE_SLICES, parseWorldTake, worldTakeText } from "../../src/capture/worldtake";
import { reachSound } from "../../src/capture/reachsound";
import { clockNumbers, config } from "../../src/core/config";
import { giveActFile, forgetActFiles } from "../../src/faces/acts";
import { readPerformance } from "../../src/faces/performance";
import { headDrawnAt } from "../../src/scenes/donnie/built/headdrawn";
import { allowedGestures, gestureAliases } from "../../src/sound/gesture-approval";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";
import { prepareBurstWindows } from "../../src/sound/wordless-bursts";
import { liveGestures } from "../../src/sound/wordless";
import { firstSpeech } from "../../src/talk/system";
import { decode } from "../../pipeline/sound/lib/files.mjs";
import { gesturePlan, publicSound } from "../../tools/lib/gesture-plan.mjs";
import { voicesOf, lineSpanOf } from "../../tools/lib/mixer.mjs";

// Test-only candidate selection as in B16922. The plan still verifies the
// raw cut, shipping record, pulse, canonical act, codec and input itself.
const stage = vi.hoisted(() => ({}));
vi.mock("../../src/sound/gesture-approval", async original => {
  const real = await original();
  return { ...real, allowedGestures: (list, cuts) => real.allowedGestures(list, cuts ?? stage.cuts) };
});

// Record just the observed interval. The gameplay leading up to it runs
// normally; keep absolute stamps and the entire sound prefix at state 0.
function record(seed, startTick, end) {
  const preset = "night.later", mode = "capture", autoplay = true;
  const {engine} = startNight({preset, seed, mode, autoplay});
  engine.step(startTick);
  const w = engine.world, slices = Object.fromEntries(TAKE_SLICES.map(k => [k, []]));
  const soundCount = [], speechReservations = [], ticks = end - startTick;
  for (let t = 0; t <= ticks; t++) {
    if (t) engine.step();
    expect(w.tick).toBe(startTick + t);
    for (const k of TAKE_SLICES) slices[k].push([t, JSON.parse(JSON.stringify(w[k]))]);
    if (soundCount.at(-1)?.[1] !== w.sound.events.length) soundCount.push([t, w.sound.events.length]);
    speechReservations.push([t, t, firstSpeech(w)]);
  }
  return parseWorldTake(worldTakeText({ format:"vr-poker-world-take", version:1, mode, preset, seed, autoplay,
    startTick, ticks, clock:clockNumbers(config), slices, soundCount, speechReservations, sound:w.sound.events }));
}

// A genuine second game in live mode. Share it across all draw schedules;
// none of the private players observes the later recorded replacement.
async function live(take, list, windows, schedules, speech, onset) {
  const {engine} = startNight({preset:take.preset, seed:take.seed, mode:"live", autoplay:true});
  const sound = engine.systems.find(s => s.name === "sound"), old = sound.step, w = engine.world;
  engine.step(take.startTick);
  for (const s of schedules) {
    const audio = new FakeAudio(), starts = [];
    // Duration-only audio graph; codec/PCM checks are performed independently in the plan.
    const loader = {
      pieces:k => list.items[k]?.pieces ?? [],
      fileState:k => list.items[k] ? "loaded" : "absent",
      buffer(k, i=0) {
        const p = list.items[k]?.pieces[i];
        if (p) return { id:k, duration:p.seconds, length:Math.round(48000*p.seconds),
          sampleRate:48000, numberOfChannels:1, getChannelData(){ throw Error("clock only"); } };
      },
      want(){}, release(){}, lineTiming:k => list.items[k]?.timing,
    };
    const player = createPlayer({audio, config, clock:take.clock, loader, canResumeBed:() => true});
    await player.resume();
    const gate = liveGestures(list, config, () => !s.cold || w.tick > onset, stage.cuts, windows, "table");
    Object.assign(s, {audio, player, starts, gate});
  }
  sound.step = function(world, ...args) {
    for (const s of schedules) s.gate.step(world);
    return old.call(this, world, ...args);
  };
  try {
    for (let t = 0; t <= take.ticks; t++) {
      if (t) engine.step();
      expect(firstSpeech(w)).toEqual(take.speechReservations[t][2]);
      for (const s of schedules) {
        if (t) s.audio.advance(1/60);
        if (s.missed.has(t)) continue;
        const n = s.audio.starts.length;
        s.player.sync(w, s.gate);
        if (w.tick === onset) s.player.sync(w, s.gate);
        for (const node of s.audio.starts.slice(n)) {
          if (!["F1.43",speech].includes(node.buffer?.id)) continue;
          expect(node.started.when).toBeCloseTo(s.audio.currentTime, 9);
          expect(node.started.offset).toBe(0);
          s.starts.push([node.buffer.id, w.tick, node]);
        }
      }
    }
    expect(w.sound.events.filter(r => r.id === speech)).toEqual(take.sound.filter(r => r.id === speech));
  } finally { sound.step = old; }
}

it.skipIf(!process.env.B16922_ROOT)("B16966: live and recorded table boundaries, missed draws and cold controls", async () => {
  const base = realpathSync(process.env.B16922_ROOT);
  expect(base.startsWith(realpathSync("out/work") + "/")).toBe(true);
  const read = path => readFileSync(join(base, path));
  const sha = bytes => createHash("sha256").update(bytes).digest("hex");
  expect(sha(read("receipt.json"))).toBe("a73228d5d1e6109c0f36112b593794d7e7b04a1a79eca411111fc53e6f804ed1");
  const {proposal, output, pulse} = JSON.parse(read("receipt.json"));
  const windows = await prepareBurstWindows([proposal], output, read);
  expect(windows[pulse].endFrame).toBe(20640);
  expect(sha(read("public/audio/manifest.json"))).toBe(output["public/audio/manifest.json"]);
  const raw = JSON.parse(read("public/audio/manifest.json"));
  const list = {items:raw.items, sets:raw.sets, facts:new Map(raw.record.voice.map(r => [r.id, r]))};
  const file = join(base, "public/audio/opus/voice/" + pulse + ".ogg");
  const input = {file, road:{road:"shipped"}, samples:decode(file).mono};
  expect(allowedGestures(list)).toEqual([]);
  expect(gestureAliases().size).toBe(0);
  await readTheList();
  try {
    stage.cuts = [proposal];
    giveActFile(readPerformance(JSON.parse(read("public/faces/F1.43.json"))));
    for (const [seed,onset,stop,speech,keep] of [[7,3125,3158,"A6.45",true], [5,10149,10161,"A6.48",false]]) {
      const take = record(seed, onset - 6, stop + 3);
      const original = worldTakeText(take);
      const draws = [
        {name:"normal", missed:new Set()},
        {name:"land", missed:new Set([3,4,5])},
        {name:"after", missed:new Set([2,3,4])},
        {name:"skip", missed:new Set([4,5,6])},
        {name:"cold", missed:new Set(), cold:true},
      ];
      expect(take.speechReservations[6][2]).toContainEqual({lineId:speech, due:stop-1});
      await live(take, list, windows, draws, speech, onset);
      const events = reachSound(take).map(r => ({...r, tick:r.tick-take.startTick}));
      expect(events.every(r => publicSound(r,list))).toBe(true);
      const lines = voicesOf(events,take.ticks).voices.filter(v => v.row.id === speech && v.startTick >= 0);
      expect(lines).toHaveLength(1);
      const span = lineSpanOf(lines[0], list.items[speech].pieces[0].seconds, 60);
      const published = Math.round(span.fromSeconds*60) + take.startTick + 1;
      expect(published).toBe(stop);
      const plan = (opts={}) => gesturePlan({take, cfg:config, events, list, base, shipped:true, inputOf:() => input,
        history:t => t.mode === "capture" && t.soundCount[0][0] === 0 && t.soundCount.at(-1)[1] === t.sound.length &&
          TAKE_SLICES.every(k => t.slices[k].length === t.ticks + 1 && t.slices[k].every(([i],n) => i === n)),
        drawnHead:{Donnie:headDrawnAt}, scope:"table", windows, ...opts});
      // Same speaker alone would admit both. Without that positive control
      // a failed asset check could masquerade as a successful veto.
      expect(plan({scope:"same"})).toHaveLength(1);
      for (const s of draws) {
        const row = plan({missedDraws:s.missed, inputOf:() => s.cold ? undefined : input});
        const expected = keep && !s.cold && !s.missed.has(6);
        const liveRows = s.starts.map(([id,t]) => [id,t]);
        const offline = row.map(v => [v.row.id, v.startTick+take.startTick+1]);
        offline.push([speech,published]);
        console.log({seed, mode:s.name, liveRows, offline});
        expect(liveRows).toEqual(expected ? [["F1.43",onset],[speech,stop]] : [[speech,stop]]);
        expect(offline).toEqual(liveRows);
        if (expected) {
          const node = s.starts[0][2];
          expect(row[0].endTick + take.startTick + 1).toBe(stop);
          expect(row[0].releaseFrames).toBe(240);
          expect(Math.round((node.stopped-node.started.when)*48000)).toBe((stop-onset)*800 + row[0].releaseFrames);
        }
      }
      expect(plan({take:{...take,speechReservations:undefined}})).toEqual([]);
      const {speechReservations, ...legacy} = take;
      expect(plan({take:legacy})).toEqual([]);
      expect(plan({take:{...take,speechReservations:speechReservations.slice(1)}})).toEqual([]);
      expect(plan({windows:undefined})).toEqual([]);
      expect(plan({missedDraws:new Set([-1])})).toEqual([]);
      expect(worldTakeText(take)).toBe(original);
    }
  } finally { stage.cuts = undefined; forgetActFiles(); }
  expect(allowedGestures(list)).toEqual([]);
}, 110000);
