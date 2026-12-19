// Independent of the grip fit. Query all 698 room triangles in the thing's
// own frame. No card model and no substitute Ø130 disc.
import { Box3, Mesh, Ray, Triangle, Vector3 } from "three";
import type { HandSide, Pose } from "../../src/core/world";
import { skinPoints } from "../../src/hands/grips";
import { qConj, rot, sub } from "../../src/hands/math";
import { kindOf } from "../../src/scenes/table/kinds";
import { buildShopKindMesh } from "../../src/shop/props3d";

export function extinguisherSkin(rough: boolean) {
  const m = buildShopKindMesh("extinguisher", "extinguisher", kindOf("extinguisher"), rough);
  m.updateMatrixWorld(true);
  const box = new Box3().setFromObject(m),
    size = box.getSize(new Vector3());
  const mid = box.getCenter(new Vector3()),
    scale = 0.38 / size.y;
  const faces: { tri: Triangle; lever: boolean; solid: boolean }[] = [];
  m.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const g = o.geometry,
      p = g.attributes.position,
      ix = g.index;
    const point = (i: number) =>
      new Vector3()
        .fromBufferAttribute(p, ix ? ix.getX(i) : i)
        .applyMatrix4(o.matrixWorld)
        .sub(mid)
        .multiplyScalar(scale);
    for (let i = 0; i < (ix?.count ?? p.count); i += 3) {
      const tri = new Triangle(point(i), point(i + 1), point(i + 2));
      const lever = o.material.color.getHexString() === "1f1c1a" && Math.min(tri.a.y, tri.b.y, tri.c.y) > 0.15;
      faces.push({ tri, lever, solid: (ix?.count ?? p.count) !== 6 });
    }
  });
  if (faces.length !== 698 || faces.filter((f) => f.lever).length !== 12) throw Error("check extinguisher geometry");
  const near = new Vector3(),
    delta = new Vector3();
  const ray = new Ray(new Vector3(), new Vector3(0.323, 0.751, 0.5107).normalize());
  function measure(side: HandSide, curl: readonly number[], held: Pose) {
    const inv = qConj(held.q);
    const pads = curl.map((c, i) => {
      let gap = Infinity,
        tipGap = Infinity,
        lever = Infinity;
      const n = new Vector3();
      for (const { at, skin, tip } of skinPoints(side, i, c, 0)) {
        const v = new Vector3(...rot(inv, sub(at, held.p)));
        ray.origin.copy(v);
        let winding = 0;
        for (const { tri, lever: black, solid } of faces) {
          if (solid && ray.intersectTriangle(tri.a, tri.b, tri.c, false, near))
            winding += tri.isFrontFacing(ray.direction) ? -1 : 1;
          tri.closestPointToPoint(v, near);
          const d = delta.subVectors(v, near).length();
          // Wholly inside a component is not clearance. All solids except
          // the two-triangle label have outward-facing normals.
          if (black && d - skin < lever) {
            lever = d - skin;
            n.copy(delta).normalize();
          }
          if (d - skin < gap) gap = d - skin;
          if (tip) tipGap = Math.min(tipGap, d - skin);
        }
        if (winding > 0) throw Error("finger centre inside extinguisher: " + JSON.stringify(v));
      }
      return { gap, tipGap, lever, n };
    });
    const deepest = -Math.min(...pads.map((p) => p.gap));
    return { deepest, pads };
  }
  return measure;
}
