// THE HEAD'S OWN NUMBERS, WITH NO CAMERA (kit/14-FACES.md, section 9: "lids close fully in a blink").
// The player's half is in tests/faces.live.test.ts: every blink puts the lids at their shut value
// for a whole step. This is the head's half: at that value, does any of the eyeball still show?
// It is measured on the built head file, found by the names of its parts and shapes. The file is
// not in the repo (pipeline/blender/look/rebuild_all.sh makes it), so with no file the test is
// skipped and says so; with a file it is strict.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config, shapeNames } from "../src/core/config";
import { HEAD_NUMBERS_STATED, PARTS, blinkFace, restOf } from "../src/faces";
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

    it.skipIf(!there)("lids close fully in a blink: with the player's blink on the head, no point of an eyeball shows from the front", () => {
      const glb = readGlb(new Uint8Array(readFileSync(file)));
      const head = glb.parts.get(PARTS.head)!;
      const skin = head.primitives[0]!;
      const open = posed(skin, restOf("Sal", config));
      const shut = posed(skin, blinkFace({ man: "Sal", world: worldWith(1, "Sal", null), config, head: HEAD_NUMBERS_STATED }));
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
