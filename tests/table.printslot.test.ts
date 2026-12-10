// THE PRINT LEAVES THE CAMERA BY ITS SLOT (the lead's B5517 and B5578 (6), Dec 9, 2026; the shop's builder's read
// of 7:45 PM MT on his scratch merge 03a3a855: `makeMade` in src/scenes/table/bought.ts took the print's side from
// the longest side of the camera's box, which is x since the box is 120 by 95 by 93.95 mm, so the print was made
// off the camera's end and not off the face its slot is in; tests/table.made's row read 0.1 against 0.1 there).
//
// The slot's middle is ONE place, config.shop.cameraSlotM, in the camera thing's own space, written by the shop's
// builder. No number of the slot is written here: every row reads it from the config.
//
// THE READ. The table alone on the set table (system.init), the shop's slice written by hand as in
// tests/table.made. A bought camera is laid on the felt in a turn about the upright, a print is named out of it,
// and the print is read on the first tick it is in the room, against the camera as it stands on that tick.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3 } from "../src/core/world";
import { TABLE, kindOf, makeThing, system, thingById } from "../src/scenes/table";
import { landingQ } from "../src/scenes/table/landing";
import { qTurn, qUnit } from "../src/scenes/table/kinds";

const clock = clockNumbers();
const SLOT: Vec3 = [Number(config.shop.cameraSlotM[0]), Number(config.shop.cameraSlotM[1]), Number(config.shop.cameraSlotM[2])];
const OUT_TICKS = Math.floor(Number(config.shop.printOutTicks));

/** A night at the table whose shop is written by hand. What is written in `made` and `gone` lasts one tick, as the shop's does. */
const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); world.shop.gone = []; world.shop.made = []; } };
  /** A bought camera lying on the felt, turned `degrees` about the upright. */
  const camera = (id: string, x: number, z: number, degrees: number): Thing =>
    makeThing(world.things, "camera", [x, TABLE.feltY + kindOf("camera").size[1] / 2, z], { id, q: landingQ((degrees * Math.PI) / 180), owner: "You", data: { bought: id, item: "camera" } });
  return { world, step, camera };
};
const inRoom = (t: Thing | undefined): t is Thing => Boolean(t) && t!.where !== "away";

/** The print named out of a camera turned `degrees`, on the first tick it is in the room; and how many ticks after the naming that is. */
const firstSeen = (degrees: number) => {
  const n = night();
  n.step(3);
  const camera = n.camera("bought.1", 0.2, 0.1, degrees);
  n.step(30);
  n.world.shop.made = [{ id: "made.1", kind: "print", count: 1, from: "bought.1" }];
  let after = -1;
  for (let i = 0; i <= OUT_TICKS + 2 && after < 0; i++) {
    n.step(1);
    if (inRoom(thingById(n.world.things, "made.1"))) after = i;
  }
  return { n, camera, print: thingById(n.world.things, "made.1"), after };
};

describe("the print leaves the camera by its slot", () => {
  it("config.shop.cameraSlotM is three numbers of metres with a flat way, and config.shop.printOutTicks is a whole number of ticks, at least 1", () => {
    expect(SLOT.every(Number.isFinite), JSON.stringify(config.shop.cameraSlotM)).toBe(true);
    expect(Math.hypot(SLOT[0], SLOT[2])).toBeGreaterThan(0.001);
    expect(OUT_TICKS).toBeGreaterThanOrEqual(1);
  });

  it.each([0, 90, 180, 270])("a camera turned %i degrees: on the first tick the print is in the room, seen from above its middle lies off the camera on the side the slot is in, no more than 1.0 mm to the side of the slot's middle", (degrees) => {
    const { camera, print, after } = firstSeen(degrees);
    expect(after, "the print is in the room within config.shop.printOutTicks + 2 ticks of its naming").toBeGreaterThanOrEqual(0);
    if (!inRoom(print)) return;
    const q = qUnit(camera.q);
    // The slot's middle in the room, and the flat way from the camera's middle to it, as the camera stands.
    const turned = qTurn(q, SLOT);
    const slot: Vec3 = [camera.p[0] + turned[0], camera.p[1] + turned[1], camera.p[2] + turned[2]];
    const flat = qTurn(q, [SLOT[0], 0, SLOT[2]]);
    const length = Math.hypot(flat[0], flat[2]);
    const way = [flat[0] / length, flat[2] / length];
    const d = [print.p[0] - slot[0], print.p[2] - slot[2]];
    const along = d[0] * way[0] + d[1] * way[1];
    const side = d[0] * way[1] - d[1] * way[0];
    console.log(`MEASURED, a camera turned ${degrees} degrees at (${(camera.p[0] * 1000).toFixed(2)}, ${(camera.p[2] * 1000).toFixed(2)}) mm: the print is in the room ${after} tick(s) after its naming; from the slot's middle, seen from above, its middle is ${(along * 1000).toFixed(2)} mm out along the slot's way and ${(side * 1000).toFixed(2)} mm to the side; ${((print.p[1] - slot[1]) * 1000).toFixed(2)} mm over the slot's middle`);
    expect(along).toBeGreaterThan(0);
    expect(Math.abs(side)).toBeLessThanOrEqual(0.001);
  });
});

// THE SLOT'S OWN ROW (the lead's B5491 (3), B5515 and B5517, Dec 9, 2026; held in the same words in
// tests/shop.slotpaper and src/shop/slotpaper.ts, whose half is the paper):
//
//   "On the tick H that the table names, the paper is the print's whole length (107 mm) out; from H the shop draws
//    no paper and the table's print is in the room where the paper stood: the middle of its short edge nearest the
//    camera on the middle of the slot, no more than 1.0 mm off, the print level and along the camera's +z as the
//    camera stood on tick H."
//   "H less T is ONE number in config.shop: 60 ticks stands as its first value."
//   "A camera that is away on tick H: no print is made on H; the paper stays with the camera, whole out; the print
//    is made on the first tick the camera is no longer away, at the slot's place as the camera stands then; never,
//    if the camera does not come back."
//
// T is the tick the shop names the print in world.shop.made. The camera lies on the felt, turned about the upright.
describe("the print is made on tick H where the paper stood", () => {
  /** The print against the slot as the camera stands: how far the middle of its short edge nearest the camera is from the slot's middle, how far off level it is, and how far its long side is off the camera's +z, seen from above. */
  const against = (camera: Thing, print: Thing) => {
    const q = qUnit(camera.q);
    const turned = qTurn(q, SLOT);
    const slot: Vec3 = [camera.p[0] + turned[0], camera.p[1] + turned[1], camera.p[2] + turned[2]];
    const long = kindOf("print").size[2];
    const pq = qUnit(print.q);
    const own = qTurn(pq, [0, 0, 1]);
    const ends: Vec3[] = [1, -1].map((s) => [print.p[0] + own[0] * s * long / 2, print.p[1] + own[1] * s * long / 2, print.p[2] + own[2] * s * long / 2] as Vec3);
    const off = Math.min(...ends.map((e) => Math.hypot(e[0] - slot[0], e[1] - slot[1], e[2] - slot[2])));
    const up = qTurn(pq, [0, 1, 0]);
    const out = qTurn(q, [0, 0, 1]);
    // The far end is the one out along the camera's +z from the near one.
    const near = ends[0][0] * out[0] + ends[0][2] * out[2] < ends[1][0] * out[0] + ends[1][2] * out[2] ? 0 : 1;
    const way = [ends[1 - near][0] - ends[near][0], ends[1 - near][2] - ends[near][2]];
    const turn = Math.abs(Math.atan2(way[0] * out[2] - way[1] * out[0], way[0] * out[0] + way[1] * out[2])) * 180 / Math.PI;
    return { off, tilt: Math.acos(Math.min(1, Math.abs(up[1]))) * 180 / Math.PI, turn };
  };

  it.each([0, 90, 180, 270])("a camera turned %i degrees: the print is in the room first on tick T + config.shop.printOutTicks, on no tick before; there the middle of its short edge nearest the camera is no more than 1.0 mm from the slot's middle, and the print is level and along the camera's +z", (degrees) => {
    const { camera, print, after } = firstSeen(degrees);
    const read = inRoom(print) ? against(camera, print) : null;
    console.log(`MEASURED, a camera turned ${degrees} degrees: the print is in the room first ${after} tick(s) after T (config.shop.printOutTicks ${OUT_TICKS})${read ? `; the middle of its near short edge ${(read.off * 1000).toFixed(2)} mm from the slot's middle; ${read.tilt.toFixed(2)} degrees off level; its long side ${read.turn.toFixed(2)} degrees off the camera's +z` : ""}`);
    expect(after).toBe(OUT_TICKS);
    expect(read).not.toBeNull();
    expect(read!.off).toBeLessThanOrEqual(0.001);
    expect(read!.tilt).toBeLessThanOrEqual(0.5);
    expect(read!.turn).toBeLessThanOrEqual(0.5);
  });

  it("a camera that is away on tick H: no print on H nor on any tick it is away; the print is in the room on the first tick the camera is no longer away, at the slot's place as the camera stands then", () => {
    const n = night();
    n.step(3);
    const camera = n.camera("bought.1", 0.2, 0.1, 0);
    n.step(30);
    n.world.shop.made = [{ id: "made.1", kind: "print", count: 1, from: "bought.1" }];
    n.step(OUT_TICKS - 10);
    const seenEarly = inRoom(thingById(n.world.things, "made.1"));
    camera.where = "away";
    let whileAway = 0;
    for (let i = 0; i < 100; i++) { n.step(1); if (inRoom(thingById(n.world.things, "made.1"))) whileAway++; }
    // Back, a quarter turn on and 50 mm along.
    camera.where = "table";
    camera.p = [0.25, camera.p[1], 0.1];
    camera.q = landingQ(Math.PI / 2);
    n.step(1);
    const print = thingById(n.world.things, "made.1");
    const read = inRoom(print) ? against(camera, print) : null;
    console.log(`MEASURED, a camera away from 10 ticks before H for 100 ticks: the print in the room before it went ${seenEarly}; on ${whileAway} of the 100 ticks it was away; on the first tick it is back ${inRoom(print)}${read ? `, the middle of its near short edge ${(read.off * 1000).toFixed(2)} mm from the slot's middle as the camera stands then` : ""}`);
    expect(seenEarly).toBe(false);
    expect(whileAway).toBe(0);
    expect(read).not.toBeNull();
    expect(read!.off).toBeLessThanOrEqual(0.001);
  });

  it("a camera that does not come back: no print, on any of 600 ticks after H", () => {
    const n = night();
    n.step(3);
    const camera = n.camera("bought.1", 0.2, 0.1, 0);
    n.step(30);
    n.world.shop.made = [{ id: "made.1", kind: "print", count: 1, from: "bought.1" }];
    n.step(OUT_TICKS - 10);
    const seenEarly = inRoom(thingById(n.world.things, "made.1"));
    camera.where = "away";
    let seen = 0;
    for (let i = 0; i < 610; i++) { n.step(1); if (inRoom(thingById(n.world.things, "made.1"))) seen++; }
    console.log(`MEASURED, a camera away from 10 ticks before H and not back: the print in the room before it went ${seenEarly}; on ${seen} of 610 ticks after`);
    expect(seenEarly).toBe(false);
    expect(seen).toBe(0);
  });
});
