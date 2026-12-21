import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { addSound, emptyWorld, type SpokenLine } from "../../src/core/world";
import { readManifest } from "../../src/sound/manifest";
import { createPlayer, type PlayerDeps } from "../../src/sound/player";
import { FakeAudio, FakeBuffer } from "../../src/sound/testing/fake-audio";
import { soundVisibility } from "../../src/sound/visibility";

const { manifest: { items } } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
const hz = config.clock.tickHz, sal = "D1.165", reply = "D1.166", fresh = "D1.43";
const ticks = (id: string) => Math.round(items[id].pieces[0].seconds * hz);
const due = ticks(sal) + Math.round(config.talk.gapSeconds["right away"]! * hz);
const expiry = due + ticks(reply);

// Real visibility owner and player. Time advances independently; no real context or timers.
async function seat(freeze = due + 1) {
  const audio = new FakeAudio(), w = emptyWorld(config, 16784, "live");
  const visibility = soundVisibility(() => audio);
  const files = new Map([sal, reply, fresh].map(id =>
    [id, new FakeBuffer(1, Math.round(items[id].pieces[0].seconds * 48000), 48000)]));
  let decoded = false;
  const ready = (id: string) => id !== sal || decoded;
  const loader: PlayerDeps["loader"] = {
    pieces: id => items[id].pieces, lineTiming: id => items[id].timing,
    fileState: id => ready(id) ? "loaded" : "fetched",
    buffer: id => ready(id) ? files.get(id) : undefined, want() {}, release() {},
  };
  const p = createPlayer({ audio, loader, config, clock: clockNumbers(config), guard: false, ownsPause: visibility.ownsPause });
  visibility.start(p.resume(), p.resume);
  expect(await visibility.visibility(false)).toBe(true);
  function play(id: string, tick: number, silent = false) {
    w.tick = tick;
    const speaker = id === sal ? "Sal" : "Vince";
    const line: SpokenLine = { speaker, lineId: id, startTick: tick, endTick: tick + ticks(id),
      setOffTick: 0, momentId: id === fresh ? "D1.m07" : "D1.m15", what: "line", cutTick: null,
      ...(silent ? { notLoaded: true } : {}) };
    w.talk.speaking = [line];
    addSound(w, { id, kind: "line", key: "line:" + speaker, source: speaker + ".mouth", at: [0,1,0], silent });
  }
  function stop(tick: number, id = reply) {
    w.tick = tick;
    addSound(w, { id, kind: "line", action: "stop", key: "line:Vince", gain: 0, atWord: true });
    if (id === reply) w.talk.speaking = [];
  }
  function sync(tick: number) {
    w.tick = tick + 1;
    if (audio.state === "running") audio.currentTime = tick / hz;
    if (tick >= expiry && w.talk.speaking[0]?.lineId === reply) w.talk.speaking = [];
    p.sync(w);
  }
  play(sal, 0); sync(0);
  decoded = true; sync(48);
  play(reply, due); sync(due);
  const old = audio.starts[1];
  expect(old.buffer).toBe(files.get(reply));
  expect(old.started!.when * hz).toBeCloseTo(138, 8);
  expect(old.started!.offset).toBe(0);
  expect(old.reaches(audio.destination)).toBe(true);
  sync(freeze);
  expect(await visibility.visibility(true)).toBe(true);
  const resume = audio.resume.bind(audio);
  function deny() {
    audio.resume = async () => { throw new Error("gesture required"); };
    return visibility.visibility(false);
  }
  async function wake() {
    audio.resume = resume;
    expect(await visibility.visibility.retryStart()).toBe(true);
    expect(audio.state).toBe("running");
  }
  return { old, audio, files, play, stop, sync, deny, wake, show: () => visibility.visibility(false) };
}

for (const reason of ["stop", "replace", "silent", "natural"] as const) {
  it("retires a future reply before a trusted wake: " + reason, async () => {
    const s = await seat();
    expect(await s.deny()).toBe(false);
    const tick = reason === "natural" ? expiry + 1 : due + 4;
    if (reason === "stop") s.stop(tick);
    if (reason === "replace" || reason === "silent") s.play(fresh, tick, reason === "silent");
    s.sync(tick);
    await s.wake();
    // Native time can cross the scheduled start before another draw consumes the rows.
    s.audio.currentTime = s.old.started!.when + 0.01;
    console.log({ reason, tick, scheduled: s.old.started!.when, stopped: s.old.stopped, connected: s.old.reaches(s.audio.destination) });
    expect(s.old.stopped).toBe((due + 1) / hz);
    expect(s.old.reaches(s.audio.destination)).toBe(false);
    s.sync(tick + 1 + (reason === "natural" ? 0 : 14));
    expect(s.audio.starts).toHaveLength(reason === "replace" ? 3 : 2);
    if (reason === "replace") {
      expect(s.audio.starts[2].buffer).toBe(s.files.get(fresh));
      expect(s.audio.starts[2].started).toEqual({ when: s.audio.currentTime, offset: 0 });
    }
  });
}

it("checks a pending frame on refusal, not before, without needing another draw", async () => {
  const s = await seat();
  const rejection = s.deny();
  s.stop(due + 2);
  s.sync(due + 2);
  expect(s.old.stopped).toBeNull();
  expect(await rejection).toBe(false);
  expect(s.old.stopped).toBeLessThan(s.old.started!.when);
  expect(s.old.reaches(s.audio.destination)).toBe(false);
});

it("keeps a valid frozen reply through a mismatched stop and refused resume", async () => {
  const s = await seat();
  s.sync(due + 1);
  expect(await s.deny()).toBe(false);
  s.stop(due + 2, fresh);
  s.sync(due + 2);
  await s.wake();
  s.sync(139);
  expect(s.audio.starts).toHaveLength(2);
  expect(s.old.stopped).toBeNull();
  expect(s.old.reaches(s.audio.destination)).toBe(true);
});

it("does not retire a started held word on the frozen clock", async () => {
  const s = await seat(149);
  expect(await s.deny()).toBe(false);
  s.stop(150);
  s.sync(152);
  expect(s.old.stopped).toBeNull();
  expect(s.old.reaches(s.audio.destination)).toBe(true);
});

it("normal running cancellation still removes the pending reply", async () => {
  const s = await seat();
  expect(await s.show()).toBe(true);
  expect(s.audio.state).toBe("running");
  s.stop(due + 2);
  s.sync(due + 2);
  expect(s.old.stopped).toBe((due + 2) / hz);
  expect(s.old.reaches(s.audio.destination)).toBe(false);
});
