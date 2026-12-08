// THE LEAST FADE OF A STOP ROW, AND THE LEAST RISE OF A LOOP'S PLAY ROW (the lead's B3593 (2), 8 December
// 2026), on a made-up AudioContext. A stop row that asks for no fade (fadeTicks 0), as every stop row the
// shop writes does at the time of this row, ended its voice in 0 s: the level stepped from what stood to
// nothing inside one sample. The player takes TUNING.stopFadeSeconds as the least fade of any stop row; a
// longer fade in a row stands as written. Three of the shop's five loop files are over -40 dBFS at the
// sample the player starts a loop on (the print of B3593 (2)), so a loop's play row has the same least rise.
// A play row that is no loop is as before. Each row reads what the player wrote to the voice's own level and
// when it told the source to stop. Nobody here can hear: how a fade or a rise sounds is UNKNOWN.
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { mixTake } from "../tools/mix.mjs";
// @ts-expect-error plain JavaScript helper command
import { RATE } from "../tools/lib/mixer.mjs";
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

// THE CLIP TOOL'S MIXER AND THE PAGE (the lead's B3613 (3), 8 December 2026): "a clip and the page differ at a
// loop's start and stop. A row red first in your file that reads both numbers from the two files." "the mixer
// reads the one number the player reads." The page's two numbers are read off the player (what it writes to a
// loop's level at its start and at its stop row, both with fadeTicks 0). The mixer's two are read off a mix of
// the same two rows, made as a clip is made (mixTake of tools/mix.mjs, from the shipped file): the rise against
// the same row with a rise of one second, the fall as the last sample that is not 0.
describe("a clip's mix and the page: a loop comes in, and a stopped key goes out, over the one number (B3613 (3))", () => {
  const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
  const cfg = JSON.parse(readFileSync(join(repo, "config", "showcase.json"), "utf8"));
  const tickHz = 60;
  const perTick = RATE / tickHz;
  const PLAY = 30;
  const STOP = 150;
  const TICKS = 240;
  const loop = (over: object) => ({ tick: PLAY, id: "ext.blast", kind: "sound", action: "play", key: "ext.blast", loop: true, at: null, source: "extinguisher", gain: 1, take: 0, rate: 1, offsetTicks: 0, fadeTicks: 0, ...over });
  const mixOf = (events: object[]): Float32Array => mixTake({ format: "vr-poker-take", clock: { tickHz }, ticks: TICKS, events }, cfg, { base: repo, shipped: true, reverb: false, duck: false }).left;

  /** The page: seconds of the rise of a loop's play row and of the fall at its stop row, both with fadeTicks 0. */
  const pageSeconds = async () => {
    const { audio, events, row, at, levelOf } = await make();
    events.push(row({ tick: 1, id: "ext.blast", key: "ext.blast", loop: true, source: "extinguisher" }));
    at(2);
    const level = levelOf(audio.starts[0]);
    const rise = level.calls[level.calls.length - 1].time - audio.currentTime;
    events.push(row({ tick: 120, id: "ext.blast", key: "ext.blast", action: "stop", source: "extinguisher" }));
    at(121);
    const fall = level.calls[level.calls.length - 1].time - audio.currentTime;
    return { rise, fall };
  };

  it("the rise and the fall of a loop with fadeTicks 0 are the same seconds in a clip's mix as on the page", async () => {
    const page = await pageSeconds();
    expect(page.rise).toBeCloseTo(TUNING.stopFadeSeconds, 9);
    expect(page.fall).toBeCloseTo(TUNING.stopFadeSeconds, 9);

    // The fall: the row stopped on tick STOP with fadeTicks 0. The last sample that is not 0 ends the fall.
    const stopped = mixOf([loop({}), { tick: STOP, id: "ext.blast", kind: "sound", action: "stop", key: "ext.blast", fadeTicks: 0 }]);
    let last = stopped.length - 1;
    while (last > 0 && stopped[last] === 0) last--;
    const mixFall = (last + 1 - STOP * perTick) / RATE;

    // The rise: against the same row with a rise of one second. Their ratio times the time since the start
    // climbs in a straight line while the short rise lasts, and stands still after it.
    const short = mixOf([loop({})]);
    const long = mixOf([loop({ fadeTicks: tickHz })]);
    const from = PLAY * perTick;
    const shape = (k: number) => (Math.abs(long[from + k]) > 1e-5 ? (short[from + k] / long[from + k]) * k : NaN);
    const flat: number[] = [];
    for (let k = Math.round(0.3 * RATE); k < Math.round(0.6 * RATE); k++) if (!Number.isNaN(shape(k))) flat.push(shape(k));
    flat.sort((a, b) => a - b);
    const plateau = flat[Math.floor(flat.length / 2)];
    let knee = 1;
    while (knee < 0.3 * RATE && !(shape(knee) >= 0.995 * plateau)) knee++;
    const mixRise = knee / RATE;

    // Both to within a thousandth of a second.
    expect.soft(Math.abs(mixFall - page.fall), `the fall: a clip's mix ${mixFall.toFixed(4)} s, the page ${page.fall.toFixed(4)} s`).toBeLessThan(0.001);
    expect.soft(Math.abs(mixRise - page.rise), `the rise: a clip's mix ${mixRise.toFixed(4)} s, the page ${page.rise.toFixed(4)} s`).toBeLessThan(0.001);
  }, 120_000);
});

describe("every caller of the clip tool's mixer hands it the player's least fade (B3621 (2))", () => {
  // The lead's B3621 (2), 8 December 2026: "A clip made by any of them is a claim about what the page plays, and
  // Brandon listens to those clips. One row red first that walks every caller of renderMix and fails on a caller
  // that hands no leastFadeSeconds". The walk reads the source of every program under tools/, src/ and pipeline/
  // (the scratch folder left out: nothing there makes a clip), finds each call of renderMix by its opening
  // "renderMix({", takes the call's own braces, and asks for `...leastFadeArgs()` inside them: leastFadeArgs of
  // tools/mix.mjs is the one place that reads TUNING.stopFadeSeconds for the mixer.
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const walk = (dir: string): string[] =>
    readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) => {
      const at = `${dir}/${e.name}`;
      if (e.isDirectory()) return e.name === "node_modules" || at === "pipeline/sound/scratch" ? [] : walk(at);
      return /\.(mjs|js|ts)$/.test(e.name) ? [at] : [];
    });
  /** The calls of renderMix in one file: { file, line, args }, `args` the text from the call's "{" to its "}". */
  const callsIn = (file: string) => {
    const text = readFileSync(join(root, file), "utf8");
    const out: { file: string; line: number; args: string }[] = [];
    for (const m of text.matchAll(/\brenderMix\(\s*\{/g)) {
      const from = m.index + m[0].length - 1;
      let depth = 0;
      let to = from;
      for (; to < text.length; to++) {
        if (text[to] === "{") depth++;
        else if (text[to] === "}" && --depth === 0) break;
      }
      out.push({ file, line: text.slice(0, m.index).split("\n").length, args: text.slice(from, to + 1) });
    }
    return out;
  };
  const calls = ["tools", "src", "pipeline"].flatMap(walk).flatMap(callsIn);

  it("the walk finds the callers there are: the mix of a take, the sampler, the places, the talk's review, the room's click", () => {
    const files = [...new Set(calls.map((c) => c.file))].sort();
    expect(files).toEqual(["tools/mix.mjs", "tools/places.mjs", "tools/sampler.mjs", "tools/talkreview.mjs"]);
    expect(calls.length).toBe(6);
  });

  it("no caller of renderMix hands no least fade", () => {
    const without = calls.filter((c) => !c.args.includes("...leastFadeArgs()")).map((c) => `${c.file}:${c.line}`);
    expect(without, `callers of renderMix that hand no leastFadeSeconds: ${without.join(", ")}`).toEqual([]);
  });

  it("the radio's sampler has no call of its own: it mixes through mixTake, which hands the number", () => {
    const text = readFileSync(join(root, "tools/radiosampler.mjs"), "utf8");
    expect(text).not.toMatch(/\brenderMix\(/);
    expect(text).toMatch(/\bmixTake\(/);
  });
});
