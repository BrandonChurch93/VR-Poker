// The tick clock and takes (kit/05-ARCHITECTURE.md, Tests): the same inputs give the same state at
// tick N whether the ticks ran one at a time or in groups; a take made twice is the same file.
// No test waits on wall time: each steps the ticks itself.
import { describe, expect, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import { faceStep, puppetStep, tickOfFrame } from "../src/core/tick";
import { parseTake, rowAt, takeText } from "../src/capture/take";
import { presets } from "../src/capture/presets";
import { Phase0Sim, bodyPose, defaultHands, faceWeights, makeTake } from "../src/scenes/phase0/sim";

const clock = clockNumbers();
const inputs = (seed = 1987, ticks = 240) => ({ preset: "phase0.throw", seed, ticks, hands: defaultHands(clock) });

describe("the test scene's simulation", () => {
  it("gives the same state at tick N whether the ticks ran one at a time or in groups", () => {
    const one = new Phase0Sim(1987, clock);
    one.setScript(defaultHands(clock));
    for (let i = 0; i < 240; i++) one.step();
    const grouped = new Phase0Sim(1987, clock);
    grouped.setScript(defaultHands(clock));
    for (const group of [1, 7, 60, 2, 100, 70]) for (let i = 0; i < group; i++) grouped.step();
    expect(grouped.tick).toBe(240);
    expect(grouped.state()).toEqual(one.state());
    expect(takeText(grouped.asTake("phase0.throw"))).toBe(takeText(one.asTake("phase0.throw")));
  });

  it("makes the same take twice, byte for byte", () => {
    const a = takeText(makeTake(inputs(), clock));
    const b = takeText(makeTake(inputs(), clock));
    expect(a).toBe(b);
    expect(a.length).toBeGreaterThan(1000);
  });

  it("makes a different take from a different seed, and the same hands whatever the seed", () => {
    const a = makeTake(inputs(1987), clock);
    const b = makeTake(inputs(1988), clock);
    expect(takeText(a)).not.toBe(takeText(b));
    expect(a.tracks.right.rows).toEqual(b.tracks.right.rows);
  });

  it("throws the chip, lands it, and writes the sound events and the smoke's disturbances down", () => {
    const take = makeTake(inputs(), clock);
    expect(take.events.length).toBeGreaterThan(0);
    expect(take.events.every((e) => e.id.startsWith("phase0.chip.") && e.tick > 0 && e.tick <= take.ticks && e.gain > 0 && e.gain <= 1)).toBe(true);
    expect(take.disturbances.length).toBeGreaterThan(take.events.length);
    const last = rowAt(take, "chip", take.ticks);
    expect(last[1]).toBeLessThan(0.76);
    expect(last[1]).toBeGreaterThan(0);
    // No machine data and no time of day inside a take.
    expect(Object.keys(take).sort()).toEqual(["clock", "disturbances", "events", "format", "hands", "preset", "seed", "ticks", "tracks", "version"]);
  });

  it("reads a take back and refuses one that is cut short", () => {
    const take = makeTake(inputs(), clock);
    const text = takeText(take);
    expect(parseTake(text)).toEqual(take);
    const cut = JSON.parse(text);
    cut.tracks.chip.rows.pop();
    expect(() => parseTake(JSON.stringify(cut))).toThrow(/chip/);
    expect(() => parseTake(JSON.stringify({ ...cut, format: "something-else" }))).toThrow(/Not a take/);
  });

  it("finds a row between two ticks on the straight line between them", () => {
    const take = makeTake(inputs(), clock);
    const a = rowAt(take, "right", 40);
    const b = rowAt(take, "right", 41);
    const mid = rowAt(take, "right", 40.5);
    for (let i = 0; i < 3; i++) expect(mid[i]).toBeCloseTo((a[i] + b[i]) / 2, 9);
    expect(rowAt(take, "right", -5)).toEqual(rowAt(take, "right", 0));
    expect(rowAt(take, "right", take.ticks + 99)).toEqual(rowAt(take, "right", take.ticks));
  });

  it("keeps the stepping rule: a man's body and face hold between their steps and change only on a whole drawn frame", () => {
    const names = ["jawOpen", "viseme_aa", "eyeBlinkLeft", "browInnerUp"];
    let bodyChanges = 0;
    let faceChanges = 0;
    for (let tick = 1; tick <= 600; tick++) {
      const bodyChanged = JSON.stringify(bodyPose(1987, 0, clock, tick)) !== JSON.stringify(bodyPose(1987, 0, clock, tick - 1));
      const faceChanged = JSON.stringify(faceWeights(1987, 0, names, clock, tick)) !== JSON.stringify(faceWeights(1987, 0, names, clock, tick - 1));
      if (bodyChanged) {
        bodyChanges++;
        expect(puppetStep(clock, tick)).not.toBe(puppetStep(clock, tick - 1));
        expect(tick % (clock.tickHz / clock.captureFps)).toBe(0);
      }
      if (faceChanged) {
        faceChanges++;
        expect(faceStep(clock, tick)).not.toBe(faceStep(clock, tick - 1));
        expect(tick % (clock.tickHz / clock.captureFps)).toBe(0);
      }
    }
    expect(bodyChanges).toBeGreaterThan(10);
    expect(faceChanges).toBeGreaterThan(50);
    expect(faceWeights(1987, 0, names, clock, 123).every((v) => v >= 0 && v <= 1)).toBe(true);
  });

  it("names presets whose hand scripts fit inside their length", () => {
    for (const [name, p] of Object.entries(presets)) {
      const ticks = Math.round(p.seconds * clock.tickHz);
      expect(ticks, name).toBeGreaterThan(0);
      expect(Number.isInteger(tickOfFrame(clock, 1)), name).toBe(true);
      for (const m of p.hands(clock)) expect(m.tick + m.ticks, name).toBeLessThanOrEqual(ticks);
    }
  });
});
