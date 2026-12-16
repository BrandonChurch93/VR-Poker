// tools/comfort.mjs: the lines of kit/09-QA-GAUNTLET.md, row 21 (Comfort, frame runs of each).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the tools
import { FEW, BEGUN, DONE, LEAST_CHANGE, RUNS, LOADS, LAMP_PULLS, lumaOf, edgesOf, shiftOf, changeOf, changesOf, headMoved, comfortLines, lastLine } from "../tools/lib/comfort-plan.mjs";

const top = join(__dirname, "..");
/** A picture W by H: a grey ground of `level` with a brighter upright bar at x and a level bar at y. */
const picture = (w: number, h: number, level: number, barX: number, barY: number) => {
  const data = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = x === barX || x === barX + 1 || y === barY ? Math.min(255, level + 120) : level;
      data.fill(v, (y * w + x) * 3, (y * w + x) * 3 + 3);
    }
  }
  return { width: w, height: h, data };
};
const ramp = (from: number, to: number, quiet: number, steps: number) => [...Array(quiet).fill(from), ...Array.from({ length: steps - 1 }, (_, i) => from + ((to - from) * (i + 1)) / steps), ...Array(quiet).fill(to)];
const run = (id: string) => RUNS.find((r: { id: string }) => r.id === id);
const head = { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] };
const drawn = (id: string, lumas: number[], over = {}) => ({ id, what: run(id).what, frames: lumas.length, ticks: [100, 100 + lumas.length - 1], changes: changesOf(run(id), lumas), shifts: [], flat: 0, ...over });
const good = () => ({
  runs: [drawn("lamp.out", ramp(60, 20, 4, 36)), drawn("fireball", [40, 40, 40, 40, ...ramp(48, 41, 1, 30), 41, 41, 41])],
  loads: [{ name: "lamp", ticksRead: 330, headMovedTicks: 0, firstMovedTick: null as number | null }, { name: "fireball", ticksRead: 680, headMovedTicks: 0, firstMovedTick: null as number | null }],
  format: "640x360",
  degreesPerPixel: 0.2,
});

describe("the frame's brightness and where the picture lies", () => {
  it("the mean brightness of a flat grey picture is its grey", () => {
    expect(lumaOf(picture(8, 6, 77, -5, -5))).toBeCloseTo(77, 6);
    expect(lumaOf({ width: 0, height: 0, data: new Uint8Array(0) })).toBe(0);
  });
  it("a picture laid over itself has not moved, whatever its light", () => {
    const a = edgesOf(picture(40, 30, 50, 17, 12));
    expect(shiftOf(a, a)).toEqual({ dx: 0, dy: 0, flat: false });
    expect(shiftOf(a, edgesOf(picture(40, 30, 110, 17, 12)))).toEqual({ dx: 0, dy: 0, flat: false });
  });
  it("a picture that went one pixel right and two down is said to have moved by that", () => {
    const a = edgesOf(picture(40, 30, 50, 17, 12));
    expect(shiftOf(a, edgesOf(picture(40, 30, 50, 18, 12)))).toMatchObject({ dx: 1, dy: 0 });
    expect(shiftOf(a, edgesOf(picture(40, 30, 50, 16, 14)))).toMatchObject({ dx: -1, dy: 2 });
  });
  it("a picture with no edge is flat, and two sizes are refused", () => {
    const flat = edgesOf(picture(20, 20, 90, -5, -5));
    expect(shiftOf(flat, flat)).toEqual({ dx: 0, dy: 0, flat: true });
    expect(() => shiftOf(flat, edgesOf(picture(21, 20, 90, 3, 3)))).toThrow(/not of one size/);
  });
});

describe("how many frames a change of the light takes", () => {
  it("a change between one frame and the next is one step", () => {
    const c = changeOf([50, 50, 50, 90, 90, 90], 50, 90);
    expect(c).toMatchObject({ seen: true, steps: 1, startIndex: 2, doneIndex: 3, largestStepShare: 1 });
    expect(c.steps).toBeLessThan(FEW);
  });
  it("a change over 36 even steps is counted from the last frame not begun to the first frame done", () => {
    const c = changeOf(ramp(60, 20, 4, 36), 60, 20);
    // 5% of the change is passed after 2 steps, 95% reached after 35: the last frame within 5% is step 1.
    expect(c.seen).toBe(true);
    expect(c.steps).toBe(34);
    expect(c.amount).toBe(-40);
    expect(c.largestStepShare).toBeCloseTo(1 / 36, 2);
    expect(BEGUN).toBe(0.05);
    expect(DONE).toBe(0.95);
  });
  it("a change smaller than the least is not called a change", () => {
    expect(changeOf([50, 50.1, 50.2, 50.2], 50, 50.2)).toMatchObject({ seen: false, steps: 0 });
    expect(LEAST_CHANGE).toBe(0.25);
  });
  it("a list that never comes to the new level, or was never at the first, is not seen", () => {
    expect(changeOf([50, 60, 70], 50, 90).seen).toBe(false);
    expect(changeOf([70, 80, 90], 50, 90)).toMatchObject({ seen: false, noStart: true });
  });
  it("up and back gives two changes about the frame furthest from the first frames", () => {
    const lumas = [40, 40, 40, 40, 48, 47, 46, 45, 44, 43, 42, 41, 41, 41, 41, 41];
    const [up, back] = changesOf(run("fireball"), lumas);
    expect(up).toMatchObject({ seen: true, steps: 1, peakIndex: 4, from: 40, to: 48 });
    expect(back).toMatchObject({ seen: true, from: 48, to: 41, startIndex: 4, doneIndex: 11, steps: 7 });
  });
  it("to a new level reads the first frames against the last, and too few frames are refused", () => {
    const [c] = changesOf(run("lamp.out"), ramp(60, 20, 4, 36));
    expect(c).toMatchObject({ part: "the lamp going out", from: 60, to: 20, steps: 34 });
    expect(() => changesOf(run("lamp.out"), [1, 2, 3])).toThrow(/too few/);
  });
});

describe("the head", () => {
  it("a head where it began has not been moved, to a micrometre", () => {
    expect(headMoved(head, { p: [0, 1.2, 0.8999999999999999], q: [0, 0, 0, 1] })).toBe(false);
    expect(headMoved(head, { p: [0, 1.2001, 0.9], q: [0, 0, 0, 1] })).toBe(true);
    expect(headMoved(head, { p: [0, 1.2, 0.9], q: [0, 0.01, 0, 1] })).toBe(true);
    expect(headMoved(head, { p: [0, NaN, 0.9], q: [0, 0, 0, 1] })).toBe(true);
    expect(headMoved(null, head)).toBe(true);
  });
});

describe("the lines", () => {
  it("the kit's words, each a line; a headset is never measured, so the last line is never PASS", () => {
    const lines = comfortLines(good());
    expect(lines.map((l: { state: string }) => l.state)).toEqual(["PASS", "PASS", "PASS", "FAIL", "PASS", "NOT MEASURED"]);
    expect(lines[0].name).toMatch(/nothing moves the player/);
    expect(lines[1].name).toMatch(/nothing moves the horizon/);
    expect(lines[2].name).toBe("the lamp going out changes the light over at least a few frames (a few read as 3; a frame is a tick)");
    expect(lines[3].words).toMatch(/in 1 frame step \(/);
    expect(lines[5].name).toMatch(/real headset/);
    expect(lastLine(lines)).toBe("Comfort: FAIL, 2 of 6 lines not passed: 1 FAIL, 1 NOT MEASURED.");
    expect(lastLine(lines.filter((l: { state: string }) => l.state === "PASS"))).toBe("Comfort: PASS, 4 lines.");
  });
  it("a head that moved, a picture that moved and a picture with no edge are each red", () => {
    const moved = good();
    moved.loads[1] = { name: "fireball", ticksRead: 680, headMovedTicks: 3, firstMovedTick: 622 };
    expect(comfortLines(moved)[0]).toMatchObject({ state: "FAIL" });
    expect(comfortLines(moved)[0].words).toMatch(/3 of 1,010 ticks, first in the night of fireball at tick 622/);
    const shifted = good();
    shifted.runs[0] = drawn("lamp.out", ramp(60, 20, 4, 36), { shifts: [{ tick: 123, dx: 0, dy: 1 }] });
    expect(comfortLines(shifted)[1]).toMatchObject({ state: "FAIL" });
    expect(comfortLines(shifted)[1].words).toMatch(/lamp.out tick 123 by 0, 1 px/);
    const flat = good();
    flat.runs[0] = drawn("lamp.out", ramp(60, 20, 4, 36), { flat: 2 });
    expect(comfortLines(flat)[1].state).toBe("FAIL");
  });
  it("nothing read is red, not green", () => {
    const none = comfortLines({ runs: [], loads: [], format: "640x360", degreesPerPixel: 0.2 });
    expect(none.map((l: { state: string }) => l.state)).toEqual(["FAIL", "FAIL", "NOT MEASURED"]);
  });
  it("a light that did not change is red", () => {
    const same = good();
    same.runs[0] = drawn("lamp.out", Array(44).fill(60));
    expect(comfortLines(same)[2]).toMatchObject({ state: "FAIL" });
    expect(comfortLines(same)[2].words).toMatch(/no change of the light was seen in 44 frames/);
  });
});

describe("the plan against the game", () => {
  it("the runs name the fireball, the flare and the lamp, each drawn with frames at both ends", () => {
    expect(RUNS.map((r: { id: string }) => r.id)).toEqual(["lamp.out", "lamp.on", "flare.struck", "flare.dies", "fireball"]);
    for (const r of RUNS) {
      expect(Object.keys(LOADS)).toContain(r.load);
      expect(r.before).toBeGreaterThanOrEqual(r.quiet);
      expect(r.after).toBeGreaterThanOrEqual(r.quiet);
    }
    expect(LAMP_PULLS[1] - LAMP_PULLS[0]).toBeGreaterThan(run("lamp.out").after + run("lamp.on").before);
  });
  it("the gags and the press are the game's own", () => {
    const gags = readFileSync(join(top, "src", "shop", "gags.ts"), "utf8");
    for (const l of Object.values(LOADS) as { gag: string | null }[]) if (l.gag) expect(gags).toContain(l.gag.replace(/^use\.[a-z]+\./, ""));
    expect(readFileSync(join(top, "src", "scenes", "room", "room.ts"), "utf8")).toContain('chain: "lamp.chain"');
    expect(readFileSync(join(top, "src", "shop", "uses.ts"), "utf8")).toContain('case "fire.ball"');
  });
  it("the runs are long enough for the game's own times of each change", async () => {
    const hz = JSON.parse(readFileSync(join(top, "config", "showcase.json"), "utf8")).clock.tickHz;
    const flare = await import("../src/shop/flare");
    expect(run("flare.struck").after).toBeGreaterThanOrEqual(Math.ceil(flare.FLARE_CATCH_SECONDS * hz) + run("flare.struck").quiet);
    expect(run("flare.dies").before).toBeGreaterThanOrEqual(Math.ceil(flare.FLARE_DIE_SECONDS * hz) + run("flare.dies").quiet);
    const layout = readFileSync(join(top, "src", "scenes", "room", "layout.ts"), "utf8");
    const dim = Number(/dimSeconds: ([\d.]+)/.exec(layout)?.[1]);
    const brighten = Number(/brightenSeconds: ([\d.]+)/.exec(layout)?.[1]);
    expect(run("lamp.out").after).toBeGreaterThanOrEqual(Math.ceil(dim * hz) + run("lamp.out").quiet);
    expect(run("lamp.on").after).toBeGreaterThanOrEqual(Math.ceil(brighten * hz) + run("lamp.on").quiet);
  });
});
