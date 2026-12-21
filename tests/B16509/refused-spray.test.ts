// A spray which ALREADY started before the pause. No loader failure, new
// visit, manufactured sound row or PCM claim. Model transport, the settled
// grip, visibility events and AudioContext; use real shop and sound draws.
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";
import { SPRAY_EMIT_SECONDS } from "../../src/shop/stream";
import { createSound } from "../../src/sound";
import { isSounding } from "../../src/sound/log";
import type { Manifest } from "../../src/sound/manifest";
import { activePressure } from "../../src/sound/pressurized";
import { FakeAudio, FakeBuffer, type FakeGain, fakeSite, settle } from "../../src/sound/testing/fake-audio";
import { TUNING } from "../../src/sound/tuning";
import { watchSeatVisibility } from "../../src/ui/page/seat-visibility";

const key = "spray.stream", clock = clockNumbers(config), hz = clock.tickHz;
const burst = Math.round(SPRAY_EMIT_SECONDS * hz);
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

async function seated() {
  const w = emptyWorld(config, 16400, "live", "night.later"), system = shopSystem({ config });
  const ctx = { config, clock, random: createRandom(w.seed) };
  system.init(w, ctx);
  const shop = system.engine(), wallet = shop.availableDollars;
  shop.buyDirect("hairspray");
  shop.advanceTicks(10 * hz);
  w.tick = shop.tick;
  shop.syncWorld(w);
  expect(wallet - shop.availableDollars).toBe(20);
  expect(w.shop.bought.map(b => b.item)).toEqual(["hairspray"]);
  const id = w.shop.bought[0].uid;
  const can = makeThing(w.things, "hairspray", [-.27, .98, .24],
    { id, owner: "You", where: "hand", data: { bought: id, item: "hairspray" } });
  can.heldBy = "left";
  Object.assign(w.hands.left, { holds: id, tracked: true, gripBlend: 1 });
  w.hands.more.left.thing = { p: can.p, q: can.q };

  // Load only the probe and the real stream container. Preserve the whole shop log.
  const m: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  const items = { [key]: m.items[key] };
  const files: Record<string, string | ArrayBuffer> = { "audio/manifest.json": JSON.stringify({ ...m, items }) };
  for (const file of [m.sets.first!.probe, items[key].pieces[0].file]) {
    const url = "audio/opus/" + file + ".ogg";
    files[url] = Uint8Array.from(readFileSync("public/" + url)).buffer;
  }
  const audio = new FakeAudio();
  const sound = createSound({ makeAudio: () => audio, fetchBytes: fakeSite(files).fetchBytes,
    async decode(bytes) {
      const b = Buffer.from(bytes), head = b.indexOf("OpusHead"), last = b.lastIndexOf("OggS");
      if (head < 0 || last <= head) throw Error("expected shipped Opus");
      return new FakeBuffer(b[head + 9], Number(b.readBigUInt64LE(last + 6)) - b.readUInt16LE(head + 10), 48000);
    },
  });
  expect((await sound.prepare()).set).toBe("first");
  const loader = sound.parts().loader!;
  await loader.idle();
  loader.want([key]);
  await loader.demand(key);
  await loader.idle();
  expect(loader.fileState(key)).toBe("loaded");
  const page = Object.assign(new EventTarget(), { hidden: false }), input = new EventTarget();
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", input);
  const resume = vi.spyOn(audio, "resume");
  expect(sound.sitDown()).toBe(true);
  const unbind = watchSeatVisibility(() => true, sound.visibility);
  await settle();
  expect(audio.state).toBe("running");
  audio.advance(1);
  const draw = () => sound.system.draw!(w, { tick: w.tick, frame: -1, seed: w.seed, shutter: 0,
    next: null, tier: "rough", diagnostic: "none", captions: true });
  function squeeze(held: boolean, ticks = 1) {
    for (let i = 0; i < ticks; i++) {
      if (audio.state === "running") audio.advance(1 / hz);
      const controls = stillInputs(w.tick, config);
      controls.hands.left.tracked = controls.hands.right.tracked = true;
      controls.hands.left.pinch = Number(held);
      system.step(w, controls, w.tick, ctx);
      w.tick++;
      draw();
    }
  }
  const log = w.sound.events, rows = () => log.filter(r => r.id === key);
  const starts = () => audio.starts.filter(n => n.buffer === loader.buffer(key));
  squeeze(false);
  squeeze(true, burst + 12);
  expect(rows()).toHaveLength(1);
  const play = rows()[0];
  expect(play).toMatchObject({ key, action: "play", kind: "sound", loop: true, source: "thing:" + id });
  expect(activePressure(play, w)).toBe(true);
  expect(isSounding(w, key)).toBe(true);
  expect(starts()).toHaveLength(1);
  const original = starts()[0], gain = (original.outputs[0] as FakeGain).gain;
  expect(original.loop).toBe(true);
  expect(original.started!.when + TUNING.stopFadeSeconds).toBeLessThan(audio.currentTime);
  expect(gain.value).toBeGreaterThan(0);
  const snapshot = () => ({ tick: w.tick, time: audio.currentTime, state: audio.state, starts: starts().length,
    connected: original.reaches(audio.destination), stopped: original.stopped, levelTarget: gain.value });
  const intact = () => expect(snapshot()).toMatchObject({ connected: true, stopped: null, starts: 1 });
  intact();
  function release() {
    const tick = w.tick;
    squeeze(false);
    expect(w.sound.events).toBe(log);
    expect(rows()).toHaveLength(2);
    const stop = rows()[1];
    expect(stop).toMatchObject({ action: "stop", tick, key, kind: "sound", source: play.source, fadeTicks: 3 });
    expect(w.shop.sprayStream).toBeUndefined();
    expect(isSounding(w, key)).toBe(false);
    return Math.max(stop.fadeTicks / hz, TUNING.stopFadeSeconds);
  }
  async function hide(hidden: boolean) {
    page.hidden = hidden;
    page.dispatchEvent(new Event("visibilitychange"));
    await settle();
  }
  async function refuse() {
    await hide(true);
    resume.mockRejectedValueOnce(Error("owned wake refused"));
    await hide(false);
    expect(resume).toHaveBeenCalledTimes(2);
    expect(audio.state).toBe("suspended");
  }
  async function retry() {
    // Model the watcher's trusted input branch, not browser policy.
    input.dispatchEvent(Object.defineProperty(new Event("pointerdown"), "isTrusted", { value: true }));
    await settle();
    expect(resume).toHaveBeenCalledTimes(3);
    expect(audio.state).toBe("running");
  }
  return { w, audio, resume, squeeze, draw, play, rows, starts, original, snapshot, intact, release, hide, refuse, retry, unbind };
}

it("does not thaw an already released paid spray after its whole fade elapsed during a refused wake", async () => {
  const s = await seated();
  await s.refuse();
  const frozen = s.audio.currentTime, fade = s.release();
  s.squeeze(false, Math.ceil(fade * hz) - 1);
  s.intact(); // one tick of the requested fall remains
  const before = s.snapshot();
  s.squeeze(false);
  const expired = s.snapshot();
  s.squeeze(false, 30);
  const retrying = s.snapshot();
  await s.retry();
  const awake = s.snapshot(); // NOT after the first running draw
  s.draw();
  const drawn = s.snapshot();
  console.info("SPRAY09", JSON.stringify({ rows: s.rows(), before, expired, retrying, awake, drawn }));
  expect(s.rows()).toHaveLength(2);
  expect(s.starts()).toHaveLength(1);
  s.unbind();
  for (const sample of [expired, retrying, awake])
    expect.soft(sample).toMatchObject({ time: frozen, stopped: frozen, connected: false, starts: 1 });
});

it("keeps the ordinary running release fade", async () => {
  const s = await seated();
  const fade = s.release();
  expect(s.original.stopped).toBeCloseTo(s.audio.currentTime + fade, 9);
  expect(s.original.reaches(s.audio.destination)).toBe(true);
  s.unbind();
});

it("preserves a still-held spray across refusal without a second start", async () => {
  const s = await seated();
  await s.refuse();
  s.squeeze(true, hz);
  expect(activePressure(s.play, s.w)).toBe(true);
  await s.retry();
  s.draw();
  s.intact();
  s.unbind();
});

it("does not truncate a fall still due at trusted retry", async () => {
  const s = await seated();
  await s.refuse();
  const fade = s.release();
  s.squeeze(false, 2);
  await s.retry();
  s.intact();
  s.draw();
  expect(s.original.stopped).toBeCloseTo(s.audio.currentTime + fade, 9);
  s.unbind();
});

it("preserves a pending wake that succeeds, even after the release", async () => {
  const s = await seated();
  await s.hide(true);
  let finish!: () => void;
  s.resume.mockImplementationOnce(() => new Promise<void>(resolve => {
    finish = () => { s.audio.state = "running"; resolve(); };
  }));
  await s.hide(false);
  const fade = s.release();
  s.squeeze(false, hz);
  expect(s.audio.state).toBe("suspended");
  s.intact();
  finish();
  await settle();
  s.intact();
  s.draw();
  expect(s.original.stopped).toBeCloseTo(s.audio.currentTime + fade, 9);
  s.unbind();
});

it("does not consume a fresh same-key squeeze while the old stop is unread", async () => {
  const s = await seated();
  await s.refuse();
  s.release();
  s.squeeze(false, 12);
  s.squeeze(true, burst + 8);
  expect(s.rows().map(r => r.action)).toEqual(["play", "stop", "play"]);
  expect(activePressure(s.rows()[2], s.w)).toBe(true);
  expect(s.starts()).toHaveLength(1);
  await s.retry();
  s.draw();
  s.draw();
  expect(s.starts()).toHaveLength(2);
  const fresh = s.starts()[1];
  expect(fresh).not.toBe(s.original);
  expect(fresh.reaches(s.audio.destination)).toBe(true);
  expect(fresh.stopped).toBeNull();
  s.unbind();
});
