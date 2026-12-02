// The camera angle (Decision B29, Dec 2, 2026): formats.seatFovDegrees (70) is the UPRIGHT angle of the
// capture camera, read in one place (eyesFovDegrees, src/capture/views.ts); the view is 102.4 degrees wide at
// 16:9. The framing check of kit/02-SUBJECT.md ("From the seat, looking straight ahead, Sal's head is in the
// middle third of the frame, Vince's in the left third and Donnie's in the right third") is made here on the
// men's own heads (src/scenes/sal/puppet/api.ts, manPose) in the view room.v1 as the game draws it.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { gameViews, eyesFovDegrees } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { seenIn } from "../src/scenes/room/views";
import { manPose } from "../src/scenes/sal/puppet/api";
import { eyesView, rectOfBox, seatView, viewRect } from "../src/ui/placer";

const aspect = config.formats.preview.width / config.formats.preview.height;
const MEN = ["Vince", "Sal", "Donnie"] as const;
/** The reach on the picture of a ball in the room: 400 points spread evenly over it. */
const reach = (view: Parameters<typeof seenIn>[0], middle: Vec3, radius: number) => {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < 400; i++) {
    const z = 1 - (2 * (i + 0.5)) / 400;
    const a = i * 2.399963229728653;
    const s = Math.sqrt(1 - z * z);
    const seen = seenIn(view, [middle[0] + radius * s * Math.cos(a), middle[1] + radius * z, middle[2] + radius * s * Math.sin(a)]);
    x0 = Math.min(x0, seen.x);
    x1 = Math.max(x1, seen.x);
    y0 = Math.min(y0, seen.y);
    y1 = Math.max(y1, seen.y);
  }
  return { x0, x1, y0, y1 };
};

describe("the camera angle of the seat (Decision B29)", () => {
  it("is read in one place: 70 degrees upright whatever the frame's shape, 102.4 wide at 16:9, and the caption placer uses it", () => {
    for (const shape of [16 / 9, 9 / 16, 1, 4 / 5]) expect(eyesFovDegrees(config, shape)).toBe(config.formats.seatFovDegrees);
    expect(config.formats.seatFovDegrees).toBe(70);
    const view = seatView([0, 1.2, 0.9], [0, 0, 0, 1]);
    expect(view.fovYDegrees).toBe(70);
    expect(view.fovXDegrees).toBeCloseTo(102.45, 2);
    expect(gameViews["room.v1"].fovDegrees).toBe(70);
    // The placer no longer reads the config's number by itself: it asks the one place.
    const placer = readFileSync("src/ui/placer.ts", "utf8");
    expect(placer).toMatch(/eyesFovDegrees\(c, aspect\)/);
    expect(placer).not.toMatch(/formats\.seatFovDegrees;/);
  });

  it("room.v1 holds the three men's heads in their thirds: Vince left, Sal middle, Donnie right", () => {
    const night = startNight({ preset: "night.first", seed: config.seed });
    night.engine.step(1);
    const world = night.engine.world;
    const v1 = gameViews["room.v1"];
    const view = { from: v1.from, to: v1.aim, fovDegrees: v1.fovDegrees, aspect };
    const lines: string[] = [];
    const seen = Object.fromEntries(
      MEN.map((man) => {
        const pose = manPose(world, man, config);
        const middle = seenIn(view, pose.head);
        const ball = reach(view, pose.head, pose.headRadius);
        // The share of the head's width that is inside the frame's side edges.
        const inside = (Math.min(1, ball.x1) - Math.max(-1, ball.x0)) / (ball.x1 - ball.x0);
        lines.push(`${man}: middle x ${middle.x.toFixed(3)} y ${middle.y.toFixed(3)}; head (radius ${pose.headRadius.toFixed(3)} m) x ${ball.x0.toFixed(3)} to ${ball.x1.toFixed(3)}, y ${ball.y0.toFixed(3)} to ${ball.y1.toFixed(3)}; ${(100 * inside).toFixed(0)} percent of its width inside`);
        return [man, { middle, ball, inside }];
      }),
    ) as Record<(typeof MEN)[number], { middle: ReturnType<typeof seenIn>; ball: ReturnType<typeof reach>; inside: number }>;
    console.log(`room.v1 (from ${v1.from.map((n) => +n.toFixed(4))}, aim ${v1.aim.map((n) => +n.toFixed(4))}, ${v1.fovDegrees} degrees upright, 16:9), x and y from -1 to 1:\n  ${lines.join("\n  ")}`);
    // Each head's middle is in the frame and in its third (x runs from -1 at the left edge to 1 at the right).
    for (const man of MEN) expect(seen[man].middle.inside, man).toBe(true);
    expect(Math.abs(seen.Sal.middle.x)).toBeLessThan(1 / 3);
    expect(seen.Vince.middle.x).toBeLessThan(-1 / 3);
    expect(seen.Donnie.middle.x).toBeGreaterThan(1 / 3);
    // Top and bottom: every head is wholly between the frame's top and bottom edges; Sal's is wholly in the frame and in the middle third.
    for (const man of MEN) {
      expect(seen[man].ball.y1, man).toBeLessThan(1);
      expect(seen[man].ball.y0, man).toBeGreaterThan(-1);
    }
    expect(seen.Sal.ball.x0).toBeGreaterThan(-1 / 3);
    expect(seen.Sal.ball.x1).toBeLessThan(1 / 3);
    // Left and right: Vince and Donnie sit 43.7 degrees off the line to Sal (picture T) and the frame's side
    // edge is 51.2 degrees off it, so the outer side of each of their heads, by the men's own headRadius, is
    // cut by the frame's edge. MEASURED Dec 2, 2026: 81 and 76 percent of the head's width is inside. The
    // face's side of each head (from its middle inward) is wholly inside.
    for (const man of ["Vince", "Donnie"] as const) {
      expect(seen[man].inside, man).toBeGreaterThan(0.7);
      expect(Math.min(Math.abs(seen[man].ball.x0), Math.abs(seen[man].ball.x1)), man).toBeGreaterThan(1 / 3);
    }
    // The caption placer's view for a head that is not turned is this same view: the same heads, the same edges.
    const eyes = eyesView({ p: v1.from, q: [0, 0, 0, 1] });
    const edges = viewRect(eyes);
    for (const man of MEN) {
      const pose = manPose(world, man, config);
      const dot = rectOfBox(eyes, { min: pose.head, max: pose.head })!;
      expect(dot.x0 / edges.x1, man).toBeCloseTo(seen[man].middle.x, 6);
      expect(dot.y0 / edges.y1, man).toBeCloseTo(seen[man].middle.y, 6);
    }
  });

  it("with 70 degrees as the width instead, Vince's and Donnie's heads would be outside the frame: why B29 settled it upright", () => {
    const night = startNight({ preset: "night.first", seed: config.seed });
    night.engine.step(1);
    const v1 = gameViews["room.v1"];
    const upright = (2 * Math.atan(Math.tan((70 * Math.PI) / 360) / aspect) * 180) / Math.PI;
    const narrow = { from: v1.from, to: v1.aim, fovDegrees: upright, aspect };
    expect(upright).toBeCloseTo(43, 0);
    expect(seenIn(narrow, manPose(night.engine.world, "Sal", config).head).inside).toBe(true);
    expect(seenIn(narrow, manPose(night.engine.world, "Vince", config).head).x).toBeLessThan(-1);
    expect(seenIn(narrow, manPose(night.engine.world, "Donnie", config).head).x).toBeGreaterThan(1);
  });
});
