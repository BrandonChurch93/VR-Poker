// Call 252 (M162 pt 8(b)): anatomical wrist guard + hand-to-hand clearance across Sal's built
// performances (`deal.3`, `deal.1`, `deal.2`, `deal-the-draw.3`, `sip.1..3`, `laugh.1`, `rest`),
// plus caption clearance (`headBox` + `placeCaption`) and `builtCigarTip()` tracking across
// `deal.3`, `sip.3`, `laugh.1`, and `rest`.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { builtCigarTip, builtSal, builtState } from "../src/scenes/sal/built";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import salPlaces from "../src/scenes/sal/built/places.json";
import { placesOf } from "../src/scenes/sal/built/places.tool";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { WRIST_LIMITS } from "../src/scenes/sal/built/wrist";
import { SAL } from "../src/scenes/sal/character";
import { headBox } from "../src/scenes/sal/puppet/api";
import { captionSize } from "../src/ui/cards";
import { boxOfPlacement, eyesView, overlaps, placeCaption, rectOfBox } from "../src/ui/placer";

const DEG = Math.PI / 180;

const withPublicMen = async <T>(fn: () => Promise<T>): Promise<T> => {
  const prevBody = process.env.FACES_BODY_DIR;
  const prevHead = process.env.FACES_HEAD_DIR;
  process.env.FACES_BODY_DIR = "public/assets/men";
  process.env.FACES_HEAD_DIR = "public/assets/men";
  try {
    return await fn();
  } finally {
    if (prevBody === undefined) delete process.env.FACES_BODY_DIR;
    else process.env.FACES_BODY_DIR = prevBody;
    if (prevHead === undefined) delete process.env.FACES_HEAD_DIR;
    else process.env.FACES_HEAD_DIR = prevHead;
  }
};

const classifyHands = (bodyMesh: THREE.SkinnedMesh) => {
  const skel = bodyMesh.skeleton;
  const handLSet = new Set(
    skel.bones
      .map((b, i) =>
        /(_L$|hand_L)/.test(b.name) && !/(shoulder|upper_arm|forearm|thigh|shin|foot)/.test(b.name) ? i : -1,
      )
      .filter((i) => i >= 0),
  );
  const handRSet = new Set(
    skel.bones
      .map((b, i) =>
        /(_R$|hand_R)/.test(b.name) && !/(shoulder|upper_arm|forearm|thigh|shin|foot)/.test(b.name) ? i : -1,
      )
      .filter((i) => i >= 0),
  );
  const pos = bodyMesh.geometry.attributes.position!;
  const si = bodyMesh.geometry.attributes.skinIndex!;
  const sw = bodyMesh.geometry.attributes.skinWeight!;
  const idx = bodyMesh.geometry.index!;
  const isL = new Uint8Array(pos.count);
  const isR = new Uint8Array(pos.count);
  const handLVerts: number[] = [];
  const handRVerts: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    let wL = 0;
    let wR = 0;
    for (let k = 0; k < 4; k++) {
      const bi = si.getComponent(i, k);
      const w = sw.getComponent(i, k);
      if (handLSet.has(bi)) wL += w;
      if (handRSet.has(bi)) wR += w;
    }
    if (wL > 0.5) {
      isL[i] = 1;
      handLVerts.push(i);
    }
    if (wR > 0.5) {
      isR[i] = 1;
      handRVerts.push(i);
    }
  }
  const trisL: [number, number, number][] = [];
  const trisR: [number, number, number][] = [];
  for (let t = 0; t < idx.count; t += 3) {
    const a = idx.getX(t);
    const b = idx.getX(t + 1);
    const c = idx.getX(t + 2);
    if (isL[a] && isL[b] && isL[c]) trisL.push([a, b, c]);
    if (isR[a] && isR[b] && isR[c]) trisR.push([a, b, c]);
  }
  return { handLVerts, handRVerts, trisL, trisR, vertCount: pos.count };
};

const countPointsInside = (
  pts: THREE.Vector3[],
  tris: [number, number, number][],
  worldPos: THREE.Vector3[],
): number => {
  const arr = new Float32Array(tris.length * 9);
  let o = 0;
  for (const [a, b, c] of tris) {
    const va = worldPos[a]!;
    const vb = worldPos[b]!;
    const vc = worldPos[c]!;
    arr[o++] = va.x;
    arr[o++] = va.y;
    arr[o++] = va.z;
    arr[o++] = vb.x;
    arr[o++] = vb.y;
    arr[o++] = vb.z;
    arr[o++] = vc.x;
    arr[o++] = vc.y;
    arr[o++] = vc.z;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  mesh.updateMatrixWorld(true);
  geo.computeBoundingBox();
  const box = geo.boundingBox!;
  const ray = new THREE.Raycaster();
  const dir = new THREE.Vector3(0.31, 0.73, 0.61).normalize();
  let inside = 0;
  for (const p of pts) {
    if (!box.containsPoint(p)) continue;
    ray.set(p, dir);
    if (ray.intersectObject(mesh, false).length % 2 === 1) inside++;
  }
  geo.dispose();
  return inside;
};

describe("Call 252 (M162 pt 8b): Sal wrist guard, hand clearance, caption clearance, and cigar tracking", () => {
  it("enforces anatomical wrist limits across deal.1..3, deal-the-draw.3, sip.1..3, laugh.1, and idle.2 on both tiers", async () => {
    await withPublicMen(async () => {
      const checked = [
        "sal.action.deal.1",
        "sal.action.deal.2",
        "sal.action.deal.3",
        "sal.action.deal-the-draw.1",
        "sal.action.deal-the-draw.3",
        "sal.action.call-the-ante.3",
        "sal.action.lean-back.3",
        "sal.action.sip.1",
        "sal.action.sip.2",
        "sal.action.sip.3",
        "sal.action.laugh.1",
        "sal.action.idle-at-the-table.1",
        "sal.action.idle-at-the-table.2",
      ];
      const euler = new THREE.Euler(0, 0, 0, "YXZ");
      const eps = 1e-3;
      for (const tier of ["film", "rough"] as const) {
        const man = await joinFromDisk(tier);
        const handR = man.root.getObjectByName("hand_R")!;
        const handL = man.root.getObjectByName("hand_L")!;
        for (const name of checked) {
          const clip = man.clips.get(name)!;
          expect(clip, `${tier} missing ${name}`).toBeDefined();
          for (let s = 0; s < clip.steps; s++) {
            man.pose(name, s);
            euler.setFromQuaternion(handR.quaternion, "YXZ");
            expect(Math.abs(euler.x / DEG), `${tier} ${name}@${s} hand_R flex`).toBeLessThanOrEqual(
              WRIST_LIMITS.flexMaxDeg + eps,
            );
            expect(euler.z / DEG, `${tier} ${name}@${s} hand_R radial`).toBeGreaterThanOrEqual(
              -WRIST_LIMITS.radialMaxDeg - eps,
            );
            expect(euler.z / DEG, `${tier} ${name}@${s} hand_R ulnar`).toBeLessThanOrEqual(
              WRIST_LIMITS.ulnarMaxDeg + eps,
            );

            euler.setFromQuaternion(handL.quaternion, "YXZ");
            expect(Math.abs(euler.x / DEG), `${tier} ${name}@${s} hand_L flex`).toBeLessThanOrEqual(
              WRIST_LIMITS.flexMaxDeg + eps,
            );
            expect(euler.z / DEG, `${tier} ${name}@${s} hand_L ulnar`).toBeGreaterThanOrEqual(
              -WRIST_LIMITS.ulnarMaxDeg - eps,
            );
            expect(euler.z / DEG, `${tier} ${name}@${s} hand_L radial`).toBeLessThanOrEqual(
              WRIST_LIMITS.radialMaxDeg + eps,
            );
          }
        }
      }
    });
  });

  it("eliminates wrist-cuff swallow and hand-in-hand mesh penetration across every step of deal.3, deal.2, deal-the-draw.3, sip.3, and laugh.1", async () => {
    await withPublicMen(async () => {
      const man = await joinFromDisk("film");
      const bodyMesh = man.root.getObjectByName("sal_body") as THREE.SkinnedMesh;
      const forearmR = man.root.getObjectByName("forearm_R")!;
      const handR = man.root.getObjectByName("hand_R")!;
      const forearmL = man.root.getObjectByName("forearm_L")!;
      const handL = man.root.getObjectByName("hand_L")!;
      const { handLVerts, handRVerts, trisL, trisR, vertCount } = classifyHands(bodyMesh);

      const pFore = new THREE.Vector3();
      const pHand = new THREE.Vector3();
      const v = new THREE.Vector3();

      for (const perf of [
        "sal.action.deal.1",
        "sal.action.deal.2",
        "sal.action.deal.3",
        "sal.action.deal-the-draw.1",
        "sal.action.deal-the-draw.3",
        "sal.action.call-the-ante.3",
        "sal.action.lean-back.3",
        "sal.action.sip.3",
        "sal.action.laugh.1",
      ]) {
        const clip = man.clips.get(perf)!;
        let worstProjR = Infinity;
        let worstProjL = Infinity;
        let maxRinL = 0;
        let maxLinR = 0;

        for (let s = 0; s < clip.steps; s++) {
          man.pose(perf, s);
          man.root.updateMatrixWorld(true);
          bodyMesh.skeleton.update();

          forearmR.getWorldPosition(pFore);
          handR.getWorldPosition(pHand);
          const dR = pHand.clone().sub(pFore).normalize();
          for (const i of handRVerts) {
            bodyMesh.getVertexPosition(i, v).applyMatrix4(bodyMesh.matrixWorld);
            const proj = v.sub(pHand).dot(dR);
            if (proj < worstProjR) worstProjR = proj;
          }

          forearmL.getWorldPosition(pFore);
          handL.getWorldPosition(pHand);
          const dL = pHand.clone().sub(pFore).normalize();
          for (const i of handLVerts) {
            bodyMesh.getVertexPosition(i, v).applyMatrix4(bodyMesh.matrixWorld);
            const proj = v.sub(pHand).dot(dL);
            if (proj < worstProjL) worstProjL = proj;
          }

          const worldPos: THREE.Vector3[] = new Array(vertCount);
          const ptsL: THREE.Vector3[] = [];
          const ptsR: THREE.Vector3[] = [];
          for (const i of handLVerts) {
            const p = bodyMesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(bodyMesh.matrixWorld);
            worldPos[i] = p;
            ptsL.push(p);
          }
          for (const i of handRVerts) {
            const p = bodyMesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(bodyMesh.matrixWorld);
            worldPos[i] = p;
            ptsR.push(p);
          }
          const rInL = countPointsInside(ptsR, trisL, worldPos);
          const lInR = countPointsInside(ptsL, trisR, worldPos);
          if (rInL > maxRinL) maxRinL = rInL;
          if (lInR > maxLinR) maxLinR = lInR;
        }

        // Before fix, deal.3 R plunged to -0.0542 m (swallowed past jacket cuff -0.021 m) and had 18 overlapping hand verts.
        expect(worstProjR, `${perf} hand_R cuff clearance`).toBeGreaterThan(-0.01);
        expect(worstProjL, `${perf} hand_L cuff clearance`).toBeGreaterThan(-0.01);
        expect(maxRinL, `${perf} right hand inside left hand`).toBe(0);
        expect(maxLinR, `${perf} left hand inside right hand`).toBe(0);
      }
    });
  });

  it("preserves caption clearance (headBox + placeCaption) and builtCigarTip tracking across deal.3, sip.3, laugh.1, and rest", async () => {
    await withPublicMen(async () => {
      const root = new THREE.Group();
      await builtSal({
        files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
        load: () => joinFromDisk("film"),
      })(SAL, { tier: "film", root } as never, { config } as never);

      expect(builtState().drawn).toBe("built");
      const man = builtState().man!;
      const localTip = cigarTipOf(man.head)!;
      expect(localTip).not.toBeNull();

      const world = emptyWorld(config, 2);
      const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
      still.head = { yaw: 0, pitch: 0, roll: 0 };
      still.shoulders = { yaw: 0 };
      still.breath = { ...still.breath, chest: 0 };

      const cases = [
        { label: "rest", play: undefined, expectCigar: "head" as const },
        { label: "deal.3@22", play: { name: "sal.action.deal.3", step: 22 }, expectCigar: "head" as const },
        { label: "sip.3@16", play: { name: "sal.action.sip.3", step: 16 }, expectCigar: "R" as const },
        { label: "sip.3@24", play: { name: "sal.action.sip.3", step: 24 }, expectCigar: "R" as const },
        { label: "lean-back.3@11", play: { name: "sal.action.lean-back.3", step: 11 }, expectCigar: "head" as const },
        { label: "call-the-ante.3@17", play: { name: "sal.action.call-the-ante.3", step: 17 }, expectCigar: "head" as const },
        { label: "laugh.1@12", play: { name: "sal.action.laugh.1", step: 12 }, expectCigar: "head" as const },
      ];

      const view = eyesView(world.hands.head, config);
      let restTip: [number, number, number] | null = null;

      for (const tc of cases) {
        const shown = man.drawAt(world, 0, { play: tc.play, face: still });
        expect(shown.cigar, `${tc.label} cigar holder`).toBe(tc.expectCigar);

        const liveTip = builtCigarTip();
        const directTip = cigarTipNow(man.head, localTip);
        expect(liveTip, `${tc.label} builtCigarTip non-null`).not.toBeNull();
        expect(
          Math.hypot(liveTip![0] - directTip[0], liveTip![1] - directTip[1], liveTip![2] - directTip[2]),
          `${tc.label} builtCigarTip matches live cigar mesh`,
        ).toBeLessThan(1e-4);

        if (tc.label === "rest") {
          restTip = liveTip!;
          expect(
            Math.hypot(
              restTip[0] - salPlaces.cigarTip[0]!,
              restTip[1] - salPlaces.cigarTip[1]!,
              restTip[2] - salPlaces.cigarTip[2]!,
            ),
          ).toBeLessThan(1e-3);
        } else if (tc.label === "sip.3@16" && restTip) {
          // Cigar is held in Sal's right hand away from his mouth during sip.3 step 16
          expect(
            Math.hypot(liveTip![0] - restTip[0], liveTip![1] - restTip[1], liveTip![2] - restTip[2]),
          ).toBeGreaterThan(0.1);
        }

        // Caption clearance check against live built headBox
        const box = headBox(world, "Sal");
        const faces = [box, headBox(world, "Vince"), headBox(world, "Donnie")];
        const placed = placeCaption(
          {
            view,
            speaker: box,
            faces,
            cards: null,
            ...captionSize(["Three cards coming your way. Watch the fingers."], config),
          },
          config,
        );
        expect(placed.forced, `${tc.label} caption not forced`).toBe(false);
        const capRect = rectOfBox(view, boxOfPlacement(placed))!;
        const headRect = rectOfBox(view, box)!;
        expect(overlaps(capRect, headRect), `${tc.label} caption clears head`).toBe(false);
      }

      // Also verify 1.55x head mount scale clears captions cleanly after wrist guard
      man.body.mount.scale.setScalar(1.55);
      const scaled = placesOf(man, { body: "wrist-test", head: "wrist-test" });
      const box155 = headBox(world, "Sal", config, { Sal: scaled.head });
      const placed155 = placeCaption(
        {
          view,
          speaker: box155,
          faces: [box155, headBox(world, "Vince"), headBox(world, "Donnie")],
          cards: null,
          ...captionSize(["Three cards coming your way. Watch the fingers."], config),
        },
        config,
      );
      expect(placed155.forced).toBe(false);
      expect(overlaps(rectOfBox(view, boxOfPlacement(placed155))!, rectOfBox(view, box155)!)).toBe(false);
    });
  });
});
