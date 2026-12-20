// A SERVED THING LET GO WHERE THE ARM REACHES NO PLACE THE TABLE ACCEPTS (the lead's B13648, B13698: "first contact
// during descent and possible free place near intended target", "put it down on an adjacent empty spot via the
// game's existing natural release movement (start from the held position, never teleport ...)").
// MEASURED before the mend (Dec 19, 2026, 517be503, night.later, seed 1987, the right hand, the pointer at (0, -0.1)):
// the first place on the arm lay 52.9 mm (the extinguisher), 38.6 mm (the clippers) and 47.9 mm (the camera) inside
// his own glass; of 8,405 places on the felt the table's exact test took none that the arm reaches; the hand laid
// the thing in the glass and on that tick the table pushed the glass 48.05, 21.06 and 30.77 mm in one tick.
// Held now (the lead's B13722: "an adjacent named resting place only within the reach of that grip in the actual
// pose"): where the table's own free place lies no further from the shoulder than the arm and the thing's distance
// from the wrist as it is held, the hand lets the thing go from where it holds it and names that place; the table
// brings it there on its computed way (B1908, B1909). Nothing else on the table moves, the wrist never leaves the arm,
// the eyes stay at the seat, the thing passes over what stands and under the lamp, and sleeps upright on the felt, its
// outline apart from every other thing's. MEASURED with that bound: the extinguisher's place 0.669 m from the shoulder,
// its grip 0.249 m (bound 0.809 m); the clippers' 0.684 over 0.661 and the camera's 0.721 over 0.681 are past theirs
// and are let go as before. A glass keeps its own landing.
// Only pointer moves, the button and the keys of mouse-keys.json are given. By ticks, never by seconds.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Thing, Vec3 } from "../src/core/world";
import { dist, rot } from "../src/hands/math";
import { lamp } from "../src/scenes/room/layout";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { blockersOf, footprintOf, gapBetween } from "../src/scenes/table/landing";
import { readTheList } from "../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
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

describe("a served thing let go where the arm reaches no accepted place goes to the table's place in the grip's reach (B13648, B13698, B13722)", () => {
  it("the extinguisher let go by the right hand with the pointer at (0, -0.1): nothing else on the table moves, and it passes over what stands", () => {
    const n = served("extinguisher", "right");
    n.go(0, -0.1, 30);
    n.step(30);
    const list = n.world.things.list;
    const feltY = tablePort.layout(n.world).feltY;
    const was = new Map(list.filter((t) => t.id !== n.id && t.where === "table").map((t) => [t.id, [t.p[0], t.p[1], t.p[2]] as Vec3]));
    const S = shoulderOf("right", config);
    const grip = dist(n.thing().p, n.world.hands.right.wrist.p);
    const heldAt: Vec3 = [n.thing().p[0], n.thing().p[1], n.thing().p[2]];
    n.up();
    let most = 0;
    let letGo = -1;
    let headMost = 0;
    let fastest = 0;
    let highest = 0;
    let air = 0;
    let upLeast = 1;
    const over: { tick: number; y: number; tops: number; what: string; lampOut: number }[] = [];
    let last = heldAt;
    for (let i = 1; i <= 160; i++) {
      n.step(1);
      most = Math.max(most, n.reach());
      if (letGo < 0 && n.world.hands.right.holds === null) letGo = i;
      headMost = Math.max(headMost, dist(n.world.hands.head.p, seatHead));
      const t = n.thing();
      fastest = Math.max(fastest, dist(t.p, last) * config.clock.tickHz);
      last = [t.p[0], t.p[1], t.p[2]];
      if (letGo < 0 || t.asleep === true) continue;
      air++;
      highest = Math.max(highest, t.p[1]);
      upLeast = Math.min(upLeast, rot(t.q, [0, 1, 0])[1]);
      const foot = footprintOf(t);
      let tops = -Infinity;
      let what = "";
      for (const b of blockersOf(list, false, new Set([t.id]))) {
        const o = list.find((g) => g.id === b.what);
        if (!o || o.where !== "table" || gapBetween(foot, b.poly) > 0) continue;
        const top = 2 * o.p[1] - feltY;
        if (top > tops) {
          tops = top;
          what = o.id;
        }
      }
      over.push({ tick: i, y: t.p[1], tops, what, lampOut: Math.hypot(t.p[0] - lamp.pivot[0], t.p[2] - lamp.pivot[2]) - lamp.shadeAcross / 2 });
    }
    let moved = 0;
    let movedId = "";
    for (const t of list) {
      const p = was.get(t.id);
      if (!p) continue;
      const d = dist(t.p, p);
      if (d > moved) {
        moved = d;
        movedId = t.id;
      }
    }
    const t = n.thing();
    const half = t.p[1] - feltY;
    const upY = rot(t.q, [0, 1, 0])[1];
    const foot = footprintOf(t);
    let gap = Infinity;
    let gapTo = "";
    for (const b of blockersOf(list, false, new Set([t.id]))) {
      if (!list.some((g) => g.id === b.what)) continue;
      const g = gapBetween(foot, b.poly);
      if (g < gap) {
        gap = g;
        gapTo = b.what;
      }
    }
    // the least it stood over a thing that its outline was over, and the least it stood under the lamp's rim or outside it
    let clearOver = Infinity;
    let overWhat = "";
    let underLamp = Infinity;
    for (const o of over) {
      if (o.what && o.y - half - o.tops < clearOver) {
        clearOver = o.y - half - o.tops;
        overWhat = `${o.what} at tick ${o.tick}`;
      }
      underLamp = Math.min(underLamp, Math.max(lamp.rimY - (o.y + half), o.lampOut));
    }
    const fromShoulder = dist(t.p, S);
    console.log(
      `the extinguisher, right hand, pointer (0, -0.1): let go ${letGo} ticks after the button's up from ${heldAt.map((v) => v.toFixed(4)).join(", ")}; the wrist at most ${most.toFixed(4)} m (arm ${ARM_M} m); ` +
        `in the air ${air} ticks, centre at most y ${highest.toFixed(4)}, up.y at least ${upLeast.toFixed(3)}, fastest ${fastest.toFixed(2)} m/s; over what its outline was over by at least ${(clearOver * 1000).toFixed(1)} mm (${overWhat || "nothing"}); ` +
        `under the lamp's rim or outside the shade by at least ${(underLamp * 1000).toFixed(1)} mm; at rest at ${t.p.map((v) => v.toFixed(4)).join(", ")}, ${(dist(t.p, heldAt) * 1000).toFixed(1)} mm from where it was held, ` +
        `${fromShoulder.toFixed(4)} m from the shoulder (the grip ${grip.toFixed(4)} m, arm and grip ${(ARM_M + grip).toFixed(4)} m), up.y ${upY.toFixed(3)}, asleep ${t.asleep === true}, ${t.where}; ` +
        `the most any other thing moved ${(moved * 1000).toFixed(2)} mm (${movedId || "none"}); its outline ${(gap * 1000).toFixed(1)} mm from the nearest thing's (${gapTo})`,
    );
    expect(moved, `moved: ${movedId}`).toBeLessThan(1e-6);
    expect(most).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(headMost).toBeLessThan(0.001);
    expect(n.world.hands.right.holds).toBeNull();
    expect(t.where).toBe("table");
    expect(t.asleep).toBe(true);
    expect(upY).toBeGreaterThan(0.99);
    expect(upLeast).toBeGreaterThan(0.99);
    expect(fromShoulder).toBeLessThanOrEqual(ARM_M + grip);
    expect(clearOver, `over ${overWhat}`).toBeGreaterThan(0);
    expect(underLamp).toBeGreaterThan(0);
    expect(Math.hypot(t.p[0], t.p[2])).toBeLessThan(config.seat.tableDiameterM / 2);
    expect(gap, `outline to ${gapTo}`).toBeGreaterThan(0);
  }, 300000);
});
