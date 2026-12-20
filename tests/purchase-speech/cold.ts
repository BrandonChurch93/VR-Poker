// Same clock for the seated night and stationary controls. Counts are requested
// loose clips only (not the list/probe). File sizes are not pack traffic.
import { readFileSync, statSync } from "node:fs";
import { expect, vi } from "vitest";
import { wordTimesList } from "../../src/capture/wordtimes";
import { clockNumbers, config } from "../../src/core/config";
import { useWordlessStarts } from "../../src/faces/laugh-sound";
import type { Manifest, createSound } from "../../src/sound";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { useWordTimes } from "../../src/talk/captions";
import { LINE } from "../../src/talk/data";

export const coldPage = async (sound: ReturnType<typeof createSound>) => {
  const list = readFileSync("public/audio/manifest.json", "utf8");
  const seconds = new Map<string, number>();
  for (const item of Object.values((JSON.parse(list) as Manifest).items))
    for (const piece of item.pieces) seconds.set(piece.file, piece.seconds);
  const hz = clockNumbers(config).tickHz;
  let tick = 0;
  const pending = new Map<number, (() => void)[]>();
  const wait = (delay: number) => new Promise<void>((done) => {
    const at = tick + delay;
    pending.set(at, [...(pending.get(at) ?? []), done]);
  });
  const advance = async () => {
    tick++;
    for (const done of pending.get(tick) ?? []) done();
    pending.delete(tick);
    await settle(80);
  };
  const bytes = (file: string) => "FAKE opus " + (seconds.get(file) ?? 0.1) + " 1 " + file;
  const asks: { file: string; at: number }[] = [];
  const decoded = new WeakMap<object, string>();
  const audio = new class extends FakeAudio {
    async decodeAudioData(bytes: ArrayBuffer) {
      const file = new TextDecoder().decode(bytes).split(" ")[4];
      if (file !== "decode-test") await wait(24);
      const buffer = await super.decodeAudioData(bytes);
      decoded.set(buffer, file);
      return buffer;
    }
  }();
  vi.stubGlobal("AudioContext", class { constructor() { return audio; } });
  vi.stubGlobal("performance", { now: () => tick * 1000 / hz });
  vi.stubGlobal("fetch", async (url: string) => {
    if (url.endsWith("audio/manifest.json")) return new Response(list);
    const file = /audio\/opus\/(.*)\.ogg$/.exec(url)?.[1];
    if (!file) return new Response(null, { status: 404 });
    if (file !== "decode-test") {
      asks.push({ file, at: tick });
      await wait(6);
    }
    return new Response(bytes(file));
  });
  expect((await sound.prepare({ deferLoad: true })).state).toBe("ready");
  expect(asks).toEqual([]);
  const times = wordTimesList(LINE.keys(), (id) => sound.lineTiming(id));
  useWordTimes(times);
  useWordlessStarts(times);
  sound.beginLoading();
  while (!sound.stats().loader?.buttonDone && tick < 600) await advance();
  expect(sound.stats().loader?.buttonDone).toBe(true);
  expect(sound.sitDown()).toBe(true);
  const seat = tick;
  const report = (label: string) => {
    for (const at of [0, 31, 1117, 1154]) {
      const clips = asks.filter((a) => a.at - seat <= at);
      const payload = clips.reduce((n, { file }) => n + Buffer.byteLength(bytes(file)), 0);
      const opus = clips.reduce((n, { file }) => n + statSync("public/audio/opus/" + file + ".ogg").size, 0);
      console.log(label, { at, clips: clips.length, payload, opus });
    }
  };
  return { advance, asks, audio, decoded, hz, pending, report, seat };
};
