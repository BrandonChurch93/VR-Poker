// THE FAN THROUGH A SIP: NO CARD'S FACE TURNED FURTHER TOWARD THE SEAT THAN AT HIS REST (the lead's ruling B1166 (3),
// Dec 5, 2026: the left hand gives way in a sip with "the fan's faces turned no more toward the player's eye than
// at rest"; the bar of the holds' reader and of tests/join.oneglass.test.ts is FACE_BACK_DEGREES, 90: no card not
// turned face up has its face under 90 degrees to any tested place of the seat's box).
//
// What it reads: each built man on both tiers, every sip of his file, EVERY step of the clip as the file holds it
// (`pose(name, step)`: no look, no breath, no night). At each step the fan in his left hand (`fanHoldOf`), as a fan
// of 1, 2, 3, 4 and 5 cards (`fanCardPose`), and for each card the angle between its face (+y, `faceOf`) and the
// line to each of the ten tested places (`faceToSeat`): the least of the step. The bars, said here and not tuned
// toward (B843 (2)): the least of every step is 90 degrees or more, and is not under the least of step 0 (his rest
// with the fan) by more than 0.05 degrees.
//
// It fails on the files before (4682421d, the commit that made the left hand give way, read by this same test,
// MEASURED Dec 5, 2026, rough = film): Vince's two sips stand at 89.8 degrees (card 0 to the place [0.30, 1.05,
// 0.55]) from step 7 to step 43, 74 steps of 105 under 90, and 99 of 105 under step 0's 92.1 by more than 0.05:
// the hand was moved 160 mm to his left and 90 mm up with the rest's own turn, and the line to that corner of the
// box moved with it. The holds' reader read the same on the page's nights with the list read (c77a25cf, seeds 2,
// 5, 9): 296 ticks, the least 89.7. Mended by turning the left hand in the give-way poses about the armature's x
// (5 degrees on the first pose of the way, 8 on the next four, 1 on sip.2's lean back, which stood 0.055 under
// step 0's): 92.1 at step 0 and at the last step, 95.3 from step 7 to step 43, 0 steps under either bar.
// Donnie's sips: 102.2 at the least, 105.7
// at step 0 in the files; his fan sinks toward the box by 3.5 degrees through a sip and that is NOT held to the
// rest's number here (his poses are not changed by this commit): his bar here is 90 alone.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import * as holds from "../src/scenes/men/holds";
import { fanHoldOf } from "../src/scenes/men/holds";
import type { SipRow } from "../src/scenes/men/sip";
import { parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { fanCardPose } from "../src/scenes/table/cards";
import { qTurn } from "../src/scenes/table/kinds";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";

type Man = "Vince" | "Donnie";
type Tier = "rough" | "film";
interface Built {
  pose(name: string, step: number): void;
  root: THREE.Object3D;
  sips: ReadonlyMap<string, SipRow>;
  body: { holds: { L: THREE.Object3D } };
}

const join = async (who: Man, tier: Tier): Promise<Built> => {
  const b = await parseGlb(repoPath("public", "assets", "men", `${who.toLowerCase()}-body.${tier}.glb`));
  if (who === "Vince") {
    const man = joinVince({ config, body: b.scene, animations: b.animations, tier } as never);
    seatVince(man, config);
    return man as unknown as Built;
  }
  const man = joinDonnie({ config, body: b.scene, animations: b.animations, tier } as never);
  seatDonnie(man, config);
  return man as unknown as Built;
};

/**
 * The seat's box, its ten tested places and the bar, as the holds' builder's `SEAT_HEAD_BOX`, `seatHeadPlaces`,
 * `faceToSeat` and `FACE_BACK_DEGREES` have them in src/scenes/men/holds.ts on the join's line (fd6285a4). They
 * are written out here because this branch's holds.ts (agent/rough-bodies alone) does not carry them, nor the
 * fan's turn in the hand that the join's line draws: on this branch alone Vince's fan stands 57.7 degrees to a
 * tested place at his rest (MEASURED), which is the join's to hold and is held there. So the bar of 90 is
 * asserted where the tree's holds.ts carries `FACE_BACK_DEGREES` (the join's line and every merge with it) and
 * is reported, not asserted, on this branch alone; the bar against step 0 is asserted on both.
 */
const ON_THE_JOINS_LINE = typeof (holds as Record<string, unknown>).FACE_BACK_DEGREES === "number";
const BOX = { eye: [0, 1.2, 0.9], side: 0.3, up: 0.15, down: 0.15, forward: 0.35, back: 0.1 } as const;
const PLACES: readonly (readonly [number, number, number])[] = (() => {
  const [x, y, z] = BOX.eye;
  const out: [number, number, number][] = [[x, y, z]];
  for (const dx of [-BOX.side, BOX.side]) for (const dy of [-BOX.down, BOX.up]) for (const dz of [-BOX.forward, BOX.back]) out.push([x + dx, y + dy, z + dz]);
  out.push([x, y + (BOX.up - BOX.down) / 2, z - BOX.forward]);
  return out;
})();
const FACE_BACK_DEGREES = 90;
/** The least angle between a card's face and the line from the card to a tested place, degrees. */
const faceToSeat = (at: readonly number[], face: readonly number[]): { degrees: number } => {
  let most = -2;
  for (const pl of PLACES) {
    const d = [pl[0] - at[0]!, pl[1] - at[1]!, pl[2] - at[2]!];
    most = Math.max(most, (face[0]! * d[0]! + face[1]! * d[1]! + face[2]! * d[2]!) / (Math.hypot(d[0]!, d[1]!, d[2]!) || 1));
  }
  return { degrees: (Math.acos(Math.max(-1, Math.min(1, most))) * 180) / Math.PI };
};

/** How far under the rest's own least a step may read, degrees (rounding of the files' numbers). */
const SLACK_DEG = 0.05;
/** The men whose fan is held to the rest's own number through a sip (B1166 (3) is Vince's left hand). */
const HELD_TO_REST: readonly Man[] = ["Vince"];

describe("the fan through a sip: no card's face under 90 degrees to a tested place of the seat's box, and Vince's no further toward it than at his rest (B1166 (3))", () => {
  for (const who of ["Vince", "Donnie"] as const) {
    for (const tier of ["rough", "film"] as const) {
      it(`${who}, ${tier}: every step of every sip of his file, fans of 1 to 5 cards`, async () => {
        const man = await join(who, tier);
        const p = new THREE.Vector3(), q = new THREE.Quaternion();
        const under90: string[] = [], underRest: string[] = [];
        let steps = 0, least = Infinity, leastAt = "", rest = Infinity;
        for (const [name, row] of man.sips) {
          let atRest = Infinity;
          for (let step = 0; step < row.steps; step++) {
            steps++;
            man.pose(name, step);
            man.root.updateMatrixWorld(true);
            man.body.holds.L.getWorldPosition(p);
            man.body.holds.L.getWorldQuaternion(q);
            const fan = fanHoldOf(who, { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] });
            let l = Infinity;
            for (let n = 1; n <= 5; n++) for (let i = 0; i < n; i++) {
              const c = fanCardPose(fan, i, n);
              l = Math.min(l, faceToSeat(c.p, qTurn(c.q, [0, 1, 0])).degrees);
            }
            if (step === 0) { atRest = l; rest = Math.min(rest, l); }
            if (l < least) { least = l; leastAt = `${name} step ${step}`; }
            if (l < FACE_BACK_DEGREES) under90.push(`${name} step ${step}: ${l.toFixed(1)} degrees`);
            if (HELD_TO_REST.includes(who) && l < atRest - SLACK_DEG) underRest.push(`${name} step ${step}: ${l.toFixed(1)} degrees, step 0 ${atRest.toFixed(1)}`);
          }
        }
        console.log(`MEASURED ${who} ${tier} (the files' own steps; no night, no look, no breath): ${steps} steps of ${man.sips.size} sips, fans of 1 to 5 cards; the least angle of a card's face to a tested place ${least.toFixed(1)} degrees (${leastAt}), at step 0 ${rest.toFixed(1)}; steps under ${FACE_BACK_DEGREES}: ${under90.length} (${ON_THE_JOINS_LINE ? "asserted" : "reported: this tree's holds.ts is not the join's"}); steps under step 0's by more than ${SLACK_DEG}: ${HELD_TO_REST.includes(who) ? underRest.length : "not held"}`);
        expect(steps).toBeGreaterThan(60);
        if (ON_THE_JOINS_LINE) expect(under90).toEqual([]);
        expect(underRest).toEqual([]);
      });
    }
  }
});
