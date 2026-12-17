// THE TEN NIGHTS WITH THE TABLE'S OWN mayTakeOff (the lead's B1070 as kept by B1421: "a test's line once the
// table's own mayTakeOff replaces the stand-in: over the ten nights no order waits over 5,400 ticks"; and "the one
// thing taken off and not served is NOT MET until 0").
//
// The ten nights as tests/shop.takeoff-night.test.ts plays them (seeds 1 to 10, the made-up player, a buy pressed
// every 300 ticks from tick 30 through the whole menu, the head looking round every 704 ticks), with ONE
// difference: nothing here stands in for the table. The engine asks what src/shop/system.ts gave it (the table's
// `mayTakeOff`, exported by src/scenes/table), and the named thing leaves by the table's own step, or does not.
// This test writes no row of `world.things` and sets no field of the engine.
//
// What it holds, on whatever nights these are on the tree it runs on (no tick of a night is written here):
//   (a) the engine's `mayTakeOff` is the table's own function. On a tree whose table exports none this fails, and
//       is meant to: the count below is not this test's without it.
//   (b) every night is over before tick 60,000;
//   (c) no order is longer than 5,400 ticks from the tick it is first in the queue (the tick after its press) to
//       its end: served, gone from the queue unserved, or the night's last tick;
//   (d) no thing taken off was taken off for an order that then left the queue unserved;
//   (e) no take-off is given up (the table took every thing the shop named).
//
// This file stands alone because the list once read cannot be unread in the same process.
//
// THE FIVE ROWS OF A FULL ROOM, ON THE TABLE'S OWN ANSWER (the lead's B1454, 1). Five rows written before Sal's
// take-off play a full room with an order that has no room: three in tests/shop.cap.test.ts (the wait through the
// game's own spend; the guard on an order not paid for; the guard on an order paid for), the still-head night of
// tests/shop.guard.test.ts and the keys lost with a price held in tests/shop.heldback.test.ts. Those rows stand
// whole on a table that gives no thing (a real case of the game: a full room and nothing the table lets go; the
// test sets the engine's own `mayTakeOff`, no switch in src). The same five cases are played here with nothing set:
// the engine asks the table's own `mayTakeOff`. Each says why that is what the game should do, and what could not
// be said to be right for the player is printed and NOT pinned (said at each).
// They come first in the file: the three of the night of eight and the keys lost are played before the list is
// read, as their rows are; the still-head night and the ten nights read the list, as theirs do.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type HandInput, type InputSource, type Thing, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { gameNumbers } from "../src/game/numbers";
import { palmPointLocal } from "../src/hands/skeleton";
import * as tableScene from "../src/scenes/table";
import { nonPotDollars } from "../src/shop/buying";
import { SHOP_CAP } from "../src/shop/cap";
import { SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import type { ShopEngine } from "../src/shop/engine";
import { TAKE_OFF } from "../src/shop/takeoff";
import { readTheList } from "../src/sound/testing/listread";
import { readStands } from "./shop.stand-helper";

const EVERY = 300;
const FIRST = 30;
const WAIT_BOUND = 5_400;
const NIGHT_BOUND = 60_000;
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};
/** The made-up look round of the tool: 600 ticks at the table, 22 ticks turning, 60 away, 22 back. */
const SWEEP = { rest: 600, yaw: 170, step: 8, away: 60 } as const;
const sweepYaw = (tick: number): number => {
  const turn = Math.ceil(SWEEP.yaw / SWEEP.step);
  const t = tick % (SWEEP.rest + 2 * turn + SWEEP.away);
  if (t < SWEEP.rest) return 0;
  if (t < SWEEP.rest + turn) return Math.min(SWEEP.yaw, (t - SWEEP.rest + 1) * SWEEP.step);
  if (t < SWEEP.rest + turn + SWEEP.away) return SWEEP.yaw;
  return Math.max(0, SWEEP.yaw - (t - SWEEP.rest - turn - SWEEP.away + 1) * SWEEP.step);
};

interface Row {
  orderId: string;
  uid: string;
  item: string;
  from: number;
  first: number | null;
  left: number | null;
  served: boolean;
  byGuard: boolean;
}

const playNight = (seed: number) => {
  const items = SHOP_ITEMS.map((i) => i.id);
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const world = night.engine.world;
  const shop = night.set.shop.engine();
  const asked = shop.mayTakeOff;
  night.setSource({
    name: "scripted",
    at: (tick) => {
      const inputs = stillInputs(tick, config);
      const now = tick - night.startTick;
      const yaw = sweepYaw(now);
      inputs.head = { p: EYE, q: headQ(yaw, -35 * (1 - yaw / SWEEP.yaw)) } as typeof inputs.head;
      const n = (now - FIRST) / EVERY;
      if (now >= FIRST && Number.isInteger(n)) inputs.presses.push(`shop.buy:${items[(n + seed) % items.length]}`);
      return inputs;
    },
  });
  const orders = new Map<string, Row>();
  const stands = readStands(shop);
  let tick = 0;
  while (tick < NIGHT_BOUND && !world.game.over) {
    night.engine.step(1);
    tick = world.tick - night.startTick;
    stands.after(tick);
    for (const o of shop.buying.queue) {
      let row = orders.get(o.orderId);
      if (!row) {
        row = { orderId: o.orderId, uid: o.uid, item: o.itemId, from: tick, first: null, left: null, served: false, byGuard: false };
        orders.set(o.orderId, row);
      }
      if (row.first === null && o === shop.buying.queue[0]) row.first = tick;
    }
    const inLine = new Set(shop.buying.queue.map((o) => o.orderId));
    for (const row of orders.values()) {
      if (row.left !== null || inLine.has(row.orderId)) continue;
      row.left = tick;
      // A slide cut by Leave is refunded, not delivered. Check the receipt on departure,
      // before a later order can take the name of an order that was never handed over.
      row.served = shop.buying.purchaseHistory.some((p) => p.uid === row.uid && p.itemId === row.item);
    }
  }
  const byGuard = new Set(shop.fullOrders.map((f) => String(f.orderId)));
  for (const row of orders.values()) row.byGuard = byGuard.has(row.orderId);
  return { tick, over: world.game.over, orders: [...orders.values()], asked, askedStill: shop.mayTakeOff, log: shop.takeOffLog, startTick: night.startTick, stand: stands.say(`seed ${seed}'s night, the head looking round, the table's own mayTakeOff (tests/shop.takeoff-table.test.ts)`) };
};

// ---- the five rows of a full room, on the table's own answer (B1454, 1) ----

const own = (tableScene as { mayTakeOff?: unknown }).mayTakeOff;
const n = gameNumbers();
/** The guard's limit on an order's wait (src/shop/cap.ts), written out as in tests/shop.cap.test.ts. */
const LIMIT = 1_800;
/** The ninth is pressed by this tick: the seventh press (300 + 6 x 330) and the 5,400 ticks no order may pass from the queue to its end (B8526). */
const CAMERA_BY = 300 + 6 * 330 + WAIT_BOUND;
/** A loop's own end on the nights of eight, not a bar: past the last press allowed, the guard's limit and a take. */
const NIGHT_OF_EIGHT_TICKS = CAMERA_BY + LIMIT + 600;
/**
 * The ninth order of the night of eight, as measured (Dec 16, 2026, on the lead's 57b2d3c5): the tick of its
 * press (the eight stand, the queue empty, no price owed), the tick it first waits on the cap, and in row (3) the
 * tick it waits paid for. Until Sal took each price in his hand before the next thing was sold (B8470) these were
 * 2,610, 2,660 and 2,776: the seven before it now take about 590 ticks each and not 330. Every tick of the rows
 * below is stated from these two states, by the same counts of ticks as before: what moved is the night before
 * the ninth order, not what the game does from the tick it waits.
 */
const NINTH = { pressed: 4_745, waits: 4_924, paid: 5_040 };
const isBought = (t: Thing): boolean => !!t && t.where !== "away" && typeof t.data?.bought === "string";
interface Held { uid: string; item: string; stacks: number }
const backOf = (e: GameEvent): number | undefined => (e as { givenBack?: number }).givenBack;
const heldOf = (w: World): Held[] | undefined => (w.shop as unknown as { held?: Held[] }).held?.map((h) => ({ ...h }));
const priceOf = (id: string): number => SHOP_ITEMS.find((i) => i.id === id)!.price;
/** The take-off's log, a row a step: the tick from the night's start, what was done, the thing, the item it is. */
const tookOff = (startTick: number, world: World, shop: ShopEngine): string[] => {
  const itemOf = (thing: string | null): string => {
    const t = world.things.list.find((x) => x.id === thing);
    const uid = typeof t?.data?.bought === "string" ? t.data.bought : thing;
    return world.shop.bought.find((b) => b.uid === uid)?.item ?? "?";
  };
  return shop.takeOffLog.map((l) => `${l.tick - startTick} ${l.did} ${l.thing} ${itemOf(l.thing)}`);
};

/** The stand-in head: at the player's eye, looking down at the table when it faces it; it turns no faster than 8 degrees a tick. */
const HEAD_DEGREES_A_TICK = 8;
const headAt = (yaw: number) => ({ p: EYE, q: headQ(yaw, -35 * (1 - Math.min(1, Math.abs(yaw) / 170))) });
/** Where a row's head wants to be turned on this tick, in degrees: asked before the tick's step, the world as the tick before left it. */
type HeadWants = (at: { w: World; shop: ShopEngine; yaw: number }) => number;
/** What a row's hands do on this tick, laid over the still hands: asked before the tick's step, the world as the tick before left it. */
type HandsWant = (at: { w: World; shop: ShopEngine }) => Partial<Record<"left" | "right", Partial<HandInput>>>;

/** Seed 1's live night on the stepped clock, the game's own count read on every tick, as tests/shop.heldback.test.ts plays it; nothing is set on the engine. */
const play = (presses: Record<number, string>, upTo: number, head?: HeadWants, more: { seed?: number; hands?: HandsWant; press?: (w: World) => string | null } = {}) => {
  const night = startNight({ mode: "live", seed: more.seed ?? 1, byHands: true });
  const w: World = night.engine.world;
  expect(night.set.shop.engine().mayTakeOff === own, "the engine asks the table's own mayTakeOff").toBe(true);
  const waiting: string[] = [];
  let yaw = 0;
  const source: InputSource = {
    name: "keys",
    at: (tick) => {
      const inputs = { ...stillInputs(tick, config), presses: waiting.splice(0) };
      if (head) {
        const to = head({ w, shop: night.set.shop.engine(), yaw });
        yaw += Math.max(-HEAD_DEGREES_A_TICK, Math.min(HEAD_DEGREES_A_TICK, to - yaw));
        inputs.head = headAt(yaw) as typeof inputs.head;
      }
      if (more.hands) {
        const hands = more.hands({ w, shop: night.set.shop.engine() });
        for (const side of ["left", "right"] as const) if (hands[side]) inputs.hands[side] = { ...inputs.hands[side], ...hands[side] };
      }
      const pressed = more.press ? more.press(w) : null;
      if (pressed) inputs.presses.push(pressed);
      return inputs;
    },
  };
  night.setSource(source);
  const game = night.set.game.night()!.game;
  const seen: string[] = [];
  const said: string[] = [];
  const lines: string[] = [];
  const turns: { tick: number; yaw: number }[] = [];
  const held: { tick: number; held: Held[] | undefined }[] = [];
  const apart: string[] = [];
  const unconserved: string[] = [];
  let spent = 0;
  let back = 0;
  let made = 0;
  let endTick: number | null = null;
  const goneLog: string[] = [];
  let spendsAsked = 0;
  let heldBefore = "";
  const start = n.startTotalStacks + 3 * n.menStartStacks;
  while (w.tick < upTo && !w.game.over) {
    if (presses[w.tick]) waiting.push(presses[w.tick]);
    night.engine.step(1);
    for (const h of w.game.happenings) {
      if (h.kind === "money_spent") {
        seen.push(`${w.tick} money_spent ${h.what} ${h.dollars}`);
        if (h.to === "house") spent += h.stacks;
      } else if (h.kind === "player_left") {
        seen.push(`${w.tick} player_left dollars ${h.dollars} givenBack ${backOf(h)}`);
        back += (backOf(h) ?? 0) / n.stackValue;
      } else if (h.kind === "night_ended") {
        seen.push(`${w.tick} night_ended ${h.reason} playerDollars ${h.playerDollars} givenBack ${backOf(h)}`);
        // night_ended carries all that was given back at this night's end; what player_left said is part of it.
        back = (backOf(h) ?? 0) / n.stackValue;
      } else if (h.kind === "man_tops_up") made += h.dollars / n.stackValue;
      else if (h.kind === "out_of_money" || h.kind === "keys_offered" || h.kind === "keys_kept" || h.kind === "keys_staked" || h.kind === "keys_lost" || h.kind === "keys_won") seen.push(`${w.tick} ${h.kind}`);
    }
    for (const l of w.talk.started) if (l.momentId?.startsWith("E9.")) said.push(`${w.tick} ${l.momentId} ${l.lineId} ${l.speaker}`);
    for (const g of w.shop.gone) goneLog.push(`${w.tick} ${g}`);
    spendsAsked += w.shop.spends.length;
    for (const l of w.talk.started) lines.push(`${w.tick} ${l.momentId} ${l.lineId} ${l.speaker}`);
    if (head && (turns.length === 0 || turns[turns.length - 1].yaw !== yaw)) turns.push({ tick: w.tick, yaw });
    const now = JSON.stringify(heldOf(w));
    if (now !== heldBefore) held.push({ tick: w.tick, held: heldOf(w) });
    heldBefore = now;
    const v = w.game.view!;
    if (endTick === null && v.nightOver) endTick = w.tick;
    // THE CARD AND THE GAME: the card shows the game's count less the orders not yet paid for; with no order waiting
    // unpaid and no price in the air they are one number.
    if (w.shop.orders.length === 0 && w.shop.serve?.phase !== "taking_payment" && w.shop.card.dollars !== v.seats.You.dollars) apart.push(`tick ${w.tick}: card ${w.shop.card.dollars}, game ${v.seats.You.dollars}`);
    // THE MONEY OF THE NIGHT: the seats, the middle, and what was spent on things less what was given back.
    // The game's own count moves on the tick the night ends; the happening that says it (night_ended) may come
    // later, so the sum is taken from the game itself and, on the ticks a happening has said it, from the view.
    const seats = v.order.reduce((sum, s) => sum + v.seats[s].stacks, 0);
    if (game.totalStacks() !== game.expectedTotalStacks()) unconserved.push(`tick ${w.tick}: the game counts ${game.totalStacks()} stacks, ${game.expectedTotalStacks()} expected`);
    if (game.expectedTotalStacks() !== start + made) unconserved.push(`tick ${w.tick}: ${game.expectedTotalStacks()} expected by the game, ${start + made} by the happenings`);
    if (endTick === null || w.game.over || back > 0) {
      if (seats + v.potStacks + spent - back !== start + made) unconserved.push(`tick ${w.tick}: seats ${seats} + pot ${v.potStacks} + spent ${spent} - given back ${back} is not ${start + made}`);
    }
  }
  return { night, w, game, goneLog, spendsAsked: () => spendsAsked, seen, said, lines, turns, held, apart, unconserved, end: () => endTick, shop: night.set.shop.engine() };
};

/** The night of eight as tests/shop.cap.test.ts plays it (liveNightOfEight), with nothing set on the engine. */
const liveNightOfEight = (more: readonly (readonly [number, ShopItemId])[] = []) => {
  const turn = { to: 0 };
  const buys: ShopItemId[] = ["glass", "whiskey_bottle", "peanuts", "hairspray", "beer", "ball", "quarters"];
  const night = startNight({ preset: "shop.lighter", seed: config.seed });
  const world = night.engine.world;
  const shop = night.set.shop.engine();
  expect(shop.mayTakeOff === own, "the engine asks the table's own mayTakeOff").toBe(true);
  const presses = new Map<number, string>(buys.map((item, i) => [night.startTick + 300 + i * 330, `shop.buy:${item}`]));
  // The ninth, the camera: pressed on the first tick from 2,610 on which the eight stand, no order is in the
  // queue and no price lies owed on the felt: Sal free, as he was on 2,610 until he took each price in his hand
  // before the next thing was sold (B8470; Dec 16, 2026). Its tick is measured, never later than CAMERA_BY.
  // `more`: further presses, [ticks after the camera's press, thing].
  const cameraFrom = 300 + buys.length * 330;
  const at: LiveAt = { tick: 0, yaw: 0, order: null, phase: null, paid: false, spendsAsked: 0, moneySpent: 0, refused: 0, named: [], standing: 0, mostStanding: 0, cameraPressed: Number.POSITIVE_INFINITY };
  night.setSource({
    name: "scripted",
    at: (tick) => {
      const inputs = stillInputs(tick, config);
      at.yaw += Math.max(-HEAD_DEGREES_A_TICK, Math.min(HEAD_DEGREES_A_TICK, turn.to - at.yaw));
      inputs.head = { p: EYE, q: headQ(at.yaw, -35 * (1 - Math.min(1, Math.abs(at.yaw) / 170))) } as typeof inputs.head;
      const press = presses.get(tick);
      if (press) inputs.presses.push(press);
      const since = tick - night.startTick;
      if (at.cameraPressed === Number.POSITIVE_INFINITY && since >= cameraFrom && shop.buying.queue.length === 0 && world.things.list.filter(isBought).length === SHOP_CAP.things && !(world.things.owed ?? []).some((r) => r.stacks > 0)) {
        inputs.presses.push("shop.buy:camera");
        at.cameraPressed = since;
        expect(since, "the eight stand and the queue is empty by this tick: the seventh press and the longest an order may take").toBeLessThanOrEqual(CAMERA_BY);
      }
      for (const [after, item] of more) if (since === at.cameraPressed + after) inputs.presses.push(`shop.buy:${item}`);
      return inputs;
    },
  });
  const step = (): LiveAt => {
    night.engine.step(1);
    at.tick = world.tick - night.startTick;
    const mine = shop.buying.queue.find((o) => o.itemId === "camera") ?? null;
    at.order = mine ? mine.uid : at.order;
    at.phase = mine ? mine.phase : null;
    at.paid = mine ? mine.paid : at.paid;
    at.spendsAsked += world.shop.spends.filter((sp) => sp.what === "camera").length;
    for (const h of world.game.happenings) {
      if (h.kind === "money_spent" && h.what === "camera") at.moneySpent += 1;
      if (h.kind === "move_refused" && h.tried === "spend") at.refused += 1;
    }
    at.named = [...world.shop.gone];
    at.standing = world.things.list.filter(isBought).length;
    at.mostStanding = Math.max(at.mostStanding, at.standing);
    expect(at.standing, `tick ${at.tick}: bought things in the room`).toBeLessThanOrEqual(SHOP_CAP.things);
    return at;
  };
  return { night, world, shop, step, at, turn };
};
interface LiveAt {
  /** The tick, counted from the preset's start. */
  tick: number;
  yaw: number;
  order: string | null;
  phase: string | null;
  paid: boolean;
  spendsAsked: number;
  moneySpent: number;
  refused: number;
  named: string[];
  standing: number;
  mostStanding: number;
  /** The tick of the camera's press, measured; no tick (infinity) until it is pressed. */
  cameraPressed: number;
}


describe("the five rows of a full room, on the table's own answer (B1454, 1)", () => {
  it("the table exports mayTakeOff and the take-off waits 600 ticks", () => {
    expect(typeof own, "src/scenes/table exports mayTakeOff").toBe("function");
    expect(TAKE_OFF.waitTicks).toBe(600);
  });

  // (1) tests/shop.cap.test.ts, "a wait through the game's own spend (B877, e)". WHAT HOLDS, and why it is what the
  // game should do: he is asked the price once, the game takes it once, the camera is handed over inside the
  // guard's limit from its press, and no thing of his goes for nothing (B1470, 2a). The camera waits from 2,660; on
  // 3,260, the tick this row's head begins to turn away, the lighter is named for Sal's hand; on 3,274, before
  // Sal's touch (3,308), the head has turned far enough that the cap has room by the floor without the lighter:
  // the naming is called off, the price is asked on that tick, on 3,275 the floor sends one order away unseen and
  // the reach begins, the camera is handed over on 3,503 and 8 things stand at the end, the lighter among them.
  // Before B1470 (2a), MEASURED on fc2833d2 + the table's 0e2b90f1: the lighter was off by 3,488, the floor sent
  // the whiskey bottle away on 3,489 all the same, the camera came on 3,717 and 7 stood: the lighter alone made no
  // room, so it went for nothing and the camera came 214 ticks later. Pinned by the lead's ruling B1470 (2a).
  it("(1) the wait through the game's own spend: the ninth order waits unpaid 600 ticks with the head still, the head turns away: the price is asked once, the money taken once, the camera handed over inside the guard's limit, never more than eight things, none dropped by the guard (the things left: printed, not pinned)", () => {
    const { night, world, shop, step, at, turn } = liveNightOfEight();
    let ran = 0;
    while (at.phase !== "waiting" && ran < NIGHT_OF_EIGHT_TICKS) { step(); ran += 1; }
    expect(at.phase, "the ninth order waits").toBe("waiting");
    const waitFrom = at.tick;
    for (let i = 1; i < TAKE_OFF.waitTicks; i++) {
      step();
      expect(at.phase, `tick ${at.tick}: the order's phase`).toBe("waiting");
      expect(at.paid, `tick ${at.tick}: unpaid`).toBe(false);
      expect(world.shop.gone, `tick ${at.tick}: nothing named by the floor`).toEqual([]);
    }
    expect(at.spendsAsked, "spends asked of the game through the wait").toBe(0);
    const turnFrom = at.tick + 1;
    turn.to = -170;
    let askedAt = 0; let paidAt = 0; let reachAt = 0; let servedAt = 0; const floor: string[] = [];
    while (servedAt === 0 && at.tick < turnFrom + 2400) {
      step();
      for (const g of at.named) floor.push(`${at.tick} ${g}`);
      if (askedAt === 0 && at.spendsAsked > 0) askedAt = at.tick;
      if (paidAt === 0 && at.moneySpent > 0) paidAt = at.tick;
      if (reachAt === 0 && world.shop.serve?.phase === "reaching_under") reachAt = at.tick;
      if (world.shop.bought.some((b) => b.uid === at.order)) servedAt = at.tick;
    }
    for (let i = 0; i < 300; i++) { step(); for (const g of at.named) floor.push(`${at.tick} ${g}`); }
    console.log(`MEASURED (1) the wait through the game's spend, the table's own mayTakeOff: the camera pressed on ${at.cameraPressed}, waiting from ${waitFrom}, the head turns from ${turnFrom}; the take-off: ${tookOff(night.startTick, world, shop).join("; ") || "none"}; spend asked on ${askedAt}, money taken on ${paidAt}, reach from ${reachAt}, handed over by ${servedAt}; named by the floor: ${floor.join(", ") || "none"}; things standing at the end ${at.standing}, most ${at.mostStanding}`);
    expect(at.cameraPressed, "the camera is pressed").toBe(NINTH.pressed);
    expect(waitFrom, "the camera waits on the cap").toBe(NINTH.waits);
    expect(servedAt, "the camera is handed over").toBeGreaterThan(0);
    expect(servedAt - at.cameraPressed, "from its press to its hand-over").toBeLessThan(LIMIT);
    expect(paidAt, "the game answers on the tick after the ask").toBe(askedAt + 1);
    expect(at.spendsAsked).toBe(1);
    expect(at.moneySpent).toBe(1);
    expect(at.refused).toBe(0);
    expect(shop.fullOrders.map((d) => d.itemId), "dropped by the guard").toEqual([]);
    // B1470 (2a): the lighter does not go for nothing. It is named on the tick the head begins to turn; before Sal's
    // touch the cap has room by the floor without it, the naming is called off, and the lighter stands.
    const log = shop.takeOffLog.map((l) => `${l.did} ${l.thing}`);
    expect(log.map((l) => l.split(" ")[0]), "what the take-off did").toEqual(["named", "called_off"]);
    expect(shop.takeOffLog[1].thing, "the thing called off is the thing named").toBe(shop.takeOffLog[0].thing);
    expect(shop.takeOffLog[1].tick - shop.takeOffLog[0].tick, "called off before Sal's touch").toBeLessThan(TAKE_OFF.touchTicks);
    expect(tookOff(night.startTick, world, shop), "the naming and its calling off").toEqual([`${waitFrom + 600} named bought.1 lighter`, `${waitFrom + 614} called_off bought.1 lighter`]);
    expect(askedAt, "the camera's price is asked on the tick the naming is called off, 614 ticks from its wait").toBe(waitFrom + 614);
    expect(reachAt, "the reach under the bar").toBe(waitFrom + 615);
    expect(servedAt, "the camera is handed over, 843 ticks from its wait").toBe(waitFrom + 843);
    expect(new Set(floor.map((f) => f.split(" ")[1])).size, "orders sent away by the floor").toBe(1);
    expect(world.things.list.filter(isBought).length, "bought things standing at the end").toBe(8);
    expect(at.mostStanding).toBe(8);
  }, 60_000);

  // (2) tests/shop.cap.test.ts, "the guard, an order not paid for (B907, 2a)". On a table that gives no thing the
  // camera leaves the queue 1,800 ticks after its press with TABLE'S FULL. WHY THIS IS WHAT THE GAME SHOULD DO: he
  // pressed with the full table in his view and went on looking; he is asked the price once (on 3,946) and has the
  // camera by 4,175, 1,565 ticks after his press and inside the guard's 1,800, and each thing that makes its room
  // goes by Sal's hand where he can see it (the lighter, the glass and the ball, 228 ticks each from 3,260: no one
  // thing and no two of the felt's things make the camera's room), none with no hand on it.
  // NOT PINNED, sent to the lead: the flare behind it (pressed on 2,910). MEASURED: the one thing named for it is
  // the camera itself, on 4,776, 601 ticks after it was handed over; the flare is handed over by 5,233. This row
  // holds that the flare is paid for once and handed over, and prints the rest.
  it("(2) the guard, an order not paid for: the head still, the camera the ninth order: no order is dropped by the guard and nothing is named by the floor; Sal takes the lighter, the glass and the ball off, the price is asked 1,286 ticks from the tick it waits and the camera is handed over 1,515 from it; the flare behind it is paid for once and handed over", () => {
    const flareAfter = 300;
    const { night, world, shop, step, at } = liveNightOfEight([[flareAfter, "flare"]]);
    let waitFrom = 0; let payingAt = 0; let servedAt = 0; const floor: string[] = [];
    const flare = { paying: 0, spends: 0, served: 0 };
    while (flare.served === 0 && at.tick < at.cameraPressed + flareAfter + 2 * LIMIT) {
      step();
      for (const g of at.named) floor.push(`${at.tick} ${g}`);
      if (waitFrom === 0 && at.phase === "waiting") waitFrom = at.tick;
      if (payingAt === 0 && at.phase === "taking_payment") payingAt = at.tick;
      if (servedAt === 0 && world.shop.bought.some((b) => b.item === "camera")) servedAt = at.tick;
      if (flare.paying === 0 && shop.buying.queue.find((o) => o.itemId === "flare")?.phase === "taking_payment") flare.paying = at.tick;
      flare.spends += world.shop.spends.filter((sp) => sp.what === "flare").length;
      if (world.shop.bought.some((b) => b.item === "flare")) flare.served = at.tick;
    }
    const log = tookOff(night.startTick, world, shop);
    console.log(`MEASURED (2) the guard, unpaid, the table's own mayTakeOff: the camera pressed on ${at.cameraPressed}, its price asked on ${payingAt}, handed over by ${servedAt}; the flare pressed on ${at.cameraPressed + flareAfter}, its price asked on ${flare.paying}, handed over by ${flare.served}; the take-off: ${log.join("; ")}; named by the floor: ${floor.join(", ") || "none"}; dropped by the guard ${shop.fullOrders.length}; most things at once ${at.mostStanding}`);
    expect(shop.fullOrders.map((d) => d.itemId), "dropped by the guard").toEqual([]);
    expect(floor, "named to go by the floor").toEqual([]);
    expect(log.slice(0, 6), "what Sal takes off for the camera").toEqual([
      `${waitFrom + 600} named bought.1 lighter`, `${waitFrom + 828} done bought.1 lighter`,
      `${waitFrom + 829} named bought.2 glass`, `${waitFrom + 1057} done bought.2 glass`,
      `${waitFrom + 1058} named bought.7 ball`, `${waitFrom + 1286} done bought.7 ball`,
    ]);
    expect(at.cameraPressed, "the camera is pressed").toBe(NINTH.pressed);
    expect(waitFrom, "the camera waits on the cap").toBe(NINTH.waits);
    expect(payingAt, "the camera's price is asked on the tick the third thing is off, 1,286 ticks from its wait").toBe(waitFrom + 1286);
    expect(servedAt, "the camera is handed over, 1,515 ticks from its wait").toBe(waitFrom + 1515);
    expect(servedAt - at.cameraPressed, "from its press to its hand-over").toBeLessThan(LIMIT);
    expect(at.spendsAsked).toBe(1);
    expect(at.moneySpent).toBe(1);
    expect(flare.spends, "the flare: spends asked").toBe(1);
    expect(flare.served, "the flare is handed over").toBeGreaterThan(servedAt);
    expect(shop.takeOffLog.filter((l) => l.did !== "named" && l.did !== "done").map((l) => `${l.did} ${l.thing}`), "take-offs that ended any way but done").toEqual([]);
    expect(at.mostStanding).toBe(8);
  }, 60_000);

  // (3) tests/shop.cap.test.ts, "the guard, an order paid for (B907, 2a)". On a table that gives no thing the reach
  // begins on the tick of the limit (4,410) and the oldest order goes though the head sees it. WHY THIS IS WHAT THE
  // GAME SHOULD DO: he has paid (on 2,776); the reach begins on 4,062, 348 ticks before the limit, and no thing
  // within his view leaves with no hand on it: what goes (the lighter, the glass, the ball, from 3,376, 600 ticks
  // after the order waits paid) goes by Sal's hand. The price is taken once.
  it("(3) the guard, an order paid for: paid and held because the head turned back, the head where it is: Sal takes three things off from 600 ticks on, the reach begins 1,286 ticks on and not at the limit, nothing is named by the floor, no second spend, six things stand", () => {
    const { night, world, shop, step, at, turn } = liveNightOfEight();
    let ran = 0;
    while (at.phase !== "waiting" && ran < NIGHT_OF_EIGHT_TICKS) { step(); ran += 1; }
    for (let i = 0; i < 100; i++) step();
    const turnFrom = at.tick + 1;
    turn.to = -170;
    while (at.phase !== "taking_payment" && at.tick < turnFrom + 40) step();
    expect(at.phase, "the spend is asked").toBe("taking_payment");
    const heldYaw = at.yaw + HEAD_DEGREES_A_TICK;
    turn.to = heldYaw;
    step();
    expect(at.moneySpent, "the game took the money").toBe(1);
    expect(at.phase, "the order waits").toBe("waiting");
    expect(at.paid, "paid for").toBe(true);
    const paidAt = at.tick;
    let reachAt = 0; let servedAt = 0; const floor: string[] = [];
    while (servedAt === 0 && at.tick < at.cameraPressed + LIMIT + 1200) {
      step();
      expect(at.yaw, `tick ${at.tick}: the head has not moved`).toBe(heldYaw);
      for (const g of at.named) floor.push(`${at.tick} ${g}`);
      if (reachAt === 0 && world.shop.serve?.phase === "reaching_under") reachAt = at.tick;
      if (world.shop.bought.some((b) => b.uid === at.order)) servedAt = at.tick;
      if (reachAt === 0) {
        expect(at.phase, `tick ${at.tick}: it waits`).toBe("waiting");
        expect(world.shop.card.dollars, `tick ${at.tick}: the card's dollars`).toBe(nonPotDollars(shop.wallet, config));
      }
    }
    for (let i = 0; i < 300; i++) { step(); for (const g of at.named) floor.push(`${at.tick} ${g}`); }
    const log = tookOff(night.startTick, world, shop);
    console.log(`MEASURED (3) the guard, paid, the table's own mayTakeOff: the camera pressed on ${at.cameraPressed}, paid for and waiting from ${paidAt} with the head at ${heldYaw} degrees; the take-off: ${log.join("; ")}; reach from ${reachAt} (${reachAt - at.cameraPressed} ticks after its press, ${at.cameraPressed + LIMIT - reachAt} before the limit), handed over by ${servedAt}; named by the floor: ${floor.join(", ") || "none"}; things standing at the end ${at.standing}`);
    expect(at.cameraPressed, "the camera is pressed").toBe(NINTH.pressed);
    expect(paidAt, "the camera waits paid for").toBe(NINTH.paid);
    expect(log).toEqual([
      `${paidAt + 600} named bought.1 lighter`, `${paidAt + 828} done bought.1 lighter`,
      `${paidAt + 829} named bought.2 glass`, `${paidAt + 1057} done bought.2 glass`,
      `${paidAt + 1058} named bought.7 ball`, `${paidAt + 1286} done bought.7 ball`,
    ]);
    expect(reachAt, "the reach begins on the tick the third thing is off, 1,286 ticks from the tick it waits paid").toBe(paidAt + 1286);
    expect(reachAt, "before the guard's limit").toBeLessThan(at.cameraPressed + LIMIT);
    expect(servedAt, "handed over 1,514 ticks from the tick it waits paid").toBe(paidAt + 1514);
    expect(floor, "named to go by the floor").toEqual([]);
    expect(at.spendsAsked, "one spend in all").toBe(1);
    expect(at.moneySpent, "the money taken once").toBe(1);
    expect(shop.fullOrders, "nothing dropped").toHaveLength(0);
    expect(at.standing, "nine less the three taken off").toBe(6);
    expect(at.mostStanding).toBe(8);
  }, 60_000);

  // (5) tests/shop.heldback.test.ts, "the keys lost with a price still held (B1403, 3)". On a table that gives no
  // thing the third order of darts, paid for with his last two stacks, waits to the night's end and the 20 is given
  // back. WHY THIS IS WHAT THE GAME SHOULD DO: he paid for three darts and gets them (handed over by 2,708, 1,058
  // ticks after their press) while the night is still his to play, in place of a price held 5,028 ticks and given
  // back when it is over. What goes for them: one dart of the second order by Sal's hand (named on 2,252, off by
  // 2,480: on the felt, in no hand), and on 2,480 the second boombox and the camera by the floor, the head turned
  // away all night (the cap's own rule: the oldest orders unseen and unheld). B1470 (2c): of that second order one
  // dart is in his right hand, and such a dart goes only when no other thing can. MEASURED on tick 2,252: the
  // table says yes for two things, the camera and this dart; with the camera gone the darts still wait, with the
  // dart gone there is room (the floor then sends the boombox and the camera): the dart goes. THE MONEY: six prices paid, each once
  // (200 dollars); six orders handed over, each once (200 dollars by the menu); nothing held at the night's end
  // and nothing given back; night_ended on 7,099 says 0 dollars; the game's own count of stacks holds on every tick.
  it("(5) the keys lost, the third order of darts paid for with his last two stacks: Sal takes one dart off, the floor two orders, the darts are handed over by 2,708; six prices paid once each, six orders handed over once each, nothing held at the night's end and nothing given back: night_ended on 7,099 with 0 dollars", () => {
    type Row = { id: string; p: number[]; where: string; heldBy: unknown; data?: { bought?: string } };
    const rows = (w: World): Row[] => w.things.list as unknown as Row[];
    const dartOf = (w: World, uid: string) => rows(w).find((t) => t.data?.bought === uid && t.where !== "away");
    /** A wrist that lays the palm on a point (or `up` over it), unturned. */
    const wristAt = (side: "left" | "right", p: number[], up = 0) => {
      const palm = palmPointLocal(side);
      return { p: [p[0] - palm[0], p[1] - palm[1] + up, p[2] - palm[2]], q: [0, 0, 0, 1] };
    };
    const has: Record<"left" | "right", string | null> = { left: null, right: null };
    const took: string[] = [];
    const hands: HandsWant = ({ w, shop }) => {
      const out: Partial<Record<"left" | "right", Partial<HandInput>>> = {};
      // the left hand takes a dart of the first order of darts (bought.4) once it is handed over
      const first = dartOf(w, "bought.4");
      if (has.left === null && first && shop.buying.queue.every((o) => o.uid !== "bought.4" || o.phase === "delivered")) has.left = first.id;
      // the right hand waits open over a dart of the second order (bought.5) and takes it on the tick after the
      // money for the third was asked: the tick the game takes the money
      const second = dartOf(w, "bought.5");
      const third = shop.buying.queue.find((o) => o.uid === "bought.6");
      if (has.right === null && second && third?.phase === "taking_payment") has.right = second.id;
      else if (has.right === null && second && second.where === "table" && w.tick >= 1610) out.right = { wrist: wristAt("right", second.p, 0.03) } as Partial<HandInput>;
      for (const side of ["left", "right"] as const) {
        const id = has[side];
        if (!id) continue;
        const t = rows(w).find((x) => x.id === id);
        const closed = { pinch: 1, curl: [1, 1, 1, 1, 1], holds: id };
        out[side] = (t && w.hands[side].holds !== id ? { ...closed, wrist: wristAt(side, t.p) } : closed) as Partial<HandInput>;
        if (w.hands[side].holds === id && !took.some((x) => x.endsWith(` ${side} ${id}`))) took.push(`${w.tick} ${side} ${id}`);
      }
      return out;
    };
    // the head is turned away from the table all night: the cap may send any order away that no hand holds
    const head: HeadWants = () => -170;
    // his moves: the keys staked when they are offered, a knock at his draw (he keeps all five), his cards shown
    const moves: string[] = [];
    const press = (w: World): string | null => {
      const pending = w.game.pending as { actor?: string; what?: string } | null;
      if (pending?.actor !== "You") return null;
      const move = pending.what === "stake_keys" ? 'move:{"do":"stake_keys"}' : pending.what === "draw" ? 'move:{"do":"knock"}' : pending.what === "show" ? 'move:{"do":"show"}' : null;
      if (move) moves.push(`${w.tick} ${move}`);
      return move;
    };
    const k = play({ 30: "shop.buy:boombox", 31: "shop.buy:boombox", 32: "shop.buy:camera", 33: "shop.buy:darts", 34: "shop.buy:darts", 1650: "shop.buy:darts" }, 12000, head, { hands, press });
    console.log(`MEASURED (5) the keys lost, the table's own mayTakeOff: ${k.seen.join("; ")}; the hands ${took.join("; ")}; his moves ${moves.join("; ")}; the take-off: ${k.shop.takeOffLog.map((l) => `${l.tick} ${l.did} ${l.thing}`).join("; ")}; named by the floor: ${k.goneLog.join(", ")}; held: ${JSON.stringify(k.held.filter((h) => h.tick >= 1600))}; handed over: ${k.w.shop.bought.map((x) => `${x.uid} ${x.item}`).join(", ")}; bought things in the room at the end: ${rows(k.w).filter((t) => t.data?.bought && t.where !== "away").map((t) => `${t.id} ${t.where}`).join(", ")}`);
    expect(k.seen).toEqual([
      "243 money_spent boombox 50",
      "512 money_spent boombox 50",
      "776 money_spent camera 40",
      "1129 money_spent darts 20",
      "1370 money_spent darts 20",
      "1652 money_spent darts 20",
      "1865 out_of_money",
      "1865 keys_offered",
      "1866 keys_staked",
      "6688 keys_lost",
      "7099 night_ended lost_keys_hand playerDollars 0 givenBack undefined",
    ]);
    expect(took.map((x) => x.split(" ").slice(1).join(" "))).toEqual(["left bought.4", "right bought.5"]);
    expect(took[1]).toBe("1652 right bought.5");
    expect([k.w.hands.left.holds, k.w.hands.right.holds]).toEqual(["bought.4", "bought.5"]);
    // what goes for the third darts: one dart by Sal's hand, then two orders by the floor
    expect(k.shop.takeOffLog.map((l) => `${l.tick} ${l.did} ${l.thing}`)).toEqual(["2252 named bought.5.2", "2480 done bought.5.2"]);
    expect(k.goneLog).toEqual(["1370 bought.1", "2480 bought.2", "2480 bought.3"]);
    expect(k.shop.fullOrders.map((d) => d.itemId), "dropped by the guard").toEqual([]);
    // what the shop held: the third darts from the tick their price was taken to the tick they were handed over
    expect(k.held.filter((h) => h.tick >= 1600)).toEqual([
      { tick: 1652, held: [{ uid: "bought.6", item: "darts", stacks: 2 }] },
      { tick: 2708, held: [] },
    ]);
    // THE MONEY: each price paid once, each order handed over once, nothing given back, and the three add up
    const paid = k.seen.filter((s) => s.split(" ")[1] === "money_spent").map((s) => ({ what: s.split(" ")[2], dollars: Number(s.split(" ")[3]) }));
    const handed = k.w.shop.bought.map((b) => ({ uid: b.uid, item: b.item as string }));
    expect(k.spendsAsked(), "spends the shop asked of the game").toBe(6);
    expect(paid.map((p) => p.what), "prices the game took, in their order").toEqual(["boombox", "boombox", "camera", "darts", "darts", "darts"]);
    expect(handed.map((h) => `${h.uid} ${h.item}`), "orders handed over").toEqual(["bought.1 boombox", "bought.2 boombox", "bought.3 camera", "bought.4 darts", "bought.5 darts", "bought.6 darts"]);
    expect(new Set(handed.map((h) => h.uid)).size, "each order handed over once").toBe(handed.length);
    expect(paid.map((p) => p.dollars), "each price paid is the menu's price of the order handed over").toEqual(handed.map((h) => priceOf(h.item)));
    const paidDollars = paid.reduce((a, p) => a + p.dollars, 0);
    const handedDollars = handed.reduce((a, h) => a + priceOf(h.item), 0);
    const backDollars = k.shop.givenBack.reduce((a, g) => a + g.dollars, 0);
    expect(k.shop.givenBack, "given back by the shop").toEqual([]);
    expect([paidDollars, handedDollars, backDollars]).toEqual([200, 200, 0]);
    expect(paidDollars - handedDollars - backDollars, "dollars paid, less the prices of the orders handed over, less dollars given back").toBe(0);
    // the three darts of the third order are in the room; nothing of it waits
    expect(rows(k.w).filter((t) => t.data?.bought === "bought.6" && t.where !== "away")).toHaveLength(3);
    expect(k.w.shop.serve).toBeNull();
    expect(k.w.shop.orders).toEqual([]);
    expect(k.shop.buying.queue).toEqual([]);
    // the card and the game: one number on every tick, 0 at the end; the night's stacks add up on every tick
    expect(k.apart).toEqual([]);
    expect(k.w.shop.card.dollars).toBe(0);
    expect(k.w.game.view!.seats.You.dollars).toBe(0);
    expect(k.unconserved).toEqual([]);
    expect(k.end()).toBe(6808);
  }, 60_000);

  it("(6) a piece of an order in his hand when Sal names a thing (B1470, 2c; B1521, 4), by presses: the left hand takes a dart of the first order on 480 and holds it to the night's end; ten orders, the head on the table; Sal names four things, on 2,479, 3,965, 5,129 and 6,187, the hand holding the dart at each, and none is a dart; ten prices paid once each, ten orders handed over, none dropped by the guard; the keys lost: night_ended on 9,800 with 0 dollars", () => {
    type Row = { id: string; p: number[]; where: string; heldBy: unknown; data?: { bought?: string } };
    const rows = (w: World): Row[] => w.things.list as unknown as Row[];
    const dartOf = (w: World, uid: string) => rows(w).find((t) => t.data?.bought === uid && t.where !== "away");
    /** A wrist that lays the palm on a point, unturned. */
    const wristAt = (side: "left" | "right", p: number[]) => {
      const palm = palmPointLocal(side);
      return { p: [p[0] - palm[0], p[1] - palm[1], p[2] - palm[2]], q: [0, 0, 0, 1] };
    };
    let has: string | null = null;
    const took: string[] = [];
    /** At each naming, read before the next tick's step: the tick, the thing, what the left hand holds, and where each dart of the first order is. */
    const atNaming: string[] = [];
    let namedBefore: string | null = null;
    const hands: HandsWant = ({ w, shop }) => {
      const out: Partial<Record<"left" | "right", Partial<HandInput>>> = {};
      // the left hand takes a dart of the first order (bought.1) once it is handed over, and never lets go
      const first = dartOf(w, "bought.1");
      if (has === null && first && shop.buying.queue.every((o) => o.uid !== "bought.1" || o.phase === "delivered")) has = first.id;
      if (has) {
        const t = rows(w).find((x) => x.id === has);
        const closed = { pinch: 1, curl: [1, 1, 1, 1, 1], holds: has };
        out.left = (t && w.hands.left.holds !== has ? { ...closed, wrist: wristAt("left", t.p) } : closed) as Partial<HandInput>;
        if (w.hands.left.holds === has && took.length === 0) took.push(`${w.tick} left ${has}`);
      }
      const named = w.shop.takeOff?.thing ?? null;
      if (named !== null && named !== namedBefore) {
        const darts = rows(w).filter((t) => t.data?.bought === "bought.1" && t.where !== "away").map((t) => `${t.id} ${t.where}`);
        atNaming.push(`${w.tick} ${named}; left holds ${w.hands.left.holds}; ${darts.join(", ")}`);
      }
      namedBefore = named;
      return out;
    };
    // the head on the table all night: nothing goes by the floor, what goes is taken off by Sal's hand
    const head: HeadWants = () => 0;
    // his moves: the keys staked when they are offered, a knock at his draw (he keeps all five), his cards shown
    const moves: string[] = [];
    const press = (w: World): string | null => {
      const pending = w.game.pending as { actor?: string; what?: string } | null;
      if (pending?.actor !== "You") return null;
      const move = pending.what === "stake_keys" ? 'move:{"do":"stake_keys"}' : pending.what === "draw" ? 'move:{"do":"knock"}' : pending.what === "show" ? 'move:{"do":"show"}' : null;
      if (move) moves.push(`${w.tick} ${move}`);
      return move;
    };
    const order = ["darts", "lighter", "glass", "beer", "peanuts", "ball", "hairspray", "tonic", "bottle_rocket", "boombox"];
    const k = play(Object.fromEntries(order.map((item, i) => [30 + i, `shop.buy:${item}`])), 20000, head, { hands, press });
    console.log(`MEASURED (6) a dart of the first order in his hand at each naming, the table's own mayTakeOff: ${k.seen.join("; ")}; the hand ${took.join("; ")}; his moves ${moves.join("; ")}; the take-off: ${k.shop.takeOffLog.map((l) => `${l.tick} ${l.did} ${l.thing}`).join("; ")}; at each naming: ${atNaming.join(" | ")}; named by the floor: ${k.goneLog.join(", ")}; dropped by the guard: ${k.shop.fullOrders.map((d) => d.itemId).join(", ")}; handed over: ${k.w.shop.bought.map((x) => `${x.uid} ${x.item} ${x.tick}`).join(", ")}; at the end: left holds ${k.w.hands.left.holds}, the darts ${rows(k.w).filter((t) => t.data?.bought === "bought.1").map((t) => `${t.id} ${t.where}`).join(", ")}; the night over on ${k.end()}, last tick ${k.w.tick}`);
    expect(k.seen).toEqual([
      "243 money_spent darts 20",
      "512 money_spent lighter 10",
      "776 money_spent glass 10",
      "1129 money_spent beer 10",
      "1370 money_spent peanuts 10",
      "1600 money_spent ball 10",
      "2981 money_spent hairspray 20",
      "4194 money_spent tonic 30",
      "5358 money_spent bottle_rocket 30",
      "6416 money_spent boombox 50",
      "6416 out_of_money",
      "6416 keys_offered",
      "6417 keys_staked",
      "9194 keys_lost",
      "9800 night_ended lost_keys_hand playerDollars 0 givenBack undefined",
    ]);
    // the hand: a dart of the first order from 480 to the night's end
    expect(took).toEqual(["480 left bought.1"]);
    expect(k.w.hands.left.holds).toBe("bought.1");
    // WHAT SAL NAMES: four things, the oldest on the table each time that is not a dart of the order in his hand.
    // Before (2c), on 8e39b748 with this same night (MEASURED Dec 6, 2026): "2479 named bought.1.2",
    // "3965 named bought.1.3", then the glass and the beer, and the boombox dropped by the guard.
    expect(k.shop.takeOffLog.map((l) => `${l.tick} ${l.did} ${l.thing}`)).toEqual([
      "2479 named bought.2",
      "2707 done bought.2",
      "3965 named bought.3",
      "4193 done bought.3",
      "5129 named bought.4",
      "5357 done bought.4",
      "6187 named bought.7",
      "6415 done bought.7",
    ]);
    // at each naming the hand holds the dart, and the other two darts of its order lie on the table and may go
    expect(atNaming).toEqual([
      "2479 bought.2; left holds bought.1; bought.1 hand, bought.1.2 table, bought.1.3 table",
      "3965 bought.3; left holds bought.1; bought.1 hand, bought.1.2 table, bought.1.3 table",
      "5129 bought.4; left holds bought.1; bought.1 hand, bought.1.2 table, bought.1.3 table",
      "6187 bought.7; left holds bought.1; bought.1 hand, bought.1.2 table, bought.1.3 table",
    ]);
    const itemOf = (thing: string | null): string => k.w.shop.bought.find((b) => b.uid === thing)?.item ?? "?";
    expect(k.shop.takeOffLog.filter((l) => l.did === "named").map((l) => itemOf(l.thing))).toEqual(["lighter", "glass", "beer", "hairspray"]);
    expect(k.goneLog, "named by the floor").toEqual([]);
    expect(k.shop.fullOrders.map((d) => d.itemId), "dropped by the guard").toEqual([]);
    // the three darts are in the room at the night's end: one in the hand, two on the table
    expect(rows(k.w).filter((t) => t.data?.bought === "bought.1").map((t) => `${t.id} ${t.where}`)).toEqual(["bought.1 hand", "bought.1.2 table", "bought.1.3 table"]);
    // THE MONEY: each price paid once, each order handed over once, nothing given back, and the three add up
    const paid = k.seen.filter((s) => s.split(" ")[1] === "money_spent").map((s) => ({ what: s.split(" ")[2], dollars: Number(s.split(" ")[3]) }));
    const handed = k.w.shop.bought.map((b) => ({ uid: b.uid, item: b.item as string }));
    expect(k.spendsAsked(), "spends the shop asked of the game").toBe(10);
    expect(paid.map((p) => p.what), "prices the game took, in their order").toEqual(order);
    expect(handed.map((h) => `${h.uid} ${h.item}`), "orders handed over").toEqual(order.map((item, i) => `bought.${i + 1} ${item}`));
    expect(paid.map((p) => p.dollars), "each price paid is the menu's price of the order handed over").toEqual(handed.map((h) => priceOf(h.item)));
    const paidDollars = paid.reduce((a, p) => a + p.dollars, 0);
    const handedDollars = handed.reduce((a, h) => a + priceOf(h.item), 0);
    const backDollars = k.shop.givenBack.reduce((a, g) => a + g.dollars, 0);
    expect(k.shop.givenBack, "given back by the shop").toEqual([]);
    expect([paidDollars, handedDollars, backDollars]).toEqual([200, 200, 0]);
    // nothing waits; the card and the game one number on every tick, 0 at the end; the night's stacks add up on every tick
    expect(k.w.shop.serve).toBeNull();
    expect(k.w.shop.orders).toEqual([]);
    expect(k.shop.buying.queue).toEqual([]);
    expect(k.apart).toEqual([]);
    expect(k.w.shop.card.dollars).toBe(0);
    expect(k.w.game.view!.seats.You.dollars).toBe(0);
    expect(k.unconserved).toEqual([]);
    expect(k.w.game.over).toBe(true);
    expect(k.end()).toBe(9560);
  }, 60_000);
});

// (4) tests/shop.guard.test.ts, the still-head night of seed 1. On a table that gives no thing the guard drops
// orders all night (MEASURED 20 dropped, 60,717 ticks). WHY THIS IS WHAT THE GAME SHOULD DO: a player who never
// turns his head can have nothing sent away unseen; with Sal's hand to make room, every order first in line is
// begun inside the guard's limit and the guard sends none away with TABLE'S FULL. Pinned: 0 dropped by the guard,
// every thing named is taken off. Not pinned: the night's ticks and counts (MEASURED 34,293 ticks, 29 served, 2
// named and 2 taken off, the longest first in line 1,096 ticks, on afa34036 + the table's 0e2b90f1): they are the
// whole game's and move with any builder's change.
describe("the still-head night of seed 1 on the table's own answer (B1454, 1), the list read", () => {
  it("the still-head night of seed 1, the whole menu round and round, the list read: the night ends, no order is first in line, \"queued\" or \"waiting\", over 1,800 ticks, and the guard drops none", async () => {
    const read = await readTheList();
    console.log(`list read: ${read.said}`);
    const seed = 1;
    const night = startNight({ preset: "night.later", seed, autoplay: true });
    const world = night.engine.world;
    const shop = night.set.shop.engine();
    expect(shop.mayTakeOff === own, "the engine asks the table's own mayTakeOff").toBe(true);
    const items = SHOP_ITEMS.map((i) => i.id);
    night.setSource({
      name: "scripted",
      at: (tick) => {
        const inputs = stillInputs(tick, config);
        const n = (tick - night.startTick - 30) / 300;
        if (n >= 0 && Number.isInteger(n)) inputs.presses.push(`shop.buy:${items[(n + seed) % items.length]}`);
        return inputs;
      },
    });
    const first = new Map<string, number>();
    const served = new Set<string>();
    let longestFirst = 0; let longestWas = ""; let most = 0;
    const stands = readStands(shop);
    while (!world.game.over && world.tick - night.startTick < 400_000) {
      night.engine.step(1);
      const tick = world.tick - night.startTick;
      stands.after(tick);
      const standing = world.things.list.filter(isBought).length;
      most = Math.max(most, standing);
      expect(standing, `tick ${tick}: bought things in the room`).toBeLessThanOrEqual(SHOP_CAP.things);
      const o = shop.buying.queue[0];
      if (o && (o.phase === "queued" || o.phase === "waiting")) {
        const n = (first.get(o.orderId) ?? 0) + 1;
        first.set(o.orderId, n);
        if (n > longestFirst) { longestFirst = n; longestWas = `${o.itemId} (${o.orderId})`; }
        expect(n, `tick ${tick}: ${o.itemId} (${o.orderId}) has been first in line, "queued" or "waiting", this many ticks`).toBeLessThanOrEqual(LIMIT);
      }
      for (const b of world.shop.bought) served.add(b.uid);
    }
    const ticks = world.tick - night.startTick;
    console.log(stands.say("the still-head night of seed 1, the whole menu round and round, the table's own mayTakeOff (tests/shop.takeoff-table.test.ts)"));
    const named = shop.takeOffLog.filter((l) => l.did === "named").length;
    const done = shop.takeOffLog.filter((l) => l.did === "done").length;
    const other = shop.takeOffLog.filter((l) => l.did !== "named" && l.did !== "done").map((l) => `${l.did} ${l.thing} tick ${l.tick - night.startTick}`);
    console.log(`MEASURED the still-head night of seed 1, the table's own mayTakeOff: ${ticks} ticks, ${served.size} served, ${shop.fullOrders.length} dropped by the guard; things named ${named}, taken off ${done}, other ends ${other.join("; ") || "none"}; the longest first in line ${longestFirst} ticks, ${longestWas}; most things standing ${most}`);
    expect(world.game.over, "the night ends").toBe(true);
    expect(shop.fullOrders.map((d) => d.itemId), "dropped by the guard").toEqual([]);
    expect(other, "take-offs that ended any way but done").toEqual([]);
    expect(done).toBe(named);
  }, 120_000);
});

// ---- the ten nights ----

const nightSeeds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const tenNights: { seed: number; ticks: number; orders: number; served: number; unserved: number; byGuard: number; named: number; calledOff: number; done: number; longest: number; late: number; lateBeforeFirst: number }[] = [];

describe("the ten nights, the head looking round, the table's own mayTakeOff (B1070 as kept by B1421)", () => {
  let said = "";
  beforeAll(async () => {
    said = (await readTheList()).said;
  });

  for (const seed of nightSeeds) {
    it(`seed ${seed}'s night to its end, the table's own mayTakeOff asked: no order is over ${WAIT_BOUND} ticks from the queue to its end, no thing is taken off for an order that leaves unserved, and no take-off is given up`, () => {
      expect(said, "list read").toMatch(/THE LIST READ/);
      const own = (tableScene as { mayTakeOff?: unknown }).mayTakeOff;
      expect(typeof own, "src/scenes/table exports mayTakeOff").toBe("function");
      const { tick, over, orders, asked, askedStill, log, startTick, stand } = playNight(seed);
      console.log(stand);
      // Record every night BEFORE checking it (B9919). A failing order used to remove the
      // whole night from the totals and prevent the independent removal checks from running.
      const took = (o: Row): number => (o.left ?? tick) - o.from;
      const behind = (o: Row): number => (o.first ?? o.left ?? tick) - o.from;
      const how = (o: Row): string => (o.served ? "served" : o.left === null ? "still in the queue on the last tick" : o.byGuard ? "dropped by the guard" : "gone unserved");
      const done = log.filter((l) => l.did === "done");
      const named = log.filter((l) => l.did === "named");
      const calledOff = log.filter((l) => l.did === "called_off");
      const longest = orders.reduce((a, o) => (took(o) > took(a) ? o : a), orders[0]);
      const late = orders.filter((o) => took(o) > WAIT_BOUND);
      const row = {
        seed, ticks: tick, orders: orders.length, served: orders.filter((o) => o.served).length,
        unserved: orders.filter((o) => !o.served).length, byGuard: orders.filter((o) => o.byGuard).length,
        named: named.length, calledOff: calledOff.length, done: done.length, longest: longest ? took(longest) : 0,
        late: late.length, lateBeforeFirst: late.filter((o) => behind(o) > WAIT_BOUND).length,
      };
      tenNights.push(row);
      console.log("MEASURED removal night", JSON.stringify(row));
      // (a)
      expect(asked === own && askedStill === own, "the engine asks the table's own mayTakeOff, at the night's start and at its end").toBe(true);
      // (b)
      expect(over, `the night ends before tick ${NIGHT_BOUND} (it stood at ${tick})`).toBe(true);
      // (c)
      for (const o of orders) {
        expect.soft(took(o), `${o.item} (${o.orderId}): from ${o.from}, ${behind(o)} behind others, ${took(o) - behind(o)} first, ${how(o)} at ${o.left ?? tick}`).toBeLessThanOrEqual(WAIT_BOUND);
      }
      // (d)
      for (const l of done) {
        const o = orders.find((r) => r.orderId === String(l.orderId));
        expect(o !== undefined && !(o.left !== null && !o.served), `${l.thing}, taken off by tick ${l.tick - startTick} for ${l.orderId} (${o?.item}), which left the queue on tick ${o?.left} served ${o?.served}`).toBe(true);
      }
      // (e)
      // B1470 (2a): a naming may also be called off, before Sal's touch, when the cap makes room without it.
      for (const l of calledOff) {
        const was = [...named].reverse().find((n) => n.thing === l.thing && n.tick <= l.tick);
        expect(was !== undefined && l.tick - was.tick < TAKE_OFF.touchTicks, `${l.thing}: called off on tick ${l.tick - startTick}, named on tick ${was ? was.tick - startTick : "never"}; called off only before the touch`).toBe(true);
      }
      const gaveUp = log.filter((l) => l.did !== "named" && l.did !== "done" && l.did !== "called_off");
      expect(gaveUp.map((l) => `${l.did} ${l.thing} tick ${l.tick - startTick}`), "take-offs that ended any way but done or called off before the touch").toEqual([]);
      expect(done.length + calledOff.length, "things taken off and namings called off against things named").toBe(named.length);
    }, 60_000);
  }

  it(`over the nights played above: no order over ${WAIT_BOUND} ticks, and every thing named was taken off or its naming called off before the touch`, () => {
    expect(tenNights.map((r) => r.seed).sort((a, b) => a - b), "each scheduled night must be present once").toEqual(nightSeeds);
    const sum = (pick: (r: (typeof tenNights)[number]) => number): number => tenNights.reduce((a, r) => a + pick(r), 0);
    console.log(`MEASURED over ${WAIT_BOUND} ticks: ${sum((r) => r.late)} of ${sum((r) => r.orders)} orders; ${sum((r) => r.lateBeforeFirst)} already late behind other orders.`);
    expect.soft(Math.max(...tenNights.map((r) => r.longest))).toBeLessThanOrEqual(WAIT_BOUND);
    expect(sum((r) => r.done) + sum((r) => r.calledOff)).toBe(sum((r) => r.named));
    console.log(`MEASURED over ${tenNights.length} nights (seeds ${tenNights.map((r) => r.seed).join(", ")}), the table's own mayTakeOff: orders ${sum((r) => r.orders)}, served ${sum((r) => r.served)}, not served ${sum((r) => r.unserved)} (by the guard ${sum((r) => r.byGuard)}); things named to go ${sum((r) => r.named)} (a night: ${tenNights.map((r) => r.named).join(", ")}), called off before the touch ${sum((r) => r.calledOff)} (a night: ${tenNights.map((r) => r.calledOff).join(", ")}), taken off ${sum((r) => r.done)}; the longest from the queue to its end, a night: ${tenNights.map((r) => r.longest).join(", ")} ticks.`);
  });
});
