// DONNIE'S NECK FROM THE SEAT, AT REST (the lead's B1395 (3), Dec 6, 2026).
//
// The body's neck piece is out of Donnie's body files (B1395 (1): pipeline/blender/donnie/build_body.py writes
// none into the film file; pipeline/blender/rough_pack.mjs leaves it out of the rough file's main draw and keeps
// it in the shadow set). What the seat then sees between his chin and his collar is his head's own neck, so the
// removal may ride only under a head that has one (the heads' pair 86a2d783 and later). This row fails when it
// does not: when, at rest, a line from the seat's eyes through the strip between the bone `neck` and the bone
// `head` meets nothing of the man, or meets the inside of his body first.
//
// Read in Node with three.js, no drawing: the body and head files as the game joins them (joinDonnie, headOf),
// seated (seatDonnie), posed at the file's rest (`pose("", 0)`). From seatEyes(config), lines through a grid of
// places: STEPS_ALONG along the line from the bone `neck` to the bone `head`, STEPS_ACROSS across it, HALF_WIDTH_M
// to either side (level, square to the line of sight). On each line the first triangle met counts, among
//   - the head's draws (a one-sided draw's away-facing triangles are not drawn and are not met),
//   - the body's draws, the main pass only (a shadow set after a mesh's own triangles is not in the picture);
// and the line is
//   head        the first thing met is the head's,
//   bodyFront   it is the body's and faces the seat,
//   bodyInside  it is the body's and faces away (a two-sided cloth seen from inside: the seat looks into him),
//   bare        nothing of the man is met.
// The bar: bodyInside 0 and bare 0, on both tiers. It reads no clock and no night.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { seatEyes } from "../src/core/headset";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { parseGlb, repoPath } from "../src/scenes/sal/built/testing";

/** Half the strip's width, metres: well inside the neck's own half width (the build's neck was 72 mm in radius). */
const HALF_WIDTH_M = 0.03;
const STEPS_ALONG = 40;
const STEPS_ACROSS = 12;
const HEAD_MOUNT = "donnie_head_mount";
/** Triangles with a corner this near the strip's middle are tried, metres. */
const NEAR_M = 0.3;

interface Tri { a: THREE.Vector3; b: THREE.Vector3; c: THREE.Vector3; head: boolean; twoSided: boolean }

const read = async (tier: "rough" | "film") => {
  const body = await parseGlb(repoPath("public", "assets", "men", `donnie-body.${tier}.glb`));
  const head = await parseGlb(repoPath("public", "assets", "men", `donnie-head.${tier}.glb`));
  const man = joinDonnie({ config, body: body.scene, animations: body.animations, head: headOf("Donnie", tier, head.scene), tier } as never);
  seatDonnie(man, config);
  man.pose("", 0);
  man.root.updateMatrixWorld(true);
  const underMount = (o: THREE.Object3D): boolean => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (p.name === HEAD_MOUNT) return true; return false; };
  const tris: Tri[] = [];
  let headTris = 0, bodyTris = 0;
  man.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    for (let p: THREE.Object3D | null = mesh; p; p = p.parent) if (!p.visible) return;
    const g = mesh.geometry;
    const pos = g.getAttribute("position");
    const index = g.index;
    if (!pos || !index) return;
    const sk = mesh as THREE.SkinnedMesh;
    if (sk.isSkinnedMesh) sk.skeleton.update();
    const at: THREE.Vector3[] = [];
    for (let i = 0; i < pos.count; i++) at.push(mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld));
    // The main pass only: a shadow set stands after the mesh's own triangles (extras.shadowDraw, in indices).
    const set = mesh.userData.shadowDraw as { start: number; count: number } | undefined;
    const end = set ? set.start : index.count;
    const isHead = underMount(mesh);
    const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material;
    const twoSided = material.side === THREE.DoubleSide;
    for (let t = 0; t + 2 < end; t += 3) tris.push({ a: at[index.getX(t)]!, b: at[index.getX(t + 1)]!, c: at[index.getX(t + 2)]!, head: isHead, twoSided });
    if (isHead) headTris += end / 3; else bodyTris += end / 3;
  });
  const bone = (name: string) => {
    const b = man.bones.find((o) => o.name === name);
    if (!b) throw new Error(`Donnie's file has no bone ${name}`);
    return b.getWorldPosition(new THREE.Vector3());
  };
  const eye = new THREE.Vector3(...seatEyes(config));
  const low = bone("neck"), high = bone("head");
  const sight = low.clone().add(high).multiplyScalar(0.5).sub(eye).normalize();
  const across = new THREE.Vector3().crossVectors(sight, new THREE.Vector3(0, 1, 0)).normalize();
  // Only what stands near the strip is tried (NEAR_M from its middle): a hand or a glass far in front of him is
  // left out, which can only turn a line that would meet it into a bare one.
  const middle = low.clone().add(high).multiplyScalar(0.5);
  const near3 = tris.filter((t) => Math.min(t.a.distanceTo(middle), t.b.distanceTo(middle), t.c.distanceTo(middle)) < NEAR_M);
  const count = { head: 0, bodyFront: 0, bodyInside: 0, bare: 0 };
  const bad: string[] = [];
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), h = new THREE.Vector3(), s = new THREE.Vector3(), q = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i <= STEPS_ALONG; i++) {
    for (let j = 0; j <= STEPS_ACROSS; j++) {
      const side = (j / STEPS_ACROSS) * 2 - 1;
      const place = low.clone().lerp(high, i / STEPS_ALONG).addScaledVector(across, side * HALF_WIDTH_M);
      const d = place.clone().sub(eye).normalize();
      let near = Infinity;
      let what: keyof typeof count = "bare";
      for (const t of near3) {
        e1.subVectors(t.b, t.a); e2.subVectors(t.c, t.a);
        h.crossVectors(d, e2);
        const det = e1.dot(h);
        if (Math.abs(det) < 1e-14) continue;
        s.subVectors(eye, t.a);
        const u = s.dot(h) / det;
        if (u < 0 || u > 1) continue;
        q.crossVectors(s, e1);
        const v = d.dot(q) / det;
        if (v < 0 || u + v > 1) continue;
        const far = e2.dot(q) / det;
        if (far <= 1e-4 || far >= near) continue;
        const facesTheSeat = n.crossVectors(e1, e2).dot(d) < 0;
        if (!facesTheSeat && !t.twoSided) continue; // not drawn
        near = far;
        what = t.head ? "head" : facesTheSeat ? "bodyFront" : "bodyInside";
      }
      count[what]++;
      if (what === "bare" || what === "bodyInside") bad.push(`${what} at ${Math.round((i / STEPS_ALONG) * 100)}% of the way up, ${(side * HALF_WIDTH_M * 1000).toFixed(0)} mm across`);
    }
  }
  return { count, bad, lines: (STEPS_ALONG + 1) * (STEPS_ACROSS + 1), headTris, bodyTris, stripMm: low.distanceTo(high) * 1000 };
};

describe("Donnie's neck from the seat at rest: nothing bare and no inside of the body between his chin and his collar (B1395 (3))", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: every line from the seat's eyes through the strip from the bone neck to the bone head meets his head or the outside of his body first`, async () => {
      const r = await read(tier);
      console.log(
        `MEASURED Donnie ${tier}, at the file's rest, from the seat's eyes: ${r.lines} lines through a strip ${r.stripMm.toFixed(0)} mm high and ${HALF_WIDTH_M * 2000} mm wide; ` +
          `first met: the head ${r.count.head}, the body's outside ${r.count.bodyFront}, the body's inside ${r.count.bodyInside}, nothing ${r.count.bare} ` +
          `(${r.headTris} triangles of the head's draws, ${r.bodyTris} of the body's main pass)${r.bad.length ? `; the first: ${r.bad.slice(0, 3).join("; ")}` : ""}`,
      );
      expect(r.headTris).toBeGreaterThan(500);
      expect(r.bodyTris).toBeGreaterThan(5000);
      expect(r.count.head).toBeGreaterThan(0);
      expect(r.count.bare, "lines that meet nothing of the man").toBe(0);
      expect(r.count.bodyInside, "lines that meet the body's inside first").toBe(0);
    });
  }
});
