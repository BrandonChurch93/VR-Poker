// Successful Sit, not initial autoplay. Shipped Opus containers and manifest;
// modeled decoder/clock and trusted input. No browser or listening claim.
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { addSound, emptyWorld } from "../../src/core/world";
import { createSound } from "../../src/sound/index";
import { lineKey } from "../../src/sound/system";
import { FakeAudio, FakeBuffer, type FakeGain, fakeSite, settle } from "../../src/sound/testing/fake-audio";
import { TUNING } from "../../src/sound/tuning";
import { watchSeatVisibility } from "../../src/ui/page/seat-visibility";

const ids = ["E1.01", "E1.02"] as const;
const hz = config.clock.tickHz;
const ticks = (s: number) => Math.round(s * hz);
const manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const items = Object.fromEntries(ids.map(id => [id, manifest.items[id]]));
const pieces = ids.map(id => items[id].pieces[0]);
const first = 1;
// Relative row spacing: config's "right away" after Donnie (script/moments.json).
const second = first + ticks(pieces[0].seconds) + ticks(config.talk.gapSeconds["right away"]!);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function seat() {
  const audio = new FakeAudio();
  const files: Record<string, string | ArrayBuffer> = {
    "audio/manifest.json": JSON.stringify({ ...manifest, items }),
  };
  for (const stem of [manifest.sets.first.probe, ...pieces.map(p => p.file)]) {
    const path = "audio/opus/" + stem + ".ogg";
    files[path] = Uint8Array.from(readFileSync("public/" + path)).buffer;
  }
  const sound = createSound({
    makeAudio: () => audio,
    fetchBytes: fakeSite(files).fetchBytes,
    async decode(bytes) {
      // Duration only: final Ogg granule less Opus pre-skip at 48 kHz.
      const file = Buffer.from(bytes);
      const head = file.indexOf("OpusHead");
      const last = file.lastIndexOf("OggS");
      if (head < 0 || last <= head) throw new Error("expected shipped Opus");
      const length = Number(file.readBigUInt64LE(last + 6)) - file.readUInt16LE(head + 10);
      return new FakeBuffer(file[head + 9], length, 48000, "opus");
    },
  });
  expect((await sound.prepare()).set).toBe("first");
  const loader = sound.parts().loader!;
  const player = sound.parts().player!;
  await loader.idle();
  loader.want([...ids]);
  await Promise.all(ids.map(id => loader.demand(id)));
  await loader.idle();
  const buffers = ids.map(id => loader.buffer(id, 0));
  expect(buffers.map(b => b?.duration)).toEqual([3.99, 1.07]);
  expect(pieces.map(p => p.seconds)).toEqual([3.99, 1.07]);
  const page = Object.assign(new EventTarget(), { hidden: false });
  const input = new EventTarget();
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", input);
  const resume = vi.spyOn(audio, "resume");
  expect(sound.sitDown()).toBe(true);
  const leave = watchSeatVisibility(() => true, sound.visibility);
  await settle();
  expect(audio.state).toBe("running");
  audio.advance(1);
  const world = emptyWorld(config, 15746, "live");
  function draw(tick: number) {
    world.tick = tick;
    player.sync(world);
  }
  function speak(i: 0 | 1) {
    const who = i === 0 ? "Donnie" : "Sal";
    world.tick = i === 0 ? first : second;
    addSound(world, { id: ids[i], kind: "line", key: lineKey(who), source: who + ".mouth", at: [0, 1.2, -0.6] });
    draw(world.tick + 1);
  }
  async function hide(hidden: boolean) {
    page.hidden = hidden;
    page.dispatchEvent(new Event("visibilitychange"));
    await settle();
  }
  async function press() {
    input.dispatchEvent(Object.defineProperty(new Event("pointerdown"), "isTrusted", { value: true }));
    await settle();
  }
  const live = () => audio.starts.filter(s => s.started && s.started.when <= audio.currentTime &&
    (s.stopped === null || s.stopped > audio.currentTime) && s.reaches(audio.destination))
    .map(s => ({ id: ids[buffers.findIndex(b => b === s.buffer)], offset: s.started!.offset }));
  const opens = () => (player.master as FakeGain).gain.calls.filter(c => c.kind === "ramp" && c.value > 0).length;
  return { audio, resume, draw, speak, hide, press, live, opens, leave };
}

it.each([ticks(TUNING.lateSeconds), ticks(0.5)])(
  "owned pause, refused wake: no expired Donnie and only current Sal at %i ticks late", async late => {
    const s = await seat();
    await s.hide(true);
    expect(s.audio.state).toBe("suspended");
    s.resume.mockRejectedValueOnce(new Error("restore refused"));
    await s.hide(false);
    expect(s.resume).toHaveBeenCalledTimes(2);
    expect(s.audio.state).toBe("suspended");
    s.speak(0);
    s.speak(1);
    const now = second + 1 + late;
    s.draw(now);
    expect(s.audio.currentTime).toBe(1);
    await s.press();
    expect(s.audio.state).toBe("running");
    expect(s.resume).toHaveBeenCalledTimes(3);
    s.draw(now);
    await settle();
    s.draw(now);
    s.audio.advance(1 / hz);
    expect(s.opens()).toBe(1);
    s.leave();
    expect(s.live()).toEqual([{ id: "E1.02", offset: late / hz > TUNING.lateSeconds ? late / hz : 0 }]);
  },
);

it.each(["owned", "external"])("%s pause preserves a live voice and its clock ownership", async kind => {
  const s = await seat();
  s.speak(0);
  s.audio.advance(0.25);
  const voice = s.audio.starts[0];
  if (kind === "external") await s.audio.suspend();
  await s.hide(true);
  expect(s.audio.state).toBe("suspended");
  await s.hide(false);
  await s.press();
  s.draw(first + 1 + ticks(0.25));
  expect(s.resume).toHaveBeenCalledTimes(kind === "external" ? 1 : 2);
  expect(s.audio.state).toBe(kind === "external" ? "suspended" : "running");
  expect(s.audio.starts).toHaveLength(1);
  expect(s.audio.starts[0]).toBe(voice);
  expect(voice.stopped).toBeNull();
  expect(s.live()).toEqual([{ id: "E1.01", offset: 0 }]);
  expect(s.opens()).toBe(1);
  s.leave();
});
