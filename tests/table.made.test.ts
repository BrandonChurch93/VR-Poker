// What a use of a bought thing makes (rulings B367, 4 and B380, 7): the shop names it for one tick in
// world.shop.made and the table makes the things (src/scenes/table/bought.ts, `makeMade`). The shop's slice
// is written here by hand, as the shop's engine writes it; the last test plays the shop's own engine.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { MADE, REST_CLEAR_M, TABLE, footprintOf, gapBetween, kindOf, madeIds, makeThing, qTurn, qUnit, system, thingById } from "../src/scenes/table";
import { STEPS } from "../src/scenes/table/handsteps";
import { radiusOf } from "../src/scenes/table/things";

const clock = clockNumbers();

/** A night at the table whose shop is written by hand. What is written in `made` and `gone` lasts one tick, as the shop's does. */
const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); world.shop.gone = []; world.shop.made = []; } };
  /** A bought thing lying at rest on the felt, as a serve leaves it. */
  const lay = (id: string, kind: string, x: number, z: number): Thing => {
    const t = makeThing(world.things, kind, [x, TABLE.feltY + kindOf(kind).size[1] / 2, z], { id, owner: "You", data: { bought: id, item: kind } });
    return t;
  };
  return { world, step, lay, tick: () => tick };
};
const madeBy = (world: World, id: string): Thing[] => world.things.list.filter((t) => t.data?.made === id);
const seen = (t: Thing): boolean => t.where !== "away";
/** H less T: the shop's one number. */
const OUT_TICKS = Math.floor(Number(config.shop.printOutTicks));
/**
 * The print against where the paper stood as the camera stands (config.shop.cameraSlotM, the shop's one place):
 * how far the middle of its short edge nearest the slot is from the slot's middle, how far its flat face is off
 * the camera's own flat, and how far its long side is off the camera's own +z, by the camera's whole turn.
 */
const againstSlot = (camera: Thing, print: Thing): { off: number; flat: number; long: number } => {
  const q = qUnit(camera.q);
  const at = config.shop.cameraSlotM;
  const turned = qTurn(q, [Number(at[0]), Number(at[1]), Number(at[2])]);
  const slot = [camera.p[0] + turned[0], camera.p[1] + turned[1], camera.p[2] + turned[2]];
  const half = kindOf("print").size[2] / 2;
  const pq = qUnit(print.q);
  const own = qTurn(pq, [0, 0, 1]);
  const ends = [1, -1].map((s) => [print.p[0] + own[0] * s * half, print.p[1] + own[1] * s * half, print.p[2] + own[2] * s * half]);
  const far = ends.map((e) => Math.hypot(e[0] - slot[0], e[1] - slot[1], e[2] - slot[2]));
  const near = far[0] <= far[1] ? 0 : 1;
  const out = qTurn(q, [0, 0, 1]);
  const way = [ends[1 - near][0] - ends[near][0], ends[1 - near][1] - ends[near][1], ends[1 - near][2] - ends[near][2]].map((d) => d / (2 * half));
  const up = qTurn(pq, [0, 1, 0]);
  const cameraUp = qTurn(q, [0, 1, 0]);
  const degrees = (cos: number): number => (Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI;
  return { off: far[near], flat: degrees(Math.abs(up[0] * cameraUp[0] + up[1] * cameraUp[1] + up[2] * cameraUp[2])), long: degrees(way[0] * out[0] + way[1] * out[1] + way[2] * out[2]) };
};

describe("what a use of a bought thing makes", () => {
  it("the things of one row are named from its one name", () => {
    expect(madeIds("made.4", 1)).toEqual(["made.4"]);
    expect(madeIds("made.4", 3)).toEqual(["made.4", "made.4.2", "made.4.3"]);
  });

  it("a roll cracked on the felt: nine loose quarters where the roll lay, the player's, and the roll gone on the same tick", () => {
    const n = night();
    n.step(3);
    const roll = n.lay("bought.1", "quarters", 0.2, 0.1);
    n.step(30);
    const at = [roll.p[0], roll.p[1], roll.p[2]];
    const before = n.world.things.list.length;
    n.world.shop.made = [{ id: "made.1", kind: "quarter", count: 9, from: "bought.1" }];
    n.world.shop.gone = ["bought.1"];
    n.step(1);
    const made = madeBy(n.world, "made.1");
    expect(made.map((t) => t.id)).toEqual(madeIds("made.1", 9));
    expect(n.world.things.list.length).toBe(before + 9);
    for (const t of made) {
      expect(t.kind).toBe("quarter");
      expect(t.owner).toBe("You");
      expect(t.data.from).toBe("bought.1");
      expect(t.heldBy).toBe(null);
      expect(seen(t)).toBe(true);
    }
    expect(roll.where).toBe("away");
    // Nothing more is made on the ticks after: the row lasted one tick.
    n.step(180);
    expect(madeBy(n.world, "made.1")).toHaveLength(9);
    // MEASURED three seconds on: where the nine lie.
    const far = made.map((t) => Math.hypot(t.p[0] - at[0], t.p[2] - at[2]));
    const low = Math.min(...made.map((t) => t.p[1] - kindOf("quarter").size[1] / 2));
    const high = Math.max(...made.map((t) => t.p[1] + kindOf("quarter").size[1] / 2));
    const asleep = made.filter((t) => t.asleep).length;
    let least = Infinity;
    for (let a = 0; a < made.length; a++) for (let b = a + 1; b < made.length; b++) if (Math.abs(made[a].p[1] - made[b].p[1]) < kindOf("quarter").size[1] * 0.5) least = Math.min(least, gapBetween(footprintOf(made[a]), footprintOf(made[b])));
    console.log(`MEASURED, nine quarters out of a roll on the felt, 180 ticks on: ${asleep} of 9 at rest; from the roll's middle ${Math.min(...far).toFixed(3)} to ${Math.max(...far).toFixed(3)} m; undersides from ${(low - TABLE.feltY).toFixed(4)} m over the felt, tops to ${(high - TABLE.feltY).toFixed(4)} m; the least gap between two at one height ${least.toFixed(4)} m`);
    for (const t of made) {
      expect(t.p.every(Number.isFinite)).toBe(true);
      expect(seen(t)).toBe(true);
      // On the table still, near where the roll lay, none under the felt.
      expect(Math.hypot(t.p[0] - at[0], t.p[2] - at[2])).toBeLessThan(0.15);
      expect(t.p[1] - kindOf("quarter").size[1] / 2).toBeGreaterThan(TABLE.feltY - 1e-6);
    }
    expect(asleep).toBe(9);
  });

  it("a roll cracked in the player's hand is used up out of the hand, and the quarters are made where the hand is", () => {
    const n = night();
    n.step(3);
    const roll = n.lay("bought.1", "quarters", 0.2, 0.1);
    n.step(10);
    // As the things' step leaves a thing a hand holds: over the table, in the right hand.
    roll.heldBy = "right";
    roll.where = "hand";
    roll.p = [0.15, TABLE.feltY + 0.25, 0.35];
    n.world.shop.made = [{ id: "made.1", kind: "quarter", count: 9, from: "bought.1" }];
    n.world.shop.gone = ["bought.1"];
    n.step(1);
    expect(roll.where).toBe("away");
    expect(roll.heldBy).toBe(null);
    const made = madeBy(n.world, "made.1");
    expect(made).toHaveLength(9);
    for (const t of made) expect(Math.hypot(t.p[0] - 0.15, t.p[2] - 0.35)).toBeLessThan(0.05);
    // And an order the shop's rule sends away while a hand holds it stays in the hand, as before.
    const glass = n.lay("bought.2", "glass", -0.2, 0.1);
    glass.heldBy = "left";
    glass.where = "hand";
    n.world.shop.gone = ["bought.2"];
    n.step(1);
    expect(glass.where).toBe("hand");
    expect(glass.heldBy).toBe("left");
  });

  // THE PRINT'S HALF, REWRITTEN TO H (the lead's B5655 (1), Dec 9, 2026; the bars as words in
  // stills/table_builder_twenty/b5655.print.bars.words.txt, commit 06dd8af1, P1 to P3). Withdrawn by that word and
  // by nothing else: the print within 5 mm of the camera's middle height, 5 mm (MADE.besideM) or more clear of the
  // camera's outline and under 40 mm from it, nearer the player, and read 1 tick after its naming. The cracker's
  // half stands whole.
  it("one cracker off the string is made beside the string on the tick it is named; a print out of the camera is in the room first on tick H = T + config.shop.printOutTicks, where the paper stood, and goes from there to a free place; the camera and the string stay where they are", () => {
    const n = night();
    n.step(3);
    const camera = n.lay("bought.1", "camera", 0.2, 0.1);
    const string = n.lay("bought.2", "firecrackers", -0.2, 0.1);
    n.step(30);
    // The camera is read from before T: it moves on no tick from the naming on.
    const cameraAt = [camera.p[0], camera.p[2]];
    n.world.shop.made = [{ id: "made.1", kind: "print", count: 1, from: "bought.1" }, { id: "made.2", kind: "firecracker", count: 1, from: "bought.2" }];
    // Tick T.
    n.step(1);
    // The string is read from after T, as this row has read it since it was written.
    const stringAt = [string.p[0], string.p[2]];
    const cracker = thingById(n.world.things, "made.2")!;
    expect(cracker.kind).toBe("firecracker");
    // The cracker is made beside what it came out of, off its end nearer the player, clear of its outline, and not in it.
    {
      const gap = gapBetween(footprintOf(cracker), footprintOf(string));
      expect(gap).toBeGreaterThan(MADE.besideM - 1e-9);
      expect(gap).toBeLessThan(0.04);
      expect(cracker.p[2]).toBeGreaterThan(string.p[2]);
      // At its height (less the fall of the one tick since).
      expect(Math.abs(cracker.p[1] - string.p[1])).toBeLessThan(0.005);
    }
    const crackerAt = [cracker.p[0], cracker.p[2]];
    // P1: the print is in the room on H and on no tick before it.
    const inRoom = (): boolean => { const t = thingById(n.world.things, "made.1"); return Boolean(t) && seen(t!); };
    let early = inRoom() ? 1 : 0;
    for (let i = 1; i < OUT_TICKS; i++) { n.step(1); if (inRoom()) early++; }
    // Tick H.
    n.step(1);
    const onH = inRoom();
    const print = thingById(n.world.things, "made.1");
    // P2: where the paper stood, as the camera stands on H.
    const read = print && onH ? againstSlot(camera, print) : null;
    // P3: from H + 1 it goes on a way of the table's to a free place, and then lies free.
    const steps: number[] = [];
    let last = print ? [print.p[0], print.p[1], print.p[2]] : [0, 0, 0];
    for (let i = 0; i < 180; i++) {
      n.step(1);
      const t = thingById(n.world.things, "made.1");
      if (!t) continue;
      steps.push(Math.hypot(t.p[0] - last[0], t.p[1] - last[1], t.p[2] - last[2]));
      last = [t.p[0], t.p[1], t.p[2]];
    }
    const moved = steps.filter((d) => d > 1e-9);
    const end = thingById(n.world.things, "made.1");
    const least = end ? Math.min(...n.world.things.list.filter((g) => g !== end && seen(g) && g.heldBy === null && g.where === "table").map((g) => gapBetween(footprintOf(end), footprintOf(g)))) : Number.NaN;
    console.log(`MEASURED, the print named on T out of a camera at rest on the felt (config.shop.printOutTicks ${OUT_TICKS}): in the room on ${early} of the ${OUT_TICKS} ticks T to H - 1; in the room on H ${onH}${read ? `; on H the middle of its near short edge ${(read.off * 1000).toFixed(2)} mm from the slot's middle, ${read.flat.toFixed(2)} degrees off the camera's flat, its long side ${read.long.toFixed(2)} degrees off the camera's +z` : ""}; in the 180 ticks after H it moved on ${moved.length}, the first step ${((moved[0] ?? 0) * 1000).toFixed(2)} mm, the longest ${(Math.max(0, ...moved) * 1000).toFixed(2)} mm, the last ${((moved[moved.length - 1] ?? 0) * 1000).toFixed(2)} mm; 180 ticks after H it is ${end?.where}, held by ${end?.heldBy}, at rest ${end?.asleep}, on a way ${Boolean(end?.data?.path)}, ${(least * 1000).toFixed(2)} mm from the nearest thing on the table, ${end ? (Math.hypot(end.p[0] - camera.p[0], end.p[2] - camera.p[2]) * 1000).toFixed(1) : "?"} mm from the camera's middle, its underside ${end ? ((end.p[1] - kindOf("print").size[1] / 2 - TABLE.feltY) * 1000).toFixed(2) : "?"} mm over the felt; the camera has moved ${Math.hypot(camera.p[0] - cameraAt[0], camera.p[2] - cameraAt[1]).toFixed(6)} m. The cracker lies ${Math.hypot(cracker.p[0] - string.p[0], cracker.p[2] - string.p[2]).toFixed(3)} m from the string's middle and ${Math.hypot(cracker.p[0] - crackerAt[0], cracker.p[2] - crackerAt[1]).toFixed(4)} m from where it was made, at rest ${cracker.asleep}; the string has moved ${Math.hypot(string.p[0] - stringAt[0], string.p[2] - stringAt[1]).toFixed(4)} m.`);
    expect(early, "P1: the ticks T to H - 1 on which the print is in the room").toBe(0);
    expect(onH, "P1: the print is in the room on H").toBe(true);
    expect(print!.kind).toBe("print");
    expect(read!.off, "P2: the middle of its near short edge from the slot's middle, in metres").toBeLessThanOrEqual(0.001);
    expect(read!.flat, "P2: degrees off the camera's flat").toBeLessThanOrEqual(0.5);
    expect(read!.long, "P2: its long side, degrees off the camera's +z").toBeLessThanOrEqual(0.5);
    expect(moved.length, "P3: it goes on a way").toBeGreaterThanOrEqual(2);
    expect(Math.max(...moved), "P3: no step over 60 mm").toBeLessThanOrEqual(0.06 + 1e-9);
    expect(moved[0], "P3: the first step no longer than the first step of a thing that goes alone").toBeLessThanOrEqual(STEPS.goFirstStepM + 1e-9);
    expect(moved[moved.length - 1], "P3: the last step is not the largest").toBeLessThan(Math.max(...moved));
    expect(end!.where, "P3: it lies on the table").toBe("table");
    expect(end!.heldBy).toBe(null);
    expect(Boolean(end!.data?.path), "P3: on no way").toBe(false);
    expect(least, "P3: 3 mm or more clear of every other thing").toBeGreaterThanOrEqual(REST_CLEAR_M - 1e-9);
    expect(seen(camera)).toBe(true);
    expect(seen(string)).toBe(true);
    // Nothing is pushed: what they came out of has not moved, and the cracker lies where it was made.
    expect(Math.hypot(camera.p[0] - cameraAt[0], camera.p[2] - cameraAt[1])).toBeLessThan(1e-6);
    expect(Math.hypot(string.p[0] - stringAt[0], string.p[2] - stringAt[1])).toBeLessThan(1e-6);
    expect(Math.hypot(cracker.p[0] - crackerAt[0], cracker.p[2] - crackerAt[1])).toBeLessThan(0.005);
    expect(end!.asleep && cracker.asleep).toBe(true);
    for (const t of [end!, cracker]) {
      expect(t.p.every(Number.isFinite)).toBe(true);
      expect(seen(t)).toBe(true);
    }
    // A print the shop no longer keeps is named in `gone` by its row's id, and is taken away.
    n.world.shop.gone = ["made.1"];
    n.step(1);
    expect(end!.where).toBe("away");
    expect(seen(cracker)).toBe(true);
  });

  // THE STRING ON THE CRACKER'S OWN TICK (the lead's B5676 (2), Dec 9, 2026). The row above reads the string from
  // the tick after T, as it always has. This row reads it on T itself: from before the naming to after that step.
  // ITS PLACE (the lead's B5686 (4)). The row's first form (90f99770) laid the string at (-200, 100) mm as the row
  // above does, which is inside the set table's ashtray's round (middles 95.02 mm apart against 113.5): both
  // slept, the cracker made in the ashtray's round woke the ashtray, and the string went 16.62 mm, the row's own
  // hand. Here the string is laid at the same x, straight away from the ashtray along z at the first whole 10 mm
  // at which its round is REST_CLEAR_M or more from the ashtray's round (the rounds are what the push apart
  // reads), and the row reads EVERY thing that stood before T. The gap between the string's OUTLINE and the
  // nearest thing's is printed, no bar. MEASURED by the same row with the string laid clear by its outline as
  // well (the first such place along z is (-200, -90) mm): no thing moves, the cracker lying 178.57 mm from the
  // ashtray's middle; the lead has both numbers.
  it("no thing that stood before T moves on the tick a cracker is made off a string of firecrackers whose round is clear of the ashtray's round (1e-6 m), nor on the 180 ticks after", () => {
    const n = night();
    n.step(3);
    const ashtray = n.world.things.list.find((t) => t.kind === "ashtray")!;
    const x = -0.2;
    let z = 0.1;
    const string = n.lay("bought.2", "firecrackers", x, z);
    /** The gap between the string's round and the ashtray's (things.ts, radiusOf: what the push apart reads). */
    const apart = () => Math.hypot(x - ashtray.p[0], z - ashtray.p[2]) - radiusOf(ashtray) - radiusOf(string);
    while (apart() < REST_CLEAR_M) { z = Math.round((z - 0.01) * 100) / 100; string.p[2] = z; }
    n.step(30);
    const stood = n.world.things.list.filter((t) => t.where !== "away");
    const before = new Map(stood.map((t) => [t.id, { p: [...t.p], q: [...t.q] }]));
    const least = Math.min(...stood.filter((t) => t !== string && t.where === "table").map((t) => gapBetween(footprintOf(string), footprintOf(t))));
    const movedSince = (from: Map<string, { p: number[]; q: number[] }>) =>
      stood
        .map((t) => ({ id: t.id, by: Math.hypot(t.p[0] - from.get(t.id)!.p[0], t.p[1] - from.get(t.id)!.p[1], t.p[2] - from.get(t.id)!.p[2]), turn: Math.max(...t.q.map((v, i) => Math.abs(v - from.get(t.id)!.q[i]))) }))
        .filter((m) => m.by >= 1e-6 || m.turn >= 1e-6);
    n.world.shop.made = [{ id: "made.2", kind: "firecracker", count: 1, from: "bought.2" }];
    // Tick T.
    n.step(1);
    const onT = movedSince(before);
    const after = new Map(stood.map((t) => [t.id, { p: [...t.p], q: [...t.q] }]));
    n.step(180);
    const later = movedSince(after);
    const cracker = thingById(n.world.things, "made.2")!;
    const say = (list: { id: string; by: number; turn: number }[]) => (list.length ? list.map((m) => `${m.id} ${(m.by * 1000).toFixed(2)} mm`).join("; ") : "none");
    console.log(`MEASURED, one cracker made off a string laid at (${(x * 1000).toFixed(0)}, ${(z * 1000).toFixed(0)}) mm, its round ${(apart() * 1000).toFixed(2)} mm from the ashtray's and its outline ${(least * 1000).toFixed(2)} mm from the nearest thing's: ${stood.length} things stood before T; moved on tick T: ${say(onT)}; moved on the 180 ticks after: ${say(later)}; the cracker lies at (${(cracker.p[0] * 1000).toFixed(2)}, ${(cracker.p[2] * 1000).toFixed(2)}), ${(Math.hypot(cracker.p[0] - ashtray.p[0], cracker.p[2] - ashtray.p[2]) * 1000).toFixed(2)} mm from the ashtray's middle, the gap between its outline and the string's ${(gapBetween(footprintOf(cracker), footprintOf(string)) * 1000).toFixed(2)} mm`);
    expect(onT.map((m) => m.id), "things that stood before T and moved on tick T").toEqual([]);
    expect(later.map((m) => m.id), "things that stood before T and moved on the 180 ticks after T").toEqual([]);
  });

  it("a row makes nothing when it names no kind of the table's, no thing in the world, no count, or an id already made; and never more than nine", () => {
    const n = night();
    n.step(3);
    n.lay("bought.1", "quarters", 0.2, 0.1);
    n.step(10);
    const before = n.world.things.list.length;
    const bad = [
      { id: "made.1", kind: "no-such-kind", count: 1, from: "bought.1" },
      { id: "made.2", kind: "quarter", count: 1, from: "bought.99" },
      { id: "made.3", kind: "quarter", count: 0, from: "bought.1" },
      { id: "made.4", kind: "quarter", count: Number.NaN, from: "bought.1" },
      { id: "", kind: "quarter", count: 1, from: "bought.1" },
    ];
    n.world.shop.made = bad;
    n.step(1);
    expect(n.world.things.list.length).toBe(before);
    n.world.shop.made = [{ id: "made.5", kind: "quarter", count: 40, from: "bought.1" }];
    n.step(1);
    expect(madeBy(n.world, "made.5")).toHaveLength(MADE.countMost);
    // The same row seen a second time (a take cut and played on over the tick) makes nothing more.
    n.world.shop.made = [{ id: "made.5", kind: "quarter", count: 40, from: "bought.1" }];
    n.step(1);
    expect(madeBy(n.world, "made.5")).toHaveLength(MADE.countMost);
  });

  it("in a night the shop's own engine plays: a roll bought, served and cracked leaves loose quarters in world.things and no roll", () => {
    const use = (action: Record<string, unknown>): string => `shop.use:${JSON.stringify(action)}`;
    const play = startNight({ preset: "night.later", script: [{ tick: 30, presses: ["shop.buy:quarters"] }, { tick: 600, presses: [use({ item: "quarters", kind: "crack_roll" })] }] });
    const w = play.engine.world;
    let madeTick = -1;
    let row: { id: string; kind: string; count: number; from: string } | null = null;
    for (let i = 0; i < 12 * config.clock.tickHz; i++) {
      play.engine.step(1);
      if (w.shop.made.length > 0 && madeTick < 0) { madeTick = w.tick; row = { ...w.shop.made[0] }; }
    }
    expect(row).not.toBe(null);
    const quarters = w.things.list.filter((t) => t.data?.made === row!.id);
    console.log(`MEASURED in night.later: the shop named ${JSON.stringify(row)} on tick ${madeTick}; ${quarters.length} quarter(s) in world.things after, ${quarters.filter((t) => t.where !== "away").length} in view; the roll is ${thingById(w.things, row!.from)?.where}`);
    expect(quarters).toHaveLength(row!.count);
    expect(quarters.every((t) => t.kind === "quarter" && t.owner === "You")).toBe(true);
    expect(thingById(w.things, row!.from)?.where).toBe("away");
  });
});
