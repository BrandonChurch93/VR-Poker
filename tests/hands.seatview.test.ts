// Where the desktop eyes look after "Sit down" (src/hands/sources/mouse.ts, src/capture/api.ts).
// MEASURED Dec 2, 2026: on the line to the middle of the table, 30.5 degrees down, the top of every man's
// head was above the picture's top edge. The page now starts the eyes on room.v1, the room's own view
// straight ahead from the seat (10.1 degrees down, decisions B25 and B36; room.v1 is not changed here).
// kit/02-SUBJECT.md: "From the seat, looking straight ahead, Sal's head is in the middle third of the
// frame, Vince's in the left third and Donnie's in the right third".
import { describe, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { rot } from "../src/hands/math";
import { mouseHands, type MouseOptions } from "../src/hands/sources/mouse";
import { headBox, MEN } from "../src/scenes/sal/puppet/api";

const ASPECT = 16 / 9;
const v1 = gameViews["room.v1"];
const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
const degreesDown = (v: Vec3) => (Math.atan2(-v[1], Math.hypot(v[0], v[2])) * 180) / Math.PI;
const felt = config.seat.tableHeightM;

const seated = (options: MouseOptions) => {
  const bench = handsBench({ seed: 2, real: true });
  bench.world.ui.screen = "seated";
  const mouse = mouseHands(config, bench.table.port, { fovDegrees: eyesFovDegrees(config, ASPECT), aspect: ASPECT, ...options });
  bench.engine.setSource(mouse);
  bench.tick();
  const head = bench.world.hands.head;
  const tops = Object.fromEntries(
    MEN.map((man) => {
      const box = headBox(bench.world, man);
      const middle: Vec3 = [(box.min[0] + box.max[0]) / 2, (box.min[1] + box.max[1]) / 2, (box.min[2] + box.max[2]) / 2];
      // The box is 1.2 times the head (src/scenes/sal/puppet/api.ts): the head's own top and bottom.
      const r = (box.max[1] - box.min[1]) / 2 / 1.2;
      return [man, { top: mouse.screenOf([middle[0], middle[1] + r, middle[2]])!, middle: mouse.screenOf(middle)!, bottom: mouse.screenOf([middle[0], middle[1] - r, middle[2]])! }];
    }),
  );
  // The eight corners of each man's head box in the picture (the box no caption may cover), and its middle.
  const boxes = Object.fromEntries(
    MEN.map((man) => {
      const box = headBox(bench.world, man);
      const corners: ([number, number] | null)[] = [];
      for (const x of [box.min[0], box.max[0]]) for (const y of [box.min[1], box.max[1]]) for (const z of [box.min[2], box.max[2]]) corners.push(mouse.screenOf([x, y, z]));
      const inside = corners.filter((c) => c !== null && Math.abs(c[0]) <= 1 && Math.abs(c[1]) <= 1).length;
      return [man, { inside, middle: mouse.screenOf([(box.min[0] + box.max[0]) / 2, (box.min[1] + box.max[1]) / 2, (box.min[2] + box.max[2]) / 2])! }];
    }),
  );
  return { mouse, head, forward: rot(head.q, [0, 0, -1]) as Vec3, tops, boxes };
};

describe("the desktop view from the seat", () => {
  it("room.v1 is what it was: from the seat's eyes (0, 1.2, 0.9), 10.1 degrees down, 70 degrees upright", () => {
    expect(v1.from.map((n) => Number(n.toFixed(6)))).toEqual([0, 1.2, 0.9]);
    expect(degreesDown(ahead)).toBeCloseTo(10.1, 1);
    expect(eyesFovDegrees(config, ASPECT)).toBe(70);
  });

  it("with no view given the eyes look at the middle of the table, and every man's head top is above the top edge (the fault)", () => {
    const { forward, tops } = seated({});
    expect(degreesDown(forward)).toBeCloseTo(30.53, 1);
    // MEASURED with the men at rest: Sal 1.11, Vince 1.85, Donnie 1.62 of the half height (1 is the top edge).
    for (const man of MEN) expect(tops[man].top[1], `${man}'s head top`).toBeGreaterThan(1.05);
  });

  it("started on room.v1 the eyes look as room.v1 does, and every man's head is inside the picture from top to bottom", () => {
    const { forward, tops, mouse } = seated({ ahead });
    expect(degreesDown(forward)).toBeCloseTo(degreesDown(ahead), 2);
    expect(Math.abs(forward[0])).toBeLessThan(1e-6);
    for (const man of MEN) {
      expect(tops[man].top[1], `${man}'s head top`).toBeLessThan(1);
      expect(tops[man].bottom[1], `${man}'s head bottom`).toBeGreaterThan(-1);
    }
    // MEASURED with the men at rest: Sal 0.45, Vince 0.89, Donnie 0.76.
    expect(tops.Sal.top[1]).toBeLessThan(0.5);
    expect(tops.Vince.top[1]).toBeLessThan(0.95);
    expect(tops.Donnie.top[1]).toBeLessThan(0.8);
    // kit/02: Sal in the middle third, Vince in the left third, Donnie in the right third.
    expect(Math.abs(tops.Sal.middle[0])).toBeLessThan(1 / 3);
    expect(tops.Vince.middle[0]).toBeLessThan(-1 / 3);
    expect(tops.Donnie.middle[0]).toBeGreaterThan(1 / 3);
    // The middle of the player's own cards and his money are still in the picture, low in it.
    const cards = mouse.screenOf([0, felt, 0.418])!;
    const money = mouse.screenOf([-0.29, felt, 0.335])!;
    expect(cards[1]).toBeGreaterThan(-1);
    expect(cards[1]).toBeLessThan(-0.9);
    expect(Math.abs(money[0])).toBeLessThan(1);
    expect(money[1]).toBeGreaterThan(-1);
  });

  // The lead's ruling B86, point 1 (Dec 2, 2026). "Every corner of the head box inside the frame" is not a
  // pass line for the two side men at rest: MEASURED at 16:9, Sal 8 of 8 corners, Vince 5 of 8, Donnie 5 of 8;
  // it is the view's width (B29) and how near the two men sit (their seats from T), and room.v1 stays (B36,
  // B78). What is held: the middle of each man's head box is inside the frame, and Sal's box is whole.
  it("at rest on room.v1 the middle of each man's head box is inside the frame and Sal's box is whole", () => {
    const { boxes } = seated({ ahead });
    for (const man of MEN) {
      expect(Math.abs(boxes[man].middle[0]), `${man}'s middle across`).toBeLessThan(1);
      expect(Math.abs(boxes[man].middle[1]), `${man}'s middle up`).toBeLessThan(1);
    }
    // MEASURED with the men at rest: Vince -0.79 across, Donnie 0.82, Sal 0.00.
    expect(boxes.Vince.middle[0]).toBeCloseTo(-0.79, 1);
    expect(boxes.Donnie.middle[0]).toBeCloseTo(0.82, 1);
    expect(boxes.Sal.middle[0]).toBeCloseTo(0, 1);
    expect(boxes.Sal.inside).toBe(8);
    console.log(`head box corners inside the frame at rest, 16:9: Sal ${boxes.Sal.inside}, Vince ${boxes.Vince.inside}, Donnie ${boxes.Donnie.inside} of 8; middles across ${MEN.map((m) => boxes[m].middle[0].toFixed(2)).join(", ")}`);
  });

  it("a drag on empty space still turns the eyes down to the line to the middle of the table and past it", () => {
    const { mouse } = seated({ ahead });
    const state = (mouse.save() as { s: { pitch: number } }).s;
    const limit = 30;
    expect((state.pitch * 180) / Math.PI).toBeCloseTo(30.53 - degreesDown(ahead), 1);
    // The start is inside the drag's own limits, so the whole range of before is still reached.
    expect((state.pitch * 180) / Math.PI).toBeLessThan(limit);
    expect((state.pitch * 180) / Math.PI).toBeGreaterThan(-limit);
  });
});
