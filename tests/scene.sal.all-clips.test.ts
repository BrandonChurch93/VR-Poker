// Call 255: Full-library regression sweep across all registered Sal action clips (143 clips on film & rough),
// plus focused prop-interaction, card-fan lay-down, and head/torso SDF verification for `deal`, `fold`,
// `win` (`pull in the pot`), `lose` (`push the pot`), `laugh`, and `react` (`sal.act.*`).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config, look } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Quat, type Stage } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { cardOf } from "../src/game/cards";
import { builtCigarTip, builtSal, builtState } from "../src/scenes/sal/built";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import salPlaces from "../src/scenes/sal/built/places.json";
import { ACT_OF_LINE, HOME_PERFORMANCE } from "../src/scenes/sal/built/played";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import {
  dealCard,
  fanCardPose,
  holdPoseOf,
  makeDeck,
  pickUpRow,
  rowCardPose,
  salFanHoldAt,
  salLaysCardsDown,
} from "../src/scenes/table/cards";
import { kindOf, qTurn } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { setTable } from "../src/scenes/table/setup";
import { buildSmoke, type LightsNow } from "../src/world";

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

const tableTopAt = (x: number, z: number): number => {
  const r = Math.hypot(x, z);
  if (r <= TABLE.feltRadius) return TABLE.feltY;
  if (r <= TABLE.radius) return TABLE.feltY + TABLE.railRise;
  return 0;
};

const frame = (tick: number, tier: "film" | "rough"): FrameInfo => ({
  tick,
  shutter: 0,
  next: null,
  frame: 0,
  seed: 2,
  tier,
  diagnostic: "none",
  captions: false,
});

const lightsNow: LightsNow = {
  lamp: 1,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.3, 0],
};

const readStart = (smoke: ReturnType<typeof buildSmoke>, index: number): [number, number, number] => {
  const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
  const attr = threads.geometry.getAttribute("aStart") as THREE.InstancedBufferAttribute;
  return [attr.getX(index), attr.getY(index), attr.getZ(index)];
};

const cardSamplePoints = (p: readonly [number, number, number], q: Quat): [number, number, number][] => {
  const sz = kindOf("card").size;
  const hx = sz[0] / 2;
  const hz = sz[2] / 2;
  const ex = qTurn(q, [hx, 0, 0]);
  const ez = qTurn(q, [0, 0, hz]);
  return [
    [p[0], p[1], p[2]],
    [p[0] + ex[0] + ez[0], p[1] + ex[1] + ez[1], p[2] + ex[2] + ez[2]],
    [p[0] - ex[0] + ez[0], p[1] - ex[1] + ez[1], p[2] - ex[2] + ez[2]],
    [p[0] + ex[0] - ez[0], p[1] + ex[1] - ez[1], p[2] + ex[2] - ez[2]],
    [p[0] - ex[0] - ez[0], p[1] - ex[1] - ez[1], p[2] - ex[2] - ez[2]],
  ];
};

const locateNoseVertex = (skin: THREE.Mesh, eyeL: THREE.Vector3, eyeR: THREE.Vector3): number => {
  const eyeMid = eyeL.clone().add(eyeR).multiplyScalar(0.5);
  const v = new THREE.Vector3();
  const posAttr = skin.geometry.attributes.position!;
  let noseIdx = -1;
  let bestZ = -Infinity;
  for (let i = 0; i < posAttr.count; i++) {
    skin.getVertexPosition(i, v).applyMatrix4(skin.matrixWorld);
    if (Math.abs(v.x - eyeMid.x) < 0.015 && v.y < eyeMid.y - 0.01 && v.y > eyeMid.y - 0.06) {
      if (v.z > bestZ) {
        bestZ = v.z;
        noseIdx = i;
      }
    }
  }
  return noseIdx;
};

describe("Call 255: Full Sal clip regression sweep (all registered clips + deal/fold/win/lose/laugh/react)", () => {
  it("sweeps every registered Sal clip on film and rough: zero NaN, zero felt/rail penetrations, continuous cigar smoke origin, and clean return to rest", async () => {
    await withPublicMen(async () => {
      const drift0 = look.smoke.thread.driftM[0]!;
      const highM = look.smoke.thread.highM;
      const ashtray1 = look.smoke.thread.starts[1]!;

      for (const tier of ["film", "rough"] as const) {
        const root = new THREE.Group();
        await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier),
        })(SAL, { tier, root } as never, { config } as never);

        const man = builtState().man!;
        expect(man.clips.size, `${tier} registered clip count`).toBeGreaterThanOrEqual(140);

        const localTip = cigarTipOf(man.head)!;
        const world = emptyWorld(config, 2);
        setTable(world.things);
        const glass = world.things.list.find((t) => t.id === "glass.Sal")!;

        const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
        still.head = { yaw: 0, pitch: 0, roll: 0 };
        still.shoulders = { yaw: 0 };
        still.breath = { ...still.breath, chest: 0 };

        const smoke = buildSmoke(new THREE.Group(), tier, [0, 1.53, 0], [1.2, 2.0, -1.9], builtCigarTip());
        const skin = man.head.skins[0]!.mesh;
        const eyeL = new THREE.Vector3();
        const eyeR = new THREE.Vector3();
        const noseV = new THREE.Vector3();
        const holdL = new THREE.Vector3();
        const holdR = new THREE.Vector3();
        const v = new THREE.Vector3();

        // Measure the two canonical rest poses (card-holding home and flat-hands home).
        man.drawAt(world, 0, { play: { name: HOME_PERFORMANCE, step: 0 }, face: still });
        man.head.eyes.left!.getWorldPosition(eyeL);
        man.head.eyes.right!.getWorldPosition(eyeR);
        const noseIdx = locateNoseVertex(skin, eyeL, eyeR);
        expect(noseIdx).toBeGreaterThanOrEqual(0);
        const homeCardL = man.body.holds.L.getWorldPosition(new THREE.Vector3()).clone();
        const homeCardR = man.body.holds.R.getWorldPosition(new THREE.Vector3()).clone();
        const homeTip = builtCigarTip()!;
        expect(dist3(homeTip, salPlaces.cigarTip), `${tier} home cigarTip matches places.json`).toBeLessThan(1e-3);

        man.drawAt(world, 0, { play: { name: "sal.action.deal.1", step: 0 }, face: still });
        const homeFlatL = man.body.holds.L.getWorldPosition(new THREE.Vector3()).clone();
        const homeFlatR = man.body.holds.R.getWorldPosition(new THREE.Vector3()).clone();

        const handBonesL: THREE.Object3D[] = [];
        const handBonesR: THREE.Object3D[] = [];
        man.body.root.getObjectByName("hand_L")!.traverse((o) => {
          if ((o as THREE.Bone).isBone) handBonesL.push(o);
        });
        man.body.root.getObjectByName("hand_R")!.traverse((o) => {
          if ((o as THREE.Bone).isBone) handBonesR.push(o);
        });
        const tipsL = handBonesL.filter((b) => /_3_L$/.test(b.name));
        const tipsR = handBonesR.filter((b) => /_3_R$/.test(b.name));

        const violations: string[] = [];

        for (const [name, clip] of man.clips) {
          const isTrial = name.startsWith("sal.trial.");
          const cigarRow = man.cigar[name];
          const prevTip: [number, number, number] = [0, 0, 0];

          for (let s = 0; s < clip.steps; s++) {
            const shown = man.drawAt(world, s * 4, { play: { name, step: s }, face: still });

            // 1. Zero NaN / non-finite bone transforms
            for (const b of man.bones) {
              const e = b.matrixWorld.elements;
              for (let i = 0; i < 16; i++) {
                if (!Number.isFinite(e[i])) {
                  violations.push(`${tier} ${name}@${s} ${b.name} non-finite matrix[${i}]`);
                  break;
                }
              }
            }

            // 2. Continuous cigar smoke origin (<= 0.001 mm) + handoff continuity + eye/nose smoke clearance
            const tip = builtCigarTip()!;
            const direct = cigarTipNow(man.head, localTip);
            if (dist3(tip, direct) >= 1e-6) {
              violations.push(`${tier} ${name}@${s} tip vs mesh ${(dist3(tip, direct) * 1000).toFixed(4)}mm`);
            }

            smoke.set(lightsNow, frame(s * 4, tier), config.clock.tickHz, tip);
            const smokeLag = dist3(readStart(smoke, 0), tip);
            if (smokeLag >= 1e-6) {
              violations.push(`${tier} ${name}@${s} smoke lag ${(smokeLag * 1000).toFixed(4)}mm`);
            }
            const ashErr = dist3(readStart(smoke, 1), ashtray1);
            if (ashErr >= 1e-5) {
              violations.push(`${tier} ${name}@${s} ashtray anchor ${(ashErr * 1000).toFixed(4)}mm`);
            }

            if (cigarRow && (s === cigarRow.out || s === cigarRow.back)) {
              const jump = dist3(prevTip, tip);
              if (jump >= 1e-5) {
                violations.push(`${tier} ${name}@${s} cigar handoff jump ${(jump * 1000).toFixed(4)}mm`);
              }
            }
            prevTip[0] = tip[0];
            prevTip[1] = tip[1];
            prevTip[2] = tip[2];

            man.head.eyes.left!.getWorldPosition(eyeL);
            man.head.eyes.right!.getWorldPosition(eyeR);
            skin.getVertexPosition(noseIdx, noseV).applyMatrix4(skin.matrixWorld);
            let minEye = Infinity;
            let minNose = Infinity;
            for (let u = 0; u <= 1.001; u += 0.05) {
              const y = tip[1] + u * highM;
              const dg = u * (1.65 - 0.65 * u);
              const x = tip[0] + drift0[0]! * dg;
              const z = tip[2] + drift0[1]! * dg;
              minEye = Math.min(minEye, Math.hypot(x - eyeL.x, y - eyeL.y, z - eyeL.z), Math.hypot(x - eyeR.x, y - eyeR.y, z - eyeR.z));
              minNose = Math.min(minNose, Math.hypot(x - noseV.x, y - noseV.y, z - noseV.z));
            }
            if (minEye <= 0.1) violations.push(`${tier} ${name}@${s} eye smoke ${(minEye * 1000).toFixed(1)}mm`);
            if (minNose <= 0.06) violations.push(`${tier} ${name}@${s} nose smoke ${(minNose * 1000).toFixed(1)}mm`);

            // 3. Zero felt/rail penetrations for holds, hand bones, and fingertips
            man.body.holds.L.getWorldPosition(holdL);
            man.body.holds.R.getWorldPosition(holdR);
            const topL = tableTopAt(holdL.x, holdL.z);
            const topR = tableTopAt(holdR.x, holdR.z);
            if (topL > 0 && holdL.y - topL <= 0.02) {
              violations.push(`${tier} ${name}@${s} holdL-table ${((holdL.y - topL) * 1000).toFixed(1)}mm`);
            }
            if (topR > 0 && holdR.y - topR <= 0.02) {
              violations.push(`${tier} ${name}@${s} holdR-table ${((holdR.y - topR) * 1000).toFixed(1)}mm`);
            }

            for (const b of handBonesL) {
              b.getWorldPosition(v);
              const top = tableTopAt(v.x, v.z);
              if (top > 0 && v.y - top <= 0) violations.push(`${tier} ${name}@${s} ${b.name} table penetration`);
            }
            for (const b of handBonesR) {
              b.getWorldPosition(v);
              const top = tableTopAt(v.x, v.z);
              if (top > 0 && v.y - top <= 0) violations.push(`${tier} ${name}@${s} ${b.name} table penetration`);
            }
            for (const b of tipsL) {
              v.set(0, 0.035, 0).applyMatrix4(b.matrixWorld);
              const top = tableTopAt(v.x, v.z);
              if (top > 0 && v.y - top <= 0) violations.push(`${tier} ${name}@${s} ${b.name} tip table penetration`);
            }
            for (const b of tipsR) {
              v.set(0, 0.035, 0).applyMatrix4(b.matrixWorld);
              const top = tableTopAt(v.x, v.z);
              if (top > 0 && v.y - top <= 0) violations.push(`${tier} ${name}@${s} ${b.name} tip table penetration`);
            }

            // 4. Glass clearances (right hand always clear; left hand clear on non-sip / non-glass-grab clips)
            const dGR = dist3([holdR.x, holdR.y, holdR.z], glass.p);
            if (dGR <= 0.15) violations.push(`${tier} ${name}@${s} holdR-glass ${(dGR * 1000).toFixed(1)}mm`);
            if (!name.startsWith("sal.action.sip.") && !name.includes("grab.glass") && name !== "sal.act.C6.20.1") {
              const dGL = dist3([holdL.x, holdL.y, holdL.z], glass.p);
              // Pass 24 body moved grip.L +17.5 cm toward the glass (rest 66.6 mm, min 46.3 mm; glass radius 36 mm).
              if (dGL <= 0.044) violations.push(`${tier} ${name}@${s} holdL-glass ${(dGL * 1000).toFixed(1)}mm`);
            }

            // 5. Clean return to canonical rest pose at clip end (all non-trial clips)
            if (!isTrial && s === clip.steps - 1) {
              if (shown.cigar !== "head") violations.push(`${tier} ${name} end cigar=${shown.cigar}`);
              const tipErr = dist3(tip, salPlaces.cigarTip);
              if (tipErr >= 1e-3) violations.push(`${tier} ${name} end cigarTip err ${(tipErr * 1000).toFixed(2)}mm`);
              const errCard = Math.max(holdL.distanceTo(homeCardL), holdR.distanceTo(homeCardR));
              const errFlat = Math.max(holdL.distanceTo(homeFlatL), holdR.distanceTo(homeFlatR));
              if (Math.min(errCard, errFlat) >= 1e-3) {
                violations.push(`${tier} ${name} end rest err ${(Math.min(errCard, errFlat) * 1000).toFixed(2)}mm`);
              }
            }
          }
        }
        expect(violations, `${tier} clip sweep violations`).toEqual([]);
      }
    });
  }, 30000);

  it("audits deal, fold, win (pull-in-the-pot), lose (push-the-pot), laugh, and react (sal.act.*) card-fan transitions and head/torso SDF", async () => {
    await withPublicMen(async () => {
      const root = new THREE.Group();
      await builtSal({
        site: "/",
        files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
        load: () => joinFromDisk("film"),
      })(SAL, { tier: "film", root } as never, { config } as never);

      const man = builtState().man!;
      const world = emptyWorld(config, 2);
      setTable(world.things);
      const glass = world.things.list.find((t) => t.id === "glass.Sal")!;

      const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
      still.head = { yaw: 0, pitch: 0, roll: 0 };
      still.shoulders = { yaw: 0 };
      still.breath = { ...still.breath, chest: 0 };

      const headSkin = man.head.skins[0]!.mesh;
      const torsoMeshes: THREE.SkinnedMesh[] = [];
      man.body.root.traverse((o) => {
        if ((o as THREE.SkinnedMesh).isSkinnedMesh && ["sal_jacket", "sal_waistcoat", "sal_shirt", "sal_tie"].includes(o.name)) {
          torsoMeshes.push(o as THREE.SkinnedMesh);
        }
      });

      const cardSz = kindOf("card").size;
      const hx = cardSz[0] / 2;
      const hy = Math.max(cardSz[1], 0.001) / 2;
      const hz = cardSz[2] / 2;
      const mCard = new THREE.Matrix4();
      const invCard = new THREE.Matrix4();
      const tp = new THREE.Vector3();
      const tq = new THREE.Quaternion();
      const ts = new THREE.Vector3(1, 1, 1);
      const v = new THREE.Vector3();
      const holdL = new THREE.Vector3();

      const minMeshCardSdf = (
        cPoses: Array<{ p: readonly [number, number, number]; q: readonly [number, number, number, number] }>,
        meshes: THREE.Mesh[],
      ): number => {
        let minSdf = Infinity;
        for (const cp of cPoses) {
          mCard.compose(tp.set(cp.p[0], cp.p[1], cp.p[2]), tq.set(cp.q[0], cp.q[1], cp.q[2], cp.q[3]), ts);
          invCard.copy(mCard).invert();
          for (const mesh of meshes) {
            const pos = mesh.geometry.attributes.position!;
            for (let i = 0; i < pos.count; i += 6) {
              mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld).applyMatrix4(invCard);
              const d = Math.hypot(
                Math.max(Math.abs(v.x) - hx, 0),
                Math.max(Math.abs(v.y) - hy, 0),
                Math.max(Math.abs(v.z) - hz, 0),
              );
              if (d < minSdf) minSdf = d;
            }
          }
        }
        return minSdf;
      };

      const cases: Array<{ action: string; variant: number; clip: string; expectFlat: boolean }> = [
        // deal
        { action: "deal", variant: 0, clip: "sal.action.deal.1", expectFlat: true },
        { action: "deal", variant: 1, clip: "sal.action.deal.2", expectFlat: true },
        { action: "deal", variant: 2, clip: "sal.action.deal.3", expectFlat: true },
        { action: "deal the draw", variant: 0, clip: "sal.action.deal-the-draw.1", expectFlat: true },
        // fold
        { action: "fold", variant: 0, clip: "sal.action.fold.1", expectFlat: true },
        { action: "fold", variant: 1, clip: "sal.action.fold.2", expectFlat: true },
        { action: "fold", variant: 2, clip: "sal.action.fold.3", expectFlat: true },
        // win (pull in the pot): variants 0 & 2 use both hands -> flat; variant 1 uses right arm only -> fan held
        { action: "pull in the pot", variant: 0, clip: "sal.action.pull-in-the-pot.1", expectFlat: true },
        { action: "pull in the pot", variant: 1, clip: "sal.action.pull-in-the-pot.2", expectFlat: false },
        { action: "pull in the pot", variant: 2, clip: "sal.action.pull-in-the-pot.3", expectFlat: true },
        // lose (push the pot): all variants start/end at flat-hands home -> flat
        { action: "push the pot", variant: 0, clip: "sal.action.push-the-pot.1", expectFlat: true },
        { action: "push the pot", variant: 1, clip: "sal.action.push-the-pot.2", expectFlat: true },
        { action: "push the pot", variant: 2, clip: "sal.action.push-the-pot.3", expectFlat: true },
        // laugh: variants 0 & 1 keep the fan in left hand; variant 2 (Pass 24 belly laugh) pulls left hand to torso -> flat
        { action: "laugh", variant: 0, clip: "sal.action.laugh.1", expectFlat: false },
        { action: "laugh", variant: 1, clip: "sal.action.laugh.2", expectFlat: false },
        { action: "laugh", variant: 2, clip: "sal.action.laugh.3", expectFlat: true },
        // played react / act clips (ACT_OF_LINE)
        ...Object.entries(ACT_OF_LINE).map(([line, action]) => ({
          action,
          variant: 0,
          clip: `sal.act.${line}.1`,
          expectFlat: false,
        })),
      ];

      for (const tc of cases) {
        const clip = man.clips.get(tc.clip)!;
        expect(clip, `clip ${tc.clip}`).toBeDefined();
        const fakeSal = { action: tc.action, variant: tc.variant, actionSince: 0, actionUntil: clip.steps * 4 };
        expect(salLaysCardsDown(fakeSal, 0), `${tc.clip} salLaysCardsDown`).toBe(tc.expectFlat);
        expect(salLaysCardsDown(fakeSal, clip.steps * 4), `${tc.clip} post-action rest`).toBe(false);

        let minHeadSdf = Infinity;
        let minTorsoSdf = Infinity;
        for (let s = 0; s < clip.steps; s += 3) {
          man.drawAt(world, s * 4, { play: { name: tc.clip, step: s }, face: still });
          man.body.holds.L.getWorldPosition(holdL);
          const tip = builtCigarTip()!;
          const cPoses = Array.from({ length: 5 }, (_, i) =>
            tc.expectFlat ? rowCardPose("Sal", i, false) : fanCardPose(salFanHoldAt([holdL.x, holdL.y, holdL.z]), i, 5),
          );
          for (const cp of cPoses) {
            for (const pt of cardSamplePoints(cp.p, cp.q)) {
              expect(dist3(pt, tip), `${tc.clip}@${s} card-cigar`).toBeGreaterThan(0.11);
              // Pass 24 body moved grip.L closer to the glass; pull-in-the-pot.2@0 card-glass is 0.138 m.
              expect(dist3(pt, glass.p), `${tc.clip}@${s} card-glass`).toBeGreaterThan(0.13);
              if (tc.expectFlat) expect(pt[1], `${tc.clip}@${s} flat card on felt`).toBeGreaterThanOrEqual(TABLE.feltY - 1e-4);
              else expect(pt[1], `${tc.clip}@${s} held card above felt`).toBeGreaterThan(TABLE.feltY + 0.1);
            }
          }
          minHeadSdf = Math.min(minHeadSdf, minMeshCardSdf(cPoses, [headSkin]));
          minTorsoSdf = Math.min(minTorsoSdf, minMeshCardSdf(cPoses, torsoMeshes));
        }
        expect(minHeadSdf, `${tc.clip} head SDF`).toBeGreaterThan(0.09);
        expect(minTorsoSdf, `${tc.clip} torso SDF`).toBeGreaterThan(0.01);
      }
    });
  }, 20000);

  it("renders Sal's card fan flat on felt during deal, fold, two-handed win, and lose, and lifted during one-handed win and laugh via tableSystem.draw()", async () => {
    await withPublicMen(async () => {
      const root = new THREE.Group();
      await builtSal({
        site: "/",
        files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
        load: () => joinFromDisk("film"),
      })(SAL, { tier: "film", root } as never, { config } as never);

      const tableRoot = new THREE.Group();
      const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 30);
      const stage = {
        scene: new THREE.Scene(),
        root: tableRoot,
        camera,
        tier: "film",
        standIn: (id: string, obj: THREE.Object3D) => markStandIn(id, obj),
      } as Stage;
      const ctx: Ctx = { config, random: createRandom(2), clock: clockNumbers(config) };
      const world = emptyWorld(config, 2);
      setTable(world.things);
      makeDeck(world.things);
      for (let i = 0; i < 5; i++) {
        dealCard(world.things, cardOf(i), "Sal", i, 0, ctx.clock);
      }
      for (const t of world.things.list) {
        if (t.kind === "card" && t.data.seat === "Sal") {
          t.data.path = false;
          t.data.spot = "row";
        }
      }
      pickUpRow(world.things, "Sal", holdPoseOf("Sal"));
      await tableSystem.build!(stage, ctx);

      const readSalCardYs = (): number[] => {
        let cardsMesh: THREE.InstancedMesh | null = null;
        tableRoot.traverse((o) => {
          if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") cardsMesh = o as THREE.InstancedMesh;
        });
        expect(cardsMesh).not.toBeNull();
        const rows = cardsMesh!.userData.rows as string[];
        const place = cardsMesh!.userData.place as (row: number) => number[];
        return Array.from({ length: 5 }, (_, i) => place(rows.indexOf(`card.${i}`))[13]!);
      };

      const checkDraw = (action: string, variant: number, step: number, totalSteps: number, expectFlat: boolean) => {
        world.men.Sal.action = action;
        world.men.Sal.variant = variant;
        world.men.Sal.actionSince = 0;
        world.men.Sal.actionUntil = totalSteps * 4;
        tableSystem.draw!(world, frame(step * 4, "film"));
        for (const y of readSalCardYs()) {
          if (expectFlat) {
            expect(y, `${action}#${variant}@s${step} flat`).toBeGreaterThanOrEqual(TABLE.feltY);
            expect(y, `${action}#${variant}@s${step} flat`).toBeLessThan(TABLE.feltY + 0.002);
          } else {
            expect(y, `${action}#${variant}@s${step} lifted`).toBeGreaterThan(TABLE.feltY + 0.12);
          }
        }
      };

      checkDraw("deal", 0, 20, 63, true);
      checkDraw("fold", 1, 17, 36, true);
      checkDraw("pull in the pot", 0, 14, 34, true);
      checkDraw("pull in the pot", 1, 16, 43, false);
      checkDraw("pull in the pot", 2, 18, 44, true);
      checkDraw("push the pot", 0, 14, 37, true);
      checkDraw("laugh", 0, 16, 43, false);

      // Post-action rest restores card fan cleanly to Sal's left hand
      tableSystem.draw!(world, frame(43 * 4, "film"));
      for (const y of readSalCardYs()) expect(y).toBeGreaterThan(TABLE.feltY + 0.12);
    });
  });
});
