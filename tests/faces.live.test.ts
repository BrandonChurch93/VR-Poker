// THE LIVE LAYER, WITH NO CAMERA (kit/14-FACES.md, sections 6 and 9; src/faces/CONTRACT.md, section 7).
// What these hold: the same seed and input give the same faces, tick for tick; a frame asked for
// alone equals the same frame in a run; blinks are uneven, inside faces.live.blinkEverySeconds,
// never in step with another man, close the lids fully and always go through; the eyes lead the head.
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { HEAD_NUMBERS_STATED, MEN, blinkAt, blinkStarts, blinkTicks, dartAt, faceAt, lookBlinkStart, turnTo } from "../src/faces";
import type { Face } from "../src/faces";
import { SEAT, TICKS_PER_STEP, row, seededRow, worldWith } from "./faces.helpers";

const TICK_HZ = config.clock.tickHz;
const B = blinkTicks(config);
const [LOW, HIGH] = config.faces.live.blinkEverySeconds as [number, number];
const TEN_MINUTES = 10 * 60 * TICK_HZ;

const run = (seed: number, from: number, to: number, stepped: boolean, at: typeof faceAt = faceAt): Face[] => {
  const out: Face[] = [];
  const p = seededRow(7);
  for (const man of MEN) {
    const world = worldWith(seed, man, man === "Sal" ? p : null, 122);
    world.men[man].lookAt = "You";
    world.men[man].lookPoint = [1.5, 1.0, 1.0];
    world.men[man].lookSince = 90;
    world.men[man].temper = 1;
    world.talk.speaking = [{ lineId: p.id, speaker: "Sal", what: "line", startTick: 122, endTick: 122 + p.frames, cutTick: null, momentId: null }];
    for (let tick = from; tick < to; tick++) out.push(at({ man, world, tick, config, performance: man === "Sal" ? p : null, lastPerformance: man === "Sal" ? p : null, seat: SEAT, stepped }));
  }
  return out;
};

describe("the same seed and input give the same faces", () => {
  // One test until Dec 2, 2026; two since, each under the file's own limit, which is untouched. Nothing is asked
  // less of any tick: the first holds the same seed's whole minute, the second walks the other seed's whole minute.
  it("tick for tick, over a minute, for the three men, stepped and smooth", () => {
    for (const stepped of [true, false]) {
      const a = JSON.stringify(run(1947, 0, 3600, stepped));
      const b = JSON.stringify(run(1947, 0, 3600, stepped));
      expect(a === b).toBe(true);
      expect(a.length).toBeGreaterThan(1000000);
    }
  });

  it("another seed gives another minute: its whole minute is walked and read face by face against the first", () => {
    for (const stepped of [true, false]) {
      const first = run(1947, 0, 3600, stepped);
      const other = run(1948, 0, 3600, stepped); // every tick of the minute, for the three men: a throw fails here
      expect(other.length).toBe(first.length);
      expect(other.length).toBe(MEN.length * 3600);
      let firstDiffers = -1;
      let differ = 0;
      let notTheSamePlace = 0; // a face of the other minute that is not the same man at the same tick
      for (let i = 0; i < first.length; i++) {
        if (other[i]!.man !== first[i]!.man || other[i]!.tick !== first[i]!.tick) notTheSamePlace++;
        if (JSON.stringify(other[i]) === JSON.stringify(first[i])) continue;
        differ++;
        if (firstDiffers < 0) firstDiffers = i;
      }
      expect(notTheSamePlace).toBe(0);
      // Which face differs first is said here: -1 would mean the two seeds gave the same minute.
      expect(firstDiffers, `seed 1948 against seed 1947, stepped ${stepped}: the first face that differs (${differ} of ${first.length} differ)`).toBeGreaterThanOrEqual(0);
    }
  });

  it("a tick asked for alone, by a player that has seen no other tick, equals the same tick in a run", async () => {
    const whole = run(1947, 0, 3000, true);
    const pick = (faces: Face[], man: string, tick: number) => faces.find((f) => f.man === man && f.tick === tick)!;
    for (const tick of [2999, 17, 1503, 640]) {
      vi.resetModules();
      const fresh = await import("../src/faces");
      const alone = run(1947, tick, tick + 1, true, fresh.faceAt);
      for (const face of alone) expect(JSON.stringify(face)).toBe(JSON.stringify(pick(whole, face.man, tick)));
    }
  });

  it("stepped, a face holds for its whole step", () => {
    const faces = run(5, 0, 1200, true);
    for (let i = 1; i < faces.length; i++) {
      const a = faces[i - 1]!;
      const b = faces[i]!;
      if (a.man !== b.man || a.step !== b.step) continue;
      expect(JSON.stringify({ ...b, tick: 0 })).toBe(JSON.stringify({ ...a, tick: 0 }));
    }
  });
});

describe("blinks", () => {
  it("come at uneven gaps inside faces.live.blinkEverySeconds, for ten minutes, on five seeds", () => {
    let count = 0;
    let least = Infinity;
    let most = 0;
    for (let seed = 1; seed <= 5; seed++) {
      for (const man of MEN) {
        const starts = blinkStarts(seed, man, TEN_MINUTES, config).filter((s) => s <= TEN_MINUTES);
        const gaps = starts.slice(1).map((s, i) => s - starts[i]!);
        count += gaps.length;
        for (const g of gaps) {
          least = Math.min(least, g);
          most = Math.max(most, g);
        }
        expect(new Set(gaps).size).toBeGreaterThan(gaps.length / 4);
        expect(starts[0]!).toBeLessThanOrEqual(HIGH * TICK_HZ);
      }
    }
    console.log(`faces: ${count} blink gaps measured; shortest ${(least / TICK_HZ).toFixed(2)} s, longest ${(most / TICK_HZ).toFixed(2)} s (the config asks ${LOW} to ${HIGH} s)`);
    expect(least).toBeGreaterThanOrEqual(LOW * TICK_HZ);
    expect(most).toBeLessThanOrEqual(HIGH * TICK_HZ);
    expect(count).toBeGreaterThan(1500);
  });

  it("no two men ever blink together: their blinks never overlap", () => {
    let nearest = Infinity;
    for (let seed = 1; seed <= 5; seed++) {
      const all = MEN.map((man) => blinkStarts(seed, man, TEN_MINUTES, config).filter((s) => s <= TEN_MINUTES));
      for (let a = 0; a < all.length; a++) {
        for (let b = a + 1; b < all.length; b++) {
          let j = 0;
          for (const s of all[a]!) {
            while (j < all[b]!.length - 1 && all[b]![j + 1]! <= s) j++;
            for (const o of [all[b]![j], all[b]![j + 1]]) if (o !== undefined) nearest = Math.min(nearest, Math.abs(o - s));
          }
        }
      }
    }
    console.log(`faces: the nearest two blinks of two men begin ${nearest} ticks apart; a blink is ${B} ticks`);
    expect(nearest).toBeGreaterThan(B);
  });

  it("the blink that comes with a big look never falls on another man's blink", () => {
    let made = 0;
    for (let since = 60; since < 6000; since += 7) {
      const world = worldWith(9, "Sal", null);
      const starts: number[] = [];
      MEN.forEach((man, i) => {
        world.men[man].lookFromPoint = [0, 1.2, 2];
        world.men[man].lookPoint = [3, 1.2, 0.2];
        world.men[man].lookSince = since + i * 3;
        const at = lookBlinkStart(world, man, config, SEAT);
        if (at === null) return;
        made += 1;
        expect(at).toBeGreaterThanOrEqual(world.men[man].lookSince);
        expect(at - world.men[man].lookSince).toBeLessThanOrEqual(TICK_HZ * 0.6);
        for (const other of starts) expect(Math.abs(other - at)).toBeGreaterThan(B);
        for (const o of MEN) for (const s of blinkStarts(9, o, at + 60, config)) if (Math.abs(s - at) <= B) throw new Error(`look-blink of ${man} at ${at} falls on ${o}'s blink at ${s}`);
        starts.push(at);
      });
    }
    expect(made).toBeGreaterThan(1500);
    // A small look brings none.
    const world = worldWith(9, "Sal", null);
    world.men.Sal.lookPoint = [0.2, 1.2, 2];
    world.men.Sal.lookSince = 100;
    expect(lookBlinkStart(world, "Sal", config, SEAT)).toBeNull();
  });

  it("every blink shuts the lids fully for a whole step, and goes through a line that holds the eyes wide", () => {
    // A row that holds the lids open and the eyes wide all through, and marks a look over all of it.
    const p = row({ id: "T.wide", frames: 60 * 20 + 1, extra: { eyeWideLeft: 255, eyeWideRight: 255, eyeBlinkLeft: 0, eyeBlinkRight: 0 }, looks: [[0, 60 * 20]] });
    const shut = HEAD_NUMBERS_STATED.blinkShutAt;
    for (const stepped of [true, false]) {
      const world = worldWith(33, "Sal", p, 2);
      const starts = blinkStarts(33, "Sal", 1200, config).filter((s) => s > 4 && s + B < 1200);
      expect(starts.length).toBeGreaterThan(2);
      for (const start of starts) {
        const shutSteps = new Map<number, number>();
        let shutTicks = 0;
        for (let tick = start - TICKS_PER_STEP; tick < start + B + TICKS_PER_STEP; tick++) {
          const face = faceAt({ man: "Sal", world, tick, config, performance: p, stepped });
          expect(face.line.state).toBe("playing");
          if (face.shapes.eyeBlinkLeft === shut.left && face.shapes.eyeBlinkRight === shut.right) {
            shutTicks += 1;
            shutSteps.set(face.step, (shutSteps.get(face.step) ?? 0) + 1);
            expect(face.shapes.eyeWideLeft).toBe(0);
            expect(face.shapes.eyeWideRight).toBe(0);
          }
        }
        if (stepped) expect([...shutSteps.values()].some((n) => n === TICKS_PER_STEP), `blink at ${start}`).toBe(true);
        else expect(shutTicks).toBeGreaterThanOrEqual(config.faces.live.blinkShutTicks);
      }
      // Between blinks the line's wide eyes are on the face.
      const between = starts[0]! + B + 2 * TICKS_PER_STEP;
      expect(blinkAt(world, "Sal", between, config)).toBe(0);
      expect(faceAt({ man: "Sal", world, tick: between, config, performance: p, stepped }).shapes.eyeWideLeft).toBe(1);
    }
  });
});

describe("the eyes, the head and the shoulders", () => {
  it("the eyes lead, the head follows, the shoulders last", () => {
    const world = worldWith(2, "Vince", null);
    const m = world.men.Vince;
    m.lookFromPoint = [0, 1.2, 2];
    m.lookPoint = [2.5, 1.2, 0.6];
    m.lookSince = 600;
    const goal = turnTo(SEAT, m.lookPoint).yaw;
    const at = (tick: number) => faceAt({ man: "Vince", world, tick, config, seat: SEAT, stepped: false });
    const early = at(600 + Math.round(config.faces.live.eyeSeconds * TICK_HZ));
    const done = at(600 + 5 * TICK_HZ);
    expect(goal).toBeGreaterThan(1);
    // His left is +x: a look to his left turns the left eye out and the right eye in.
    expect(early.eyes.left.yaw).toBeGreaterThan(0.2);
    expect(early.shapes.eyeLookOutLeft).toBeGreaterThan(0.3);
    expect(early.shapes.eyeLookInRight).toBeGreaterThan(0.3);
    expect(early.shapes.eyeLookInLeft).toBe(0);
    expect(early.head.yaw).toBeLessThan(done.head.yaw * 0.2);
    expect(early.shoulders.yaw).toBe(0);
    expect(done.shoulders.yaw).toBeGreaterThan(0);
    expect(done.gaze.held).toBe(true);
    // Settled, the three add up to the look (apart from a dart of the eyes).
    const dart = dartAt(2, "Vince", 600 + 5 * TICK_HZ, config).yaw;
    expect((done.eyes.left.yaw + done.eyes.right.yaw) / 2 - dart + done.head.yaw + done.shoulders.yaw).toBeCloseTo(goal, 2);
    // A look down turns both eyes down, and the lids follow through the eyeLookDown shapes.
    m.lookPoint = [0, 0.2, 0.8];
    m.lookSince = 2000;
    const down = at(2000 + 5 * TICK_HZ);
    expect(down.eyes.left.pitch).toBeGreaterThan(0.1);
    expect(down.shapes.eyeLookDownLeft).toBeGreaterThan(0.2);
    expect(down.shapes.eyeLookDownRight).toBeGreaterThan(0.2);
    expect(down.head.pitch).toBeGreaterThan(0.2);
  });

  it("he looks away from the player again, and darts come inside faces.live.eyeDartEverySeconds", () => {
    const world = worldWith(4, "Donnie", null);
    world.men.Donnie.lookAt = "You";
    world.men.Donnie.lookSince = 10;
    let away = 0;
    for (let tick = 10; tick < 10 + 60 * TICK_HZ; tick++) if (faceAt({ man: "Donnie", world, tick, config, seat: SEAT }).gaze.away) away += 1;
    expect(away).toBeGreaterThan(0);
    expect(away).toBeLessThan(60 * TICK_HZ * 0.3);
    const [low, high] = config.faces.live.eyeDartEverySeconds as [number, number];
    let last = dartAt(4, "Donnie", 0, config);
    let lastAt = 0;
    const gaps: number[] = [];
    for (let tick = 1; tick < TEN_MINUTES / 5; tick++) {
      const d = dartAt(4, "Donnie", tick, config);
      if (d.yaw !== last.yaw || d.pitch !== last.pitch) {
        gaps.push(tick - lastAt);
        lastAt = tick;
        last = d;
      }
    }
    expect(gaps.length).toBeGreaterThan(30);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(Math.round(low * TICK_HZ) - 1);
    expect(Math.max(...gaps)).toBeLessThanOrEqual(Math.round(high * TICK_HZ) + 1);
  });

  it("breathes at faces.live.breathsPerMinute, each man on his own beat", () => {
    for (const man of MEN) {
      const world = worldWith(6, man, null);
      let rises = 0;
      let before = faceAt({ man, world, tick: 0, config }).breath.chest;
      for (let tick = 1; tick <= 60 * TICK_HZ; tick++) {
        const now = faceAt({ man, world, tick, config, stepped: false }).breath.chest;
        if (before < 0 && now >= 0) rises += 1;
        before = now;
      }
      expect(Math.abs(rises - (config.faces.live.breathsPerMinute as Record<string, number>)[man]!)).toBeLessThanOrEqual(1);
    }
  });
});
