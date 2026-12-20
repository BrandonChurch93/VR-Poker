// Use the visible card's thickness, not the (thinner) rules box. The full
// enclosing box is conservative for piercing. To prove proximity, measure
// against the actual rounded triangles instead of that box's missing corners.
import { Box3, BufferGeometry, Matrix4, Mesh, Quaternion, SkinnedMesh, Triangle, Vector3 } from "three";
import { expect, it } from "vitest";
import type { Pose } from "../../src/core/world";
import { fanDownAt, fanFaceToSeat, fanHoldOf, FAN_KEPT_BACK_DEGREES } from "../../src/scenes/men/holds";
import { joinHeld } from "../../src/scenes/men/holds.tool";
import { parseGlb, repoPath } from "../../src/scenes/sal/built/testing";
import { fanCardPose } from "../../src/scenes/table/cards";
import { PROP_GLB_NAME } from "../../src/scenes/table/draw";
import { holdLAt } from "../../src/scenes/table/fanhold";
import donnieTable from "../../src/scenes/table/fanhold.donnie.json";
import { groundAt } from "../../src/scenes/table/things";

function faces(g: BufferGeometry, points: Vector3[]) {
  const at = (i: number) => points[g.index ? g.index.getX(i) : i];
  const out: Triangle[] = [];
  for (let i = 0; i < (g.index?.count ?? g.getAttribute("position").count); i += 3) {
    const a = at(i), b = at(i + 1), c = at(i + 2);
    if (a && b && c) out.push(new Triangle(a, b, c));
  }
  return out;
}

for (const tier of ["rough", "film"] as const) {
  it(`${tier}: Donnie holds the fan against his left fingers without piercing any card`, async () => {
    const props = await parseGlb(repoPath("public", "models", "table", `table_props.${tier}.glb`));
    const card = props.scene.getObjectByName(PROP_GLB_NAME.card.replaceAll(".", ""));
    if (!(card instanceof Mesh)) throw Error("No drawn card");
    const pos = card.geometry.getAttribute("position");
    const paper = Array.from({ length: pos.count }, (_, i) => new Vector3().fromBufferAttribute(pos, i));
    const solid = new Box3().setFromPoints(paper);
    const surface = faces(card.geometry, paper);
    const near = solid.clone().expandByScalar(0.004);
    expect(solid.max.y - solid.min.y).toBeCloseTo(0.0012, 7);
    const man = await joinHeld("Donnie", tier);
    try {
      const vertices: { mesh: SkinnedMesh; i: number; left: boolean; pad: boolean; room: Vector3; local: Vector3 }[] = [];
      const skin: Triangle[] = [];
      const other: Triangle[] = [];
      man.root.traverseVisible((mesh) => {
        if (!(mesh instanceof SkinnedMesh)) return;
        const si = mesh.geometry.getAttribute("skinIndex"), sw = mesh.geometry.getAttribute("skinWeight");
        const points: Vector3[] = [], hand = new Set<Vector3>();
        for (let i = 0; i < si.count; i++) {
          let best = 0;
          for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, best)) best = j;
          const bone = mesh.skeleton.bones[si.getComponent(i, best)].name;
          if (!/^(forearm|upper_arm|hand|(?:thumb|index|middle|ring|little|pinky)_\d)_[LR]$/.test(bone)) continue;
          points[i] = new Vector3();
          const left = bone.endsWith("_L") && !bone.includes("arm");
          if (left) hand.add(points[i]);
          vertices.push({ mesh, i, left, pad: bone.endsWith("_3_L"), room: new Vector3(), local: points[i] });
        }
        // Wrist seams and the other arm can fail the test, never provide the contact.
        for (const f of faces(mesh.geometry, points)) {
          (hand.has(f.a) && hand.has(f.b) && hand.has(f.c) ? skin : other).push(f);
        }
      });
      expect(skin.length).toBeGreaterThan(300);
      expect(other.length).toBeGreaterThan(1000);
      const hold = man.body.holds.L;
      const m = new Matrix4(), inv = new Matrix4(), one = new Vector3(1, 1, 1), tmp = new Vector3();
      let pairs = 0, cuts = 0, air = 0, worst = 0, rest = Infinity, low = Infinity, least = 180;
      let firstCut = "", farthest = "", lowest = "", firstOther = "", otherCuts = 0;
      let portError = 0;
      const replay: { hand: Pose; fan: Pose }[] = [];
      for (const [name, clip] of man.clips) {
        for (let step = 0; step < clip.steps; step++) {
          if (fanDownAt("Donnie", { name, step, as: "PLAYS" }, man.clips)) continue;
          man.pose(name, step);
          man.root.updateMatrixWorld(true);
          const hand: Pose = {
            p: hold.getWorldPosition(new Vector3()).toArray(),
            q: hold.getWorldQuaternion(new Quaternion()).toArray(),
          };
          const fan = fanHoldOf("Donnie", hand);
          replay.push({ hand, fan });
          // The grab port reads a rounded table, not the skinned wrist. Check those two
          // inputs separately, before the trunk and action mixes of table.fanaim.
          const target = fanHoldOf("Donnie", holdLAt(donnieTable, { name, step, as: "PLAYS" }));
          least = Math.min(least, fanFaceToSeat(fan));
          for (const v of vertices) v.mesh.getVertexPosition(v.i, v.room).applyMatrix4(v.mesh.matrixWorld);
          let gap = Infinity;
          for (let i = 0; i < 5; i++) {
            pairs++;
            const pose = fanCardPose(fan, i, 5);
            const aim = fanCardPose(target, i, 5);
            portError = Math.max(portError, tmp.fromArray(pose.p).distanceTo(new Vector3(...aim.p)));
            m.compose(new Vector3(...pose.p), new Quaternion(...pose.q), one);
            inv.copy(m).invert();
            for (const p of paper) {
              tmp.copy(p).applyMatrix4(m);
              const clear = tmp.y - groundAt(tmp.x, tmp.z).y;
              if (clear < low) { low = clear; lowest = `${name}:${step}/${i}`; }
            }
            for (const v of vertices) {
              v.local.copy(v.room).applyMatrix4(inv);
              if (!v.left || !near.containsPoint(v.local)) continue;
              for (const tri of surface) {
                const d = tri.closestPointToPoint(v.local, tmp).distanceTo(v.local);
                gap = Math.min(gap, d);
                if (v.pad && name === "donnie.action.idle-at-the-table.1" && step === 0) rest = Math.min(rest, d);
              }
            }
            let cut = false;
            for (const tri of skin) {
              if (!near.intersectsTriangle(tri)) continue;
              if (solid.intersectsTriangle(tri)) cut = true;
              for (const p of paper) gap = Math.min(gap, tri.closestPointToPoint(p, tmp).distanceTo(p));
            }
            if (cut) { cuts++; firstCut ||= `${name}:${step}/${i}`; }
            if (other.some((f) => solid.intersectsTriangle(f))) {
              otherCuts++;
              firstOther ||= `${name}:${step}/${i}`;
            }
          }
          if (gap > 0.003) air++;
          if (gap > worst) { worst = gap; farthest = `${name}:${step}`; }
        }
      }
      console.info({ tier, pairs, cuts, firstCut, otherCuts, firstOther, rest, air, worst, farthest, low, lowest, least, portError });
      for (const { hand, fan } of replay.reverse()) expect(fanHoldOf("Donnie", hand)).toEqual(fan);
      expect(portError).toBeLessThan(0.001);
      expect(pairs).toBeGreaterThan(4500);
      expect(cuts, firstCut).toBe(0);
      expect(otherCuts, firstOther).toBe(0);
      expect(rest).toBeLessThan(0.003);
      expect(air, farthest).toBe(0);
      expect(low, lowest).toBeGreaterThan(0);
      expect(least).toBeGreaterThanOrEqual(FAN_KEPT_BACK_DEGREES);
    } finally {
      man.dispose();
    }
  }, 120_000);
}
