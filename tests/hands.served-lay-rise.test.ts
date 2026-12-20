// A SERVED THING LAID BY THE MOUSE WITH THE POINTER ANYWHERE IN THE PICTURE: THE EMPTY HAND'S RISE STAYS ON THE ARM
// (the lead's B13588, B13604). tests/hands.aim-served.test.ts lets the button go with the pointer on Sal's head only.
// MEASURED before the mend (Dec 19, 2026, 517be503, the extinguisher, a 5 x 5 grid of pointer places): after the
// button's up the wrist stood more than 0.562 m from its shoulder at 16 of 25 places by the right hand (0.5709 m at
// most) and 17 of 25 by the left (0.5707 m), 29 to 38 ticks later: the lay took the first place the lowered wrist
// reached, and the hand then rose 0.05 m over it with the wrist above the shoulder.
// Held now, with the bars of hands.aim-served.test.ts unchanged: at each place the wrist never leaves the arm
// (SLEEVE.upperArmM + SLEEVE.forearmM from the shoulder, which goes with the head), the eyes stay at the seat, the
// hand lets go, and the thing sleeps upright. Only pointer moves, the button and the keys of mouse-keys.json are
// given. By ticks, never by seconds. Numbers are printed as measures.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Thing, Vec3 } from "../src/core/world";
import { dist, rot } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
/** Pointer places in the picture (x right, y up, each -1 to 1): low ahead, high to the right, high to the left. */
const PLACES: readonly (readonly [number, number])[] = [[0, -0.7], [0.8, 0.5], [-0.4, 0.5]];

/** A night in which the mouse buys `item` by a press, leans (E) to take what Sal served, and sits back with it
 *  (the same steps as `served` of tests/hands.aim-served.test.ts). */
const served = (item: string, hand: HandSide) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  night.setSource({
    name: mouse.name,
    at(tick, w) {
      const i = mouse.at(tick, w);
      if (n === 30) i.presses.push(`shop.buy:${item}`);
      n++;
      return i;
    },
  });
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  expect(id).not.toBeNull();
  const thing = (): Thing => world.things.list.find((t) => t.id === id)!;
  const step = (k: number) => night.engine.step(k);
  let x = 0;
  let y = -0.2;
  const go = (tx: number, ty: number, ticks: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((tx - x0) * i) / ticks;
      y = y0 + ((ty - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const point = (to: Readonly<Vec3>, ticks: number): boolean => {
    const s = mouse.screenOf([to[0], to[1], to[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    go(s[0], s[1], ticks);
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  step(120);
  if (hand === "left") {
    key("switch", true);
    step(2);
    key("switch", false);
    step(10);
  }
  expect(point(thing().p, 24)).toBe(true);
  step(10);
  key("lean", true);
  step(60);
  point(thing().p, 18);
  step(10);
  point(thing().p, 6);
  step(10);
  mouse.push(world.tick, { type: "down" });
  let side: HandSide | null = null;
  for (let i = 0; i < 120 && side === null; i++) {
    step(1);
    side = world.hands.right.holds === id ? "right" : world.hands.left.holds === id ? "left" : null;
  }
  expect(side).toBe(hand);
  key("lean", false);
  step(90);
  /** The wrist from its shoulder on this tick, the shoulder going with the head. */
  const reach = () => {
    const head = world.hands.head.p;
    const S = shoulderOf(hand, config);
    return dist(world.hands[hand].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]);
  };
  return { world, id: id!, thing, step, go, reach, up: () => mouse.push(world.tick, { type: "up" }) };
};

beforeAll(async () => {
  await readTheList();
});

describe("a served thing laid by the mouse: the hand's rise stays on the arm (B13588, B13604)", () => {
  for (const hand of ["right", "left"] as const) {
    it(`the extinguisher laid by the ${hand} hand with the pointer low ahead, high right and high left: the wrist never leaves the arm`, () => {
      for (const [px, py] of PLACES) {
        const n = served("extinguisher", hand);
        n.go(px, py, 30);
        n.step(30);
        const carried = n.reach();
        n.up();
        let most = 0;
        let mostAt = -1;
        let letGo = -1;
        let headMost = 0;
        for (let i = 1; i <= 120; i++) {
          n.step(1);
          const d = n.reach();
          if (d > most) {
            most = d;
            mostAt = i;
          }
          if (letGo < 0 && n.world.hands[hand].holds === null) letGo = i;
          headMost = Math.max(headMost, dist(n.world.hands.head.p, seatHead));
        }
        const t = n.thing();
        const upY = rot(t.q, [0, 1, 0])[1];
        console.log(
          `the extinguisher, ${hand} hand, pointer (${px}, ${py}): carried ${carried.toFixed(4)} m from the shoulder; let go ${letGo} ticks after the button's up; ` +
            `the wrist at most ${most.toFixed(4)} m (arm ${ARM_M} m) at tick +${mostAt}; laid at ${t.p.map((v) => v.toFixed(3)).join(", ")}, up.y ${upY.toFixed(3)}, asleep ${t.asleep === true}`,
        );
        expect(carried, `carried, pointer (${px}, ${py})`).toBeLessThanOrEqual(ARM_M + 0.002);
        expect(most, `after the button's up, pointer (${px}, ${py})`).toBeLessThanOrEqual(ARM_M + 0.002);
        expect(headMost).toBeLessThan(0.001);
        expect(n.world.hands[hand].holds).toBeNull();
        expect(t.asleep).toBe(true);
        expect(upY).toBeGreaterThan(0.99);
      }
    }, 300000);
  }
});
