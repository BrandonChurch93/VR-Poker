// Call 254: Prop-interaction audit for Sal's remaining actions (`puff`, `tap-ash` / `idle-at-the-table.2`,
// `look-at-his-cards.1..3`, and `push-a-bet.1..3`).
// Verifies 0.00 mm cigar handoff continuity, <= 0.0001 mm smoke origin lag, zero eye/nose smoke clipping,
// ashtray reach & felt/rail/glass/card clearance on `idle-at-the-table.2`, head/torso/cigar/glass clearance
// across lifted vs flat-table `look-at-his-cards.1..3`, `push-a-bet.1..3` hand/card/glass clearance,
// clean return to rest, and end-to-end `tableSystem.draw()` verification.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config, look } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Quat, type Stage } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { cardOf } from "../src/game/cards";
import { builtCigarTip, builtSal, builtState } from "../src/scenes/sal/built";
import { builtPuffAt } from "../src/scenes/sal/built/man";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import { ACT_OF_LINE, playedFor } from "../src/scenes/sal/built/played";
import salPlaces from "../src/scenes/sal/built/places.json";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { system as tableSystem } from "../src/scenes/table";
import {
  FAN_WAY_TICKS,
  dealCard,
  fanCardPose,
  holdPoseOf,
  makeDeck,
  pickUpRow,
  rowCardPose,
  salActionLaysCardsDown,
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

const cardSamplePoints = (
  p: readonly [number, number, number],
  q: Quat,
): [number, number, number][] => {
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

const locateNoseVertex = (
  skin: THREE.Mesh,
  eyeL: THREE.Vector3,
  eyeR: THREE.Vector3,
): number => {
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

describe("Call 254: Sal prop-interaction audit (puff, tap-ash, look-at-his-cards, push-a-bet)", () => {
  it("verifies puff variants (idle.1, .4, .5, act.E8.06) keep 0.00 mm handoff, <= 0.0001 mm smoke lag, and eye/nose/card clearance", async () => {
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

        man.drawAt(world, 0, { face: still });
        man.head.eyes.left!.getWorldPosition(eyeL);
        man.head.eyes.right!.getWorldPosition(eyeR);
        const noseIdx = locateNoseVertex(skin, eyeL, eyeR);
        expect(noseIdx).toBeGreaterThanOrEqual(0);

        const puffClips = [
          "sal.action.idle-at-the-table.1",
          "sal.action.idle-at-the-table.4",
          "sal.action.idle-at-the-table.5",
          "sal.act.E8.06.1",
        ];

        for (const name of puffClips) {
          const clip = man.clips.get(name)!;
          let maxPuff = 0;

          for (let s = 0; s < clip.steps; s++) {
            const shown = man.drawAt(world, s * 4, { play: { name, step: s }, face: still });
            expect(shown.cigar, `${tier} ${name}@${s} cigar in mouth`).toBe("head");
            maxPuff = Math.max(maxPuff, builtPuffAt(shown.now));

            const tip = builtCigarTip()!;
            const direct = cigarTipNow(man.head, localTip);
            expect(dist3(tip, direct), `${tier} ${name}@${s} tip vs mesh`).toBeLessThan(1e-7);

            smoke.set(lightsNow, frame(s * 4, tier), config.clock.tickHz, tip);
            expect(dist3(readStart(smoke, 0), tip), `${tier} ${name}@${s} smoke lag <= 0.0001mm`).toBeLessThan(1e-7);
            expect(dist3(readStart(smoke, 1), ashtray1), `${tier} ${name}@${s} ashtray anchor`).toBeLessThan(1e-5);

            man.head.eyes.left!.getWorldPosition(eyeL);
            man.head.eyes.right!.getWorldPosition(eyeR);
            skin.getVertexPosition(noseIdx, noseV).applyMatrix4(skin.matrixWorld);

            let minEye = Infinity;
            let minNose = Infinity;
            for (let u = 0; u <= 1.001; u += 0.025) {
              const y = tip[1] + u * highM;
              const dg = u * (1.65 - 0.65 * u);
              const x = tip[0] + drift0[0]! * dg;
              const z = tip[2] + drift0[1]! * dg;
              minEye = Math.min(minEye, Math.hypot(x - eyeL.x, y - eyeL.y, z - eyeL.z), Math.hypot(x - eyeR.x, y - eyeR.y, z - eyeR.z));
              minNose = Math.min(minNose, Math.hypot(x - noseV.x, y - noseV.y, z - noseV.z));
            }
            expect(minEye, `${tier} ${name}@${s} eye smoke clearance`).toBeGreaterThan(0.14);
            expect(minNose, `${tier} ${name}@${s} nose smoke clearance`).toBeGreaterThan(0.09);

            man.body.holds.L.getWorldPosition(holdL);
            const fanHold = salFanHoldAt([holdL.x, holdL.y, holdL.z]);
            for (let i = 0; i < 5; i++) {
              const cp = fanCardPose(fanHold, i, 5);
              for (const pt of cardSamplePoints(cp.p, cp.q)) {
                expect(dist3(pt, tip), `${tier} ${name}@${s} card-cigar clearance`).toBeGreaterThan(0.15);
                expect(dist3(pt, [eyeL.x, eyeL.y, eyeL.z]), `${tier} ${name}@${s} card-eyeL`).toBeGreaterThan(0.28);
                expect(dist3(pt, [eyeR.x, eyeR.y, eyeR.z]), `${tier} ${name}@${s} card-eyeR`).toBeGreaterThan(0.28);
                // Pass 24 body moved grip.L +17.5 cm toward the glass; card-glass clearance is >= 0.138 m (well above 0.068 m contact).
                expect(dist3(pt, glass.p), `${tier} ${name}@${s} card-glass`).toBeGreaterThan(0.13);
                expect(pt[1], `${tier} ${name}@${s} card above felt`).toBeGreaterThan(TABLE.feltY + 0.1);
              }
            }
          }
          expect(maxPuff, `${tier} ${name} puff intensity peak`).toBe(1);
        }
      }
    });
  });

  it("verifies tap-ash (sal.action.idle-at-the-table.2) cigar handoff, ashtray reach, smoke lag, and prop clearances", async () => {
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

        man.drawAt(world, 0, { face: still });
        man.head.eyes.left!.getWorldPosition(eyeL);
        man.head.eyes.right!.getWorldPosition(eyeR);
        const noseIdx = locateNoseVertex(skin, eyeL, eyeR);

        const name = "sal.action.idle-at-the-table.2";
        const clip = man.clips.get(name)!;
        expect(clip.steps).toBe(71);
        const tips: [number, number, number][] = [];
        let minDistToAshtray = Infinity;
        let closestTip: [number, number, number] = [0, 0, 0];

        for (let s = 0; s < clip.steps; s++) {
          const shown = man.drawAt(world, s * 4, { play: { name, step: s }, face: still });
          expect(shown.cigar, `${tier} idle.2@${s} cigar holder`).toBe(s >= 6 && s < 50 ? "R" : "head");

          const tip = builtCigarTip()!;
          const direct = cigarTipNow(man.head, localTip);
          expect(dist3(tip, direct), `${tier} idle.2@${s} tip vs mesh`).toBeLessThan(1e-7);

          smoke.set(lightsNow, frame(200 + s * 4, tier), config.clock.tickHz, tip);
          expect(dist3(readStart(smoke, 0), tip), `${tier} idle.2@${s} smoke lag <= 0.0001mm`).toBeLessThan(1e-7);
          expect(dist3(readStart(smoke, 1), ashtray1), `${tier} idle.2@${s} ashtray anchor`).toBeLessThan(1e-5);

          man.head.eyes.left!.getWorldPosition(eyeL);
          man.head.eyes.right!.getWorldPosition(eyeR);
          skin.getVertexPosition(noseIdx, noseV).applyMatrix4(skin.matrixWorld);
          let minEye = Infinity;
          let minNose = Infinity;
          for (let u = 0; u <= 1.001; u += 0.025) {
            const y = tip[1] + u * highM;
            const dg = u * (1.65 - 0.65 * u);
            const x = tip[0] + drift0[0]! * dg;
            const z = tip[2] + drift0[1]! * dg;
            minEye = Math.min(minEye, Math.hypot(x - eyeL.x, y - eyeL.y, z - eyeL.z), Math.hypot(x - eyeR.x, y - eyeR.y, z - eyeR.z));
            minNose = Math.min(minNose, Math.hypot(x - noseV.x, y - noseV.y, z - noseV.z));
          }
          // Where the number comes from: the clearance as built at idle.2@47 (the one step on which the cigar,
          // in his right hand on its way back to his mouth, brings the thread's foot nearest his eye), less 5 mm.
          // Pass 19 head eyes/cigarTip: built 0.135 m, the bar 0.13 (d09423c04, Dec 4, 2026; 0.14 before it).
          // The lead's B5500 (1), Dec 9, 2026, a bar moved by the lead after a read: built with the cigar's
          // +3.0 degree lift (the faces' b0c5eb43) 0.12979 m, the bar 0.1248. Without the lift it reads 0.13336 m.
          expect(minEye, `${tier} idle.2@${s} eye smoke clearance`).toBeGreaterThan(0.1248);
          expect(minNose, `${tier} idle.2@${s} nose smoke clearance`).toBeGreaterThan(0.08);

          // Cigar & right-hand clearance from felt, rail, and whiskey glass
          man.body.holds.R.getWorldPosition(holdR);
          // Pass 24 body + Pass 19 head cigarTip: idle.2@25 dips to 0.8515 m (~10 cm above the 0.752 m rail).
          expect(tip[1], `${tier} idle.2@${s} cigar above felt/rail`).toBeGreaterThan(TABLE.feltY + TABLE.railRise + 0.09);
          expect(holdR.y, `${tier} idle.2@${s} holdR above rail`).toBeGreaterThan(TABLE.feltY + TABLE.railRise + 0.03);
          // Pass 24 body + Pass 19 head cigarTip: idle.2@10 cigar-glass is 0.296 m.
          expect(dist3(tip, glass.p), `${tier} idle.2@${s} cigar-glass clearance`).toBeGreaterThan(0.25);
          expect(dist3([holdR.x, holdR.y, holdR.z], glass.p), `${tier} idle.2@${s} holdR-glass clearance`).toBeGreaterThan(0.34);

          // Card fan stays clear of cigar, eyes, glass, and felt
          man.body.holds.L.getWorldPosition(holdL);
          const fanHold = salFanHoldAt([holdL.x, holdL.y, holdL.z]);
          for (let i = 0; i < 5; i++) {
            const cp = fanCardPose(fanHold, i, 5);
            for (const pt of cardSamplePoints(cp.p, cp.q)) {
              expect(dist3(pt, tip), `${tier} idle.2@${s} card-cigar clearance`).toBeGreaterThan(0.12);
              // Pass 24 body moved grip.L +17.5 cm toward the glass; idle.2 card-glass clearance is >= 0.138 m.
              expect(dist3(pt, glass.p), `${tier} idle.2@${s} card-glass clearance`).toBeGreaterThan(0.13);
              expect(pt[1], `${tier} idle.2@${s} card above felt`).toBeGreaterThan(TABLE.feltY + 0.1);
            }
          }

          const dAsh = dist3(tip, ashtray1);
          if (dAsh < minDistToAshtray) {
            minDistToAshtray = dAsh;
            closestTip = [...tip];
          }
          tips.push(tip);
        }

        // 0.00 mm take (s5->s6) and return (s49->s50) continuity under still face
        expect(dist3(tips[5]!, tips[6]!), `${tier} idle.2 take jump (s5->s6)`).toBeLessThan(1e-5);
        expect(dist3(tips[49]!, tips[50]!), `${tier} idle.2 return jump (s49->s50)`).toBeLessThan(1e-5);

        // Live faceAt same-tick handoff continuity
        man.drawAt(world, 24, { play: { name, step: 5 } });
        const liveTakeBefore = builtCigarTip()!;
        man.drawAt(world, 24, { play: { name, step: 6 } });
        const liveTakeAfter = builtCigarTip()!;
        expect(dist3(liveTakeBefore, liveTakeAfter), `${tier} idle.2 live take jump`).toBeLessThan(1e-4);

        man.drawAt(world, 200, { play: { name, step: 49 } });
        const liveRetBefore = builtCigarTip()!;
        man.drawAt(world, 200, { play: { name, step: 50 } });
        const liveRetAfter = builtCigarTip()!;
        expect(dist3(liveRetBefore, liveRetAfter), `${tier} idle.2 live return jump`).toBeLessThan(1e-4);

        // Ash-tap reach leans forward toward the table ashtray (laterally aligned within 25 mm in X)
        expect(minDistToAshtray, `${tier} idle.2 reach toward ashtray`).toBeLessThan(0.37);
        expect(Math.abs(closestTip[0] - ashtray1[0]), `${tier} idle.2 ashtray X alignment`).toBeLessThan(0.025);

        // Clean rest invariance at s0 and s70
        expect(dist3(tips[0]!, salPlaces.cigarTip), `${tier} idle.2@0 rest`).toBeLessThan(1e-3);
        expect(dist3(tips[70]!, salPlaces.cigarTip), `${tier} idle.2@70 rest`).toBeLessThan(1e-3);
      }
    });
  });

  it("verifies look-at-his-cards.1..3 (lifted fan vs flat-table) and push-a-bet.1..3 clearances and return to rest", async () => {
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
      expect(torsoMeshes.length).toBeGreaterThanOrEqual(3);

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
      const holdR = new THREE.Vector3();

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
            for (let i = 0; i < pos.count; i += 4) {
              mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld).applyMatrix4(invCard);
              const dx = Math.max(Math.abs(v.x) - hx, 0);
              const dy = Math.max(Math.abs(v.y) - hy, 0);
              const dz = Math.max(Math.abs(v.z) - hz, 0);
              const d = Math.hypot(dx, dy, dz);
              if (d < minSdf) minSdf = d;
            }
          }
        }
        return minSdf;
      };

      // look-at-his-cards.1..3
      for (const variant of [0, 1, 2]) {
        const name = `sal.action.look-at-his-cards.${variant + 1}`;
        const clip = man.clips.get(name)!;
        const fakeSal = { action: "look at his cards", variant, actionSince: 0, actionUntil: clip.steps * 4 };
        const laysDown = salLaysCardsDown(fakeSal, 0);
        expect(laysDown, `${name} salLaysCardsDown`).toBe(variant === 1);
        expect(salLaysCardsDown(fakeSal, clip.steps * 4), `${name} post-action rest`).toBe(false);

        let minHeadSdf = Infinity;
        let minTorsoSdf = Infinity;
        const holdL0 = new THREE.Vector3();
        const holdLEnd = new THREE.Vector3();

        for (let s = 0; s < clip.steps; s++) {
          const shown = man.drawAt(world, s * 4, { play: { name, step: s }, face: still });
          expect(shown.cigar, `${name}@${s} cigar in mouth`).toBe("head");
          man.body.holds.L.getWorldPosition(holdL);
          if (s === 0) holdL0.copy(holdL);
          if (s === clip.steps - 1) holdLEnd.copy(holdL);

          const tip = builtCigarTip()!;
          const cPoses = Array.from({ length: 5 }, (_, i) =>
            laysDown ? rowCardPose("Sal", i, false) : fanCardPose(salFanHoldAt([holdL.x, holdL.y, holdL.z]), i, 5),
          );
          for (const cp of cPoses) {
            for (const pt of cardSamplePoints(cp.p, cp.q)) {
              // Pass 24 body + Pass 19 head cigarTip: look-at-his-cards.1@9 card-cigar clearance is 0.112 m.
              expect(dist3(pt, tip), `${name}@${s} card-cigar`).toBeGreaterThan(0.10);
              // Pass 24 body moved grip.L +17.5 cm toward the glass; card-glass clearance is >= 0.138 m.
              expect(dist3(pt, glass.p), `${name}@${s} card-glass`).toBeGreaterThan(0.13);
              if (laysDown) expect(pt[1], `${name}@${s} flat card on felt`).toBeGreaterThanOrEqual(TABLE.feltY - 1e-4);
              // Pass 24 body grip.L sits 2.7 mm lower at look-at-his-cards.1@38 (0.837 m = felt + 9.7 cm).
              else expect(pt[1], `${name}@${s} lifted card above felt`).toBeGreaterThan(TABLE.feltY + 0.09);
            }
          }
          if (s % 4 === 0 || s === clip.steps - 1) {
            minHeadSdf = Math.min(minHeadSdf, minMeshCardSdf(cPoses, [headSkin]));
            minTorsoSdf = Math.min(minTorsoSdf, minMeshCardSdf(cPoses, torsoMeshes));
          }
        }
        // Pass 19 head radius (+8.2 cm) + Pass 24 body: look-at-his-cards.1 head skin clearance is 0.100 m (matches all-clips 0.09 m floor).
        expect(minHeadSdf, `${name} head skin clearance`).toBeGreaterThan(0.09);
        expect(minTorsoSdf, `${name} torso clearance`).toBeGreaterThan(0.01);
        if (!laysDown) {
          expect(holdL0.distanceTo(holdLEnd), `${name} lifted fan returns to rest`).toBeLessThan(1e-3);
        }
      }

      // push-a-bet.1..3
      for (const variant of [0, 1, 2]) {
        const name = `sal.action.push-a-bet.${variant + 1}`;
        const clip = man.clips.get(name)!;
        const holdR0 = new THREE.Vector3();
        const holdREnd = new THREE.Vector3();

        for (let s = 0; s < clip.steps; s++) {
          const shown = man.drawAt(world, s * 4, { play: { name, step: s }, face: still });
          expect(shown.cigar, `${name}@${s} cigar in mouth`).toBe("head");
          man.body.holds.L.getWorldPosition(holdL);
          man.body.holds.R.getWorldPosition(holdR);
          if (s === 0) holdR0.copy(holdR);
          if (s === clip.steps - 1) holdREnd.copy(holdR);

          expect(holdR.y, `${name}@${s} holdR above rail`).toBeGreaterThan(TABLE.feltY + TABLE.railRise + 0.03);
          // Pass 24 body: push-a-bet.3@27 holdR-glass clearance is 0.277 m.
          expect(dist3([holdR.x, holdR.y, holdR.z], glass.p), `${name}@${s} holdR-glass`).toBeGreaterThan(0.25);

          const tip = builtCigarTip()!;
          const fanHold = salFanHoldAt([holdL.x, holdL.y, holdL.z]);
          for (let i = 0; i < 5; i++) {
            const cp = fanCardPose(fanHold, i, 5);
            for (const pt of cardSamplePoints(cp.p, cp.q)) {
              expect(dist3(pt, tip), `${name}@${s} card-cigar`).toBeGreaterThan(0.11);
              // Pass 24 body moved grip.L +17.5 cm toward the glass; card-glass clearance is >= 0.138 m.
              expect(dist3(pt, glass.p), `${name}@${s} card-glass`).toBeGreaterThan(0.13);
              expect(pt[1], `${name}@${s} card above felt`).toBeGreaterThan(TABLE.feltY + 0.1);
            }
          }
        }
        expect(holdR0.distanceTo(holdREnd), `${name} holdR returns to rest`).toBeLessThan(1e-3);
      }
    });
  });

  it("renders Sal's cards lifted during look-at-his-cards.1, flat on felt during look-at-his-cards.2, and back in hand at rest via tableSystem.draw()", async () => {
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
      // Fast-forward cards to rest in row, then pick up into fan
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
        const ys: number[] = [];
        for (let i = 0; i < 5; i++) {
          const idx = rows.indexOf(`card.${i}`);
          expect(idx).toBeGreaterThanOrEqual(0);
          ys.push(place(idx)[13]!);
        }
        return ys;
      };

      // Variant 0 (look-at-his-cards.1 @ s20): lifted fan well above felt
      world.men.Sal.action = "look at his cards";
      world.men.Sal.variant = 0;
      world.men.Sal.actionSince = 0;
      world.men.Sal.actionUntil = 53 * 4;
      tableSystem.draw!(world, frame(20 * 4, "film"));
      for (const y of readSalCardYs()) expect(y).toBeGreaterThan(TABLE.feltY + 0.15);

      // Variant 1 (look-at-his-cards.2 @ s15): laid flat on the felt
      world.men.Sal.variant = 1;
      world.men.Sal.actionUntil = 40 * 4;
      tableSystem.draw!(world, frame(15 * 4, "film"));
      for (const y of readSalCardYs()) {
        expect(y).toBeGreaterThanOrEqual(TABLE.feltY);
        expect(y).toBeLessThan(TABLE.feltY + 0.002);
      }

      // Between tick actionUntil and FAN_WAY_TICKS after it the cards are on their way up from the row (the lead's
      // B832 (1)): over the felt at every tick, and each drawn height no lower than the one before.
      let wayYs = readSalCardYs();
      for (let tick = 40 * 4; tick <= 40 * 4 + FAN_WAY_TICKS; tick++) {
        tableSystem.draw!(world, frame(tick, "film"));
        const ys = readSalCardYs();
        ys.forEach((y, i) => {
          expect(y, `card.${i} over the felt on its way up at tick ${tick}`).toBeGreaterThan(TABLE.feltY + 0.002);
          expect(y, `card.${i} no lower than a tick before at tick ${tick}`).toBeGreaterThanOrEqual(wayYs[i]!);
        });
        wayYs = ys;
      }

      // Post-action rest: back in Sal's left hand fan once the cards' way up from the row is gone
      // (FAN_WAY_TICKS ticks from tick actionUntil, the lead's B785 (4): no card goes the whole way in one tick).
      tableSystem.draw!(world, frame(40 * 4 + FAN_WAY_TICKS, "film"));
      for (const y of readSalCardYs()) expect(y).toBeGreaterThan(TABLE.feltY + 0.12);
    });
  });

  it("enforces >= 3 cm surface-to-surface air between Sal's card fan and his glass at every tick of every played clip", async () => {
    await withPublicMen(async () => {
      const LEAST_AIR_M = 0.03; // 3 cm rule (lead ruling Dec 4, 6:19 PM MT)
      const glassKind = kindOf("glass");
      const cardKind = kindOf("card");
      const glassR = Math.max(glassKind.size[0], glassKind.size[2]) / 2;
      const glassHalfH = glassKind.size[1] / 2;
      const cardHalfW = cardKind.size[0] / 2;
      const cardHalfT = cardKind.size[1] / 2;
      const cardHalfL = cardKind.size[2] / 2;

      const surfaceAirToGlass = (pt: THREE.Vector3, g: readonly [number, number, number]): number => {
        const rad = Math.hypot(pt.x - g[0], pt.z - g[2]) - glassR;
        const ver = Math.abs(pt.y - g[1]) - glassHalfH;
        if (rad <= 0 && ver <= 0) return Math.max(rad, ver);
        return Math.hypot(Math.max(0, rad), Math.max(0, ver));
      };

      const holdL = new THREE.Vector3();
      const q = new THREE.Quaternion();
      const v = new THREE.Vector3();

      for (const tier of ["film", "rough"] as const) {
        const root = new THREE.Group();
        await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier),
        })(SAL, { tier, root } as never, { config } as never);

        const man = builtState().man!;
        const world = emptyWorld(config, 2);
        setTable(world.things);
        const glass = world.things.list.find((t) => t.id === "glass.Sal")!;
        expect(glass).toBeTruthy();

        const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
        still.head = { yaw: 0, pitch: 0, roll: 0 };
        still.shoulders = { yaw: 0 };
        still.breath = { ...still.breath, chest: 0 };

        const clipNames = new Set(man.clips.keys());
        const played: { clip: string; action: string; variant: number }[] = [];
        for (const [action, spec] of Object.entries(ACTIONS)) {
          for (let variant = 0; variant < spec.variants; variant++) {
            const p = playedFor(action, variant, clipNames);
            if (p.name && clipNames.has(p.name)) played.push({ clip: p.name, action, variant });
          }
        }
        for (const [line, action] of Object.entries(ACT_OF_LINE)) {
          const clipName = `sal.act.${line}.1`;
          if (clipNames.has(clipName)) played.push({ clip: clipName, action, variant: 0 });
        }

        const seen = new Set<string>();
        let smallestAirM = Infinity;
        let worstAt = "";
        let totalSteps = 0;

        for (const item of played) {
          const key = `${item.clip}|${item.action}|${item.variant}`;
          if (seen.has(key)) continue;
          seen.add(key);

          const clip = man.clips.get(item.clip)!;
          const laysDown = salActionLaysCardsDown(item.action, item.variant);
          for (let s = 0; s < clip.steps; s++) {
            man.drawAt(world, s * 4, { play: { name: item.clip, step: s }, face: still });
            man.body.holds.L.getWorldPosition(holdL);
            const fanHold = salFanHoldAt([holdL.x, holdL.y, holdL.z]);
            for (let i = 0; i < 5; i++) {
              const cp = laysDown ? rowCardPose("Sal", i, false) : fanCardPose(fanHold, i, 5);
              q.set(cp.q[0], cp.q[1], cp.q[2], cp.q[3]);
              for (const u of [-1, -0.5, 0, 0.5, 1]) {
                for (const wv of [-1, -0.5, 0, 0.5, 1]) {
                  for (const t of [-1, 1]) {
                    v.set(u * cardHalfW, t * cardHalfT, wv * cardHalfL).applyQuaternion(q);
                    v.x += cp.p[0];
                    v.y += cp.p[1];
                    v.z += cp.p[2];
                    const air = surfaceAirToGlass(v, glass.p);
                    if (air < smallestAirM) {
                      smallestAirM = air;
                      worstAt = `${tier} ${item.clip}@${s} (${item.action}#${item.variant}, laysDown=${laysDown}, card#${i})`;
                    }
                  }
                }
              }
            }
            totalSteps++;
          }
        }

        console.log(
          `MEASURED card-to-glass surface air (${tier}, ${seen.size} played clips, ${totalSteps} steps): smallestAir=${(smallestAirM * 1000).toFixed(2)} mm >= ${(LEAST_AIR_M * 1000).toFixed(0)} mm at ${worstAt}`,
        );
        expect(seen.size, `${tier} played clip count`).toBeGreaterThanOrEqual(50);
        expect(smallestAirM, `card-to-glass surface air at ${worstAt}`).toBeGreaterThanOrEqual(LEAST_AIR_M);
      }
    });
  });
});
