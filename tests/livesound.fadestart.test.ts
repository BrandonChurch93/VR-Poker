// WHERE A FADE'S LINE STARTS (the manager's call 193, M104, 2 December 2026), on a made-up AudioContext.
// The line starts at the moment the fade begins, from the level standing at that moment, whether or not an
// earlier ramp is still running, on both roads of `ramp()` in src/sound/player.ts: the road with
// `cancelAndHoldAtTime` (the build's own browser has it) and the road without it. Nobody here can hear, and
// no test says how a fade sounds: each reads what the player wrote to the master's level, and when.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createPlayer } from "../src/sound/player";
import { FakeAudio, FakeParam, type FakeGain } from "../src/sound/testing/fake-audio";
import { TUNING } from "../src/sound/tuning";

const loader = { pieces: () => [], buffer: () => undefined, want: () => {}, release: () => {}, fileState: () => "absent" } as never;
type Held = FakeParam & { cancelAndHoldAtTime?: (time: number) => void; holds?: number[] };
/** The made-up audio is given `cancelAndHoldAtTime`: it writes down each time it was asked to hold. */
const giveHold = () => {
  (FakeParam.prototype as Held).cancelAndHoldAtTime = function (this: Held, time: number) {
    (this.holds ??= []).push(time);
  };
};
afterEach(() => {
  delete (FakeParam.prototype as Held).cancelAndHoldAtTime;
});

const roads: [string, boolean][] = [
  ["the road with cancelAndHoldAtTime", true],
  ["the road without cancelAndHoldAtTime", false],
];

describe("a fade's line starts when the fade begins, from the level standing then (call 193)", () => {
  for (const [name, hold] of roads) {
    it(`${name}: the stand-up after 160 s starts its line at the stand-up, from the master's own level`, async () => {
      if (hold) giveHold();
      const audio = new FakeAudio();
      const player = createPlayer({ audio, loader, config, clock: clockNumbers(config), guard: false });
      const master = (player.master as FakeGain).gain as Held;
      await player.resume();
      audio.advance(160);
      const from = master.calls.length;
      player.standUp();
      const wrote = master.calls.slice(from);
      // No earlier ramp runs: the level standing is the master's level, and the line starts there, now.
      const sets = wrote.filter((c) => c.kind === "set");
      const ramps = wrote.filter((c) => c.kind === "ramp");
      expect(sets).toEqual([{ kind: "set", value: player.masterLevel, time: 160 }]);
      expect(ramps).toEqual([{ kind: "ramp", value: 0, time: 160 + TUNING.stopFadeSeconds }]);
      // The start is written before the line, and after what clears the plan.
      expect(wrote.indexOf(sets[0])).toBeLessThan(wrote.indexOf(ramps[0]));
      if (hold) {
        expect(master.holds).toEqual([0, 160]);
        expect(wrote.some((c) => c.kind === "cancel")).toBe(false);
      } else {
        expect(master.holds).toBeUndefined();
        expect(wrote[0]).toMatchObject({ kind: "cancel", time: 160 });
      }
      // The stand-up's length is the tuning's number, unchanged: 0.05 s.
      expect(TUNING.stopFadeSeconds).toBe(0.05);
    });

    it(`${name}: a stand-up while the master still opens starts from the level standing then, not from the opening's end`, async () => {
      if (hold) giveHold();
      const audio = new FakeAudio();
      const player = createPlayer({ audio, loader, config, clock: clockNumbers(config), guard: false });
      const master = (player.master as FakeGain).gain as Held;
      await player.resume();
      // A quarter of the way through the opening (0 to the master's level over bedFadeSeconds).
      const at = TUNING.bedFadeSeconds / 4;
      audio.advance(at);
      const from = master.calls.length;
      player.standUp();
      const wrote = master.calls.slice(from);
      const sets = wrote.filter((c) => c.kind === "set");
      expect(sets.length).toBe(1);
      expect(sets[0].time).toBe(at);
      expect(sets[0].value).toBeCloseTo(player.masterLevel / 4, 12);
      expect(wrote[wrote.length - 1]).toEqual({ kind: "ramp", value: 0, time: at + TUNING.stopFadeSeconds });
      // And a press after it opens again from nothing: the stand-up's line had ended.
      audio.advance(1);
      const again = master.calls.length;
      await player.resume();
      const opened = master.calls.slice(again).filter((c) => c.kind === "set");
      expect(opened).toEqual([{ kind: "set", value: 0, time: at + 1 }]);
    });
  }
});
