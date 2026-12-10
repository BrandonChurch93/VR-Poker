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
import { describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3 } from "../src/core/world";
import { REST_CLEAR_M, TABLE, footprintOf, gapBetween, kindOf, makeThing, system, thingById } from "../src/scenes/table";
import { landingQ } from "../src/scenes/table/landing";
import { qTurn, qUnit } from "../src/scenes/table/kinds";
import { startNight } from "../src/capture/worldtake";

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

// THE CAMERA NOT AT REST ON H, A HAND ON THE PRINT, A WORLD COPIED BEFORE H (the lead's B5655 (1), Dec 9, 2026:
// cases B as B2, H, E, J and G of the words file; the bars as words in
// stills/table_builder_twenty/b5655.print.bars.words.txt, commit 06dd8af1, P4, P6, P7 and P8).
//
//   B2 and H: "the print rides the camera where the paper stood until a hand takes it or the camera lies at rest on
//   the table, then as A."
//
// The camera is moved by hand here, as the hands move a held thing: its place and turn are written before the
// table's step of each tick, and the print is read after that step against the camera as it then stands.
describe("the print on H out of a camera that is not at rest on the table", () => {
  /** The print against where the paper stood by the camera's WHOLE turn: the near short edge's middle from the slot's middle, the flat face off the camera's own flat, the long side off the camera's own +z. */
  const whole = (camera: Thing, print: Thing) => {
    const q = qUnit(camera.q);
    const turned = qTurn(q, SLOT);
    const slot: Vec3 = [camera.p[0] + turned[0], camera.p[1] + turned[1], camera.p[2] + turned[2]];
    const half = kindOf("print").size[2] / 2;
    const pq = qUnit(print.q);
    const own = qTurn(pq, [0, 0, 1]);
    const ends = [1, -1].map((s) => [print.p[0] + own[0] * s * half, print.p[1] + own[1] * s * half, print.p[2] + own[2] * s * half]);
    const far = ends.map((e) => Math.hypot(e[0] - slot[0], e[1] - slot[1], e[2] - slot[2]));
    const near = far[0] <= far[1] ? 0 : 1;
    const out = qTurn(q, [0, 0, 1]);
    const way = [0, 1, 2].map((k) => (ends[1 - near][k] - ends[near][k]) / (2 * half));
    const up = qTurn(pq, [0, 1, 0]);
    const cameraUp = qTurn(q, [0, 1, 0]);
    const degrees = (cos: number): number => (Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI;
    return { off: far[near], flat: degrees(Math.abs(up[0] * cameraUp[0] + up[1] * cameraUp[1] + up[2] * cameraUp[2])), long: degrees(way[0] * out[0] + way[1] * out[1] + way[2] * out[2]) };
  };
  /** The camera in a hand on tick `k` of its holding: 200 mm over the felt, going 1 mm a tick, turned about an axis that is neither upright nor level. */
  const held = (camera: Thing, k: number): void => {
    camera.heldBy = "right";
    camera.where = "hand";
    camera.asleep = false;
    camera.p = [0.1 + 0.001 * k, TABLE.feltY + 0.2, 0.05 + 0.0005 * k];
    const angle = ((25 + 0.3 * k) * Math.PI) / 180;
    const s = Math.sin(angle / 2);
    camera.q = [0.6 * s, 0.48 * s, 0.64 * s, Math.cos(angle / 2)];
  };
  const stepsOf = (n: ReturnType<typeof night>, ticks: number): number[] => {
    const out: number[] = [];
    let last = thingById(n.world.things, "made.1")!.p.slice();
    for (let i = 0; i < ticks; i++) {
      n.step(1);
      const t = thingById(n.world.things, "made.1")!;
      out.push(Math.hypot(t.p[0] - last[0], t.p[1] - last[1], t.p[2] - last[2]));
      last = t.p.slice();
    }
    return out;
  };
  const clearOf = (n: ReturnType<typeof night>, t: Thing): number =>
    Math.min(...n.world.things.list.filter((g) => g !== t && g.where === "table" && g.heldBy === null).map((g) => gapBetween(footprintOf(t), footprintOf(g))));

  it("a camera in the player's hand from before T, turned and moving: the print is in the room first on H, where the paper stood by the camera's whole turn, and there on each of 40 ticks after as the camera then stands; the camera laid at rest on the felt, the print goes to a free place with no step over 60 mm, its last step not its largest, and lies 3 mm or more clear of every thing", () => {
    const n = night();
    n.step(3);
    const camera = n.camera("bought.1", 0.2, 0.1, 0);
    n.step(30);
    let k = 0;
    held(camera, k++);
    n.world.shop.made = [{ id: "made.1", kind: "print", count: 1, from: "bought.1" }];
    let early = 0;
    for (let i = 0; i < OUT_TICKS; i++) { if (i > 0) held(camera, k++); n.step(1); if (inRoom(thingById(n.world.things, "made.1"))) early++; }
    // Tick H, and 40 ticks on in the hand.
    const worst = { off: 0, flat: 0, long: 0 };
    let rode = 0;
    for (let i = 0; i <= 40; i++) {
      held(camera, k++);
      n.step(1);
      const print = thingById(n.world.things, "made.1");
      if (!inRoom(print)) continue;
      rode++;
      const read = whole(camera, print);
      worst.off = Math.max(worst.off, read.off);
      worst.flat = Math.max(worst.flat, read.flat);
      worst.long = Math.max(worst.long, read.long);
    }
    console.log(`MEASURED, a camera in the player's hand from T, turned and moving: the print in the room on ${early} of the ${OUT_TICKS} ticks T to H - 1, and on ${rode} of the 41 ticks H to H + 40; over those the middle of its near short edge at the most ${(worst.off * 1000).toFixed(2)} mm from the slot's middle, ${worst.flat.toFixed(2)} degrees off the camera's flat, its long side ${worst.long.toFixed(2)} degrees off the camera's +z`);
    expect(early).toBe(0);
    expect(rode).toBe(41);
    expect(worst.off).toBeLessThanOrEqual(0.001);
    expect(worst.flat).toBeLessThanOrEqual(0.5);
    expect(worst.long).toBeLessThanOrEqual(0.5);
    // The hand lays the camera on the felt: it lies at rest there from the tick after.
    camera.heldBy = null;
    camera.where = "table";
    camera.asleep = true;
    camera.v = [0, 0, 0];
    camera.w = [0, 0, 0];
    camera.p = [0.2, TABLE.feltY + kindOf("camera").size[1] / 2, 0.1];
    camera.q = landingQ(0);
    n.step(1);
    const print = thingById(n.world.things, "made.1")!;
    const laid = whole(camera, print);
    const cameraAt = camera.p.slice();
    const moved = stepsOf(n, 240).filter((d) => d > 1e-9);
    const clear = clearOf(n, print);
    console.log(`MEASURED, the camera laid on the felt: on that tick the print's near short edge ${(laid.off * 1000).toFixed(2)} mm from the slot's middle; in the 240 ticks after the print moved on ${moved.length}, the first step ${((moved[0] ?? 0) * 1000).toFixed(2)} mm, the longest ${(Math.max(0, ...moved) * 1000).toFixed(2)} mm, the last ${((moved[moved.length - 1] ?? 0) * 1000).toFixed(2)} mm; then it is ${print.where}, held by ${print.heldBy}, at rest ${print.asleep}, on a way ${Boolean(print.data?.path)}, ${(clear * 1000).toFixed(2)} mm from the nearest thing on the table; the camera has moved ${(Math.hypot(camera.p[0] - cameraAt[0], camera.p[1] - cameraAt[1], camera.p[2] - cameraAt[2]) * 1000).toFixed(4)} mm`);
    expect(laid.off).toBeLessThanOrEqual(0.001);
    expect(moved.length).toBeGreaterThanOrEqual(2);
    expect(Math.max(...moved)).toBeLessThanOrEqual(0.06 + 1e-9);
    expect(moved[moved.length - 1]).toBeLessThan(Math.max(...moved));
    expect(print.where).toBe("table");
    expect(print.heldBy).toBe(null);
    expect(Boolean(print.data?.path)).toBe(false);
    expect(print.asleep).toBe(true);
    expect(clear).toBeGreaterThanOrEqual(REST_CLEAR_M - 1e-9);
    expect(Math.hypot(camera.p[0] - cameraAt[0], camera.p[1] - cameraAt[1], camera.p[2] - cameraAt[2])).toBeLessThan(1e-6);
  });

  it("a hand takes the print while it rides a held camera: the print is the hand's from that tick, and the table moves it on none of 30 ticks after, the camera going on", () => {
    const n = night();
    n.step(3);
    const camera = n.camera("bought.1", 0.2, 0.1, 0);
    n.step(30);
    let k = 0;
    held(camera, k++);
    n.world.shop.made = [{ id: "made.1", kind: "print", count: 1, from: "bought.1" }];
    for (let i = 0; i <= OUT_TICKS + 3; i++) { if (i > 0) held(camera, k++); n.step(1); }
    const print = thingById(n.world.things, "made.1");
    const rides = inRoom(print) ? whole(camera, print).off : Number.NaN;
    expect(rides, "the print rides the camera 3 ticks after H: its near short edge from the slot's middle, in metres").toBeLessThanOrEqual(0.001);
    // The other hand has it.
    print!.heldBy = "left";
    print!.where = "hand";
    print!.p = [-0.1, TABLE.feltY + 0.25, 0.2];
    print!.q = landingQ(0.4);
    const at = [...print!.p, ...print!.q];
    let movedOn = 0;
    for (let i = 0; i < 30; i++) {
      held(camera, k++);
      n.step(1);
      if ([...print!.p, ...print!.q].some((v, j) => v !== at[j]) || print!.heldBy !== "left" || print!.where !== "hand") movedOn++;
    }
    console.log(`MEASURED, the print taken by the left hand 3 ticks after H while it rode a held camera: the table moved it or took it from the hand on ${movedOn} of 30 ticks after`);
    expect(movedOn).toBe(0);
  });

  it("a hand takes the print on its way from a camera at rest on the felt: it is on its way on that tick, and the table moves it on none of 30 ticks after", () => {
    const n = night();
    n.step(3);
    const camera = n.camera("bought.1", 0.2, 0.1, 0);
    n.step(30);
    n.world.shop.made = [{ id: "made.1", kind: "print", count: 1, from: "bought.1" }];
    n.step(OUT_TICKS + 1);
    const print = thingById(n.world.things, "made.1");
    const onH = inRoom(print) ? whole(camera, print).off : Number.NaN;
    expect(onH, "the print is in the room on H where the paper stood: its near short edge from the slot's middle, in metres").toBeLessThanOrEqual(0.001);
    const before = print!.p.slice();
    n.step(2);
    const going = Math.hypot(print!.p[0] - before[0], print!.p[1] - before[1], print!.p[2] - before[2]);
    expect(going, "the print has left where the paper stood 2 ticks after H: it is on its way").toBeGreaterThan(1e-6);
    print!.heldBy = "left";
    print!.where = "hand";
    print!.p = [-0.1, TABLE.feltY + 0.25, 0.2];
    print!.q = landingQ(0.4);
    const at = [...print!.p, ...print!.q];
    let movedOn = 0;
    for (let i = 0; i < 30; i++) {
      n.step(1);
      if ([...print!.p, ...print!.q].some((v, j) => v !== at[j]) || print!.heldBy !== "left" || print!.where !== "hand") movedOn++;
    }
    console.log(`MEASURED, the print taken by the left hand 2 ticks after H on its way (${(going * 1000).toFixed(2)} mm gone): the table moved it or took it from the hand on ${movedOn} of 30 ticks after`);
    expect(movedOn).toBe(0);
  });

  it("a world copied whole 20 ticks after T and stepped on by a table that never saw T gives the print first on H, at the same place and turn to the last bit, and the same 180 ticks after", async () => {
    const n = night();
    n.step(3);
    n.camera("bought.1", 0.2, 0.1, 90);
    n.step(30);
    n.world.shop.made = [{ id: "made.1", kind: "print", count: 1, from: "bought.1" }];
    n.step(21);
    const tick = n.world.tick + 1;
    const copy = structuredClone(n.world);
    const seenAtCopy = inRoom(thingById(n.world.things, "made.1"));
    // The table's module loaded anew: nothing it keeps outside the world has seen T.
    vi.resetModules();
    const fresh = await import("../src/scenes/table");
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    const stepCopy = (at: number) => { copy.tick = at; fresh.system.step(copy, stillInputs(at, config), at, ctx); copy.shop.gone = []; copy.shop.made = []; };
    const read = (t: Thing | undefined) => (inRoom(t) ? [...t.p, ...t.q] : null);
    const first = { own: -1, copy: -1 };
    let onH: { own: number[] | null; copy: number[] | null } = { own: null, copy: null };
    for (let i = 21; i <= OUT_TICKS + 180; i++) {
      n.step(1);
      stepCopy(tick + i - 21);
      const a = read(thingById(n.world.things, "made.1"));
      const b = read(fresh.thingById(copy.things, "made.1"));
      if (a && first.own < 0) first.own = i;
      if (b && first.copy < 0) first.copy = i;
      if (i === OUT_TICKS) onH = { own: a, copy: b };
    }
    const end = { own: read(thingById(n.world.things, "made.1")), copy: read(fresh.thingById(copy.things, "made.1")) };
    console.log(`MEASURED, a world copied 20 ticks after T: the print in the room at the copy ${seenAtCopy}; first in the room ${first.own} ticks after T in the world not copied and ${first.copy} in the copy (config.shop.printOutTicks ${OUT_TICKS}); on H the same place and turn to the last bit ${JSON.stringify(onH.own) === JSON.stringify(onH.copy)}; 180 ticks after H ${JSON.stringify(end.own) === JSON.stringify(end.copy)}`);
    expect(seenAtCopy).toBe(false);
    expect(first.own).toBe(OUT_TICKS);
    expect(first.copy).toBe(OUT_TICKS);
    expect(onH.own).not.toBeNull();
    expect(onH.copy).toEqual(onH.own);
    expect(end.copy).toEqual(end.own);
  });

  it("no second print is named before the first is out: config.shop.cameraRechargeSeconds in ticks is more than config.shop.printOutTicks", () => {
    expect(Number(config.shop.cameraRechargeSeconds) * clock.tickHz).toBeGreaterThan(OUT_TICKS);
  });
});

// THE PRINT'S WAY IN A PLAYED NIGHT (the lead's B5686 (2), Dec 9, 2026; bar P11 of
// stills/table_builder_twenty/b5655.print.bars.words.txt, written before this row). MEASURED by tool before the
// row on c6fa7092: the camera lies at (210, 140) mm with its slot toward +x; the way the build sends the print
// is flat on the felt, 334.1 mm, and its outline goes over the whiskey bottle on 65 ticks, the camera on 105 and
// 14 of Donnie's stacks. The bar: on no tick of the way is the print's outline, seen from above, over a thing
// whose top stands higher than the print's underside.
describe("the print's way in a played night", () => {
  const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
  /** A step, a gap or a height under this is none. */
  const EPS_M = 0.000001;
  it("night.later, a camera bought on tick 30, a snap on tick 600: on no tick from the first the print moves off where the paper stood to the tick it lies at rest is its outline, seen from above, over a thing on the table whose top stands higher than its underside", () => {
    const play = startNight({ preset: "night.later", script: [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: 600, presses: [SNAP] }] });
    const w = play.engine.world;
    const half = (t: Thing) => kindOf(t.kind).size[1] / 2;
    let print: Thing | undefined;
    let camera: Thing | undefined;
    let first = -1, moved = -1, rest = -1, clearOfCamera = false, length = 0;
    let was: Vec3 | null = null;
    const over = new Map<string, { ticks: number; most: number }>();
    const onH: string[] = [];
    const read = (into: (id: string, by: number) => void, countCamera: boolean) => {
      const under = print!.p[1] - half(print!);
      const own = footprintOf(print!);
      for (const g of w.things.list) {
        if (!g || g === print || g.where !== "table" || g.heldBy !== null) continue;
        if (g === camera && !countCamera) continue;
        const by = g.p[1] + half(g) - under;
        if (by <= EPS_M) continue;
        if (gapBetween(own, footprintOf(g)) > EPS_M) continue;
        into(g.id, by);
      }
    };
    for (let i = 0; i < 1600 && rest < 0; i++) {
      play.engine.step(1);
      if (!print) print = w.things.list.find((t) => t && t.kind === "print" && typeof t.data?.made === "string");
      if (!print || print.where === "away") continue;
      if (first < 0) {
        first = w.tick;
        camera = thingById(w.things, String(print.data.from));
        was = [print.p[0], print.p[1], print.p[2]];
        read((id, by) => onH.push(`${id} ${(by * 1000).toFixed(1)} mm`), false);
        continue;
      }
      const step = Math.hypot(print.p[0] - was![0], print.p[1] - was![1], print.p[2] - was![2]);
      was = [print.p[0], print.p[1], print.p[2]];
      if (moved < 0 && step > EPS_M) moved = w.tick;
      if (moved < 0) continue;
      length += step;
      if (!clearOfCamera && camera && gapBetween(footprintOf(print), footprintOf(camera)) > EPS_M) clearOfCamera = true;
      read((id, by) => {
        const e = over.get(id) ?? { ticks: 0, most: 0 };
        over.set(id, { ticks: e.ticks + 1, most: Math.max(e.most, by) });
      }, clearOfCamera);
      if (print.where === "table" && print.heldBy === null && print.data.path !== true && step <= EPS_M) rest = w.tick;
    }
    const ticksOver = [...over.values()].reduce((n, e) => Math.max(n, e.ticks), 0);
    console.log(`PRINTWAY night.later, snap 600: the print in the room first on tick ${first}; it moves first on ${moved} and lies at rest on ${rest}; the way ${(length * 1000).toFixed(1)} mm; things on the table its outline was over with a top higher than its underside: ${over.size}${over.size ? ` (${[...over.entries()].map(([id, e]) => `${id} on ${e.ticks} ticks, ${(e.most * 1000).toFixed(1)} mm at the most`).join("; ")})` : ""}. Printed, no bar: on tick ${first} itself, the paper standing where it stood, it is over ${onH.length ? onH.join("; ") : "nothing"} (the camera's place's, B5686 (1))`);
    expect(first, "the print came into the room").toBeGreaterThan(600);
    expect(moved, "the print moved off where the paper stood").toBeGreaterThan(first);
    expect(rest, "the print came to rest").toBeGreaterThan(moved);
    expect([...over.keys()], "things the print's outline was over on its way, their tops higher than its underside").toEqual([]);
    expect(ticksOver).toBe(0);
  });
});
