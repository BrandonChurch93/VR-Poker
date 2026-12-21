// Scheduler, line-event writer and player. No media, decode or playback: the loader
// boundary exposes the shipped durations only. Fail if anything tries to read PCM.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type SoundEvent, type SpokenLine } from "../../src/core/world";
import { lineSecondsFrom, readManifest } from "../../src/sound/manifest";
import { createPlayer, type PlayerDeps } from "../../src/sound/player";
import { createSoundSystem } from "../../src/sound/system";
import { FakeAudio } from "../../src/sound/testing/fake-audio";
import { createBench } from "../../src/talk/bench";

const A = "A7.05", B = "A8.01", key = "line:Sal";
const clock = clockNumbers(), hz = clock.tickHz;
const { manifest } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
const seconds = lineSecondsFrom(manifest);
const length = Math.round(seconds(A)! * hz);

function showdown(ready: boolean) {
  // A7.01 unavailable leaves A7.05. A8.01 is its moment's only option.
  const b = createBench({ seed: 2, lineSeconds: seconds,
    lineReady: id => id !== "A7.01" && (id !== B || ready) });
  b.run(2); // The greeting has settled; clear the minimum interval between causes.
  const beforeShowdown = b.said.length;
  b.tell("showdown.start");
  b.run(1);
  b.tell("hand.shown", { who: "You", handKind: "nothing" });
  b.run(2);
  const said = b.said.slice(beforeShowdown).filter(s => s.what === "line" || s.what === "stop");
  expect(said.map(s => [s.what, s.lineId, s.speaker])).toEqual([["line", A, "Sal"], ["line", B, "Sal"]]);
  const [a, next] = said;
  expect([a.endTick - a.tick, next.tick, !!a.notLoaded, !!next.notLoaded])
    .toEqual([length, a.endTick, false, !ready]);
  expect(seconds(A)! * hz).toBeCloseTo(128.4);

  // Carry the scheduler's flags to the ordinary sound writer one step later.
  const world = emptyWorld(config, 2, "live");
  const ctx = { config, clock, random: createRandom(2) };
  const sound = createSoundSystem();
  sound.init(world, ctx);
  for (const s of said) {
    world.tick = s.tick + 1;
    const line: SpokenLine = { lineId: s.lineId!, speaker: s.speaker, what: "line",
      startTick: s.tick, endTick: s.endTick, cutTick: null, momentId: s.moment,
      ...(s.notLoaded ? { notLoaded: true } : {}) };
    world.talk.started = [line];
    world.talk.speaking = [line];
    sound.step(world, stillInputs(world.tick, config), world.tick, ctx);
  }
  const rows = world.sound.events.filter(r => r.kind === "line");
  expect(rows.map(r => [r.action, r.id, r.key, !!r.silent])).toEqual([
    ["play", A, key, false], ["play", B, key, !ready],
  ]);
  expect(rows[1].tick - rows[0].tick).toBe(length);
  return rows;
}

type Case = "silent" | "audible" | "other" | "alone" | "stop" | "started" | "after";
async function run(which: Case) {
  const [old, next] = showdown(which === "audible");
  const audio = new FakeAudio();
  let landed = false;
  const world = emptyWorld(config, 2, "live");
  const available = (id: string) => id !== A || landed;
  const loader: PlayerDeps["loader"] = {
    pieces: id => manifest.items[id]?.pieces ?? [],
    fileState: id => available(id) ? "loaded" : "fetched",
    want() {}, release() {},
    buffer(id) {
      if (!available(id)) return undefined;
      const duration = seconds(id)!;
      return { duration, sampleRate: 48000, length: Math.round(duration * 48000), numberOfChannels: 1,
        getChannelData(): never { throw new Error("metadata only"); } };
    },
  };
  const player = createPlayer({ audio, loader, config, clock, guard: false });
  await player.resume();
  world.sound.events.push(old);
  const sync = (rowTick: number) => {
    world.tick = rowTick + 1;
    audio.advance(1 / hz);
    player.sync(world);
  };
  for (let t = old.tick; t < next.tick; t++) {
    if (which === "started" && t === next.tick - 1) landed = true;
    sync(t);
  }
  const pending = player.stats().waitingForFile;
  expect(pending).toBe(which === "started" ? 0 : 1);
  const other: SoundEvent = { ...next, key: "line:Donnie", source: "Donnie.mouth", id: "A6.76" };
  if (which === "stop") world.sound.events.push({ ...old, tick: next.tick, action: "stop", gain: 0 });
  if (which !== "alone" && which !== "after") world.sound.events.push(which === "other" ? other : next);
  landed = which !== "after";
  sync(next.tick);
  landed = true;
  for (let t = 1; t <= length + 2; t++) sync(next.tick + t);
  const { started, notLoaded, late, heldUnheard, waitingForFile, waitingForLine, lateRows, unheardRows } = player.stats();
  const starts = audio.starts.map(s => ({ seconds: s.buffer?.duration, offset: s.started?.offset,
    tick: old.tick - 1 + Math.round(s.started!.when * hz), stopped: s.stopped }));
  const result = { started, notLoaded, late, heldUnheard, waitingForFile, waitingForLine, lateRows, unheardRows, starts };
  console.log(JSON.stringify({ which, from: old.tick, to: next.tick, pending, ...result }));
  expect([waitingForFile, waitingForLine]).toEqual([0, 0]);
  return result;
}

it("a silent same-key successor cannot let the older line start under its caption", async () => {
  expect(await run("silent")).toMatchObject({ started: 0, notLoaded: 1, heldUnheard: 1, late: 0, starts: [],
    unheardRows: [{ id: A, key, waitedTicks: length, why: "another row took its key" }] });
});
it("B12376: audible successor alone starts at sample zero", async () => {
  expect(await run("audible")).toMatchObject({ started: 1, notLoaded: 0, heldUnheard: 0, late: 1,
    starts: [{ seconds: seconds(B), offset: 0, stopped: null }] });
});
for (const which of ["other", "alone", "started"] as const) {
  it(which + ": preserve the whole older voice", async () => {
    expect(await run(which)).toMatchObject({ started: 1, late: 0, heldUnheard: 0,
      notLoaded: which === "alone" ? 0 : 1, starts: [{ seconds: seconds(A), offset: 0, stopped: null }] });
  });
}
it("an explicit stop before the silent start cancels exactly once", async () => {
  expect(await run("stop")).toMatchObject({ started: 0, notLoaded: 1, heldUnheard: 1, late: 0,
    unheardRows: [{ id: A, why: "its stop row came" }] });
});
it("one tick later without a successor, the existing file-end check still applies", async () => {
  expect(await run("after")).toMatchObject({ started: 0, notLoaded: 0, heldUnheard: 0, late: 1,
    lateRows: [{ id: A, why: "past the file's end" }] });
});
