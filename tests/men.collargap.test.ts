// DONNIE'S RIB BAND'S FRONT END AGAINST HIS JACKET'S FRONT EDGE'S TOP, FROM HIS SIDE (the lead's B1797 (3), Dec 6, 2026).
//
// On the approved P3 the black rib band of his jacket runs from the nape down the opening's edge and ends where the
// jacket's front edge ends, at the zipper's top: the head's builder's two marks on his copy of P3 stand 6 px apart on a
// head 342 px high, 0.018 of the head's height (pipeline/heads/donnie/tripo/chin_collar.py at d34575f8,
// pipeline/look/bench/donnie_head_tripo/head_seat/p3_two_points_*__d34575f8.json on agent/head-donnie). On the body
// files of 2fbdb30f the band was a level ring round the neck whose front end stood 0.145 (rough) and 0.135 (film) of
// the head's height behind the jacket's front edge's top (his reading on 722a66e5; this row's own reading of the same
// files is printed by it). Against the jacket's back outline under the collar the jacket's front edge stood where P3's
// does (0.546 against 0.550) and the band's front end did not (0.402 against 0.532): the band was short.
//
// THE BARS, said here and not tuned toward (the lead's B1797 (3) and B1809 (4)), on each tier:
//   1. the gap between the band's front end and the jacket's front edge's top is within ROOM (0.02) of P3's 0.018;
//   2. the band's front end stands within BACK_ROOM (0.03) of P3's 0.532 of the head's height in front of the third
//      mark, which neither of the two moves: the jacket's back outline under the collar's back. On the copy of P3 that
//      mark was read at row 425 (x 1341), where the back's outline comes out from under the hair, 10 to 17 px under
//      where the band's lower edge runs into the hair (a px there is about a mm). Here it is the greatest x at which
//      the jacket's faces cross the height BACK_UNDER_RIM_M under the highest point of the jacket's rim at his back.
//
// How it is read. In Node with three.js, no page and no light: the body and head files this tree holds, as the game
// joins them (joinDonnie, headOf), seated (seatDonnie), at the file's rest (`pose("", 0)`). Every point is put where
// the skin puts it in the room. He faces the room's -x at his seat (the head's builder's side camera stands at +z and
// he looks left in its picture); "behind" is +x.
//   the rib band      film: the draw donnie_jacket_rib. rough: the points of the one painted draw donnie_body whose
//                     paint is the rib's own black (0.008, 0.008, 0.010; the jacket's satin is 0.006, 0.006, 0.008).
//                     Of these, the ones that stand higher than BAND_UNDER_NECK_M under the bone `neck` (the waist's
//                     hem is the same cloth and stands at his hips). Its front end: the least x of them.
//   the jacket's front edge's top   film: the draw donnie_jacket_body. rough: the painted draw's points in the satin's
//                     black. Of these, the ones within OPEN_REACH_M of his middle (so the sleeves' stripes are out),
//                     more than FRONT_OF_NECK_M in front of the bone `neck` and no lower than RIM_UNDER_NECK_M under
//                     it (the jacket's top rim); of each side of his middle the one nearest his middle (the corner
//                     where the opening's edge meets the rim, where the zipper's line ends); the mean of the two x.
//   the head's height HEAD_HEIGHT_M, STATED from the head's builder's record chin_against_collar_*__722a66e5.json: crown
//                     row 60.2 to the chin's lowest row 511 in his rough side still, 450.8 px at 0.757 mm a px. The
//                     chin's lowest row is a hand's mark (no point of the file), so it is a number here and not read.
// This row reads the files' own rest, where his chest is not turned. The side stills of the page hold the take's frame
// 33, where his chest is turned and the near corner of the jacket stands further forward: there the jacket's front edge
// read 0.546 from the back mark; here it reads what this row prints.
// The gap is (the band's front end's x minus the jacket's front edge's top's x) / the head's height: more than 0 = the
// band ends behind the jacket's edge. It reads no clock and no night.
//
// What this row does not read: how far to the SIDE of the jacket's corner the band ends. Both marks are read along his
// front-to-back axis, as the side picture shows them. The mend of B1809 (4) (build_body.py section D2) lays the band on
// the jacket's rim, and its front ends stand 14 to 17 mm out along the rim from the corner (MEASURED from the build's
// record, Dec 6, 2026: the edge's top at 72.0 mm from his middle, the band's end at 86.2 to 88.8 mm); P3's side view
// says nothing of that distance. It does not read whether the band joins the standing ring either: it does not.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { parseGlb, repoPath } from "../src/scenes/sal/built/testing";

const P3_GAP = 0.018;
const ROOM = 0.02;
const P3_BAND_TO_BACK = 0.532;
const BACK_ROOM = 0.03;
const BACK_UNDER_RIM_M = 0.013;
const BACK_REACH_M = 0.08;
const BACK_OF_NECK_M = 0.05;
const HEAD_HEIGHT_M = 0.3413;
const BAND_UNDER_NECK_M = 0.06;
const OPEN_REACH_M = 0.11;
const FRONT_OF_NECK_M = 0.03;
const RIM_UNDER_NECK_M = 0.0;
const RIB: readonly [number, number, number] = [0.008, 0.008, 0.01];
const SATIN: readonly [number, number, number] = [0.006, 0.006, 0.008];
const PAINT_ROOM = 0.0005;

const read = async (tier: "rough" | "film") => {
  const body = await parseGlb(repoPath("public", "assets", "men", `donnie-body.${tier}.glb`));
  const head = await parseGlb(repoPath("public", "assets", "men", `donnie-head.${tier}.glb`));
  const man = joinDonnie({ config, body: body.scene, animations: body.animations, head: headOf("Donnie", tier, head.scene), tier } as never);
  seatDonnie(man, config);
  man.pose("", 0);
  man.root.updateMatrixWorld(true);
  const neckBone = man.bones.find((o) => o.name === "neck");
  if (!neckBone) throw new Error("Donnie's file has no bone neck");
  const neck = neckBone.getWorldPosition(new THREE.Vector3());
  const band: THREE.Vector3[] = [];
  const jacket: THREE.Vector3[] = [];
  const jacketEdges: [THREE.Vector3, THREE.Vector3][] = [];
  const is = (c: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, i: number, want: readonly [number, number, number]) =>
    Math.abs(c.getX(i) - want[0]) <= PAINT_ROOM && Math.abs(c.getY(i) - want[1]) <= PAINT_ROOM && Math.abs(c.getZ(i) - want[2]) <= PAINT_ROOM;
  man.root.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isMesh) return;
    const pos = mesh.geometry.getAttribute("position");
    const paint = mesh.name === "donnie_body" ? mesh.geometry.getAttribute("color") : undefined;
    const whole = mesh.name === "donnie_jacket_rib" ? band : mesh.name === "donnie_jacket_body" ? jacket : undefined;
    if (!whole && !paint) return;
    const at: (THREE.Vector3 | undefined)[] = [];
    for (let i = 0; i < pos.count; i++) {
      const to = whole ?? (is(paint!, i, RIB) ? band : is(paint!, i, SATIN) ? jacket : undefined);
      if (!to) continue;
      const p = mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld);
      to.push(p);
      if (to === jacket) at[i] = p;
    }
    // the jacket's faces, for the back's outline: the main pass only (a shadow set stands after it, extras.shadowDraw)
    const index = mesh.geometry.getIndex();
    const set = mesh.userData.shadowDraw as { start: number; count: number } | undefined;
    const end = index ? (set ? set.start : index.count) : 0;
    for (let t = 0; index && t + 2 < end; t += 3) {
      const a = at[index.getX(t)], b = at[index.getX(t + 1)], c = at[index.getX(t + 2)];
      if (a && b && c) jacketEdges.push([a, b], [b, c], [c, a]);
    }
  });
  const collar = band.filter((p) => p.y > neck.y - BAND_UNDER_NECK_M);
  const front = jacket.filter((p) => Math.abs(p.z - neck.z) < OPEN_REACH_M && p.x < neck.x - FRONT_OF_NECK_M && p.y >= neck.y - RIM_UNDER_NECK_M);
  const top = (side: THREE.Vector3[]) => side.reduce((a, b) => (Math.abs(b.z - neck.z) < Math.abs(a.z - neck.z) ? b : a));
  const near = front.filter((p) => p.z >= neck.z), far = front.filter((p) => p.z < neck.z);
  if (!collar.length || !near.length || !far.length) throw new Error(`${tier}: band ${collar.length}, jacket's front near ${near.length}, far ${far.length} points`);
  const bandFront = collar.reduce((a, b) => (b.x < a.x ? b : a));
  const a = top(near), b = top(far);
  const edgeX = (a.x + b.x) / 2;
  // the third mark
  const back = jacket.filter((p) => Math.abs(p.z - neck.z) < BACK_REACH_M && p.x > neck.x + BACK_OF_NECK_M);
  if (!back.length) throw new Error(`${tier}: no point of the jacket's back`);
  const rimY = back.reduce((m, p) => Math.max(m, p.y), -Infinity);
  const cutY = rimY - BACK_UNDER_RIM_M;
  let backX = -Infinity;
  for (const [p, q] of jacketEdges) {
    if ((p.y - cutY) * (q.y - cutY) > 0 || p.y === q.y) continue;
    const f = (cutY - p.y) / (q.y - p.y);
    const z = p.z + (q.z - p.z) * f, x = p.x + (q.x - p.x) * f;
    if (Math.abs(z - neck.z) < BACK_REACH_M && x > backX) backX = x;
  }
  if (!Number.isFinite(backX)) throw new Error(`${tier}: no face of the jacket crosses the height ${cutY}`);
  return { tier, bandPoints: collar.length, bandFront, edgeNear: a, edgeFar: b, edgeX, neck, rimY, backX, gap: (bandFront.x - edgeX) / HEAD_HEIGHT_M, bandToBack: (backX - bandFront.x) / HEAD_HEIGHT_M, edgeToBack: (backX - edgeX) / HEAD_HEIGHT_M };
};

describe("Donnie's rib band ends where his jacket's front edge ends, as P3's does (B1797 (3))", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: from his side the band's front end stands within ${ROOM} of the head's height of P3's ${P3_GAP} behind the jacket's front edge's top, and within ${BACK_ROOM} of P3's ${P3_BAND_TO_BACK} in front of the jacket's back outline`, async () => {
      const r = await read(tier);
      const mm = (v: number) => (v * 1000).toFixed(1);
      console.log(`collargap ${tier}: band ${r.bandPoints} points, front end x ${mm(r.bandFront.x)} y ${mm(r.bandFront.y)} z ${mm(r.bandFront.z)} mm; jacket's front edge's top near x ${mm(r.edgeNear.x)} y ${mm(r.edgeNear.y)}, far x ${mm(r.edgeFar.x)} y ${mm(r.edgeFar.y)}, mean x ${mm(r.edgeX)}; bone neck x ${mm(r.neck.x)} y ${mm(r.neck.y)}; gap ${mm(r.bandFront.x - r.edgeX)} mm = ${r.gap.toFixed(3)} of the head's height (P3 ${P3_GAP}); the jacket's back outline ${mm(BACK_UNDER_RIM_M)} mm under its rim (y ${mm(r.rimY)}) x ${mm(r.backX)}: the band's front end ${r.bandToBack.toFixed(3)} in front of it (P3 ${P3_BAND_TO_BACK}), the jacket's front edge ${r.edgeToBack.toFixed(3)} (P3 0.550)`);
      expect(Math.abs(r.gap - P3_GAP), "the gap").toBeLessThanOrEqual(ROOM);
      expect(Math.abs(r.bandToBack - P3_BAND_TO_BACK), "the band's front end to the back mark").toBeLessThanOrEqual(BACK_ROOM);
    });
  }
});
