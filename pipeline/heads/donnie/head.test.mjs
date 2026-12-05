// DONNIE'S HEAD FILES, AS THEY SHIP (kit/14-FACES.md, section 3; src/faces/CONTRACT.md, section 8).
// Read with the page's own small reader (src/faces/glb.ts): no browser, no three.js, no camera.
// What is checked on public/assets/men/donnie-head.film.glb and .rough.glb:
//   the parts the page looks for by name; every shape name of the config and none besides; the point
//   caps (film 30,000, rough 8,000) and the 10 MB cap of a file the page loads; the step at the root;
//   the head's own numbers; and that with both blinks at the file's shut value no point of an eyeball
//   shows from the front. A file that is not there fails: both are in the repo.
import { existsSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config, shapeNames } from "../../../src/core/config";
import { PARTS, headNumbersOf } from "../../../src/faces";
import { eyeShowing, posed, readGlb } from "../../../src/faces/glb";

const CAPS = { film: 30000, rough: 8000 };
const MAX_BYTES = 10 * 1024 * 1024;
const ROOT = "donnie_head";

for (const tier of ["film", "rough"]) {
  const file = `public/assets/men/donnie-head.${tier}.glb`;
  describe(`Donnie's ${tier} head, as shipped (${file})`, () => {
    const glb = existsSync(file) ? readGlb(new Uint8Array(readFileSync(file))) : null;

    it("is there and is under 10 MB", () => {
      expect(existsSync(file), file).toBe(true);
      const bytes = statSync(file).size;
      console.log(`donnie head: ${file} is ${bytes} bytes`);
      expect(bytes).toBeLessThan(MAX_BYTES);
    });

    it("carries the parts the page looks for, by name", () => {
      for (const part of Object.values(PARTS)) expect(glb.parts.has(part), part).toBe(true);
      for (const part of ["teeth_upper", "teeth_lower", "gums", "mustache", "hair"]) expect(glb.parts.has(part), part).toBe(true);
      expect(glb.parts.get(PARTS.head).primitives.length).toBe(1);
    });

    it("carries every shape name of the config and no other", () => {
      const wanted = shapeNames("Donnie", config);
      const missing = wanted.filter((n) => !glb.shapeNames.includes(n));
      const extra = glb.shapeNames.filter((n) => !wanted.includes(n));
      console.log(`donnie head: the ${tier} head carries ${glb.shapeNames.length} shape names; of the config's ${wanted.length} it lacks ${missing.length}; it has ${extra.length} besides`);
      expect(missing).toEqual([]);
      expect(extra).toEqual([]);
      // every part that moves names its shapes from the same list, and each shape has one offset a point
      for (const part of glb.parts.values()) {
        for (const prim of part.primitives) {
          for (const [name, offsets] of prim.shapes) {
            expect(wanted, `${part.name}: ${name}`).toContain(name);
            expect(offsets.length, `${part.name}: ${name}`).toBe(prim.positions.length);
          }
        }
      }
    });

    it(`has no more than ${CAPS[tier]} points`, () => {
      let points = 0;
      for (const part of glb.parts.values()) for (const prim of part.primitives) points += prim.positions.length / 3;
      console.log(`donnie head: the ${tier} head has ${points} points (cap ${CAPS[tier]})`);
      expect(points).toBeGreaterThan(1000);
      expect(points).toBeLessThanOrEqual(CAPS[tier]);
    });

    it("carries its own step at its root and its own numbers on the head", () => {
      const root = glb.parts.get(ROOT);
      expect(root, ROOT).toBeTruthy();
      for (const part of Object.values(PARTS)) expect(root.children, part).toContain(part);
      // the step from the body's mount to the head's own origin (the middle of the eye line), metres, in the file's axes
      const step = root.translation;
      console.log(`donnie head: the ${tier} head's step at its root is ${JSON.stringify(step.map((v) => +(v * 1000).toFixed(1)))} mm`);
      expect(Math.hypot(...step)).toBeGreaterThan(0.01);
      expect(Math.hypot(...step)).toBeLessThan(0.2);
      const numbers = headNumbersOf(glb.parts.get(PARTS.head).extras);
      expect(numbers, "eyeTurnDegrees and blinkShutAt on the node head").toBeTruthy();
      for (const v of Object.values(numbers.eyeTurnDegrees)) expect(v).toBeGreaterThan(0);
      expect(numbers.blinkShutAt.left).toBeLessThanOrEqual(config.faces.checks.maxShapeValue);
      expect(numbers.blinkShutAt.right).toBeLessThanOrEqual(config.faces.checks.maxShapeValue);
    });

    it("lids close fully: with both blinks at the file's shut value no point of an eyeball shows from the front", () => {
      const head = glb.parts.get(PARTS.head);
      const skin = head.primitives[0];
      const numbers = headNumbersOf(head.extras);
      const open = posed(skin, {});
      const shut = posed(skin, { eyeBlinkLeft: numbers.blinkShutAt.left, eyeBlinkRight: numbers.blinkShutAt.right });
      const counts = {};
      for (const [side, name] of [["left", PARTS.eyeLeft], ["right", PARTS.eyeRight]]) {
        const part = glb.parts.get(name);
        const points = [];
        for (const prim of part.primitives) {
          for (let i = 0; i < prim.positions.length; i += 3) {
            points.push(prim.positions[i] * part.scale[0] + part.translation[0], prim.positions[i + 1] * part.scale[1] + part.translation[1], prim.positions[i + 2] * part.scale[2] + part.translation[2]);
          }
        }
        const eye = Float32Array.from(points);
        const a = eyeShowing(open, skin.indices, eye);
        const b = eyeShowing(shut, skin.indices, eye);
        counts[side] = { open: a.showing, shut: b.showing, front: a.front };
      }
      console.log(`donnie head: ${tier} head, points of the eyeball that show from the front (of ${counts.left.front} front points an eye): eyes open, left ${counts.left.open}, right ${counts.right.open}; in a blink, left ${counts.left.shut}, right ${counts.right.shut}`);
      expect(counts.left.open).toBeGreaterThan(20);
      expect(counts.right.open).toBeGreaterThan(20);
      expect(counts.left.shut).toBe(0);
      expect(counts.right.shut).toBe(0);
    });
  });
}
