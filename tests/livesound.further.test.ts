// FURTHER DOWN UNDER A VOICE (the lead's B8650, Dec 16, 2026: "Add the extinguisher tail to voice ducking if it
// can meet +10 dB with no clipping, measured before/after, also separate no-voice case. Do not change lines or
// let the effect delay gameplay.").
//
// MEASURED before, on the Phase 7 take of seed 1987: Sal's G4.22 begins 45 ticks after the extinguisher's release
// (ext.end, 1.48 s, as loud as its file, in the player's own hand). The release was already turned down with the
// table's other sounds by mix.voiceOverRestMinDb, and the line still stood 8.89 dB over everything else over its
// whole length, 6.51 dB when laid on the release's own tick. Without ext.end it stands 16.62 dB over.
// THE RULE: a plain sound with a number in TUNING.duckFurtherDb stands that many dB further down than the others
// while a voice sounds. With no voice sounding it is as it was; nothing is delayed; no tick of the night moves.
// This file is the live player's side, on the made-up graph. The mixer's side: tests/tools.duckfurther.test.ts.
// Nobody in the build can hear: these are numbers.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { addSound, type FrameInfo } from "../src/core/world";
import { BED_IDS, SOUND } from "../src/sound/book";
import { busOf, createSound } from "../src/sound/index";
import { furtherUnderVoiceDb, turnedDownUnderVoice } from "../src/sound/levels";
import { FakeAudio, FakeGain, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite, stepNight } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";

const hz = config.clock.tickHz;
const live: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: true };
const dbOf = (gain: number) => 20 * Math.log10(Math.max(gain, 1e-9));
const FURTHER = TUNING.duckFurtherDb["ext.end"] as number;
const DUCK = config.mix.voiceOverRestMinDb;

/** The made-up line: its row in LINE_TICK, its file LINE_SECONDS long. A made-up one-shot is 0.4 s (24 ticks). */
const LINE_TICK = 100;
const LINE_SECONDS = 1.5;
const LINE_END = LINE_TICK + Math.round(LINE_SECONDS * hz);
const TICKS = 260;
/** The release's rows: before the line and into it; begun under it; under its end; with no voice near. */
const RELEASES = { into: 95, under: 130, out: LINE_END - 5, alone: 230 } as const;

/** The gain of a made-up param over time, from the calls the player made on it: held values and straight ramps. */
const gainOverTime = (calls: readonly { kind: string; value: number; time: number }[], first: number) => {
  const steps: { from: number; to: number; a: number; b: number }[] = [];
  let value = first;
  let at = 0;
  for (const c of calls) {
    if (c.kind === "cancel") continue;
    steps.push({ from: at, to: c.time, a: value, b: c.kind === "set" ? value : c.value });
    value = c.value;
    at = c.time;
  }
  return {
    at(seconds: number): number {
      for (const s of steps) if (seconds >= s.from && seconds < s.to) return s.to === s.from ? s.b : s.a + ((s.b - s.a) * (seconds - s.from)) / (s.to - s.from);
      return value;
    },
    ramps: steps.filter((s) => s.a !== s.b).map((s) => ({ fromSeconds: s.from, seconds: s.to - s.from, to: s.b })),
  };
};

/** One night on the made-up graph: the release at the ticks asked, a card dealt beside each, a line or none. */
const liveNight = async (withLine: boolean) => {
  const site = madeUpSite({ lineSeconds: LINE_SECONDS, sounds: ["bed.room_tone", "bed.fan_motor", "bed.neon", "bed.street", "bed.radio_static", "fan.tick", "cards.deal", "money.push", "ext.end"] });
  const audio = new FakeAudio();
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
  await sound.prepare();
  await sound.parts().loader?.idle();
  sound.sitDown();
  await settle();
  const player = sound.parts().player!;
  const effects = (player.buses as unknown as Record<string, FakeGain>).effects;
  const startedAt = audio.currentTime;
  const busBefore = effects.gain.calls.length;
  const busFirst = effects.gain.value;
  /** Each release's own gain, by the tick its row was written in, as it was first seen. */
  const seen = new Map<number, { gain: FakeGain; first: number; firstAt: number; furtherDb: number }>();
  const others: string[] = [];
  const atTick = Object.values(RELEASES) as number[];
  let last = -1;
  stepNight(1987, "live", TICKS, {
    system: sound.system,
    quietTable: true,
    lines: withLine ? [{ tick: LINE_TICK, speaker: "Sal", lineId: "A1.01", ticks: Math.round(LINE_SECONDS * hz) }] : [],
    afterTick(w, tick) {
      if (atTick.includes(tick)) {
        addSound(w, { id: "ext.end", kind: "sound", at: [0.13, 0.96, 0.3], source: "extinguisher" });
        addSound(w, { id: "cards.deal", kind: "sound", at: [0.1, 0.9, 0.2], source: "hand:right" });
        last = tick;
      }
      audio.advance(1 / hz);
      sound.system.draw?.(w, { ...live, tick });
      for (const f of player.further()) {
        others.push(f.id);
        const g = f.gain as unknown as FakeGain;
        if (last >= 0 && ![...seen.values()].some((s) => s.gain === g)) seen.set(last, { gain: g, first: g.gain.calls.length ? g.gain.calls[0]!.value : g.gain.value, firstAt: audio.currentTime - startedAt, furtherDb: f.furtherDb });
      }
    },
  });
  const own = (tick: number) => {
    const s = seen.get(tick)!;
    return { ...s, over: gainOverTime(s.gain.gain.calls.map((c) => ({ ...c, time: c.time - startedAt })), s.first) };
  };
  return { bus: gainOverTime(effects.gain.calls.slice(busBefore).map((c) => ({ ...c, time: c.time - startedAt })), busFirst), own, seen, ids: [...new Set(others)] };
};

describe("which sounds stand further down under a voice (B8650): one rule, furtherUnderVoiceDb of src/sound/levels.ts", () => {
  it("names the extinguisher's release by TUNING.duckFurtherDb and no other row; every id there is a plain sound of the list", () => {
    expect(FURTHER).toBeGreaterThan(0);
    expect(furtherUnderVoiceDb({ id: "ext.end", kind: "sound" }, BED_IDS, TUNING.duckFurtherDb)).toBe(FURTHER);
    for (const row of [{ id: "ext.blast", kind: "sound" }, { id: "ext.start", kind: "sound" }, { id: "cards.deal", kind: "sound" }, { id: "bed.room_tone", kind: "sound" }, { id: "tape.hiss", kind: "sound" }, { id: config.music.radio[0]!.id, kind: "music" }, { id: "A1.01", kind: "line" }])
      expect(furtherUnderVoiceDb(row, BED_IDS, TUNING.duckFurtherDb), row.id).toBe(0);
    // a number is of a row that is turned at all: a voice, a bed or the radio under such an id gets none
    expect(furtherUnderVoiceDb({ id: "ext.end", kind: "line" }, BED_IDS, TUNING.duckFurtherDb)).toBe(0);
    expect(furtherUnderVoiceDb({ id: "ext.end", kind: "sound" }, BED_IDS, {})).toBe(0);
    expect(furtherUnderVoiceDb({ id: "ext.end", kind: "sound" }, BED_IDS, { "ext.end": -3 })).toBe(0);
    expect(furtherUnderVoiceDb({ id: "toString", kind: "sound" }, BED_IDS, TUNING.duckFurtherDb)).toBe(0);
    for (const [id, db] of Object.entries(TUNING.duckFurtherDb)) {
      expect(SOUND.has(id), `${id} is a sound of the list`).toBe(true);
      expect(turnedDownUnderVoice({ id, kind: "sound" }, BED_IDS), `${id} is turned under a voice`).toBe(true);
      expect(busOf({ id, kind: "sound" }), id).toBe("effects");
      expect(db).toBeGreaterThan(0);
    }
  });
});

describe("the extinguisher's release under a line, in the live player (B8650)", () => {
  it("stands at its own level before the line, the further dB down 0.2 s into it with the table's turn on top, and is back after it", async () => {
    const { bus, own, seen, ids } = await liveNight(true);
    expect(ids).toEqual(["ext.end"]); // the card dealt beside it has no gain of this kind
    expect([...seen.keys()].sort((a, b) => a - b)).toEqual(Object.values(RELEASES));
    const into = own(RELEASES.into);
    expect(into.furtherDb).toBe(FURTHER);
    // begun with no voice sounding: at 1
    expect(into.first).toBe(1);
    expect(dbOf(into.over.at(LINE_TICK / hz - 0.02))).toBeCloseTo(0, 6);
    // 0.2 s into the line: its own gain the further dB down, the table's bus mix.voiceOverRestMinDb: the two together
    const inside = LINE_TICK / hz + 0.2;
    expect(dbOf(into.over.at(inside))).toBeCloseTo(-FURTHER, 6);
    expect(dbOf(bus.at(inside))).toBeCloseTo(-DUCK, 6);
    expect(dbOf(into.over.at(inside) * bus.at(inside))).toBeCloseTo(-(DUCK + FURTHER), 6);
    // down over TUNING.duckSeconds, from the same frame as the table's turn
    expect(into.over.ramps.length).toBe(1);
    expect(into.over.ramps[0]!.seconds).toBeCloseTo(TUNING.duckSeconds, 9);
    expect(into.over.ramps[0]!.fromSeconds).toBeCloseTo(bus.ramps[0]!.fromSeconds, 9);
    // begun while the line sounds: down from its first sample, no ramp of its own
    const under = own(RELEASES.under);
    expect(dbOf(under.first)).toBeCloseTo(-FURTHER, 6);
    expect(under.over.ramps).toEqual([]);
    // sounding as the line ends: back up over TUNING.duckSeconds with the table's turn
    const out = own(RELEASES.out);
    expect(dbOf(out.first)).toBeCloseTo(-FURTHER, 6);
    expect(out.over.ramps.length).toBe(1);
    expect(out.over.ramps[0]!.to).toBe(1);
    expect(out.over.ramps[0]!.seconds).toBeCloseTo(TUNING.duckSeconds, 9);
    expect(out.over.ramps[0]!.fromSeconds).toBeCloseTo(bus.ramps[1]!.fromSeconds, 9);
    // begun after the line: at 1 again, never turned
    const alone = own(RELEASES.alone);
    expect(alone.first).toBe(1);
    expect(alone.over.ramps).toEqual([]);
    console.log(`Further under a voice, the live player, MEASURED on the made-up graph: the line's row in tick ${LINE_TICK}, its file ${LINE_SECONDS} s; ext.end begun at tick ${RELEASES.into} stands ${dbOf(into.over.at(LINE_TICK / hz - 0.02)).toFixed(2)} dB before the line and ${dbOf(into.over.at(inside)).toFixed(2)} dB 0.2 s into it by its own gain, ${dbOf(into.over.at(inside) * bus.at(inside)).toFixed(2)} dB with the table's turn (the other plain sounds ${dbOf(bus.at(inside)).toFixed(2)} dB); begun under the line (tick ${RELEASES.under}) it starts at ${dbOf(under.first).toFixed(2)} dB; sounding at the line's end (tick ${RELEASES.out}) it comes back over ${out.over.ramps[0]!.seconds.toFixed(3)} s; begun after it (tick ${RELEASES.alone}) ${dbOf(alone.first).toFixed(2)} dB.`);
  });

  it("THE NO-VOICE CASE: with no line in the night the release is never turned, by its own gain or by the table's", async () => {
    const { bus, own, seen } = await liveNight(false);
    expect(seen.size).toBe(Object.values(RELEASES).length);
    expect(bus.ramps).toEqual([]);
    for (const tick of Object.values(RELEASES)) {
      const o = own(tick);
      expect(o.first, `begun at tick ${tick}`).toBe(1);
      expect(o.over.ramps, `begun at tick ${tick}`).toEqual([]);
      for (let s = 0; s < TICKS / hz; s += 0.05) expect(o.over.at(s)).toBe(1);
    }
    console.log(`Further under a voice, the no-voice case, MEASURED on the made-up graph: ${seen.size} releases in a night with no line, each at 0.00 dB by its own gain from its first sample to its last, 0 ramps; the table's bus 0 ramps.`);
  });
});
