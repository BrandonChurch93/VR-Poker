// THE LIDS AND THE ONE EYEBROW OF THE STARING ROWS (the lead's B8084, Dec 15, 2026). No camera.
// script/lines.json, `detail`: C11.08 "2nd time; he stares back and never blinks"; C11.05 "he blinks first";
// C11.06 "after 5 seconds. Before that he only raises an eyebrow."
// What these hold, by ticks, on the shipped files public/faces/C11.05.json, C11.06.json and C11.08.json:
//   Vince, C11.08: no blink of his shows from the row's first tick to its last, where one of his own would fall;
//   Sal, C11.05: one slow blink begins on the row's first tick, shuts the lids, and is over before his word;
//   a hold outside a row (`lids: "open"` of the body's numbers): no blink shows while it stands;
//   one eyebrow (`browOne` of the body's numbers): his left brow alone goes up, the mouth and lids do not move.
// What is NOT here: who sets `lids` and `browOne` (the men's line acts), and a night in which a stare is told to
// the talk: these rows are said in no walked night today.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { HEAD_NUMBERS_STATED, MEN, blinkAt, blinkStarts, blinkTicks, faceAt, isMouthShape, readPerformance } from "../src/faces";
import type { BodyFace, Performance } from "../src/faces";
import { ROW_BLINK_SLOW, ROW_LIDS, oneBrowMixOf, rowBlinkAt } from "../src/faces/live";
import type { ManName } from "../src/game/events";
import { SEAT, TICKS_PER_STEP, worldWith } from "./faces.helpers";

const fileOf = (id: string): Performance => {
  const p = readPerformance(JSON.parse(readFileSync(`public/faces/${id}.json`, "utf8")), () => {});
  if (!p) throw new Error(`public/faces/${id}.json was refused`);
  return p;
};
const C1108 = fileOf("C11.08");
const C1105 = fileOf("C11.05");
const C1106 = fileOf("C11.06");
const B = blinkTicks(config);
const SHUT = HEAD_NUMBERS_STATED.blinkShutAt.left;
const SEEDS = Array.from({ length: 30 }, (_, i) => i + 1);

const face = (man: ManName, world: ReturnType<typeof worldWith>, tick: number, p: Performance | null, stepped: boolean, body?: BodyFace) =>
  faceAt({ man, world, tick, config, performance: p, lastPerformance: p, seat: SEAT, stepped, ...(body ? { body } : {}) });

describe("the table of rows the script names lids for", () => {
  it("names C11.08 for Vince (open) and C11.05 for Sal (one blink), as the script's detail says, and no other row", () => {
    const lines = JSON.parse(readFileSync("script/lines.json", "utf8")) as { id: string; speaker: string; detail: string }[] | { lines: { id: string; speaker: string; detail: string }[] };
    const rows = Array.isArray(lines) ? lines : lines.lines;
    const of = (id: string) => rows.find((r) => r.id === id)!;
    expect(Object.keys(ROW_LIDS).sort()).toEqual(["C11.05", "C11.08"]);
    expect(of("C11.08").speaker).toBe("Vince");
    expect(of("C11.08").detail).toContain("never blinks");
    expect(ROW_LIDS["C11.08"]).toEqual({ man: "Vince", lids: "open" });
    expect(of("C11.05").speaker).toBe("Sal");
    expect(of("C11.05").detail).toContain("blinks first");
    expect(ROW_LIDS["C11.05"]).toEqual({ man: "Sal", lids: "blink" });
    expect(of("C11.06").detail).toContain("only raises an eyebrow");
  });
});

describe("Vince, C11.08: he stares back and never blinks", () => {
  it("no blink of his shows from the row's first tick to its last, where one of his own falls inside it; after it his own stand", () => {
    let fell = 0;
    for (const seed of SEEDS) {
      // The row is laid over one of his own blinks: it begins 20 ticks before the first that begins after tick 600.
      const own = blinkStarts(seed, "Vince", 4000, config).find((t) => t > 600)!;
      const since = own - 20;
      const world = worldWith(seed, "Vince", C1108, since);
      const until = world.men.Vince.lineUntil;
      const plain = worldWith(seed, "Vince", null);
      expect(own + B).toBeLessThanOrEqual(until);
      let ownShut = 0;
      for (let t = since; t < until; t++) {
        ownShut = Math.max(ownShut, blinkAt(plain, "Vince", t, config, SEAT));
        expect(rowBlinkAt(world, "Vince", t, config)).toBe(0);
        expect(blinkAt(world, "Vince", t, config, SEAT)).toBe(0);
        for (const stepped of [true, false]) {
          const f = face("Vince", world, t, C1108, stepped);
          expect(f.blink).toBe(0);
          expect(f.shapes.eyeBlinkLeft ?? 0).toBeLessThan(0.5 * SHUT);
          expect(f.shapes.eyeBlinkRight ?? 0).toBeLessThan(0.5 * SHUT);
        }
      }
      // Without the row his own blink shut the lids inside those ticks.
      expect(ownShut).toBe(1);
      fell += 1;
      // Before the row and from its last tick on, his own blinks are what they were.
      for (const t of [since - 1, until, until + 1, until + 600]) {
        expect(rowBlinkAt(world, "Vince", t, config)).toBeNull();
        expect(blinkAt(world, "Vince", t, config, SEAT)).toBe(blinkAt(plain, "Vince", t, config, SEAT));
      }
    }
    expect(fell).toBe(SEEDS.length);
  });

  it("is his row alone: another man with the row's id in his state, and Vince with another row, blink as ever", () => {
    for (const seed of [2, 27, 1987]) {
      const sal = worldWith(seed, "Sal", C1108, 100);
      const vince = worldWith(seed, "Vince", C1106, 100);
      for (let t = 100; t < 400; t++) {
        expect(rowBlinkAt(sal, "Sal", t, config)).toBeNull();
        expect(rowBlinkAt(vince, "Vince", t, config)).toBeNull();
      }
    }
  });
});

describe("Sal, C11.05: he blinks first", () => {
  it("one slow blink begins on the row's first tick, shuts the lids, and is over before his word; no other of his shows in the row", () => {
    const close = Math.max(1, Math.round(B * config.faces.live.blinkCloseShare));
    const shutTicks = config.faces.live.blinkShutTicks;
    const whole = ROW_BLINK_SLOW * B;
    // The word of the row ("Damn.") begins on this frame of the file; at 60 a second a frame is a tick.
    expect(C1105.hz).toBe(config.clock.tickHz);
    const word = C1105.words[0]![0];
    expect(whole).toBeLessThanOrEqual(word);
    for (const seed of SEEDS) {
      for (const since of [600, 601, 602, 603, 1234 + seed]) {
        const world = worldWith(seed, "Sal", C1105, since);
        const until = world.men.Sal.lineUntil;
        const shut: number[] = [];
        for (let t = since; t < until; t++) {
          const v = blinkAt(world, "Sal", t, config, SEAT);
          expect(face("Sal", world, t, C1105, false).blink).toBe(v);
          if (v === 1) shut.push(t);
          if (t >= since + whole) expect(v).toBe(0);
          else if (t < since + ROW_BLINK_SLOW * close) expect(v).toBeGreaterThan(0);
        }
        // Shut on exactly these ticks: his own blink's shape reads 1 on the last tick of its close and on its
        // shut ticks (blinkShape), and each of those lasts ROW_BLINK_SLOW ticks here.
        expect(shut).toEqual(Array.from({ length: ROW_BLINK_SLOW * (shutTicks + 1) }, (_, i) => since + ROW_BLINK_SLOW * (close - 1) + i));
        // Drawn in steps, a step inside the blink shows the lids shut, on the head's own shut value.
        let shown = 0;
        for (let t = since; t < since + whole; t++) {
          const f = face("Sal", world, t, C1105, true);
          if (f.blink === 1) {
            shown += 1;
            expect(f.shapes.eyeBlinkLeft ?? 0).toBeGreaterThanOrEqual(0.9 * SHUT);
            expect(f.shapes.eyeBlinkRight ?? 0).toBeGreaterThanOrEqual(0.9 * SHUT);
          }
        }
        expect(shown).toBeGreaterThanOrEqual(TICKS_PER_STEP);
        // On the first tick of his word the lids are open again.
        expect(face("Sal", world, since + word, C1105, false).blink).toBe(0);
      }
    }
  });
});

describe("a hold outside a row, and the one eyebrow", () => {
  it("lids \"open\" of the body's numbers: no blink of the man shows on any tick of ten minutes; without it he blinks", () => {
    const ticks = 10 * 60 * config.clock.tickHz;
    for (const man of MEN) {
      const world = worldWith(11, man, null);
      let own = 0;
      for (let t = 0; t < ticks; t += 1) {
        if (blinkAt(world, man, t, config, SEAT) === 1) own += 1;
      }
      expect(own).toBeGreaterThan(50);
      for (let t = 0; t < ticks; t += TICKS_PER_STEP) expect(face(man, world, t, null, true, { lids: "open" }).blink).toBe(0);
    }
  });

  it("browOne: Vince's left brow alone goes up by the brow-up mix's left keys; the right brow, the mouth and the lids stay", () => {
    const mix = oneBrowMixOf(config.faces.live.browUpMix as Record<string, number>);
    expect(Object.keys(mix)).toEqual(["browOuterUpLeft"]);
    const world = worldWith(5, "Vince", null);
    for (const tick of [40, 400, 4000]) {
      const none = face("Vince", world, tick, null, true, {});
      for (const amount of [0.5, 1]) {
        const up = face("Vince", world, tick, null, true, { browOne: amount });
        expect((up.shapes.browOuterUpLeft ?? 0) - (none.shapes.browOuterUpLeft ?? 0)).toBeCloseTo(amount * mix.browOuterUpLeft!, 6);
        expect(up.shapes.browOuterUpRight ?? 0).toBeLessThanOrEqual(none.shapes.browOuterUpRight ?? 0);
        expect(up.blink).toBe(none.blink);
        expect(up.head).toEqual(none.head);
        expect(up.eyes).toEqual(none.eyes);
        for (const name of Object.keys(up.shapes)) {
          if (isMouthShape(name, "Vince", config) && name === "jawOpen") expect(up.shapes[name]).toBeLessThanOrEqual(none.shapes[name] ?? 0);
        }
      }
      // Left out, or at 0, nothing of the face changes.
      expect(JSON.stringify(face("Vince", world, tick, null, true, { browOne: 0 }))).toBe(JSON.stringify(none));
    }
  });
});
