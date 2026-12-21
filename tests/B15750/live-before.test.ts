// B15750: speech that was already playing before an owned pause. Shipped Opus containers and manifest;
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

const ids = ["E1.01", "E1.02", "bed.room_tone", "street.siren_pass"] as const;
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
  expect(buffers.map(b => b?.duration)).toEqual([3.99, 1.07, 31, 12]);
  expect(pieces.map(p => p.seconds)).toEqual([3.99, 1.07, 31, 12]);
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
  const world = emptyWorld(config, 15750, "live");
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
  addSound(world, { id: ids[2], key: ids[2], loop: true, source: "room" });
  addSound(world, { id: ids[3], key: ids[3], at: [0, 1, -4] });
  draw(first);
  speak(0);
  audio.advance(0.25);
  draw(first + 1 + ticks(0.25));
  const [bed, siren, donnie] = audio.starts;
  expect(bed.loop).toBe(true);
  expect(siren.buffer).toBe(buffers[3]);
  expect(donnie.buffer).toBe(buffers[0]);
  expect(donnie.started!.when).toBe(audio.currentTime - 0.25);
  expect(donnie.stopped).toBeNull();
  function intact() {
    expect(opens()).toBe(1);
    for (const source of [bed, siren]) {
      expect(source.stopped).toBeNull();
      expect(source.reaches(audio.destination)).toBe(true);
      expect(audio.starts.filter(s => s.buffer === source.buffer)).toEqual([source]);
    }
  }
  function cut() {
    world.tick = first + ticks(0.5);
    const fadeTicks = ticks(TUNING.lineCutFadeSeconds);
    addSound(world, { id: ids[0], kind: "line", key: lineKey("Donnie"), action: "stop", gain: 0, fadeTicks });
    draw(world.tick + 1);
    return fadeTicks / hz;
  }
  return { audio, resume, draw, speak, hide, press, live, leave, donnie, intact, cut };
}

async function refuse(s: Awaited<ReturnType<typeof seat>>) {
  await s.hide(true);
  expect(s.audio.state).toBe("suspended");
  s.resume.mockRejectedValueOnce(new Error("restore refused"));
  await s.hide(false);
  expect(s.audio.state).toBe("suspended");
  expect(s.resume).toHaveBeenCalledTimes(2);
}

it("retires an already-live Donnie before trusted wake once his natural game end passed", async () => {
  const s = await seat();
  await refuse(s);
  s.draw(first + 1 + ticks(0.5));
  expect(s.donnie.stopped).toBeNull(); // still current
  s.speak(1);
  const now = second + 1 + ticks(0.5);
  s.draw(now);
  expect(s.audio.currentTime).toBe(1.25);
  const expiredBeforePress = !s.donnie.reaches(s.audio.destination) ||
    (s.donnie.stopped !== null && s.donnie.stopped <= s.audio.currentTime);
  await s.press();
  expect(s.audio.state).toBe("running");
  expect(s.resume).toHaveBeenCalledTimes(3);
  s.draw(now);
  s.intact();
  s.leave();
  const voices = s.live().filter(row => row.id.startsWith("E1."));
  expect({ expiredBeforePress, voices }).toEqual({ expiredBeforePress: true, voices: [{ id: "E1.02", offset: 0.5 }] });
});

it.each(["normal", "external"])("%s suspension leaves existing sources and ownership alone", async kind => {
  const s = await seat();
  if (kind === "external") await s.audio.suspend();
  await s.hide(true);
  expect(s.audio.state).toBe("suspended");
  await s.hide(false);
  await s.press();
  s.draw(kind === "external" ? second + 1 : first + 1 + ticks(0.25));
  expect(s.audio.state).toBe(kind === "external" ? "suspended" : "running");
  expect(s.resume).toHaveBeenCalledTimes(kind === "external" ? 1 : 2);
  expect(s.donnie.stopped).toBeNull();
  expect(s.donnie.reaches(s.audio.destination)).toBe(true);
  expect(s.audio.starts).toHaveLength(3);
  s.intact();
  s.leave();
});

it("a written speech cut before natural expiry retains the stop row's fade", async () => {
  const s = await seat();
  await refuse(s);
  const fade = s.cut();
  await s.press();
  s.draw(first + ticks(0.5) + 1);
  expect(s.audio.state).toBe("running");
  expect(s.donnie.stopped).toBeCloseTo(s.audio.currentTime + fade, 8);
  s.intact();
  s.leave();
});
