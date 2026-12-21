import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { addSound, emptyWorld, type SpokenLine } from "../../src/core/world";
import { readManifest } from "../../src/sound/manifest";
import { createPlayer, type PlayerDeps } from "../../src/sound/player";
import { FakeAudio, FakeBuffer } from "../../src/sound/testing/fake-audio";

// Same two marks as B16772. Synthetic clock and buffers, actual player and shipped times.
const { manifest: { items } } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
const sal = "D1.165", vince = "D1.166", hz = config.clock.tickHz;
const start = 959, gap = 123;
type Options = {
  hold?: number; targetHold?: number; targetAudio?: number; due?: number; stop?: "word" | "hard";
  same?: boolean; unchecked?: boolean; noWords?: boolean; different?: boolean; silent?: boolean;
  seek?: number; loop?: boolean; cue?: boolean; cut?: boolean;
};
async function trial(o: Options = {}) {
  const audio = new FakeAudio(), w = emptyWorld(config, 16763, "live");
  const due = o.due ?? gap, hold = o.hold ?? 48;
  const target = o.same ? sal : vince;
  const files = new Map([sal, vince].map(id => [id, new FakeBuffer(1, Math.round(items[id].pieces[0].seconds * 48000), 48000)]));
  const ready = new Set<string>();
  const loader: PlayerDeps["loader"] = {
    pieces: id => items[id].pieces, fileState: id => ready.has(id) ? "loaded" : "fetched",
    buffer: id => ready.has(id) ? files.get(id) : undefined, want() {}, release() {},
    lineTiming: id => {
      const t = items[id].timing!;
      return o.unchecked ? { ...t, passed: false } : o.noWords ? { ...t, words: [] } : t;
    },
  };
  const p = createPlayer({ audio, loader, config, clock: clockNumbers(config), guard: false });
  await p.resume();
  function line(id: string, at: number, reply: boolean) {
    const speaker = id === sal ? "Sal" : "Vince";
    const l: SpokenLine = { lineId: id, speaker, momentId: "D1.m15", setOffTick: reply && o.different ? 272 : 271,
      startTick: start + at, endTick: start + at + Math.round(files.get(id)!.duration * hz),
      cutTick: reply && o.cut ? start + at + 20 : null, what: reply && o.cue ? "cue" : "line" };
    w.talk.speaking = [l];
    w.tick = start + at;
    return addSound(w, { id, kind: "line", key: "line:" + speaker, source: speaker + ".mouth", at: [0,1,0],
      silent: reply && o.silent, offsetTicks: reply ? o.seek : 0, loop: reply && o.loop });
  }
  function sync(t: number, seconds = t / hz) {
    w.tick = start + t + 1;
    audio.currentTime = seconds;
    p.sync(w);
  }
  if (!hold) ready.add(sal);
  const first = line(sal, 0, false);
  sync(0);
  ready.add(sal);
  if (hold) sync(hold);
  if (o.stop) {
    w.tick = start + due;
    addSound(w, { ...first, action: "stop", atWord: o.stop === "word" ? true : undefined });
  }
  if (!o.targetHold) ready.add(target);
  const next = line(target, due, true);
  sync(due, o.targetAudio);
  if (o.targetHold) {
    ready.add(target);
    sync(due + o.targetHold);
  }
  return { audio, w, p, sync, next, files };
}

it("the late held last word finishes before the reply's first, within one tick of need", async () => {
  const { audio, sync, files } = await trial();
  const [a,b] = audio.starts;
  const end = a.started!.when + items[sal].timing!.words.at(-1)!.end;
  const first = b.started!.when + items[vince].timing!.words[0].start;
  console.log({ end, first, gapSeconds: first-end, a: a.started, b: b.started });
  expect(first).toBeGreaterThanOrEqual(end - 1e-9);
  expect(first - end).toBeLessThan(1 / hz);
  expect([a.started!.offset, b.started!.offset, a.stopped, b.stopped]).toEqual([0,0,null,null]);
  expect([a.buffer, b.buffer]).toEqual([files.get(sal), files.get(vince)]);
  sync(211); // beyond the old end but not the new end
  expect(b.reaches(audio.destination)).toBe(true);
  sync(230);
  expect(b.reaches(audio.destination)).toBe(false);
});
it.each<Options>([{hold:0},{hold:16},{unchecked:true},{noWords:true},{different:true},{cue:true},
  {cut:true},{loop:true},{stop:"hard"},{stop:"word"},{due:80},{seek:2}])("leaves a noncandidate unchanged: %j", async o => {
  const { audio } = await trial(o);
  expect(audio.starts[1].started).toEqual({ when:(o.due ?? gap)/hz, offset:(o.seek ?? 0)/hz });
});
it("does not reopen a sight-only caption", async () => {
  expect((await trial({silent:true})).audio.starts).toHaveLength(1);
});
it("same-speaker tail remains the existing wait", async () => {
  const { audio,p,sync } = await trial({same:true});
  expect(p.stats().waitingForLine).toBe(1);
  sync(159);
  expect(audio.starts[1].started).toEqual({ when:159/hz, offset:0 });
});
it("uses the audio clock, not a stale lag left over after a stall", async () => {
  const { audio } = await trial({targetAudio:2.36});
  expect(audio.starts[1].started!.when).toBe(2.36);
});
it.each([6,24])("a target decoded %i ticks later consumes the gap, never seeks", async targetHold => {
  const { audio } = await trial({targetHold});
  const b = audio.starts[1].started!;
  expect(b.offset).toBe(0);
  const earliest = Math.max((gap+targetHold)/hz, 48/hz + 1.629 - .142);
  expect(b.when).toBeGreaterThanOrEqual(earliest - 1e-9);
  expect(b.when - earliest).toBeLessThan(1/hz);
});
it("an expired target is not revived", async () => {
  const { audio,p } = await trial({targetHold:90});
  expect(audio.starts).toHaveLength(1);
  expect(p.stats().late).toBe(1);
});
it.each(["stop","replace","silent","leave"])("the scheduled reply is cancelled before first sample: %s", async how => {
  const { audio,w,p,sync,next } = await trial();
  const old = audio.starts[1];
  w.tick = start + gap + 1;
  if (how === "leave") p.standUp();
  else {
    addSound(w, { ...next, action:how === "stop" ? "stop" : "play", silent:how === "silent" });
    sync(gap+1);
  }
  expect(old.stopped).not.toBeNull();
  expect(old.stopped!).toBeLessThan(old.started!.when);
  if (how === "replace") expect(audio.starts[2].started!.when).toBe((gap+1)/hz);
});
