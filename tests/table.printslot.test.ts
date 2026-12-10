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
