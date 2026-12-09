// Call 256: Automated regression coverage for:
//   1. Clip-to-clip transition blending & poker hand action sequences (full clips + mid-clip interrupts/cancels)
//   2. Concurrent speech/laughing facial morphs + active gaze + cigar/smoke safety during body clips
//   3. Scene GPU resource disposal audit (zero leaked geometries/materials/textures on Sal + smoke teardown)
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config, look } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { cardOf } from "../src/game/cards";
import { builtCigarTip, builtSal, builtState } from "../src/scenes/sal/built";
import glassSteps from "../src/scenes/sal/built/glass.json";
import { TRANSITION_BLEND_STEPS, seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import { HOME_PERFORMANCE } from "../src/scenes/sal/built/played";
import { boneNumbers, joinFromDisk, lineOnDisk } from "../src/scenes/sal/built/testing";
import { wearWorld } from "../src/scenes/sal/built/wear";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import {
  FAN_WAY_TICKS,
  SAL_TRANSITION_BLEND_STEPS,
  dealCard,
  holdPoseOf,
  makeDeck,
  pickUpRow,
  salCardPoseFor,
  salLaysCardsDown,
} from "../src/scenes/table/cards";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE, placeOf } from "../src/scenes/table/layout";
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

const GLASS_WALL_RADIUS_M = 0.036;
const FOLD_HAND_GLASS_MIN_CLEARANCE_M = 0.01;

/** Signed distance (m) from world point v to the vertical cylinder wall of the whiskey glass. */
const glassWallSignedDistM = (
  v: THREE.Vector3,
  cx: number,
  cz: number,
  yMin: number,
  yMax: number,
  r = GLASS_WALL_RADIUS_M,
): number => {
  const dr = Math.hypot(v.x - cx, v.z - cz) - r;
  const dy = v.y < yMin ? yMin - v.y : v.y > yMax ? v.y - yMax : 0;
  if (dr > 0 && dy > 0) return Math.hypot(dr, dy);
  if (dr > 0) return dr;
  if (dy > 0) return dy;
  return Math.max(dr, -Math.min(v.y - yMin, yMax - v.y));
};

/** Minimum signed distance (m) from Sal's skinned left-hand & finger mesh vertices to the glass wall. */
const minLeftHandMeshToGlassWallM = (
  man: BuiltSal,
  cx: number,
  cz: number,
  yMin: number,
  yMax: number,
  r = GLASS_WALL_RADIUS_M,
): number => {
  man.root.updateMatrixWorld(true);
  let best = Infinity;
  const v = new THREE.Vector3();
  man.body.root.traverse((o) => {
    if (!(o as THREE.SkinnedMesh).isSkinnedMesh) return;
    const sm = o as THREE.SkinnedMesh;
    const leftBones = new Set<number>();
    sm.skeleton.bones.forEach((b, idx) => {
      if (/^(hand|index|middle|ring|little|thumb).*_L$/i.test(b.name)) leftBones.add(idx);
    });
    if (leftBones.size === 0) return;
    const pos = sm.geometry.getAttribute("position") as THREE.BufferAttribute;
    const si = sm.geometry.getAttribute("skinIndex") as THREE.BufferAttribute;
    const sw = sm.geometry.getAttribute("skinWeight") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let wL = 0;
      if (sw.getX(i) > 0 && leftBones.has(si.getX(i))) wL += sw.getX(i);
      if (sw.getY(i) > 0 && leftBones.has(si.getY(i))) wL += sw.getY(i);
      if (sw.getZ(i) > 0 && leftBones.has(si.getZ(i))) wL += sw.getZ(i);
      if (sw.getW(i) > 0 && leftBones.has(si.getW(i))) wL += sw.getW(i);
      if (wL < 0.25) continue;
      v.fromBufferAttribute(pos, i);
      sm.applyBoneTransform(i, v);
      v.applyMatrix4(sm.matrixWorld);
      const d = glassWallSignedDistM(v, cx, cz, yMin, yMax, r);
      if (d < best) best = d;
    }
  });
  return best;
};

/**
 * How deep (m) the deepest point of his left forearm's skin stands inside the glass (0: none inside). The skin
 * is every skinned vertex with more than 0.01 of its weight on forearm_L, the guard's own rule
 * (src/scenes/sal/built/sip.ts); the depth is the lesser of the way to the wall and the way to the nearer end.
 */
const leftForearmSkinInGlassM = (man: BuiltSal, cx: number, cz: number, yMin: number, yMax: number, r: number): number => {
  man.root.updateMatrixWorld(true);
  let deepest = 0;
  const v = new THREE.Vector3();
  man.body.root.traverse((o) => {
    if (!(o as THREE.SkinnedMesh).isSkinnedMesh) return;
    const sm = o as THREE.SkinnedMesh;
    const fore = sm.skeleton.bones.findIndex((b) => b.name === "forearm_L");
    if (fore < 0) return;
    const pos = sm.geometry.getAttribute("position") as THREE.BufferAttribute;
    const si = sm.geometry.getAttribute("skinIndex") as THREE.BufferAttribute;
    const sw = sm.geometry.getAttribute("skinWeight") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let w = 0;
      for (let j = 0; j < 4; j++) if (si.getComponent(i, j) === fore) w += sw.getComponent(i, j);
      if (w <= 0.01) continue;
      v.fromBufferAttribute(pos, i);
      sm.applyBoneTransform(i, v);
      v.applyMatrix4(sm.matrixWorld);
      const inY = Math.min(v.y - yMin, yMax - v.y);
      if (inY <= 0) continue;
      const inR = r - Math.hypot(v.x - cx, v.z - cz);
      if (inR <= 0) continue;
      const d = Math.min(inR, inY);
      if (d > deepest) deepest = d;
    }
  });
  return deepest;
};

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
  frame: tick,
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

const readSmokeStart = (smoke: ReturnType<typeof buildSmoke>, index: number): [number, number, number] => {
  const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
  const attr = threads.geometry.getAttribute("aStart") as THREE.InstancedBufferAttribute;
  return [attr.getX(index), attr.getY(index), attr.getZ(index)];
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

const boneWorldPositions = (man: BuiltSal): [number, number, number][] => {
  const out: [number, number, number][] = [];
  const v = new THREE.Vector3();
  for (const b of man.bones) {
    b.getWorldPosition(v);
    out.push([v.x, v.y, v.z]);
  }
  return out;
};

interface SeqStep {
  action: string;
  variant?: number;
  /** Number of puppet steps to run before transitioning to the next entry. */
  steps: number;
  /** Optional explicit clip name when action maps to an idle variant (e.g. tap-ash = idle.2). */
  playOverride?: string;
}

describe("Call 256: Sal clip-to-clip transitions, concurrent speech+action safety, and GPU disposal", () => {
  it("blends realistic poker hand sequences and mid-clip interrupts cleanly with zero NaN, bounded bone/cigar jumps, zero felt/rail penetrations, and clean return to home rest", async () => {
    await withPublicMen(async () => {
      const clock = clockNumbers(config);
      const k = clock.tickHz / clock.puppetStepHz; // 4

      const sequences: { label: string; steps: SeqStep[] }[] = [
        // Full-clip sequences
        {
          label: "full: idle -> deal -> idle",
          steps: [
            { action: "idle", steps: 4 },
            { action: "deal", variant: 0, steps: 63 },
            { action: "idle", steps: TRANSITION_BLEND_STEPS + 4 },
          ],
        },
        {
          label: "full: idle -> look-at-his-cards -> push-a-bet -> pull-in-the-pot -> idle",
          steps: [
            { action: "idle", steps: 4 },
            { action: "look at his cards", variant: 0, steps: 53 },
            { action: "push a bet", variant: 0, steps: 36 },
            { action: "pull in the pot", variant: 0, steps: 34 },
            { action: "idle", steps: TRANSITION_BLEND_STEPS + 4 },
          ],
        },
        {
          label: "full: idle -> puff -> sip -> fold -> idle",
          steps: [
            { action: "idle", steps: 4 },
            { action: "puff his cigar", variant: 0, steps: 44 },
            { action: "sip", variant: 0, steps: 60 },
            { action: "fold", variant: 0, steps: 33 },
            { action: "idle", steps: TRANSITION_BLEND_STEPS + 4 },
          ],
        },
        {
          label: "full: idle -> tap-ash (puff v1) -> laugh -> idle",
          steps: [
            { action: "idle", steps: 4 },
            { action: "puff his cigar", variant: 1, steps: 54 },
            { action: "laugh", variant: 0, steps: 43 },
            { action: "idle", steps: TRANSITION_BLEND_STEPS + 4 },
          ],
        },
        // Mid-clip interrupts / cancels
        {
          label: "interrupt: deal@s25 -> idle",
          steps: [
            { action: "idle", steps: 3 },
            { action: "deal", variant: 0, steps: 25 },
            { action: "idle", steps: TRANSITION_BLEND_STEPS + 4 },
          ],
        },
        {
          label: "interrupt: sip@s25 -> idle (cigar in R hand cut)",
          steps: [
            { action: "idle", steps: 3 },
            { action: "sip", variant: 0, steps: 25 },
            { action: "idle", steps: TRANSITION_BLEND_STEPS + 18 },
          ],
        },
        {
          label: "interrupt: sip@s25 -> fold (cigar in R hand cut into game action)",
          steps: [
            { action: "idle", steps: 3 },
            { action: "sip", variant: 0, steps: 25 },
            { action: "fold", variant: 0, steps: 33 },
            { action: "idle", steps: TRANSITION_BLEND_STEPS + 4 },
          ],
        },
        {
          label: "interrupt: look-at-his-cards@s20 -> push-a-bet@s18 -> pull-in-the-pot@s15 -> idle",
          steps: [
            { action: "idle", steps: 3 },
            { action: "look at his cards", variant: 0, steps: 20 },
            { action: "push a bet", variant: 0, steps: 18 },
            { action: "pull in the pot", variant: 0, steps: 15 },
            { action: "idle", steps: TRANSITION_BLEND_STEPS + 4 },
          ],
        },
        {
          label: "interrupt: laugh@s16 -> idle",
          steps: [
            { action: "idle", steps: 3 },
            { action: "laugh", variant: 0, steps: 16 },
            { action: "idle", steps: TRANSITION_BLEND_STEPS + 4 },
          ],
        },
        {
          label: "double-interrupt: sip@s25 -> fold@s3 -> idle",
          steps: [
            { action: "idle", steps: 3 },
            { action: "sip", variant: 0, steps: 25 },
            { action: "fold", variant: 0, steps: 3 },
            { action: "idle", steps: TRANSITION_BLEND_STEPS + 18 },
          ],
        },
      ];

      for (const tier of ["film", "rough"] as const) {
        const man = await joinFromDisk(tier);
        seatSal(man, config);
        const tip = cigarTipOf(man.head)!;

        const wRest = emptyWorld(config, 2);
        const still = structuredClone(faceAt({ man: "Sal", world: wRest, tick: 0, config }));
        still.head = { yaw: 0, pitch: 0, roll: 0 };
        still.shoulders = { yaw: 0 };
        still.breath = { ...still.breath, chest: 0 };

        man.drawAt(wRest, 0, { play: { name: HOME_PERFORMANCE, step: 0 }, face: still });
        const homeBones = boneWorldPositions(man);

        const fingerBones = man.bones.filter((b) => /(?:index|middle|ring|little|thumb)_3_[LR]$/.test(b.name));
        const holdV = new THREE.Vector3();
        const fV = new THREE.Vector3();

        for (const seq of sequences) {
          const w = emptyWorld(config, 2);
          const s = w.men.Sal;
          let tick = 0;
          let prevBones: [number, number, number][] | null = null;
          let prevTip: [number, number, number] | null = null;
          let maxCutBoundaryJumpMm = 0;
          let maxReturnEndJumpMm = 0;
          let maxTransitionCigarJumpMm = 0;
          let minHoldClearanceMm = Infinity;
          let minFingerClearanceMm = Infinity;

          for (let segIdx = 0; segIdx < seq.steps.length; segIdx++) {
            const seg = seq.steps[segIdx]!;
            const variant = seg.variant ?? 0;

            if (segIdx > 0) {
              const prevRec = {
                action: s.action,
                variant: s.variant,
                since: s.actionSince,
                line: null,
                lineSince: 0,
              };
              s.cut = tick < s.actionUntil;
              s.cutOf = s.cut ? prevRec : null;
              s.before = prevRec;
              const nextBefores = [];
              for (const b of [prevRec, ...s.befores]) {
                nextBefores.push(b);
                if (tick - b.since >= TRANSITION_BLEND_STEPS * k) break;
              }
              s.befores = nextBefores;
            } else {
              s.cut = false;
              s.cutOf = null;
              s.before = null;
              s.befores = [];
            }

            s.action = seg.action;
            s.variant = variant;
            s.actionSince = tick;
            s.actionUntil = tick + seg.steps * k;

            for (let st = 0; st < seg.steps; st++) {
              const shown = man.drawAt(w, tick, { face: still });
              const nums = boneNumbers(man);
              for (const n of nums) expect(Number.isFinite(n), `${tier} ${seq.label} tick ${tick} NaN bone`).toBe(true);

              const curBones = boneWorldPositions(man);
              const curTip = cigarTipNow(man.head, tip);
              for (const c of curTip) expect(Number.isFinite(c), `${tier} ${seq.label} tick ${tick} NaN cigar tip`).toBe(true);

              // Check transition-boundary jumps (cut tick st === 0 and blend-end tick st === TRANSITION_BLEND_STEPS on idle return,
              // skipping st === TRANSITION_BLEND_STEPS when Sal is still carrying a B707 cut sip home in hand).
              if (segIdx > 0 && st <= TRANSITION_BLEND_STEPS && prevBones && prevTip) {
                let stepMaxBoneMm = 0;
                for (let bi = 0; bi < curBones.length; bi++) {
                  const dMm = dist3(curBones[bi]!, prevBones[bi]!) * 1000;
                  if (dMm > stepMaxBoneMm) stepMaxBoneMm = dMm;
                }
                if (st === 0 && stepMaxBoneMm > maxCutBoundaryJumpMm) maxCutBoundaryJumpMm = stepMaxBoneMm;
                if (
                  seg.action === "idle" &&
                  st === TRANSITION_BLEND_STEPS &&
                  shown.now.name === HOME_PERFORMANCE &&
                  stepMaxBoneMm > maxReturnEndJumpMm
                ) {
                  maxReturnEndJumpMm = stepMaxBoneMm;
                }
                if (st < TRANSITION_BLEND_STEPS && !shown.now.name.includes(".sip.")) {
                  const tipJumpMm = dist3(curTip, prevTip) * 1000;
                  if (tipJumpMm > maxTransitionCigarJumpMm) maxTransitionCigarJumpMm = tipJumpMm;
                }
              }

              // Check felt/rail clearances for holds and fingertips
              for (const side of ["L", "R"] as const) {
                man.body.holds[side].getWorldPosition(holdV);
                const top = tableTopAt(holdV.x, holdV.z);
                if (top > 0) {
                  const clrMm = (holdV.y - top) * 1000;
                  if (clrMm < minHoldClearanceMm) minHoldClearanceMm = clrMm;
                }
              }
              for (const fb of fingerBones) {
                fb.getWorldPosition(fV);
                const top = tableTopAt(fV.x, fV.z);
                if (top > 0) {
                  const clrMm = (fV.y - top) * 1000;
                  if (clrMm < minFingerClearanceMm) minFingerClearanceMm = clrMm;
                }
              }

              // Spot-check stateless purity at midpoint of an interrupt transition
              if (segIdx === 2 && st === 4) {
                const snapBones = boneNumbers(man);
                const snapTip = cigarTipNow(man.head, tip);
                // Perturb by drawing another pose then redrawing exact same (w, tick)
                man.drawAt(wRest, 0, { play: { name: "sal.action.deal.1", step: 20 }, face: still });
                man.drawAt(w, tick, { face: still });
                expect(boneNumbers(man), `${tier} ${seq.label} stateless mid-transition bones`).toEqual(snapBones);
                expect(cigarTipNow(man.head, tip), `${tier} ${seq.label} stateless mid-transition tip`).toEqual(snapTip);
              }

              prevBones = curBones;
              prevTip = curTip;
              tick += k;
            }
          }

          // Final pose must return cleanly to home rest (< 0.1 mm)
          const finalBones = boneWorldPositions(man);
          const restDiffMm = Math.max(...finalBones.map((p, i) => dist3(p, homeBones[i]!) * 1000));

          const cutLimitMm = seq.label.includes("sip@") ? 60 : 25;
          expect(maxCutBoundaryJumpMm, `${tier} ${seq.label} cut-boundary bone jump`).toBeLessThan(cutLimitMm);
          expect(maxReturnEndJumpMm, `${tier} ${seq.label} blend-end return bone jump`).toBeLessThan(35);
          expect(maxTransitionCigarJumpMm, `${tier} ${seq.label} transition cigar jump`).toBeLessThan(80);
          expect(minHoldClearanceMm, `${tier} ${seq.label} hold felt/rail clearance`).toBeGreaterThan(0);
          expect(minFingerClearanceMm, `${tier} ${seq.label} fingertip felt/rail clearance`).toBeGreaterThan(-2);
          expect(restDiffMm, `${tier} ${seq.label} return to home rest`).toBeLessThan(0.1);
        }

        man.dispose();
      }
    });
  }, 30_000);

  it("keeps cigar cleanly seated, smoke origin continuous (<= 0.1 mm), and eye/nose smoke clearance safe during concurrent speech/laughing morphs and active gaze", async () => {
    await withPublicMen(async () => {
      const clock = clockNumbers(config);
      const k = clock.tickHz / clock.puppetStepHz;
      const line = lineOnDisk("D1.79")!;
      expect(line, "public/faces/D1.79.json").not.toBeNull();

      const drift0 = look.smoke.thread.driftM[0]!;
      const highM = look.smoke.thread.highM;
      const lookTargets: [number, number, number][] = [
        [0, 1.25, 0.85], // player
        [-0.75, 1.25, 0], // Donnie
        [0.75, 1.25, 0], // Vince
        [0, 0.8, -0.35], // cards
      ];
      const clipsToTest = [
        "sal.action.idle-at-the-table.1",
        "sal.action.deal.1",
        "sal.action.laugh.1",
        "sal.action.idle-at-the-table.4",
        "sal.action.push-a-bet.1",
        "sal.action.pull-in-the-pot.1",
        "sal.action.sip.1",
      ];

      for (const tier of ["film", "rough"] as const) {
        const root = new THREE.Group();
        const drawer = await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier),
        })(SAL, { tier, root } as never, { config } as never);

        const man = builtState().man!;
        const localTip = cigarTipOf(man.head)!;
        const smoke = buildSmoke(new THREE.Group(), tier, [0, 1.53, 0], [1.2, 2.0, -1.9], builtCigarTip());

        const skin = man.head.skins[0]!.mesh;
        const eyeL = new THREE.Vector3();
        const eyeR = new THREE.Vector3();
        const noseV = new THREE.Vector3();

        const w0 = emptyWorld(config, 2);
        man.drawAt(w0, 0, { play: { name: HOME_PERFORMANCE, step: 0 } });
        man.head.eyes.left!.getWorldPosition(eyeL);
        man.head.eyes.right!.getWorldPosition(eyeR);
        const noseIdx = locateNoseVertex(skin, eyeL, eyeR);
        expect(noseIdx).toBeGreaterThanOrEqual(0);

        for (const clipName of clipsToTest) {
          const clip = man.clips.get(clipName)!;
          const w = emptyWorld(config, 2);
          const s = w.men.Sal;
          s.lineId = line.id;
          s.lastLineId = line.id;
          s.lineSince = 0;
          s.lineUntil = 2000;

          let maxSmokeLagMm = 0;
          let minEyeMm = Infinity;
          let minNoseMm = Infinity;
          let maxMouthRideMm = 0;

          for (let step = 0; step < clip.steps; step++) {
            const tick = step * k;
            const tgt = lookTargets[Math.floor(step / 10) % lookTargets.length]!;
            s.lookPoint = tgt;
            s.lookFromPoint = tgt;
            s.lookFromEyes = tgt;
            s.lookFromShoulders = tgt;

            // Alternate between live speech faceAt and extreme laugh/jaw morphs on laugh clip
            let customFace = undefined;
            if (clipName === "sal.action.laugh.1" && step % 3 === 1) {
              const f = structuredClone(faceAt({ man: "Sal", world: w, tick, config }));
              f.shapes.jawOpen = 0.65;
              f.shapes.mouthSmileLeft = 0.9;
              f.shapes.mouthSmileRight = 0.9;
              f.shapes.cheekSquintLeft = 0.7;
              f.shapes.cheekSquintRight = 0.7;
              customFace = f;
            }

            const shown = man.drawAt(w, tick, { play: { name: clipName, step }, face: customFace });
            for (const val of Object.values(shown.face.shapes)) {
              expect(Number.isFinite(val), `${tier} ${clipName} s${step} NaN morph`).toBe(true);
            }

            const liveTip = builtCigarTip()!;
            const directTip = cigarTipNow(man.head, localTip);
            expect(dist3(liveTip, directTip) * 1000).toBeLessThan(0.01);

            smoke.set(lightsNow, frame(tick, tier), clock.tickHz, liveTip);
            const smokeStart = readSmokeStart(smoke, 0);
            const lagMm = dist3(liveTip, smokeStart) * 1000;
            if (lagMm > maxSmokeLagMm) maxSmokeLagMm = lagMm;

            // Cigar seated cleanly in mouth when held by head
            if (shown.cigar === "head" && man.head.own) {
              const rideDistMm = dist3(man.head.own.node.position.toArray(), man.head.own.rest) * 1000;
              if (rideDistMm > maxMouthRideMm) maxMouthRideMm = rideDistMm;
              expect(man.head.own.node.parent).toBe(man.head.own.home);
            } else if (shown.cigar !== "head" && man.head.own) {
              expect(man.head.own.node.parent).toBe(man.body.holds[shown.cigar]);
            }

            // Eye/nose smoke plume clearance
            man.head.eyes.left!.getWorldPosition(eyeL);
            man.head.eyes.right!.getWorldPosition(eyeR);
            skin.getVertexPosition(noseIdx, noseV).applyMatrix4(skin.matrixWorld);
            for (let u = 0; u <= 1.0; u += 0.05) {
              const dg = u * (1.65 - 0.65 * u);
              const px = liveTip[0] + drift0[0]! * dg;
              const py = liveTip[1] + u * highM;
              const pz = liveTip[2] + drift0[1]! * dg;
              minEyeMm = Math.min(minEyeMm, Math.hypot(px - eyeL.x, py - eyeL.y, pz - eyeL.z) * 1000, Math.hypot(px - eyeR.x, py - eyeR.y, pz - eyeR.z) * 1000);
              minNoseMm = Math.min(minNoseMm, Math.hypot(px - noseV.x, py - noseV.y, pz - noseV.z) * 1000);
            }
          }

          expect(maxSmokeLagMm, `${tier} ${clipName} smoke origin continuity`).toBeLessThanOrEqual(0.1);
          expect(minEyeMm, `${tier} ${clipName} eye smoke clearance`).toBeGreaterThan(80);
          expect(minNoseMm, `${tier} ${clipName} nose smoke clearance`).toBeGreaterThan(50);
          expect(maxMouthRideMm, `${tier} ${clipName} mouth cigar ride bounded`).toBeLessThan(25);
        }

        smoke.dispose();
        drawer.dispose?.();
      }
    });
  });

  it("disposes every Sal and smoke GPU resource (geometries, materials, owned textures) cleanly on teardown with zero leaks", async () => {
    await withPublicMen(async () => {
      for (const tier of ["film", "rough"] as const) {
        const stageRoot = new THREE.Group();
        const drawer = await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: async () => {
            const m = await joinFromDisk(tier);
            wearWorld(m.root, tier);
            return m;
          },
        })(SAL, { tier, root: stageRoot } as never, { config } as never);

        const man = builtState().man!;
        expect(stageRoot.children).toContain(man.root);
        expect(builtCigarTip()).not.toBeNull();

        const smoke = buildSmoke(stageRoot, tier, [0, 1.53, 0], [1.2, 2.0, -1.9], builtCigarTip());
        expect(stageRoot.children).toContain(smoke.group);

        // Collect all unique geometries, materials, and non-shared textures under Sal + smoke
        const ownedGeos = new Set<THREE.BufferGeometry>();
        const ownedMats = new Set<THREE.Material>();
        const ownedTexs = new Set<THREE.Texture>();
        const sharedLayerTexs = new Set<THREE.Texture>();

        const collect = (obj: THREE.Object3D) => {
          obj.traverse((o) => {
            const mesh = o as THREE.Mesh;
            if (!mesh.isMesh) return;
            if (mesh.geometry) ownedGeos.add(mesh.geometry);
            const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
            for (const m of mats) {
              ownedMats.add(m);
              for (const v of Object.values(m as unknown as Record<string, unknown>)) {
                if (v instanceof THREE.Texture) {
                  if (v.name.startsWith("world.layer.")) sharedLayerTexs.add(v);
                  else ownedTexs.add(v);
                }
              }
            }
          });
        };
        collect(man.root);
        collect(smoke.group);

        expect(ownedGeos.size).toBeGreaterThan(5);
        expect(ownedMats.size).toBeGreaterThan(5);

        const disposedGeos = new Set<THREE.BufferGeometry>();
        const disposedMats = new Set<THREE.Material>();
        const disposedTexs = new Set<THREE.Texture>();

        for (const g of ownedGeos) g.addEventListener("dispose", () => disposedGeos.add(g));
        for (const m of ownedMats) m.addEventListener("dispose", () => disposedMats.add(m));
        for (const t of ownedTexs) t.addEventListener("dispose", () => disposedTexs.add(t));
        for (const t of sharedLayerTexs) t.addEventListener("dispose", () => disposedTexs.add(t));

        smoke.dispose();
        drawer.dispose?.();

        // Zero leaked geometries, materials, or owned textures
        expect(disposedGeos.size, `${tier} all geometries disposed`).toBe(ownedGeos.size);
        expect(disposedMats.size, `${tier} all materials disposed`).toBe(ownedMats.size);
        for (const t of ownedTexs) {
          expect(disposedTexs.has(t), `${tier} owned texture ${t.name} disposed`).toBe(true);
        }
        // Shared world.layer.* textures remain intact for reuse
        for (const t of sharedLayerTexs) {
          expect(disposedTexs.has(t), `${tier} shared layer texture ${t.name} preserved`).toBe(false);
        }
        // Scene graph detached and singleton state cleared
        expect(stageRoot.children.length).toBe(0);
        expect(builtState().man).toBeNull();
        expect(builtCigarTip()).toBeNull();
      }
    });
  });

  it("keeps Sal's card fan flat on the felt during single and double interrupts out of flat-cards actions so cards never enter his face clearance envelope", async () => {
    expect(SAL_TRANSITION_BLEND_STEPS).toBe(TRANSITION_BLEND_STEPS);
    await withPublicMen(async () => {
      const clock = clockNumbers(config);
      const k = clock.tickHz / clock.puppetStepHz;
      const cardThick = kindOf("card").size[1];
      const cardHalfLong = kindOf("card").size[2] / 2;

      const interruptCases: {
        label: string;
        action: string;
        variant: number;
        totalSteps: number;
        befores: { action: string; variant: number; prevSteps: number }[];
      }[] = [
        {
          label: "sip.1@s25 -> idle",
          action: "idle",
          variant: 0,
          totalSteps: 44,
          befores: [{ action: "sip", variant: 0, prevSteps: 25 }],
        },
        {
          label: "sip.2@s30 -> idle",
          action: "idle",
          variant: 0,
          totalSteps: 44,
          befores: [{ action: "sip", variant: 1, prevSteps: 30 }],
        },
        {
          label: "sip.3@s18 -> idle",
          action: "idle",
          variant: 0,
          totalSteps: 44,
          befores: [{ action: "sip", variant: 2, prevSteps: 18 }],
        },
        {
          label: "sip.1@s25 -> fold@s3 -> idle (Call 256 Tile 6 double interrupt)",
          action: "idle",
          variant: 0,
          totalSteps: 44,
          befores: [
            { action: "fold", variant: 0, prevSteps: 3 },
            { action: "sip", variant: 0, prevSteps: 25 },
          ],
        },
        {
          label: "sip.1@s25 -> laugh@s3 -> idle (nested interrupt through non-flat action)",
          action: "idle",
          variant: 0,
          totalSteps: 44,
          befores: [
            { action: "laugh", variant: 0, prevSteps: 3 },
            { action: "sip", variant: 0, prevSteps: 25 },
          ],
        },
        {
          label: "sip.1@s25 -> look-at-his-cards(v0)",
          action: "look at his cards",
          variant: 0,
          totalSteps: 53,
          befores: [{ action: "sip", variant: 0, prevSteps: 25 }],
        },
        {
          label: "fold@s15 -> idle",
          action: "idle",
          variant: 0,
          totalSteps: 44,
          befores: [{ action: "fold", variant: 0, prevSteps: 15 }],
        },
        {
          label: "deal@s25 -> idle",
          action: "idle",
          variant: 0,
          totalSteps: 44,
          befores: [{ action: "deal", variant: 0, prevSteps: 25 }],
        },
        {
          label: "push-the-pot@s15 -> idle",
          action: "idle",
          variant: 0,
          totalSteps: 44,
          befores: [{ action: "push the pot", variant: 0, prevSteps: 15 }],
        },
        {
          label: "pull-in-the-pot(v0)@s15 -> idle",
          action: "idle",
          variant: 0,
          totalSteps: 44,
          befores: [{ action: "pull in the pot", variant: 0, prevSteps: 15 }],
        },
      ];

      for (const tier of ["film", "rough"] as const) {
        const man = await joinFromDisk(tier);
        seatSal(man, config);
        const w0 = emptyWorld(config, 2);
        const still = structuredClone(faceAt({ man: "Sal", world: w0, tick: 0, config }));
        still.head = { yaw: 0, pitch: 0, roll: 0 };
        still.shoulders = { yaw: 0 };
        still.breath = { ...still.breath, chest: 0 };

        const holdL = new THREE.Vector3();
        const eyeL = new THREE.Vector3();
        const eyeR = new THREE.Vector3();

        const sipGlassByVariant = [
          glassSteps.performances["sal.action.sip.1"],
          glassSteps.performances["sal.action.sip.2"],
          glassSteps.performances["sal.action.sip.3"],
        ] as const;

        const expectedFlatStepsFor = (
          befores: readonly { action: string; variant: number; since: number }[],
          actionSince: number,
        ): number => {
          let endTick = actionSince + TRANSITION_BLEND_STEPS * k;
          for (let i = 0; i < befores.length; i++) {
            const b = befores[i]!;
            if (b.action !== "sip") continue;
            const row = sipGlassByVariant[b.variant % sipGlassByVariant.length];
            if (!row) continue;
            const cutAt = i === 0 ? actionSince : befores[i - 1]!.since;
            const cutStep = Math.floor((cutAt - k - b.since) / k);
            if (cutStep > row.grab && cutStep < row.back) {
              const carrySteps = Math.min(cutStep - row.grab, row.back - cutStep);
              endTick = Math.max(endTick, cutAt + (carrySteps + TRANSITION_BLEND_STEPS) * k);
            }
          }
          return Math.ceil((endTick - actionSince) / k);
        };

        for (const tc of interruptCases) {
          const w = emptyWorld(config, 2);
          const s = w.men.Sal;
          const actionSince = 400;
          s.action = tc.action;
          s.variant = tc.variant;
          s.actionSince = actionSince;
          s.actionUntil = actionSince + tc.totalSteps * k;
          let cursor = actionSince;
          s.befores = tc.befores.map((b) => {
            const since = cursor - b.prevSteps * k;
            const rec = { action: b.action, variant: b.variant, since, line: null, lineSince: 0 };
            cursor = since;
            return rec;
          });
          s.before = s.befores[0] ?? null;

          const flatSteps = expectedFlatStepsFor(s.befores, actionSince);
          for (let st = 0; st <= flatSteps + 3; st++) {
            const tick = actionSince + st * k;
            man.drawAt(w, tick, { face: still });
            man.body.holds.L.getWorldPosition(holdL);
            man.head.eyes.left!.getWorldPosition(eyeL);
            man.head.eyes.right!.getWorldPosition(eyeR);
            const eyeMidY = (eyeL.y + eyeR.y) * 0.5;
            const eyeMid: [number, number, number] = [
              (eyeL.x + eyeR.x) * 0.5,
              eyeMidY,
              (eyeL.z + eyeR.z) * 0.5,
            ];
            const mouthApprox: [number, number, number] = [eyeMid[0], eyeMidY - 0.09, eyeMid[2] + 0.05];

            const isFlat = salLaysCardsDown(s, tick);
            if (st < flatSteps) {
              expect(isFlat, `${tier} ${tc.label} s${st} stays flat during carry/blend`).toBe(true);
            } else {
              expect(isFlat, `${tier} ${tc.label} s${st} resumes held fan after carry/blend`).toBe(false);
            }

            for (let slot = 0; slot < 5; slot++) {
              const pose = salCardPoseFor(s, tick, [holdL.x, holdL.y, holdL.z], slot, slot, 5);
              if (st < flatSteps) {
                expect(
                  Math.abs(pose.p[1] - (TABLE.feltY + cardThick / 2)),
                  `${tier} ${tc.label} s${st} slot ${slot} flat on felt`,
                ).toBeLessThan(1e-4);
              } else {
                expect(pose.p[1], `${tier} ${tc.label} s${st} slot ${slot} lifted in hand`).toBeGreaterThan(
                  TABLE.feltY + 0.08,
                );
              }
              // Card top edge must NEVER enter Sal's face/head clearance envelope.
              const cardTopY = pose.p[1] + (isFlat ? cardThick / 2 : cardHalfLong);
              // Pass 19 Step 1 head (efec0f75) + Pass 24 body: sip.1@s25 -> look-at-his-cards(v0) s10 card top below eyes is 0.1795 m.
              expect(
                eyeMidY - cardTopY,
                `${tier} ${tc.label} s${st} slot ${slot} card top below eyes`,
              ).toBeGreaterThan(0.16);
              expect(
                dist3(pose.p, eyeMid),
                `${tier} ${tc.label} s${st} slot ${slot} card center clears eyes`,
              ).toBeGreaterThan(0.25);
              // Pass 19 Step 1 head (efec0f75) + Pass 24 body: sip.1@s25 -> look-at-his-cards(v0) s10 card-mouth is 0.160 m.
              expect(
                dist3(pose.p, mouthApprox),
                `${tier} ${tc.label} s${st} slot ${slot} card center clears mouth`,
              ).toBeGreaterThan(0.15);
            }
          }
        }
        man.dispose();
      }
    });
  }, 30_000);

  it("audits mid-sip whiskey glass interrupt continuity via tableSystem.draw(): glass snaps cleanly to coaster with zero floating, zero tilt, and safe hand/face clearance", async () => {
    await withPublicMen(async () => {
      const clock = clockNumbers(config);
      const k = clock.tickHz / clock.puppetStepHz;
      const gAt = placeOf("glass.Sal").at;
      const glassKind = kindOf("glass");
      const coasterRest: [number, number, number] = [gAt[0], TABLE.feltY + glassKind.size[1] / 2, gAt[1]];

      const sipInterrupts = [
        { label: "sip.1@s25 -> fold", sipVariant: 0, sipStep: 25, nextAction: "fold", extraBefore: null },
        { label: "sip.1@s25 -> idle", sipVariant: 0, sipStep: 25, nextAction: "idle", extraBefore: null },
        {
          label: "sip.1@s25 -> fold@s3 -> idle",
          sipVariant: 0,
          sipStep: 25,
          nextAction: "idle",
          extraBefore: { action: "fold", variant: 0, prevSteps: 3 },
        },
        { label: "sip.2@s30 -> idle", sipVariant: 1, sipStep: 30, nextAction: "idle", extraBefore: null },
        { label: "sip.3@s28 -> fold", sipVariant: 2, sipStep: 28, nextAction: "fold", extraBefore: null },
      ] as const;

      for (const tier of ["film", "rough"] as const) {
        const salRoot = new THREE.Group();
        const salDrawer = await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier),
        })(SAL, { tier, root: salRoot } as never, { config } as never);

        const tableRoot = new THREE.Group();
        const ctx: Ctx = { config, random: createRandom(config.seed), clock };
        const world = emptyWorld(config, 2);
        tableSystem.init(world, ctx);
        const stage = {
          root: tableRoot,
          scene: new THREE.Scene(),
          camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30),
          tier,
          standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o),
        } as Stage;
        await tableSystem.build!(stage, ctx);

        // Deal 5 cards to Sal and put them in his fan so we also verify live card + glass rendering together.
        world.things.list = world.things.list.filter((t) => t.kind !== "card");
        makeDeck(world.things);
        for (let slot = 0; slot < 5; slot++) {
          const card = dealCard(world.things, cardOf(slot), "Sal", slot, 0, clock);
          card.data.path = false;
        }
        pickUpRow(world.things, "Sal", holdPoseOf("Sal"));

        const man = builtState().man!;
        const vL = new THREE.Vector3();
        const vR = new THREE.Vector3();
        const eyeL = new THREE.Vector3();
        const eyeR = new THREE.Vector3();
        const upAxis = new THREE.Vector3();

        const readDrawnPose = (meshName: string, rowId: string): { p: [number, number, number]; q: THREE.Quaternion } => {
          let found: THREE.InstancedMesh | null = null;
          tableRoot.traverse((o) => {
            if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === meshName) found = o as THREE.InstancedMesh;
          });
          expect(found, meshName).not.toBeNull();
          const rows = found!.userData.rows as string[];
          const idx = rows.indexOf(rowId);
          expect(idx, `${meshName} row ${rowId}`).toBeGreaterThanOrEqual(0);
          const m = new THREE.Matrix4().fromArray((found!.userData.place as (row: number) => number[])(idx));
          const p = new THREE.Vector3();
          const q = new THREE.Quaternion();
          const sc = new THREE.Vector3();
          m.decompose(p, q, sc);
          return { p: [p.x, p.y, p.z], q };
        };

        for (const tc of sipInterrupts) {
          const s = world.men.Sal;
          // 1. Mid-drink sip frame: glass must be lifted in holds.L (> 150 mm off coaster).
          const sipSince = 100;
          const sipTick = sipSince + tc.sipStep * k;
          s.action = "sip";
          s.variant = tc.sipVariant;
          s.actionSince = sipSince;
          s.actionUntil = sipSince + 72 * k;
          s.befores = [];
          s.before = null;
          tableSystem.draw!(world, frame(sipTick, tier));
          const sipGlass = readDrawnPose("every glass", "glass.Sal");
          expect(
            dist3(sipGlass.p, coasterRest),
            `${tier} ${tc.label} glass lifted during sip`,
          ).toBeGreaterThan(0.15);

          // 2. Interrupt frames (s0..flatSteps+3): during B707 cut-sip carry-home (carrySteps) + 9-step blend,
          //    cards stay flat on felt so the left hand is free to carry the glass home to the coaster without
          //    cards intersecting the face; once carry-home + blend finish (st >= flatSteps), the glass rests
          //    cleanly on the coaster (0.000 mm, 0 tilt) and cards return cleanly to Sal's hand (except fold).
          const cutSince = tc.extraBefore ? sipTick + tc.extraBefore.prevSteps * k : sipTick;
          s.action = tc.nextAction;
          s.variant = 0;
          s.actionSince = cutSince;
          s.actionUntil = cutSince + 44 * k;
          s.befores = tc.extraBefore
            ? [
                { action: tc.extraBefore.action, variant: tc.extraBefore.variant, since: sipTick, line: null, lineSince: 0 },
                { action: "sip", variant: tc.sipVariant, since: sipSince, line: null, lineSince: 0 },
              ]
            : [{ action: "sip", variant: tc.sipVariant, since: sipSince, line: null, lineSince: 0 }];
          s.before = s.befores[0]!;

          const sipGlassByVariant = [
            glassSteps.performances["sal.action.sip.1"],
            glassSteps.performances["sal.action.sip.2"],
            glassSteps.performances["sal.action.sip.3"],
          ] as const;
          const sipRow = sipGlassByVariant[tc.sipVariant % sipGlassByVariant.length]!;
          const lastSipStep = Math.max(0, tc.sipStep - 1);
          const carrySteps =
            lastSipStep > sipRow.grab && lastSipStep < sipRow.back
              ? Math.min(lastSipStep - sipRow.grab, sipRow.back - lastSipStep)
              : 0;
          const carryEndTick = sipTick + (carrySteps + TRANSITION_BLEND_STEPS) * k;
          const flatSteps = Math.max(TRANSITION_BLEND_STEPS, Math.ceil((carryEndTick - cutSince) / k));

          for (let st = 0; st <= flatSteps + 3; st++) {
            const tick = cutSince + st * k;
            const drawn = man.drawAt(world, tick);
            tableSystem.draw!(world, frame(tick, tier));
            const gm = readDrawnPose("every glass", "glass.Sal");
            const pos = gm.p;
            const distCoasterMm = dist3(pos, coasterRest) * 1000;
            upAxis.set(0, 1, 0).applyQuaternion(gm.q);
            const tiltRad = Math.acos(Math.max(-1, Math.min(1, upAxis.y)));

            // B789 (2): read whiskey on every interrupt frame — from "carried liquid" while carried in hand,
            // or from "every liquid" once seated on the coaster; no frame skipped and no assertion lost.
            const carriedMesh = tableRoot.getObjectByName("carried liquid") as THREE.Mesh | undefined;
            const carriedRows = (carriedMesh?.userData.rows as string[] | undefined) ?? [];
            const carriedIdx = carriedRows.indexOf("glass.Sal liquid");
            if (carriedIdx >= 0) {
              const levels = carriedMesh!.userData.levels as {
                crossesRim: boolean;
                middle: [number, number, number];
              }[];
              const level = levels[carriedIdx]!;
              expect(level.crossesRim, `${tier} ${tc.label} s${st} carried liquid stays below rim`).toBe(false);
              expect(
                dist3(level.middle, pos),
                `${tier} ${tc.label} s${st} carried liquid centered inside glass`,
              ).toBeLessThan(0.05);
            } else {
              const liq = readDrawnPose("every liquid", "glass.Sal liquid");
              expect(
                Math.hypot(liq.p[0] - pos[0], liq.p[2] - pos[2]),
                `${tier} ${tc.label} s${st} liquid centered in coaster glass`,
              ).toBeLessThan(1e-4);
            }

            // Once B707 cut-sip carry-home finishes, the glass sits upright at exact coaster rest.
            if (tick >= sipTick + carrySteps * k) {
              expect(distCoasterMm, `${tier} ${tc.label} s${st} glass seated on coaster`).toBeLessThan(0.01);
              expect(tiltRad, `${tier} ${tc.label} s${st} glass upright`).toBeLessThan(1e-4);
            }

            // Live rendered cards must stay flat on felt during B707 cut-sip carry-home + 9-step blend out of sip/fold.
            const card0 = readDrawnPose("every card", "card.0");
            // Back in hand once the cards' way up from the row is gone: FAN_WAY_TICKS ticks from the tick the fan
            // is taken up (the lead's B785 (4): no card goes the whole way in one tick). On the way it is off the felt.
            const wayStepsUp = Math.ceil(FAN_WAY_TICKS / k);
            if (tc.nextAction === "fold" || st < flatSteps) {
              expect(card0.p[1], `${tier} ${tc.label} s${st} drawn card flat on felt`).toBeLessThan(TABLE.feltY + 0.01);
            } else if (st < flatSteps + wayStepsUp) {
              expect(card0.p[1], `${tier} ${tc.label} s${st} drawn card on its way up`).toBeGreaterThan(TABLE.feltY + 0.01);
            } else {
              expect(card0.p[1], `${tier} ${tc.label} s${st} drawn card back in hand`).toBeGreaterThan(TABLE.feltY + 0.08);
            }

            man.body.holds.L.getWorldPosition(vL);
            man.body.holds.R.getWorldPosition(vR);
            man.head.eyes.left!.getWorldPosition(eyeL);
            man.head.eyes.right!.getWorldPosition(eyeR);
            const eyes = eyeL.add(eyeR).multiplyScalar(0.5);

            // B1038 (1)(b): at no step of any way into fold is a point of the hand more than 2 mm inside
            // the glass's wall, unless the hand holds the glass at that step.
            const holdingGlassNow =
              carriedIdx >= 0 ||
              (drawn.now.as === "PLAYS" &&
                drawn.now.name in glassSteps.performances &&
                drawn.now.step >
                  glassSteps.performances[drawn.now.name as keyof typeof glassSteps.performances].grab &&
                drawn.now.step <
                  glassSteps.performances[drawn.now.name as keyof typeof glassSteps.performances].back);
            if (tc.nextAction === "fold" && !holdingGlassNow) {
              const handClearAnyM = minLeftHandMeshToGlassWallM(
                man,
                gAt[0],
                gAt[1],
                TABLE.feltY,
                TABLE.feltY + glassKind.size[1],
              );
              expect(
                handClearAnyM,
                `${tier} ${tc.label} s${st} fold left-hand mesh <= 2 mm inside glass wall when not holding glass`,
              ).toBeGreaterThanOrEqual(-0.002);
            }

            if (!salLaysCardsDown(s, tick) && st >= Math.max(flatSteps, TRANSITION_BLEND_STEPS + 15)) {
              expect(
                dist3(pos, [vL.x, vL.y, vL.z]),
                `${tier} ${tc.label} s${st} glass clears left hand`,
              ).toBeGreaterThan(0.15);
            } else if (tc.nextAction === "fold" && tick >= sipTick + carrySteps * k) {
              // B793 (2): during fold with glass on coaster, left hand's drawn mesh clears the 36 mm glass wall by >= 10 mm.
              const handClearM = minLeftHandMeshToGlassWallM(
                man,
                gAt[0],
                gAt[1],
                TABLE.feltY,
                TABLE.feltY + glassKind.size[1],
              );
              expect(
                handClearM,
                `${tier} ${tc.label} s${st} fold left-hand mesh clears 36 mm glass wall by >= 10 mm`,
              ).toBeGreaterThanOrEqual(FOLD_HAND_GLASS_MIN_CLEARANCE_M);
            }
            expect(
              dist3(pos, [vR.x, vR.y, vR.z]),
              `${tier} ${tc.label} s${st} glass clears right hand`,
            ).toBeGreaterThan(0.15);
            if (tick >= sipTick + carrySteps * k) {
              // B1250: lowered from 0.45 m to 0.40 m (old head 0.46200 m; head from Brandon's file 0.44866 m on
              // both tiers at sip.1@s25 -> fold s21; plain fold at s21 0.4393 m; the head changed, the glass's
              // way did not — the glass is already seated within 0.01 mm of its coaster above).
              expect(
                dist3(pos, [eyes.x, eyes.y, eyes.z]),
                `${tier} ${tc.label} s${st} glass clears face/eyes`,
              ).toBeGreaterThan(0.4);
            }
          }
        }

        // B793 (1)-(2): sweep every tick of sal.action.fold.1 on both tiers and require >= 10 mm
        // from Sal's skinned left-hand & finger mesh vertices to the 36 mm glass wall at coaster rest.
        const foldClip = man.clips.get("sal.action.fold.1")!;
        for (let st = 0; st < foldClip.steps; st++) {
          man.pose("sal.action.fold.1", st);
          const handClearM = minLeftHandMeshToGlassWallM(
            man,
            gAt[0],
            gAt[1],
            TABLE.feltY,
            TABLE.feltY + glassKind.size[1],
          );
          expect(
            handClearM,
            `${tier} sal.action.fold.1 s${st} left-hand mesh clears 36 mm glass wall by >= 10 mm`,
          ).toBeGreaterThanOrEqual(FOLD_HAND_GLASS_MIN_CLEARANCE_M);
        }

        salDrawer.dispose?.();
      }
    });
  }, 30_000);

  // The lead's B4731 (2): B793's row above, for the two other folds, on the steps the game plays of them
  // (0 to 11: the fold is cut 12 steps in), both tiers, the glass at its own place. His left hand's mesh
  // stands at least the same 10 mm from the 36 mm glass wall, and his left forearm's skin (the deepest point
  // of the fold's last pose is the forearm's, 5.9 mm from the glass's axis on rough) no deeper than 0.1 mm
  // in the glass. Every step that misses is listed, with its numbers.
  it("keeps sal.action.fold.2 and sal.action.fold.3 clear of his standing glass on the steps the game plays (0 to 11): hand mesh >= 10 mm from the wall, forearm skin <= 0.1 mm inside", async () => {
    await withPublicMen(async () => {
      const gAt = placeOf("glass.Sal").at;
      const glassKind = kindOf("glass");
      const yMin = TABLE.feltY;
      const yMax = TABLE.feltY + glassKind.size[1];
      const missed: string[] = [];
      for (const tier of ["film", "rough"] as const) {
        const man = await joinFromDisk(tier);
        seatSal(man, config);
        for (const name of ["sal.action.fold.2", "sal.action.fold.3"]) {
          expect(man.clips.get(name)!.steps, `${name} has the 12 steps the game plays`).toBeGreaterThanOrEqual(12);
          for (let st = 0; st < 12; st++) {
            man.pose(name, st);
            const handClearM = minLeftHandMeshToGlassWallM(man, gAt[0], gAt[1], yMin, yMax);
            const foreInM = leftForearmSkinInGlassM(man, gAt[0], gAt[1], yMin, yMax, glassKind.size[0] / 2);
            if (handClearM < FOLD_HAND_GLASS_MIN_CLEARANCE_M) missed.push(`${tier} ${name} s${st} left-hand mesh ${(handClearM * 1000).toFixed(1)} mm from the 36 mm glass wall (bar: >= 10 mm)`);
            if (foreInM > 0.0001) missed.push(`${tier} ${name} s${st} left forearm's skin ${(foreInM * 1000).toFixed(1)} mm inside the glass (bar: <= 0.1 mm)`);
          }
        }
        man.dispose();
      }
      expect(missed).toEqual([]);
    });
  }, 30_000);
});
