// THE LIPS' POINT COUNTS A PLACE ONCE (the lead's B1805 (4), B1831 (2), Dec 6, 2026).
// `npm run men:holds` reads the point between a man's lips as the mean of the points his two lip shapes move most
// (src/scenes/men/holds.tool.ts `mouthOf`). A head's file may hold a point several times over at one place (where
// the skin is cut for its picture or for an edge); the mean counted every copy, so a head written again with other
// cuts moved the lips' point with no lip moved: Vince's rough head of a291090d read its rim 4.6 mm from the lips
// against the bar of 5 (MEASURED by the men's builder, the lead's B1802 (2)). The reader now counts one point a place
// (`onePointAPlace`). These rows hold that:
//   1. the helper: copies at a place are one, the farthest move of them is kept, places a hair apart stay apart;
//   2. a made head with one side of its lips written three times over reads the mouth of the head written once;
//   3. each built head in the tree, written again with every corner of every triangle as a point of its own (the
//      same skin, each point copied as many times as triangles meet at it), reads the same mouth to a micrometre.
// No browser: the head files are read from this machine's disk, nothing is rendered.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { HELD_MEN, joinHeld, mouthOf, onePointAPlace, type FileSet, type LipPoint } from "../src/scenes/men/holds.tool";

/** The bar, mm: the mouth of a head with copied points from the mouth of the head with none. */
const SAME_MM = 0.001;
const SETS: readonly FileSet[] = ["rough", "film"];
const SHAPES = ["mouthRollUpper", "mouthRollLower"] as const;

const at = (x: number, y: number, z: number, far: number): LipPoint => ({ at: new THREE.Vector3(x, y, z), far });

/** A head of one skin: its points, and how far each lip's shape moves each (0: not that lip's). */
const madeHead = (points: { p: [number, number, number]; upper: number; lower: number }[]): Parameters<typeof mouthOf>[0] => {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points.flatMap((x) => x.p), 3));
  geometry.morphAttributes.position = [
    new THREE.Float32BufferAttribute(points.flatMap((x) => [0, 0, x.upper]), 3),
    new THREE.Float32BufferAttribute(points.flatMap((x) => [0, 0, x.lower]), 3),
  ];
  const mesh = new THREE.Mesh(geometry);
  mesh.morphTargetInfluences = [0, 0];
  mesh.updateMatrixWorld(true);
  const root = new THREE.Group();
  root.add(mesh);
  root.updateMatrixWorld(true);
  return { root, skins: [{ mesh, at: { mouthRollUpper: 0, mouthRollLower: 1 } }] };
};

describe("one point a place: the lips' point does not move with the copies of a point (B1805 (4))", () => {
  it("copies at one place are one point, with the farthest move of them; places 2 micrometres apart stay two; the order is kept", () => {
    const points = [at(0.01, 0.02, 0.03, 1), at(0.02, 0.02, 0.03, 3), at(0.01, 0.02, 0.03, 2), at(0.02, 0.02, 0.030002, 4), at(0.01, 0.02, 0.03, 0.5)];
    const one = onePointAPlace(points);
    expect(one.map((x) => [x.at.x, x.at.y, x.at.z, x.far])).toEqual([
      [0.01, 0.02, 0.03, 2],
      [0.02, 0.02, 0.03, 3],
      [0.02, 0.02, 0.030002, 4],
    ]);
    // What was handed in is left as it was.
    expect(points.map((x) => x.far)).toEqual([1, 3, 2, 4, 0.5]);
  });

  it("a made head with the left of its lips written three times over reads the mouth of the head written once", () => {
    const once = [
      { p: [-0.02, 0.011, 0.1] as [number, number, number], upper: 0.004, lower: 0 },
      { p: [0, 0.012, 0.104] as [number, number, number], upper: 0.005, lower: 0 },
      { p: [0.02, 0.011, 0.1] as [number, number, number], upper: 0.004, lower: 0 },
      { p: [-0.02, -0.011, 0.099] as [number, number, number], upper: 0, lower: 0.004 },
      { p: [0, -0.012, 0.102] as [number, number, number], upper: 0, lower: 0.005 },
      { p: [0.02, -0.011, 0.099] as [number, number, number], upper: 0, lower: 0.004 },
      // A point each shape moves too little to be of the lip: it weighs nothing, written once or often.
      { p: [0, 0.05, 0.09] as [number, number, number], upper: 0.001, lower: 0.001 },
    ];
    const left = once.filter((x) => x.p[0] < 0);
    const thrice = [...once, ...left, ...left];
    const a = mouthOf(madeHead(once));
    const b = mouthOf(madeHead(thrice));
    console.log(`MEASURED made head: the mouth written once [${a.toArray().map((v) => (v * 1000).toFixed(3)).join(", ")}] mm, with its left written three times [${b.toArray().map((v) => (v * 1000).toFixed(3)).join(", ")}] mm, apart ${(a.distanceTo(b) * 1000).toFixed(4)} mm`);
    expect(a.x * 1000, "the mouth of a head the same left and right is in its middle, mm").toBeCloseTo(0, 3);
    expect(a.distanceTo(b) * 1000, "the mouth with copied points from the mouth with none, mm").toBeLessThan(SAME_MM);
  });

  for (const who of HELD_MEN)
    for (const set of SETS)
      it(`${who}, ${set}: his built head with every triangle's corners written as points of their own reads the same mouth to ${SAME_MM} mm`, async () => {
        const man = await joinHeld(who, set, true);
        try {
          const head = man.head!;
          man.root.updateMatrixWorld(true);
          const before = mouthOf(head);
          const counts = SHAPES.map((shape) => {
            let points = 0;
            const places = new Set<string>();
            const d = new THREE.Vector3();
            for (const skin of head.skins) {
              const k = skin.at[shape];
              const moves = k === undefined ? undefined : skin.mesh.geometry.morphAttributes.position?.[k];
              if (!moves) continue;
              const position = skin.mesh.geometry.getAttribute("position");
              for (let i = 0; i < moves.count; i++) {
                if (d.fromBufferAttribute(moves, i).length() <= 0) continue;
                points += 1;
                places.add(`${position.getX(i)},${position.getY(i)},${position.getZ(i)}`);
              }
            }
            return `${shape} moves ${points} points at ${places.size} places`;
          });
          let copied = 0;
          for (const skin of head.skins) {
            const was = skin.mesh.geometry;
            expect(was.index, "the head's skin names its points by number (else this row copies nothing)").not.toBeNull();
            skin.mesh.geometry = was.toNonIndexed();
            copied += skin.mesh.geometry.getAttribute("position").count - was.getAttribute("position").count;
          }
          expect(copied, "points written more than once").toBeGreaterThan(0);
          const after = mouthOf(head);
          const apartMm = before.distanceTo(after) * 1000;
          console.log(`MEASURED ${who} ${set}: ${counts.join("; ")}; ${copied} points more with every corner its own; the mouth moved ${apartMm.toFixed(4)} mm`);
          expect(apartMm, "the mouth with copied points from the mouth of the file as it is, mm").toBeLessThan(SAME_MM);
        } finally {
          man.dispose();
        }
      }, 120000);
});
