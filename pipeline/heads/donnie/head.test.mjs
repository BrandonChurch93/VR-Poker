// DONNIE'S HEAD FILES, AS THEY SHIP (kit/14-FACES.md, section 3; src/faces/CONTRACT.md, section 8).
// Read with the page's own small reader (src/faces/glb.ts): no browser, no three.js, no camera.
// What is checked on public/assets/men/donnie-head.film.glb and .rough.glb:
//   the parts the page looks for by name (film: each its own node; rough: few meshes, the parts told apart by
//   `_PART` on every point, and the caps of 4 draws and 14,000 triangles); every shape name of the config and none besides; the point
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
// the rough head's share of the frame (the lead, B373, B378 and Dec 4, 11:55 PM MT): 4 draws, 14,000 triangles
const ROUGH_CAPS = { draws: 4, triangles: 14000 };
const ROUGH_HOLDS = { head: ["skin", "mouth_interior", "hair", "fringe", "brow_L", "brow_R", "mustache"], mouth: ["gums", "tongue", "teeth_upper", "teeth_lower"] };
const MIN_POINTS = { skin: 2000, hair: 500 };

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
      if (tier === "film") {
        for (const part of ["teeth_upper", "teeth_lower", "gums", "mustache", "hair"]) expect(glb.parts.has(part), part).toBe(true);
      } else {
        // the rough head is few draws (B373, B378): hair, brows and mustache are in the mesh `head`, the teeth, gums and
        // tongue in the mesh `mouth`. Each is still there and told apart: every point carries `_PART`, and the node's
        // `extras.partNumbers` names the numbers.
        for (const [node, held] of Object.entries(ROUGH_HOLDS)) {
          const part = glb.parts.get(node);
          expect(part, node).toBeTruthy();
          expect(part.primitives.length, node).toBe(1);
          const numbers = part.extras.partNumbers;
          const ofPoint = part.primitives[0].partOfPoint;
          expect(ofPoint, `${node}: _PART`).toBeTruthy();
          const counts = {};
          for (const name of held) {
            expect(numbers[name], `${node}: the number of ${name}`).toBeTypeOf("number");
            counts[name] = ofPoint.reduce((n, v) => n + (v === numbers[name] ? 1 : 0), 0);
            expect(counts[name], `${node}: points of ${name}`).toBeGreaterThan(MIN_POINTS[name] ?? 20);
          }
          expect(Object.values(counts).reduce((a, b) => a + b, 0), `${node}: every point is of a named part`).toBe(ofPoint.length);
          console.log(`donnie head: the rough mesh ${node} holds ${JSON.stringify(counts)}`);
        }
      }
      expect(glb.parts.get(PARTS.head).primitives.length).toBe(1);
    });

    if (tier === "rough") {
      it(`is no more than ${ROUGH_CAPS.draws} draws and ${ROUGH_CAPS.triangles} triangles, and one mesh says it casts the shadow`, () => {
        let draws = 0;
        let triangles = 0;
        const casts = [];
        for (const part of glb.parts.values()) {
          draws += part.primitives.length;
          for (const prim of part.primitives) triangles += prim.indices.length / 3;
          if (part.primitives.length > 0) expect(part.extras.castShadow, `${part.name}: extras.castShadow`).toBeTypeOf("boolean");
          if (part.extras.castShadow === true) casts.push(part.name);
        }
        console.log(`donnie head: the rough head is ${draws} draws and ${triangles} triangles (caps ${ROUGH_CAPS.draws} and ${ROUGH_CAPS.triangles}); the shadow is cast by ${JSON.stringify(casts)}`);
        expect(draws).toBeLessThanOrEqual(ROUGH_CAPS.draws);
        expect(triangles).toBeLessThanOrEqual(ROUGH_CAPS.triangles);
        expect(casts).toEqual([PARTS.head]);
      });
    }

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

    it("says which mesh casts on the glTF mesh as on its node, and names no material the film file does not", () => {
      // The game's count reads `meshes[].extras.castShadow` (tests/scene.men.heads.test.ts) and three's loader reads the
      // node's too: the word stood on the node alone, and the file read as 4 casting where the loader made 1 cast (B624).
      const json = (f) => {
        const b = readFileSync(f);
        return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString("utf8"));
      };
      const j = json(file);
      let said = 0;
      for (const node of j.nodes) {
        if (node.mesh === undefined) continue;
        const onNode = node.extras?.castShadow;
        const onMesh = j.meshes[node.mesh].extras?.castShadow;
        expect(onMesh, `${node.name}: the mesh's word against the node's`).toBe(onNode);
        if (onNode !== undefined) said++;
      }
      if (tier === "rough") {
        expect(said).toBe(ROUGH_CAPS.draws);
        const film = new Set(json("public/assets/men/donnie-head.film.glb").materials.map((m) => m.name));
        for (const m of j.materials) expect(film.has(m.name), `material ${m.name} is a name of the film file`).toBe(true);
      }
    });
  });
}

describe("Donnie's laughing eyes, as donnie.json sets them", () => {
  it("mixes the lids' ends with the blink by shares that add up to 1 at the values the open laugh plays", () => {
    const d = JSON.parse(readFileSync("pipeline/heads/donnie/donnie.json", "utf8"));
    const ends = d.lidForms.endsClose;
    let sum = 0;
    for (const [shape, share] of Object.entries(ends.shapes)) sum += share * ends.playedAt[shape];
    expect(sum).toBeCloseTo(1, 2);
    const laugh = d.presets["open laugh"];
    for (const [shape, value] of Object.entries(ends.playedAt)) {
      expect(laugh[shape + "Left"] ?? laugh[shape], `${shape} in the open laugh`).toBeCloseTo(value, 3);
    }
  });
});
