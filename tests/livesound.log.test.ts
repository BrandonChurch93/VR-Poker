// The event log is the one truth of the sound (kit/12-SOUND.md, section 8): the same night gives the
// same log twice, in live play and in capture alike, and the piece and the level follow what the
// thing did. Ticks are stepped here; nothing waits on a clock.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { bedGain } from "../src/scenes/room/index";
import { SOUND } from "../src/sound/book";
import { trimGainOf } from "../src/sound/levels";
import { forceOfSpeed, gainOfForce, indexOf, isSounding, pieceOfForce, quiet, rankedOf, sounding } from "../src/sound/log";
import { radioAt, radioGapSeconds, radioRound } from "../src/sound/radio";
import { lineKey, RADIO_KEY, STATIC_KEY } from "../src/sound/system";
import { ctxOf, stepNight } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";

const TICKS = 1800;
const LINES = [
  { tick: 100, speaker: "Sal" as const, lineId: "A1.01", ticks: 90 },
  { tick: 400, speaker: "Vince" as const, lineId: "A1.02", ticks: 200, cut: 460 },
  { tick: 700, speaker: "Sal" as const, lineId: "D2.01", ticks: 300 },
  { tick: 760, speaker: "Sal" as const, lineId: "A1.01", ticks: 90 },
];

describe("the event log", () => {
  it("is the same for the same night, twice over", () => {
    const one = stepNight(1987, "capture", TICKS, { lines: LINES });
    const two = stepNight(1987, "capture", TICKS, { lines: LINES });
    expect(one.sound.events.length).toBeGreaterThan(100);
    expect(JSON.stringify(two.sound.events)).toBe(JSON.stringify(one.sound.events));
  });
  it("is the same in live play as in capture", () => {
    const capture = stepNight(1987, "capture", TICKS, { lines: LINES });
    const live = stepNight(1987, "live", TICKS, { lines: LINES });
    expect(JSON.stringify(live.sound.events)).toBe(JSON.stringify(capture.sound.events));
  });
  it("differs for another seed", () => {
    const one = stepNight(1987, "capture", TICKS);
    const other = stepNight(1988, "capture", TICKS);
    expect(JSON.stringify(other.sound.events)).not.toBe(JSON.stringify(one.sound.events));
  });
  it("holds a tick, an id, a piece, a place and a level in every row, in the order of the ticks", () => {
    const { sound } = stepNight(1987, "capture", TICKS, { lines: LINES });
    let before = 0;
    for (const e of sound.events) {
      expect(e.tick).toBeGreaterThanOrEqual(before);
      before = e.tick;
      expect(e.id).not.toBe("");
      expect(Number.isInteger(e.take)).toBe(true);
      expect(e.gain).toBeGreaterThanOrEqual(0);
      expect(e.gain).toBeLessThanOrEqual(1);
      if (e.action === "play" && e.id !== "bed.room_tone") expect(e.at).not.toBeNull();
    }
    // The room tone is everywhere: it has no place.
    expect(sound.events.find((e) => e.id === "bed.room_tone")?.at).toBeNull();
  });
  it("starts the beds on the first tick and never starts one twice", () => {
    const { sound } = stepNight(1987, "capture", TICKS);
    for (const id of ["bed.room_tone", "bed.fan_motor", "bed.neon", "bed.street"]) {
      const plays = sound.events.filter((e) => e.id === id && e.action === "play");
      expect(plays.map((e) => [e.tick, e.loop, e.key])).toEqual([[0, true, id]]);
    }
  });
  it("ticks the fan once on every turn", () => {
    const { sound } = stepNight(1987, "capture", TICKS, { quietTable: true });
    const turns = Math.floor((4 * TICKS) / config.clock.tickHz / (Math.PI * 2));
    expect(sound.events.filter((e) => e.id === "fan.tick").length).toBe(turns);
  });
  it("makes the neon louder when the lamp goes off", () => {
    const { sound } = stepNight(1987, "capture", TICKS);
    const sets = sound.events.filter((e) => e.id === "bed.neon" && e.action === "set");
    // Both levels hold the neon's trim of config mix.trimDb (M58): the hum still rises, from its new level.
    const trim = trimGainOf("bed.neon", config.mix);
    expect(sets.map((e) => [e.tick, e.gain])).toEqual([[TICKS / 2, trim]]);
    expect(sound.events.find((e) => e.id === "bed.neon" && e.action === "play")?.gain).toBe(Math.round(bedGain("bed.neon", { lamp: { ...emptyWorld(config, 1987, "capture").room.lamp, level: 1 } }) * trim * 1e6) / 1e6);
  });
});

describe("the piece and the level", () => {
  it("follow the force: a harder event is louder, and takes a higher piece", () => {
    expect(gainOfForce(0)).toBeCloseTo(TUNING.softestGain, 9);
    expect(gainOfForce(1)).toBe(1);
    for (let f = 0; f < 1; f += 0.05) expect(gainOfForce(f + 0.05)).toBeGreaterThan(gainOfForce(f));
    const ranked = [0, 1, 2, 3, 4];
    const mean = (force: number) => {
      const draw = ctxOf(5).random.stream("test.pieces");
      let sum = 0;
      for (let i = 0; i < 400; i++) sum += pieceOfForce(ranked, force, undefined, () => draw.next());
      return sum / 400;
    };
    expect(mean(0.1)).toBeLessThan(mean(0.5));
    expect(mean(0.5)).toBeLessThan(mean(0.9));
  });
  it("follow the speed: faster is more force, up to the full force of that sound", () => {
    expect(forceOfSpeed("cards.deal", 0)).toBe(0);
    expect(forceOfSpeed("cards.deal", 0.3)).toBeLessThan(forceOfSpeed("cards.deal", 0.6));
    expect(forceOfSpeed("cards.deal", TUNING.speedAtFullForce.cards)).toBe(1);
    expect(forceOfSpeed("cards.deal", 99)).toBe(1);
  });
  it("are written into the log: soft and hard deals differ in level and in piece", () => {
    const ctx = ctxOf(1987);
    const world = emptyWorld(config, 1987, "capture");
    const soft: number[] = [];
    const hard: number[] = [];
    const softPieces: number[] = [];
    const hardPieces: number[] = [];
    for (let i = 0; i < 200; i++) {
      world.tick = i + 1;
      const a = sounding(world, ctx, { id: "cards.deal", speed: 0.1 });
      const b = sounding(world, ctx, { id: "glass.down_felt", speed: 1.4 });
      soft.push(a?.gain ?? -1);
      hard.push(b?.gain ?? -1);
      softPieces.push(a?.take ?? -1);
      hardPieces.push(b?.take ?? -1);
    }
    const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
    expect(Math.max(...soft)).toBeLessThan(Math.min(...hard));
    // The piece follows the force by its PLACE in the order from soft to hard, not by its number: the
    // order is by the listed peak (src/sound/ranked.json; M52, step 1), so piece 4 may be softer than piece 1.
    const place = (id: string, pieces: number[]) => pieces.map((p) => rankedOf(id).indexOf(p));
    expect(Math.min(...place("cards.deal", softPieces), ...place("glass.down_felt", hardPieces))).toBeGreaterThanOrEqual(0);
    expect(mean(place("cards.deal", softPieces))).toBeLessThan(mean(place("glass.down_felt", hardPieces)));
    // Nothing plays at one fixed loudness every time.
    expect(new Set(soft).size).toBeGreaterThan(50);
    // Every piece named is one the list holds.
    expect(Math.max(...softPieces)).toBeLessThan(SOUND.get("cards.deal")?.pieces ?? 0);
    expect(Math.min(...softPieces, ...hardPieces)).toBeGreaterThanOrEqual(0);
  });
  it("never give the same piece twice running where the sound has more than one", () => {
    const { sound } = stepNight(1987, "capture", 6000);
    for (const id of ["cards.deal", "money.push", "fan.tick"]) {
      const takes = sound.events.filter((e) => e.id === id).map((e) => e.take);
      expect(takes.length).toBeGreaterThan(10);
      for (let i = 1; i < takes.length; i++) expect(takes[i], `${id} row ${i}`).not.toBe(takes[i - 1]);
    }
  });
  it("leave out an id that is not on the list, and say so", () => {
    const ctx = ctxOf(1);
    const world = emptyWorld(config, 1, "capture");
    expect(sounding(world, ctx, { id: "not.a.sound" })).toBeNull();
    expect(world.sound.events).toEqual([]);
  });
  it("keep a loop under its key until it is made quiet", () => {
    const ctx = ctxOf(1);
    const world = emptyWorld(config, 1, "capture");
    world.tick = 5;
    const row = sounding(world, ctx, { id: "pour.stream", source: "hand:right", force: 0.5 });
    expect(row?.loop).toBe(true);
    expect(isSounding(world, "pour.stream")).toBe(true);
    world.tick = 50;
    expect(quiet(world, ctx, "pour.stream")?.action).toBe("stop");
    expect(isSounding(world, "pour.stream")).toBe(false);
    expect(quiet(world, ctx, "pour.stream")).toBeNull();
    // What the log remembers is read from its rows alone: a saved and loaded night goes on the same.
    const again = { ...world, sound: { events: JSON.parse(JSON.stringify(world.sound.events)) } };
    expect([...indexOf(again).stoppedAt]).toEqual([...indexOf(world).stoppedAt]);
  });
});

describe("the lines in the log", () => {
  const { sound } = stepNight(1987, "capture", TICKS, { lines: LINES, quietTable: true });
  const lines = sound.events.filter((e) => e.kind === "line");
  it("start from the man's mouth on the tick the talk started them", () => {
    const plays = lines.filter((e) => e.action === "play");
    expect(plays.map((e) => [e.tick, e.id, e.key, e.source])).toEqual([
      [100, "A1.01", lineKey("Sal"), "Sal.mouth"],
      [400, "A1.02", lineKey("Vince"), "Vince.mouth"],
      [700, "D2.01", lineKey("Sal"), "Sal.mouth"],
      [760, "A1.01", lineKey("Sal"), "Sal.mouth"],
    ]);
    expect(plays[0].at?.[2]).toBeLessThan(0);
    expect(plays[1].at?.[0]).toBeLessThan(0);
  });
  it("stop when a line is cut off or talked over, and only then", () => {
    const stops = lines.filter((e) => e.action === "stop");
    expect(stops.map((e) => [e.tick, e.id, e.key])).toEqual([
      [460, "A1.02", lineKey("Vince")],
      [760, "D2.01", lineKey("Sal")],
    ]);
    // The stop of the line talked over comes before the play that replaces it.
    const at760 = lines.filter((e) => e.tick === 760).map((e) => e.action);
    expect(at760).toEqual(["stop", "play"]);
  });
});

describe("the radio in the log", () => {
  it("plays the four in a seeded order, each once a round, with a gap between", () => {
    const ids = config.music.radio.map((p) => p.id).sort();
    for (const round of [0, 1, 2, 3]) expect([...radioRound(1987, round, config)].sort()).toEqual(ids);
    expect(radioRound(1987, 0, config)).toEqual(radioRound(1987, 0, config));
    const first = radioRound(1987, 0, config)[0];
    const length = Math.round((config.music.radio.find((p) => p.id === first)?.seconds ?? 0) * config.clock.tickHz);
    const clock = ctxOf(1).clock;
    expect(radioAt(1987, 0, clock, config)).toEqual({ pieceId: first, since: 0 });
    expect(radioAt(1987, length - 1, clock, config).pieceId).toBe(first);
    expect(radioAt(1987, length, clock, config)).toEqual({ pieceId: null, since: length });
    const gap = Math.round(radioGapSeconds() * config.clock.tickHz);
    expect(radioAt(1987, length + gap, clock, config)).toEqual({ pieceId: radioRound(1987, 0, config)[1], since: length + gap });
  });
  it("puts each piece in the log once, as music from the radio's place, with static only in the gap (M57)", () => {
    const first = radioRound(1987, 0, config)[0];
    const ticks = Math.round(((config.music.radio.find((p) => p.id === first)?.seconds ?? 0) + radioGapSeconds() + 2) * config.clock.tickHz);
    const { sound } = stepNight(1987, "capture", ticks, { quietTable: true });
    const music = sound.events.filter((e) => e.kind === "music");
    expect(music.map((e) => [e.action, e.id, e.key])).toEqual([
      ["play", first, RADIO_KEY],
      ["stop", first, RADIO_KEY],
      ["play", radioRound(1987, 0, config)[1], RADIO_KEY],
    ]);
    expect(music[0].source).toBe("radio");
    expect(music[0].at).not.toBeNull();
    const hiss = sound.events.filter((e) => e.id === STATIC_KEY);
    // None under the piece: it starts on the tick the first piece stops and is stopped before the next starts.
    expect(hiss.map((e) => e.action)).toEqual(["play", "stop"]);
    expect(hiss[0].tick).toBe(music[1].tick);
    expect(hiss[1].tick + hiss[1].fadeTicks).toBe(music[2].tick);
  });
});
