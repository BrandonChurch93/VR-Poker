// THE MAN'S OWN THING OUT OF HIS MOUTH (`body.thingOut`, the lead's ruling of Dec 2, 2026; CONTRACT request 11).
// While Sal's cigar is in his hand his lips must not hold the clench (`sal_cigarClench`) of the rest face or of
// a line. The scene knows where the cigar is at every tick and passes 0 (in his mouth) to 1 (in his hand); the
// face player scales the man's own shapes by 1 minus it, last of all. Left out or 0: the face of before.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { faceAt, ownShapes, readPerformance, restOf } from "../src/faces";
import { worldWith } from "./faces.helpers";

const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1e-9);
const rest = restOf("Sal", config);
const atRest = (body: { thingOut?: number; puff?: number; smile?: number } | undefined) => faceAt({ man: "Sal", world: emptyWorld(config, 7), tick: 600, config, stepped: false, body }).shapes;

describe("the man's own thing out of his mouth (body.thingOut)", () => {
  it("Sal's own shape is the clench, and his rest face holds it", () => {
    expect(ownShapes("Sal", config)).toEqual(["sal_cigarClench"]);
    expect(rest.sal_cigarClench).toBeGreaterThan(0);
  });

  it("at rest: 0, 0.5 and 1 leave the whole clench, half of it and none of it", () => {
    for (const out of [0, 0.5, 1]) near(atRest({ thingOut: out }).sal_cigarClench!, rest.sal_cigarClench! * (1 - out));
  });

  it("0, left out, or no body numbers at all: the same face, shape for shape", () => {
    expect(atRest({ thingOut: 0 })).toEqual(atRest(undefined));
    expect(atRest({})).toEqual(atRest(undefined));
    expect(atRest({ smile: 0.5, thingOut: 0 })).toEqual(atRest({ smile: 0.5 }));
  });

  it("no other shape moves, and a number outside 0 to 1 counts as 0 or 1", () => {
    const whole = atRest({ smile: 0.5 });
    for (const out of [0.5, 1]) {
      const f = atRest({ smile: 0.5, thingOut: out });
      for (const name of Object.keys(whole)) if (name !== "sal_cigarClench") expect(f[name]).toBe(whole[name]);
    }
    expect(atRest({ thingOut: 3 }).sal_cigarClench).toBe(0);
    expect(atRest({ thingOut: -2 })).toEqual(atRest(undefined));
  });

  it("in a line too: at every tick of a baked row the clench is the line's own, times 1 minus thingOut", () => {
    const p = readPerformance(JSON.parse(readFileSync("public/faces/D1.r03.json", "utf8")), () => {})!;
    const world = worldWith(3, "Sal", p, 0);
    let moved = 0;
    for (let tick = 0; tick < p.frames; tick++) {
      const whole = faceAt({ man: "Sal", world, tick, config, performance: p }).shapes;
      for (const out of [0, 0.5, 1]) {
        const f = faceAt({ man: "Sal", world, tick, config, performance: p, body: { thingOut: out } }).shapes;
        if (Math.abs(f.sal_cigarClench! - whole.sal_cigarClench! * (1 - out)) > 1e-9) throw new Error(`tick ${tick}, thingOut ${out}: clench ${f.sal_cigarClench}, the line's own ${whole.sal_cigarClench}`);
        if (out === 0.5 && f.jawOpen !== whole.jawOpen) throw new Error(`tick ${tick}: the jaw moved with thingOut`);
      }
      if (whole.sal_cigarClench! < rest.sal_cigarClench! - 0.01) moved++;
    }
    // the row is a laugh: since the lead's ruling of 2 December 2026, 4:50 PM MT the line holds the rest's clench
    // through its pulses (before it, the line let go of some of it there, the sheet's 0.7, and this line asked
    // for more than 0). So the scaling above is tested on the whole clench at every tick of the row.
    expect(p.frames).toBeGreaterThan(100);
    expect(rest.sal_cigarClench).toBe(1);
    expect(moved).toBe(0);
  });

  it("the other men: only a man's own shapes are scaled (Vince's toothpick bite), and nothing else of his face moves", () => {
    for (const man of ["Vince", "Donnie"] as const) {
      const f = (body: { thingOut: number } | undefined) => faceAt({ man, world: emptyWorld(config, 7), tick: 600, config, stepped: false, body }).shapes;
      const own = ownShapes(man, config), whole = f(undefined), out = f({ thingOut: 1 });
      for (const name of Object.keys(whole)) expect(out[name]).toBe(own.includes(name) ? 0 : whole[name]);
    }
  });
});
