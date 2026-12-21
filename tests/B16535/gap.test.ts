// Live graph times, not PCM. Generate the first real transition once, then vary only playback.
import { beforeAll, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, stillInputs, type SoundEvent } from "../../src/core/world";
import { initRoom, stepRoom } from "../../src/scenes/room/room";
import { createSound, createSoundSystem, RADIO_KEY, STATIC_KEY } from "../../src/sound/index";
import { FakeAudio, type FakeGain, settle } from "../../src/sound/testing/fake-audio";
import { ctxOf, madeUpSite } from "../../src/sound/testing/night";
import { TUNING } from "../../src/sound/tuning";

const seed = 1987, hz = config.clock.tickHz, bed = "bed.room_tone";
const fade = Math.max(1, Math.round(config.mix.radioStaticFadeSeconds * hz));
let initial: SoundEvent[], up: SoundEvent, stop: SoundEvent, song: SoundEvent;

beforeAll(() => {
  const w = emptyWorld(config, seed, "live"), ctx = ctxOf(seed), sys = createSoundSystem();
  initRoom(w, ctx);
  sys.init(w, ctx);
  for (let t = 0; t < 5100; t++) {
    w.tick = t;
    const input = stillInputs(t, config);
    stepRoom(w, input, t, ctx);
    sys.step(w, input, t, ctx);
  }
  const rows = w.sound.events.filter(r => r.key === STATIC_KEY || r.key === RADIO_KEY);
  expect(rows.map(r => [r.key, r.action])).toEqual([
    [RADIO_KEY, "play"], [RADIO_KEY, "stop"], [STATIC_KEY, "play"], [STATIC_KEY, "stop"], [RADIO_KEY, "play"],
  ]);
  [, , up, stop, song] = rows;
  expect(up).toMatchObject({ source: RADIO_KEY, loop: true, fadeTicks: fade });
  expect(stop).toMatchObject({ source: null, kind: "sound", fadeTicks: fade });
  expect(song.tick).toBe(stop.tick + fade);
  initial = w.sound.events.filter(r => r.tick <= up.tick && (r.key === bed || rows.includes(r)));
});

async function gap() {
  const audio = new FakeAudio(), site = madeUpSite();
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes,
    decode: b => audio.decodeAudioData(b) }, { shipped: true });
  expect((await sound.prepare()).set).toBe("first");
  expect(sound.sitDown()).toBe(true);
  await settle();
  const player = sound.parts().player!, loader = sound.parts().loader!;
  const ids = [bed, STATIC_KEY, song.id, initial.find(r => r.key === RADIO_KEY)!.id];
  loader.want(ids);
  await Promise.all(ids.map(id => loader.demand(id)));
  await loader.idle();
  const w = emptyWorld(config, seed, "live");
  const sources = (id: string) => audio.starts.filter(s => s.buffer === loader.buffer(id, 0));
  w.sound.events.push(...structuredClone(initial));
  w.tick = up.tick + 1;
  audio.advance(1);
  player.sync(w);
  const noise = sources(STATIC_KEY)[0], room = sources(bed)[0];
  expect(noise.loop).toBe(true);
  audio.advance((stop.tick - up.tick - 1) / hz);
  const rise = (noise.outputs[0] as FakeGain).gain.calls.find(c => c.kind === "ramp")!;
  expect(rise.time).toBeLessThan(audio.currentTime);
  expect(rise.value).toBeGreaterThan(0);
  const intact = () => {
    expect(noise.stopped).toBeNull();
    expect(noise.reaches(audio.destination)).toBe(true);
  };
  intact();
  const draw = (age: number) => {
    w.tick = stop.tick + 1 + age;
    player.sync(w);
  };
  const deny = async () => {
    vi.spyOn(audio, "resume").mockRejectedValueOnce(Error("wake denied"));
    expect(await sound.visibility(false)).toBe(false);
  };
  return { audio, sound, sources, w, noise, room, intact, draw, deny };
}

it.each([0, 1, hz])("expires only after the full gap fade, next song +%i ticks", async late => {
  const { audio, sound, sources, w, noise, room, intact, draw, deny } = await gap();
  await sound.visibility(true);
  await deny();
  const frozen = audio.currentTime;
  w.sound.events.push(stop);
  draw(fade - 1);
  intact();
  w.sound.events.push(song);
  const rows = structuredClone(w.sound.events);
  draw(fade + late);
  expect(audio.state).toBe("suspended");
  expect(sources(song.id)).toHaveLength(0);
  const beforePress = [noise.stopped, noise.reaches(audio.destination)];
  expect(await sound.visibility.retryStart()).toBe(true);
  expect(audio.state).toBe("running");
  const beforeDraw = [noise.stopped, noise.reaches(audio.destination)];
  draw(fade + late);
  draw(fade + late);
  expect(w.sound.events).toStrictEqual(rows);
  expect(audio.currentTime).toBe(frozen);
  expect(sources(bed)).toHaveLength(1);
  expect(room.stopped).toBeNull();
  expect(room.reaches(audio.destination)).toBe(true);
  expect(sources(STATIC_KEY)).toHaveLength(1);
  expect(sources(song.id)).toHaveLength(1);
  const start = sources(song.id)[0].started!;
  console.log({ late, fade, frozen, beforePress, beforeDraw, stopped: noise.stopped, start });
  expect.soft(beforePress).toEqual([frozen, false]);
  expect.soft(beforeDraw).toEqual([frozen, false]);
  expect.soft(start.when).toBe(frozen);
  expect.soft(start.offset).toBeCloseTo(late / hz > TUNING.lateSeconds ? late / hz : 0, 9);
});

it("keeps a pending wake, then retires on rejection before another draw", async () => {
  const { audio, sound, w, noise, intact, draw } = await gap();
  await sound.visibility(true);
  let reject!: (error: Error) => void;
  vi.spyOn(audio, "resume").mockReturnValueOnce(new Promise<void>((_, no) => { reject = no; }));
  const pending = sound.visibility(false);
  w.sound.events.push(stop, song);
  draw(fade);
  intact();
  reject(Error("refused"));
  expect(await pending).toBe(false);
  expect(noise.stopped).toBe(audio.currentTime);
  expect(noise.reaches(audio.destination)).toBe(false);
});

it.each(["hidden", "external", "success", "new log", "no stop", "reuse", "wrong id", "longer fade"])(
  "does not retire on %s", async mode => {
    const { audio, sound, w, noise, intact, draw, deny } = await gap();
    if (mode === "external") await audio.suspend();
    await sound.visibility(true);
    if (mode === "success") await sound.visibility(false);
    else if (mode !== "hidden" && mode !== "external") await deny();
    if (mode === "new log") w.sound.events = [...w.sound.events];
    if (mode === "reuse") w.sound.events.push({ ...up, tick: stop.tick - 1 });
    if (mode !== "no stop") w.sound.events.push(mode === "wrong id" ? { ...stop, id: bed }
      : mode === "longer fade" ? { ...stop, fadeTicks: fade + 1 } : stop);
    w.sound.events.push(song);
    draw(fade);
    // An outside suspension is not ours: normal sync still processes its stop.
    if (mode === "external" || mode === "success") {
      expect(noise.stopped).toBeCloseTo(audio.currentTime + TUNING.stopFadeSeconds, 9);
      expect(noise.reaches(audio.destination)).toBe(true);
    } else intact();
  });
