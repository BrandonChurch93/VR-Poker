// THE HEAD'S OWN NUMBERS, WITH NO CAMERA (kit/14-FACES.md, section 9: "lids close fully in a blink").
// The player's half is in tests/faces.live.test.ts: every blink puts the lids at their shut value
// for a whole step. This is the head's half: at that value, does any of the eyeball still show?
// It is measured on the built head file, found by the names of its parts and shapes. The file is
// not in the repo (pipeline/blender/look/rebuild_all.sh makes it), so with no file the test is
// skipped and says so; with a file it is strict.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config, shapeNames } from "../src/core/config";
import { HEAD_NUMBERS_STATED, OWN_THING, PARTS, blinkFace, headNumbersOf, restOf, rideMOf, rideOf } from "../src/faces";
import { eyeShowing, posed, readGlb } from "../src/faces/glb";
import { worldWith } from "./faces.helpers";

// FACES_HEAD_DIR names another folder of head files, for a head built from another branch. Nothing else changes.
const DIR = process.env.FACES_HEAD_DIR ?? "out/work/look/ict_facekit";

for (const tier of ["film", "rough"] as const) {
  const file = `${DIR}/sal-head.${tier}.glb`;
  describe(`Sal's ${tier} head, as built (${file})`, () => {
    const there = existsSync(file);
    if (!there) console.log(`faces: ${file} is not there; the lid check on the ${tier} head did not run. Build it with pipeline/blender/look/rebuild_all.sh --only=ict_facekit`);

    it.skipIf(!there)("carries its parts by name and its shapes by name", () => {
      const glb = readGlb(new Uint8Array(readFileSync(file)));
      for (const part of Object.values(PARTS)) expect(glb.parts.has(part), part).toBe(true);
      const wanted = shapeNames("Sal", config);
      const missing = wanted.filter((n) => !glb.shapeNames.includes(n));
      console.log(`faces: the ${tier} head carries ${glb.shapeNames.length} shapes by name; of the ${wanted.length} of the config it lacks ${missing.length}${missing.length ? `: ${missing.join(", ")}` : ""}`);
      // Whatever the tier, a blink needs its two shapes.
      expect(glb.shapeNames).toContain("eyeBlinkLeft");
      expect(glb.shapeNames).toContain("eyeBlinkRight");
      if (tier === "film") expect(missing).toEqual([]);
    });

    it.skipIf(!there)("says which of its own numbers the file carries, and what it carries is usable", () => {
      const glb = readGlb(new Uint8Array(readFileSync(file)));
      const head = glb.parts.get(PARTS.head)!;
      const thing = glb.parts.get(OWN_THING.Sal!);
      const numbers = headNumbersOf(head.extras);
      const ride = rideMOf(thing?.extras);
      const skin = head.primitives[0]!;
      const partCounts: Record<number, number> = {};
      if (skin.partOfPoint) for (const v of skin.partOfPoint) partCounts[v] = (partCounts[v] ?? 0) + 1;
      console.log(
        `faces: the ${tier} head's own numbers. eyeTurnDegrees: ${numbers ? JSON.stringify(numbers.eyeTurnDegrees) : "not in the file"}; blinkShutAt: ${head.extras.blinkShutAt ? JSON.stringify(head.extras.blinkShutAt) : "not in the file"}; ` +
          `partNumbers: ${head.extras.partNumbers ? JSON.stringify(head.extras.partNumbers) : "not in the file"}; cigar ridesOn: ${thing?.extras.ridesOn ?? "not in the file"}; rideM: ${ride ? `${Object.keys(ride).length} shapes` : "not in the file"}; ` +
          `_PART: ${skin.partOfPoint ? `on ${skin.partOfPoint.length} points, counts ${JSON.stringify(partCounts)}` : "not in the file"}; points of the skin: ${skin.positions.length / 3}`,
      );
      if (numbers) {
        for (const v of Object.values(numbers.eyeTurnDegrees)) expect(v).toBeGreaterThan(0);
        expect(numbers.blinkShutAt.left).toBeLessThanOrEqual(config.faces.checks.maxShapeValue);
        expect(numbers.blinkShutAt.right).toBeLessThanOrEqual(config.faces.checks.maxShapeValue);
      }
      if (ride) {
        // Every name of the ride is a shape of this head, and no move is longer than the head is wide.
        const strangers = Object.keys(ride).filter((n) => !glb.shapeNames.includes(n));
        expect(strangers).toEqual([]);
        let longest = 0;
        let longestName = "";
        for (const [n, m] of Object.entries(ride)) {
          const d = Math.hypot(m[0]!, m[1]!, m[2]!);
          if (d > longest) [longest, longestName] = [d, n];
        }
        console.log(`faces: the ${tier} head's cigar: the longest ride is ${(longest * 1000).toFixed(1)} mm, at ${longestName} 1; at jawOpen 1 it moves ${JSON.stringify(rideOf([0, 0, 0], ride, { jawOpen: 1 }).map((v) => +(v * 1000).toFixed(1)))} mm`);
        expect(longest).toBeLessThan(0.1);
      }
      if (skin.partOfPoint) expect(skin.partOfPoint.length).toBe(skin.positions.length / 3);
    });

    it.skipIf(!there)("the own thing rides with the lip under it: at jawOpen 1 the file's ride and the skin beside the thing move alike", () => {
      const glb = readGlb(new Uint8Array(readFileSync(file)));
      const skin = glb.parts.get(PARTS.head)!.primitives[0]!;
      const thing = glb.parts.get(OWN_THING.Sal!);
      const ride = rideMOf(thing?.extras);
      if (!thing || !ride || !glb.shapeNames.includes("jawOpen")) {
        console.log(`faces: the ${tier} head carries no ride for the own thing; nothing to compare`);
        return;
      }
      const points: number[] = [];
      for (const prim of thing.primitives) {
        for (let i = 0; i < prim.positions.length; i += 3) {
          points.push(prim.positions[i]! * thing.scale[0] + thing.translation[0], prim.positions[i + 1]! * thing.scale[1] + thing.translation[1], prim.positions[i + 2]! * thing.scale[2] + thing.translation[2]);
        }
      }
      // The 24 points of the skin nearest the thing, with every shape at 0.
      const rest = posed(skin, {});
      const near: [number, number][] = [];
      for (let i = 0; i < rest.length / 3; i++) {
        if (skin.partOfPoint && skin.partOfPoint[i] !== 0) continue;
        let best = Infinity;
        for (let j = 0; j < points.length; j += 3) best = Math.min(best, Math.hypot(rest[i * 3]! - points[j]!, rest[i * 3 + 1]! - points[j + 1]!, rest[i * 3 + 2]! - points[j + 2]!));
        near.push([best, i]);
      }
      near.sort((a, b) => a[0] - b[0]);
      const lip = near.slice(0, 24);
      const open = posed(skin, { jawOpen: 1 });
      const skinMove = [0, 0, 0];
      for (const [, i] of lip) for (let k = 0; k < 3; k++) skinMove[k]! += (open[i * 3 + k]! - rest[i * 3 + k]!) / lip.length;
      const thingMove = ride.jawOpen ?? [0, 0, 0];
      const apart = Math.hypot(thingMove[0]! - skinMove[0]!, thingMove[1]! - skinMove[1]!, thingMove[2]! - skinMove[2]!);
      const mm = (v: number[]) => v.map((x) => (x * 1000).toFixed(1)).join(", ");
      console.log(`faces: the ${tier} head at jawOpen 1: the 24 skin points nearest the ${thing.name} (within ${(lip[lip.length - 1]![0] * 1000).toFixed(1)} mm of it) move (${mm(skinMove)}) mm; the file's ride moves the ${thing.name} (${mm(thingMove)}) mm; they end ${(apart * 1000).toFixed(1)} mm apart`);
      // The thing must not be left behind by more than half of what the lip moves. The half is this test's own
      // number (STATED here, no kit number exists for it): a ride taken from other points than the lip's fails it.
      expect(apart).toBeLessThan(0.5 * Math.hypot(skinMove[0]!, skinMove[1]!, skinMove[2]!));
    });

    it.skipIf(!there)("lids close fully in a blink: with the player's blink on the head, no point of an eyeball shows from the front", () => {
      const glb = readGlb(new Uint8Array(readFileSync(file)));
      const head = glb.parts.get(PARTS.head)!;
      const skin = head.primitives[0]!;
      const open = posed(skin, restOf("Sal", config));
      // The head's own numbers when the file carries them; the STATED ones until then.
      const numbers = headNumbersOf(head.extras) ?? HEAD_NUMBERS_STATED;
      const shut = posed(skin, blinkFace({ man: "Sal", world: worldWith(1, "Sal", null), config, head: numbers }));
      const counts: Record<string, { open: number; shut: number; front: number }> = {};
      for (const [side, name] of [["left", PARTS.eyeLeft], ["right", PARTS.eyeRight]] as const) {
        const part = glb.parts.get(name)!;
        const points: number[] = [];
        for (const prim of part.primitives) {
          for (let i = 0; i < prim.positions.length; i += 3) {
            points.push(prim.positions[i]! * part.scale[0] + part.translation[0], prim.positions[i + 1]! * part.scale[1] + part.translation[1], prim.positions[i + 2]! * part.scale[2] + part.translation[2]);
          }
        }
        const eye = Float32Array.from(points);
        const a = eyeShowing(open, skin.indices, eye);
        const b = eyeShowing(shut, skin.indices, eye);
        counts[side] = { open: a.showing, shut: b.showing, front: a.front };
      }
      console.log(`faces: ${tier} head, points of the eyeball that show from the front (of ${counts.left!.front} front points an eye): eyes open, left ${counts.left!.open}, right ${counts.right!.open}; in a blink, left ${counts.left!.shut}, right ${counts.right!.shut}`);
      // The check sees an open eye at all.
      expect(counts.left!.open).toBeGreaterThan(20);
      expect(counts.right!.open).toBeGreaterThan(20);
      expect(counts.left!.shut).toBe(0);
      expect(counts.right!.shut).toBe(0);
    });
  });
}

describe("Sal's rough head against film head", () => {
  const filmFile = `${DIR}/sal-head.film.glb`;
  const roughFile = `${DIR}/sal-head.rough.glb`;
  const bothThere = existsSync(filmFile) && existsSync(roughFile);

  it.skipIf(!bothThere)("cigar rideM matches between rough and film within 0.001 mm for every shape", () => {
    const film = readGlb(new Uint8Array(readFileSync(filmFile)));
    const rough = readGlb(new Uint8Array(readFileSync(roughFile)));
    const filmRide = (film.parts.get("cigar")!.extras as { rideM?: Record<string, number[]> }).rideM ?? {};
    const roughRide = (rough.parts.get("cigar")!.extras as { rideM?: Record<string, number[]> }).rideM ?? {};
    const names = new Set([...Object.keys(filmRide), ...Object.keys(roughRide)]);
    let worstMm = 0;
    let worstName = "";
    for (const k of names) {
      const a = filmRide[k] ?? [0, 0, 0];
      const b = roughRide[k] ?? [0, 0, 0];
      const dMm = Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) * 1000;
      if (dMm > worstMm) {
        worstMm = dMm;
        worstName = k;
      }
    }
    console.log(`faces: rough vs film cigar rideM across ${names.size} shapes: max diff ${worstMm.toFixed(4)} mm${worstName ? ` (${worstName})` : ""}`);
    expect(worstMm).toBeLessThanOrEqual(0.001);
  });
});
