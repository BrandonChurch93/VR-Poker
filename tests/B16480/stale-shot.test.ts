// The voice may have a single start and still be wrong: test the ORIGINAL
// buffer source, at the retry boundary, before any draw can mask its state.
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { addSound, emptyWorld } from "../../src/core/world";
import { createSound } from "../../src/sound";
import type { Manifest } from "../../src/sound/manifest";
import { FakeAudio, FakeBuffer, type FakeGain, fakeSite, settle } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";
import { watchSeatVisibility } from "../../src/ui/page/seat-visibility";

const id = "crackers.string", bed = "bed.room_tone", hz = config.clock.tickHz;
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

// Local containers, modeled device and decoder. No real trusted event or PCM.
async function seat() {
  const m: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  const ids = [id, bed];
  const items = Object.fromEntries(ids.map(i => [i, m.items[i]]));
  const files: Record<string, string | ArrayBuffer> = {
    "audio/manifest.json": JSON.stringify({ ...m, items }),
  };
  for (const file of [m.sets.first!.probe, ...ids.flatMap(i => items[i].pieces.map(p => p.file))]) {
    const url = "audio/opus/" + file + ".ogg";
    files[url] = Uint8Array.from(readFileSync("public/" + url)).buffer;
  }
  const audio = new FakeAudio();
  const sound = createSound({ makeAudio: () => audio, fetchBytes: fakeSite(files).fetchBytes,
    async decode(bytes) {
      const b = Buffer.from(bytes), head = b.indexOf("OpusHead"), end = b.lastIndexOf("OggS");
      if (head < 0 || end <= head) throw Error("expected shipped Opus");
      return new FakeBuffer(b[head+9], Number(b.readBigUInt64LE(end+6)) - b.readUInt16LE(head+10), 48000, "opus");
    },
  });
  expect((await sound.prepare()).set).toBe("first");
  const loader = sound.parts().loader!, player = sound.parts().player!;
  await loader.idle();
  loader.want(ids);
  await Promise.all(ids.flatMap(i => items[i].pieces.map((_, take) => loader.demand(i, take))));
  await loader.idle();
  const page = Object.assign(new EventTarget(), { hidden: false }), input = new EventTarget();
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", input);
  const resume = vi.spyOn(audio, "resume");
  expect(sound.sitDown()).toBe(true);
  const leave = watchSeatVisibility(() => true, sound.visibility);
  await settle();
  expect(audio.state).toBe("running");
  audio.advance(1);
  async function hide(hidden: boolean) {
    page.hidden = hidden;
    page.dispatchEvent(new Event("visibilitychange"));
    await settle();
  }
  async function refuse() {
    await hide(true);
    resume.mockRejectedValueOnce(Error("wake refused"));
    await hide(false);
    expect(resume).toHaveBeenCalledTimes(2);
    expect(audio.state).toBe("suspended");
  }
  async function retry() {
    input.dispatchEvent(Object.defineProperty(new Event("pointerdown"), "isTrusted", { value: true }));
    await settle();
  }
  const sources = (name: string, take = 0) => audio.starts.filter(s => s.buffer === loader.buffer(name, take));
  return { sound, audio, player, resume, leave, hide, refuse, retry, sources };
}

it("does not thaw an expired paid string under the later live table", async () => {
  console.log((await readTheList()).said);
  const n = startNight({ preset: "night.later", mode: "live", byHands: true, autoplay: false,
    seed: 1987, gag: "use.firecrackers.string" });
  const w = n.engine.world;
  const { player, audio, refuse, retry, leave, sources } = await seat();
  const step = () => {
    if (audio.state === "running") audio.advance(1 / hz);
    n.engine.step(1);
    player.sync(w);
  };
  for (let i = 0; i < 2000 && !n.set.shop.dispatchedEvents().some(e => e.event === "use.firecrackers.string"); i++) step();
  const rows = w.sound.events.filter(r => r.id === id);
  expect(rows).toHaveLength(1);
  const row = rows[0];
  expect(row).toMatchObject({ tick: w.tick - 1, kind: "sound", action: "play", rate: 1, loop: false, key: null });
  expect(w.shop.bought.map(b => b.item)).toContain("firecrackers");
  const shots = () => sources(id, row.take);
  expect(shots()).toHaveLength(1);
  const original = shots()[0];
  expect(original.buffer!.duration).toBe(4);
  expect((original.outputs[0] as FakeGain).gain.value).toBeGreaterThan(0);
  for (let i = 0; i < 3; i++) step();
  await refuse();
  const frozen = audio.currentTime;
  const snapshot = () => ({ tick: w.tick, audio: audio.currentTime, state: audio.state,
    stopped: original.stopped, connected: original.reaches(audio.destination), starts: shots().length });
  const live = snapshot();
  expect(live.connected).toBe(true);
  while (w.tick < row.tick + 1 + 4 * hz - 1) step();
  const justBefore = snapshot();
  expect(justBefore).toMatchObject({ stopped: null, connected: true });
  step();
  const atEnd = snapshot();
  for (let i = 0; i < 30; i++) step();
  const beforeRetry = snapshot();
  expect(w.sound.events.filter(r => r.id === id)).toEqual(rows);
  await retry();
  const beforeDraw = snapshot();
  console.log("SHOT80", JSON.stringify({ tick: row.tick, take: row.take, live, justBefore, atEnd, beforeRetry, beforeDraw }));
  expect(beforeDraw.state).toBe("running");
  step();
  expect(shots()).toHaveLength(1);
  leave();
  for (const state of [atEnd, beforeRetry, beforeDraw])
    expect.soft(state).toMatchObject({ audio: frozen, stopped: frozen, connected: false, starts: 1 });
}, 45000);

// Isolated event rows below exercise non-default playback math and ownership
// independently from shop timing. File offsets are measured in source seconds.
async function isolated(rate = 1, offsetTicks = 0) {
  const s = await seat();
  const w = emptyWorld(config, 16480, "live");
  w.tick = 100;
  addSound(w, { id: bed, key: bed, loop: true });
  addSound(w, { id, key: "control" }); // a keyed one-shot is not a loose shot
  addSound(w, { id, rate, offsetTicks });
  const draw = (age: number) => { w.tick = 101 + age; s.player.sync(w); };
  draw(0);
  const [keyed, shot] = s.sources(id), room = s.sources(bed)[0];
  expect(shot.started!.offset).toBeCloseTo(offsetTicks / hz * rate, 8);
  expect(shot.playbackRate.value).toBe(rate);
  s.audio.advance(.05);
  const intact = () => {
    for (const src of [room, keyed]) {
      expect(src.stopped).toBeNull();
      expect(src.reaches(s.audio.destination)).toBe(true);
    }
  };
  return { ...s, w, draw, shot, intact };
}

it.each([[2, 30, 90], [.5, 60, 420]])("expires at rate %f / offset %i, no earlier, next shot still plays", async (rate, offset, end) => {
  const s = await isolated(rate, offset);
  await s.refuse();
  s.draw(end - 1);
  expect(s.shot.stopped).toBeNull();
  expect(s.shot.reaches(s.audio.destination)).toBe(true);
  s.draw(end);
  s.intact();
  expect.soft(s.shot.stopped).toBe(s.audio.currentTime);
  expect.soft(s.shot.reaches(s.audio.destination)).toBe(false);
  // Unread work still belongs to the next draw. No second start for the old row.
  addSound(s.w, { id });
  s.draw(end + 1);
  expect(s.sources(id)).toHaveLength(2);
  await s.retry();
  s.draw(end + 1);
  s.draw(end + 1);
  expect(s.sources(id)).toHaveLength(3);
  expect(s.sources(id)[2].reaches(s.audio.destination)).toBe(true);
  s.leave();
});

it("handles a failed wake between the last suspended draw and the trusted press", async () => {
  const s = await isolated();
  await s.hide(true);
  let reject!: () => void;
  s.resume.mockImplementationOnce(() => new Promise<void>((_, fail) => { reject = () => fail(Error("late refusal")); }));
  await s.hide(false);
  s.draw(4 * hz);
  expect(s.shot.stopped).toBeNull(); // unresolved, not a refusal
  reject();
  await settle();
  s.intact();
  await s.retry();
  expect(s.audio.state).toBe("running");
  expect(s.shot.stopped).toBe(s.audio.currentTime);
  expect(s.shot.reaches(s.audio.destination)).toBe(false);
  s.leave();
});

it("counts a late first draw once; an offset is already in source seconds after start", async () => {
  const s = await seat();
  const w = emptyWorld(config, 16480, "live");
  w.tick = 100;
  addSound(w, { id, rate: 2, offsetTicks: 30 });
  w.tick = 111; // delayed by 10 ticks, inside normal grace
  s.player.sync(w);
  const shot = s.sources(id)[0];
  expect(shot.started!.offset).toBeCloseTo(1, 9);
  s.audio.advance(.05);
  await s.refuse();
  w.tick = 190;
  s.player.sync(w);
  expect(shot.stopped).toBeNull();
  w.tick++;
  s.player.sync(w);
  expect(shot.stopped).toBe(s.audio.currentTime);
  expect(shot.reaches(s.audio.destination)).toBe(false);
  s.leave();
});

it("a zero-rate fixture has no natural game expiry", async () => {
  const s = await isolated(0);
  await s.refuse();
  s.draw(10 * hz);
  expect(s.shot.stopped).toBeNull();
  expect(s.shot.reaches(s.audio.destination)).toBe(true);
  s.leave();
});

it("no failed wake: preserving a pending resume never spends the loose shot", async () => {
  const s = await isolated();
  await s.hide(true);
  let resolve!: () => void;
  s.resume.mockImplementationOnce(() => new Promise<void>(done => {
    resolve = () => { s.audio.state = "running"; done(); };
  }));
  await s.hide(false);
  s.draw(5 * hz);
  expect(s.shot.stopped).toBeNull();
  resolve();
  await settle();
  s.draw(5 * hz);
  expect(s.shot.stopped).toBeNull();
  expect(s.shot.reaches(s.audio.destination)).toBe(true);
  s.leave();
});

it.each(["no progress", "current", "external", "different log", "normal", "stand"] as const)(
  "exclusion: %s", async mode => {
    const s = await isolated();
    if (mode === "external") {
      await s.audio.suspend();
      await s.hide(true);
      await s.hide(false);
      s.draw(5 * hz);
    } else if (mode === "normal") {
      await s.hide(true);
      await s.hide(false);
      s.draw(3);
    } else {
      await s.refuse();
      if (mode === "different log") {
        const next = emptyWorld(config, 16481, "live");
        next.tick = 1000;
        s.player.sync(next);
      } else s.draw(mode === "current" ? 4 * hz - 1 : 0);
    }
    expect(s.shot.stopped).toBeNull();
    expect(s.shot.reaches(s.audio.destination)).toBe(true);
    s.intact();
    if (mode === "stand") {
      s.sound.standUp();
      expect(s.shot.stopped).toBe(s.audio.currentTime);
      expect(s.shot.reaches(s.audio.destination)).toBe(false);
      expect(s.sound.sitDown()).toBe(true);
      await settle();
      s.draw(3);
      expect(s.sources(id).filter(src => src !== s.shot && src.reaches(s.audio.destination))).toHaveLength(1);
    } else {
      await s.retry();
      expect(s.audio.state).toBe(mode === "external" ? "suspended" : "running");
      expect(s.shot.stopped).toBeNull();
    }
    s.leave();
  });
