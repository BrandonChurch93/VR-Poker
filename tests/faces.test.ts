// THE FACE PLAYER, WITH NO CAMERA (kit/14-FACES.md, section 9; src/faces/CONTRACT.md).
// What these hold: after stepping every closure still has its step; a cut line stops on a resting
// mouth inside one step; nothing goes past the top of a shape's range in any mix; a grin never
// tears a closure open; the file's digits and the player's own rule agree.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { config, shapeNames } from "../src/core/config";
import { closedAt, curveAt, digitsOf, faceAt, framesOfDigits, isMouthShape, phaseOf, pickSteps, readPerformance, shownFrame, stepCount, stepSpan } from "../src/faces";
import type { Performance } from "../src/faces";
import { HZ, PER, SEAT, STEP_HZ, TICKS_PER_STEP, TOP, row, rowJson, seededRow, worldWith } from "./faces.helpers";

const ROWS = Array.from({ length: 200 }, (_, i) => seededRow(i + 1));

/** For one row and one place on the step grid: the step each closure got, and the faults found. */
const closureFaults = (p: Performance, phase: number, shown: (s: number) => number): string[] => {
  const faults: string[] = [];
  const steps = stepCount(p.frames, PER, phase);
  const owner = new Map<number, number>();
  p.marks.filter((m) => m.kind === "closed").forEach((m, i) => {
    let got = -1;
    // A line that starts part way through a step is first on the face at the next line of the grid:
    // the part-step before it (step 0 when phase is not 0) is never shown, so it cannot be a closure's step.
    for (let s = phase > 0 ? 1 : 0; s < steps && got < 0; s++) {
      const f = shown(s);
      const [a, b] = stepSpan(s, PER, phase, p.frames);
      if (f >= m.first && f <= m.last && f >= a && f <= b && !owner.has(s)) got = s;
    }
    if (got < 0) faults.push(`${p.id} phase ${phase}: the closure at frames ${m.first} to ${m.last} has no step of its own`);
    else owner.set(got, i);
  });
  return faults;
};

describe("stepping without losing the words", () => {
  it("every closure still has a step of its own, wherever on the step grid the line starts (the file's digits)", () => {
    let closures = 0;
    const faults: string[] = [];
    for (const p of ROWS) {
      closures += p.marks.filter((m) => m.kind === "closed").length;
      for (let phase = 0; phase < PER; phase++) faults.push(...closureFaults(p, phase, (s) => shownFrame(p, phase, s, STEP_HZ)));
    }
    expect(closures).toBeGreaterThan(1000);
    expect(faults).toEqual([]);
  });

  it("the player's own rule gives the same digits as the rule of FORMAT.md, for every row and place", () => {
    for (const p of ROWS) {
      for (let phase = 0; phase < PER; phase++) {
        const mine = pickSteps(p.marks, p.frames, PER, phase);
        expect(digitsOf(mine, PER, phase), `${p.id} phase ${phase}`).toBe(p.steps.picks[phase]);
        expect(framesOfDigits(p, phase)).toEqual(mine);
      }
    }
  });

  it("a file stepped for another rate is stepped by the player's own rule, and the closures keep their steps", () => {
    const faults: string[] = [];
    const said = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (let i = 0; i < 40; i++) {
      const p = seededRow(i + 1, 30);
      expect(p.steps.hz).toBe(30);
      for (let phase = 0; phase < PER; phase++) faults.push(...closureFaults(p, phase, (s) => shownFrame(p, phase, s, STEP_HZ)));
    }
    // It says so once for each stale file.
    expect(said.mock.calls.length).toBe(40);
    said.mockRestore();
    expect(faults).toEqual([]);
  });

  it("does not show a step's first instant because it is the first", () => {
    // A closure that begins on the third frame of a step: the step's first frame is an open mouth.
    const p = row({ frames: 41, closures: [[10, 4]] });
    const shown = shownFrame(p, 0, 2, STEP_HZ);
    expect(stepSpan(2, PER, 0, p.frames)).toEqual([8, 11]);
    expect(curveAt(p, "jawOpen", 8)).toBeGreaterThan(0.5);
    expect(shown).toBeGreaterThanOrEqual(10);
    expect(curveAt(p, "viseme_PP", shown)).toBe(1);
    // A step with no mark shows its middle, not its first frame.
    expect(shownFrame(p, 0, 5, STEP_HZ)).toBe(5 * PER + Math.floor(PER / 2));
  });

  it("through faceAt: every closure is on the face for a whole step, and the whole face comes from one frame, at all four starts", () => {
    const names = shapeNames("Sal", config).filter((n) => isMouthShape(n, "Sal", config));
    let closures = 0;
    for (const p of ROWS.slice(0, 25)) {
      for (let start = 100; start < 100 + TICKS_PER_STEP; start++) {
        const world = worldWith(11, "Sal", p, start);
        // For every step: the frames its ticks showed.
        const bySteps = new Map<number, number[]>();
        for (let tick = start; tick < start + p.frames; tick++) {
          const face = faceAt({ man: "Sal", world, tick, config, performance: p, body: { smile: 1 } });
          // Before the first line of the step grid at or after the start, the line is not on the face yet.
          if (tick < Math.ceil(start / TICKS_PER_STEP) * TICKS_PER_STEP) {
            if (face.line.state !== "none") throw new Error(`${p.id}: tick ${tick} changed the face inside a step`);
            continue;
          }
          if (face.line.state !== "playing") throw new Error(`${p.id}: tick ${tick} is ${face.line.state}`);
          for (const name of names) {
            const want = curveAt(p, name, face.line.frame) ?? 0;
            if (Math.abs(face.shapes[name]! - want) > 1e-9) throw new Error(`${p.id} tick ${tick}: ${name} is ${face.shapes[name]}, the file's frame ${face.line.frame} has ${want}`);
          }
          const list = bySteps.get(face.step) ?? [];
          list.push(face.line.frame);
          bySteps.set(face.step, list);
        }
        const used = new Set<number>();
        for (const m of p.marks) {
          if (m.kind !== "closed") continue;
          closures += 1;
          const mine = [...bySteps.entries()].find(([step, frames]) => !used.has(step) && frames.length === TICKS_PER_STEP && frames.every((f) => f === frames[0] && f >= m.first && f <= m.last));
          if (!mine) throw new Error(`${p.id} start ${start}: the closure at frames ${m.first} to ${m.last} was not on the face for a whole step`);
          used.add(mine[0]);
        }
        for (const frames of bySteps.values()) expect(new Set(frames).size).toBe(1);
      }
    }
    expect(closures).toBeGreaterThan(400);
  });

  it("a grin never tears a closure open: on a closed frame the lips are the file's, whatever is added", () => {
    const p = ROWS[3]!;
    const world = worldWith(5, "Sal", p, 0);
    world.men.Sal.temper = config.shop.tempers.steps;
    world.men.Sal.tells = ["sal_puffs_faster", "donnie_grins"];
    let seen = 0;
    for (let tick = 0; tick < p.frames; tick++) {
      for (const stepped of [true, false]) {
        const face = faceAt({ man: "Sal", world, tick, config, performance: p, body: { smile: 1, puff: 1, brow: 1 }, stepped });
        if (!face.line.closed) continue;
        seen += 1;
        expect(face.shapes.viseme_PP).toBe(1);
        expect(face.shapes.jawOpen).toBe(0);
        expect(face.shapes.mouthSmileLeft).toBe(0);
        expect(face.shapes.mouthSmileRight).toBe(0);
        expect(face.shapes.mouthPucker).toBe(0);
        expect(face.layers.mouth).toBe("line");
      }
    }
    expect(seen).toBeGreaterThan(10);
  });
});

describe("a line that is cut off, over, or has no file", () => {
  const p = row({ frames: 121, opens: [50] });

  it("stops on the resting mouth of the last frame within one step, never open", () => {
    for (let start = 40; start < 40 + TICKS_PER_STEP; start++) {
      const world = worldWith(3, "Sal", p, start);
      // The mouth is open in the middle of the line.
      const before = faceAt({ man: "Sal", world, tick: start + 59, config, performance: p, lastPerformance: p });
      expect(before.shapes.jawOpen).toBeGreaterThan(0.5);
      // The scene clears lineId on its puppet step, which is a line of the step grid.
      const cutAt = Math.ceil((start + 60) / TICKS_PER_STEP) * TICKS_PER_STEP;
      world.men.Sal.lineId = null;
      for (let tick = cutAt; tick < cutAt + 3 * TICKS_PER_STEP; tick++) {
        const face = faceAt({ man: "Sal", world, tick, config, performance: null, lastPerformance: p });
        expect(face.line.state).toBe("cut");
        expect(face.line.frame).toBe(p.frames - 1);
        expect(face.shapes.jawOpen).toBe(0);
      }
      // With no file of the last line in hand the mouth is the resting mouth at once.
      const bare = faceAt({ man: "Sal", world, tick: cutAt, config });
      expect(bare.shapes.jawOpen).toBe(0);
      expect(bare.line.state).toBe("none");
    }
  });

  it("past its own end shows the last frame, then eases to the face between lines", () => {
    const world = worldWith(3, "Sal", p, 0);
    const until = Math.ceil(world.men.Sal.lineUntil / TICKS_PER_STEP) * TICKS_PER_STEP;
    world.men.Sal.lineId = null;
    const first = faceAt({ man: "Sal", world, tick: until, config, lastPerformance: p });
    expect(first.line.state).toBe("over");
    const later = faceAt({ man: "Sal", world, tick: until + Math.ceil(config.faces.live.lineEaseSeconds * config.clock.tickHz) + TICKS_PER_STEP, config, lastPerformance: p });
    expect(later.line.state).toBe("none");
    expect(later.layers.mouth).toBe("live");
    expect(later.shapes.sal_cigarClench).toBe(1);
  });

  it("a row with no file plays with a resting mouth and says so; nothing is made up", () => {
    const world = worldWith(3, "Sal", p, 0);
    for (let tick = 0; tick < 120; tick++) {
      const face = faceAt({ man: "Sal", world, tick, config, performance: null });
      expect(face.line.state).toBe("no-file");
      expect(face.shapes.jawOpen).toBe(0);
      for (const name of shapeNames("Sal", config)) if (name.startsWith("viseme_")) expect(face.shapes[name]).toBe(0);
    }
    // A file of another row is not played in its place.
    const other = row({ id: "T.other", frames: 121, opens: [50] });
    expect(faceAt({ man: "Sal", world, tick: 50, config, performance: other }).line.state).toBe("no-file");
  });

  it("refuses a file of another format, with a note, and the row then plays as a row with no file", () => {
    const notes: string[] = [];
    expect(readPerformance(rowJson({ frames: 40, v: 2 }), (w) => notes.push(w))).toBeNull();
    expect(notes.length).toBe(1);
    const short = rowJson({ frames: 40 });
    (short.curves as Record<string, unknown>).jawOpen = "AAAA";
    expect(readPerformance(short, (w) => notes.push(w))).toBeNull();
    expect(notes.length).toBe(2);
  });
});

describe("kept inside what the face can do", () => {
  it("nothing past faces.checks.maxShapeValue, and nothing under 0, in any mix the moods use", () => {
    // A row whose mood already holds brows, cheeks and lids at the top.
    const heavy = row({
      id: "T.heavy",
      frames: 121,
      closures: [[20, 4], [60, 5]],
      opens: [40, 90],
      extra: { browDownLeft: 255, browDownRight: 255, cheekSquintLeft: 255, cheekSquintRight: 255, eyeSquintLeft: 255, eyeSquintRight: 255, eyeWideLeft: 255, eyeWideRight: 255, noseSneerLeft: 255, noseSneerRight: 255, browInnerUp: 255, browOuterUpLeft: 255, browOuterUpRight: 255, sal_cigarClench: 255, eyeBlinkLeft: (f) => (f % 7) * 40 },
    });
    const tells = [[], ["sal_puffs_faster"], ["vince_toothpick_stops", "donnie_grins", "donnie_goes_quiet", "sal_puffs_faster"]];
    const bodies = [undefined, { smile: 1, puff: 1, brow: 1 }, { smile: 1, puff: 1, brow: -1 }];
    let faces = 0;
    let most = 0;
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      const p = man === "Sal" ? heavy : null;
      for (let temper = 0; temper <= config.shop.tempers.steps; temper++) {
        for (const tell of tells) {
          for (const body of bodies) {
            const world = worldWith(21, man, p, 2);
            world.men[man].temper = temper;
            world.men[man].tells = tell;
            world.men[man].lookAt = "You";
            world.men[man].lookPoint = [3, 0.2, 0.5];
            world.men[man].lookSince = 30;
            world.talk.speaking = [{ lineId: "X", speaker: man === "Sal" ? "Vince" : "Sal", what: "line", startTick: 0, endTick: 600, cutTick: null, momentId: null }];
            for (let tick = 0; tick < 600; tick += 1) {
              for (const stepped of [true, false]) {
                const face = faceAt({ man, world, tick, config, performance: p, lastPerformance: p, body, seat: SEAT, stepped });
                faces += 1;
                for (const name in face.shapes) {
                  const v = face.shapes[name]!;
                  if (v > most) most = v;
                  if (!(v >= 0 && v <= TOP)) throw new Error(`${man} ${name} = ${v} at tick ${tick}, temper ${temper}`);
                }
              }
            }
          }
        }
      }
    }
    expect(faces).toBeGreaterThan(100000);
    expect(most).toBeLessThanOrEqual(TOP);
    expect(Object.keys(faceAt({ man: "Sal", world: worldWith(1, "Sal", null), tick: 0, config }).shapes)).toEqual(shapeNames("Sal", config));
    // The time limit: 20,000 ms, ruled by the lead on 2 December 2026. The 5,000 ms it had was the runner's default, not a
    // number of the kit. MEASURED: 3,393 ms alone, 5,188 ms in the whole suite beside 159 other files. No check above changed.
  }, 20000);
});

describe("the files of the bake, when they are there", () => {
  // FACES_DIR names another folder of files, for a bake that is not merged yet. Nothing else changes.
  const dir = process.env.FACES_DIR ?? "public/faces";
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json") : [];
  it.skipIf(files.length === 0)("every file is read, its digits equal the player's own rule, and every closure has its step", () => {
    const faults: string[] = [];
    for (const file of files) {
      const p = readPerformance(JSON.parse(readFileSync(`${dir}/${file}`, "utf8")), (w) => faults.push(w));
      if (!p) continue;
      expect(p.hz).toBe(HZ);
      for (let phase = 0; phase < PER; phase++) {
        const mine = pickSteps(p.marks, p.frames, PER, phase);
        if (p.steps.hz === STEP_HZ && JSON.stringify(framesOfDigits(p, phase)) !== JSON.stringify(mine)) faults.push(`${p.id} phase ${phase}: the file's digits and the player's rule differ`);
        faults.push(...closureFaults(p, phase, (s) => shownFrame(p, phase, s, STEP_HZ)));
      }
      for (const name in p.curves) if (!shapeNames(p.man, config).includes(name)) faults.push(`${p.id}: ${name} is not a shape of ${p.man}`);
      for (const m of p.marks) if (m.kind === "closed" && closedAt(p, m.best) === null) faults.push(`${p.id}: a closure's best frame lies outside it`);
    }
    expect(faults).toEqual([]);
  });
  it.skipIf(files.length === 0)("every file cut at its widest mouth is on its own last frame at the next step, at all four starts, and that frame is no wider than its first", () => {
    const faults: string[] = [];
    let cuts = 0;
    for (const file of files) {
      const p = readPerformance(JSON.parse(readFileSync(`${dir}/${file}`, "utf8")), () => {});
      if (!p) continue;
      // A shape the file does not list is not moved by the line: 0 here.
      const at = (name: string, frame: number): number => curveAt(p, name, frame) ?? 0;
      // The frame where the jaw is widest: the worst place to be frozen.
      let widest = 0;
      for (let f = 1; f < p.frames; f++) if (at("jawOpen", f) > at("jawOpen", widest)) widest = f;
      const last = p.frames - 1;
      // The file's own end is a resting mouth (FORMAT, section 5): no wider than where the line began.
      if (at("jawOpen", last) > at("jawOpen", 0) + 1 / 255) faults.push(`${p.id}: the jaw of the last frame (${at("jawOpen", last).toFixed(3)}) is wider than the first (${at("jawOpen", 0).toFixed(3)})`);
      for (let start = 40; start < 40 + TICKS_PER_STEP; start++) {
        const world = worldWith(3, p.man, p, start);
        const cutTick = start + Math.round((widest * config.clock.tickHz) / p.hz);
        // The scene clears the line on its next step; the face must be at rest on the first grid line at or after that.
        world.men[p.man].lineId = null;
        const next = Math.ceil(cutTick / TICKS_PER_STEP) * TICKS_PER_STEP;
        cuts += 1;
        for (let tick = next; tick < next + TICKS_PER_STEP; tick++) {
          const face = faceAt({ man: p.man, world, tick, config, lastPerformance: p });
          const wrong = Object.keys(p.curves).filter((name) => isMouthShape(name, p.man, config) && Math.abs(face.shapes[name]! - at(name, last)) > 1e-9);
          if (face.line.frame !== last || wrong.length > 0) {
            faults.push(`${p.id} start ${start}: cut at frame ${widest}, tick ${tick} shows frame ${face.line.frame} (${face.line.state}), not the last frame ${last}${wrong.length ? `; ${wrong[0]} differs` : ""}`);
            break;
          }
        }
      }
    }
    console.log(`faces: ${cuts} cuts at the widest mouth over ${files.length} files`);
    expect(faults).toEqual([]);
  });
  it.skipIf(files.length === 0)("every file under the top temper, every tell and a grin, a puff and a brow of the body: nothing past the top, and no closure frame is opened", () => {
    const faults: string[] = [];
    let faces = 0;
    let closed = 0;
    let most = 0;
    for (const file of files) {
      const p = readPerformance(JSON.parse(readFileSync(`${dir}/${file}`, "utf8")), () => {});
      if (!p) continue;
      const world = worldWith(5, p.man, p, 2);
      world.men[p.man].temper = config.shop.tempers.steps;
      world.men[p.man].tells = ["sal_puffs_faster", "vince_toothpick_stops", "donnie_grins", "donnie_goes_quiet"];
      world.men[p.man].lookPoint = [3, 0.2, 0.5];
      world.men[p.man].lookSince = 30;
      const ticks = Math.ceil(((p.frames - 1) * config.clock.tickHz) / p.hz);
      for (let tick = 0; tick <= 2 + ticks; tick++) {
        const face = faceAt({ man: p.man, world, tick, config, performance: p, lastPerformance: p, body: { smile: 1, puff: 1, brow: 1 }, seat: SEAT });
        faces += 1;
        for (const name in face.shapes) {
          const v = face.shapes[name]!;
          if (v > most) most = v;
          if (!(v >= 0 && v <= TOP)) faults.push(`${p.id} tick ${tick}: ${name} is ${v}`);
        }
        if (!face.line.closed) continue;
        closed += 1;
        // On a closure the mouth is the file's own, whatever the night adds.
        for (const name in face.shapes) {
          if (!isMouthShape(name, p.man, config)) continue;
          const want = curveAt(p, name, face.line.frame) ?? 0;
          if (Math.abs(face.shapes[name]! - want) > 1e-9) {
            faults.push(`${p.id} tick ${tick}: on a closure ${name} is ${face.shapes[name]}, the file says ${want}`);
            break;
          }
        }
      }
      if (faults.length > 20) break;
    }
    console.log(`faces: ${faces} faces of the bake's files with everything the night can add; ${closed} of them on a closure; largest value ${most}`);
    expect(faults).toEqual([]);
  });
  it("says how many files there were", () => {
    console.log(`faces: ${files.length} performance files under ${dir} at the time of this run`);
    expect(phaseOf(5, config.clock.tickHz, STEP_HZ, HZ)).toBe(1);
  });
});

describe("the own thing on the lip", () => {
  it("moves by the head's own numbers for each shape name, and stays put with none", async () => {
    const { rideOf } = await import("../src/faces");
    const rest = [0.01, -0.03, 0.09] as const;
    expect(rideOf(rest, {}, { jawOpen: 1 })).toEqual([0.01, -0.03, 0.09]);
    const at = rideOf(rest, { jawOpen: [0, -0.02, 0.001], mouthPucker: [0, 0, 0.004], notAShape: [1, 1, 1] }, { jawOpen: 0.5, mouthPucker: 1 });
    expect(at[0]).toBeCloseTo(0.01, 9);
    expect(at[1]).toBeCloseTo(-0.04, 9);
    expect(at[2]).toBeCloseTo(0.0945, 9);
  });
});
