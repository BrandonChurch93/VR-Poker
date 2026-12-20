import { readFileSync } from "node:fs";
import { Triangle, Vector3 } from "three";
import { expect, it } from "vitest";
import { readGlb } from "../../src/faces/glb";
import { eyeShapes } from "../../src/faces/live";
import { MEN } from "../../src/faces/names";
import { facet, Tree } from "../../tools/face-contact/crossings";
import { loadContactHead } from "../../tools/face-contact/mesh";
import { coreMasks, measurePose, readPair } from "../../tools/face-contact/measure";
import { catalogue, faceFor } from "../../tools/face-contact/poses";

const sheet = (z: number) => new Tree([facet(new Triangle(
  new Vector3(-0.01, -0.01, z), new Vector3(0.01, -0.01, z), new Vector3(0, 0.01, z),
), 0)]);

it("separates a deliberate puncture from clean separation, lining contact and occluded contact", () => {
  const hard = new Tree([facet(new Triangle(
    new Vector3(-0.002, -0.002, -0.001), new Vector3(0.002, -0.002, -0.001), new Vector3(0, 0.002, 0.001),
  ), 23)]);
  const skin = sheet(0), back = sheet(-0.004), front = sheet(0.004);
  const clean = readPair(hard, front, back, [["lip"]], ["lip"]);
  expect(clean).toEqual({ skin: 0, lining: 0, cores: 0, exposed: 0, confirmed: 0 });
  const through = readPair(hard, skin, back, [["lip"]], ["lip"]);
  expect(through).toMatchObject({ skin: 1, lining: 0, cores: 1, exposed: 1, confirmed: 1 });
  expect(through.example).toMatchObject({ sourceTriangle: 23, skinTriangle: 0, markers: ["lip"] });
  expect(through.example!.segmentM).toBeCloseTo(0.002, 10);
  expect(readPair(hard, front, skin, [["lip"]], ["lip"])).toMatchObject({ skin: 0, lining: 1, confirmed: 0 });
  expect(readPair(hard, skin, front, [["lip"]], ["lip"])).toMatchObject({ skin: 1, exposed: 0, confirmed: 0 });
  expect(readPair(hard, skin, back, [["leftLid"]], [])).toMatchObject({ exposed: 1, confirmed: 0 });
  expect(readPair(hard, skin, back, [["leftLid"]], ["leftLid"])).toMatchObject({ exposed: 1, confirmed: 1 });
});

for (const man of MEN) for (const tier of ["film", "rough"] as const) {
  it(man + " " + tier + ": uses actual labels, triangles, named shapes, turns and mood weights", async () => {
    const lab = await loadContactHead(man, tier);
    const { poses, missingRequiredShapes, moods } = catalogue(lab.head);
    const glb = readGlb(readFileSync(lab.geometry.file));
    expect(missingRequiredShapes).toEqual([]);
    expect(poses.filter(p => p.name.startsWith("shape:")).map(p => p.name.slice(6)).sort()).toEqual([...glb.shapeNames].sort());
    expect(poses.filter(p => p.name.startsWith("mood:") && p.name.endsWith("@1"))).toHaveLength(moods);
    expect(poses.some(p => p.name.startsWith("mood:") && !p.name.endsWith("@1"))).toBe(true);
    const head = glb.parts.get("head")!.primitives[0];
    for (const [label, key] of [[1, "upper"], [2, "lower"], [3, "tongue"]] as const) {
      const separate = man === "Donnie" && key !== "tongue";
      const p = separate ? glb.parts.get("teeth_" + key)!.primitives[0] : head;
      let n = 0;
      for (let i = 0; i < p.indices.length; i += 3)
        if (separate || [0, 1, 2].every(j => p.partOfPoint![p.indices[i + j]] === label)) n++;
      expect(n).toBeGreaterThan(0);
      expect(lab.trees[key].count).toBe(n);
    }
    const { masks, counts } = coreMasks(lab);
    expect(Object.values(counts).every(v => v > 0)).toBe(true);
    const neutral = faceFor(lab.head, poses.find(p => p.name === "base")!);
    const base = measurePose(lab, masks, neutral);
    // Undeformed sockets really do intersect; that alone must not fail a lid.
    expect(base.left.skin + base.right.skin).toBeGreaterThan(0);
    expect(base.left.confirmed + base.right.confirmed).toBe(0);
    const turned = faceFor(lab.head, poses.find(p => p.name === "turn:eyeLookOutLeft")!);
    const before = lab.parts[1].points.map(p => p.clone());
    const weights: Record<string, number> = {};
    eyeShapes(turned.eyes, lab.head.numbers, weights);
    expect(weights.eyeLookOutLeft).toBeCloseTo(turned.shapes.eyeLookOutLeft, 10);
    lab.pose(turned);
    expect(lab.parts[1].points.some((v, i) => v.distanceTo(before[i]) > 0.001)).toBe(true);
    lab.pose(neutral);
    expect(lab.parts[1].points.every((v, i) => v.distanceTo(before[i]) < 1e-10)).toBe(true);
    if (man === "Donnie") {
      // Compare a real sparse displacement to an independent named GLB
      // decoder. Sibling translations cancel; gums are not a substitute.
      const upper = lab.parts.find(p => p.mesh.name === "teeth_upper")!;
      const source = glb.parts.get("teeth_upper")!.primitives[0];
      const [name, delta] = [...source.shapes].find(([, d]) => d.some(v => v !== 0))!;
      const j = Math.floor(delta.findIndex(v => v !== 0) / 3);
      const rest = upper.points[j].clone();
      lab.pose(faceFor(lab.head, { name, shapes: { [name]: 1 } }));
      const expected = new Vector3().fromArray(delta, j * 3);
      expect(upper.points[j].clone().sub(rest).distanceTo(expected)).toBeLessThan(1e-9);
    }
  });
}
