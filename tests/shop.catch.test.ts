// A DART THROWN AT A MAN: THE CATCH, THE SHOP'S HALF (src/shop/stuck.ts, CATCH; kit/13-SHOP.md, section 5, `darts`:
// "A dart thrown at a man never sticks in him: he catches it, or it bounces off his jacket"; script/moments.json,
// G3.m03 Sal "he catches it", G3.m04 Vince "he catches it and throws it into the bullseye without looking", G3.m05
// Donnie "it bounces off his jacket").
//
// THE TABLE'S HALF IS NOT BUILT, as the stick's (tests/shop.stuck.test.ts): the shop names the dart in
// world.shop.usedUp and the table of this tree takes nothing named alone, so in the game of this tree the dart
// bounces off all three men as before. Row (4) MEASURES that on the table as it is. In rows (5) and (6) THE TEST'S
// OWN HAND plays the table's half (it sets the named dart `away` before the next tick).
// NO MAN'S HAND MOVES for a catch or a throw in any row: the men's bodies are not the shop's.
// Asserted by ticks; no wall time.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Thing, Vec3, World } from "../src/core/world";
import { rot } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { askCatch, CATCH, DARTBOARD, STICK, dartsHeldOf, inBull, newStickMemory, placeDartsHeldInList, placeStuckInList, sticksStep, stuckDartsOf, vinceThrowPose, type DartHeld, type StuckDart } from "../src/shop/stuck";
import { drawnThings } from "../src/shop/things";

const hz = config.clock.tickHz;
const HOLD = Math.round(CATCH.holdSeconds * hz);
const FLY = Math.round(CATCH.flySeconds * hz);
type Man = "Sal" | "Vince" | "Donnie";
const dart = (id: string, p: Vec3): Thing => ({ id, kind: "dart", p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: false, heldBy: null, where: "air", owner: "You", data: { bought: "bought.7" } }) as Thing;
const roomOf = (list: Thing[]): World => ({ things: { list, happened: [] } }) as unknown as World;
const pointOf = (row: { p: Vec3; q: readonly number[] }): Vec3 => {
  const d = rot(row.q as [number, number, number, number], [0, 0, 1]);
  return [row.p[0] + d[0] * STICK.halfLongM, row.p[1] + d[1] * STICK.halfLongM, row.p[2] + d[2] * STICK.halfLongM];
};
const usedUpOf = (world: World): string[] | undefined => (world.shop as unknown as { usedUp?: string[] }).usedUp;

describe("the catch by its own steps (sticksStep; no night)", () => {
  it("(1) Sal: the dart is named on the tick it is asked; set away by the next, it is caught; left where it is, it is missed; a dart in a hand or away is not asked", () => {
    const d = dart("bought.7", [0.9, 1.2, -0.2]);
    const mem = newStickMemory();
    askCatch(mem, d.id, "Sal");
    const first = sticksStep(roomOf([d]), 100, hz, mem);
    expect(first.ask).toEqual(["bought.7"]);
    expect([first.caught, first.missed]).toEqual([[], []]);
    d.where = "away";
    const second = sticksStep(roomOf([d]), 101, hz, mem);
    expect(second.caught).toEqual([{ id: "bought.7", man: "Sal" }]);
    expect([second.ask, second.missed, second.stuck]).toEqual([[], [], []]);
    // Sal keeps it: nothing comes of it later.
    for (let t = 102; t < 102 + HOLD + FLY + 5; t++) expect(sticksStep(roomOf([d]), t, hz, mem).stuck).toEqual([]);

    const e = dart("bought.7.2", [0.9, 1.2, -0.2]);
    const mem2 = newStickMemory();
    askCatch(mem2, e.id, "Sal");
    sticksStep(roomOf([e]), 100, hz, mem2);
    expect(sticksStep(roomOf([e]), 101, hz, mem2).missed).toEqual([{ id: "bought.7.2", man: "Sal" }]);

    const held = { ...dart("bought.7.3", [0.9, 1.2, -0.2]), heldBy: "left" } as unknown as Thing;
    const mem3 = newStickMemory();
    askCatch(mem3, held.id, "Sal");
    const got = sticksStep(roomOf([held]), 100, hz, mem3);
    expect([got.ask, got.missed]).toEqual([[], [{ id: "bought.7.3", man: "Sal" }]]);
  });

  it("(2) Donnie catches nothing: a dart at him is not asked of the table", () => {
    expect(CATCH.men).toEqual(["Sal", "Vince"]);
    const d = dart("bought.7", [-0.9, 1.2, -0.2]);
    const mem = newStickMemory();
    askCatch(mem, d.id, "Donnie");
    expect(mem.toCatch).toEqual([]);
    expect(sticksStep(roomOf([d]), 100, hz, mem).ask).toEqual([]);
  });

  it("(3) Vince: caught, held holdSeconds, then in the air flySeconds on the straight way from where he caught it, and it stands in the bull with its point in the face", () => {
    const from: Vec3 = [-0.95, 1.25, -0.35];
    const d = dart("bought.7", from);
    const mem = newStickMemory();
    askCatch(mem, d.id, "Vince");
    expect(sticksStep(roomOf([d]), 100, hz, mem).ask).toEqual(["bought.7"]);
    d.where = "away";
    expect(sticksStep(roomOf([d]), 101, hz, mem).caught).toEqual([{ id: "bought.7", man: "Vince" }]);
    let row: StuckDart | null = null;
    let landedAt = -1;
    for (let t = 102; t <= 101 + HOLD + FLY + 3; t++) {
      const got = sticksStep(roomOf([d]), t, hz, mem);
      if (got.stuck.length > 0) {
        expect(t, "the tick he throws it on").toBe(101 + HOLD);
        row = got.stuck[0]!;
      }
      if (got.landed.length > 0) {
        landedAt = t;
        expect(got.landed[0]).toBe(row);
      }
    }
    expect(row, "no row of his throw").not.toBeNull();
    expect({ id: row!.id, on: row!.on, by: row!.by, from: row!.from, fromTick: row!.fromTick, tick: row!.tick, bull: row!.bull }).toEqual({ id: "bought.7", on: "dartboard", by: "Vince", from, fromTick: 101 + HOLD, tick: 101 + HOLD + FLY, bull: undefined });
    expect(landedAt).toBe(101 + HOLD + FLY);
    const point = pointOf(row!);
    // The point is STICK.deepM behind the board's face, in the painted bull, CATCH.offM from the middle of the board.
    expect(point[2]).toBeCloseTo(DARTBOARD.faceZ - STICK.deepM * Math.abs(rot(row!.q as [number, number, number, number], [0, 0, 1])[2]), 6);
    expect(inBull(point)).toBe(true);
    expect(Math.hypot(point[0] - DARTBOARD.at[0], point[1] - DARTBOARD.at[1])).toBeLessThanOrEqual(CATCH.offM + STICK.deepM);
    // The dart's tail is toward where it came from: it flew point first on the straight way.
    const way: Vec3 = [row!.p[0] - from[0], row!.p[1] - from[1], row!.p[2] - from[2]];
    const far = Math.hypot(...way);
    const d3 = rot(row!.q as [number, number, number, number], [0, 0, 1]);
    expect((way[0] * d3[0] + way[1] * d3[1] + way[2] * d3[2]) / far).toBeGreaterThan(0.999);
    console.log(`MEASURED Vince's throw: from ${from.join(", ")} to the board ${far.toFixed(2)} m in ${FLY} ticks (${(far / CATCH.flySeconds).toFixed(1)} m/s); held ${HOLD} ticks; hit to board ${1 + HOLD + FLY} ticks (${((1 + HOLD + FLY) / hz).toFixed(2)} s; his line G3.05 lands "a beat", ${config.talk.gapSeconds["a beat"]} s, after the hit)`);
    expect((1 + HOLD + FLY) / hz).toBeLessThan(config.talk.gapSeconds["a beat"] as number);

    // Drawn: not while he holds it (no row yet), on the way while it flies, where it stands after.
    const mid = row!.fromTick! + Math.floor(FLY / 2);
    const drawnAt = (tick: number | undefined): Vec3 | null => {
      const list = drawnThings([]);
      placeStuckInList(list, [row!], [d], tick);
      return list.length > 0 ? (list[0]!.p as Vec3) : null;
    };
    const half = drawnAt(mid)!;
    const u = (mid - row!.fromTick!) / FLY;
    for (let i = 0; i < 3; i++) expect(half[i]).toBeCloseTo(from[i]! + (row!.p[i]! - from[i]!) * u, 9);
    expect(drawnAt(row!.fromTick!)).toEqual(from);
    expect(drawnAt(row!.tick)).toEqual(row!.p);
    expect(drawnAt(row!.tick + 500)).toEqual(row!.p);
    expect(drawnAt(undefined)).toEqual(row!.p);
    // From behind the board or from the board itself: straight in, never out of the wall.
    for (const odd of [[0, 1, -3], [DARTBOARD.at[0], DARTBOARD.at[1], DARTBOARD.faceZ], [Number.NaN, 0, 0]] as Vec3[]) {
      const pose = vinceThrowPose(odd, 7);
      expect(rot(pose.q as [number, number, number, number], [0, 0, 1])[2]).toBeCloseTo(-1, 9);
    }
  });
});

/**
 * The real night (night.later, seed 1987): the darts are bought by the card's own press, the left hand takes one
 * by the hands' own take and tosses it at the man by the hands' own toss (as tests/shop.by-hands.test.ts does).
 * `tableHalf`: the test's hand sets a dart named in usedUp away, as the table would.
 */
const thrownAt = (man: Man, tableHalf: boolean) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:darts");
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
  const eyes = tablePort.layout(world).menEyes[man];
  hands.add([{ do: "take", hand: "left", thing: id! }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
  const eventsBefore = night.set.shop.dispatchedEvents().length;
  const hits: { tick: number; on: string }[] = [];
  const said: number[] = [];
  const sounds: { tick: number; id: string }[] = [];
  const rows: { tick: number; row: StuckDart }[] = [];
  const drawn: { tick: number; p: Vec3 }[] = [];
  // The dart a man holds (world.shop.dartHeld): the row on each tick it stands, and where the drawer has the dart by it.
  const held: { tick: number; row: DartHeld }[] = [];
  const heldDrawn: { tick: number; p: Vec3 }[] = [];
  let heard = world.sound.events.length;
  let awayAt = -1;
  for (let i = 0; i < 480; i++) {
    night.engine.step(1);
    // Every tick written down here is the step's own: world.tick after the step, less one (the shop's rows say theirs so).
    const now = world.tick - 1;
    const t = world.things.list.find((x) => x.id === id)!;
    for (const r of world.things.happened) if (r.what === "hit" && r.id === id) hits.push({ tick: now, on: r.on });
    for (; heard < world.sound.events.length; heard++) {
      const e = world.sound.events[heard] as unknown as { id: string };
      if (e.id.startsWith("darts.") || e.id.startsWith("catch.")) sounds.push({ tick: now, id: e.id });
    }
    for (const row of stuckDartsOf(world)) if (row.id === id && !rows.some((r) => r.row.tick === row.tick)) rows.push({ tick: now, row });
    if (usedUpOf(world)?.includes(id!)) {
      said.push(now);
      if (tableHalf) (t.where = "away"), (t.v = [0, 0, 0]), (awayAt = now);
    }
    const list = drawnThings(world.things.list);
    placeStuckInList(list, stuckDartsOf(world), world.things.list, now);
    const shown = list.find((x) => x.id === id);
    if (shown && t.where === "away") drawn.push({ tick: now, p: [...shown.p] as Vec3 });
    for (const row of dartsHeldOf(world)) if (row.id === id) held.push({ tick: now, row: { ...row } });
    const inHand = drawnThings(world.things.list);
    if (placeDartsHeldInList(inHand, dartsHeldOf(world), world.things.list) > 0) heldDrawn.push({ tick: now, p: [...inHand.find((x) => x.id === id)!.p] as Vec3 });
  }
  const events = night.set.shop.dispatchedEvents().slice(eventsBefore).map((e) => ({ event: e.event, tick: e.raisedTick }));
  return { world, id: id!, hits, said, sounds, rows, drawn, held, heldDrawn, awayAt, events, ended: world.things.list.find((x) => x.id === id)!.where };
};

describe("the catch in the real night: the player's own hand throws a bought dart at a man", () => {
  it("(4) the table AS IT IS (from the table's 519fbec2f8): the dart is named once and taken away, use.darts.hit.<man> once, and the catch is heard (catch.palm)", () => {
    for (const man of ["Sal", "Vince"] as const) {
      const got = thrownAt(man, false);
      const hit = got.hits.find((h) => h.on === man);
      const told = `the table as it is, a dart at ${man}: hit on ${got.hits.map((h) => `${h.on}@${h.tick}`).join(", ") || "nothing"}; named on ${got.said.join(", ") || "no tick"}; events ${got.events.filter((e) => e.event.startsWith("use.") || e.event.startsWith("hands.")).map((e) => `${e.event}@${e.tick}`).join(", ") || "none"}; sounds ${got.sounds.map((s) => `${s.id}@${s.tick}`).join(", ") || "none"}; the dart ended "${got.ended}"`;
      console.log(`MEASURED ${told}`);
      expect(hit, told).toBeDefined();
      const key = `use.darts.hit.${man.toLowerCase()}`;
      expect(got.events.filter((e) => e.event === key).length, told).toBe(1);
      expect(got.said.length, told).toBe(1);
      // From the table's 519fbec2f8 the table of the tree takes the named dart: the catch is in the game.
      expect(got.ended, told).toBe("away");
      if (got.ended !== "away") {
        expect(got.sounds.some((s) => s.id === "darts.bounce"), told).toBe(true);
        expect(got.sounds.some((s) => s.id === "catch.palm"), told).toBe(false);
        expect(got.rows, told).toEqual([]);
      } else {
        // A table that takes a named dart away: the catch is heard (rows (5) and (6) hold the rest).
        expect(got.sounds.some((s) => s.id === "catch.palm"), told).toBe(true);
      }
    }
  });

  it("(5) the table's half played: Sal catches it (catch.palm on the tick after the hit, use.darts.hit.sal once, no darts.bounce off him, the dart gone and not drawn again)", () => {
    const got = thrownAt("Sal", true);
    const hit = got.hits.find((h) => h.on === "Sal")!;
    const told = `the table's half played, a dart at Sal: hit@${hit?.tick}; named on ${got.said.join(", ")}; events ${got.events.filter((e) => e.event.startsWith("use.")).map((e) => `${e.event}@${e.tick}`).join(", ")}; sounds ${got.sounds.map((s) => `${s.id}@${s.tick}`).join(", ")}`;
    console.log(`MEASURED ${told}`);
    expect(hit, told).toBeDefined();
    expect(got.said, told).toEqual([hit.tick]);
    expect(got.events.filter((e) => e.event === "use.darts.hit.sal").length, told).toBe(1);
    expect(got.sounds.filter((s) => s.id === "catch.palm").map((s) => s.tick), told).toEqual([hit.tick + 1]);
    expect(got.sounds.filter((s) => s.id === "darts.bounce" && s.tick >= hit.tick), told).toEqual([]);
    expect(got.ended).toBe("away");
    expect(got.rows, told).toEqual([]);
    expect(got.drawn, told).toEqual([]);
    expect(got.events.some((e) => e.event === "use.darts.bull"), told).toBe(false);
    // IN HIS HAND (world.shop.dartHeld; the lead's B8185, "dart catch including Sal's contact"): one row from the
    // tick he caught it, `from` where the dart was then, standing salShowSeconds; drawn there on each of those ticks.
    const caughtAt = hit.tick + 1;
    const show = Math.round(CATCH.salShowSeconds * hz);
    expect(got.held.map((h) => h.tick), told).toEqual(Array.from({ length: show }, (_, i) => caughtAt + i));
    const row = got.held[0]!.row;
    expect({ id: row.id, man: row.man, since: row.since, awayTick: row.awayTick, throwTick: row.throwTick }, told).toEqual({ id: got.id, man: "Sal", since: caughtAt, awayTick: caughtAt + show, throwTick: undefined });
    for (const h of got.held) expect(h.row).toEqual(row);
    expect(got.heldDrawn.map((h) => h.tick), told).toEqual(got.held.map((h) => h.tick));
    for (const h of got.heldDrawn) expect(h.p).toEqual(row.from);
    // The contact: no farther from Sal's seat than a man's reach (0.9 m, level).
    const sal = tablePort.layout(got.world).menEyes.Sal;
    expect(Math.hypot(row.from[0] - sal[0], row.from[2] - sal[2]), told).toBeLessThan(0.9);
  });

  it("(6) the table's half played: Vince catches it and throws it into the bull (catch.palm, then darts.board when it stands; no use.darts.bull; drawn on its way and in the board)", () => {
    const got = thrownAt("Vince", true);
    const hit = got.hits.find((h) => h.on === "Vince")!;
    const told = `the table's half played, a dart at Vince: hit@${hit?.tick}; named on ${got.said.join(", ")}; events ${got.events.filter((e) => e.event.startsWith("use.")).map((e) => `${e.event}@${e.tick}`).join(", ")}; sounds ${got.sounds.map((s) => `${s.id}@${s.tick}`).join(", ")}; rows ${got.rows.map((r) => `seen@${r.tick} from tick ${r.row.fromTick} stands ${r.row.tick}`).join(", ")}; drawn on ${got.drawn.length} ticks from ${got.drawn[0]?.tick}`;
    console.log(`MEASURED ${told}`);
    expect(hit, told).toBeDefined();
    expect(got.said, told).toEqual([hit.tick]);
    expect(got.events.filter((e) => e.event === "use.darts.hit.vince").length, told).toBe(1);
    expect(got.events.some((e) => e.event === "use.darts.bull"), told).toBe(false);
    const caughtAt = hit.tick + 1;
    expect(got.sounds.filter((s) => s.id === "catch.palm").map((s) => s.tick), told).toEqual([caughtAt]);
    expect(got.sounds.filter((s) => s.id === "darts.bounce" && s.tick >= hit.tick), told).toEqual([]);
    expect(got.rows.length, told).toBe(1);
    const row = got.rows[0]!.row;
    expect({ by: row.by, on: row.on, fromTick: row.fromTick, tick: row.tick, bull: row.bull }, told).toEqual({ by: "Vince", on: "dartboard", fromTick: caughtAt + HOLD, tick: caughtAt + HOLD + FLY, bull: undefined });
    expect(got.sounds.filter((s) => s.id === "darts.board").map((s) => s.tick), told).toEqual([row.tick]);
    expect(inBull(pointOf(row)), told).toBe(true);
    // While he holds it it is drawn in his hand (world.shop.dartHeld, the lead's B8190: "between accepted catch and
    // release ... drawn at from"); from the tick he throws it by its row of world.shop.stuck, nearer the board on
    // every tick, then still. No tick between the catch and the board is without it.
    expect(got.held.map((h) => h.tick), told).toEqual(Array.from({ length: HOLD }, (_, i) => caughtAt + i));
    expect({ id: got.held[0]!.row.id, man: got.held[0]!.row.man, from: got.held[0]!.row.from, since: got.held[0]!.row.since, throwTick: got.held[0]!.row.throwTick, awayTick: got.held[0]!.row.awayTick }, told).toEqual({ id: got.id, man: "Vince", from: row.from, since: caughtAt, throwTick: row.fromTick, awayTick: undefined });
    expect(got.heldDrawn.map((h) => h.tick), told).toEqual(got.held.map((h) => h.tick));
    for (const h of got.heldDrawn) expect(h.p).toEqual(row.from);
    expect(got.drawn[0]!.tick, told).toBe(row.fromTick);
    const farOf = (p: Vec3) => Math.hypot(p[0] - row.p[0], p[1] - row.p[1], p[2] - row.p[2]);
    for (let i = 1; i < got.drawn.length; i++) {
      if (got.drawn[i]!.tick <= row.tick) expect(farOf(got.drawn[i]!.p), `tick ${got.drawn[i]!.tick}`).toBeLessThan(farOf(got.drawn[i - 1]!.p));
      else expect(farOf(got.drawn[i]!.p)).toBe(0);
    }
    console.log(`MEASURED Vince's throw in the night: caught ${farOf(row.from!).toFixed(2)} m from where it stands; hit ${hit.tick}, in the board ${row.tick}: ${((row.tick - hit.tick) / hz).toFixed(2)} s`);
  });
});
