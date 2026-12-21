// Real stepTalk rows and player; file availability and AudioContext time are independent.
// No suspension owner, seat changes, rejected wakes or native listening measurements.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createPlayer, type PlayerDeps } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, type FakeGain } from "../../src/sound/testing/fake-audio";
import { stepNight } from "../../src/sound/testing/night";
import { TUNING } from "../../src/sound/tuning";

const clock = clockNumbers(config), hz = clock.tickHz;
const start = 100, ticks = 90, boundary = start + ticks;
const first = "D2.01", next = "D2.02", key = "line:Donnie";
type Mode = "interrupted" | "suspended" | "running" | "held" | "replacement" | "early" | "cut";

async function visit(mode: Mode) {
  const audio = new FakeAudio();
  const files = new Map([first, next].map(id =>
    [id, new FakeBuffer(1, ticks * audio.sampleRate / hz, audio.sampleRate)]));
  let ready = mode !== "held";
  const loader: PlayerDeps["loader"] = {
    pieces: id => files.has(id) ? [{ file: id, seconds: ticks / hz, loop: null, lufs: -23 }] : [],
    fileState: id => !files.has(id) ? "absent" : ready ? "loaded" : "fetched",
    buffer: id => ready ? files.get(id) : undefined, want() {}, release() {},
  };
  const player = createPlayer({ audio, loader, config, clock, guard: false });
  await player.resume();
  const gains = [player.buses.effects, player.room.feeds.effects].map(n => (n as FakeGain).gain);
  const line = (tick: number, lineId: string) => ({ tick, lineId, speaker: "Donnie" as const, ticks });
  const replacement = mode === "replacement";
  const world = stepNight(16812, "live", mode === "early" ? boundary - 1 : boundary, {
    quietTable: true, lines: [{ ...line(start, first), ...(mode === "cut" ? { cut: boundary - 1 } : {}) },
      ...(replacement ? [line(boundary, next)] : [])],
    afterTick(w, tick) {
      if (tick < start) return;
      if (tick <= start + 15) audio.currentTime = 1 + (tick - start) / hz;
      if (tick === start + 10) ready = true;
      if (tick === start + 15) audio.state = mode === "running" ? "running" :
        mode === "suspended" ? "suspended" : "interrupted";
      // Draw the completed step. Keep the very same log across all frames.
      if (mode !== "cut" || tick !== boundary - 1) player.sync({ ...w, tick: tick + 1 });
      if (tick === boundary - 1) {
        expect(audio.starts).toHaveLength(1);
        const old = audio.starts[0];
        expect(old.buffer).toBe(files.get(first));
        expect(old.started).toEqual({ when: 1 + (mode === "held" ? 10 / hz : 0), offset: 0 });
        expect(old.stopped).toBeNull();
        expect(old.reaches(audio.destination)).toBe(true);
        for (const gain of gains) expect(gain.value).toBeCloseTo(10 ** (-config.mix.voiceOverRestMinDb / 20), 9);
      }
    },
  });
  const rows = world.sound.events.filter(r => r.kind === "line");
  expect(rows.map(r => [r.action, r.tick, r.key, r.id])).toEqual([
    ["play", start, key, first], ...(replacement ? [["play", boundary, key, next]] : []),
    ...(mode === "cut" ? [["stop", boundary - 1, key, first]] : []),
  ]);
  const old = audio.starts[0], at = audio.currentTime;
  const back = () => {
    audio.state = "running"; // external recovery, before the next draw
    audio.advance(.01);
    player.sync({ ...world, tick: world.tick + 1 });
  };
  return { audio, player, old, at, back, gains, files, rows };
}

it("keeps the explicit fade when a cut and natural boundary share a draw", async () => {
  const { old, audio, at, rows } = await visit("cut");
  expect(old.stopped).toBe(at + Math.max(rows[1].fadeTicks / hz, TUNING.stopFadeSeconds));
  expect(old.reaches(audio.destination)).toBe(true);
});

it("retires natural speech at the decoded boundary before external recovery, releasing both duck paths", async () => {
  const { audio, player, old, at, back, gains } = await visit("interrupted");
  console.info({ state: audio.state, at, boundary, stopped: old.stopped, routed: old.reaches(audio.destination),
    keys: player.sounding(), dryWet: gains.map(g => g.calls.at(-1)) });
  expect(audio.state).toBe("interrupted");
  expect.soft(old.stopped).toBe(at);
  expect.soft(old.reaches(audio.destination)).toBe(false);
  expect.soft(player.sounding()).not.toContain(key);
  for (const g of gains) expect.soft(g.calls.at(-1)).toEqual({ kind: "ramp", value: 1, time: at + TUNING.duckSeconds });
  back();
  expect(audio.starts).toHaveLength(1);
  expect.soft(old.reaches(audio.destination)).toBe(false);
  expect(audio.resumes).toBe(1);
});

it("retires only the expired occurrence when a fresh play takes the same key on its boundary", async () => {
  const { audio, player, old, at, back, gains, files } = await visit("replacement");
  expect.soft(old.stopped).toBe(at);
  expect.soft(old.reaches(audio.destination)).toBe(false);
  const fresh = audio.starts[1];
  expect(fresh.buffer).toBe(files.get(next));
  expect(fresh.started).toEqual({ when: at, offset: 0 });
  back();
  expect(audio.starts).toHaveLength(2);
  expect(fresh.stopped).toBeNull();
  expect(fresh.reaches(audio.destination)).toBe(true);
  expect(player.sounding()).toContain(key);
  for (const g of gains) expect(g.value).toBeLessThan(1);
});

for (const mode of ["held", "suspended", "running", "early"] as const) {
  it("keeps the original source: " + mode, async () => {
    const { old, audio, back, player } = await visit(mode);
    expect(old.stopped).toBeNull();
    back();
    expect(audio.starts).toHaveLength(1);
    expect(old.reaches(audio.destination)).toBe(true);
    expect(player.sounding()).toContain(key);
  });
}
