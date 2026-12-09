// Call 252 (M160 Call 251 standing order): continuous `builtCigarTip()` and live smoke-thread
// tracking across every step of `sal.action.sip.3` (steps 0..41, covering hand-held take at s10
// and mouth return at s26) and `sal.action.lean-back.3` (steps 0..43, peak lean-back at s11),
// verifying 0.00 mm take/return discontinuity, zero smoke-origin lag, ashtray anchor stability,
// viewer-right drift, and eye/nose clearance on both film and rough tiers.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config, look } from "../src/core/config";
import { emptyWorld, type FrameInfo } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { builtCigarTip, builtSal, builtState } from "../src/scenes/sal/built";
import cigarSteps from "../src/scenes/sal/built/cigar.json";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import salPlaces from "../src/scenes/sal/built/places.json";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { FAN_WAY_TICKS, cardsAt, dealCard, makeDeck, salCardPoseFor, salLaysCardsDown, pickUpRow, holdPoseOf } from "../src/scenes/table/cards";
import { system as tableSystem } from "../src/scenes/table";
import { TABLE } from "../src/scenes/table/layout";
import { cardOf } from "../src/game/cards";
import { clockNumbers } from "../src/core/config";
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

const dist3 = (a: readonly number[], b: readonly number[]): number =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

const readStart = (smoke: ReturnType<typeof buildSmoke>, index: number): [number, number, number] => {
  const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
  const attr = threads.geometry.getAttribute("aStart") as THREE.InstancedBufferAttribute;
  return [attr.getX(index), attr.getY(index), attr.getZ(index)];
};

describe("Call 252 (M160): Sal cigar-smoke continuity across sip.3 (0..41) and lean-back.3 (0..43)", () => {
  it("tracks builtCigarTip() with 0.00 mm take/return discontinuity, zero smoke lag, and eye/nose clearance on film and rough", async () => {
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

        expect(builtState().drawn).toBe("built");
        const man = builtState().man!;
        const localTip = cigarTipOf(man.head)!;
        expect(localTip).not.toBeNull();

        const world = emptyWorld(config, 2);
        const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
        still.head = { yaw: 0, pitch: 0, roll: 0 };
        still.shoulders = { yaw: 0 };
        still.breath = { ...still.breath, chest: 0 };

        const smoke = buildSmoke(new THREE.Group(), tier, [0, 1.53, 0], [1.2, 2.0, -1.9], builtCigarTip());
        const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
        const driftAttr = threads.geometry.getAttribute("aDrift") as THREE.InstancedBufferAttribute;
        expect(driftAttr.getX(0), `${tier} viewer-right drift`).toBeGreaterThan(0.15);

        // Locate nose tip vertex on head skin at rest
        const skin = man.head.skins[0]!.mesh;
        const eyeL = new THREE.Vector3();
        const eyeR = new THREE.Vector3();
        const v = new THREE.Vector3();
        man.drawAt(world, 0, { face: still });
        man.head.eyes.left!.getWorldPosition(eyeL);
        man.head.eyes.right!.getWorldPosition(eyeR);
        const eyeMidRest = eyeL.clone().add(eyeR).multiplyScalar(0.5);
        let noseIdx = -1;
        let bestNoseZ = -Infinity;
        const posAttr = skin.geometry.attributes.position!;
        for (let i = 0; i < posAttr.count; i++) {
          skin.getVertexPosition(i, v).applyMatrix4(skin.matrixWorld);
          if (Math.abs(v.x - eyeMidRest.x) < 0.015 && v.y < eyeMidRest.y - 0.01 && v.y > eyeMidRest.y - 0.06) {
            if (v.z > bestNoseZ) {
              bestNoseZ = v.z;
              noseIdx = i;
            }
          }
        }
        expect(noseIdx).toBeGreaterThanOrEqual(0);

        // 1. sal.action.sip.3: cigar in mouth 0..out-1, in hand R out..back-1, returned to mouth back..steps-1
        const sipClip = man.clips.get("sal.action.sip.3")!;
        const sipCigar = cigarSteps.performances["sal.action.sip.3"];
        expect(sipClip.steps).toBeGreaterThanOrEqual(42);
        expect(sipCigar.out).toBeGreaterThan(0);
        expect(sipCigar.back).toBeGreaterThan(sipCigar.out);
        const sipTips: [number, number, number][] = [];

        for (let s = 0; s < sipClip.steps; s++) {
          const shown = man.drawAt(world, s * 4, { play: { name: "sal.action.sip.3", step: s }, face: still });
          const expectedCigar = s >= sipCigar.out && s < sipCigar.back ? "R" : "head";
          expect(shown.cigar, `${tier} sip.3@${s} cigar holder`).toBe(expectedCigar);

          const tip = builtCigarTip()!;
          const direct = cigarTipNow(man.head, localTip);
          expect(tip.every(Number.isFinite), `${tier} sip.3@${s} finite tip`).toBe(true);
          expect(dist3(tip, direct), `${tier} sip.3@${s} tip vs mesh`).toBeLessThan(1e-4);

          smoke.set(lightsNow, frame(100 + s * 4, tier), config.clock.tickHz, tip);
          expect(dist3(readStart(smoke, 0), tip), `${tier} sip.3@${s} smoke origin lag`).toBeLessThan(1e-5);
          expect(dist3(readStart(smoke, 1), ashtray1), `${tier} sip.3@${s} ashtray anchor`).toBeLessThan(1e-5);

          // Smoke centerline clears eyes and nose across every step
          man.head.eyes.left!.getWorldPosition(eyeL);
          man.head.eyes.right!.getWorldPosition(eyeR);
          skin.getVertexPosition(noseIdx, v).applyMatrix4(skin.matrixWorld);
          let minEye = Infinity;
          let minNose = Infinity;
          for (let u = 0; u <= 1.001; u += 0.025) {
            const y = tip[1] + u * highM;
            const dg = u * (1.65 - 0.65 * u);
            const x = tip[0] + drift0[0] * dg;
            const z = tip[2] + drift0[1] * dg;
            minEye = Math.min(minEye, Math.hypot(x - eyeL.x, y - eyeL.y, z - eyeL.z), Math.hypot(x - eyeR.x, y - eyeR.y, z - eyeR.z));
            minNose = Math.min(minNose, Math.hypot(x - v.x, y - v.y, z - v.z));
          }
          expect(minEye, `${tier} sip.3@${s} eye clearance`).toBeGreaterThan(0.1);
          expect(minNose, `${tier} sip.3@${s} nose clearance`).toBeGreaterThan(0.08);
          sipTips.push(tip);
        }

        // 0.00 mm discontinuity at take (out-1 -> out) and return (back-1 -> back)
        expect(dist3(sipTips[sipCigar.out - 1]!, sipTips[sipCigar.out]!), `${tier} sip.3 take jump`).toBeLessThan(1e-5);
        expect(dist3(sipTips[sipCigar.back - 1]!, sipTips[sipCigar.back]!), `${tier} sip.3 return jump`).toBeLessThan(1e-5);
        // Starts and ends cleanly at rest cigar tip
        expect(dist3(sipTips[0]!, salPlaces.cigarTip), `${tier} sip.3@0 rest`).toBeLessThan(1e-3);
        expect(dist3(sipTips[sipClip.steps - 1]!, salPlaces.cigarTip), `${tier} sip.3@end rest`).toBeLessThan(1e-3);
        // Mid-sip step is clearly held away from mouth in right hand
        const midHand = Math.floor((sipCigar.out + sipCigar.back) / 2);
        expect(dist3(sipTips[midHand]!, sipTips[0]!), `${tier} sip.3@${midHand} hand excursion`).toBeGreaterThan(0.25);

        // 2. sal.action.lean-back.3 (steps 0..43): cigar stays in mouth throughout, peak lean-back at s11
        const leanClip = man.clips.get("sal.action.lean-back.3")!;
        expect(leanClip.steps).toBe(44);
        const leanTips: [number, number, number][] = [];

        for (let s = 0; s < leanClip.steps; s++) {
          const shown = man.drawAt(world, s * 4, { play: { name: "sal.action.lean-back.3", step: s }, face: still });
          expect(shown.cigar, `${tier} lean-back.3@${s} cigar holder`).toBe("head");

          const tip = builtCigarTip()!;
          const direct = cigarTipNow(man.head, localTip);
          expect(tip.every(Number.isFinite), `${tier} lean-back.3@${s} finite tip`).toBe(true);
          expect(dist3(tip, direct), `${tier} lean-back.3@${s} tip vs mesh`).toBeLessThan(1e-4);

          smoke.set(lightsNow, frame(400 + s * 4, tier), config.clock.tickHz, tip);
          expect(dist3(readStart(smoke, 0), tip), `${tier} lean-back.3@${s} smoke origin lag`).toBeLessThan(1e-5);
          expect(dist3(readStart(smoke, 1), ashtray1), `${tier} lean-back.3@${s} ashtray anchor`).toBeLessThan(1e-5);

          man.head.eyes.left!.getWorldPosition(eyeL);
          man.head.eyes.right!.getWorldPosition(eyeR);
          skin.getVertexPosition(noseIdx, v).applyMatrix4(skin.matrixWorld);
          let minEye = Infinity;
          let minNose = Infinity;
          for (let u = 0; u <= 1.001; u += 0.025) {
            const y = tip[1] + u * highM;
            const dg = u * (1.65 - 0.65 * u);
            const x = tip[0] + drift0[0] * dg;
            const z = tip[2] + drift0[1] * dg;
            minEye = Math.min(minEye, Math.hypot(x - eyeL.x, y - eyeL.y, z - eyeL.z), Math.hypot(x - eyeR.x, y - eyeR.y, z - eyeR.z));
            minNose = Math.min(minNose, Math.hypot(x - v.x, y - v.y, z - v.z));
          }
          expect(minEye, `${tier} lean-back.3@${s} eye clearance`).toBeGreaterThan(0.1);
          expect(minNose, `${tier} lean-back.3@${s} nose clearance`).toBeGreaterThan(0.08);
          leanTips.push(tip);
        }

        // Peak lean-back at s11 moves cigar tip cleanly back (-Z) and up (+Y) from rest
        expect(leanTips[0]![2] - leanTips[11]![2], `${tier} lean-back.3@11 lean-back -Z`).toBeGreaterThan(0.12);
        expect(leanTips[11]![1] - leanTips[0]![1], `${tier} lean-back.3@11 rise +Y`).toBeGreaterThan(0.05);
        expect(dist3(leanTips[0]!, salPlaces.cigarTip), `${tier} lean-back.3@0 rest`).toBeLessThan(1e-3);
        expect(dist3(leanTips[43]!, salPlaces.cigarTip), `${tier} lean-back.3@43 rest`).toBeLessThan(1e-3);
      }
    });
  });

  it("maintains smooth take/return continuity on sip.3 under live faceAt (breathing + gaze)", async () => {
    await withPublicMen(async () => {
      const root = new THREE.Group();
      await builtSal({
        site: "/",
        files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
        load: () => joinFromDisk("film"),
      })(SAL, { tier: "film", root } as never, { config } as never);

      const man = builtState().man!;
      const world = emptyWorld(config, 2);

      // Evaluate out-1->out (take) and back-1->back (return) at the SAME tick so breath is held constant,
      // confirming LOOK_STILL + RIDE_IN_HAND preserve 0.00 mm handoff discontinuity under live faceAt.
      const sipCigar = cigarSteps.performances["sal.action.sip.3"];
      man.drawAt(world, sipCigar.out * 4, { play: { name: "sal.action.sip.3", step: sipCigar.out - 1 } });
      const tipTakeBefore = builtCigarTip()!;
      man.drawAt(world, sipCigar.out * 4, { play: { name: "sal.action.sip.3", step: sipCigar.out } });
      const tipTakeAfter = builtCigarTip()!;
      expect(dist3(tipTakeBefore, tipTakeAfter)).toBeLessThan(1e-4);

      man.drawAt(world, sipCigar.back * 4, { play: { name: "sal.action.sip.3", step: sipCigar.back - 1 } });
      const tipReturnBefore = builtCigarTip()!;
      man.drawAt(world, sipCigar.back * 4, { play: { name: "sal.action.sip.3", step: sipCigar.back } });
      const tipReturnAfter = builtCigarTip()!;
      expect(dist3(tipReturnBefore, tipReturnAfter)).toBeLessThan(1e-4);
    });
  });

  it("lays Sal's card fan flat on the felt during sip.1..3 and deck actions, keeping it out of his face/mouth while holding it cleanly at rest and lean-back.1..3", async () => {
    await withPublicMen(async () => {
      const root = new THREE.Group();
      await builtSal({
        site: "/",
        files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
        load: () => joinFromDisk("film"),
      })(SAL, { tier: "film", root } as never, { config } as never);

      const man = builtState().man!;
      const world = emptyWorld(config, 2);
      const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
      still.head = { yaw: 0, pitch: 0, roll: 0 };
      still.shoulders = { yaw: 0 };
      still.breath = { ...still.breath, chest: 0 };

      const holdL = new THREE.Vector3();
      const eyeL = new THREE.Vector3();
      const eyeR = new THREE.Vector3();
      const chest = man.root.getObjectByName("chest")!;
      const chestPos = new THREE.Vector3();
      const k = 4;

      // 1. sip.1..3, deal.1..3, deal-the-draw.1..3: cards must lie flat face-down on the felt, never near his face/mouth
      const laidDownCases = [
        { action: "sip", variant: 0, clip: "sal.action.sip.1" },
        { action: "sip", variant: 1, clip: "sal.action.sip.2" },
        { action: "sip", variant: 2, clip: "sal.action.sip.3" },
        { action: "deal", variant: 0, clip: "sal.action.deal.1" },
        { action: "deal", variant: 1, clip: "sal.action.deal.2" },
        { action: "deal", variant: 2, clip: "sal.action.deal.3" },
        { action: "deal the draw", variant: 0, clip: "sal.action.deal-the-draw.1" },
        { action: "deal the draw", variant: 1, clip: "sal.action.deal-the-draw.2" },
        { action: "deal the draw", variant: 2, clip: "sal.action.deal-the-draw.3" },
      ] as const;

      for (const tc of laidDownCases) {
        const clip = man.clips.get(tc.clip)!;
        expect(clip, `clip ${tc.clip}`).toBeDefined();
        for (let s = 0; s < clip.steps; s++) {
          const tick = 100 + s * k;
          world.men.Sal.action = tc.action;
          world.men.Sal.variant = tc.variant;
          world.men.Sal.actionSince = 100;
          world.men.Sal.actionUntil = 100 + clip.steps * k;

          expect(salLaysCardsDown(world.men.Sal, tick), `${tc.clip}@${s} lays cards down`).toBe(true);
          man.drawAt(world, tick, { play: { name: tc.clip, step: s }, face: still });
          man.body.holds.L.getWorldPosition(holdL);
          man.head.eyes.left!.getWorldPosition(eyeL);
          man.head.eyes.right!.getWorldPosition(eyeR);
          const mouth: [number, number, number] = [
            (eyeL.x + eyeR.x) * 0.5,
            (eyeL.y + eyeR.y) * 0.5 - 0.055,
            (eyeL.z + eyeR.z) * 0.5 + 0.02,
          ];

          for (let i = 0; i < 5; i++) {
            const pose = salCardPoseFor(world.men.Sal, tick, [holdL.x, holdL.y, holdL.z], i, i, 5);
            // Flat on the felt (well below face/mouth)
            expect(pose.p[1], `${tc.clip}@${s} card ${i} on felt`).toBeLessThan(TABLE.feltY + 0.01);
            expect(pose.p[1], `${tc.clip}@${s} card ${i} above felt`).toBeGreaterThanOrEqual(TABLE.feltY);
            // Far outside Sal's face/mouth bounding zone (> 300 mm clearance)
            expect(dist3(pose.p, mouth), `${tc.clip}@${s} card ${i} mouth clearance`).toBeGreaterThan(0.3);
          }
        }
      }

      // 2. idle-at-the-table.1 (rest) and lean-back.1, .3: card fan stays held cleanly in left hand, clear of face, chest, and felt
      //    (lean-back.2 / variant 1 intentionally lays cards down on the felt per the >= 3 cm card-to-glass air rule, 9f5af827).
      const heldCases = [
        { action: "idle", variant: 0, clip: "sal.action.idle-at-the-table.1" },
        { action: "lean back", variant: 0, clip: "sal.action.lean-back.1" },
        { action: "lean back", variant: 2, clip: "sal.action.lean-back.3" },
      ] as const;

      for (const tc of heldCases) {
        const clip = man.clips.get(tc.clip)!;
        expect(clip, `clip ${tc.clip}`).toBeDefined();
        for (let s = 0; s < clip.steps; s++) {
          const tick = 500 + s * k;
          world.men.Sal.action = tc.action;
          world.men.Sal.variant = tc.variant;
          world.men.Sal.actionSince = 500;
          world.men.Sal.actionUntil = 500 + clip.steps * k;

          expect(salLaysCardsDown(world.men.Sal, tick), `${tc.clip}@${s} keeps fan held`).toBe(false);
          man.drawAt(world, tick, { play: { name: tc.clip, step: s }, face: still });
          man.body.holds.L.getWorldPosition(holdL);
          man.head.eyes.left!.getWorldPosition(eyeL);
          man.head.eyes.right!.getWorldPosition(eyeR);
          chest.getWorldPosition(chestPos);
          const mouth: [number, number, number] = [
            (eyeL.x + eyeR.x) * 0.5,
            (eyeL.y + eyeR.y) * 0.5 - 0.055,
            (eyeL.z + eyeR.z) * 0.5 + 0.02,
          ];

          for (let i = 0; i < 5; i++) {
            const pose = salCardPoseFor(world.men.Sal, tick, [holdL.x, holdL.y, holdL.z], i, i, 5);
            expect(pose.p[1], `${tc.clip}@${s} card ${i} held upright above felt`).toBeGreaterThan(TABLE.feltY + 0.1);
            expect(dist3(pose.p, mouth), `${tc.clip}@${s} card ${i} clears mouth`).toBeGreaterThan(0.25);
            expect(pose.p[2] - chestPos.z, `${tc.clip}@${s} card ${i} in front of chest`).toBeGreaterThan(0.2);
          }
        }
      }

      // 3. Live tableSystem.step() (syncSalFan) lays fan down during sip.1..3 and returns it cleanly when back to idle
      const simWorld = emptyWorld(config, 2);
      const clock = clockNumbers(config);
      const ctx = { config, clock, seed: 2 } as never;
      tableSystem.init(simWorld, ctx);
      simWorld.things.list = [];
      makeDeck(simWorld.things);
      for (let slot = 0; slot < 5; slot++) {
        const c = dealCard(simWorld.things, cardOf(slot), "Sal", slot, 0, clock);
        c.data.path = false;
        c.where = "table";
      }
      simWorld.men.Sal.cards = "held";
      pickUpRow(simWorld.things, "Sal", holdPoseOf("Sal"));
      expect(cardsAt(simWorld.things, "fan", "Sal").length).toBe(5);

      const FAN_WAY_CEILING = (FAN_WAY_TICKS * 4) / 3;
      for (const variant of [0, 1, 2]) {
        simWorld.men.Sal.action = "sip";
        simWorld.men.Sal.variant = variant;
        simWorld.men.Sal.actionSince = 100;
        simWorld.men.Sal.actionUntil = 300;
        const inHand = new Map(cardsAt(simWorld.things, "fan", "Sal").map((t) => [t.id, [t.p[0], t.p[1], t.p[2]] as [number, number, number]]));
        tableSystem.step(simWorld, {} as never, 164, ctx);
        expect(cardsAt(simWorld.things, "fan", "Sal").length, `sip.${variant + 1} fan empty`).toBe(0);
        const row = cardsAt(simWorld.things, "row", "Sal");
        expect(row.length, `sip.${variant + 1} laid in row`).toBe(5);
        // The lead's ruling B850 (1), written by the table's builder as B832's patch was: the world's own place
        // of a laid card goes down its way over FAN_WAY_TICKS ticks (cards.ts, stepFanWays), never up and never
        // more than 60 mm in a tick, and then it lies on the felt. Before, the one step at tick 164 put it there.
        // (Up by 2 mm at most: at the way's end a card is laid on the edge of the card of the row it overlaps.)
        // The lead's B5397 (4), Dec 9, 2026: the way's END is read from the world (no card of his row holds
        // `data.fanUp`), not counted as FAN_WAY_TICKS steps: FAN_WAY_TICKS is how many steps of the way there
        // are, and a tick his body steps may take none of them. The ceiling is Sal's scene's own:
        // FAN_WAY_TICKS * 4 / 3 steps of the world (twelve steps of the way at three ticks in four). What the
        // row was written to catch (293b66fe, Call 252: his fan stayed on his left hold as the hand lifted to
        // drink, the cards across his mouth and nose) is held by all four: the fan is out of his hand on the
        // lay's step (above); every step to the end is 60 mm or under and never up; the end comes inside the
        // ceiling; then every card lies on the felt.
        let wayEnd = -1;
        for (let n = 0; n <= FAN_WAY_CEILING && wayEnd < 0; n++) {
          if (n > 0) tableSystem.step(simWorld, {} as never, 164 + n, ctx);
          for (const t of row) {
            const was = inHand.get(t.id)!;
            expect(t.data.faceUp).toBe(false);
            expect(dist3(t.p, was), `sip.${variant + 1} ${t.id} tick ${164 + n}: its step`).toBeLessThanOrEqual(0.06);
            expect(t.p[1], `sip.${variant + 1} ${t.id} tick ${164 + n}: never up`).toBeLessThanOrEqual(was[1] + 0.002);
            inHand.set(t.id, [t.p[0], t.p[1], t.p[2]]);
          }
          if (row.every((t) => typeof t.data.fanUp !== "number")) wayEnd = n;
        }
        console.log(`B5397_FAN_WAY sip.${variant + 1}: no card of his row has a way left from step ${wayEnd} after the lay's (ceiling ${FAN_WAY_CEILING})`);
        expect(wayEnd, `sip.${variant + 1}: the way's end within ${FAN_WAY_CEILING} steps of the lay's`).toBeGreaterThanOrEqual(0);
        for (const t of row) {
          expect(t.data.faceUp).toBe(false);
          expect(t.p[1]).toBeLessThan(TABLE.feltY + 0.01);
        }

        // Returns cleanly to fan when sip completes / Sal is idle
        simWorld.men.Sal.action = "idle";
        simWorld.men.Sal.actionSince = 300;
        simWorld.men.Sal.actionUntil = 300;
        tableSystem.step(simWorld, {} as never, 304, ctx);
        expect(cardsAt(simWorld.things, "fan", "Sal").length, `post-sip.${variant + 1} fan restored`).toBe(5);
        expect(cardsAt(simWorld.things, "row", "Sal").length, `post-sip.${variant + 1} row empty`).toBe(0);
      }
      // Printed beside, numbers and no bar (B5397): the same lay with his body's step in each of its four places
      // against the lay's step (the row above holds the one of since 100). Before each lay his cards are let
      // back up their whole way, so each lay begins from his hand.
      for (const since of [100, 101, 102, 103]) {
        simWorld.men.Sal.action = "idle";
        simWorld.men.Sal.actionSince = 300;
        simWorld.men.Sal.actionUntil = 300;
        for (let n = 0; n <= FAN_WAY_CEILING * 2; n++) tableSystem.step(simWorld, {} as never, 304 + n, ctx);
        simWorld.men.Sal.action = "sip";
        simWorld.men.Sal.variant = 0;
        simWorld.men.Sal.actionSince = since;
        simWorld.men.Sal.actionUntil = 300;
        const inFan = cardsAt(simWorld.things, "fan", "Sal").length;
        const was = new Map(simWorld.things.list.filter((t) => t.kind === "card").map((t) => [t.id, t.p[1]]));
        tableSystem.step(simWorld, {} as never, 164, ctx);
        const row = cardsAt(simWorld.things, "row", "Sal");
        let end = -1;
        let rise = 0;
        for (let n = 0; n <= FAN_WAY_CEILING * 1.5; n++) {
          if (n > 0) tableSystem.step(simWorld, {} as never, 164 + n, ctx);
          for (const t of row) {
            rise = Math.max(rise, t.p[1] - (was.get(t.id) ?? t.p[1]));
            was.set(t.id, t.p[1]);
          }
          if (end < 0 && row.every((t) => typeof t.data.fanUp !== "number")) end = n;
        }
        console.log(`B5397_FAN_WAY since ${since}: ${inFan} cards in his hand before the lay, ${row.length} laid; the way's end at step ${end} after the lay's; the greatest rise of a card in one step, to step ${FAN_WAY_CEILING * 1.5}, ${(rise * 1000).toFixed(1)} mm`);
      }
    });
  });
});
