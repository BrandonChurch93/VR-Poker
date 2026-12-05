// The sleeve ends at the solved elbow and the upper-arm piece runs from the elbow to the shoulder (ruling B732, 3).
//
// The built sleeve is 0.52 m of cloth from the wrist. Up to SLEEVE.forearmM it is the forearm's; past that it is the
// upper-arm piece, turned at the elbow onto the line to the shoulder (sleeve.ts, armAim), so its end cap stands
// 0.04 m short of the shoulder, beside and below the eyes, and never in the picture (ruling B417, 2a).
//
// Held here:
//   - with the wrist inside the arm's reach the cloth's elbow is the solved elbow and the piece's end lies on the
//     line from it to the shoulder; past the reach, where the two bones have no elbow, the sleeve runs straight;
//   - at every tick of the made-up player's night `hand.whole` on seeds 1987, 2, 5 and 9, both arms: no point of the
//     piece's end cap inside the seat's frame (room.v1) at 4:3, 16:9 or 21:9.
// Counted and printed, not held: the same as the made-up player's head turns.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { HandSide, Pose, Quat, Vec3 } from "../src/core/world";
import { cross, dist, dot, norm, rot, sub } from "../src/hands/math";
import { SLEEVE, armAim, armEnd, elbowFor, shoulderOf, sleeveAim, sleeveEnd } from "../src/hands/sleeve";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
const SIDES: HandSide[] = ["left", "right"];
const ASPECTS: [string, number][] = [["4:3", 4 / 3], ["16:9", 16 / 9], ["21:9", 21 / 9]];
/** How far outside the frame's edge the cap must be, as a share of the frame's half width or half height (tests/hands.sleeve-end.test.ts). */
const CLEAR = 0.02;
const REACH = SLEEVE.upperArmM + SLEEVE.forearmM;
const deg = (r: number) => (r * 180) / Math.PI;

const V1 = gameViews["room.v1"]!;
/**
 * How far inside the frame a room point is for a head: above 0 it shows. The head looks along its own -z, its +y up;
 * a head that is not turned looks the way of room.v1 (src/capture/gamescene.ts).
 */
const shows = (head: Pose, p: Vec3, aspect: number): number => {
  const turned = head.q[0] !== 0 || head.q[1] !== 0 || head.q[2] !== 0;
  const ahead3: Vec3 = turned ? rot(head.q, [0, 0, -1]) : norm(sub(V1.aim as Vec3, V1.from as Vec3));
  const right: Vec3 = turned ? rot(head.q, [1, 0, 0]) : norm(cross(ahead3, V1.up as Vec3));
  const up: Vec3 = turned ? rot(head.q, [0, 1, 0]) : cross(right, ahead3);
  const d = sub(p, head.p);
  const ahead = dot(d, ahead3);
  if (ahead <= 0.01) return -Infinity;
  const t = Math.tan((eyesFovDegrees(config, aspect) * Math.PI) / 360);
  return 1 - Math.max(Math.abs(dot(d, right)) / (ahead * t * aspect), Math.abs(dot(d, up)) / (ahead * t));
};

describe("the upper-arm piece: from the solved elbow to the shoulder (B732, 3)", () => {
  /** The nights here are the page's: the sound's list is read before each is made (src/sound/testing/listread.ts). */
  let timed = "";
  beforeAll(async () => {
    const read = await readTheList();
    timed = read.timed;
    console.log(`[upper-arm] ${read.said}`);
  });
  it("inside the arm's reach the cloth's elbow is the solved one and the piece ends on the line to the shoulder, 0.04 m short of it; past the reach the sleeve runs straight", () => {
    const random = createRandom(7).stream("upper-arm");
    let inside = 0, past = 0, mostTurn = 0, onCircle = 0;
    for (let i = 0; i < 20_000; i++) {
      const side: HandSide = i % 2 ? "left" : "right";
      const S = shoulderOf(side);
      const r = random.range(0.12, 0.8);
      const way = norm([random.range(-1, 1), random.range(-1, 0.4), random.range(-1, 0.2)]);
      const q = norm4([random.range(-1, 1), random.range(-1, 1), random.range(-1, 1), random.range(-1, 1)]);
      const wrist: Pose = { p: [S[0] + way[0] * r, S[1] + way[1] * r, S[2] + way[2] * r], q };
      const e = elbowFor(side, wrist);
      const end = armEnd(side, wrist);
      const aim = armAim(side, wrist);
      const where = `${side} wrist ${wrist.p.map((x) => x.toFixed(3)).join(", ")}`;
      // the forearm of the arm is the sleeve's aim, whatever the reach
      expect(dist(end.elbow, [wrist.p[0], wrist.p[1], wrist.p[2]]), `${where}: the cloth's elbow from the wrist`).toBeCloseTo(SLEEVE.forearmM, 6);
      expect(aim.forearm).toEqual(sleeveAim(side, wrist));
      if (e.lifted >= 1 && r <= REACH - SLEEVE.reachFadeM) {
        inside++;
        expect(dist(end.elbow, e.elbow), `${where}: the cloth's elbow off the solved one`).toBeLessThanOrEqual(1e-6);
        const line = norm(sub(S, e.elbow));
        const along = dot(sub(end.middle, e.elbow), line);
        expect(Math.abs(along - (SLEEVE.endM - SLEEVE.forearmM)), `${where}: the piece's length from the elbow`).toBeLessThanOrEqual(1e-6);
        expect(dist(end.middle, [e.elbow[0] + line[0] * along, e.elbow[1] + line[1] * along, e.elbow[2] + line[2] * along]), `${where}: the piece's end off the line to the shoulder`).toBeLessThanOrEqual(1e-6);
        // where the elbow is on the arm's circle (not held down from the eyes or out from the middle) the end is 0.04 m short of the shoulder
        if (Math.abs(dist(e.elbow, S) - SLEEVE.upperArmM) <= 1e-6) {
          onCircle++;
          expect(Math.abs(dist(end.middle, S) - (SLEEVE.upperArmM - (SLEEVE.endM - SLEEVE.forearmM))), `${where}: the piece's end short of the shoulder`).toBeLessThanOrEqual(1e-6);
        }
        mostTurn = Math.max(mostTurn, deg(Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(e.elbow, wrist.p)), line))))));
      } else if (e.lifted <= 0) {
        past++;
        expect(dist(end.middle, sleeveEnd(wrist, sleeveAim(side, wrist)).middle), `${where}: past the reach, the end off the straight sleeve's`).toBeLessThanOrEqual(1e-6);
      }
    }
    console.log(`[upper-arm] 20,000 wrists 0.12 to 0.80 m from the shoulder, turned any way: ${inside} inside the reach (the piece on the line to the shoulder, ${onCircle} of them ending 0.04 m short of it, the most turn at the elbow ${mostTurn.toFixed(1)} degrees), ${past} past it (straight)`);
    expect(inside).toBeGreaterThan(5000);
    expect(onCircle).toBeGreaterThan(3000);
    expect(past).toBeGreaterThan(1000);
  });

  it("at every tick of hand.whole on seeds 1987, 2, 5 and 9, both arms: no point of the upper arm's end cap inside the seat's frame at 4:3, 16:9 and 21:9", { timeout: 120_000 }, () => {
    // the seat's frame is room.v1's, straight ahead from the seat (ruling B417, 2a and 3; tests/hands.sleeve-end.test.ts)
    const seat: Pose = { p: [...V1.from] as Vec3, q: [0, 0, 0, 1] };
    let worst = -Infinity, worstAt = "";
    const seen: string[] = [];
    let count = 0, bent = 0, straight = 0;
    // A FAULT NAMED, NOT HELD: as the made-up player's head turns (up to 47 degrees to a side and 47 down on these
    // nights) the shoulder itself comes into his picture, and the end of an arm with no body on it with it. Counted
    // here by the shape of the frame, for the lead's ruling with the trial of the head nearer level (B802, 2).
    const turnedIn = ASPECTS.map(() => 0);
    let turnedWorst = -Infinity, turnedAt = "";
    for (const seed of SEEDS) {
      const night = startNight({ preset: "hand.whole", seed });
      const w = night.engine.world;
      for (let t = 1; t <= TICKS; t++) {
        night.engine.step(1);
        const head: Pose = { p: [...w.hands.head.p] as Vec3, q: [...w.hands.head.q] as Quat };
        for (const side of SIDES) {
          const wr = w.hands[side].wrist;
          const wrist: Pose = { p: [...wr.p] as Vec3, q: [...wr.q] as Quat };
          const end = armEnd(side, wrist);
          if (elbowFor(side, wrist).lifted >= 1) bent++;
          else straight++;
          ASPECTS.forEach(([name, aspect], k) => {
            let most = shows(seat, end.middle, aspect);
            let turned = shows(head, end.middle, aspect);
            for (const p of end.rim) {
              most = Math.max(most, shows(seat, p, aspect));
              turned = Math.max(turned, shows(head, p, aspect));
            }
            if (most > worst) { worst = most; worstAt = `seed ${seed} ${side} tick ${t}, ${name}`; }
            if (most > -CLEAR && count++ < 12) seen.push(`seed ${seed} ${side} tick ${t}, ${name}: ${most.toFixed(3)}`);
            if (turned > -CLEAR) turnedIn[k]!++;
            if (turned > turnedWorst) { turnedWorst = turned; turnedAt = `seed ${seed} ${side} tick ${t}, ${name}`; }
          });
        }
      }
    }
    console.log(`[upper-arm] over ${SEEDS.length} nights of ${TICKS} ticks (${timed}), both arms (${bent} arm-ticks bent at a solved elbow, ${straight} past the reach or coming to it): the nearest the piece's end cap comes to the seat's frame ${worst.toFixed(3)} of its half (${worstAt}); 0 is the edge, above 0 shows; arm-ticks by shape inside ${count}`);
    console.log(`[upper-arm] NOT HELD, as the head turns: arm-ticks with the end cap inside the frame or within 2 % of its edge, of ${bent + straight}: ${ASPECTS.map(([name], k) => `${name} ${turnedIn[k]}`).join(", ")}; the farthest in ${turnedWorst.toFixed(3)} of the frame's half (${turnedAt})`);
    expect(seen, "upper-arm end caps that show in the seat's frame, or come within 2 % of its edge").toEqual([]);
  });
});

function norm4(q: number[]): Quat {
  const l = Math.hypot(q[0]!, q[1]!, q[2]!, q[3]!) || 1;
  return [q[0]! / l, q[1]! / l, q[2]! / l, q[3]! / l];
}
