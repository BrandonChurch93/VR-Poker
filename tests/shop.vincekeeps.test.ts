// VINCE TAKES THE THING AND KEEPS IT TILL THE HAND IS OVER (kit/13-SHOP.md, section 6; src/shop/vincekeeps.ts; the
// lead's B8118: "an uninterrupted route from real contact or purchase to fine or end, not an injected event alone";
// B8161: "take Vince's actual confiscation through return").
//
// THE NIGHT'S ROW plays night.later, seed 1987, by the hands' own scripted source: the can of hairspray is bought by
// the card's press, served by Sal, taken by the left hand, led to Vince and worked there three times (the index
// finger closes once each time). No press `shop.use:`, no gag, no event given to the engine. The hand's end is the
// game's own: the player pays his ante and lays his five cards past the line (the moves' own presses).
// Asserted by ticks; no wall time.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Thing, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { TABLE } from "../src/scenes/table/layout";
import type { BallBack } from "../src/shop/ballback";
import { KEEP, keepStep, newKeepMemory, vinceKeptOf, type VinceKept } from "../src/shop/vincekeeps";

interface Lead { side: HandSide; from: number; ticks: number; hold: number; to: Vec3 }
const nightByHands = (press: string) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let lead: Lead | null = null;
  const extra: string[] = [];
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push(press);
      if (extra.length > 0) inputs.presses.push(...extra.splice(0, extra.length));
      if (lead && n >= lead.from && n < lead.from + 2 * lead.ticks + lead.hold) {
        const k = n - lead.from;
        const u = k < lead.ticks ? (k + 1) / lead.ticks : k < lead.ticks + lead.hold ? 1 : 1 - (k - lead.ticks - lead.hold + 1) / lead.ticks;
        const hand = inputs.hands[lead.side];
        const p = hand.wrist.p;
        if (k >= lead.ticks && k < lead.ticks + lead.hold) {
          const h = (k - lead.ticks) / lead.hold;
          hand.pinch = h >= 1 / 6 && h < 1 / 3 ? 1 : 0;
        }
        hand.wrist = { p: [p[0] + (lead.to[0] - p[0]) * u, p[1] + (lead.to[1] - p[1]) * u, p[2] + (lead.to[2] - p[2]) * u], q: hand.wrist.q };
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  return { night, world, hands, press: (p: string) => extra.push(p), leadAndWorkOnce: (side: HandSide, to: Vec3, ticks: number, hold: number) => (lead = { side, from: n, ticks, hold, to }) };
};

type Slice = { taken?: string[]; kept?: VinceKept[]; back?: BallBack[]; usedUp?: string[]; gone?: string[] };

/** The whole route, played once: what was seen, by tick. */
const route = () => {
  const n = nightByHands("shop.buy:hairspray");
  const { night, world, hands } = n;
  const shop = () => world.shop as unknown as Slice;
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  if (id === null) throw new Error("the hairspray was not served in 2,400 ticks");
  night.engine.step(120);
  hands.add([{ do: "take", hand: "left", thing: id }]);
  night.engine.step(150);
  const eyes = tablePort.layout(world).menEyes.Vince;
  const head = world.hands.head.p;
  const d = Math.hypot(eyes[0] - head[0], eyes[1] - head[1], eyes[2] - head[2]);
  const short: Vec3 = [eyes[0] + ((head[0] - eyes[0]) * 0.25) / d, eyes[1] + 0.05, eyes[2] + ((head[2] - eyes[2]) * 0.25) / d];
  const thing = (): Thing => world.things.list.find((x) => x.id === id)!;
  const loose = () => night.set.shop.engine().buying.looseItems.find((l) => l.uid === id)!;
  const events: string[] = [];
  let ev = night.set.shop.dispatchedEvents().length;
  const seen = { heldBefore: world.hands.left.holds, takenAt: -1, taken: [] as string[], goneThen: [] as string[], usedUpThen: [] as string[], takenTicks: 0, awayAt: -1, holdsAfter: "?" as string | null, keptRows: [] as VinceKept[], markedWhileKept: false, handEndedAt: -1, backAt: -1, backRow: null as BallBack | null, backTicks: 0, keptAfter: -1, markedAfter: true, restAt: -1, rest: [0, 0, 0] as Vec3, restWhere: "", temperAtTake: -1 };
  const read = () => {
    const all = night.set.shop.dispatchedEvents();
    for (; ev < all.length; ev++) events.push(all[ev]!.event);
    const s = shop();
    if (Array.isArray(s.taken)) {
      seen.takenTicks++;
      if (seen.takenAt < 0) {
        seen.takenAt = world.tick;
        seen.taken = [...s.taken];
        seen.goneThen = [...(s.gone ?? [])];
        seen.usedUpThen = [...(s.usedUp ?? [])];
        seen.temperAtTake = (world.shop.temper as unknown as Record<string, number>).Vince ?? -1;
      }
    }
    if (seen.takenAt >= 0 && seen.awayAt < 0 && thing().where === "away") seen.awayAt = world.tick;
    // The hands' own step is before the table's: the hand reads its thing gone on the step after.
    if (seen.awayAt >= 0 && world.tick === seen.awayAt + 1) seen.holdsAfter = world.hands.left.holds;
    for (const h of world.game.happenings) if (h.kind === "hand_ended" && seen.takenAt >= 0 && seen.handEndedAt < 0) seen.handEndedAt = world.tick;
    if (Array.isArray(s.back)) {
      seen.backTicks++;
      if (seen.backAt < 0) {
        seen.backAt = world.tick;
        seen.backRow = s.back[0] ?? null;
        seen.keptAfter = vinceKeptOf(world).length;
        seen.markedAfter = loose().confiscatedByVince;
      }
    }
  };
  for (let round = 0; round < 3; round++) {
    n.leadAndWorkOnce("left", short, 40, 90);
    for (let i = 0; i < 400; i++) {
      night.engine.step(1);
      read();
    }
  }
  seen.keptRows = vinceKeptOf(world).map((k) => ({ ...k }));
  seen.markedWhileKept = loose().confiscatedByVince;
  // The game's own hand: he pays what is asked and lays his five cards past the line at his turn.
  for (let i = 0; i < 6000 && seen.restAt < 0; i++) {
    const pend = world.game.pending as unknown as { actor: string; what: string } | null;
    if (i % 60 === 0 && pend && pend.actor === "You") n.press(pend.what === "draw" ? 'move:{"do":"knock"}' : pend.what === "ante" ? 'move:{"do":"push_stacks","stacks":1}' : 'move:{"do":"cards_past_line","cards":[0,1,2,3,4]}');
    night.engine.step(1);
    read();
    const t = thing();
    if (seen.backAt >= 0 && t.where !== "away" && t.where !== "air" && t.asleep) {
      seen.restAt = world.tick;
      seen.rest = [t.p[0], t.p[1], t.p[2]];
      seen.restWhere = t.where;
    }
  }
  return { id, events, seen, night, world };
};

describe("Vince's step 3 with a thing in the player's hand, played by the hands in a real night (kit/13-SHOP.md, section 6)", () => {
  const first = route();
  it("three sprays at Vince raise temper.vince.3 on the third, and on that tick the can is named: world.shop.taken, gone and usedUp, for one tick", () => {
    const { id, events, seen } = first;
    expect(seen.heldBefore).toBe(id);
    expect(events.filter((e) => e === "use.hairspray.spray.vince").length).toBe(3);
    expect(events.filter((e) => e === "temper.vince.2").length).toBe(1);
    expect(events.filter((e) => e === "temper.vince.3").length).toBe(1);
    expect(events.indexOf("temper.vince.3")).toBeGreaterThan(events.indexOf("temper.vince.2"));
    expect(seen.temperAtTake).toBe(3);
    expect(seen.taken).toEqual([id]);
    expect(seen.goneThen).toContain(id);
    expect(seen.usedUpThen).toContain(id);
    expect(seen.takenTicks).toBe(1);
    console.log(`MEASURE the take: tick ${seen.takenAt}; away from tick ${seen.awayAt}; hand_ended tick ${seen.handEndedAt}; back tick ${seen.backAt}; at rest tick ${seen.restAt} at (${seen.rest.map((x) => x.toFixed(3)).join(", ")}) on ${seen.restWhere}`);
  });
  it("the table takes it out of his hand on its next step: the thing is away, the left hand holds nothing, and the shop takes no use of it while Vince has it", () => {
    const { id, seen } = first;
    expect(seen.awayAt - seen.takenAt).toBe(1);
    expect(seen.holdsAfter).toBeNull();
    expect(seen.keptRows.length).toBe(1);
    expect(seen.keptRows[0]).toMatchObject({ id, man: "Vince", away: true });
    expect(seen.keptRows[0]!.since).toBe(seen.takenAt - 1);
    expect(seen.markedWhileKept).toBe(true);
  });
  it("on the tick the game ends the hand it is given back: world.shop.back for one tick from his hand, the row of world.shop.kept gone, the mark off; it comes to lie on the felt", () => {
    const { id, seen } = first;
    expect(seen.handEndedAt).toBeGreaterThan(seen.takenAt);
    expect(seen.backAt).toBe(seen.handEndedAt);
    expect(seen.backTicks).toBe(1);
    expect(seen.backRow?.id).toBe(id);
    expect(seen.keptAfter).toBe(0);
    expect(seen.markedAfter).toBe(false);
    expect(seen.restAt).toBeGreaterThan(seen.backAt);
    expect(seen.restWhere).toBe("table");
    expect(Math.hypot(seen.rest[0], seen.rest[2])).toBeLessThanOrEqual(TABLE.feltRadius);
  });
  it("played again from the start the same ticks are read (a clean replay), and a new night has nothing of it", () => {
    const again = route();
    expect(again.seen).toEqual(first.seen);
    expect(again.events).toEqual(first.events);
    const shop = again.night.set.shop.engine();
    shop.onNewNight();
    expect(shop.drainVinceTook()).toEqual([]);
  });
});

describe("what he keeps by its own step (src/shop/vincekeeps.ts, keepStep; no night)", () => {
  const thing = (id: string, bought: string, where: Thing["where"] = "table", heldBy: HandSide | null = null): Thing => ({ id, kind: "dart", p: [0.1, 0.8, 0.2], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy, where, owner: "You", data: { bought } }) as Thing;
  const roomOf = (list: Thing[], vince: unknown = { action: "idle", handR: [-0.55, 0.79, 0.17], handL: [-0.55, 0.79, -0.17] }): World => ({ things: { list, happened: [] }, men: { Vince: vince }, shop: {} }) as unknown as World;
  const step = (world: World, tick: number, mem: ReturnType<typeof newKeepMemory>, took: string[], over: boolean) => keepStep(world, tick, mem, took, over, TABLE.feltY, TABLE.feltRadius);

  it("an order of three darts, one of them stuck in the board (away): the two in the room are taken, the stuck one is not; they are given back 12 ticks apart", () => {
    expect(KEEP.betweenTicks).toBe(12);
    const list = [thing("bought.4", "bought.4", "table", "left"), thing("bought.4.2", "bought.4"), thing("bought.4.3", "bought.4", "away"), thing("bought.9", "bought.9")];
    const world = roomOf(list);
    const mem = newKeepMemory();
    const took = step(world, 100, mem, ["bought.4"], false);
    expect(took.orders).toEqual(["bought.4"]);
    expect(took.taken).toEqual(["bought.4", "bought.4.2"]);
    expect(took.changed).toBe(true);
    // The table sets them away.
    list[0]!.where = "away";
    list[0]!.heldBy = null;
    list[1]!.where = "away";
    expect(step(world, 101, mem, [], false).changed).toBe(true);
    expect(mem.kept.map((k) => [k.id, k.away])).toEqual([["bought.4", true], ["bought.4.2", true]]);
    expect(step(world, 102, mem, [], false).changed).toBe(false);
    const over = step(world, 500, mem, [], true);
    expect(over.back.map((b) => b.id)).toEqual(["bought.4"]);
    for (let t = 501; t < 512; t++) expect(step(world, t, mem, [], false).back).toEqual([]);
    expect(step(world, 512, mem, [], false).back.map((b) => b.id)).toEqual(["bought.4.2"]);
    expect(mem.kept).toEqual([]);
    // From his right hand, toward the felt's middle side of it, with a speed.
    const row = over.back[0]!;
    expect(Math.hypot(row.p[0] + 0.55, row.p[2] - 0.17)).toBeLessThan(0.3);
    expect(Math.hypot(row.v[0], row.v[1], row.v[2])).toBeGreaterThan(0.5);
  });
  it("the hand ends on the tick after the take, before the table has set it away: it is given back once it is away, not lost", () => {
    const list = [thing("bought.2", "bought.2", "table", "right")];
    const world = roomOf(list);
    const mem = newKeepMemory();
    expect(step(world, 10, mem, ["bought.2"], true).back).toEqual([]);
    list[0]!.where = "away";
    const next = step(world, 11, mem, [], false);
    expect(next.back.map((b) => b.id)).toEqual(["bought.2"]);
    expect(mem.kept).toEqual([]);
  });
  it("a thing the table never set away is not given back: its row is dropped after the hand's end and nothing is said", () => {
    const list = [thing("bought.2", "bought.2", "table", "right")];
    const world = roomOf(list);
    const mem = newKeepMemory();
    step(world, 10, mem, ["bought.2"], false);
    for (let t = 11; t < 20; t++) step(world, t, mem, [], false);
    const over = step(world, 20, mem, [], true);
    expect(over.back).toEqual([]);
    expect(over.changed).toBe(true);
    expect(mem.kept).toEqual([]);
  });
  it("an order with nothing in the room, and a world where his system writes no hand: nothing is taken; a thing given back with no hand comes down over the felt before the player", () => {
    const mem = newKeepMemory();
    expect(step(roomOf([thing("bought.3", "bought.3", "away")]), 5, mem, ["bought.3"], false).taken).toEqual([]);
    const list = [thing("bought.6", "bought.6")];
    const world = roomOf(list, {});
    step(world, 6, mem, ["bought.6"], false);
    list[0]!.where = "away";
    step(world, 7, mem, [], false);
    const over = step(world, 60, mem, [], true);
    expect(over.back).toEqual([{ id: "bought.6", p: [0, TABLE.feltY + 0.15, TABLE.feltRadius * 0.4], v: [0, 0, 0] }]);
  });
});
