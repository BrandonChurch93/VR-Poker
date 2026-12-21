// Controlled turn, not a played hand. Production scheduler, log, loader and
// player; virtual clock and tagged transport as in heldnight.mjs.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import type { SpokenLine, System } from "../../src/core/world";
import type { GameEvent, NightHookObject, TableView } from "../../src/game/events";
import { createLoader } from "../../src/sound/loader";
import { readManifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { createSoundSystem, noteWordCut } from "../../src/sound/system";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { TUNING } from "../../src/sound/tuning";
import { pageWants } from "../../src/sound/wants";
import { secondNightMemory } from "../../src/talk/bench";
import { captionParts } from "../../src/talk/captions";
import { MOMENTS } from "../../src/talk/data";
import { linesSetOff, talkJoin } from "../../src/talk/system";

const clock = clockNumbers(config), hz = clock.tickHz, rate = 48000, seed = 1;
const turn = 780, hold = 72;
const ids = ["D1.42", "D1.43", "D1.44"], moment = "D1.m07";
const manifest = readFileSync("public/audio/manifest.json");
const { items } = readManifest(JSON.parse(manifest.toString())).manifest;
const paths = new Map(Object.entries(items).flatMap(([id, item]) =>
  item.pieces.map(p => [p.file, { id, seconds: p.seconds }] as const)));
type Mode = "network" | "held" | "queued" | "warm";

// Same threshold as livesound.heldlines: read only the three shipped files,
// never feed these observations into scheduling, readiness or the loader.
const thresholds = new Map<string, { first: number; last: number; samples: number }>();
function measure(id: string) {
  if (!thresholds.has(id)) {
    const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", "public/audio/opus/voice/"+id+".ogg",
      "-f", "f32le", "-ac", "1", "-ar", String(rate), "-"]);
    const s = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.byteLength / 4);
    const over = (v: number) => Math.abs(v) > 10 ** (-45/20);
    let last = s.length-1;
    while (last >= 0 && !over(s[last])) last--;
    const first = s.findIndex(over);
    expect(first).toBeGreaterThanOrEqual(0);
    thresholds.set(id, { first, last, samples: s.length });
  }
  return thresholds.get(id)!;
}

async function run(mode: Mode) {
  const audio = new FakeAudio(), target = mode === "queued" ? ids[1] : ids[0];
  let tick = -1, release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  const trace: { tick: number; id: string; event: string }[] = [];
  const mark = (id: string, event: string) => { if (ids.includes(id)) trace.push({ tick, id, event }); };
  const buffers = new WeakMap<object, string>();
  const loader = createLoader({
    now: () => audio.currentTime,
    async fetchBytes(url) {
      if (url === "audio/manifest.json") return Uint8Array.from(manifest).buffer;
      const file = url.replace(/^.*audio\/(opus|mp3)\//, "").replace(/\.(ogg|mp3)$/, "");
      const p = paths.get(file) ?? { id: file, seconds: .1 };
      mark(p.id, "fetch");
      // Installed before begin. Every matching transfer, including a
      // background or alternate one, meets this same unresolved promise.
      if (mode === "network" && p.id === target) await gate;
      mark(p.id, "bytes");
      return new TextEncoder().encode(JSON.stringify(p)).buffer;
    },
    async decode(data) {
      const { id, seconds } = JSON.parse(new TextDecoder().decode(data));
      mark(id, "decode");
      if ((mode === "held" || mode === "queued") && id === target) await gate;
      mark(id, "decoded");
      const length = Math.round(seconds * rate);
      const buffer = { length, sampleRate: rate, duration: length / rate, numberOfChannels: 1,
        getChannelData(): never { throw Error("metadata buffer"); } };
      buffers.set(buffer, id);
      return buffer;
    },
  }, { decodedLineBytesPerSecond: rate * 4 });
  expect((await loader.start()).state).toBe("ready");
  loader.begin();
  await settle(12000); // drain available microtasks only; never idle behind the barrier
  expect(trace.some(e => e.id === target && e.event === "fetch")).toBe(true);
  if (mode === "warm" || mode === "queued") {
    loader.want([ids[0]]);
    await settle();
    expect(loader.isLineLoaded(ids[0])).toBe(true);
  }
  const player = createPlayer({ audio, config, clock, guard: false, loader: {
    ...loader,
    want(wants) { wants.forEach(id => mark(id, "player.want")); loader.want(wants); },
    demand(id, piece) { mark(id, "demand"); return loader.demand(id, piece); },
  } });
  await player.resume();
  const join = talkJoin({ lineReady: loader.lineReady, lineSeconds: loader.lineSeconds, wordCut: noteWordCut });
  const inputs: GameEvent[] = [
    { kind: "night_started", tick: 0, hand: 0, seed, nightNumber: 2, lastNightBust: false, startDollars: 200 },
    { kind: "ante_called", hand: 1, tick: 420, stacks: 1, dollars: 10 },
    { kind: "ante_paid", hand: 1, tick: 600, seat: "You", stacks: 1, dollars: 10, allIn: false },
    { kind: "betting_round_started", hand: 1, tick: 720, round: "before_draw", betStacks: 0, betDollars: 0 },
    { kind: "turn_started", hand: 1, tick: turn, round: "before_draw", seat: "You", toCallStacks: 0,
      toCallDollars: 0, mayCheck: true, mayBet: true, mayRaise: false, raisesLeft: 3, playersFirstTurnFacingABet: false },
  ];
  let hook!: NightHookObject;
  const game: System = { name: "controlled", slot: "game",
    init(w, ctx) { hook = join.hook(w, ctx) as NightHookObject; },
    step(w, _, t) {
      w.game.happenings = inputs.filter(e => e.tick === t);
      const view = w.game.view as TableView; // isolated adapter accepts a missing table for these events
      hook.step!(t, view);
      for (const e of w.game.happenings) hook.tell(e, view);
    } };
  const engine = createEngine({ seed, mode: "live", systems: [game, join.system, createSoundSystem()],
    before(w) {
      // Controlled prior-night history, not a pick or a readiness override.
      w.talk.memory = { ...secondNightMemory(), heard: MOMENTS.filter(m => m.block === "D1" &&
        m.id !== moment && m.id !== "D1.m15").map(m => m.id) };
    } });
  const w = engine.world, turns: SpokenLine[] = [], gameTicks: number[] = [];
  let peak = 0, waits = 0, firstNotice: number | null = null, due = Infinity;
  const calls: SpokenLine[] = [];
  const points: unknown[] = [];
  const starts = (id: string) => audio.starts.filter(n => n.buffer && buffers.get(n.buffer) === id);
  for (tick = 0; tick <= Math.min(turn + 650, due + 290); tick++) {
    audio.currentTime = tick / hz;
    if (tick === due + hold) {
      if (mode !== "warm") {
        expect(starts(target)).toHaveLength(0);
        expect(loader.fileState(target)).toBe(mode === "network" ? "waiting" : "fetched");
        expect(trace.some(e => e.id === target && e.event === "decoded")).toBe(false);
        expect(trace.some(e => e.id === target && e.event === "decode")).toBe(mode !== "network");
        mark(target, "release");
      }
      release();
      await settle();
    }
    engine.step();
    if (engine.clock.tick !== tick+1 || w.tick !== tick+1 || engine.lastInputs?.tick !== tick ||
      join.talk()!.talk.tick !== tick) throw Error("clock disagreement at "+tick);
    if (w.game.happenings.length) gameTicks.push(tick);
    calls.push(...w.talk.started.filter(l => l.momentId === "A3.m01"));
    turns.push(...w.talk.started.filter(l => l.momentId?.startsWith("D1.")));
    if (turns.length && !Number.isFinite(due)) due = turns[0].startTick;
    const wants = pageWants(w, { fileState: loader.fileState, clock, config, linesSetOff,
      pendingLine(id) { if (id === ids[0] && firstNotice === null) firstNotice = tick; } });
    if (wants.length) loader.want(wants);
    const snapshot = JSON.stringify([w.tick, w.talk, w.game.happenings, w.sound.events.length]);
    player.sync(w);
    await settle(24);
    if (snapshot !== JSON.stringify([w.tick, w.talk, w.game.happenings, w.sound.events.length]))
      throw Error("playback wrote into tick "+tick);
    peak = Math.max(peak, loader.stats().decodedLineMegabytes);
    if (tick >= due && tick < due + hold) {
      if (player.stats().waitingForFile) waits++;
      if (mode === "network" && loader.lineReady(target)) throw Error("early bytes");
    }
    if ([due, due+hold-1, due+hold, due+146, due+211].includes(tick))
      points.push({ tick, state: loader.fileState(target), ready: loader.lineReady(target),
        waiting: player.stats().waitingForFile, speaking: w.talk.speaking.map(l => l.lineId) });
  }
  const notes = join.talk()!.talk.takeNotes().filter(n => n.note.includes(moment));
  const rows = w.sound.events.filter(r => r.kind === "line" && r.action === "play" && ids.includes(r.id));
  const selected = turns.slice(0, 3).map(l => [l.startTick, l.lineId, l.momentId, l.setOffTick]);
  console.log(JSON.stringify({ mode, target, firstNotice, calls, gameTicks, selected, notes, trace, points, waits, peak }));
  expect(due).toBeGreaterThan(turn);
  expect(due).toBeLessThanOrEqual(turn + 360);
  expect(gameTicks).toEqual(inputs.map(e => e.tick));
  expect(peak).toBeLessThanOrEqual(TUNING.decodedLinesMb);
  expect(TUNING.decodedLinesMb).toBe(96);
  expect(loader.stats().failed + loader.stats().missing + loader.stats().undecodable).toBe(0);
  expect(trace.filter(e => e.id === target && e.event === "fetch")).toHaveLength(1);
  expect(loader.lineReady(target)).toBe(true);
  if (mode === "network") {
    expect(notes.some(n => n.note.includes("passed over, not loaded yet"))).toBe(true);
    expect(turns[0].startTick).toBe(due);
    expect(turns[0].momentId).not.toBe(moment);
    expect(rows).toHaveLength(0);
    expect(starts(target)).toHaveLength(0);
    expect(trace.find(e => e.id === target && e.event === "bytes")?.tick).toBe(due+hold);
    return;
  }
  // A3 owns the floor first. Independently observe the queue and derive
  // the due tick from the floor and the configured between-cause spacing.
  expect(calls).toHaveLength(1);
  expect(firstNotice).toBe(calls[0].endTick);
  expect(due).toBe(Math.max(calls[0].endTick, calls[0].startTick + Math.round(hz*config.talk.betweenCausesSeconds)));
  expect(selected).toEqual(ids.map((id,i) => [due+[0,146,211][i], id, moment, firstNotice]));
  expect(waits).toBe(mode === "held" ? hold : 0);
  expect(trace.filter(e => e.id === target && e.event === "decoded")).toHaveLength(1);
  if (mode === "queued") {
    expect(trace.find(e => e.id === target && e.event === "player.want")?.tick).toBe(due);
    expect(trace.some(e => e.event === "demand" && e.id === target)).toBe(false);
  }
  if (mode === "held") expect(trace.find(e => e.id === target && e.event === "demand")?.tick).toBe(due);
  const times = ids.map((id, i) => {
    const l = turns[i], r = rows[i], timing = items[id].timing!, words = timing.words;
    expect([r.id, r.tick, !!r.silent, timing.passed]).toEqual([id, l.startTick, false, true]);
    const parts = captionParts(id, l.startTick, l.endTick, config, words);
    const sources = starts(id);
    expect(sources).toHaveLength(1);
    const source = sources[0], start = source.started!, at = start.when * hz;
    expect(start.offset).toBe(0);
    expect(source.stopped).toBeNull();
    const pcm = measure(id);
    return { id, log: r.tick, end: l.endTick, caption: parts[0].startTick, at, lag: at-r.tick,
      offset: start.offset, firstOver45: at+pcm.first*hz/rate, lastOver45: at+pcm.last*hz/rate,
      firstWord: at+words[0].start*hz, lastWord: at+words.at(-1)!.end*hz,
      bufferEnd: at+source.buffer!.duration*hz, opusEnd: at+pcm.samples*hz/rate };
  });
  const gaps = times.slice(1).map((v,i) => ({ words: v.firstWord-times[i].lastWord,
    threshold: v.firstOver45-times[i].lastOver45, buffer: v.at-times[i].bufferEnd }));
  console.log(JSON.stringify({ mode, times, gaps }));
  times.forEach((v,i) => expect(v.at).toBeCloseTo(due+(mode === "held" ? [72,188,221] : [0,146,211])[i], 7));
  for (const g of gaps) {
    expect(g.words).toBeGreaterThanOrEqual(-1e-8);
    if (mode === "held") expect(g.words).toBeLessThan(1);
  }
  return { gameTicks, selected, rows, captions: times.map(v => [v.caption, v.end]) };
}

it("blocks prefetch itself and observes real pool exclusion, not an artificial held play", async () => {
  await run("network");
});
it("distinguishes a held head from a queued successor and a warm start on the same event ticks", async () => {
  // Independent clocks, one outcome per case even if another case fails.
  const results = await Promise.allSettled([run("warm"), run("held"), run("queued")]);
  const [warm, held, queued] = results.map(result => {
    if (result.status === "rejected") throw result.reason;
    return result.value;
  });
  expect(held).toEqual(warm);
  expect(queued).toEqual(warm);
});
