// Call 253: Sal's whiskey glass (`glass.Sal`) wired into `holds.L` during `sal.action.sip.1..3`.
// Verifies 0.00 mm pickup/return continuity, tilt/upright sanity, zero face/chin/cigar/table-rim
// clipping across every step of sip.1..3 on both film and rough tiers, rest-position invariance,
// and end-to-end tableSystem.draw() rendering of both `glass.Sal` and `glass.Sal liquid`.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Pose, type Stage } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { builtSal, builtState } from "../src/scenes/sal/built";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import { SIP_LIPS_WINDOWS, sipTiltForFill } from "../src/scenes/sal/built/sip";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import {
  SAL_SIP_GLASS_STEPS,
  salHoldsGlassAt,
  salSipGlassPose,
  salSipGlassRow,
  tiltOf,
} from "../src/scenes/table/glass";
import { kindOf, qTurn } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { levelLiquidOf } from "../src/scenes/table/level";
import { START_FILL, setTable } from "../src/scenes/table/setup";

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

const dist3 = (a: readonly number[], b: readonly number[]): number =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

const readWorldPose = (obj: THREE.Object3D): Pose => {
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  obj.getWorldPosition(p);
  obj.getWorldQuaternion(q);
  return { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] };
};

describe("Call 253: Sal whiskey glass carried in holds.L during sip.1..3", () => {
  it("tracks pickup/hold/return with 0.00 mm jump, sane tilt, and zero face/cigar/table-rim clipping on film and rough", async () => {
    await withPublicMen(async () => {
      const gKind = kindOf("glass");
      const gRad = gKind.size[0] / 2;
      const gHalfH = gKind.size[1] / 2;

      for (const tier of ["film", "rough"] as const) {
        const root = new THREE.Group();
        await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier),
        })(SAL, { tier, root } as never, { config } as never);

        expect(builtState().drawn).toBe("built");
        const man = builtState().man!;
        const localTip = cigarTipOf(man.head)!;
        expect(localTip).not.toBeNull();

        const world = emptyWorld(config, 2);
        setTable(world.things);
        const glassThing = world.things.list.find((t) => t.id === "glass.Sal")!;
        const rest: Pose = { p: [...glassThing.p], q: [...glassThing.q] };

        const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
        still.head = { yaw: 0, pitch: 0, roll: 0 };
        still.shoulders = { yaw: 0 };
        still.breath = { ...still.breath, chest: 0 };

        const skin = man.head.skins[0]!.mesh;
        const posAttr = skin.geometry.attributes.position!;
        const v = new THREE.Vector3();
        const curM = new THREE.Matrix4();
        const invG = new THREE.Matrix4();
        const tp = new THREE.Vector3();
        const tq = new THREE.Quaternion();
        const ts = new THREE.Vector3(1, 1, 1);

        for (const [name, row] of Object.entries(SAL_SIP_GLASS_STEPS)) {
          const clip = man.clips.get(name)!;
          expect(clip.steps, `${tier} ${name} steps`).toBe(row.steps);

          man.pose(name, row.grab);
          man.root.updateMatrixWorld(true);
          const holdAtGrab = readWorldPose(man.body.holds.L);

          let maxTiltRad = 0;
          let maxLiftY = 0;
          let minRimToLipsMm = Infinity;
          let minRimToLowerLipMm = Infinity;
          let maxCigarGlassOverlapMm = 0;
          // B1071 / B1038 (2): measure rim-to-lips using the same lip-morph reader as holds.tool.ts.
          const lipPairs: ReadonlyArray<{ upper: readonly string[]; lower: readonly string[] }> = [
            { upper: ["mouthRollUpper"], lower: ["mouthRollLower"] },
            { upper: ["mouthUpperUpLeft", "mouthUpperUpRight"], lower: ["mouthLowerDownLeft", "mouthLowerDownRight"] },
          ];
          const collectLipPts = (shapes: readonly string[]) => {
            const all: { mesh: THREE.Mesh; i: number; far: number }[] = [];
            const d = new THREE.Vector3();
            for (const sk of man.head.skins) {
              const mPos = sk.mesh.geometry.morphAttributes.position as THREE.BufferAttribute[] | undefined;
              if (!mPos) continue;
              const moves = shapes
                .map((sh) => (sk.at[sh] === undefined ? undefined : mPos[sk.at[sh]!]))
                .filter((m): m is THREE.BufferAttribute => m !== undefined);
              if (moves.length === 0) continue;
              for (let i = 0; i < moves[0]!.count; i++) {
                let far = 0;
                for (const m of moves) far = Math.max(far, d.fromBufferAttribute(m, i).length());
                if (far > 0) all.push({ mesh: sk.mesh, i, far });
              }
            }
            if (all.length === 0) return [];
            const most = Math.max(...all.map((x) => x.far));
            return all.filter((x) => x.far > most / 2);
          };
          let lipUpper: { mesh: THREE.Mesh; i: number }[] = [];
          let lipLower: { mesh: THREE.Mesh; i: number }[] = [];
          for (const pair of lipPairs) {
            const u = collectLipPts(pair.upper);
            const l = collectLipPts(pair.lower);
            if (u.length > 0 && l.length > 0) {
              lipUpper = u;
              lipLower = l;
              break;
            }
          }
          const readLipsMouth = (): THREE.Vector3 => {
            const fwd = new THREE.Vector3(0, 0, 1).transformDirection(man.head.root.matrixWorld).normalize();
            const mean = (list: { mesh: THREE.Mesh; i: number }[]) => {
              const sum = new THREE.Vector3();
              const tmp = new THREE.Vector3();
              for (const x of list) sum.add(x.mesh.getVertexPosition(x.i, tmp).applyMatrix4(x.mesh.matrixWorld));
              return sum.multiplyScalar(1 / list.length);
            };
            const mouth = mean(lipUpper).add(mean(lipLower)).multiplyScalar(0.5);
            let front = -Infinity;
            const tmp = new THREE.Vector3();
            for (const x of lipUpper) {
              const f = x.mesh.getVertexPosition(x.i, tmp).applyMatrix4(x.mesh.matrixWorld).dot(fwd);
              if (f > front) front = f;
            }
            for (const x of lipLower) {
              const f = x.mesh.getVertexPosition(x.i, tmp).applyMatrix4(x.mesh.matrixWorld).dot(fwd);
              if (f > front) front = f;
            }
            return mouth.addScaledVector(fwd, front - mouth.dot(fwd));
          };

          for (let s = 0; s < clip.steps; s++) {
            const shown = man.drawAt(world, s * 4, { play: { name, step: s }, face: still });
            const held = salHoldsGlassAt(shown.now, clip.steps);
            expect(held, `${tier} ${name}@${s} held`).toBe(s > row.grab && s < row.back);

            const holdNow = readWorldPose(man.body.holds.L);
            const pose = held ? salSipGlassPose(holdNow, holdAtGrab, rest, TABLE.feltY) : rest;

            // 0.00 mm continuity at exact pickup (grab) and return (back) handoff poses
            if (s === row.grab || s === row.back) {
              const rawAtBoundary = salSipGlassPose(holdNow, holdAtGrab, rest, TABLE.feltY);
              expect(dist3(rawAtBoundary.p, rest.p), `${tier} ${name}@${s} handoff position jump`).toBeLessThan(1e-5);
              expect(tiltOf({ ...glassThing, p: rawAtBoundary.p, q: rawAtBoundary.q }), `${tier} ${name}@${s} handoff tilt`).toBeLessThan(1e-4);
            }

            // Starts and ends cleanly at rest
            if (s === 0 || s === clip.steps - 1) {
              expect(dist3(pose.p, rest.p), `${tier} ${name}@${s} rest position`).toBe(0);
              expect(pose.q, `${tier} ${name}@${s} rest quaternion`).toEqual(rest.q);
            }

            // B893: tilt matches the fill-dependent sip angle without crossing the rim (`levelLiquidOf`)
            const tilt = tiltOf({ ...glassThing, p: pose.p, q: pose.q });
            maxTiltRad = Math.max(maxTiltRad, tilt);
            maxLiftY = Math.max(maxLiftY, pose.p[1] - rest.p[1]);
            const ll = levelLiquidOf(pose.p, pose.q, {
              tall: gKind.size[1],
              baseLift: 0.008,
              radius: gRad * 0.78,
              fill: START_FILL.glass,
            });
            expect(ll.crossesRim, `${tier} ${name}@${s} liquid does not cross rim`).toBe(false);
            const win = SIP_LIPS_WINDOWS[name];
            if (win && s >= win.holdStart && s <= win.holdEnd) {
              expect(
                Math.abs(ll.tilt - sipTiltForFill(START_FILL.glass)),
                `${tier} ${name}@${s} B893 fill-angle tilt`,
              ).toBeLessThan((1.5 * Math.PI) / 180);
            }

            // Lowest point of glass cylinder never dips below the felt
            const axis = qTurn(pose.q, [0, 1, 0]);
            const sinTilt = Math.sqrt(Math.max(0, 1 - axis[1] * axis[1]));
            const lowestY = pose.p[1] - gHalfH * Math.abs(axis[1]) - gRad * sinTilt;
            expect(lowestY, `${tier} ${name}@${s} felt clearance`).toBeGreaterThanOrEqual(TABLE.feltY - 1e-6);

            // Table rail clearance whenever glass bottom is below rail top
            if (lowestY < TABLE.feltY + TABLE.railRise) {
              const outerR = Math.hypot(pose.p[0], pose.p[2]) + gRad;
              expect(TABLE.feltRadius - outerR, `${tier} ${name}@${s} table rail clearance`).toBeGreaterThan(0.015);
            }

            // Zero overlap with Sal's cigar (contact ~0.045 m; B893 rim-to-lips path keeps >= 60 mm center-to-tip)
            const tip = cigarTipNow(man.head, localTip);
            expect(dist3(pose.p, tip), `${tier} ${name}@${s} cigar clearance`).toBeGreaterThan(0.06);

            // Zero clipping through Sal's head/face/chin skin
            curM.compose(tp.set(pose.p[0], pose.p[1], pose.p[2]), tq.set(pose.q[0], pose.q[1], pose.q[2], pose.q[3]), ts);
            invG.copy(curM).invert();
            let minHeadSDF = Infinity;
            for (let i = 0; i < posAttr.count; i++) {
              skin.getVertexPosition(i, v).applyMatrix4(skin.matrixWorld).applyMatrix4(invG);
              const dr = Math.hypot(v.x, v.z) - gRad;
              const dy = Math.abs(v.y) - gHalfH;
              const sdf = dr > 0 && dy > 0 ? Math.hypot(dr, dy) : Math.max(dr, dy);
              if (sdf < minHeadSDF) minHeadSDF = sdf;
            }
            // B1099 (3): rim reaches 0-2 mm from lower lip surface with zero penetration into head/lip skin (<= 1 mm through lips)
            expect(minHeadSDF, `${tier} ${name}@${s} head skin clearance >= 0 mm (B1099 (3))`).toBeGreaterThanOrEqual(0);

            // B1099 (3): 0 cigar-glass overlap > 1 mm across every carried step
            man.head.own!.node.traverse((o) => {
              const cm = o as THREE.Mesh;
              if (!cm.isMesh || !cm.geometry?.attributes.position) return;
              const cp = cm.geometry.attributes.position;
              for (let ci = 0; ci < cp.count; ci++) {
                v.fromBufferAttribute(cp, ci).applyMatrix4(cm.matrixWorld).applyMatrix4(invG);
                const dr = Math.hypot(v.x, v.z) - gRad;
                const dy = Math.abs(v.y) - gHalfH;
                const sdf = dr > 0 && dy > 0 ? Math.hypot(dr, dy) : Math.max(dr, dy);
                if (sdf < 0 && -sdf * 1000 > maxCigarGlassOverlapMm) maxCigarGlassOverlapMm = -sdf * 1000;
              }
            });

            // B1071 / B1038 (2) / B1099 (3): track nearest rim-to-lips and rim-to-lower-lip-surface distance
            if (lipUpper.length > 0 && lipLower.length > 0) {
              const mouth = readLipsMouth();
              const loPts = lipLower.map((x) => x.mesh.getVertexPosition(x.i, new THREE.Vector3()).applyMatrix4(x.mesh.matrixWorld));
              const gq = new THREE.Quaternion(pose.q[0], pose.q[1], pose.q[2], pose.q[3]);
              const gp = new THREE.Vector3(pose.p[0], pose.p[1], pose.p[2]);
              for (let ri = 0; ri < 128; ri++) {
                const ang = (ri / 128) * Math.PI * 2;
                const rp = new THREE.Vector3(Math.cos(ang) * gRad, gHalfH, Math.sin(ang) * gRad)
                  .applyQuaternion(gq)
                  .add(gp);
                const dMm = rp.distanceTo(mouth) * 1000;
                if (dMm < minRimToLipsMm) minRimToLipsMm = dMm;
                for (const lp of loPts) {
                  const dl = rp.distanceTo(lp) * 1000;
                  if (dl < minRimToLowerLipMm) minRimToLowerLipMm = dl;
                }
              }
            }
          }

          // B1099 (3): rim sits 0-2 mm from lower lip surface, <= 6 mm from point between lips, 0 cigar-glass > 1 mm
          expect(
            minRimToLipsMm,
            `${tier} ${name} nearest rim-to-lips <= 6.0 mm (B1099 (3))`,
          ).toBeLessThanOrEqual(6.0);
          expect(
            minRimToLowerLipMm,
            `${tier} ${name} nearest rim-to-lower-lip <= 2.0 mm (B1099 (3))`,
          ).toBeLessThanOrEqual(2.0);
          expect(
            maxCigarGlassOverlapMm,
            `${tier} ${name} cigar-glass overlap <= 1.0 mm (B1099 (3))`,
          ).toBeLessThanOrEqual(1.0);

          // Confirms the glass genuinely lifts to Sal's mouth and tilts naturally to sip
          // Pass 24 body + Pass 19 head (mouth 4 cm lower): sip lifts the glass +0.243..0.255 m.
          expect(maxLiftY, `${tier} ${name} lifts >= 0.22 m`).toBeGreaterThan(0.22);
          // Pass 24 body + wrist ulnar guard: sip.1 tilts 19.72 deg.
          expect(maxTiltRad, `${tier} ${name} tilts >= 18 deg`).toBeGreaterThan((18 * Math.PI) / 180);
        }

        // Rest-position invariance on idle-at-the-table.1
        const idleShown = man.drawAt(world, 0, { play: { name: "sal.action.idle-at-the-table.1", step: 0 }, face: still });
        expect(salSipGlassRow(idleShown.now)).toBeNull();
        expect(salHoldsGlassAt(idleShown.now)).toBe(false);
      }
    });
  });

  it("renders glass.Sal and its liquid in holds.L during sip.1..3 and back at table rest on return and idle", async () => {
    await withPublicMen(async () => {
      const world = emptyWorld(config, 2);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      tableSystem.init(world, ctx);

      const salRoot = new THREE.Group();
      await builtSal({
        site: "/",
        files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
        load: () => joinFromDisk("film"),
      })(SAL, { tier: "film", root: salRoot } as never, { config } as never);

      const tableRoot = new THREE.Group();
      const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 30);
      const stage = {
        root: tableRoot,
        scene: new THREE.Scene(),
        camera,
        tier: "film",
        standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o),
      } as Stage;
      await tableSystem.build!(stage, ctx);

      const readDrawnPos = (meshName: string, rowId: string): [number, number, number] => {
        let found: THREE.InstancedMesh | null = null;
        tableRoot.traverse((o) => {
          if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === meshName) found = o as THREE.InstancedMesh;
        });
        expect(found, meshName).not.toBeNull();
        const rows = found!.userData.rows as string[];
        const idx = rows.indexOf(rowId);
        expect(idx, `${meshName} row ${rowId}`).toBeGreaterThanOrEqual(0);
        const place = (found!.userData.place as (row: number) => number[])(idx);
        return [place[12]!, place[13]!, place[14]!];
      };

      const readCarriedLiquid = (rowId: string): [number, number, number] => {
        const mesh = tableRoot.getObjectByName("carried liquid") as THREE.Mesh | undefined;
        expect(mesh, "carried liquid").toBeTruthy();
        expect(mesh!.visible, "carried liquid shown").toBe(true);
        const idx = (mesh!.userData.rows as string[]).indexOf(rowId);
        expect(idx, `carried liquid row ${rowId}`).toBeGreaterThanOrEqual(0);
        let every: THREE.InstancedMesh | null = null;
        tableRoot.traverse((o) => {
          if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every liquid") every = o as THREE.InstancedMesh;
        });
        expect((every!.userData.rows as string[]).slice(0, every!.count), "no second whiskey for the carried glass").not.toContain(rowId);
        return (mesh!.userData.levels as { middle: [number, number, number] }[])[idx]!.middle;
      };

      const salGlass = world.things.list.find((t) => t.id === "glass.Sal")!;
      const restP: [number, number, number] = [salGlass.p[0], salGlass.p[1], salGlass.p[2]];
      const frame = (tick: number): FrameInfo => ({
        tick,
        shutter: 0,
        next: null,
        frame: 0,
        seed: 2,
        tier: "film",
        diagnostic: "none",
        captions: false,
      });

      const k = 4;
      const tick = 400;

      // 1. Idle rest: glass drawn at exact table rest position
      world.men.Sal.action = "idle";
      world.men.Sal.variant = 0;
      world.men.Sal.actionSince = tick;
      world.men.Sal.actionUntil = tick + 44 * k;
      tableSystem.draw!(world, frame(tick));
      expect(dist3(readDrawnPos("every glass", "glass.Sal"), restP)).toBe(0);

      // 2. Peak sip on sip.1@26, sip.2@40, sip.3@28: both glass and liquid lifted > 0.22 m above rest
      for (const [variant, step, totalSteps] of [
        [0, 26, 63],
        [1, 40, 75],
        [2, 28, 58],
      ] as const) {
        world.men.Sal.action = "sip";
        world.men.Sal.variant = variant;
        world.men.Sal.actionSince = tick - step * k;
        world.men.Sal.actionUntil = world.men.Sal.actionSince + totalSteps * k;
        tableSystem.draw!(world, frame(tick));
        const glassP = readDrawnPos("every glass", "glass.Sal");
        // The whiskey of a carried glass is the table's mesh `carried liquid` since the lead's ruling B651, point 3
        // (its top stays level in the room; src/scenes/table/level.ts), not a row of `every liquid`: its middle
        // is read there, and the row of `every liquid` is gone while the glass is carried.
        const liquidP = readCarriedLiquid("glass.Sal liquid");
        // Pass 24 body + Pass 19 head + B893 rim-to-lips: sip lifts the glass well above rest.
        expect(glassP[1] - restP[1], `sip.${variant + 1}@${step} glass lifted`).toBeGreaterThan(0.22);
        expect(dist3(glassP, liquidP), `sip.${variant + 1}@${step} liquid inside glass`).toBeLessThan(0.03);
      }

      // 3. Return to table on sip.1@45, sip.2@58, sip.3@44: glass back at exact table rest (0.00 mm)
      for (const [variant, backStep, totalSteps] of [
        [0, 45, 63],
        [1, 58, 75],
        [2, 44, 58],
      ] as const) {
        world.men.Sal.action = "sip";
        world.men.Sal.variant = variant;
        world.men.Sal.actionSince = tick - backStep * k;
        world.men.Sal.actionUntil = world.men.Sal.actionSince + totalSteps * k;
        tableSystem.draw!(world, frame(tick));
        expect(dist3(readDrawnPos("every glass", "glass.Sal"), restP), `sip.${variant + 1}@${backStep} returned to rest`).toBe(0);
      }
    });
  });

  it("B1288 (3) & (4): sip hand hides neither eye from the seat at fills 0.80/0.50/0.35/0.20, and idle/non-sip left hand has 0 points > 2 mm inside standing glass", async () => {
    await withPublicMen(async () => {
      const fills = [0.8, 0.5, 0.35, 0.2] as const;
      const seatCam = new THREE.PerspectiveCamera(18, 1, 0.05, 50);
      seatCam.position.set(0, 1.25, 0.85);
      seatCam.lookAt(0, 1.15, -0.68);
      seatCam.updateMatrixWorld(true);
      seatCam.updateProjectionMatrix();

      const world = emptyWorld(config, 2);
      setTable(world.things);
      const glassThing = world.things.list.find((t) => t.id === "glass.Sal")!;
      const gKind = kindOf("glass");
      const gRad = gKind.size[0] / 2;
      const gHalfH = gKind.size[1] / 2;

      const v = new THREE.Vector3();
      const ndc = new THREE.Vector3();
      const eyeLNdc = new THREE.Vector3();
      const eyeRNdc = new THREE.Vector3();

      for (const tier of ["film", "rough"] as const) {
        const root = new THREE.Group();
        await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier),
        })(SAL, { tier, root } as never, { config } as never);
        const man = builtState().man!;

        // Collect left-hand skinned vertices (hand_L subtree, weight >= 0.35).
        const handLNames = new Set<string>();
        man.body.root.getObjectByName("hand_L")!.traverse((o) => {
          if ((o as THREE.Bone).isBone) handLNames.add(o.name);
        });
        const handLMeshes: THREE.SkinnedMesh[] = [];
        const handLVerts: { mesh: THREE.SkinnedMesh; i: number }[] = [];
        man.body.root.traverse((o) => {
          const m = o as THREE.SkinnedMesh;
          if (!m.isSkinnedMesh) return;
          const sk = m.skeleton;
          const sw = m.geometry.getAttribute("skinWeight");
          const si = m.geometry.getAttribute("skinIndex");
          if (!sw || !si) return;
          let added = false;
          for (let i = 0; i < sw.count; i++) {
            let w = 0;
            for (let j = 0; j < 4; j++) {
              const b = sk.bones[si.getComponent(i, j)];
              if (b && handLNames.has(b.name)) w += sw.getComponent(i, j);
            }
            if (w >= 0.35) {
              handLVerts.push({ mesh: m, i });
              added = true;
            }
          }
          if (added) handLMeshes.push(m);
        });
        expect(handLVerts.length, `${tier} left-hand vertices`).toBeGreaterThan(100);

        // 1. B1288 (3): at peak sip across fills 0.80, 0.50, 0.35, 0.20, no left-hand vertex
        // projects within 0.04 NDC (~10 px) of either eye (or occludes either eye in front of it).
        const k = Math.max(1, Math.round(config.clock.tickHz / config.clock.puppetStepHz));
        const tick = 400;
        for (const fill of fills) {
          glassThing.data.fill = fill;
          glassThing.data.on = "hand";
          world.men.Sal.action = "sip";
          world.men.Sal.variant = 0;
          world.men.Sal.actionSince = tick - 26 * k;
          world.men.Sal.actionUntil = world.men.Sal.actionSince + 63 * k;
          man.drawAt(world, tick, { play: { name: "sal.action.sip.1", step: 26 } });
          man.root.updateMatrixWorld(true);
          for (const m of handLMeshes) m.skeleton.update();

          man.head.eyes.left!.getWorldPosition(v);
          eyeLNdc.copy(v).project(seatCam);
          man.head.eyes.right!.getWorldPosition(v);
          eyeRNdc.copy(v).project(seatCam);

          let minEyeNdc = Infinity;
          for (const hv of handLVerts) {
            hv.mesh.getVertexPosition(hv.i, v).applyMatrix4(hv.mesh.matrixWorld);
            ndc.copy(v).project(seatCam);
            const dL = Math.hypot(ndc.x - eyeLNdc.x, ndc.y - eyeLNdc.y);
            const dR = Math.hypot(ndc.x - eyeRNdc.x, ndc.y - eyeRNdc.y);
            if (dL < minEyeNdc) minEyeNdc = dL;
            if (dR < minEyeNdc) minEyeNdc = dR;
          }
          expect(
            minEyeNdc,
            `${tier} fill=${fill.toFixed(2)} left-hand NDC distance to nearest eye (B1288 (3))`,
          ).toBeGreaterThan(0.05);
        }

        // 2. B1288 (4): 0 left-hand vertices > 2 mm inside standing glass across idle & non-sip clips.
        glassThing.data.fill = START_FILL.glass;
        glassThing.data.on = "felt";
        world.men.Sal.action = "idle";
        world.men.Sal.variant = 0;
        world.men.Sal.actionSince = 0;
        world.men.Sal.actionUntil = 200;
        const standingClips = [
          "sal.action.idle-at-the-table.1",
          "sal.action.idle-at-the-table.2",
          "sal.action.idle-at-the-table.3",
          "sal.action.idle-at-the-table.4",
          "sal.action.idle-at-the-table.5",
          "sal.action.idle-at-the-table.6",
          "sal.action.deal.1",
          "sal.action.look-at-his-cards.2",
          "sal.action.fold.2",
        ];
        for (const name of standingClips) {
          const clip = man.clips.get(name)!;
          for (let s = 0; s < clip.steps; s++) {
            man.drawAt(world, s * k, { play: { name, step: s } });
            for (const m of handLMeshes) m.skeleton.update();
            let deepest = 0;
            for (const hv of handLVerts) {
              hv.mesh.getVertexPosition(hv.i, v).applyMatrix4(hv.mesh.matrixWorld);
              const inY = gHalfH - Math.abs(v.y - glassThing.p[1]);
              if (inY <= 0.002) continue;
              const inR = gRad - Math.hypot(v.x - glassThing.p[0], v.z - glassThing.p[2]);
              if (inR <= 0.002) continue;
              const d = Math.min(inR, inY);
              if (d > deepest) deepest = d;
            }
            expect(
              deepest,
              `${tier} ${name}@${s} left-hand penetration inside standing glass (B1288 (4))`,
            ).toBeLessThanOrEqual(0.002);
          }
        }
        man.dispose();
      }
    });
  }, 30000);

  for (const tier of ["film", "rough"] as const) {
    it(`B1328 (2) [${tier}]: forearm_L + cuff + 16 left-hand bones have 0 steps > 2 mm inside standing glass across all 143 clips, and pot/deck grabs keep their places`, async () => {
      await withPublicMen(async () => {
        const glassKind = kindOf("glass");
        const gRad = glassKind.size[0] / 2;
        const gHalfH = glassKind.size[1] / 2;
        const k = 4;
        const LEFT_ARM_BONES = new Set([
          "forearm_L",
          "hand_L",
          "index_1_L", "index_2_L", "index_3_L",
          "little_1_L", "little_2_L", "little_3_L",
          "middle_1_L", "middle_2_L", "middle_3_L",
          "ring_1_L", "ring_2_L", "ring_3_L",
          "thumb_1_L", "thumb_2_L", "thumb_3_L",
        ]);

        const world = emptyWorld(config, 2);
        setTable(world.things);
        const glassThing = world.things.list.find((t) => t.id === "glass.Sal")!;
        glassThing.where = "table";
        glassThing.data.on = "felt";
        glassThing.data.fill = START_FILL.glass;
        world.men.Sal.action = "idle";
        world.men.Sal.variant = 0;
        world.men.Sal.actionSince = 0;
        world.men.Sal.actionUntil = 400;

        const root = new THREE.Group();
        await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier),
        })(SAL, { tier, root } as never, { config } as never);
        const man = builtState().man!;
        const armMeshes: THREE.SkinnedMesh[] = [];
        const armVerts: { mesh: THREE.SkinnedMesh; i: number }[] = [];
        man.root.traverse((o) => {
          const m = o as THREE.SkinnedMesh;
          if (!m.isSkinnedMesh || !m.skeleton) return;
          const idx = m.geometry.getAttribute("skinIndex");
          const wt = m.geometry.getAttribute("skinWeight");
          if (!idx || !wt) return;
          const bones = m.skeleton.bones;
          let added = false;
          for (let i = 0; i < idx.count; i++) {
            let wSum = 0;
            for (let j = 0; j < 4; j++) {
              const bName = bones[idx.getComponent(i, j)]?.name ?? "";
              if (LEFT_ARM_BONES.has(bName)) wSum += wt.getComponent(i, j);
            }
            if (wSum > 0.01) {
              armVerts.push({ mesh: m, i });
              added = true;
            }
          }
          if (added) armMeshes.push(m);
        });

        glassThing.data.on = "felt";

        const v = new THREE.Vector3();
        const foreP = new THREE.Vector3();
        const handP = new THREE.Vector3();
        const foreBone = man.body.root.getObjectByName("forearm_L")!;
        const handBone = man.body.root.getObjectByName("hand_L")!;
        let checkedSteps = 0;
        let badSteps = 0;
        let worstMm = 0;
        let worstTag = "";
        for (const [name, clip] of man.clips) {
          const sipRow = salSipGlassRow({ name, step: 0, as: "PLAYS" }, clip.steps);
          for (let s = 0; s < clip.steps; s++) {
            if (sipRow && s > sipRow.grab && s < sipRow.back) continue;
            checkedSteps++;
            man.drawAt(world, s * k, { play: { name, step: s } });
            // Exact geometric broad-phase: if forearm_L and hand_L are both > 0.28 m from glass.Sal
            // (and their segment midpoint is > 0.28 m), no vertex of forearm_L/hand_L/fingers can reach r=0.039 m.
            foreBone.getWorldPosition(foreP);
            handBone.getWorldPosition(handP);
            const gx = glassThing.p[0], gy = glassThing.p[1], gz = glassThing.p[2];
            const dFore = Math.hypot(foreP.x - gx, foreP.y - gy, foreP.z - gz);
            const dHand = Math.hypot(handP.x - gx, handP.y - gy, handP.z - gz);
            const dMid = Math.hypot((foreP.x + handP.x) * 0.5 - gx, (foreP.y + handP.y) * 0.5 - gy, (foreP.z + handP.z) * 0.5 - gz);
            if (dFore > 0.28 && dHand > 0.28 && dMid > 0.28) continue;
            for (const m of armMeshes) m.skeleton.update();
            let deepest = 0;
            for (const av of armVerts) {
              av.mesh.getVertexPosition(av.i, v).applyMatrix4(av.mesh.matrixWorld);
              const inY = gHalfH - Math.abs(v.y - glassThing.p[1]);
              if (inY <= 0.002) continue;
              const inR = gRad - Math.hypot(v.x - glassThing.p[0], v.z - glassThing.p[2]);
              if (inR <= 0.002) continue;
              const d = Math.min(inR, inY);
              if (d > deepest) deepest = d;
            }
            if (deepest > 0.002) {
              badSteps++;
              const mm = deepest * 1000;
              if (mm > worstMm) {
                worstMm = mm;
                worstTag = `${name}@${s}`;
              }
            }
          }
        }
        expect(
          badSteps,
          `${tier} B1328 (2) forearm_L + cuff + hand steps > 2 mm inside standing glass (checked=${checkedSteps}, worst=${worstMm.toFixed(2)}mm at ${worstTag})`,
        ).toBe(0);

        // Verify pot & deck grab poses keep their exact holds.L places (<= 0.5 mm drift vs no-glass felt).
        const grabChecks: readonly [string, number][] = [
          ["sal.action.pull-in-the-pot.1", 5],
          ["sal.action.pull-in-the-pot.1", 12],
          ["sal.action.pull-in-the-pot.2", 5],
          ["sal.action.pull-in-the-pot.3", 5],
          ["sal.action.push-the-pot.1", 10],
          ["sal.action.push-the-pot.2", 19],
          ["sal.action.push-the-pot.3", 10],
          ["sal.action.deal.1", 31],
          ["sal.action.deal.2", 36],
          ["sal.action.deal.3", 28],
          ["sal.action.shuffle.1", 8],
        ];
        const pWithGlass = new THREE.Vector3();
        const pNoGlass = new THREE.Vector3();
        for (const [name, step] of grabChecks) {
          if (!man.clips.has(name)) continue;
          glassThing.data.on = "felt";
          man.drawAt(world, step * k, { play: { name, step } });
          man.body.holds.L.getWorldPosition(pWithGlass);
          glassThing.data.on = "hand";
          man.drawAt(world, step * k, { play: { name, step } });
          man.body.holds.L.getWorldPosition(pNoGlass);
          const driftMm = pWithGlass.distanceTo(pNoGlass) * 1000;
          expect(
            driftMm,
            `${tier} ${name}@${step} pot/deck grab holds.L drift (mm)`,
          ).toBeLessThanOrEqual(0.5);
        }
        man.dispose();
      });
    });
  }
});
