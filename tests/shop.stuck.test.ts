// A DART THAT STICKS: THE SHOP'S HALF (src/shop/stuck.ts; kit/13-SHOP.md, section 5, `darts`: "They stick in the
// dartboard, the plaster, a crate or the rail, or bounce out to the floor.").
//
// THE TABLE'S HALF IS NOT BUILT: the shop asks the table to take ONE dart away by naming it in world.shop.usedUp;
// the table of this tree takes a named thing away only when its whole order is in world.shop.gone too. So in the
// game of this tree no dart sticks. Row (2) MEASURES which table this tree has and holds the shop to either one.
// In rows (3) and (4) THE TEST'S OWN HAND plays the table's half (it sets the named dart `away` before the next
// tick): they prove what the shop does once the table does that, and nothing about the table.
//
// The darts fly through the real night (startNight, night.later, seed 1987: every system, the table's own flight).
// They are put in the air by the test with a speed, as a thrown dart is once the hand lets go; no hand throws them
// here. Asserted by ticks; no wall time.
// MEASURED here too, row (2): where the table itself turns the dart back, against the room's drawn faces.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Thing, Vec3, World } from "../src/core/world";
import { qAxis, qMul, rot } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { shell } from "../src/scenes/room/index";
import { TABLE } from "../src/scenes/table/layout";
import { DARTBOARD, STICK, inBull, newStickMemory, onDartboard, placeStuckInList, sticksStep, stuckDartsOf, stuckInRoom, stuckPose, turnDartTo, turnPointTo, type StuckDart } from "../src/shop/stuck";
import { drawnThings } from "../src/shop/things";

const hz = config.clock.tickHz;
const dart = (id: string, p: Vec3, v: Vec3): Thing => ({ id, kind: "dart", p, q: [0, 0, 0, 1], v, w: [0, 0, 0], asleep: false, heldBy: null, where: "air", owner: "You", data: { bought: "bought.7" } }) as Thing;
const usedUpOf = (world: World): string[] | undefined => (world.shop as unknown as { usedUp?: string[] }).usedUp;
/** The point of a dart standing at a pose: half its length along its own +z. */
const pointOf = (row: { p: Vec3; q: readonly number[] }): Vec3 => {
  const d = rot(row.q as [number, number, number, number], [0, 0, 1]);
  return [row.p[0] + d[0] * STICK.halfLongM, row.p[1] + d[1] * STICK.halfLongM, row.p[2] + d[2] * STICK.halfLongM];
};

/** A night with darts in the air from tick 30. `tableHalf`: the test's hand sets a dart named in usedUp away, as the table would. */
const fly = (darts: Thing[], ticks: number, tableHalf: boolean) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  night.engine.step(30);
  const world = night.engine.world as World;
  world.things.list.push(...darts);
  const said: { tick: number; ids: string[] }[] = [];
  const hits: { tick: number; id: string; on: string; speed: number; at: Vec3 }[] = [];
  const sounds: { tick: number; id: string; at: Vec3 }[] = [];
  let heard = world.sound.events.length;
  for (let i = 0; i < ticks; i++) {
    night.engine.step(1);
    for (const r of world.things.happened) if (r.what === "hit" && darts.some((d) => d.id === r.id)) hits.push({ tick: world.tick, id: r.id, on: r.on, speed: r.speed, at: r.at });
    for (; heard < world.sound.events.length; heard++) {
      const e = world.sound.events[heard] as unknown as { id: string; at: Vec3 };
      if (e.id.startsWith("darts.")) sounds.push({ tick: world.tick, id: e.id, at: e.at });
    }
    const named = usedUpOf(world);
    if (named) {
      said.push({ tick: world.tick, ids: [...named] });
      if (tableHalf) for (const t of world.things.list) if (named.includes(t.id)) (t.where = "away"), (t.v = [0, 0, 0]);
    }
  }
  return { world, said, hits, sounds, events: night.set.shop.dispatchedEvents().map((e) => ({ event: e.event, tick: e.raisedTick, moment: e.moment })) };
};
/**
 * THE PLAYER'S OWN HAND THROWS A BOUGHT DART AT THE BOARD, in the real night: the darts are bought by the card's own
 * press, the left hand takes one by the hands' own take, and the script leads the wrist: up beside the head with the
 * hand turned half round (the dart's point to the board), then forward at 9 m/s over 0.5 m, and the hand lets go.
 * `tableHalf`: the test's hand sets a dart named in usedUp away, as the table would.
 */
const thrownByHand = (tableHalf: boolean) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  const SPEED = 9, UP = 0.47, SWING = 0.5, BACK = 30;
  const start: Vec3 = [-0.17, 1.35, 0.45];
  let n = 0;
  let swing: { from: number; dir: Vec3; ticks: number; w0: Vec3; q0: [number, number, number, number] | null } | null = null;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:darts");
      if (swing && n >= swing.from) {
        const k = n - swing.from;
        const hand = inputs.hands.left;
        if (swing.q0 === null) swing.q0 = [...hand.wrist.q] as [number, number, number, number];
        const u = Math.min(1, (k + 1) / BACK);
        const d = -0.5 * SWING + (k < BACK ? 0 : Math.min(k - BACK + 1, swing.ticks) * (SPEED / hz));
        const to: Vec3 = [start[0] + swing.dir[0] * d, start[1] + swing.dir[1] * d, start[2] + swing.dir[2] * d];
        hand.wrist = { p: [swing.w0[0] + (to[0] - swing.w0[0]) * u, swing.w0[1] + (to[1] - swing.w0[1]) * u, swing.w0[2] + (to[2] - swing.w0[2]) * u], q: qMul(qAxis([0, 1, 0], Math.PI * u), swing.q0) };
        if (k >= BACK + swing.ticks) {
          hand.pinch = 0;
          hand.curl = [0, 0, 0, 0, 0];
          hand.holds = null;
        }
        if (k > BACK + swing.ticks + 30) swing = null;
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.kind === "dart");
    if (t && t.asleep) id = t.id;
  }
  expect(id, "the darts were not served in 2,400 ticks").not.toBeNull();
  night.engine.step(120);
  hands.add([{ do: "take", hand: "left", thing: id! }]);
  night.engine.step(240);
  expect(world.hands.left.holds, "the left hand did not take the dart").toBe(id);
  const w0 = world.hands.left.wrist.p;
  const far = Math.hypot(DARTBOARD.at[0] - start[0], DARTBOARD.faceZ - start[2]);
  const dn = Math.hypot(1, UP);
  swing = { from: n, dir: [(DARTBOARD.at[0] - start[0]) / far / dn, UP / dn, (DARTBOARD.faceZ - start[2]) / far / dn], ticks: Math.round((SWING / SPEED) * hz), w0: [w0[0], w0[1], w0[2]], q0: null };
  const said: number[] = [];
  let letGo: { v: Vec3; point: Vec3; q: readonly number[] } | null = null;
  let flew: readonly number[] | null = null;
  for (let i = 0; i < 200; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => x.id === id)!;
    if (letGo === null && t.heldBy === null) letGo = { v: [...t.v] as Vec3, point: rot(t.q as [number, number, number, number], [0, 0, 1]), q: [...t.q] };
    const named = usedUpOf(world);
    if (named?.includes(id!)) {
      said.push(world.tick);
      flew = [...t.q];
      if (tableHalf) (t.where = "away"), (t.v = [0, 0, 0]);
    }
  }
  return { world, id: id!, said, letGo: letGo!, flew, others: world.things.list.filter((t) => t.kind === "dart" && t.id !== id) };
};

// Thrown from over the felt before the player: one at the dartboard, one at the bare back wall to its right.
const AT_BOARD = (): Thing => dart("bought.7", [0, 1.3, 0.6], [-1.45, 2.9, -9]);
const AT_WALL = (): Thing => dart("bought.7.2", [0.2, 1.3, 0.6], [1.2, 2.2, -9]);

describe("a dart that sticks: the shop's half", () => {
  it("(1) the pose: straight into the back wall the point stands deepM in it and the shaft in the room; flatter than slantDeg it does not stick; the turn brings the point to the way", () => {
    const at: Vec3 = [0.3, 1.5, shell.zBack + STICK.hitOffM];
    const straight = stuckPose(at, [0.3, 1.5, at[2] + 9 / hz], [0, 0, 2.2], hz)!;
    const tip = pointOf(straight);
    expect(tip[2]).toBeCloseTo(shell.zBack - STICK.deepM, 6);
    expect(straight.p[2]).toBeGreaterThan(shell.zBack + 0.05);
    // 45 degrees off straight: it sticks, aslant, its point still deepM in along its own way.
    const aslant = stuckPose(at, [0.3 - 6 / hz, 1.5, at[2] + 6 / hz], [6, 0, 1.5], hz)!;
    expect(aslant).not.toBeNull();
    expect(pointOf(aslant)[2]).toBeLessThan(shell.zBack);
    // 75 degrees off straight: a glance, no stick.
    const s = Math.sin((75 * Math.PI) / 180), c = Math.cos((75 * Math.PI) / 180);
    expect(stuckPose(at, [0.3 - (9 * s) / hz, 1.5, at[2] + (9 * c) / hz], [9 * s, 0, 9 * c * 0.25], hz)).toBeNull();
    for (const d of [[0, 0, 1], [0, 0, -1], [1, 0, 0], [0, -1, 0], [0.6, 0, -0.8]] as Vec3[]) {
      const got = rot(turnPointTo(d), [0, 0, 1]);
      for (let i = 0; i < 3; i++) expect(got[i]).toBeCloseTo(d[i]!, 9);
    }
  });

  it("(2) the real night, the table as it is: the dart is named in world.shop.usedUp once, on the tick its middle goes through the dartboard's face; the shop holds to what the table then does", () => {
    const { world, said, hits, sounds } = fly([AT_BOARD()], 90, false);
    expect(said.length).toBe(1);
    expect(said[0]!.ids).toEqual(["bought.7"]);
    const thing = world.things.list.find((t) => t.id === "bought.7")!;
    const tableTakesIt = thing.where === "away";
    // From the table's 519fbec2f8 (src/scenes/table/bought.ts, stepBought: a bought thing named in usedUp by itself,
    // in no hand, is set away) the table of the tree DOES take it: held here, so that a table that stops is seen.
    expect(tableTakesIt, "the table takes a dart the shop names in world.shop.usedUp by itself").toBe(true);
    const hit = hits[0];
    // The table's own wall, read where the table lets the dart come to it (a table that takes the named dart stops it before).
    if (hit) {
      console.log(`MEASURED: named at tick ${said[0]!.tick}; the dartboard's face is at z ${DARTBOARD.faceZ.toFixed(3)}, the room's back wall at z ${shell.zBack.toFixed(3)}. THE TABLE'S OWN ROW: hit on "${hit.on}" at tick ${hit.tick}, ${hit.speed.toFixed(2)} m/s, at ${hit.at.map((n) => n.toFixed(3)).join(" ")}: ${(DARTBOARD.faceZ - hit.at[2]).toFixed(3)} m behind the board's face`);
      expect(hit.on).toBe("wall");
      expect(said[0]!.tick).toBeLessThanOrEqual(hit.tick);
    }
    // RESTATED Dec 16, 2026 (was: "the dart comes to the table's own wall only where the table did not take it").
    // The table's walls are the room's own shell since lead/gameplay 581f0651, 30 mm behind the board's face, so the
    // dart's middle goes through the face and is stopped by the wall in ONE step (MEASURED: named and hit on tick
    // 48). What is held now: the table's row is one at most and on the naming tick, so the dart did not bounce on.
    expect(hits.length, "the dart met the table's wall once at most").toBeLessThanOrEqual(1);
    if (tableTakesIt) for (const h of hits) expect(h.tick, "the table's wall on the naming tick only").toBe(said[0]!.tick);
    const stuck = stuckDartsOf(world);
    console.log(`MEASURED the table of this tree: a dart named in world.shop.usedUp alone is ${tableTakesIt ? "taken away: the dart sticks" : "NOT taken away: NO DART STICKS IN THE GAME; it went on, bounced, and lies on the " + thing.where}`);
    if (tableTakesIt) {
      expect(stuck.map((r) => r.id)).toEqual(["bought.7"]);
      expect(sounds.map((r) => r.id)).toContain("darts.board");
    } else {
      expect(stuck).toEqual([]);
      expect(sounds.filter((r) => r.id !== "darts.bounce")).toEqual([]);
      expect("stuck" in world.shop).toBe(false);
    }
  });

  it("(3) with the table's half played by the test's hand: stuck in the dartboard on the tick after, its point deepM behind the board's face and on the board, kept; darts.board is asked for once; the drawer's list has it at that pose", () => {
    const { world, said, hits, sounds } = fly([AT_BOARD()], 90, true);
    expect(said.length).toBe(1);
    // RESTATED Dec 16, 2026 (was: "it never came to the table's own wall", hits []): see row (2). The wall is met on
    // the naming tick and never after it.
    expect(hits.map((h) => ({ tick: h.tick, on: h.on })).filter((h) => h.tick !== said[0]!.tick || h.on !== "wall"), "the table's wall on the naming tick only").toEqual([]);
    expect(hits.length).toBeLessThanOrEqual(1);
    const stuck = stuckDartsOf(world);
    expect(stuck.length).toBe(1);
    const row = stuck[0] as StuckDart;
    // `tick`: the shop's own tick of the step after the asking one (world.tick read after a step is one more than the step's).
    expect({ id: row.id, on: row.on, tick: row.tick }).toEqual({ id: "bought.7", on: "dartboard", tick: said[0]!.tick });
    const tip = pointOf(row);
    console.log(`MEASURED stuck: middle ${row.p.map((n) => n.toFixed(3)).join(" ")}, point ${tip.map((n) => n.toFixed(3)).join(" ")} (the board's face at z ${DARTBOARD.faceZ.toFixed(3)}, its middle ${DARTBOARD.at.map((n) => n.toFixed(3)).join(" ")}): ${(Math.hypot(tip[0] - DARTBOARD.at[0], tip[1] - DARTBOARD.at[1]) * 1000).toFixed(0)} mm from the bull`);
    expect(tip[2]).toBeLessThan(DARTBOARD.faceZ);
    expect(tip[2]).toBeGreaterThan(DARTBOARD.faceZ - STICK.deepM - 1e-9);
    expect(onDartboard(tip)).toBe(true);
    expect(row.p[2], "the shaft is in the room").toBeGreaterThan(DARTBOARD.faceZ + 0.04);
    expect(sounds.map((r) => ({ tick: r.tick, id: r.id }))).toEqual([{ tick: said[0]!.tick + 1, id: "darts.board" }]);
    expect(Math.hypot(sounds[0]!.at[0] - tip[0], sounds[0]!.at[1] - tip[1], sounds[0]!.at[2] - tip[2]), "the sound is by the dart").toBeLessThan(0.25);
    // The drawer: the dart's row is away, so it is not in the drawn list until the shop's word puts it there.
    const list = drawnThings(world.things.list);
    expect(list.some((t) => t.id === "bought.7")).toBe(false);
    expect(placeStuckInList(list, stuck, world.things.list)).toBe(1);
    const drawn = list.find((t) => t.id === "bought.7")!;
    expect(drawn.p).toEqual(row.p);
    expect(drawn.q).toEqual(row.q);
    expect(placeStuckInList(list, stuck, world.things.list), "not put in twice").toBe(0);
  });

  it("(4) with the table's half played by the test's hand: one in the board and one in the plaster, each with its own sound; a lob is not asked; nor a dart in a hand; nor one going out from behind the face; nor a glance", () => {
    const lob = dart("bought.7.3", [-0.45, 1.6, -1.6], [0, 1.2, -1.5]);
    const { world, said, sounds } = fly([AT_BOARD(), AT_WALL(), lob], 120, true);
    expect(stuckDartsOf(world).map((r) => `${r.id} ${r.on}`).sort()).toEqual(["bought.7 dartboard", "bought.7.2 wall"]);
    const inWall = stuckDartsOf(world).find((r) => r.id === "bought.7.2")!;
    expect(pointOf(inWall)[2]).toBeLessThan(shell.zBack);
    expect(pointOf(inWall)[2]).toBeGreaterThan(shell.zBack - STICK.deepM - 1e-9);
    expect(sounds.filter((r) => r.id !== "darts.bounce").map((r) => r.id).sort()).toEqual(["darts.board", "darts.wall"]);
    expect(said.flatMap((s) => s.ids).sort()).toEqual(["bought.7", "bought.7.2"]);
    const lobNow = world.things.list.find((t) => t.id === "bought.7.3")!;
    console.log(`MEASURED the lob (1.9 m/s at the board): not asked; it is ${lobNow.where} at ${lobNow.p.map((n) => n.toFixed(2)).join(" ")}`);
    expect(lobNow.where).not.toBe("away");
    // The rule alone, on a made-up world: a dart in a hand is not asked; a loose one beside it is.
    const mem = newStickMemory();
    const held = { ...dart("bought.9", [0.9, 1.5, shell.zBack + 0.1], [0, 0, -9]), heldBy: "left" } as Thing;
    const loose = dart("bought.9.2", [0.5, 1.5, shell.zBack + 0.1], [0, 0, -9]);
    const made = () => ({ things: { list: [held, loose], happened: [] }, shop: {} }) as unknown as World;
    expect(sticksStep(made(), 10, hz, mem).ask).toEqual([]);
    held.p = [0.9, 1.5, shell.zBack - 0.05];
    loose.p = [0.5, 1.5, shell.zBack - 0.05];
    expect(sticksStep(made(), 11, hz, mem).ask).toEqual(["bought.9.2"]);
    // The faces alone: out from behind the back wall, none; 75 degrees off straight, none; through the left wall, the wall.
    expect(stuckInRoom([0.5, 1.5, shell.zBack - 0.05], [0.5, 1.5, shell.zBack + 0.1])).toBeNull();
    expect(stuckInRoom([0.5, 1.5, shell.zBack + 0.02], [0.5 + 0.15, 1.5, shell.zBack - 0.02])).toBeNull();
    expect(stuckInRoom([shell.xLeft + 0.1, 1.5, 0], [shell.xLeft - 0.05, 1.5, 0])?.on).toBe("wall");
    expect(stuckInRoom([DARTBOARD.at[0], DARTBOARD.at[1], DARTBOARD.faceZ + 0.1], [DARTBOARD.at[0], DARTBOARD.at[1], DARTBOARD.faceZ - 0.05])?.on).toBe("dartboard");
    // On a crate, by the table's own row: asked, with the pose off the bounce.
    const mem2 = newStickMemory();
    const onCrate = dart("bought.9.3", [1.2, 1.0, 0.5], [0, -6, 0]);
    const w2 = (happened: unknown[]) => ({ things: { list: [onCrate], happened }, shop: {} }) as unknown as World;
    sticksStep(w2([]), 20, hz, mem2);
    onCrate.p = [1.2, 0.9, 0.5];
    onCrate.v = [0, 1.5, 0];
    expect(sticksStep(w2([{ what: "hit", id: "bought.9.3", at: [1.2, 0.9, 0.5], speed: 6, on: "crate" }]), 21, hz, mem2).ask).toEqual(["bought.9.3"]);
  });

  it("(6) the bullseye, with the table's half played by the test's hand: a dart stuck within the board's painted outer bull raises use.darts.bull once, on the tick it sticks; one elsewhere in the board raises none; the share is the room's own", () => {
    // The room paints its bull at this share of the board's radius; the shop's number is held to that line.
    const painted = /const R_OUTER_BULL = ([0-9.]+);/.exec(readFileSync("src/scenes/room/dartboard.ts", "utf8"));
    expect(painted, "src/scenes/room/dartboard.ts no longer says R_OUTER_BULL").not.toBeNull();
    expect(STICK.bullShare).toBe(Number(painted![1]));
    const bullM = DARTBOARD.radius * STICK.bullShare;
    expect(inBull([DARTBOARD.at[0] + bullM * 0.99, DARTBOARD.at[1], 0])).toBe(true);
    expect(inBull([DARTBOARD.at[0] + bullM * 1.01, DARTBOARD.at[1], 0])).toBe(false);
    // Straight at the board's middle from 0.9 m, level, 12 m/s: it drops under 4 mm on the way (MEASURED below).
    const atBull = dart("bought.7", [DARTBOARD.at[0], DARTBOARD.at[1] + 0.003, DARTBOARD.faceZ + 0.9], [0, 0.35, -12]);
    const bull = fly([atBull], 40, true);
    const row = stuckDartsOf(bull.world)[0] as StuckDart;
    const tip = pointOf(row);
    const off = Math.hypot(tip[0] - DARTBOARD.at[0], tip[1] - DARTBOARD.at[1]);
    console.log(`MEASURED the bull: the point stands ${(off * 1000).toFixed(1)} mm from the board's middle (the bull's radius ${(bullM * 1000).toFixed(1)} mm); events ${JSON.stringify(bull.events.filter((e) => e.event.startsWith("use.darts")))}`);
    expect(row.on).toBe("dartboard");
    expect(row.bull).toBe(true);
    expect(off).toBeLessThanOrEqual(bullM);
    const raised = bull.events.filter((e) => e.event === "use.darts.bull");
    expect(raised.length).toBe(1);
    expect(raised[0]!.tick).toBe(row.tick);
    // The one of row (3), in the board and off its middle: no bull, no event.
    const off3 = fly([AT_BOARD()], 90, true);
    expect(stuckDartsOf(off3.world)[0]!.on).toBe("dartboard");
    expect("bull" in stuckDartsOf(off3.world)[0]!).toBe(false);
    expect(off3.events.filter((e) => e.event.startsWith("use.darts"))).toEqual([]);
    // With the table as it is (the test's hand does nothing): the event only where the table itself took the dart.
    const asIs = fly([dart("bought.7", [DARTBOARD.at[0], DARTBOARD.at[1] + 0.003, DARTBOARD.faceZ + 0.9], [0, 0.35, -12])], 40, false);
    expect(asIs.events.filter((e) => e.event === "use.darts.bull").length).toBe(asIs.world.things.list.find((t) => t.id === "bought.7")!.where === "away" ? 1 : 0);
  });

  it("(7) thrown by the player's own hand in the real night: the dart leaves the hand point first at over 6 m/s, comes to the dartboard's face and is named ONCE; with the table's half played by the test's hand it sticks in the board with the roll it flew with, and the other two of the order stay", () => {
    const asIs = thrownByHand(false);
    const speed = Math.hypot(...asIs.letGo.v);
    console.log(`MEASURED the hand's throw: let go at ${speed.toFixed(2)} m/s, v ${asIs.letGo.v.map((v) => v.toFixed(2)).join(" ")}, its point toward ${asIs.letGo.point.map((v) => v.toFixed(2)).join(" ")}; named in world.shop.usedUp on tick(s) ${asIs.said.join(", ")}; the table of this tree left it ${asIs.world.things.list.find((t) => t.id === asIs.id)!.where}`);
    expect(speed).toBeGreaterThan(6);
    expect(asIs.letGo.point[2], "the point leads").toBeLessThan(-0.9);
    // Named once, though it goes through the board's face and, 30 mm on, the wall's (seen named twice before the mend).
    expect(asIs.said.length).toBe(1);
    const half = thrownByHand(true);
    expect(half.said.length).toBe(1);
    const stuck = stuckDartsOf(half.world);
    expect(stuck.map((r) => `${r.id} ${r.on}`)).toEqual([`${half.id} dartboard`]);
    const row = stuck[0] as StuckDart;
    const tip = pointOf(row);
    const off = Math.hypot(tip[0] - DARTBOARD.at[0], tip[1] - DARTBOARD.at[1]);
    // The roll: the turn from the dart as it flew to the dart as it stands is no more than the angle between its point then and now.
    const f = half.flew as [number, number, number, number];
    const between = Math.acos(Math.min(1, Math.abs(f[0] * row.q[0] + f[1] * row.q[1] + f[2] * row.q[2] + f[3] * row.q[3]))) * 2;
    const a = rot(f, [0, 0, 1]), b = rot(row.q as [number, number, number, number], [0, 0, 1]);
    const points = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
    console.log(`MEASURED stuck by the hand's throw: point ${tip.map((v) => v.toFixed(3)).join(" ")}, ${(off * 1000).toFixed(0)} mm from the board's middle (radius ${(DARTBOARD.radius * 1000).toFixed(0)} mm); turned ${((between * 180) / Math.PI).toFixed(1)} degrees as it stuck, its point by ${((points * 180) / Math.PI).toFixed(1)}`);
    expect(off).toBeLessThan(DARTBOARD.radius);
    expect(between).toBeLessThanOrEqual(points + 1e-6);
    expect(half.others.length).toBe(config.shop.dartsPerBuy - 1);
    expect(half.others.every((t) => t.where !== "away"), "the other darts of the order are not sent away").toBe(true);
    // The turn alone: a dart flying flights first is turned half round about the upright, and its point comes to the way.
    const d: Vec3 = [0, 0, -1];
    const turned = rot(turnDartTo([0, 0, 0, 1], d), [0, 0, 1]);
    for (let i = 0; i < 3; i++) expect(turned[i]).toBeCloseTo(d[i]!, 9);
    const rolled = qAxis([0, 0, 1], 0.7) as [number, number, number, number];
    const kept = turnDartTo(qMul(qAxis([0, 1, 0], Math.PI), rolled) as [number, number, number, number], d);
    // Already on the way: nothing is turned, the roll stays.
    const same = qMul(qAxis([0, 1, 0], Math.PI), rolled);
    expect(Math.abs(kept[0] * same[0] + kept[1] * same[1] + kept[2] * same[2] + kept[3] * same[3])).toBeCloseTo(1, 9);
  });

  it("(8) a crate, on the real table with nothing played by the test: a dart thrown low into the side of the crate at the player's left is hit there by the table's own row, named, taken away and stands in the crate; darts.wall is asked for once", () => {
    const side = dart("bought.7", [0.1, 0.25, 0.8], [-9, 0.3, 0]);
    const { world, said, hits, sounds } = fly([side], 60, false);
    const stuck = stuckDartsOf(world);
    console.log(`MEASURED a dart at the crate's side (9 m/s from 0.1 0.25 0.8): the table's rows ${hits.map((h) => `hit on "${h.on}" at tick ${h.tick}, ${h.speed.toFixed(2)} m/s, at ${h.at.map((n) => n.toFixed(3)).join(" ")}`).join("; ") || "none"}; named ${said.map((x) => `${x.ids.join(",")}@${x.tick}`).join("; ") || "never"}; stuck ${stuck.map((r) => `${r.id} in ${r.on} at ${r.p.map((n) => n.toFixed(3)).join(" ")}`).join("; ") || "none"}; sounds ${sounds.map((x) => `${x.id}@${x.tick}`).join(", ") || "none"}`);
    expect(hits[0]?.on).toBe("crate");
    expect(said.map((x) => x.ids)).toEqual([["bought.7"]]);
    expect(stuck.map((r) => `${r.id} ${r.on}`)).toEqual(["bought.7 crate"]);
    expect(world.things.list.find((t) => t.id === "bought.7")!.where).toBe("away");
    expect(sounds.map((x) => x.id)).toEqual(["darts.wall"]);
    // Its point is in the crate's side, its middle outside it.
    const point = pointOf(stuck[0]!);
    expect(point[0]).toBeLessThan(stuck[0]!.p[0]);
  });

  it("(9) the rail, on the real table with nothing played by the test: a dart thrown down into the rail at 6 m/s is named by the table's own row (landed on rail), taken away and stands in the rail point down; one let fall from 0.3 m over the rail (2.4 m/s) is not asked and lies there", () => {
    const rail = dart("bought.7", [0.3, 1.2, 0.47], [0, -6, 0]);
    const fall = dart("bought.7.3", [-0.3, TABLE.feltY + 0.3, 0.47], [0, 0, 0]);
    const { world, said, sounds } = fly([rail, fall], 90, false);
    const stuck = stuckDartsOf(world);
    const fell = world.things.list.find((t) => t.id === "bought.7.3")!;
    console.log(`MEASURED a dart thrown down into the rail (6 m/s): named ${said.map((x) => `${x.ids.join(",")}@${x.tick}`).join("; ") || "never"}; stuck ${stuck.map((r) => `${r.id} in ${r.on} at ${r.p.map((n) => n.toFixed(3)).join(" ")}, its point at y ${pointOf(r)[1].toFixed(3)}`).join("; ") || "none"}; sounds ${sounds.map((x) => `${x.id}@${x.tick}`).join(", ") || "none"}; the one let fall is ${fell.where} on "${String(fell.data?.on)}" at ${fell.p.map((n) => n.toFixed(3)).join(" ")}; the rail's top is at y ${(TABLE.feltY + TABLE.railRise).toFixed(3)}. (The top of the crate at the player's left is not played: MEASURED, a dart thrown down over it at -0.7 0.8 hits the beer case that stands on it, the table's row "hit on beer_case", and falls.)`);
    expect(stuck.map((r) => `${r.id} ${r.on}`)).toEqual(["bought.7 rail"]);
    // Its point is deepM under the rail's top, the shaft straight up over it.
    expect(pointOf(stuck[0]!)[1]).toBeCloseTo(TABLE.feltY + TABLE.railRise - STICK.deepM, 3);
    expect(stuck[0]!.p[1]).toBeGreaterThan(pointOf(stuck[0]!)[1]);
    expect(said.flatMap((x) => x.ids)).toEqual(["bought.7"]);
    expect(sounds.filter((x) => x.id !== "darts.bounce").map((x) => x.id)).toEqual(["darts.wall"]);
    expect(fell.where).not.toBe("away");
  });

  it("(5) a night in which no dart flies: world.shop has no `stuck` and no `usedUp` on any of 300 ticks", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    let seen = 0;
    for (let i = 0; i < 300; i++) {
      night.engine.step(1);
      if ("stuck" in world.shop || "usedUp" in world.shop) seen++;
    }
    expect(seen).toBe(0);
  });
});
