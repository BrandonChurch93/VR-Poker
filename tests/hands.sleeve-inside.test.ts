// INSIDE THE ARM'S REACH THE SLEEVE IS AS IT WAS, TO THE BYTE (the lead's B3882 (1), Dec 8, 2026).
//
// WHY: the mend of the sleeve's open end (dd092f6b: past the arm's reach the piece above the elbow is drawn longer
// along its own line, src/hands/sleeve.ts sleeveStretch, src/hands/clay-pose.ts stretchUpTheArm) is for a wrist
// farther from its shoulder than the arm is long. The lead's word: "Add a pin that inside the arm's reach nothing
// changes (0 px differ on your ordinary night stills, or the sleeve's points equal to the byte)." This file is the
// second of the two.
//
// THE NIGHTS: hand.whole, seeds 1987, 2, 5 and 9, steps 1 to TICKS, played by the made-up player's hands; the list
// is read before each (B904).
//
// HELD, at every step and for each hand whose wrist stands no farther from its drawn shoulder (shoulderFor) than
// SLEEVE.upperArmM + SLEEVE.forearmM:
//   the points: armEnd's middle, elbow and ring of 24 at three places up the built sleeve (the elbow SLEEVE.forearmM,
//     where the cloth begins to thin SLEEVE.endM - SLEEVE.thinM, and the end SLEEVE.endM), the wrists before and the
//     heads the port hands given as the page gives them; each number's eight bytes, in that order, into one SHA-256;
//   the bones: at every 20th such wrist the rough tier's hand of that side is posed as the page poses it
//     (poseClayHand) and every bone's sixteen numbers of its place in the room go, eight bytes each, into a second
//     SHA-256.
// Each sum equals the sum the same reading gave on the commit before the mend (4f046e8e79741276db44516983cb4ec5622002d2,
// read on Dec 8, 2026 with this file's own loop against that commit's src/hands), written below. The count of such
// wrists is held too, so that a change in the night itself is told apart from a change in the sleeve.
//
// What this file does not read: a wrist past the reach (tests/hands.sleeve-far.test.ts, tests/hands.upper-arm.test.ts
// and tests/hands.forearm.test.ts hold the sleeve there); the film tier's bones (the same bones' names and rests;
// not read here); any picture.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Vec3, World } from "../src/core/world";
import { captureClayHandRest, poseClayHand } from "../src/hands/clay-pose";
import { SLEEVE, armEnd, shoulderFor, type ArmPose } from "../src/hands/sleeve";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const TICKS = 7400;
const SIDES: HandSide[] = ["left", "right"];
const REACH = SLEEVE.upperArmM + SLEEVE.forearmM;
const far = (a: Readonly<Vec3>, c: Readonly<Vec3>): number => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);

/** As read on 4f046e8e, the commit before the mend: wrists inside the reach, and the two sums. */
const BEFORE: Record<number, { inside: number; points: string; bones: string }> = {
  1987: { inside: 14528, points: "3a1909830cbab3d36c758363d322641b11efa3f2ecb1f67ea3aaecabbe702c54", bones: "86f59b1532ccbfceb0940c0f00c109301a3f539326b2280de233679ec331a5f9" },
  2: { inside: 14468, points: "1127d97918d6e49e027abd7afc954794d0430a23dd3839c465301f75bf3aea3b", bones: "5e729b2c68f68c1cbc93d308ad5641764a71f84f0bff6b9243bc49c585e6a094" },
  5: { inside: 14129, points: "16f4ffd6b3bdbf82e61d89d25beb7a2d9a2490726e52c97abbca06f8e2babb34", bones: "e2c00d9b9c14b3ecee0d419eaf544be2ffe14bb415a684f3f477bd1fa75206f2" },
  9: { inside: 14415, points: "2754c6b6cd9fac91451590559fdf82e6499827d23e3cfd73d7981d4d2cbf679e", bones: "2453c67652ab3ad77faf867c05b2f445703ff88734cd849bf5d6614f2c6af3d8" },
};

describe("inside the arm's reach the sleeve is as it was before the open end's mend, to the byte (the lead's B3882 (1))", () => {
  for (const seed of [1987, 2, 5, 9]) {
    it(`hand.whole, seed ${seed}, steps 1 to ${TICKS}: for every wrist no farther from its shoulder than the arm is long, the sleeve's points and the posed rough hand's bones sum to what they did on 4f046e8e`, async () => {
      const g = globalThis as Record<string, unknown>;
      const had = { window: g.window, self: g.self, createImageBitmap: g.createImageBitmap };
      g.window = globalThis;
      g.self = globalThis;
      g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
      try {
        await readTheList();
        const rigs = {} as Record<HandSide, ReturnType<typeof captureClayHandRest>>;
        const roots = {} as Record<HandSide, THREE.Object3D>;
        for (const side of SIDES) {
          const buf = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/${side}-hand.rough.glb`));
          const root = (await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "")).scene;
          roots[side] = root;
          rigs[side] = captureClayHandRest(root);
        }
        const night = startNight({ preset: "hand.whole", seed });
        const world = night.engine.world as World;
        const before: Record<HandSide, ArmPose[]> = { left: [], right: [] };
        const points = crypto.createHash("sha256"), bones = crypto.createHash("sha256");
        const three = new Float64Array(3);
        const add = (p: Readonly<Vec3>): void => {
          three[0] = p[0]; three[1] = p[1]; three[2] = p[2];
          points.update(Buffer.from(three.buffer.slice(0)));
        };
        let inside = 0, outside = 0, posed = 0, farthestInside = 0, farthest = 0;
        for (let t = 1; t <= TICKS; t++) {
          night.engine.step(1);
          const heads = tablePort.headsDrawn?.(world) ?? [];
          for (const side of SIDES) {
            const w0 = world.hands[side].wrist;
            const wrist: ArmPose = { p: [w0.p[0], w0.p[1], w0.p[2]], q: [w0.q[0], w0.q[1], w0.q[2], w0.q[3]], heads };
            const d = far(wrist.p, shoulderFor(side, wrist, config));
            farthest = Math.max(farthest, d);
            if (d <= REACH) {
              inside++;
              farthestInside = Math.max(farthestInside, d);
              const was = before[side].map((x) => ({ ...x, heads }));
              for (const z of [SLEEVE.forearmM, SLEEVE.endM - SLEEVE.thinM, SLEEVE.endM]) {
                const e = armEnd(side, wrist, config, 24, z, was);
                add(e.middle);
                add(e.elbow);
                for (const p of e.rim) add(p);
              }
              if (inside % 20 === 0) {
                posed++;
                poseClayHand(rigs[side], side, wrist, 0, [0, 0, 0, 0, 0]);
                roots[side].updateMatrixWorld(true);
                roots[side].traverse((o) => {
                  if ((o as THREE.Bone).isBone) bones.update(Buffer.from(new Float64Array(o.matrixWorld.elements).buffer));
                });
              }
            } else outside++;
            before[side].unshift({ p: wrist.p, q: wrist.q });
            before[side].length = Math.min(before[side].length, SLEEVE.easeTicks - 1);
          }
        }
        const got = { inside, points: points.digest("hex"), bones: bones.digest("hex") };
        console.log(`[sleeve-inside] hand.whole, seed ${seed}: of ${inside + outside} wrists of steps 1 to ${TICKS} (two hands) ${inside} stand no farther from the shoulder than the arm's ${REACH.toFixed(2)} m (${(inside / (inside + outside)).toFixed(3)}), the farthest of them ${farthestInside.toFixed(4)} m, the night's farthest ${farthest.toFixed(3)} m; ${posed} poses of the rough hands; ${JSON.stringify(got)}`);
        expect(got, "the wrists inside the reach and the two sums, against the commit before the mend").toEqual(BEFORE[seed]);
      } finally {
        g.window = had.window;
        g.self = had.self;
        g.createImageBitmap = had.createImageBitmap;
      }
    });
  }
});
