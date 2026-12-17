// THE BALL A MAN CATCHES AND GIVES BACK, THE SHOP'S HALF (src/shop/ballback.ts; kit/13-SHOP.md, section 5, `ball`:
// "A man it reaches may catch it and throw it back"; script/moments.json, G3.m07 Donnie "he throws it back when he
// has said it", G3.m09 Vince "he rolls it back across the felt"; kit/addenda/001-shop-lines.md: within reach of a
// free hand, Sal never).
//
// THE TABLE'S HALF OF THE GIVING BACK is the table's own (src/scenes/table/bought.ts, stepBought, its bc714a3941 of
// Dec 15, 2026): the shop names the caught ball for one tick in world.shop.back with the place and the speed it
// leaves the man with; the table sets it in the air there on its next step, and the table's own rules carry the
// ball from there. No hand of the test plays any of it in rows (4) to (6). The taking away of the caught ball is
// the table's own too (its 519fbec2f8).
// NO MAN'S ARM MOVES for a catch or a throw in any row: the men's bodies are not the shop's.
// Asserted by ticks; no wall time.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Thing, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { TABLE, insideReach } from "../src/scenes/table/layout";
import { KINDS, qLying, yawOf } from "../src/scenes/table/kinds";
import { footprintHolds, SIM } from "../src/scenes/table/things";
import { askBallCatch, BALL_CATCH, BALL_FALL_MPS2, ballBackOf, ballCatchHand, ballHandSide, ballInHandAt, ballStep, feltThingsOf, freeRun, heldBallsOf, newBallMemory, placeHeldBallsInList, shortRollOf, type BallBack, type FeltKinds, type FeltThing } from "../src/shop/ballback";
import { drawnThings, MAX_DRAWN_THINGS } from "../src/shop/things";

const hz = config.clock.tickHz;
const LEAST = Math.round(BALL_CATCH.holdSeconds * hz);
const MOST = Math.round(BALL_CATCH.mostHoldSeconds * hz);
const WAIT = Math.round(BALL_CATCH.lineWaitSeconds * hz);
const kindSizeOf: FeltKinds = { kindOf: (kind) => KINDS[kind], yawOf };
type Man = "Sal" | "Vince" | "Donnie";
const ball = (id: string, p: Vec3): Thing => ({ id, kind: "ball", p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: false, heldBy: null, where: "air", owner: "You", data: { bought: id } }) as Thing;
const DONNIE = { action: "idle", handL: [0.55, 0.79, 0.17] as Vec3, handR: [0.55, 0.79, -0.17] as Vec3 };
const VINCE = { action: "idle", handL: [-0.55, 0.79, -0.17] as Vec3, handR: [-0.55, 0.79, 0.17] as Vec3 };
const roomOf = (list: Thing[], more: Record<string, unknown> = {}): World => ({ things: { list, happened: [] }, men: { Donnie: DONNIE, Vince: VINCE, Sal: { action: "idle", handL: [0.17, 0.79, -0.55], handR: [-0.17, 0.79, -0.55] } }, ...more }) as unknown as World;
const step = (world: World, tick: number, mem: ReturnType<typeof newBallMemory>) => ballStep(world, tick, hz, mem, TABLE.feltY, TABLE.feltRadius);
const shopOf = (world: World) => world.shop as unknown as { usedUp?: string[]; back?: BallBack[] };

describe("the catch and the giving back by their own steps (no night)", () => {
  it("(1) within reach of a free hand: Donnie and Vince, the nearer hand, no farther than reachM, idle; Sal never; a busy man, a man with no hands, a ball at his head: not caught", () => {
    expect(BALL_CATCH.men).toEqual(["Donnie", "Vince"]);
    expect(BALL_FALL_MPS2).toBe(SIM.gravity);
    expect(KINDS.ball!.size[0] / 2).toBeLessThanOrEqual(BALL_CATCH.inHandUpM);
    const world = roomOf([]);
    expect(ballCatchHand(world, "Donnie", [0.65, 0.87, 0.14])).toEqual(DONNIE.handL);
    expect(ballCatchHand(world, "Donnie", [0.65, 0.87, -0.14])).toEqual(DONNIE.handR);
    expect(ballCatchHand(world, "Vince", [-0.64, 0.87, 0.11])).toEqual(VINCE.handR);
    // Vince has it in his right hand whichever hand it came to (BALL_CATCH.handOf); who catches is by the nearer hand:
    // 0.44 m over his left hand is in reach of it and 0.55 m from his right.
    expect(BALL_CATCH.handOf).toEqual({ Vince: "handR" });
    expect(ballCatchHand(world, "Vince", [-0.64, 0.87, -0.14])).toEqual(VINCE.handR);
    expect(ballCatchHand(world, "Vince", [-0.55, 0.79 + 0.44, -0.17])).toEqual(VINCE.handR);
    expect(ballCatchHand(world, "Vince", [-0.55, 0.79 + BALL_CATCH.reachM + 0.01, -0.6])).toBeNull();
    // His head as he sits (0.86, 1.28, 0): 0.6 m from a hand on the rail.
    expect(ballCatchHand(world, "Donnie", [0.86, 1.28, 0])).toBeNull();
    // On the edge of the reach, and a finger past it.
    expect(ballCatchHand(world, "Donnie", [0.55, 0.79 + BALL_CATCH.reachM, 0.17])).toEqual(DONNIE.handL);
    expect(ballCatchHand(world, "Donnie", [0.55, 0.79 + BALL_CATCH.reachM + 0.01, 0.6])).toBeNull();
    expect(ballCatchHand(world, "Sal", [0.02, 0.89, -0.61])).toBeNull();
    expect(ballCatchHand(roomOf([], { men: { Donnie: { ...DONNIE, action: "ante" } } }), "Donnie", [0.65, 0.87, 0.14])).toBeNull();
    expect(ballCatchHand(roomOf([], { men: { Donnie: { action: "idle" } } }), "Donnie", [0.65, 0.87, 0.14])).toBeNull();
    expect(ballCatchHand(roomOf([], { men: {} }), "Donnie", [0.65, 0.87, 0.14])).toBeNull();
    expect(ballCatchHand(world, "Donnie", [Number.NaN, 0, 0])).toBeNull();
  });

  it("(2) Vince: the ball is named on the tick it is asked; set away by the next, it is caught and in his hand; holdSeconds on it is given back: on the felt before him, level, at roll.mps toward the player; out of his hand once it is in the air", () => {
    const b = ball("bought.3", [-0.62, 0.9, 0.12]);
    const mem = newBallMemory();
    askBallCatch(mem, b.id, "Vince", VINCE.handR);
    const first = step(roomOf([b]), 100, mem);
    expect([first.ask, first.caught, first.missed, first.back]).toEqual([["bought.3"], [], [], []]);
    b.where = "away";
    const second = step(roomOf([b]), 101, mem);
    expect(second.caught).toEqual([{ id: "bought.3", man: "Vince", hand: VINCE.handR }]);
    expect(second.changed).toBe(true);
    expect(mem.held).toEqual([{ id: "bought.3", man: "Vince", p: ballInHandAt("Vince", VINCE.handR, "handR"), hand: VINCE.handR, since: 101 }]);
    // Drawn in his hand while it is away.
    const list = drawnThings([]);
    expect(placeHeldBallsInList(list, mem.held, [b], MAX_DRAWN_THINGS)).toBe(1);
    expect(list[0]!.p).toEqual(mem.held[0]!.p);
    let backAt = -1;
    let back: BallBack | null = null;
    for (let t = 102; t <= 101 + LEAST + 3; t++) {
      const got = step(roomOf([b]), t, mem);
      if (got.back.length > 0) (backAt = t), (back = got.back[0]!);
    }
    expect(backAt, "the tick he gives it back on").toBe(101 + LEAST);
    expect(back!.id).toBe("bought.3");
    // On the felt: its underside clear of it by a millimetre; inside the felt's edge; before Vince.
    expect(back!.p[1] - KINDS.ball!.size[1] / 2 - TABLE.feltY).toBeCloseTo(0.001, 6);
    expect(Math.hypot(back!.p[0], back!.p[2])).toBeCloseTo(TABLE.feltRadius - BALL_CATCH.roll.inFromEdgeM, 6);
    expect(back!.p[0]).toBeLessThan(0);
    expect(back!.v[1]).toBe(0);
    expect(Math.hypot(back!.v[0], back!.v[2])).toBeCloseTo(BALL_CATCH.roll.mps, 9);
    // Toward the place on the felt before the player.
    const way = [BALL_CATCH.roll.toward[0] - back!.p[0], BALL_CATCH.roll.toward[1] - back!.p[2]];
    expect((way[0]! * back!.v[0] + way[1]! * back!.v[2]) / (Math.hypot(way[0]!, way[1]!) * BALL_CATCH.roll.mps)).toBeCloseTo(1, 9);
    // The straight way passes the middle of the table (the pot) no nearer than 0.25 m.
    const nearest = Math.abs(back!.p[0] * back!.v[2] - back!.p[2] * back!.v[0]) / BALL_CATCH.roll.mps;
    expect(nearest).toBeGreaterThan(0.25);
    // Still in his hand until the table has it in the air; said once only.
    expect(mem.held.length).toBe(1);
    // FROM THE TICK IT IS GIVEN BACK the row says where it leaves him and how, and the ball is drawn there (the
    // lead's B8190: "his held ball on backTick drawn at back.p"), no longer where his hand had it.
    expect(mem.held[0]!.backTick).toBe(101 + LEAST);
    expect(mem.held[0]!.back).toEqual({ p: back!.p, v: back!.v, how: "roll" });
    const drawnBack = drawnThings([]);
    expect(placeHeldBallsInList(drawnBack, mem.held, [b], MAX_DRAWN_THINGS)).toBe(1);
    expect(drawnBack[drawnBack.length - 1]!.p).toEqual(back!.p);
    expect(drawnBack[drawnBack.length - 1]!.p).not.toEqual(mem.held[0]!.p);
    expect(step(roomOf([b]), 101 + LEAST + 4, mem).back).toEqual([]);
    b.where = "air";
    expect(step(roomOf([b]), 101 + LEAST + 5, mem).changed).toBe(true);
    expect(mem.held).toEqual([]);
    expect(placeHeldBallsInList(drawnThings([]), mem.held, [b], MAX_DRAWN_THINGS)).toBe(0);
  });

  it("(3) left where it is by the table, it is missed; a ball in a hand, a thing that is no ball, a ball not bought: not asked; a ball a man has is not asked again", () => {
    const b = ball("bought.3", [0.62, 0.9, 0.12]);
    const mem = newBallMemory();
    askBallCatch(mem, b.id, "Donnie", DONNIE.handL);
    step(roomOf([b]), 100, mem);
    expect(step(roomOf([b]), 101, mem).missed).toEqual([{ id: "bought.3", man: "Donnie", hand: DONNIE.handL }]);
    expect(mem.held).toEqual([]);
    for (const odd of [{ ...ball("bought.4", [0, 1, 0]), heldBy: "left" }, { ...ball("bought.5", [0, 1, 0]), kind: "dart" }, { ...ball("bought.6", [0, 1, 0]), data: {} }] as unknown as Thing[]) {
      const m = newBallMemory();
      askBallCatch(m, odd.id, "Donnie", DONNIE.handL);
      const got = step(roomOf([odd]), 100, m);
      expect([got.ask, got.missed.map((c) => c.id)]).toEqual([[], [odd.id]]);
    }
    const m = newBallMemory();
    askBallCatch(m, "x", "Sal", [0, 0, 0]);
    expect(m.toCatch).toEqual([]);
    const c = ball("bought.7", [0.62, 0.9, 0.12]);
    askBallCatch(m, c.id, "Donnie", DONNIE.handL);
    step(roomOf([c]), 100, m);
    c.where = "away";
    step(roomOf([c]), 101, m);
    askBallCatch(m, c.id, "Donnie", DONNIE.handL);
    expect(m.toCatch).toEqual([]);
  });

  it("(4a) Donnie: he gives it back when he has said his line (never before holdSeconds, never later than mostHoldSeconds); his throw reaches the place before the player's chest in flySeconds", () => {
    const talkOf = (lines: unknown[], where: "coming" | "speaking") => ({ talk: { started: [], speaking: where === "speaking" ? lines : [], coming: where === "coming" ? lines : [] } });
    const caughtBy = (more: (tick: number) => Record<string, unknown>, until: number) => {
      const b = ball("bought.3", [0.62, 0.9, 0.12]);
      const mem = newBallMemory();
      askBallCatch(mem, b.id, "Donnie", DONNIE.handL);
      step(roomOf([b]), 100, mem);
      b.where = "away";
      step(roomOf([b]), 101, mem);
      for (let t = 102; t <= until; t++) {
        const got = step(roomOf([b], more(t)), t, mem);
        if (got.back.length > 0) return { tick: t, back: got.back[0]! };
      }
      return null;
    };
    // No line of his: he waits lineWaitSeconds from the catch for it to begin, then gives it back.
    expect(WAIT).toBeGreaterThanOrEqual(LEAST);
    expect(caughtBy(() => ({}), 2000)!.tick).toBe(101 + WAIT);
    // His line of the catch: coming from tick 103, said from 113 to 300: back on the first tick it is in no list.
    const line = { lineId: "G3.08", speaker: "Donnie", what: "line", startTick: 113, endTick: 300, cutTick: null, momentId: "G3.m07" };
    const said = caughtBy((t) => (t < 103 ? {} : t < 113 ? talkOf([line], "coming") : t <= 300 ? talkOf([line], "speaking") : talkOf([], "speaking")), 2000)!;
    expect(said.tick).toBe(301);
    // The line said out before the wait is over (113 to 150): back on the tick after its end, not at the wait's end.
    expect(150).toBeLessThan(101 + WAIT);
    expect(caughtBy((t) => (t < 113 ? {} : t <= 150 ? talkOf([{ ...line, endTick: 150 }], "speaking") : talkOf([], "speaking")), 2000)!.tick).toBe(151);
    // A sound of his, a line of his that was cut: not waited for past the wait.
    for (const other of [{ ...line, what: "sound" }, { ...line, cutTick: 120 }]) expect(caughtBy(() => talkOf([other], "speaking"), 2000)!.tick).toBe(101 + WAIT);
    // ANOTHER MAN'S LINE under way (the talk says one line after another: his own does not begin while it is said):
    // the wait counts from its last tick; one that never ends: back at the most; a sound of another man's, a cut
    // line of another man's: not waited for.
    const sals = { ...line, lineId: "G1.01", speaker: "Sal", startTick: 60, endTick: 101 + WAIT + 40 };
    expect(caughtBy((t) => (t <= sals.endTick ? talkOf([sals], "speaking") : {}), 2000)!.tick).toBe(sals.endTick + WAIT);
    expect(caughtBy(() => talkOf([sals], "speaking"), 2000)!.tick).toBe(101 + MOST);
    for (const other of [{ ...sals, what: "sound" }, { ...sals, cutTick: 120 }]) expect(caughtBy(() => talkOf([other], "speaking"), 2000)!.tick).toBe(101 + WAIT);
    // ... and his line of the catch, begun the tick after Sal's ended (later than the wait from the catch), is said out.
    const late = { ...line, startTick: sals.endTick + 1, endTick: sals.endTick + 200 };
    expect(late.startTick).toBeGreaterThan(101 + WAIT);
    expect(caughtBy((t) => (t <= sals.endTick ? talkOf([sals], "speaking") : t <= late.endTick ? talkOf([late], "speaking") : {}), 2000)!.tick).toBe(late.endTick + 1);
    // A line of his that began before the catch and is under way to tick 200: said out first, and the wait for his
    // line of the catch counts from its last tick.
    expect(caughtBy((t) => (t <= 200 ? talkOf([{ ...line, startTick: 90, endTick: 200 }], "speaking") : {}), 2000)!.tick).toBe(200 + WAIT);
    // ... and his line of the catch, begun inside that wait (230 to 400), is said out.
    expect(caughtBy((t) => (t <= 200 ? talkOf([{ ...line, startTick: 90, endTick: 200 }], "speaking") : t >= 230 && t <= 400 ? talkOf([{ ...line, startTick: 230, endTick: 400 }], "speaking") : {}), 2000)!.tick).toBe(401);
    // A line that never ends: back at the most.
    expect(caughtBy(() => talkOf([line], "speaking"), 2000)!.tick).toBe(101 + MOST);
    // The throw: from over his hand and toward the middle, and by the fall's own sum at `to` after flySeconds.
    const { p, v } = said.back;
    const t = BALL_CATCH.throw;
    expect(p[1]).toBeCloseTo(DONNIE.handL[1] + t.upM, 9);
    expect(Math.hypot(p[0], p[2])).toBeCloseTo(Math.hypot(DONNIE.handL[0], DONNIE.handL[2]) - t.inM, 9);
    const s = t.flySeconds;
    const at: Vec3 = [p[0] + v[0] * s, p[1] + v[1] * s - (BALL_FALL_MPS2 * s * s) / 2, p[2] + v[2] * s];
    for (let i = 0; i < 3; i++) expect(at[i]).toBeCloseTo(t.to[i]!, 9);
    const top = p[1] + (v[1] * v[1]) / (2 * BALL_FALL_MPS2);
    console.log(`MEASURED Donnie's throw by the sum: from ${p.map((x) => x.toFixed(2))} at ${v.map((x) => x.toFixed(2))} m/s (${Math.hypot(...v).toFixed(2)} m/s), its top ${top.toFixed(2)} m over the floor, at ${t.to.join(", ")} after ${s} s`);
    // Under the lamp's shade (kit: the lamp hangs over the middle of the table): the top of the way is under 1.6 m.
    expect(top).toBeLessThan(1.6);
    expect(ballBackOf("Donnie", DONNIE.handL, TABLE.feltY, TABLE.feltRadius)).toEqual({ p, v, how: "throw" });
  });
});

/**
 * The real night (night.later, seed 1987): the ball is bought by the card's own press, the left hand takes it by
 * the hands' own take and tosses it at the man by the hands' own toss (as tests/shop.catch.test.ts does the dart).
 * The table's read of world.shop.back is the table's own: the test sets nothing.
 */
const thrownAt = (man: Man, ticks = 900) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:ball");
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.kind === "ball");
    if (t && t.asleep) id = t.id;
  }
  expect(id, "the ball was not served in 2,400 ticks").not.toBeNull();
  night.engine.step(120);
  const eyes = tablePort.layout(world).menEyes[man];
  hands.add([{ do: "take", hand: "left", thing: id! }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
  const eventsBefore = night.set.shop.dispatchedEvents().length;
  // A hit on a man is kept with the man as he stood on that tick (the lead's B10167): what he did, his cards, the hands
  // he carried something in, and the hand and its side the catch's own rule gives for the hit there, as copies no
  // later tick writes (frozen). The world after the ticks of
  // this night is a later one (MEASURED on bd89d6abae: Donnie, hit on 1101 while "idle", is in "lean back" from 1835).
  const hits: { tick: number; on: string; at: Vec3; hand: Readonly<Vec3> | null; side: "handL" | "handR" | null; was: Readonly<{ action: string; cards: string; carried: readonly string[] }> }[] = [];
  let caught: { tick: number; man: string; hand: Vec3; since: number } | null = null;
  const landed: { tick: number; on: string; at: Vec3 }[] = [];
  const named: number[] = [];
  const backs: { tick: number; row: BallBack; freeM: number; onFelt: number; stood: { id: string; p: Vec3 }[] }[] = [];
  const sounds: { tick: number; id: string }[] = [];
  const lines: { tick: number; id: string; end: number }[] = [];
  const drawn: { tick: number; p: Vec3 }[] = [];
  const way: { tick: number; p: Vec3; where: string }[] = [];
  let heard = world.sound.events.length;
  let awayAt = -1;
  let airAt = -1;
  for (let i = 0; i < ticks; i++) {
    night.engine.step(1);
    // Every tick written down here is the step's own: world.tick after the step, less one.
    const now = world.tick - 1;
    const t = world.things.list.find((x) => x.id === id)!;
    for (const r of world.things.happened) {
      if (r.id !== id) continue;
      if (r.what === "hit") {
        const his = (world.men as unknown as Record<string, { action?: string; cards?: string; carried?: { hand: string }[] } | undefined>)[r.on];
        const hand = ballCatchHand(world, r.on, r.at);
        hits.push({ tick: now, on: r.on, at: [...(r.at as Vec3)] as Vec3, hand: hand && Object.freeze([hand[0], hand[1], hand[2]] as Vec3), side: hand && ballHandSide(world, r.on, hand), was: Object.freeze({ action: his?.action ?? "", cards: his?.cards ?? "", carried: Object.freeze((his?.carried ?? []).map((c) => c.hand)) }) });
      }
      if (r.what === "landed") landed.push({ tick: now, on: r.on, at: [...(r.at as Vec3)] as Vec3 });
    }
    for (; heard < world.sound.events.length; heard++) {
      const e = world.sound.events[heard] as unknown as { id: string };
      if (e.id.startsWith("ball.") || e.id.startsWith("catch.") || e.id === "hit.body") sounds.push({ tick: now, id: e.id });
    }
    for (const l of world.talk.started) if (l.speaker === man && l.what === "line") lines.push({ tick: now, id: l.lineId, end: l.endTick });
    if (awayAt < 0 && t.where === "away") awayAt = now;
    if (awayAt >= 0 && airAt < 0 && t.where !== "away") airAt = now;
    if (shopOf(world).usedUp?.includes(id!)) named.push(now);
    // The shop's own row of the ball in a man's hand, on the first tick it is there.
    const has = heldBallsOf(world).find((h) => h.id === id);
    if (has && caught === null) caught = { tick: now, man: has.man, hand: [...has.hand] as Vec3, since: has.since };
    const list = drawnThings(world.things.list);
    placeHeldBallsInList(list, heldBallsOf(world), world.things.list, MAX_DRAWN_THINGS, now);
    const shown = list.find((x) => x.id === id);
    if (shown && t.where === "away") drawn.push({ tick: now, p: [...shown.p] as Vec3 });
    if (airAt >= 0 || backs.length > 0) way.push({ tick: now, p: [...t.p] as Vec3, where: t.where });
    for (const row of shopOf(world).back ?? []) {
      if (row.id !== id) continue;
      // How far its way is free of what stands on the felt (a measure for the print; the world is one step on).
      const felt = feltThingsOf(world, id!, TABLE.feltY, TABLE.feltRadius, kindSizeOf);
      const flat = Math.hypot(row.v[0], row.v[2]);
      backs.push({ tick: now, row: { id: row.id, p: [...row.p] as Vec3, v: [...row.v] as Vec3 }, freeM: flat > 0 ? freeRun([row.p[0], row.p[2]], [row.v[0] / flat, row.v[2] / flat], BALL_CATCH.roll.farM, felt) : 0, onFelt: felt.length, stood: world.things.list.filter((x) => x.id !== id && x.where === "table" && x.heldBy === null).map((x) => ({ id: x.id, p: [...x.p] as Vec3 })) });
    }
  }
  const events = night.set.shop.dispatchedEvents().slice(eventsBefore).map((e) => ({ event: e.event, tick: e.raisedTick }));
  const end = world.things.list.find((x) => x.id === id)!;
  return { world, id: id!, hits, caught, landed, named, backs, sounds, lines, drawn, way, awayAt, airAt, events, ended: end.where, endP: [...end.p] as Vec3, endAsleep: end.asleep };
};
const f = (p: readonly number[]) => p.map((x) => x.toFixed(2)).join(", ");
const toldOf = (man: Man, got: ReturnType<typeof thrownAt>) =>
  `a ball at ${man}: hit ${got.hits.map((h) => `${h.on}@${h.tick} at ${f(h.at)}${h.on === man ? ` (he was "${h.was.action}", cards ${h.was.cards}, carried ${h.was.carried.join("") || "nothing"}, hand ${h.hand ? `${h.side} ${f(h.hand)}` : "none"})` : ""}`).join("; ") || "nothing"}; had by ${got.caught ? `${got.caught.man} from ${got.caught.since} over ${f(got.caught.hand)}` : "no man"}; named ${got.named.join(", ") || "never"}; away from ${got.awayAt}; back said ${got.backs.map((b) => `@${b.tick} from ${f(b.row.p)} at ${f(b.row.v)} m/s`).join("; ") || "never"}; in the air again ${got.airAt}; events ${
    got.events
      .filter((e) => e.event.startsWith("use.") || e.event.startsWith("hands."))
      .map((e) => `${e.event}@${e.tick}`)
      .join(", ") || "none"
  }; sounds ${got.sounds.map((s) => `${s.id}@${s.tick}`).join(", ") || "none"}; his lines ${got.lines.map((l) => `${l.id}@${l.tick} to ${l.end}`).join(", ") || "none"}; landed ${got.landed.map((l) => `${l.on}@${l.tick}`).join(", ") || "nowhere"}; ends ${got.ended} at ${f(got.endP)}`;

describe("Vince's roll finds the way that runs farthest free", () => {
  const hand = VINCE.handR;
  const R = TABLE.feltRadius - BALL_CATCH.roll.inFromEdgeM;
  it("(4b) freeRun, walked in steps of stepM: a thing on the way stops the run where the ball's edge and the kept clearance meet it; a thing beside the way, behind it or past `most` does not; a ball set on a thing runs 0; a box is met by its own outline, turned as it lies", () => {
    const r = BALL_CATCH.roll;
    const keep = r.ballRadiusM + r.clearM;
    const on: FeltThing = { x: 0.3, z: 0, r: 0.05 };
    const stops = 0.3 - on.r - keep;
    expect(freeRun([0, 0], [1, 0], 0.45, [])).toBe(0.45);
    const run = freeRun([0, 0], [1, 0], 0.45, [on]);
    expect(run).toBeGreaterThanOrEqual(stops - 1e-12);
    expect(run).toBeLessThan(stops + r.stepM);
    expect(freeRun([0, 0], [1, 0], 0.45, [{ ...on, z: on.r + keep + 0.001 }])).toBe(0.45);
    expect(freeRun([0, 0], [1, 0], 0.45, [{ ...on, z: on.r + keep - 0.001 }])).toBeLessThan(0.3);
    expect(freeRun([0, 0], [1, 0], 0.45, [{ ...on, x: -0.3 }])).toBe(0.45);
    expect(freeRun([0, 0], [1, 0], 0.2, [on])).toBe(0.2);
    expect(freeRun([0, 0], [1, 0], 0.45, [{ ...on, x: 0.02 }])).toBe(0);
    expect(freeRun([0, 0], [1, 0], 0.45, [{ x: 0.4, z: 0, r: 0.01 }, on])).toBe(run);
    // A banded stack (134 by 63 mm) 0.3 m on, its long side along the way and across it: met 67 and 31.5 mm before its middle.
    const [w, d] = [KINDS.stack!.size[0] / 2, KINDS.stack!.size[2] / 2];
    const stack = (yaw: number): FeltThing => ({ x: 0.3, z: 0, r: Math.hypot(w, d), box: { hx: w, hz: d, c: Math.cos(yaw), s: Math.sin(yaw) } });
    const along = freeRun([0, 0], [1, 0], 0.45, [stack(0)]);
    const across = freeRun([0, 0], [1, 0], 0.45, [stack(Math.PI / 2)]);
    expect(along).toBeGreaterThanOrEqual(0.3 - w - keep - 1e-12);
    expect(along).toBeLessThan(0.3 - w - keep + r.stepM);
    expect(across).toBeGreaterThanOrEqual(0.3 - d - keep - 1e-12);
    expect(across).toBeLessThan(0.3 - d - keep + r.stepM);
    // Beside the way: the stack lying along it is passed 70 mm to the side (its half depth 31.5 and the 35 kept); lying across it, it is not.
    expect(freeRun([0, 0.07], [1, 0], 0.45, [stack(0)])).toBe(0.45);
    expect(freeRun([0, 0.07], [1, 0], 0.45, [stack(Math.PI / 2)])).toBeLessThan(0.3);
    // The box's turn is the table's own (footprintHolds of src/scenes/table/things.ts): a place the table says the turned stack covers stops a ball set on it.
    for (const yaw of [0.3, -1.1, 2.4]) {
      const t = { id: "s", kind: "stack", p: [0.1, TABLE.feltY + 0.003, 0.05], q: qLying(yaw), v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You", data: {} } as unknown as Thing;
      const [o] = feltThingsOf(roomOf([t]), "x", TABLE.feltY, TABLE.feltRadius, kindSizeOf);
      for (let i = 0; i < 40; i++) {
        const px = 0.1 + ((i % 8) - 3.5) * 0.02;
        const pz = 0.05 + (Math.floor(i / 8) - 2) * 0.02;
        if (footprintHolds(t, px, pz)) expect(freeRun([px, pz], [1, 0], 0.45, [o!]), `yaw ${yaw}, place ${px}, ${pz}`).toBe(0);
      }
      // ... and a place the kept clearance and a finger outside its outline along its own long side does not.
      const out = w + keep + 0.002;
      expect(freeRun([0.1 + Math.cos(yaw) * out, 0.05 - Math.sin(yaw) * out], [Math.cos(yaw), -Math.sin(yaw)], 0.1, [o!]), `yaw ${yaw}, past its end`).toBe(0.1);
    }
  });

  it("(4c) a bare felt: from before his hand straight at the place before the player; a thing on that way: he sets it down round the felt or aims to the side, where the way is free to farM; a card or a paper on the way is rolled over; what stands on the felt is read from the world (on the table, in no hand, within the felt, higher than overM)", () => {
    const r = BALL_CATCH.roll;
    const bare = ballBackOf("Vince", hand, TABLE.feltY, TABLE.feltRadius);
    const k = R / Math.hypot(hand[0], hand[2]);
    expect(bare.p[0]).toBeCloseTo(hand[0] * k, 9);
    expect(bare.p[2]).toBeCloseTo(hand[2] * k, 9);
    expect(bare.freeM).toBe(r.farM);
    // A glass 0.2 m on, on the straight way.
    const d = [bare.v[0] / r.mps, bare.v[2] / r.mps];
    const glass: FeltThing = { x: bare.p[0] + d[0]! * 0.2, z: bare.p[2] + d[1]! * 0.2, r: KINDS.glass!.size[0] / 2 };
    const round = ballBackOf("Vince", hand, TABLE.feltY, TABLE.feltRadius, [glass]);
    expect([round.p, round.v]).not.toEqual([bare.p, bare.v]);
    expect(round.freeM).toBe(r.farM);
    expect(Math.hypot(round.p[0], round.p[2])).toBeCloseTo(R, 9);
    expect(Math.hypot(round.v[0], round.v[2])).toBeCloseTo(r.mps, 9);
    expect(freeRun([round.p[0], round.p[2]], [round.v[0] / r.mps, round.v[2] / r.mps], r.farM, [glass])).toBe(r.farM);
    // The straight way with the glass on it is shorter than that.
    expect(freeRun([bare.p[0], bare.p[2]], [d[0]!, d[1]!], r.farM, [glass])).toBeLessThan(0.2);
    // Read from the world: the glass counts; a card on the felt, a glass in a hand, a glass on the floor, the ball itself do not.
    const at = (id: string, kind: string, more: Partial<Thing> = {}): Thing => ({ id, kind, p: [glass.x, TABLE.feltY + KINDS[kind]!.size[1] / 2, glass.z], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You", data: {}, ...more }) as Thing;
    const read = (list: Thing[]) => feltThingsOf(roomOf(list), "bought.3", TABLE.feltY, TABLE.feltRadius, kindSizeOf);
    expect(read([at("glass.You", "glass")])).toEqual([glass]);
    expect(read([at("card.1", "card"), at("house_card", "house_card"), at("g2", "glass", { heldBy: "left" }), at("g3", "glass", { where: "floor" }), at("bought.3", "ball"), at("g4", "glass", { p: [0.9, 0.8, 0] })])).toEqual([]);
    // A banded stack (6 mm) counts: a box reaches half its diagonal.
    expect(read([at("stack.Vince.0", "stack")])).toEqual([{ x: glass.x, z: glass.z, r: Math.hypot(KINDS.stack!.size[0], KINDS.stack!.size[2]) / 2, box: { hx: KINDS.stack!.size[0] / 2, hz: KINDS.stack!.size[2] / 2, c: 1, s: 0 } }]);
    // By the step: the ball he gives back takes the way round the glass.
    const b = ball("bought.3", [-0.62, 0.9, 0.12]);
    const mem = newBallMemory();
    askBallCatch(mem, b.id, "Vince", hand);
    const room = roomOf([b, at("glass.You", "glass")]);
    ballStep(room, 100, hz, mem, TABLE.feltY, TABLE.feltRadius, kindSizeOf);
    b.where = "away";
    let back: BallBack | null = null;
    for (let t = 101; t <= 101 + LEAST && back === null; t++) back = ballStep(room, t, hz, mem, TABLE.feltY, TABLE.feltRadius, kindSizeOf).back[0] ?? null;
    expect(back).toEqual({ id: "bought.3", p: round.p, v: round.v });
    expect([bare.how, round.how]).toEqual(["roll", "roll"]);
  });

  it("(4d) no way on the felt free to farM: Vince does not roll it, he throws it as Donnie does, from over the hand that had it to the place before the player's chest; one way free again and he rolls", () => {
    const r = BALL_CATCH.roll;
    // A wall of glasses across the felt between him and the player, 0.2 m before every place he would set it down.
    const wall: FeltThing[] = [];
    for (let i = -30; i <= 30; i++) wall.push({ x: -0.2, z: i * 0.02, r: 0.04 });
    for (let i = -30; i <= 30; i++) wall.push({ x: i * 0.02, z: 0.25, r: 0.04 });
    const full = ballBackOf("Vince", hand, TABLE.feltY, TABLE.feltRadius, wall);
    expect(full.how).toBe("throw");
    expect(full.freeM!).toBeLessThan(r.farM);
    const t = BALL_CATCH.throw;
    expect(full.p[1]).toBeCloseTo(hand[1] + t.upM, 9);
    expect(Math.hypot(full.p[0], full.p[2])).toBeCloseTo(Math.hypot(hand[0], hand[2]) - t.inM, 9);
    const s = t.flySeconds;
    const at: Vec3 = [full.p[0] + full.v[0] * s, full.p[1] + full.v[1] * s - (BALL_FALL_MPS2 * s * s) / 2, full.p[2] + full.v[2] * s];
    for (let i = 0; i < 3; i++) expect(at[i]).toBeCloseTo(t.to[i]!, 9);
    expect(full.p[1] + (full.v[1] * full.v[1]) / (2 * BALL_FALL_MPS2)).toBeLessThan(1.6);
    // The same throw as with no felt read at all, but for what it says of the roll.
    const bare = ballBackOf("Vince", hand, TABLE.feltY, TABLE.feltRadius);
    expect(bare.how).toBe("roll");
    // A way that is free to its own end, shorter than farM, is a roll (nothing asked past the place it rolls to).
    expect(ballBackOf("Vince", hand, TABLE.feltY, TABLE.feltRadius, []).how).toBe("roll");
    // By the step: the ball he gives back is thrown.
    const at2 = (i: number, x: number, z: number): Thing => ({ id: `glass.${i}`, kind: "glass", p: [x, TABLE.feltY + KINDS.glass!.size[1] / 2, z], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You", data: {} }) as Thing;
    const b = ball("bought.3", [-0.62, 0.9, 0.12]);
    const list: Thing[] = [b];
    for (let i = -30; i <= 30; i++) list.push(at2(i + 100, -0.2, i * 0.02), at2(i + 200, i * 0.02, 0.25));
    const room = roomOf(list);
    const mem = newBallMemory();
    askBallCatch(mem, b.id, "Vince", hand);
    ballStep(room, 100, hz, mem, TABLE.feltY, TABLE.feltRadius, kindSizeOf);
    b.where = "away";
    let back: BallBack | null = null;
    for (let tk = 101; tk <= 101 + LEAST && back === null; tk++) back = ballStep(room, tk, hz, mem, TABLE.feltY, TABLE.feltRadius, kindSizeOf).back[0] ?? null;
    expect(back!.p[1]).toBeCloseTo(hand[1] + t.upM, 9);
    expect(back!.v[1]).toBeGreaterThan(0);
  });
  it("(4e) THE SHORT ROLL (the lead's B8045): the felt's edge walled off and the player's reach handed in, Vince does not throw: he sets the ball down on a free place no farther than armM from his hand and rolls it a way that is free to shortM past its end, leastM long or longer, back toward the player, ending inside the reach, at the speed that stops it there; no reach in his reach, or no free place: he throws", () => {
    const r = BALL_CATCH.roll;
    const reach = (x: number, z: number) => insideReach([x, z]);
    // The ball's slowing on the felt is the table's own: its kind's drag times the fall.
    expect(r.slowMps2).toBeCloseTo(KINDS.ball!.drag * SIM.gravity, 12);
    const wall: FeltThing[] = [];
    for (let i = -30; i <= 30; i++) wall.push({ x: -0.2, z: i * 0.02, r: 0.04 });
    for (let i = -30; i <= 30; i++) wall.push({ x: i * 0.02, z: 0.25, r: 0.04 });
    // No reach handed in: the throw, as (4d).
    expect(ballBackOf("Vince", hand, TABLE.feltY, TABLE.feltRadius, wall).how).toBe("throw");
    const got = ballBackOf("Vince", hand, TABLE.feltY, TABLE.feltRadius, wall, reach);
    expect(got.how).toBe("roll");
    const short = shortRollOf(hand, TABLE.feltY, TABLE.feltRadius, wall, reach)!;
    expect([got.p, got.v, got.end, got.freeM]).toEqual([short.p, short.v, short.end, short.lenM]);
    // Set down on the felt, level, on a free place his arm reaches, inside the felt's edge.
    expect(short.p[1]).toBeCloseTo(TABLE.feltY + r.overFeltM, 12);
    expect(short.v[1]).toBe(0);
    expect(Math.hypot(short.p[0] - hand[0], short.p[2] - hand[2])).toBeLessThanOrEqual(r.armM);
    expect(short.armM).toBeCloseTo(Math.hypot(short.p[0] - hand[0], short.p[2] - hand[2]), 12);
    expect(Math.hypot(short.p[0], short.p[2])).toBeLessThanOrEqual(TABLE.feltRadius - r.edgeM);
    const mps = Math.hypot(short.v[0], short.v[2]);
    const d: [number, number] = [short.v[0] / mps, short.v[2] / mps];
    expect(freeRun([short.p[0], short.p[2]], d, short.lenM + r.shortM, wall)).toBeGreaterThanOrEqual(short.lenM + r.shortM - 1e-9);
    // Long enough to be a roll, to its said end, which is in the player's reach and on the felt.
    expect(short.lenM).toBeGreaterThanOrEqual(r.leastM);
    expect(short.end[0]).toBeCloseTo(short.p[0] + d[0] * short.lenM, 9);
    expect(short.end[1]).toBeCloseTo(short.p[2] + d[1] * short.lenM, 9);
    expect(insideReach(short.end)).toBe(true);
    expect(Math.hypot(short.end[0], short.end[1])).toBeLessThanOrEqual(TABLE.feltRadius - r.edgeM);
    // Back toward the player: nearer the place before him by backShare of its length at the least.
    const off = (x: number, z: number) => Math.hypot(x - r.toward[0], z - r.toward[1]);
    expect(off(short.p[0], short.p[2]) - off(short.end[0], short.end[1])).toBeGreaterThanOrEqual(r.backShare * short.lenM - 1e-9);
    // The speed that stops it at the end by the table's slowing, never over the roll's own.
    expect(mps).toBeCloseTo(Math.min(r.mps, Math.sqrt(2 * r.slowMps2 * short.lenM)), 12);
    // Of all the ways it tries, none ends nearer the place before the player: the same search with this end shut out finds none nearer.
    const others = shortRollOf(hand, TABLE.feltY, TABLE.feltRadius, wall, (x, z) => reach(x, z) && off(x, z) < off(short.end[0], short.end[1]) - 1e-6);
    expect(others).toBeNull();
    // The same question twice: the same answer.
    expect(shortRollOf(hand, TABLE.feltY, TABLE.feltRadius, wall, reach)).toEqual(short);
    console.log(`MEASURED the short roll behind the wall: from ${f([short.p[0], short.p[2]])} (${(short.armM * 1000).toFixed(0)} mm from his hand) ${(short.lenM * 1000).toFixed(0)} mm at ${mps.toFixed(2)} m/s to ${f(short.end)}`);
    // Nothing of the felt in the player's reach: the throw.
    expect(ballBackOf("Vince", hand, TABLE.feltY, TABLE.feltRadius, wall, () => false).how).toBe("throw");
    expect(shortRollOf(hand, TABLE.feltY, TABLE.feltRadius, wall, () => false)).toBeNull();
    // The felt paved with glasses, no free place to set it down: the throw.
    const paved: FeltThing[] = [];
    for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) paved.push({ x: i * 0.04, z: j * 0.04, r: 0.04 });
    expect(shortRollOf(hand, TABLE.feltY, TABLE.feltRadius, paved, reach)).toBeNull();
    expect(ballBackOf("Vince", hand, TABLE.feltY, TABLE.feltRadius, paved, reach).how).toBe("throw");
    // Donnie throws whatever is handed in.
    expect(ballBackOf("Donnie", DONNIE.handL, TABLE.feltY, TABLE.feltRadius, wall, reach).how).toBe("throw");
    // By the step: the reach rides with the kinds, and the ball he gives back is the short roll.
    const at2 = (i: number, x: number, z: number): Thing => ({ id: `glass.${i}`, kind: "glass", p: [x, TABLE.feltY + KINDS.glass!.size[1] / 2, z], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You", data: {} }) as Thing;
    const b = ball("bought.3", [-0.62, 0.9, 0.12]);
    const list: Thing[] = [b];
    for (let i = -30; i <= 30; i++) list.push(at2(i + 100, -0.2, i * 0.02), at2(i + 200, i * 0.02, 0.25));
    const room = roomOf(list);
    const kinds: FeltKinds = { ...kindSizeOf, inReach: reach };
    const want = ballBackOf("Vince", hand, TABLE.feltY, TABLE.feltRadius, feltThingsOf(room, b.id, TABLE.feltY, TABLE.feltRadius, kinds), reach);
    expect(want.how).toBe("roll");
    const mem = newBallMemory();
    askBallCatch(mem, b.id, "Vince", hand);
    ballStep(room, 100, hz, mem, TABLE.feltY, TABLE.feltRadius, kinds);
    b.where = "away";
    let back: BallBack | null = null;
    for (let tk = 101; tk <= 101 + LEAST && back === null; tk++) back = ballStep(room, tk, hz, mem, TABLE.feltY, TABLE.feltRadius, kinds).back[0] ?? null;
    expect(back).toEqual({ id: "bought.3", p: want.p, v: want.v });
    expect(back!.p[1]).toBeCloseTo(TABLE.feltY + r.overFeltM, 12);
  });
});

describe("the catch in the real night: the player's own hand throws the bought ball at a man", () => {
  it("(4) the ball at Donnie is named once and taken away, use.ball.catch.donnie once with catch.palm, it is drawn in his hand, the giving back is said once, and BY THE TABLE'S OWN READ it is in the air again on the next tick, where the shop said, a thing of the room; it is drawn in his hand no tick longer", () => {
    const got = thrownAt("Donnie");
    const told = toldOf("Donnie", got);
    console.log(`MEASURED ${told}`);
    const hit = got.hits.find((h) => h.on === "Donnie")!;
    expect(hit, told).toBeDefined();
    expect(got.named, told).toEqual([hit.tick]);
    expect(got.awayAt, told).toBe(hit.tick + 1);
    expect(got.events.filter((e) => e.event === "use.ball.catch.donnie").length, told).toBe(1);
    expect(got.events.some((e) => e.event === "use.ball.hit.donnie"), told).toBe(false);
    expect(got.sounds.filter((s) => s.id === "catch.palm").map((s) => s.tick), told).toEqual([hit.tick + 1]);
    expect(got.backs.length, told).toBe(1);
    const back = got.backs[0]!;
    // The table's read: on its next step the ball is in the air, one step of the table's own on from the place said.
    expect(got.airAt, told).toBe(back.tick + 1);
    const first = got.way.find((w) => w.tick === back.tick + 1)!;
    expect(first.where, told).toBe("air");
    const stepM = Math.hypot(...back.row.v) / hz;
    expect(Math.hypot(first.p[0] - back.row.p[0], first.p[1] - back.row.p[1], first.p[2] - back.row.p[2]), told).toBeLessThanOrEqual(stepM * 1.5);
    expect(got.ended, told).not.toBe("away");
    expect(got.drawn.length, told).toBeGreaterThan(0);
    expect(got.drawn[got.drawn.length - 1]!.tick, told).toBe(back.tick);
  });

  it("(5) Donnie catches it, has it in his hand while he says his line, then throws it: it comes over the table to the player's side and meets no man on the way", () => {
    const got = thrownAt("Donnie");
    const told = toldOf("Donnie", got);
    console.log(`MEASURED ${told}`);
    const hit = got.hits.find((h) => h.on === "Donnie")!;
    expect(hit, told).toBeDefined();
    const caughtAt = hit.tick + 1;
    expect(got.named, told).toEqual([hit.tick]);
    expect(got.awayAt, told).toBe(caughtAt);
    expect(got.events.filter((e) => e.event === "use.ball.catch.donnie").map((e) => e.tick).length, told).toBe(1);
    expect(got.events.some((e) => e.event.startsWith("use.ball.hit.")), told).toBe(false);
    expect(got.sounds.filter((s) => s.id === "catch.palm").map((s) => s.tick), told).toEqual([caughtAt]);
    expect(got.sounds.some((s) => s.id === "hit.body"), told).toBe(false);
    // In his hand from the catch to the tick the table has it in the air: drawn on each of those ticks, over the hand.
    expect(got.backs.length, told).toBe(1);
    const back = got.backs[0]!;
    expect(got.airAt, told).toBe(back.tick + 1);
    expect(got.drawn.map((d) => d.tick), told).toEqual(Array.from({ length: back.tick - caughtAt + 1 }, (_, i) => caughtAt + i));
    // The hand of the catch, by the catch's own rule on the tick of the hit (B10167): he is idle there and the hand is
    // free (no cards in his left, nothing carried in it), and the shop's own row has the ball over that very hand.
    const hand = hit.hand;
    expect(hand, told).not.toBeNull();
    expect(hit.was.action, told).toBe("idle");
    // Over the back of his hand, toward the middle of the table (his cuff is round the hand's place: BALL_CATCH.inHandOf).
    const side = hit.side!;
    expect(ballHandSide(got.world, "Donnie", hand!), told).toBe(side);
    expect(side === "handL" ? hit.was.cards === "held" || hit.was.carried.includes("L") : hit.was.carried.includes("R"), told).toBe(false);
    expect(got.caught, told).toEqual({ tick: caughtAt, man: "Donnie", hand, since: caughtAt });
    const own = BALL_CATCH.inHandOf.Donnie![side]!;
    const shownAt = ballInHandAt("Donnie", hand!, side);
    expect(shownAt[1]).toBeCloseTo(hand![1] + own.upM, 9);
    expect(Math.hypot(hand![0], hand![2]) - Math.hypot(shownAt[0], shownAt[2])).toBeCloseTo(own.inM, 9);
    // By the hand: the top of his left is 60 mm over the hand's place, of his right 30 mm (BALL_CATCH.inHandOf), and
    // the ball lies on it: its lowest point no lower than the top and no more than 5 mm over it.
    const tops = { handL: 0.06, handR: 0.03 } as const;
    const men = got.world.men as unknown as Record<string, { handL: [number, number, number]; handR: [number, number, number] }>;
    for (const each of ["handL", "handR"] as const) {
      const place = men.Donnie![each];
      expect(ballHandSide(got.world, "Donnie", place), each).toBe(each);
      const over = ballInHandAt("Donnie", place, each)[1] - place[1] - KINDS.ball!.size[1] / 2 - tops[each];
      expect(over, `${each}: the ball's lowest point over the top of the hand, metres`).toBeGreaterThanOrEqual(-1e-9);
      expect(over, `${each}: the ball's lowest point over the top of the hand, metres`).toBeLessThanOrEqual(0.005 + 1e-9);
    }
    expect(ballInHandAt("Donnie", men.Donnie!.handR, "handR")).not.toEqual(ballInHandAt("Donnie", men.Donnie!.handR, "handL"));
    // Vince's right lies flat on the rail, its back 56 mm over the hand's place, from 90 mm outside it to 19 mm inside:
    // the ball lies on it, wholly over the back. A hand with no numbers of its own: inHandUpM over the place.
    const vinces = BALL_CATCH.inHandOf.Vince!.handR!;
    const onVince = ballInHandAt("Vince", VINCE.handR, "handR");
    expect(onVince[1] - VINCE.handR[1] - KINDS.ball!.size[1] / 2 - 0.056, "over the back of Vince's hand, metres").toBeGreaterThanOrEqual(-0.002);
    expect(onVince[1] - VINCE.handR[1] - KINDS.ball!.size[1] / 2 - 0.056, "over the back of Vince's hand, metres").toBeLessThanOrEqual(0.005);
    expect(Math.hypot(onVince[0], onVince[2]) - Math.hypot(VINCE.handR[0], VINCE.handR[2])).toBeCloseTo(-vinces.inM, 9);
    expect(-vinces.inM, "on the back, not past its ends").toBeGreaterThanOrEqual(-0.019);
    expect(-vinces.inM, "on the back, not past its ends").toBeLessThanOrEqual(0.09);
    expect(ballInHandAt("Sal", VINCE.handR)).toEqual([VINCE.handR[0], VINCE.handR[1] + BALL_CATCH.inHandUpM, VINCE.handR[2]]);
    // Start on his hand, rise once to the throw, and stay there until the
    // table really takes it. A teleport on release must fail this check.
    let moves = 0;
    let last = shownAt;
    for (const d of got.drawn) {
      if (d.tick <= caughtAt + LEAST / 2) expect(d.p).toEqual(shownAt);
      if (d.tick >= caughtAt + LEAST) expect(d.p).toEqual(back.row.p);
      const travel = Math.hypot(...d.p.map((v, i) => v - last[i]!));
      expect(travel, "carry at " + d.tick).toBeLessThan(0.012);
      expect(d.p[1]).toBeGreaterThanOrEqual(last[1]);
      if (travel > 0) moves++;
      last = d.p;
    }
    expect(moves).toBe(LEAST - Math.round(LEAST / 2));
    expect(got.drawn.filter((d) => d.tick >= back.tick).length, told).toBe(1);
    // When he has said it: no sooner than the least hold; where his line of the catch is said, on the tick after its end.
    expect(back.tick - caughtAt, told).toBeGreaterThanOrEqual(LEAST);
    const line = got.lines.find((l) => l.tick >= caughtAt && l.tick <= back.tick);
    expect(line, `${told}: his line of the catch`).toBeDefined();
    expect(line!.id, told).toBe("G3.08");
    expect(back.tick, told).toBe(line!.end + 1);
    expect(back.tick - caughtAt, told).toBeLessThanOrEqual(MOST);
    console.log(`MEASURED Donnie has it ${back.tick - caughtAt} ticks (${((back.tick - caughtAt) / hz).toFixed(2)} s); his line of the catch: ${line ? `${line.id} from ${line.tick} to ${line.end}` : "none said"}`);
    // The throw by the table's own rules: flySeconds on it is by the place before the player's chest, and it met no man.
    const fly = Math.round(BALL_CATCH.throw.flySeconds * hz);
    const there = got.way.find((w) => w.tick === back.tick + fly)!;
    const off = Math.hypot(there.p[0] - BALL_CATCH.throw.to[0], there.p[1] - BALL_CATCH.throw.to[1], there.p[2] - BALL_CATCH.throw.to[2]);
    console.log(`MEASURED Donnie's throw in the night: ${fly} ticks on the ball is at ${f(there.p)} (${there.where}), ${(off * 1000).toFixed(0)} mm from ${BALL_CATCH.throw.to.join(", ")}; it ends ${got.ended} at ${f(got.endP)}`);
    expect(off, told).toBeLessThan(0.1);
    expect(got.hits.filter((h) => h.tick > back.tick && (h.on === "Sal" || h.on === "Vince" || h.on === "Donnie")), told).toEqual([]);
    // It ends on the player's side of the table, a thing of the room again.
    expect(got.ended, told).not.toBe("away");
    expect(got.endP[2], told).toBeGreaterThan(0.3);
  });

  it("(6) Vince catches it and has it holdSeconds; on this night's full felt no way from the felt's edge is free, so he rolls it the short way (the lead's B8045; script G3.m09): set on a free place his arm reaches, level, it runs on the felt, meets no man, moves nothing that stood by its way, and comes to rest on the table inside the player's reach", () => {
    const got = thrownAt("Vince");
    const told = toldOf("Vince", got);
    console.log(`MEASURED ${told}`);
    const hit = got.hits.find((h) => h.on === "Vince")!;
    expect(hit, told).toBeDefined();
    const caughtAt = hit.tick + 1;
    expect(got.named, told).toEqual([hit.tick]);
    expect(got.events.filter((e) => e.event === "use.ball.catch.vince").length, told).toBe(1);
    expect(got.events.some((e) => e.event.startsWith("use.ball.hit.")), told).toBe(false);
    expect(got.sounds.filter((s) => s.id === "catch.palm").map((s) => s.tick), told).toEqual([caughtAt]);
    expect(got.backs.length, told).toBe(1);
    const back = got.backs[0]!;
    // He does not wait for his line: the least hold.
    expect(back.tick, told).toBe(caughtAt + LEAST);
    expect(got.airAt, told).toBe(back.tick + 1);
    // THE FELT IS FULL (MEASURED Dec 15, 2026, this night: his two piles of stacks, his keys, his glass, the player's
    // piles next to them; no way of the 49 from the felt's edge is free to farM, and a roll from there climbed his
    // own pile and stopped at the ashtray 0.20 m on). Until the lead's B8045 he threw it. Now the short roll.
    const r = BALL_CATCH.roll;
    const hand = hit.hand!;
    expect(hand, told).not.toBeNull();
    expect(hit.side, told).toBe("handR");
    expect(got.caught, told).toEqual({ tick: caughtAt, man: "Vince", hand, since: caughtAt });
    expect(back.row.p[1], told).toBeCloseTo(TABLE.feltY + r.overFeltM, 9);
    expect(back.row.v[1], told).toBe(0);
    const mps = Math.hypot(back.row.v[0], back.row.v[2]);
    expect(mps, told).toBeGreaterThan(0);
    expect(mps, told).toBeLessThanOrEqual(r.mps);
    expect(Math.hypot(back.row.p[0] - hand[0], back.row.p[2] - hand[2]), told).toBeLessThanOrEqual(r.armM);
    // The way it was sent: as long as that speed runs by the table's slowing, leastM or more, its end in the reach.
    const lenM = (mps * mps) / (2 * r.slowMps2);
    const d: [number, number] = [back.row.v[0] / mps, back.row.v[2] / mps];
    const end: [number, number] = [back.row.p[0] + d[0] * lenM, back.row.p[2] + d[1] * lenM];
    if (mps < r.mps) expect(lenM, told).toBeGreaterThanOrEqual(r.leastM - 1e-9);
    expect(insideReach(end), told).toBe(true);
    // It never leaves the table: every tick of its way it is on the table (not in the air over the rail, not on the floor).
    const wheres = [...new Set(got.way.filter((w) => w.tick > back.tick + 1).map((w) => w.where))];
    expect(wheres, told).toEqual(["table"]);
    expect(got.landed.filter((l) => l.tick > back.tick && l.on !== "felt"), told).toEqual([]);
    expect(got.hits.filter((h) => h.tick > back.tick && (h.on === "Sal" || h.on === "Vince" || h.on === "Donnie")), told).toEqual([]);
    // It ends at rest on the table, in the player's reach, no farther from the end it was sent to than `overrunM`
    // (MEASURED here: it ran on past it over the ranking card).
    const overrunM = 0.1;
    expect(got.ended, told).toBe("table");
    expect(got.endAsleep, told).toBe(true);
    expect(insideReach([got.endP[0], got.endP[2]]), told).toBe(true);
    const offEnd = Math.hypot(got.endP[0] - end[0], got.endP[2] - end[1]);
    expect(offEnd, told).toBeLessThan(overrunM);
    // Nothing that stood within 0.12 m of its way when he let it go, and stands on the table still, has moved 2 mm.
    const ran: [number, number] = [got.endP[0] - back.row.p[0], got.endP[2] - back.row.p[2]];
    const ranM = Math.hypot(ran[0], ran[1]);
    let byWay = 0;
    const moved: string[] = [];
    for (const o of back.stood) {
      const k = Math.max(0, Math.min(1, ((o.p[0] - back.row.p[0]) * ran[0] + (o.p[2] - back.row.p[2]) * ran[1]) / (ranM * ranM)));
      if (Math.hypot(o.p[0] - (back.row.p[0] + ran[0] * k), o.p[2] - (back.row.p[2] + ran[1] * k)) > 0.12) continue;
      byWay += 1;
      const now = got.world.things.list.find((x) => x.id === o.id);
      if (now && now.where === "table" && now.heldBy === null && Math.hypot(now.p[0] - o.p[0], now.p[1] - o.p[1], now.p[2] - o.p[2]) > 0.002) moved.push(o.id);
    }
    console.log(`MEASURED Vince's roll in the night: ${back.onFelt} things stand on the felt; set down at ${f(back.row.p)}, ${(Math.hypot(back.row.p[0] - hand[0], back.row.p[2] - hand[2]) * 1000).toFixed(0)} mm from his hand, at ${mps.toFixed(2)} m/s for ${(lenM * 1000).toFixed(0)} mm to ${f(end)}; it ends ${got.ended} at ${f(got.endP)}, ${(offEnd * 1000).toFixed(0)} mm from there, ${(ranM * 1000).toFixed(0)} mm run; ${byWay} things stood within 0.12 m of its way, moved: ${moved.join(", ") || "none"}`);
    expect(byWay, told).toBeGreaterThan(0);
    expect(moved, told).toEqual([]);
  });

  it("(7) Sal never catches it: the ball at Sal is named to nobody and bounces off him as before", () => {
    const got = thrownAt("Sal", 300);
    const told = toldOf("Sal", got);
    console.log(`MEASURED ${told}`);
    expect(got.hits.some((h) => h.on === "Sal"), told).toBe(true);
    expect(got.named, told).toEqual([]);
    expect(got.backs, told).toEqual([]);
    expect(got.events.some((e) => e.event.startsWith("use.ball.catch.")), told).toBe(false);
    expect(got.events.filter((e) => e.event === "use.ball.hit.sal" || e.event === "use.ball.head.sal").length, told).toBe(1);
    expect(got.ended, told).not.toBe("away");
  });
});
