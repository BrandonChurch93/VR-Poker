// THE FINGERS AT THE WATCH'S READING POSE (the lead's B3225, 3). Two readers, shown the watch raised to read with
// the fingers curled as they stood and as at rest, told the cells apart at once: curled, the hand closed in four
// lumps 21 to 30 px long with no finger end and no nail; at rest, four fingers out, the lengths that show over the
// hand's breadth 0.21 to 0.51. The curl at rest lands. This row counts, from the eyes, the fingers whose end stands
// further from its knuckle than a fifth of the hand's breadth.
//   a finger's length that shows: the distance on the eye's picture (each point over its depth along the line from
//     the eyes to the wrist) from the knuckle's middle to the fingertip's middle;
//   the hand's breadth: the same distance from the index knuckle's middle to the little finger's.
// Both are the skeleton's middles (src/hands/skeleton.ts), not the clay's skin: the bar is the lead's, 0.2.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { rot } from "../src/hands/math";
import { watchPose } from "../src/hands/poses";
import { fingerChain, shownCurls } from "../src/hands/skeleton";

const EYES: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const SHOWS = 0.2;
const sub = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return [a[0] / l, a[1] / l, a[2] / l];
};

describe("the fingers at the watch's reading pose show their length (the lead's B3225 (3))", () => {
  it("with the left wrist raised to read the watch, all four fingers' ends stand further from their knuckles than 0.2 of the hand's breadth, as the eyes see them", () => {
    const pose = watchPose(config, EYES);
    const ahead = unit(sub(pose.p, EYES));
    const right = unit([-ahead[2], 0, ahead[0]]);
    const up: Vec3 = [right[1] * ahead[2] - right[2] * ahead[1], right[2] * ahead[0] - right[0] * ahead[2], right[0] * ahead[1] - right[1] * ahead[0]];
    const seen = (local: Readonly<Vec3>): [number, number] => {
      const r = rot(pose.q, local as Vec3);
      const d = sub([pose.p[0] + r[0], pose.p[1] + r[1], pose.p[2] + r[2]], EYES);
      const depth = dot(d, ahead);
      return [dot(d, right) / depth, dot(d, up) / depth];
    };
    const far = (a: [number, number], b: [number, number]): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const curls = shownCurls(pose.pinch, pose.curl);
    const chains = [1, 2, 3, 4].map((f) => fingerChain("left", f, curls[f]!).map((p) => seen([p[0], p[1], p[2]])));
    const breadth = far(chains[0]![0]!, chains[3]![0]!);
    const lengths = chains.map((c) => far(c[0]!, c[3]!) / breadth);
    const back = dot(rot(pose.q, [0, 1, 0]), [-ahead[0], -ahead[1], -ahead[2]]);
    console.log(
      `[watch-fingers] the watch's reading pose, curl ${pose.curl.map((n) => n.toFixed(2)).join(", ")}: the fingers' ends from their knuckles over the hand's breadth, index to little, ` +
        `${lengths.map((n) => n.toFixed(2)).join(", ")}; ${lengths.filter((n) => n > SHOWS).length} of 4 over ${SHOWS}; the back of the hand stands ${((Math.acos(Math.max(-1, Math.min(1, back))) * 180) / Math.PI).toFixed(1)} degrees off the line to the eyes`,
    );
    expect(back, "the back of the hand faces the eyes at the reading pose (the cosine of its normal against the line to the eyes)").toBeGreaterThan(0.9);
    expect(lengths.filter((n) => n > SHOWS).length, "fingers whose end stands further from its knuckle than 0.2 of the hand's breadth, as the eyes see them").toBe(4);
  });
});
