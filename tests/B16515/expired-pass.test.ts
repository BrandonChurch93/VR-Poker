// The room and talk clocks are real; audio graph, decoding and gestures are modeled.
// As in B15737, ask for an early pass to isolate the quiet without a scripted exchange.
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { addSound, emptyWorld, stillInputs } from "../../src/core/world";
import { createNight } from "../../src/game/night";
import { stepStreet, streetDoor } from "../../src/scenes/room/street";
import { createSound } from "../../src/sound/index";
import { readManifest, lineSecondsFrom } from "../../src/sound/manifest";
import { FakeAudio, FakeBuffer, fakeSite, settle } from "../../src/sound/testing/fake-audio";
import { sirenDue, sirensOf, sirenStartTick, talkJoin } from "../../src/talk/system";
import { watchSeatVisibility } from "../../src/ui/page/seat-visibility";

const siren = "street.siren_pass", bed = "bed.room_tone";
const raw = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const span = raw.record.sfx.find((r: { id: string }) => r.id === siren).sounding;
const hz = config.clock.tickHz;
const duration = raw.items[siren].pieces[0].seconds;
const end = duration * hz;

afterEach(() => {
  streetDoor(null);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function street() {
  const w = emptyWorld(config, 2, "live");
  w.talk.memory.nightsPlayed = 1;
  const ctx = { config, clock: clockNumbers(), random: createRandom(w.seed) };
  const view = createNight({ seed: w.seed, player: null }).game.view();
  const join = talkJoin({
    lineSeconds: lineSecondsFrom(readManifest(raw).manifest),
    soundingSpan: id => id === siren ? span : null,
  });
  join.hook(w, ctx);
  join.system.init(w, ctx);
  const night = join.talk()!;
  streetDoor({ sirenDue, sirensOf });
  const step = () => {
    const t = w.tick;
    night.step(t, view);
    stepStreet(w, t, ctx);
    join.system.step(w, stillInputs(t, config), t, ctx);
    ++w.tick;
  };
  night.tell({ kind: "night_started", seed: w.seed, tick: 0, hand: 0, nightNumber: 2,
    lastNightBust: false, startDollars: view.seats.You.dollars }, view);
  function clear() {
    for (let i = 0; i < 1800; i++) {
      step();
      if (night.talk.calm() && !w.talk.speaking.length && night.talk.nextLineTick() === null) return;
    }
    throw Error("no calm interval");
  }
  clear();
  night.tell({ kind: "ante_called", tick: w.tick, hand: 1, stacks: 1, dollars: config.game.stackValue }, view);
  clear();
  for (let i = 0; i < hz; i++) step();
  expect(sirenDue(w)).toBe(true);
  const start = w.tick;
  addSound(w, { id: bed, key: bed, loop: true, source: "room" });
  step();
  expect(sirenStartTick(w)).toBe(start);
  return { w, step, start };
}

async function seat() {
  const audio = new FakeAudio();
  const ids = [bed, siren];
  const items = Object.fromEntries(ids.map(id => [id, raw.items[id]]));
  const files: Record<string, string | ArrayBuffer> = { "audio/manifest.json": JSON.stringify({ ...raw, items }) };
  for (const stem of [raw.sets.first.probe, ...ids.map(id => items[id].pieces[0].file)]) {
    const path = "audio/opus/" + stem + ".ogg";
    files[path] = Uint8Array.from(readFileSync("public/" + path)).buffer;
  }
  const sound = createSound({
    makeAudio: () => audio, fetchBytes: fakeSite(files).fetchBytes,
    async decode(bytes) {
      const file = Buffer.from(bytes);
      const head = file.indexOf("OpusHead"), last = file.lastIndexOf("OggS");
      if (head < 0 || last <= head) throw Error("missing shipped Opus");
      const frames = Number(file.readBigUInt64LE(last + 6)) - file.readUInt16LE(head + 10);
      return new FakeBuffer(file[head + 9], frames, 48000, "opus");
    },
  });
  expect((await sound.prepare()).set).toBe("first");
  const loader = sound.parts().loader!;
  await loader.idle();
  loader.want(ids);
  await Promise.all(ids.map(id => loader.demand(id)));
  await loader.idle();
  expect(loader.buffer(siren, 0)?.duration).toBe(duration);
  expect(end).toBe(720);
  const page = Object.assign(new EventTarget(), { hidden: false });
  const input = new EventTarget();
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", input);
  const resume = vi.spyOn(audio, "resume");
  expect(sound.sitDown()).toBe(true);
  await settle();
  audio.advance(1);
  return { audio, sound, page, input, resume, loader };
}

it.each([
  { mode: "desktop", late: 0, age: end - 1, expired: false },
  { mode: "desktop", late: 2 * hz, age: end - 1, expired: false },
  { mode: "external", late: 0, age: end, expired: false },
  { mode: "desktop", late: 0, age: end, expired: true },
  { mode: "desktop", late: 2 * hz, age: end, expired: true },
  { mode: "xr", late: 0, age: end + hz, expired: true },
])("$mode pass first heard at +$late ticks, wake at age $age", async ({ mode, late, age, expired }) => {
  const { audio, sound, page, input, resume, loader } = await seat();
  const { w, start, step } = street();
  const canvas = new EventTarget();
  let lost = false;
  const leave = watchSeatVisibility(() => mode !== "xr", sound.visibility,
    { canvas, lost: () => lost, xrSeated: () => mode === "xr" });
  const draw = (elapsed: number) => {
    while (w.tick < start + 1 + elapsed) step();
    sound.parts().player!.sync(w);
  };
  draw(late);
  const pass = audio.starts.find(s => s.buffer === loader.buffer(siren, 0))!;
  expect(pass.started!.offset).toBeCloseTo(late / hz, 8);
  const active = () => pass.reaches(audio.destination) && (pass.stopped === null || pass.stopped > audio.currentTime);
  audio.advance(1.25);
  draw(late + 1.25 * hz);
  expect(active()).toBe(true);
  const hold = async (hidden: boolean) => {
    if (mode === "xr") {
      lost = hidden;
      canvas.dispatchEvent(new Event(hidden ? "webglcontextlost" : "webglcontextrestored"));
    } else {
      page.hidden = hidden;
      page.dispatchEvent(new Event("visibilitychange"));
    }
    await settle();
  };
  if (mode === "external") await audio.suspend();
  await hold(true);
  expect(audio.state).toBe("suspended");
  if (mode !== "external") resume.mockRejectedValueOnce(new Error("restore refused"));
  await hold(false);
  expect(audio.state).toBe("suspended");
  draw(age);
  expect(sirenStartTick(w)).toBeNull();
  const rows = w.sound.events.filter(r => r.id === siren);
  expect(rows.map(r => r.action)).toEqual(["play", ...Array(119).fill("set")]);
  expect(audio.currentTime).toBe(2.25);
  const before = active();
  if (mode === "xr") await sound.visibility.retryRefusedWake();
  else input.dispatchEvent(Object.defineProperty(new Event("pointerdown"), "isTrusted", { value: true }));
  await settle();
  expect(audio.state).toBe(mode === "external" ? "suspended" : "running");
  expect(resume).toHaveBeenCalledTimes(mode === "external" ? 1 : 3);
  const atWake = active();
  draw(age);
  leave();
  const beds = audio.starts.filter(s => s.buffer === loader.buffer(bed, 0));
  expect(beds).toHaveLength(1);
  expect(beds[0].reaches(audio.destination)).toBe(true);
  expect(beds[0].stopped).toBeNull();
  expect(audio.starts.filter(s => s.buffer === pass.buffer)).toHaveLength(1);
  expect({ before, atWake, afterDraw: active() }).toEqual({ before: !expired, atWake: !expired, afterDraw: !expired });
});
