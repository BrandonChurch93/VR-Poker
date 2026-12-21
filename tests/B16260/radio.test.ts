// Live engine and player, no edited rows. Only radio and static are loaded.
// The page, trusted input, decoder and native clock are models, not a listening test.
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { createSound, RADIO_KEY } from "../../src/sound/index";
import { FakeAudio, FakeBuffer, type FakeGain, fakeSite, settle } from "../../src/sound/testing/fake-audio";
import { TUNING } from "../../src/sound/tuning";
import { watchSeatVisibility } from "../../src/ui/page/seat-visibility";

const hz = config.clock.tickHz;
const song = "radio.in_your_arms";
const noise = "bed.radio_static";
const ids = [song, noise];
const manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const items = Object.fromEntries(ids.map(id => [id, manifest.items[id]]));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function seat() {
  const files: Record<string, string | ArrayBuffer> = {
    "audio/manifest.json": JSON.stringify({ ...manifest, items }),
  };
  for (const stem of [manifest.sets.first.probe, ...ids.map(id => items[id].pieces[0].file)]) {
    const path = "audio/opus/" + stem + ".ogg";
    files[path] = Uint8Array.from(readFileSync("public/" + path)).buffer;
  }
  const audio = new FakeAudio();
  const sound = createSound({
    makeAudio: () => audio,
    fetchBytes: fakeSite(files).fetchBytes,
    async decode(bytes) {
      const file = Buffer.from(bytes);
      const head = file.indexOf("OpusHead");
      const last = file.lastIndexOf("OggS");
      if (head < 0 || last <= head) throw new Error("expected shipped Opus");
      const samples = Number(file.readBigUInt64LE(last + 6)) - file.readUInt16LE(head + 10);
      return new FakeBuffer(file[head + 9], samples, 48000, "opus");
    },
  });
  expect((await sound.prepare()).set).toBe("first");
  const loader = sound.parts().loader!;
  const player = sound.parts().player!;
  await loader.idle();
  loader.want(ids);
  await Promise.all(ids.map(id => loader.demand(id)));
  await loader.idle();
  for (const id of ids) expect(loader.buffer(id, 0)?.duration).toBeCloseTo(items[id].pieces[0].seconds, 3);
  const page = Object.assign(new EventTarget(), { hidden: false });
  const input = new EventTarget();
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", input);
  const nativeResume = audio.resume.bind(audio);
  const resume = vi.spyOn(audio, "resume");
  expect(sound.sitDown()).toBe(true);
  const leave = watchSeatVisibility(() => true, sound.visibility);
  await settle();
  expect(audio.state).toBe("running");
  const hide = async (hidden: boolean) => {
    page.hidden = hidden;
    page.dispatchEvent(new Event("visibilitychange"));
    await settle();
  };
  // The player releases a completed song from the loader. Keep its original identity.
  const buffers = new Map(ids.map(id => [id, loader.buffer(id, 0)] as const));
  const sources = (id: string) => audio.starts.filter(s => s.buffer === buffers.get(id));
  return { audio, player, nativeResume, resume, leave, hide, input, sources };
}

it.each(["ordinary", "current", "one short", "elapsed"])(
  "wall radio on owned desktop return: %s", async which => {
    const { engine } = startNight({ preset: "night.first", seed: 1987, mode: "live", byHands: true, autoplay: false });
    const { world } = engine;
    const { audio, player, nativeResume, resume, leave, hide, input, sources } = await seat();
    const until = (tick: number) => {
      while (world.tick < tick) {
        if (audio.state === "running") audio.advance(1 / hz);
        engine.step(1);
        player.sync(world);
      }
      expect(world.tick).toBe(tick);
    };
    until(1);
    const play = world.sound.events.find(r => r.key === RADIO_KEY && r.action === "play")!;
    expect(play).toMatchObject({ tick: 0, id: song, kind: "music", source: "radio", rate: 1, loop: false });
    const end = world.room.radioQueue.endsAt;
    expect(end).toBeGreaterThan(hz);
    until(end - hz);
    expect(sources(song).length).toBe(1);
    const source = sources(song)[0];
    const gain = source.outputs[0] as FakeGain;
    const start = source.started!;
    expect(start.offset).toBeCloseTo(play.offsetTicks / hz, 6);
    expect(source.playbackRate.value).toBe(1);
    const remaining = () => source.buffer!.duration - start.offset - (audio.currentTime - start.when);
    const snapshot = () => ({
      tick: world.tick, state: audio.state, now: audio.currentTime, residual: remaining(),
      route: source.reaches(audio.destination), stopped: source.stopped,
      eligible: source.reaches(audio.destination) && remaining() > 0 &&
        (source.stopped === null || source.stopped > audio.currentTime),
      staticStarts: sources(noise).length,
    });
    expect(snapshot()).toMatchObject({ eligible: true, stopped: null, staticStarts: 0 });
    expect(remaining()).toBeGreaterThan(0.9);
    expect(gain.gain.value).toBeGreaterThan(0);
    expect(player.master.gain.value).toBeGreaterThan(0);
    await hide(true);
    const frozen = audio.currentTime;
    expect(audio.state).toBe("suspended");
    if (which !== "ordinary") resume.mockRejectedValueOnce(new Error("owned wake refused"));
    await hide(false);
    expect(resume).toHaveBeenCalledTimes(2);
    if (which === "ordinary") {
      expect(audio.state).toBe("running");
      // The queue uses config seconds (168.8), not the exact shipped granules.
      // Prove uninterrupted continuation first, then let the file run out.
      until(end - Math.floor(hz / 2));
      expect(snapshot()).toMatchObject({ eligible: true, stopped: null });
      until(end + 1);
      expect(remaining()).toBeLessThanOrEqual(0);
      expect(snapshot()).toMatchObject({ eligible: false, staticStarts: 1 });
      expect(sources(song).length).toBe(1);
      leave();
      return;
    }
    expect(audio.state).toBe("suspended");
    let fade = 0;
    if (which === "current") until(end - 1);
    else {
      until(end + 1); // The draw after the engine writes STOP has zero ticks of fade elapsed.
      const stop = world.sound.events.find(r => r.key === RADIO_KEY && r.action === "stop")!;
      expect(stop).toMatchObject({ id: song, kind: "music", tick: end });
      expect(world.sound.events.some(r => r.id === noise && r.action === "play" && r.tick === end)).toBe(true);
      expect(world.room.radio.pieceId).toBeNull();
      fade = Math.max(stop.fadeTicks, Math.ceil(TUNING.stopFadeSeconds * hz));
      until(end + fade);
      expect(snapshot()).toMatchObject({ eligible: true, stopped: null });
      if (which === "elapsed") until(end + 1 + fade);
      expect(world.tick).toBeLessThan(world.room.radioQueue.nextAt);
    }
    expect(audio.currentTime).toBe(frozen);
    expect(audio.state).toBe("suspended");
    const calls: ReturnType<typeof snapshot>[] = [];
    resume.mockImplementationOnce(() => {
      calls.push(snapshot()); // At the native boundary, before its state can change.
      return nativeResume();
    });
    input.dispatchEvent(Object.defineProperties(new Event("keydown"), {
      isTrusted: { value: true }, key: { value: "w" }, code: { value: "KeyW" }, repeat: { value: false },
    }));
    expect(resume).toHaveBeenCalledTimes(3);
    expect(audio.state).toBe("running");
    await settle();
    audio.advance(1 / hz);
    const beforeDraw = snapshot();
    engine.step(1);
    player.sync(world);
    const afterDraw = snapshot();
    leave();
    console.info(JSON.stringify({ which, end, fade, start, native: calls[0], beforeDraw, afterDraw }));
    expect(sources(song).length).toBe(1);
    expect(afterDraw.staticStarts).toBe(which === "current" ? 0 : 1);
    expect(calls[0]).toMatchObject({ state: "suspended", now: frozen, staticStarts: 0 });
    expect([calls[0].eligible, beforeDraw.eligible, afterDraw.eligible]).toEqual(
      which === "elapsed" ? [false, false, false] : [true, true, true],
    );
  }, 30000,
);
