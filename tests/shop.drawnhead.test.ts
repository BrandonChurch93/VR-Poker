// A TOUCH ON SAL'S HEAD IS SAID AT HIS HEAD AS DRAWN (the lead's B2932, 2, Dec 7, 2026: "write the row now against
// the drawn head (a touch at the drawn head's surface is said within 10 mm)").
//
// Why. Every touch zone the shop has on a man's head is aimed from world.men.<man>.head (src/shop/hears.ts,
// touchesHeard: which man a bare hand is on, by HEAD_TOUCH_M of it; and the heights that part crown, cheek and
// pat, from its y). Sal's second measured that world.men.Sal.head does not stand on Sal's head as drawn (the
// lead's B2932: a mean 257 mm on rough and 183 mm on film, night.later seed 1987, ticks 1 to 400; his measure,
// not made again here). So a hand laid on the head the player sees is not on the head the shop hears.
//
// What a row does. Sal is built in Node from the tree's own files as the game joins them (joinFromDisk, seated by
// seatSal, as tests/men.salholdstands.test.ts does) and drawn on every tick of the night from the night's own
// world (man.drawAt). The drawn head is the points of the head file's skin, its shapes and its bones laid on, in
// the room, the neck's skirt left out (as src/scenes/sal/built/places.tool.ts reads the head's box). The night is
// night.later, seed 1987, the hands the hands' own scripted source with the right wrist led by this file.
//
// THE HAND'S POINT here is the player's REAL wrist (world.hands.more.right.real), the point src/shop/hears.ts
// itself measures from: STATED, the shop's builder's default; the world gives no palm point.
// "Within 10 mm": the distance from that point to the nearest point of the drawn skin, on the tick the shop
// raises the event. The nearest POINT of the skin is never nearer than its surface, so the row errs to the
// strict side by at most the skin's own spacing.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { headSkirtBelowY } from "../src/scenes/sal/built/places.tool";
import { joinFromDisk, type FileSet } from "../src/scenes/sal/built/testing";

/** How near the drawn head's skin the hand's point is to be when a touch on the head is said, metres (the lead's B2932, 2). */
const SAID_WITHIN_M = 0.01;

/** The drawn head of this tick: the skin's points in the room, their box, its middle, and the top of the crown over the middle. */
const drawnHead = (man: BuiltSal) => {
  man.root.updateWorldMatrix(true, true);
  const skin = man.head.skins[0]!.mesh;
  const count = skin.geometry.attributes.position!.count;
  const below = headSkirtBelowY(skin);
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < count; i++) {
    const local = skin.getVertexPosition(i, new THREE.Vector3());
    if (local.y >= below) points.push(local.applyMatrix4(skin.matrixWorld));
  }
  const box = new THREE.Box3().setFromPoints(points);
  const middle = box.getCenter(new THREE.Vector3());
  // The crown: the highest point of the skin within 20 mm, level, of the box's middle.
  let crown = new THREE.Vector3(middle.x, box.max.y, middle.z);
  let top = -Infinity;
  for (const p of points) if (Math.hypot(p.x - middle.x, p.z - middle.z) <= 0.02 && p.y > top) { top = p.y; crown = p; }
  const nearest = (at: Vec3) => {
    let least = Infinity;
    for (const p of points) least = Math.min(least, Math.hypot(p.x - at[0], p.y - at[1], p.z - at[2]));
    return least;
  };
  return { middle: middle.toArray() as Vec3, crown: crown.toArray() as Vec3, halfSize: box.getSize(new THREE.Vector3()).multiplyScalar(0.5).toArray() as Vec3, nearest };
};

/** A night by hands with Sal drawn beside it; the right wrist is led to `to(...)` in `ticks`, rests `hold`, and goes back. */
const nightWithSalDrawn = async (set: FileSet) => {
  const man = await joinFromDisk(set);
  seatSal(man, config);
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let lead: { from: number; ticks: number; hold: number; to: Vec3 } | null = null;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (lead && n >= lead.from && n < lead.from + 2 * lead.ticks + lead.hold) {
        const k = n - lead.from;
        const u = k < lead.ticks ? (k + 1) / lead.ticks : k < lead.ticks + lead.hold ? 1 : 1 - (k - lead.ticks - lead.hold + 1) / lead.ticks;
        const hand = inputs.hands.right;
        const p = hand.wrist.p;
        hand.wrist = { p: [p[0] + (lead.to[0] - p[0]) * u, p[1] + (lead.to[1] - p[1]) * u, p[2] + (lead.to[2] - p[2]) * u], q: hand.wrist.q };
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const draw = () => {
    man.drawAt(world as never, world.tick);
    return drawnHead(man);
  };
  /** Steps the night `ticks` ticks, Sal drawn on each; says each hands.* event the shop raised with the hand's distance from the drawn skin on its tick. */
  const play = (ticks: number) => {
    const said: { event: string; tick: number; mm: number }[] = [];
    let heldBack = 0;
    let nearestMm = Infinity;
    for (let i = 0; i < ticks; i++) {
      const before = night.set.shop.dispatchedEvents().length;
      night.engine.step(1);
      const head = draw();
      const more = (world.hands as unknown as { more?: { right?: { real?: { p?: Vec3 }; blockedBy?: { man?: string } | null } } }).more?.right;
      const real = more?.real?.p ?? world.hands.right.wrist.p;
      const mm = head.nearest(real) * 1000;
      nearestMm = Math.min(nearestMm, mm);
      if (more?.blockedBy?.man === "Sal") heldBack++;
      for (const e of night.set.shop.dispatchedEvents().slice(before)) if (e.event.startsWith("hands.")) said.push({ event: e.event, tick: world.tick - night.startTick, mm });
    }
    return { said, heldBack, nearestMm };
  };
  return { night, world, draw, play, leadRight: (to: Vec3, ticks: number, hold: number) => (lead = { from: n, ticks, hold, to }) };
};

const mm = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) * 1000;
const at = (p: readonly number[]) => `(${p.map((v) => v.toFixed(3)).join(", ")})`;

describe("a touch on Sal's head is said at his head as drawn, within 10 mm (the lead's B2932, 2)", () => {
  // SEEN FAILING as plain rows Dec 7, 2026, 4:14 PM MT (clock read), both: the wrist came to 4 mm (rough) and 3 mm
  // (film) of the drawn skin at the crown (-0.010, 1.461, -0.697), Sal held the hand back on 0 ticks, and the shop
  // said nothing; world.men.Sal.head (-0.043, 1.290, -0.880) stood 195 mm (rough) and 194 mm (film) from the drawn
  // head's middle (-0.004, 1.217, -0.704) on tick 30. The mark is the lead's (B2932, 2) and is struck when Sal's
  // second's commit (the mended slice, or world.men.Sal.headDrawn) is under this branch and the zones read it.
  // MEASURED beside it the same minute and not kept as a row (it passed on film, so it guards nothing there): the
  // wrist led to 0.10 m over world.men.Sal.head, where the shop's crown zone stands today, was said hands.head.sal
  // on tick 81 with the hand 14 mm (rough) and 3 mm (film) from the drawn skin: the drawn head is 0.33 by 0.49 by
  // 0.40 m, so the zone of today lies on its back.
  it.fails.each(["rough", "film"] as const)("%s files: a hand that comes slowly to rest on the crown of Sal's DRAWN head raises hands.head.sal once, the hand within 10 mm of the drawn skin on that tick: NOT MET (B2932): the shop's zones on a man's head are aimed from world.men.Sal.head, which does not stand on his head as drawn (Sal's second mends the slice or adds headDrawn)", async (set) => {
    const n = await nightWithSalDrawn(set);
    n.night.engine.step(30);
    const head = n.draw();
    const slice = n.world.men.Sal.head;
    console.log(`MEASURED ${set}, night.later seed 1987, tick 30: Sal's drawn head's middle ${at(head.middle)}, half size ${at(head.halfSize)}, crown ${at(head.crown)}; world.men.Sal.head ${slice ? at(slice) : "none"}, ${slice ? mm(slice, head.middle).toFixed(0) : "-"} mm from the drawn middle`);
    n.leadRight(head.crown, 50, 40);
    const got = n.play(2 * 50 + 40 + 120);
    const told = `the right wrist led to the drawn crown ${at(head.crown)}: its nearest to the drawn skin in the lead ${got.nearestMm.toFixed(0)} mm; held back by Sal (blockedBy.man) on ${got.heldBack} ticks; the shop said: ${got.said.map((s) => `${s.event} on tick ${s.tick}, the hand ${s.mm.toFixed(0)} mm from the drawn skin`).join("; ") || "nothing"}`;
    console.log(`MEASURED ${set}: ${told}`);
    expect(got.said.map((s) => s.event), told).toEqual(["hands.head.sal"]);
    expect(got.said[0]!.mm, told).toBeLessThanOrEqual(SAID_WITHIN_M * 1000);
  });
});
