// Tracked input, not headset hardware. No requested IDs, scripted grabs or table changes.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../src/core/world";
import { gripFor } from "../src/hands/grips";
import { add, dist, lerp3, qSlerp, toRoom } from "../src/hands/math";
import { closedFor, CURLS, graspPose, wristFor, type HandPose } from "../src/hands/poses";
import { jointsOf, palmPointLocal, pinchPointLocal } from "../src/hands/skeleton";
import { trackedHands } from "../src/hands/sources/tracked";
import { tablePort } from "../src/hands/table-port";

const cases: [string, string, Vec3, string | null][] = [
  // Room offsets from the named sheet. Ranking lies turned 90 degrees.
  ["rank inside by 0.7 and 0.1 mm", "ranking_card", [0.072, 0.002, 0.0524], "ranking_card"],
  ["rank beside tray", "ranking_card", [-0.072, 0.002, 0.0524], "ranking_card"],
  ["house across the gap", "house_card", [0.067, 0.002, -0.06], "house_card"],
  ["house corner beside tray", "house_card", [-0.094, 0.002, -0.062], "house_card"],
  ["house far corner", "house_card", [0.094, 0.002, 0.062], "house_card"],
  ["outside rank in gap keeps old reach", "ranking_card", [0.072, 0.002, 0.057], "house_card"],
  // Tray centre (-.152,.182), radius .069: 3 mm inside the rim, not over either guide.
  ["palm at player-facing tray rim", "ashtray", [0, 0.015, 0.066], "ashtray"],
  ["far tray rim", "ranking_card", [-0.152, 0.017, -0.045], "ashtray"],
  ["high miss", "ranking_card", [0.072, 0.055, 0.0524], null],
];

for (const side of ["left", "right"] as const) {
  it.each(cases)(side + " tracked grab: %s", (_, id, offset, expected) => {
    const engine = createEngine({ seed: 2, systems: makeSystems({ playerByHands: true }).systems });
    const first = stillInputs(0, config);
    const rest = (s: HandSide): HandPose => ({ ...first.hands[s].wrist, pinch: 0, curl: CURLS.open });
    const hands = { left: rest("left"), right: rest("right") };
    const head: Pose = { p: first.head.p, q: [-Math.sin(0.225), 0, 0, Math.cos(0.225)] };
    const joints = (s: HandSide) => jointsOf(s, hands[s], hands[s].pinch, hands[s].curl);
    engine.setSource(trackedHands(() => ({ head, left: joints("left"), right: joints("right") }), first));
    const move = (s: HandSide, to: HandPose, n: number) => {
      const from = hands[s];
      for (let i = 1; i <= n; i++) {
        hands[s] = { ...to, p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
        engine.step(1);
      }
    };
    engine.step(130);
    for (const s of ["left", "right"] as const) move(s, { ...hands[s], p: add(hands[s].p, [0, 0.15, 0]) }, 14);
    for (let i = 1; i <= 12; i++) {
      head.p = lerp3(first.head.p, add(first.head.p, [0, -0.03375, -0.225]), i / 12);
      engine.step(1);
    }
    const sheet = tablePort.shape(engine.world, id)!;
    const point = add(sheet.p, offset);
    const pose = graspPose(side, config, sheet);
    const gripPoint = id === "ashtray" ? palmPointLocal(side) : pinchPointLocal(side);
    pose.p = wristFor(pose.q, gripPoint, point);
    move(side, { ...pose, p: add(pose.p, [0, 0.13, 0]) }, 24);
    move(side, pose, 16);
    engine.step(8);
    const hand = () => engine.world.hands[side];
    expect(hand().holds).toBeNull();
    expect(dist(toRoom(hand().wrist, gripPoint), point)).toBeLessThan(0.00005);
    hands[side] = { ...pose, ...closedFor(gripFor(side, sheet)) };
    for (let i = 0; i <= 28; i++) {
      const w = engine.step(1);
      expect(hand().holds).toBe(expected);
      expect(w.hands[side === "left" ? "right" : "left"].holds).toBeNull();
      expect(w.things.list.filter(t => t.heldBy !== null).map(t => [t.id, t.heldBy])).toEqual(expected ? [[expected, side]] : []);
      expect([...w.shop.bought, ...w.shop.orders, ...w.shop.held, ...w.shop.spends]).toEqual([]);
    }
  });
}
