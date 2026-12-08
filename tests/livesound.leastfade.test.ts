// THE LEAST FADE OF A STOP ROW, AND THE LEAST RISE OF A LOOP'S PLAY ROW (the lead's B3593 (2), 8 December
// 2026), on a made-up AudioContext. A stop row that asks for no fade (fadeTicks 0), as every stop row the
// shop writes does at the time of this row, ended its voice in 0 s: the level stepped from what stood to
// nothing inside one sample. The player takes TUNING.stopFadeSeconds as the least fade of any stop row; a
// longer fade in a row stands as written. Three of the shop's five loop files are over -40 dBFS at the
// sample the player starts a loop on (the print of B3593 (2)), so a loop's play row has the same least rise.
// A play row that is no loop is as before. Each row reads what the player wrote to the voice's own level and
// when it told the source to stop. Nobody here can hear: how a fade or a rise sounds is UNKNOWN.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { SoundEvent, World } from "../src/core/world";
import { createLoader } from "../src/sound/loader";
import { createPlayer } from "../src/sound/player";
import { FakeAudio, type FakeGain, type FakeSource, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";

const hz = config.clock.tickHz;

const make = async () => {
  const site = madeUpSite({ sounds: ["bed.room_tone", "ext.blast", "clip.buzz", "hit.slap"], lines: [], music: [] });
  const audio = new FakeAudio();
  const loader = createLoader({ fetchBytes: (url) => site.fetchBytes(url), decode: (b) => audio.decodeAudioData(b), log: () => {}, now: () => 0 });
  loader.begin();
  for (let i = 0; i < 40; i++) await settle();
  const player = createPlayer({ audio, loader, config, clock: { ...config.clock, faceStepHz: 30 }, guard: false });
  await player.resume();
  const events: SoundEvent[] = [];
  const world = { tick: 1, sound: { events }, hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } }, things: [] } as unknown as World;
  const row = (over: Partial<SoundEvent> & Pick<SoundEvent, "tick" | "id">): SoundEvent => ({ kind: "sound", action: "play", take: 0, key: null, source: "table", at: [0, 0.8, 0], gain: 1, rate: 1, loop: false, offsetTicks: 0, fadeTicks: 0, ...over });
  /** The world comes to this tick, the made-up clock with it, and the player reads the rows. */
  const at = (tick: number) => {
    audio.advance((tick - world.tick) / hz);
    (world as { tick: number }).tick = tick;
    player.sync(world);
  };
  /** The level of a started source: the gain it is connected to first. */
  const levelOf = (source: FakeSource) => (source.outputs[0] as FakeGain).gain;
  return { audio, loader, player, events, row, at, levelOf };
};

describe("a stop row's least fade is TUNING.stopFadeSeconds (B3593 (2)(b))", () => {
  it("a stop row with fadeTicks 0, as the shop writes its loops' stops, ends its voice over stopFadeSeconds and not in 0 s", async () => {
    const { audio, player, events, row, at, levelOf } = await make();
    expect(TUNING.stopFadeSeconds).toBe(0.05);
    events.push(row({ tick: 1, id: "clip.buzz", key: "clippers.buzz", loop: true, source: "clippers" }));
    at(2);
    expect(player.stats().started).toBe(1);
    const source = audio.starts[0];
    const level = levelOf(source);
    events.push(row({ tick: 120, id: "clip.buzz", key: "clippers.buzz", action: "stop", source: "clippers" }));
    at(121);
    const now = audio.currentTime;
    // The source is told to stop when the fade ends, and the level's last line reaches 0 then.
    expect(source.stopped).toBeCloseTo(now + TUNING.stopFadeSeconds, 9);
    const last = level.calls[level.calls.length - 1];
    expect(last.kind).toBe("ramp");
    expect(last.value).toBe(0);
    expect(last.time).toBeCloseTo(now + TUNING.stopFadeSeconds, 9);
    // The line starts now, from the level that stood: nothing is written to 0 at the stop's own instant.
    expect(level.calls.filter((c) => c.kind === "set" && c.time === now && c.value === 0)).toEqual([]);
    expect(player.sounding()).toEqual([]);
  });

  it("a stop row with a fade shorter than stopFadeSeconds (1 tick) is held to stopFadeSeconds", async () => {
    const { audio, events, row, at, levelOf } = await make();
    events.push(row({ tick: 1, id: "ext.blast", key: "ext.blast", loop: true, source: "extinguisher" }));
    at(2);
    const source = audio.starts[0];
    expect(1 / hz).toBeLessThan(TUNING.stopFadeSeconds);
    events.push(row({ tick: 60, id: "ext.blast", key: "ext.blast", action: "stop", source: "extinguisher", fadeTicks: 1 }));
    at(61);
    expect(source.stopped).toBeCloseTo(audio.currentTime + TUNING.stopFadeSeconds, 9);
    const level = levelOf(source);
    expect(level.calls[level.calls.length - 1]).toMatchObject({ kind: "ramp", value: 0 });
    expect(level.calls[level.calls.length - 1].time).toBeCloseTo(audio.currentTime + TUNING.stopFadeSeconds, 9);
  });

  it("a longer fade in a stop row stands as written: 3 ticks (0.05 s) and 18 ticks (0.3 s)", async () => {
    for (const fadeTicks of [3, 18]) {
      const { audio, events, row, at, levelOf } = await make();
      events.push(row({ tick: 1, id: "ext.blast", key: "ext.blast", loop: true, source: "extinguisher" }));
      at(2);
      const source = audio.starts[0];
      events.push(row({ tick: 60, id: "ext.blast", key: "ext.blast", action: "stop", source: "extinguisher", fadeTicks }));
      at(61);
      expect(fadeTicks / hz).toBeGreaterThanOrEqual(TUNING.stopFadeSeconds);
      expect(source.stopped).toBeCloseTo(audio.currentTime + fadeTicks / hz, 9);
      const level = levelOf(source);
      expect(level.calls[level.calls.length - 1].time).toBeCloseTo(audio.currentTime + fadeTicks / hz, 9);
    }
  });
});

describe("a loop's play row has the same least rise (B3593 (2), the second row)", () => {
  it("a loop's play row with fadeTicks 0 comes in over stopFadeSeconds from 0, and not at its full level at once", async () => {
    const { audio, events, row, at, levelOf } = await make();
    events.push(row({ tick: 1, id: "ext.blast", key: "ext.blast", loop: true, source: "extinguisher" }));
    at(2);
    const source = audio.starts[0];
    expect(source.loop).toBe(true);
    const now = audio.currentTime;
    expect(source.started?.when).toBe(now);
    const level = levelOf(source);
    const last = level.calls[level.calls.length - 1];
    expect(last.kind).toBe("ramp");
    expect(last.value).toBeGreaterThan(0);
    expect(last.time).toBeCloseTo(now + TUNING.stopFadeSeconds, 9);
    // Nothing above 0 is written at the start's own instant.
    expect(level.calls.filter((c) => c.kind === "set" && c.value > 0)).toEqual([]);
  });

  it("a longer rise in a loop's play row stands as written (30 ticks, as the beds' rows carry)", async () => {
    const { audio, events, row, at, levelOf } = await make();
    events.push(row({ tick: 1, id: "bed.room_tone", key: "bed.room", loop: true, source: "room", fadeTicks: 30 }));
    at(2);
    const level = levelOf(audio.starts[0]);
    const last = level.calls[level.calls.length - 1];
    expect(last.kind).toBe("ramp");
    expect(last.time).toBeCloseTo(audio.currentTime + 30 / hz, 9);
  });

  it("a play row that is no loop, with fadeTicks 0, starts at its full level at once, as before", async () => {
    const { audio, events, row, at, levelOf } = await make();
    events.push(row({ tick: 1, id: "hit.slap", source: "Sal" }));
    at(2);
    const source = audio.starts[0];
    expect(source.loop).toBe(false);
    const level = levelOf(source);
    expect(level.calls.filter((c) => c.kind === "ramp")).toEqual([]);
    const last = level.calls[level.calls.length - 1];
    expect(last.kind).toBe("set");
    expect(last.value).toBeGreaterThan(0);
    expect(last.time).toBe(audio.currentTime);
  });
});
