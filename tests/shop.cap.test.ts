// THE CAP ON BOUGHT THINGS (the lead's ruling B813; src/shop/cap.ts).
// At most 8 bought things in the room and at most 3 orders by the floor. Before a new order comes the oldest order
// the head does not see goes; never one the head sees; if none may go the new order waits under the table.
//
// The night here is the shop's own engine and the table's own serve (`stepBought`, `stepPaths`: the real places, the
// real ways), 3,000 orders one after another, with a head that looks at the table and turns away now and then.
// Held on every tick: never more than 8 bought things, never more than 3 orders by the floor, never a thing named
// to go while the head's view holds it, and no order's way over the boards crosses a thing, the chair or the side
// table. The boxes of what stands on the floor are this file's own, measured on the built room from above.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, stillInputs, type Thing, type World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { BOUGHT, comesOutAt, footprintOf, gapBetween, hullOf, orderKind, setPictureT, shapeAt, type Flat } from "../src/scenes/table";
import { stepBought } from "../src/scenes/table/bought";
import { stepPaths } from "../src/scenes/table/cards";
import { solids } from "../src/scenes/room/solids";
import { SHOP_CAP, SHOP_CAP_VIEW_DEGREES, capCall, standingOrders, type StandingOrder } from "../src/shop/cap";
import { SHOP_ITEMS, secondsToTicks, type ShopItemId } from "../src/shop/catalog";
import { guardClockTicks, nonPotDollars } from "../src/shop/buying";
import { createShopEngine } from "../src/shop/engine";
import { plateFromWorld } from "../src/shop/plate";
import { servePlanAt } from "../src/scenes/sal/built/serve";

const rect = (x0: number, x1: number, z0: number, z1: number): Flat[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const round = (r: number): Flat[] => Array.from({ length: 32 }, (_, i): Flat => [(r / Math.cos(Math.PI / 32)) * Math.cos((i / 32) * Math.PI * 2), (r / Math.cos(Math.PI / 32)) * Math.sin((i / 32) * Math.PI * 2)]);
/** What stands on the floor, as measured (rough tier, every shape lower than 0.5 m, on a 1 cm grid, Dec 5, 2026). */
const STANDS: Record<string, Flat[]> = {
  "the player's chair": rect(-0.22, 0.22, 0.68, 1.11),
  "the side table": rect(0.48, 0.91, 0.6, 1.02),
  "the crate": rect(-0.97, -0.43, 0.61, 1.02),
  "Donnie's legs and chair": rect(0.29, 1.07, -0.26, 0.26),
  "Vince's legs and chair": rect(-1.07, -0.26, -0.26, 0.26),
  "Sal's legs and chair": rect(-0.4, 0.4, -1.07, -0.26),
  "the table's leg": round(0.42),
  "the left wall": rect(-3, -1.27, -3, 3),
  "the wall behind the player": rect(-3, 3, 1.9, 3),
};
for (const s of solids) if ((s.kind === "big" || s.kind === "wall") && s.min[1] < 0.5) STANDS[`the room's ${s.id}`] = rect(s.min[0], s.max[0], s.min[2], s.max[2]);

const isBought = (t: Thing): boolean => !!t && t.where !== "away" && typeof t.data?.bought === "string";
/** The angle, in degrees, between straight ahead of the head and a point: this file's own reckoning, by the turn's matrix. */
const degreesOff = (head: { p: readonly number[]; q: readonly number[] }, at: readonly number[]): number => {
  const [x, y, z, w] = head.q;
  // the third column of the turn's matrix is where +z goes; straight ahead is -z
  const ahead = [-(2 * (x * z + w * y)), -(2 * (y * z - w * x)), -(1 - 2 * (x * x + y * y))];
  const d = [at[0] - head.p[0], at[1] - head.p[1], at[2] - head.p[2]];
  const cos = (ahead[0] * d[0] + ahead[1] * d[1] + ahead[2] * d[2]) / (Math.hypot(...ahead) * Math.hypot(...d));
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
};
/** A head turned `yaw` about the upright axis (positive to the player's left) and then `pitch` up. */
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  // q = qYaw * qPitch
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};

const ORDERS = 3000;
/** The wait the lead asked to be shown (B851, 1). */
const WAIT = 600;
/** The guard's limit, 30 s of ticks, and a plate's 3 s of TABLE'S FULL (B907): written out, so that the tests of
 *  the guard fail by their counts on a commit that has none. Held against src/shop/cap.ts in tests/shop.guard.test.ts. */
const WAIT_LIMIT = 1_800;
/**
 * The two rows of the guard on the night of eight (below), as measured: the tick of the camera's press, the ticks
 * from it in which Sal was kept from the order (a level-1 line said or a deal, the lead's ruling B1650, 4; his hand
 * at a price or the table waiting on him, B8470; his previous return and this price's collection), and the tick the camera left the
 * queue, or its reach began: the press, the limit and the ticks kept, to the tick. Until B1650 both were tick 4,410,
 * 1,800 ticks after a press on 2,610; until B8470, 4,459 with 49 ticks kept.
 */
// B9598, measured again with B9353's physical payment and B9375's return. Both orders
// still get precisely 1,800 free ticks. The paid one has another 400 ticks in collection.
// B11008, be697a015: press when eight stand with empty queue. 5,824 + 3 kept + 1,800 free = 7,627.
const GUARD_UNPAID = { pressed: 5_824, kept: 3, off: 7_627 };
// B9722 (Dec 16, 2026), measured again on 77d37fbc8 (the same on 63e5385a6): the paid order is kept 413 ticks, was
// 403, and its reach begins on 7,725, was 7,715. Its 1,800 free ticks are as they were (the row reads them on
// every tick, and the reach on press + limit + kept). Which commit added the 10 ticks: UNKNOWN (not played apart).
// B11008, same setup. Debit 5,934; 3 initial + 302 collecting = 305 kept. 5,824 + 305 + 1,800 = 7,929.
// The reach and slide then take 149 + 79 ticks to delivery at 8,157; one debit only.
const GUARD_PAID = { pressed: 5_824, kept: 305, reach: 7_929 };
const FULL_PLATE = 180;
/** The ninth is pressed by this tick: the seventh press (300 + 6 x 330) and the 5,400 ticks no order may pass from the queue to its end (B8526). */
const CAMERA_BY = 300 + 6 * 330 + 5_400;
/** A loop's own end on these nights, not a bar: past the last press allowed, the guard's limit and a take. */
const NIGHT_OF_EIGHT_TICKS = CAMERA_BY + WAIT_LIMIT + 600;
/** The stand-in head turns no faster than this in one tick (480 degrees a second at 60 ticks). */
const HEAD_DEGREES_A_TICK = 8;

/** A night of eight single things in a seeing head's view, for the tests of a wait (B851, 1; B870, 2). */
const nightOfEight = () => {
  const shop = createShopEngine({ wallet: { looseStacks: 4_000, rolls: 0, potDollars: 0 } });
  const w: World = emptyWorld(config, config.seed);
  setPictureT(w.things);
  const clock = clockNumbers();
  // A head from whose place every bought thing is in view: high behind the seat, looking down at the table and the boards.
  const seeing = { p: [0.1, 2.6, 2.4], q: headQ(0, -47.7) };
  // The same head turned right round: it sees none of them.
  const turned = { p: [0.1, 2.6, 2.4], q: headQ(180, 0) };
  const reachTicks = secondsToTicks(config.shop.reachUnderSeconds, config);
  const slideTicks = secondsToTicks(config.shop.slideAcrossSeconds, config);
  // Sal's shoulders for his own plan: any place does, the plan is asked only whether there is one.
  const salPlan = (tick: number): unknown => servePlanAt(w.shop.serve, w.things.list, tick, config, { L: [0.2, 1.1, -0.9], R: [-0.2, 1.1, -0.9] }, 0.1);
  let tick = 0;
  let heard = 0;
  let waits = false;
  const step = (head: { p: number[]; q: number[] }): void => {
    tick += 1;
    w.sound.events.length = 0;
    w.things.happened.length = 0;
    stepBought(w, tick, clock);
    stepPaths(w.things, tick);
    w.hands.head = head as World["hands"]["head"];
    shop.readWorld(w);
    waits = shop.step().serve.waits === true;
    heard = shop.syncWorld(w, heard);
    expect(w.things.list.filter(isBought).length, `tick ${tick}: bought things in the room`).toBeLessThanOrEqual(SHOP_CAP.things);
  };
  const idle = (): boolean => w.shop.serve === null && w.shop.orders.length === 0 && shop.buying.queue.length === 0;

  // Eight single things, one after another, the head seeing all of them: none waits, none goes.
  const eight: ShopItemId[] = ["lighter", "glass", "whiskey_bottle", "peanuts", "hairspray", "beer", "ball", "quarters"];
  for (const item of eight) {
    expect(shop.buyDirect(item).order, item).not.toBeNull();
    let ran = 0;
    do { step(seeing); ran += 1; expect(waits, `${item} waits`).toBe(false); } while (!idle() && ran < 4000);
    expect(idle(), `${item} is served`).toBe(true);
  }
  for (let i = 0; i < 400; i++) step(seeing);
  const standing = w.things.list.filter(isBought);
  expect(standing).toHaveLength(8);
  for (const t of standing) expect(degreesOff(seeing, t.p), `${t.id} from straight ahead`).toBeLessThan(SHOP_CAP_VIEW_DEGREES - 10);
  for (const t of standing) expect(degreesOff(turned, t.p), `${t.id} from straight ahead of the head turned round`).toBeGreaterThan(SHOP_CAP_VIEW_DEGREES + 10);

  return { shop, w, seeing, turned, reachTicks, slideTicks, salPlan, step, standing, get tick() { return tick; }, get waits() { return waits; } };
};

/**
 * A night of the whole game with eight things bought, for the tests of a wait through the game's own spend (B877,
 * a and e): the take of the strip (pipeline/look/bench/shop_tools/capstrip.mjs). The preset shop.lighter gives the
 * lighter; seven more are bought by the page's own press, one every 330 ticks from tick 300 of the preset's start,
 * and the camera, the ninth, on the first tick from 2,610 on which the eight stand and no order is in the queue
 * (Dec 16, 2026: until Sal took each price in his hand before the next thing was sold, the lead's B8470, the seven
 * were served by tick 2,610 and the press was written as that tick; a serve now waits for his take and for the
 * table's step, about 590 ticks an order, so the press is asked by the state the rows are about, the room full, and
 * its tick is measured: `at.cameraPressed`, no tick at all until the press, and never later than CAMERA_BY).
 * The money is the game's: the shop asks a spend and the game answers on the next
 * tick. The head is at the seat's eye place, looking down at the table; on each tick it turns toward `turn.to`
 * (degrees to the player's left; below 0, to his right) by 8 degrees at most, a head's own speed, coming level as
 * it turns. A test sets `turn.to` between ticks. `more`: further presses, [ticks after the camera's press, thing].
 */
const liveNightOfEight = (more: readonly (readonly [number, ShopItemId])[] = []) => {
  const turn = { to: 0 };
  const eye = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
  const buys: ShopItemId[] = ["glass", "whiskey_bottle", "peanuts", "hairspray", "beer", "ball", "quarters"];
  const night = startNight({ preset: "shop.lighter", seed: config.seed });
  const world = night.engine.world;
  const shop = night.set.shop.engine();
  // The table gives no thing on these nights (B1427, 4): the rows are the wait's and the guard's own, read on a table
  // where no thing may be taken off by hand. What Sal's take-off does on the table's own answer is
  // tests/shop.takeoff-table.test.ts.
  shop.mayTakeOff = () => false;
  const presses = new Map<number, string>(buys.map((item, i) => [night.startTick + 300 + i * 330, `shop.buy:${item}`]));
  const cameraFrom = 300 + buys.length * 330;
  const at: LiveAt = { tick: 0, yaw: 0, order: null, phase: null, paid: false, spendsAsked: 0, moneySpent: 0, refused: 0, named: [], standing: 0, mostStanding: 0, cameraPressed: Number.POSITIVE_INFINITY, kept: 0, clock: 0 };
  // Count independently from the gate and the table, not behindTicks. After the eighth delivery
  // his body can still be finishing that serve. The camera is alone in front until its own reach.
  let salKept = false;
  const stepWas = shop.step.bind(shop);
  shop.step = (gate) => {
    salKept = gate?.level1TalkActive === true || gate?.salDealing === true || gate?.salTakesMoney === true ||
      gate?.tableWaitsOnSal === true || (typeof gate?.salServes === "string" && gate.salServes !== at.order);
    return stepWas(gate);
  };
  const collected = new Set<string>();
  let lastTouch = -1;
  let takeUntil = -1;
  night.setSource({
    name: "scripted",
    at: (tick) => {
      const inputs = stillInputs(tick, config);
      at.yaw += Math.max(-HEAD_DEGREES_A_TICK, Math.min(HEAD_DEGREES_A_TICK, turn.to - at.yaw));
      inputs.head = { p: eye, q: headQ(at.yaw, -35 * (1 - Math.min(1, Math.abs(at.yaw) / 170))) } as typeof inputs.head;
      const press = presses.get(tick);
      if (press) inputs.presses.push(press);
      // The ninth: pressed when the eight stand and the queue is empty, read from the world as the last tick left it.
      const since = tick - night.startTick;
      if (at.cameraPressed === Number.POSITIVE_INFINITY && since >= cameraFrom && shop.buying.queue.length === 0 && world.things.list.filter(isBought).length === SHOP_CAP.things) {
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
    const collecting = mine && (world.shop as { priceDue?: string }).priceDue === mine.uid;
    if (mine && (mine.phase === "queued" || mine.phase === "waiting" || collecting)) {
      at.clock = guardClockTicks(mine, shop.tick);
      if (salKept || collecting) at.kept += 1;
    }
    for (const take of world.things.owedTakes ?? []) {
      if (take.kind !== "purchase" || take.what !== "camera" || take.tick <= lastTouch) continue;
      lastTouch = take.tick;
      expect(take.hand).toBe("Sal");
      for (const id of take.things) {
        expect(collected.has(id), `tick ${at.tick}: no stack taken twice`).toBe(false);
        collected.add(id);
      }
      takeUntil = world.men.Sal.actionUntil - night.startTick;
    }
    if (mine && (mine.phase === "reaching_under" || mine.phase === "sliding")) {
      expect(collected.size * config.game.stackValue, "physical payment before the serve").toBe(mine.paidDollars);
      expect(at.tick, "not in the middle of his take").toBeGreaterThanOrEqual(takeUntil);
    }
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
  return { night, world, shop, step, at, turn, collected, get takeUntil() { return takeUntil; } };
};
// B9353: the game taking the money is not Sal's hand taking it. During collection the order
// remains on the card and in held, never in serve. Once collected, a full table means waiting.
const expectHeldCamera = (world: World, at: LiveAt): void => {
  const due = (world.shop as { priceDue?: string }).priceDue === at.order;
  expect(at.phase, `tick ${at.tick}: paid and held`).toBe(due ? "taking_payment" : "waiting");
  expect(world.shop.held?.map(o => o.uid), `tick ${at.tick}: one paid order`).toEqual([at.order]);
  expect(world.shop.serve, `tick ${at.tick}: not yet reached for`).toBeNull();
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
  /** The camera's ticks with Sal unavailable, including the preceding return and this order's collection. */
  kept: number;
  /** The guard's clock of the camera, the engine's own, while queued, collecting or waiting. */
  clock: number;
}

describe("the cap on bought things (B813)", () => {
  it("the rule on its own list: the oldest that may go goes, never one that may not, and with none the order waits", () => {
    const o = (n: number, things: number, byFloor: boolean, mayGo: boolean): StandingOrder => ({ uid: `bought.${n}`, n, things, byFloor, mayGo });
    expect(SHOP_CAP).toEqual({ things: 8, floorOrders: 3 });
    // room for it: nothing goes
    expect(capCall([o(1, 3, false, true), o(2, 2, true, true)], 3, () => true)).toEqual({ go: [], waits: false });
    // a ninth thing: the oldest that may go
    expect(capCall([o(1, 3, false, false), o(2, 2, true, true), o(3, 3, true, true)], 1, () => false)).toEqual({ go: ["bought.2"], waits: false });
    // three darts onto seven singles: as many as make room, oldest first
    const seven = [1, 2, 3, 4, 5, 6, 7].map((n) => o(n, 1, false, n !== 1));
    expect(capCall(seven, 3, () => false)).toEqual({ go: ["bought.2", "bought.3"], waits: false });
    // all eight seen: it waits, and nothing goes
    expect(capCall([1, 2, 3, 4, 5, 6, 7, 8].map((n) => o(n, 1, n < 4, false)), 1, () => true)).toEqual({ go: [], waits: true });
    // a fourth by the floor: the oldest by the floor goes, not the oldest of all
    expect(capCall([o(1, 1, false, true), o(2, 1, true, true), o(3, 1, true, true), o(4, 1, true, true)], 1, () => true)).toEqual({ go: ["bought.2"], waits: false });
    // the same order going to the felt: nothing goes
    expect(capCall([o(1, 1, false, true), o(2, 1, true, true), o(3, 1, true, true), o(4, 1, true, true)], 1, () => false)).toEqual({ go: [], waits: false });
    // three by the floor, all seen, a fourth for the floor: it waits though there is room in the count
    expect(capCall([o(1, 1, true, false), o(2, 1, true, false), o(3, 1, true, false)], 1, () => true)).toEqual({ go: [], waits: true });
    // what the table would choose is asked first with nothing gone, and again with the names that go for the count
    const asks: string[][] = [];
    capCall(seven.map((s) => ({ ...s, byFloor: true })), 3, (gone) => { asks.push([...gone]); return false; });
    expect(asks).toEqual([[], ["bought.2", "bought.3"]]);
    // and is not asked at all while one more by the floor is not too many
    let asked: readonly string[] | null = null;
    capCall(seven, 3, (gone) => { asked = [...gone]; return true; });
    expect(asked).toBeNull();
  });

  it("the fewest go (B870, 3): when the floor is full and the new order comes by the floor, the oldest unseen order by the floor goes and counts for the whole cap; another goes only if the count is still over", () => {
    const o = (n: number, things: number, byFloor: boolean, mayGo: boolean): StandingOrder => ({ uid: `bought.${n}`, n, things, byFloor, mayGo });
    // eight singles, three by the floor (3, 4, 8), none seen; one more for the floor: the oldest by the floor alone, the oldest of all stays
    const eight = (seen: readonly number[]): StandingOrder[] => [1, 2, 3, 4, 5, 6, 7, 8].map((n) => o(n, 1, n === 3 || n === 4 || n === 8, !seen.includes(n)));
    expect(capCall(eight([]), 1, () => true)).toEqual({ go: ["bought.3"], waits: false });
    // the strip's case: the oldest by the floor is seen, so the next oldest by the floor goes, alone
    expect(capCall(eight([3]), 1, () => true)).toEqual({ go: ["bought.4"], waits: false });
    // the same eight, the new one for the felt: the oldest of all, alone
    expect(capCall(eight([]), 1, () => false)).toEqual({ go: ["bought.1"], waits: false });
    // three darts for the floor: the oldest by the floor counts as one of the three that must go, then the two oldest
    expect(capCall(eight([]), 3, () => true)).toEqual({ go: ["bought.3", "bought.1", "bought.2"], waits: false });
    // every order by the floor is seen: it waits, though the count could be made from the felt
    expect(capCall(eight([3, 4, 8]), 1, () => true)).toEqual({ go: [], waits: true });
    // the floor is full and the count is not: one by the floor goes and no other
    expect(capCall([o(1, 1, false, true), o(2, 1, true, true), o(3, 1, true, true), o(4, 1, true, true)], 1, () => true)).toEqual({ go: ["bought.2"], waits: false });
  });

  it("an order is read from the table's things: counted by its things, by the floor if one lies there, and it may go only unseen, unheld and at rest", () => {
    const head = { p: [0, 1.2, 0.9], q: headQ(0, 0) };
    const t = (id: string, bought: string, p: number[], where: string, more: Partial<Thing> = {}, data: Record<string, unknown> = {}): Thing => ({ id, kind: "ball", p, where, heldBy: null, data: { bought, ...data }, ...more }) as unknown as Thing;
    const behind = [0.4, 0.05, 2.5];
    const ahead = [0, 0.8, 0];
    expect(degreesOff(head, ahead)).toBeLessThan(SHOP_CAP_VIEW_DEGREES);
    expect(degreesOff(head, behind)).toBeGreaterThan(SHOP_CAP_VIEW_DEGREES);
    const list = [
      t("bought.3", "bought.3", behind, "floor"),
      t("bought.1", "bought.1", ahead, "table"),
      t("bought.2", "bought.2", behind, "floor"), t("bought.2.2", "bought.2", ahead, "table"), t("bought.2.3", "bought.2", behind, "away"),
      t("bought.4", "bought.4", behind, "hand", { heldBy: "right" } as Partial<Thing>),
      t("bought.5", "bought.5", behind, "away", {}, { path: true }),
      t("bought.6", "bought.6", behind, "air", {}, { path: true }),
      t("card.1", "", ahead, "table"),
    ];
    expect(standingOrders(list, head)).toEqual([
      { uid: "bought.1", n: 1, things: 1, byFloor: false, mayGo: false },
      { uid: "bought.2", n: 2, things: 2, byFloor: true, mayGo: false },
      { uid: "bought.3", n: 3, things: 1, byFloor: true, mayGo: true },
      { uid: "bought.4", n: 4, things: 1, byFloor: false, mayGo: false },
      { uid: "bought.6", n: 6, things: 1, byFloor: false, mayGo: false },
    ]);
    expect(standingOrders(null, head)).toEqual([]);
  });

  // THE 3,000 ORDERS, BY PARTS (the lead's B2863 and B3113, Dec 7, 2026). MEASURED alone that day, 7:49 to 7:52 PM MT,
  // as one row: 180.1 s of the file's 188.2 s, under a limit of 240,000 ms of its own. Now it is one night still: one
  // seed's stream, one engine, one world and one set of sums, made once and carried from row to row. The loop is the
  // row's loop as it stood; it stops on the tick the part's last order is served and the next row takes it up on the
  // next tick, so the ticks are the same ticks. Every part holds what is held on every tick and what can be held so
  // far; the last row holds the sums of the whole night as the one row did. Each row runs under the default limit.
  // The parts are one night: a part asked for alone (-t) says so and fails, it does not start a night of its own.
  // MEASURED Dec 7, 2026, 7:57 to 8:04 PM MT: in parts of 200 the three MEASURED lines of the sums are the one row's
  // byte for byte; a part costs more the later it stands (200 orders: 2.7 s the first, 20.1 s the last; 100 orders:
  // 1.4 s the first, 10.9 s the last), so the parts are of 100. STATED why: the shop's syncWorld goes over every order
  // bought so far on every tick (world.shop.bought, 3,000 rows by the end); a night of the game buys a few tens.
  const PART = 100;
  const PARTS = ORDERS / PART;
  const theNight = () => {
    let seed = 20261205;
    const rnd = (): number => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const shop = createShopEngine({ wallet: { looseStacks: 4_000_000, rolls: 0, potDollars: 0 } });
    const w: World = emptyWorld(config, config.seed);
    setPictureT(w.things);
    const clock = clockNumbers();
    const items = SHOP_ITEMS.map((i) => i.id).filter((id) => BOUGHT[id]);
    expect(items).toHaveLength(18);

    // The head: at the seat, looking at the table; now and then it turns to a side, down to the boards or behind.
    let yaw = 0; let pitch = -25; let toYaw = 0; let toPitch = -25; let holdUntil = 0;
    const turnHead = (tick: number): void => {
      if (tick >= holdUntil && Math.abs(yaw - toYaw) < 1e-9 && Math.abs(pitch - toPitch) < 1e-9) {
        const r = rnd();
        if (r < 0.55) { toYaw = (rnd() - 0.5) * 30; toPitch = -35 + rnd() * 25; }
        else if (r < 0.8) { toYaw = (rnd() < 0.5 ? -1 : 1) * (40 + rnd() * 80); toPitch = -60 + rnd() * 50; }
        else { toYaw = (rnd() - 0.5) * 60; toPitch = 10 + rnd() * 40; }
        holdUntil = tick + 30 + Math.floor(rnd() * 240);
      }
      const step = (from: number, to: number): number => from + Math.max(-HEAD_DEGREES_A_TICK, Math.min(HEAD_DEGREES_A_TICK, to - from));
      yaw = step(yaw, toYaw); pitch = step(pitch, toPitch);
      w.hands.head = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: headQ(yaw, pitch) };
    };

    let bought = 0; let mostThings = 0; let mostFloor = 0; let named = 0; let namedThings = 0; let byFloor = 0; let unclear = 0; let waitNow = 0; let longestWait = 0; let waited = 0;
    let namedInView = 0; let takenInView = 0; let nearestNamed = 180;
    const unclearSome: string[] = [];
    // Counted, not held (B851, 4): how many orders stand on the felt when an order goes by the floor, and how many
    // things stand in the room on a tick one is named to go.
    const feltWhenByFloor = new Map<number, number>(); const standingWhenNamed = new Map<number, number>(); let mostFelt = 0;
    const count = (m: Map<number, number>, k: number): void => { m.set(k, (m.get(k) ?? 0) + 1); };
    const said = (m: Map<number, number>): string => [...m.entries()].sort((a, b) => a[0] - b[0]).map(([k, n]) => `${k}: ${n}`).join(", ");
    const seenMade = new Set<string>();
    let namedLast: string[] = [];
    let tick = 0;
    let heard = 0;
    const LIMIT = ORDERS * 2400;
    const runTo = (to: number): void => {
      while (bought < to && tick < LIMIT) {
        tick += 1;
        // what was heard and what landed a tick ago is not kept, nor a thing gone for good (its order served long since)
        w.sound.events.length = 0;
        w.things.happened.length = 0;
        if (tick % 600 === 0) w.things.list = w.things.list.filter((t) => !(t && t.where === "away" && typeof t.data?.bought === "string" && t.data.bought !== w.shop.serve?.uid && !t.data.path));
        // the table, reading what the shop wrote a tick ago
        const lyingBefore = w.things.list.filter((t) => isBought(t) && t.where === "floor" && !namedLast.includes(t.data.bought as string));
        // the tick the table takes a named thing off: where the head is by then
        for (const uid of namedLast) for (const t of w.things.list) if (isBought(t) && t.data.bought === uid && degreesOff(w.hands.head, t.p) < SHOP_CAP_VIEW_DEGREES - HEAD_DEGREES_A_TICK) takenInView += 1;
        stepBought(w, tick, clock);
        stepPaths(w.things, tick);
        // an order made on this tick that goes by the floor: its way from under the table's edge to its place
        for (const t of w.things.list) {
          if (!t || typeof t.data?.bought !== "string" || seenMade.has(t.id)) continue;
          seenMade.add(t.id);
          if (t.data.on !== "floor" || Number(t.data.orderN ?? 0) !== 0) continue;
          byFloor += 1;
          count(feltWhenByFloor, new Set(w.things.list.filter((x) => isBought(x) && x.where === "table").map((x) => x.data.bought)).size);
          const group = orderKind(t.data.item as string)!;
          const at: Flat = [Number(t.data.toX) - Number(t.data.stepX ?? 0), Number(t.data.toZ) - Number(t.data.stepZ ?? 0)];
          const turn = Number(t.data.toYaw);
          const out = comesOutAt(group, at);
          const way = hullOf([...shapeAt(group, out[0], out[1], turn), ...shapeAt(group, at[0], at[1], turn)]);
          const meets = [...lyingBefore.filter((l) => gapBetween(way, footprintOf(l)) <= 0).map((l) => `${l.data.item} (${l.id})`), ...Object.entries(STANDS).filter(([, p]) => gapBetween(way, p) <= 0).map(([n]) => n)];
          if (meets.length > 0) { unclear += 1; if (unclearSome.length < 8) unclearSome.push(`tick ${tick} ${t.data.item} to ${at.map((v) => v.toFixed(2)).join(", ")}: ${meets.join("; ")}`); }
        }
        // the player buys when nothing waits
        if (w.shop.serve === null && w.shop.orders.length === 0 && shop.buying.queue.length === 0) shop.buyDirect(items[Math.floor(rnd() * items.length)]);
        turnHead(tick);
        shop.readWorld(w);
        const stepped = shop.step();
        heard = shop.syncWorld(w, heard);
        if (shop.tick !== tick) throw new Error(`the shop's tick ${shop.tick} is not the night's ${tick}`);
        if (stepped.serve.waits) { waitNow += 1; waited += 1; longestWait = Math.max(longestWait, waitNow); } else waitNow = 0;
        bought = w.shop.bought.length;

        // held on every tick
        const standing = w.things.list.filter(isBought);
        const floorOrders = new Set(standing.filter((t) => t.where === "floor").map((t) => t.data.bought)).size;
        mostThings = Math.max(mostThings, standing.length);
        mostFloor = Math.max(mostFloor, floorOrders);
        mostFelt = Math.max(mostFelt, new Set(standing.filter((t) => t.where === "table").map((t) => t.data.bought)).size);
        if (w.shop.gone.length > 0) count(standingWhenNamed, standing.length);
        if (standing.length > SHOP_CAP.things) throw new Error(`tick ${tick}: ${standing.length} bought things in the room: ${standing.map((t) => t.id).join(" ")}`);
        if (floorOrders > SHOP_CAP.floorOrders) throw new Error(`tick ${tick}: ${floorOrders} orders by the floor`);
        // what the shop names on this tick: the head's view holds none of it
        namedLast = [...w.shop.gone];
        for (const uid of namedLast) {
          named += 1;
          for (const t of standing) {
            if (t.data.bought !== uid) continue;
            namedThings += 1;
            const off = degreesOff(w.hands.head, t.p);
            nearestNamed = Math.min(nearestNamed, off);
            if (off < SHOP_CAP_VIEW_DEGREES) namedInView += 1;
            expect(t.heldBy, `${t.id} named while held`).toBeNull();
          }
        }
      }
    };
    const heldSoFar = (): void => {
      expect(longestWait, "the longest wait, in ticks").toBeLessThan(WAIT_LIMIT);
      expect(mostThings).toBeLessThanOrEqual(8);
      expect(mostFloor).toBeLessThanOrEqual(3);
      expect(namedInView).toBe(0);
      expect(takenInView).toBe(0);
      expect(unclearSome).toEqual([]);
      expect(unclear).toBe(0);
    };
    const part = (from: number, to: number): void => {
      if (bought !== from) throw new Error(`orders ${from + 1} to ${to}: the night stands at ${bought} orders served, not ${from}. The parts are one night; run them together (-t "${ORDERS} orders through")`);
      const tickBefore = tick; const began = performance.now();
      runTo(to);
      console.log(`MEASURED the cap, orders ${from + 1} to ${to}: ticks ${tickBefore + 1} to ${tick}, ${((performance.now() - began) / 1000).toFixed(1)} s; so far most bought things at once ${mostThings}, most orders by the floor ${mostFloor}, orders named to go ${named}, named in view ${namedInView}, in view a tick later ${takenInView}, unclear ways ${unclear}, the longest wait ${longestWait} ticks`);
      expect(bought, `orders served when the part ends, on tick ${tick} of at most ${LIMIT}`).toBe(to);
      heldSoFar();
    };
    const sums = (): void => {
      if (bought !== ORDERS) throw new Error(`the sums of the ${ORDERS}: the night stands at ${bought} orders served. The parts are one night; run them together (-t "${ORDERS} orders through")`);
      console.log(`MEASURED the felt's places: most orders on the felt at once ${mostFelt}; orders on the felt when an order went by the floor (orders: times) ${said(feltWhenByFloor)}; things standing on a tick one was named to go (things: times) ${said(standingWhenNamed)}`);
      console.log(`MEASURED the cap: ${bought} orders in ${tick} ticks; most bought things at once ${mostThings}; most orders by the floor ${mostFloor}; orders by the floor ${byFloor}, unclear ways ${unclear}; orders named to go ${named} (${namedThings} things), named in view ${namedInView}, in view a tick later ${takenInView}, the nearest a named thing was to straight ahead ${nearestNamed.toFixed(1)} degrees; ticks an order waited ${waited}, the longest wait ${longestWait} ticks (${(longestWait / config.clock.tickHz).toFixed(2)} s)`);
      // The guard (B907, 2a): the money here is the shop's own, so an order that waits is not paid for, and one
      // the stand-in head held past the limit leaves the queue; the player buys again. No wait reaches the limit.
      console.log(`MEASURED the guard in the ${ORDERS}: ${shop.fullOrders.length} orders dropped not paid for at ${WAIT_LIMIT} ticks, beside the ${bought} served`);
      expect(longestWait, "the longest wait, in ticks").toBeLessThan(WAIT_LIMIT);
      expect(shop.fullOrders.length, "orders the guard dropped").toBeGreaterThan(0);
      expect(bought).toBe(ORDERS);
      expect(mostThings).toBeLessThanOrEqual(8);
      expect(mostThings).toBe(8);
      expect(mostFloor).toBeLessThanOrEqual(3);
      expect(named).toBeGreaterThan(ORDERS / 4);
      expect(namedInView).toBe(0);
      expect(takenInView).toBe(0);
      expect(unclearSome).toEqual([]);
      expect(unclear).toBe(0);
    };
    return { part, sums };
  };
  let night: ReturnType<typeof theNight> | null = null;
  for (let n = 0; n < PARTS; n += 1) {
    it(`${ORDERS} orders through the shop's engine and the table's serve, orders ${n * PART + 1} to ${(n + 1) * PART} of the one night (part ${n + 1} of ${PARTS}, B2863): so far never more than 8 things, never more than 3 orders by the floor, never one named while the head's view holds it, 0 unclear ways, no wait of ${WAIT_LIMIT} ticks`, () => {
      expect(Number.isInteger(PARTS), `${ORDERS} orders in parts of ${PART}`).toBe(true);
      night ??= theNight();
      night.part(n * PART, (n + 1) * PART);
    });
  }
  it(`${ORDERS} orders through the shop's engine and the table's serve, the one night summed: ${ORDERS} served, 8 things reached and never passed, never more than 3 orders by the floor, more than ${ORDERS / 4} orders named to go and never one while the head's view holds it, 0 unclear ways, the guard dropped some and no wait reached ${WAIT_LIMIT} ticks`, () => {
    night ??= theNight();
    night.sums();
  });

  it(`an order that must wait is "waiting" before Sal's reach (B851, 1): through a wait of ${WAIT} ticks it is unpaid and no serve, so Sal's serve has nothing to play on any tick of it; the reach begins on the tick room is made and runs its own length`, () => {
    const night = nightOfEight();
    const { shop, w, seeing, turned, reachTicks, slideTicks, salPlan, step, standing } = night;
    // The ninth: it waits.
    const stacksBefore = shop.wallet.looseStacks;
    const dollarsBefore = shop.availableDollars;
    const underBefore = shop.sounds.filter((x) => x.id === "shop.under").length;
    const order = shop.buyDirect("camera").order;
    expect(order).not.toBeNull();
    const uid = order!.uid;
    const waitFrom = night.tick + 1;
    let reachOnAWaitTick = 0;
    let serveOnAWaitTick = 0;
    for (let i = 0; i < WAIT; i++) {
      step(seeing);
      const mine = shop.buying.queue.find((o) => o.uid === uid)!;
      if (w.shop.serve !== null) serveOnAWaitTick += 1;
      if (w.shop.serve?.phase === "reaching_under" || mine.phase === "reaching_under" || salPlan(night.tick) !== null) reachOnAWaitTick += 1;
      expect(w.shop.serve, `tick ${night.tick} of the wait: no serve for Sal to play`).toBeNull();
      expect(salPlan(night.tick), `tick ${night.tick} of the wait: Sal's own serve plan`).toBeNull();
      expect(night.waits, `tick ${night.tick}: it waits`).toBe(true);
      expect(mine.phase, `tick ${night.tick}: the order's phase`).toBe("waiting");
      expect(mine.phaseSinceTick, `tick ${night.tick}: waiting since`).toBe(waitFrom);
      expect(mine.paid, `tick ${night.tick}: unpaid`).toBe(false);
      expect(w.shop.orders.map((o) => o.uid), `tick ${night.tick}: among the orders not yet served`).toEqual([uid]);
      expect(w.shop.gone, `tick ${night.tick}: nothing named to go`).toEqual([]);
    }
    expect(reachOnAWaitTick).toBe(0);
    expect(serveOnAWaitTick).toBe(0);
    // The player's pile through the wait: untouched. The card's dollars: less the order's price, as for any order not yet served.
    expect(shop.wallet.looseStacks).toBe(stacksBefore);
    expect(shop.pendingSpends.filter((sp) => sp.what === "camera")).toEqual([]);
    expect(shop.sounds.filter((x) => x.id === "shop.under").length).toBe(underBefore);
    expect(dollarsBefore - shop.availableDollars).toBe(order!.paidDollars);
    expect(w.things.list.filter(isBought)).toHaveLength(8);

    // Room is made: the head turns round. On that tick the oldest order is named, the order is paid and the reach begins.
    step(turned);
    const roomAt = night.tick;
    expect(night.waits).toBe(false);
    // The camera goes by the floor, where three orders lie: the oldest by the floor goes (the whiskey bottle), and
    // that makes room in the whole count too, so the oldest of all (the lighter, on the felt) stays (B870, 3).
    expect(standing.filter((t) => t.where === "floor").map((t) => t.data.bought)).toEqual(["bought.3", "bought.4", "bought.8"]);
    expect(w.shop.gone).toEqual(["bought.3"]);
    expect(w.shop.serve).toEqual({ uid, item: "camera", phase: "reaching_under", since: roomAt });
    expect(shop.buying.queue.find((o) => o.uid === uid)!.paid).toBe(true);
    expect(shop.wallet.looseStacks).toBeLessThan(stacksBefore);
    expect(shop.sounds.filter((x) => x.id === "shop.under").length).toBe(underBefore + 1);
    expect(salPlan(night.tick)).not.toBeNull();
    // The reach and the slide run their own lengths, the head seeing everything again: nothing holds them.
    let reach = 1; let slide = 0; let servedAt = 0;
    while (servedAt === 0 && night.tick < roomAt + 2000) {
      step(seeing);
      if (w.shop.serve?.phase === "reaching_under") reach += 1;
      else if (w.shop.serve?.phase === "sliding") slide += 1;
      else servedAt = night.tick;
      expect(night.waits, `tick ${night.tick}: nothing waits once the reach has begun`).toBe(false);
    }
    expect(reach).toBe(reachTicks);
    expect(slide).toBe(slideTicks);
    expect(servedAt).toBe(roomAt + reachTicks + slideTicks);
    expect(w.shop.bought.map((b) => b.uid)).toContain(uid);
    for (let i = 0; i < 400; i++) step(seeing);
    expect(w.things.list.filter(isBought).map((t) => t.data.bought)).toEqual(["bought.1", "bought.2", "bought.4", "bought.5", "bought.6", "bought.7", "bought.8", uid]);
    console.log(`MEASURED a wait: the ninth order "waiting" from tick ${waitFrom} for ${WAIT} ticks, unpaid, world.shop.serve absent on ${WAIT - serveOnAWaitTick} of ${WAIT}; ticks of it with the reach ${reachOnAWaitTick}; room made and the reach begun on tick ${roomAt}, ${w.shop.bought.length} bought; reach ${reach} ticks (${reachTicks}), slide ${slide} ticks (${slideTicks}), served on tick ${servedAt}`);
  }, 60_000);

  it("dollars short when the wait ends (B870, 2): the order is dropped as one he cannot pay for is, `buy.short` and no other word; nothing is named to go, the eight stand, and Sal has no serve", () => {
    const night = nightOfEight();
    const { shop, w, seeing, turned, salPlan, step } = night;
    const order = shop.buyDirect("camera").order;
    expect(order).not.toBeNull();
    for (let i = 0; i < WAIT; i++) step(seeing);
    expect(shop.buying.queue.map((o) => [o.uid, o.phase, o.paid])).toEqual([[order!.uid, "waiting", false]]);
    // The dollars go elsewhere during the wait (a hand lost): fewer are left than the camera costs.
    shop.wallet.looseStacks = 0;
    shop.wallet.rolls = 0;
    const eventsBefore = shop.raisedEvents.map((e) => e.event);
    const soundsBefore = shop.sounds.length;
    const madeBefore = w.shop.bought.length;
    // The wait ends: the head turns round.
    step(turned);
    expect(night.waits).toBe(false);
    expect(shop.buying.queue).toEqual([]);
    expect(w.shop.orders).toEqual([]);
    expect(w.shop.serve).toBeNull();
    expect(salPlan(night.tick)).toBeNull();
    expect(w.shop.gone).toEqual([]);
    expect(shop.raisedEvents.map((e) => e.event).slice(eventsBefore.length)).toEqual(["buy.short"]);
    expect(shop.sounds.slice(soundsBefore).map((x) => x.id)).not.toContain("shop.under");
    for (let i = 0; i < 400; i++) {
      step(i < 200 ? turned : seeing);
      expect(w.shop.gone, `tick ${night.tick}: nothing named to go`).toEqual([]);
      expect(w.shop.serve, `tick ${night.tick}: no serve`).toBeNull();
    }
    expect(w.shop.bought.length).toBe(madeBefore);
    expect(w.things.list.filter(isBought).map((t) => t.data.bought)).toEqual(["bought.1", "bought.2", "bought.3", "bought.4", "bought.5", "bought.6", "bought.7", "bought.8"]);
    expect(shop.raisedEvents.map((e) => e.event).slice(eventsBefore.length)).toEqual(["buy.short"]);
  }, 60_000);

  it(`a wait through the game's own spend (B877, e): the ninth order waits unpaid for ${WAIT} ticks with no spend asked, the card's dollars less its price, no serve; after the head turns the spend is asked once, the game takes the money once and the reach begins`, () => {
    const live = liveNightOfEight();
    const { world, shop, step, at, turn } = live;
    const price = SHOP_ITEMS.find((i) => i.id === "camera")!.price;
    // To the camera's press, and on until the order waits.
    let ran = 0;
    // The camera's plate on every tick (B907, 3): BUY to the press, ORDERED from the press to the serve's end, BUY
    // after. The press is an input of its tick; the order is in the world from the tick after.
    const plate = (): string => { expect(plateFromWorld(world.shop, "camera"), `tick ${at.tick}: the camera's plate read from the world`).toEqual(shop.plate("camera")); return `${shop.plate("camera").word} ${shop.plate("camera").orders}`; };
    while (at.phase !== "waiting" && ran < NIGHT_OF_EIGHT_TICKS) { step(); ran += 1; expect(plate(), `tick ${at.tick}: the camera's plate`).toBe(at.tick <= at.cameraPressed ? "BUY 0" : "ORDERED 1"); }
    expect(at.phase, "the ninth order waits").toBe("waiting");
    const waitFrom = at.tick;
    expect(at.standing).toBe(8);
    expect(waitFrom, "it waits from the press on, or from the talk's next gap").toBeGreaterThanOrEqual(at.cameraPressed);
    for (let i = 1; i < WAIT; i++) {
      step();
      expect(at.phase, `tick ${at.tick}: the order's phase`).toBe("waiting");
      expect(at.paid, `tick ${at.tick}: unpaid`).toBe(false);
      expect(world.shop.serve, `tick ${at.tick}: no serve`).toBeNull();
      expect(world.shop.orders.map((o) => o.uid), `tick ${at.tick}: among the orders not yet served`).toEqual([at.order]);
      expect(world.shop.gone, `tick ${at.tick}: nothing named`).toEqual([]);
      // The card's dollars: the game's dollars that are not in the pot, less the price of the order that waits.
      expect(world.shop.card.dollars, `tick ${at.tick}: the card's dollars`).toBe(nonPotDollars(shop.wallet, config) - price);
      expect(plate(), `tick ${at.tick}: the camera's plate`).toBe("ORDERED 1");
    }
    expect(at.spendsAsked, "spends asked of the game through the wait").toBe(0);
    expect(at.moneySpent, "money the game took for it through the wait").toBe(0);
    // The head turns to the player's right, 8 degrees a tick.
    const turnFrom = at.tick + 1;
    turn.to = -170;
    let askedAt = 0; let paidAt = 0; let reachAt = 0; let servedAt = 0; const named: string[] = [];
    while (servedAt === 0 && at.tick < turnFrom + 1200) {
      step();
      named.push(...at.named);
      if (askedAt === 0 && at.spendsAsked > 0) askedAt = at.tick;
      if (paidAt === 0 && at.moneySpent > 0) paidAt = at.tick;
      if (reachAt === 0 && world.shop.serve?.phase === "reaching_under") reachAt = at.tick;
      if (world.shop.bought.some((b) => b.uid === at.order)) servedAt = at.tick;
      if (reachAt === 0) {
        expect(world.shop.serve, `tick ${at.tick}: before the reach`).toBeNull();
        if (paidAt > 0) expectHeldCamera(world, at);
      }
      expect(plate(), `tick ${at.tick}: the camera's plate`).toBe(servedAt === 0 ? "ORDERED 1" : "BUY 0");
    }
    expect(askedAt, "the spend is asked after the turn begins").toBeGreaterThanOrEqual(turnFrom);
    expect(paidAt, "the game answers on the next tick").toBe(askedAt + 1);
    expect(live.collected.size * config.game.stackValue).toBe(price);
    expect(live.takeUntil, "his hand takes the stacks after the debit").toBeGreaterThan(paidAt);
    expect(reachAt, "on this open table the reach begins as soon as the take is through").toBe(live.takeUntil);
    expect(at.spendsAsked).toBe(1);
    expect(at.moneySpent).toBe(1);
    expect(at.refused).toBe(0);
    expect(named, "the fewest go: one order").toHaveLength(1);
    expect(servedAt).toBe(reachAt + secondsToTicks(config.shop.reachUnderSeconds, config) + secondsToTicks(config.shop.slideAcrossSeconds, config));
    for (let i = 0; i < 300; i++) { step(); expect(plate(), `tick ${at.tick}: the camera's plate`).toBe("BUY 0"); }
    expect(at.standing).toBe(8);
    expect(at.mostStanding).toBe(8);
    console.log(`MEASURED a wait through the game's spend: the camera pressed on tick ${at.cameraPressed}, waiting from tick ${waitFrom} for ${WAIT} ticks unpaid, 0 spends asked; the head turns from tick ${turnFrom}; spend asked on ${askedAt}, money taken on ${paidAt}, reach from ${reachAt}, served on ${servedAt}; named ${named.join(" ")}; most standing ${at.mostStanding}`);
  }, 60_000);

  it("the head turns back in the one tick between the ask and the game's yes (B877, a): the order is paid for and waits, Sal has no serve and nothing is named; it is owed, and when room is made the reach begins with no second spend", () => {
    const { world, shop, step, at, turn } = liveNightOfEight();
    let ran = 0;
    while (at.phase !== "waiting" && ran < NIGHT_OF_EIGHT_TICKS) { step(); ran += 1; }
    for (let i = 0; i < 100; i++) step();
    expect(at.phase).toBe("waiting");
    expect(at.paid).toBe(false);
    // The head turns until the cap lets one go and the spend is asked: the tick of the ask.
    const turnFrom = at.tick + 1;
    turn.to = -170;
    while (at.phase !== "taking_payment" && at.tick < turnFrom + 40) step();
    expect(at.phase, "the spend is asked").toBe("taking_payment");
    const askedAt = at.tick;
    expect(at.spendsAsked).toBe(1);
    expect(world.shop.gone, "nothing is named on the tick of the ask").toEqual([]);
    // On the next tick the head is back where it was a tick before (8 degrees, a head's own speed): what was just
    // out of its view is in it again as the game says yes.
    const heldYaw = at.yaw + HEAD_DEGREES_A_TICK;
    turn.to = heldYaw;
    const dollarsBefore = nonPotDollars(shop.wallet, config);
    step();
    expect(at.yaw).toBe(heldYaw);
    expect(at.moneySpent, "the game took the money").toBe(1);
    expect(at.phase, "the dealer still has to take the stacks").toBe("taking_payment");
    expectHeldCamera(world, at);
    expect(at.paid, "paid for").toBe(true);
    expect(world.shop.serve, "no serve for Sal").toBeNull();
    expect(world.shop.gone).toEqual([]);
    for (let i = 0; i < 300; i++) {
      step();
      expectHeldCamera(world, at);
      expect(at.paid, `tick ${at.tick}: paid`).toBe(true);
      expect(world.shop.serve, `tick ${at.tick}: no serve`).toBeNull();
      expect(world.shop.gone, `tick ${at.tick}: nothing named`).toEqual([]);
      expect(world.shop.orders.map((o) => o.uid), `tick ${at.tick}: among the orders not yet served`).toEqual([at.order]);
      // Its price is out of the game's dollars once and is not taken off the card's a second time.
      expect(world.shop.card.dollars, `tick ${at.tick}: the card's dollars`).toBe(nonPotDollars(shop.wallet, config));
      expect(at.standing, `tick ${at.tick}: the eight stand`).toBe(8);
    }
    expect(dollarsBefore).toBeGreaterThan(0);
    expect(at.spendsAsked).toBe(1);
    // Room is made: the head turns on. The reach begins; no spend is asked again.
    const againFrom = at.tick + 1;
    turn.to = -170;
    let reachAt = 0; let servedAt = 0; const named: string[] = [];
    while (servedAt === 0 && at.tick < againFrom + 1200) {
      step();
      named.push(...at.named);
      if (reachAt === 0 && world.shop.serve?.phase === "reaching_under") reachAt = at.tick;
      if (world.shop.bought.some((b) => b.uid === at.order)) servedAt = at.tick;
    }
    expect(reachAt).toBeGreaterThanOrEqual(againFrom);
    expect(named).toHaveLength(1);
    expect(at.spendsAsked, "one spend in all").toBe(1);
    expect(at.moneySpent, "the money taken once").toBe(1);
    expect(servedAt).toBe(reachAt + secondsToTicks(config.shop.reachUnderSeconds, config) + secondsToTicks(config.shop.slideAcrossSeconds, config));
    for (let i = 0; i < 300; i++) step();
    expect(at.standing).toBe(8);
    console.log(`MEASURED paid and held: spend asked on tick ${askedAt} with the head at ${heldYaw - 8} degrees, the head back at ${heldYaw} on tick ${askedAt + 1}, the money debited on that tick, the order held and paid for 301 ticks, no serve; the head turns on from tick ${againFrom}, reach from ${reachAt}, served on ${servedAt}; named ${named.join(" ")}`);
  }, 60_000);
  it(`the guard, an order not paid for (B907, 2a): the ninth order, pressed with the eight in the head's view and the head still, leaves the queue when it has stood ${WAIT_LIMIT} ticks with Sal free (B1650, 4), ${GUARD_UNPAID.kept} ticks in which Sal was kept from it (a line, a deal, a price in his hand, the table waiting on him) not counted, on tick ${GUARD_UNPAID.off} after its press on ${GUARD_UNPAID.pressed}: no spend was asked, nothing is named, the eight stand, the card's dollars are back, its plate says TABLE'S FULL for ${FULL_PLATE} ticks and then BUY; the order behind it goes on and is served when the head turns`, () => {
    const { world, shop, step, at, turn } = liveNightOfEight([[300, "flare"]]);
    const price = (id: string): number => SHOP_ITEMS.find((i) => i.id === id)!.price;
    const plate = (id: ShopItemId): string => { expect(plateFromWorld(world.shop, id), `tick ${at.tick}: the plate of ${id} read from the world`).toEqual(shop.plate(id)); return `${shop.plate(id).word} ${shop.plate(id).orders}`; };
    const flare = () => shop.buying.queue.find((o) => o.itemId === "flare") ?? null;
    // A press is an input of its tick; the order is in the world from the tick after.
    while (at.tick <= at.cameraPressed && at.tick < NIGHT_OF_EIGHT_TICKS) { step(); expect(plate("camera"), `tick ${at.tick}: the camera's plate`).toBe(at.tick <= at.cameraPressed ? "BUY 0" : "ORDERED 1"); }
    expect(at.phase, "the camera is ordered").not.toBeNull();
    const flarePressed = at.cameraPressed + 300;
    // To the limit: the camera is in the queue, not paid for; nothing is asked of the game, nothing is named.
    let droppedAt = 0;
    while (droppedAt === 0 && at.tick < at.cameraPressed + WAIT_LIMIT + 2400) {
      step();
      if (at.phase === null) { droppedAt = at.tick; break; }
      expect(at.tick - at.cameraPressed - at.kept, `tick ${at.tick}: the camera is still "${at.phase}" this many ticks after its press, those of a line or a deal (${at.kept}) not counted`).toBeLessThan(WAIT_LIMIT);
      expect(at.clock, `tick ${at.tick}: the engine's clock of the camera against the ticks since its press less those Sal was kept`).toBe(at.tick - at.cameraPressed - at.kept);
      expect(["queued", "waiting"], `tick ${at.tick}: the camera's phase`).toContain(at.phase);
      expect(at.paid, `tick ${at.tick}: unpaid`).toBe(false);
      expect(world.shop.serve, `tick ${at.tick}: no serve`).toBeNull();
      expect(world.shop.gone, `tick ${at.tick}: nothing named`).toEqual([]);
      expect(plate("camera"), `tick ${at.tick}: the camera's plate`).toBe("ORDERED 1");
      expect(plate("flare"), `tick ${at.tick}: the flare's plate`).toBe(at.tick <= flarePressed ? "BUY 0" : "ORDERED 1");
      expect(world.shop.card.dollars, `tick ${at.tick}: the card's dollars`).toBe(nonPotDollars(shop.wallet, config) - price("camera") - (at.tick <= flarePressed ? 0 : price("flare")));
    }
    expect(droppedAt, "the camera leaves the queue on the tick of the limit: its press, the limit and the ticks Sal was kept").toBe(at.cameraPressed + WAIT_LIMIT + at.kept);
    expect([at.cameraPressed, at.kept, droppedAt], "the camera's press, the ticks Sal was kept on this night, and the tick the camera left").toEqual([GUARD_UNPAID.pressed, GUARD_UNPAID.kept, GUARD_UNPAID.off]);
    expect(shop.fullOrders.map((d) => d.itemId), "dropped by the guard").toEqual(["camera"]);
    expect(at.spendsAsked, "spends asked of the game for the camera").toBe(0);
    expect(at.moneySpent, "money the game took for the camera").toBe(0);
    expect(world.shop.gone).toEqual([]);
    expect(at.standing, "the eight stand").toBe(8);
    expect(world.shop.card.dollars, "the card's dollars: the camera's price is back").toBe(nonPotDollars(shop.wallet, config) - price("flare"));
    // The order behind it goes on: the flare is asked for room on the same tick. The head has not moved: it waits.
    expect(flare()?.phase, "the flare, behind it").toBe("waiting");
    expect(world.shop.orders.map((o) => o.item)).toEqual(["flare"]);
    // The camera's plate: TABLE'S FULL for FULL_PLATE ticks from the drop, then BUY.
    expect(plate("camera")).toBe("TABLE'S FULL 0");
    // and the world says it (B930, 3): one row, the camera, with the shop's tick of the drop, for the same ticks
    const fullRow = [{ item: "camera", tick: shop.fullOrders[0].tick }];
    expect(world.shop.full, `tick ${at.tick}: world.shop.full on the tick of the drop`).toEqual(fullRow);
    for (let i = 1; i < FULL_PLATE; i++) { step(); expect(plate("camera"), `tick ${at.tick}: the camera's plate, ${i} ticks after the drop`).toBe("TABLE'S FULL 0"); expect(plate("flare")).toBe("ORDERED 1"); expect(world.shop.full, `tick ${at.tick}: world.shop.full`).toEqual(fullRow); }
    step();
    expect(plate("camera"), `tick ${at.tick}: the camera's plate, ${FULL_PLATE} ticks after the drop`).toBe("BUY 0");
    expect(world.shop.full, `tick ${at.tick}: world.shop.full, ${FULL_PLATE} ticks after the drop`).toEqual([]);
    // The head turns: the flare is paid for once and served. The camera never comes.
    const turnFrom = at.tick + 1;
    turn.to = -170;
    let flareSpends = 0; let flareServed = 0; const named: string[] = [];
    let takeTicks = 0, takeEnd = 0, flareReach = 0, flareDebits = 0;
    const flareUid = flare()!.uid;
    const stacks = new Set<string>();
    while (flareServed === 0 && at.tick < turnFrom + 1200) {
      step();
      named.push(...at.named);
      flareSpends += world.shop.spends.filter((sp) => sp.what === "flare").length;
      const sal = world.men.Sal;
      flareDebits += world.game.happenings.filter((h) => h.kind === "money_spent" && h.what === "flare").length;
      if (sal.action === "take the money" && sal.args[0] === "purchase" && world.tick < sal.actionUntil) {
        expect((world.shop as { priceDue?: string }).priceDue, "collecting only the flare").toBe(flareUid);
        takeTicks++;
      }
      for (const take of world.things.owedTakes ?? []) {
        // The table stamps its input tick. The engine has just advanced by one.
        if (take.kind !== "purchase" || take.what !== "flare" || take.tick !== world.tick - 1) continue;
        expect(take.hand).toBe("Sal");
        expect(take.left).toBe(0);
        takeEnd = at.tick + sal.actionUntil - world.tick;
        for (const id of take.things) {
          expect(stacks.has(id), "no second take of a stack").toBe(false);
          stacks.add(id);
        }
      }
      if (!flareReach && world.shop.serve?.uid === flareUid && world.shop.serve.phase === "reaching_under") flareReach = at.tick;
      if (world.shop.bought.some((b) => b.item === "flare")) flareServed = at.tick;
      expect(plate("flare"), `tick ${at.tick}: the flare's plate`).toBe(flareServed === 0 ? "ORDERED 1" : "BUY 0");
      expect(plate("camera"), `tick ${at.tick}: the camera's plate`).toBe("BUY 0");
    }
    expect(flareServed, "the flare is served").toBeGreaterThan(turnFrom);
    // B9598. Only the one physical take, not the entire payment phase, is off this clock.
    // Keep the original strict limit for all other ticks, and check the serve separately.
    const serveTicks = secondsToTicks(config.shop.reachUnderSeconds, config) + secondsToTicks(config.shop.slideAcrossSeconds, config);
    expect(stacks.size * config.game.stackValue).toBe(price("flare"));
    expect(takeTicks, "one complete take").toBe(300);
    expect(takeEnd).toBeGreaterThan(turnFrom);
    expect(flareReach, "no wait on the open table and no overlap with the take").toBe(takeEnd);
    expect(flareServed).toBe(flareReach + serveTicks);
    expect(flareServed - flarePressed - takeTicks, "the flare, excluding the dealer's physical take only").toBeLessThan(WAIT_LIMIT + at.kept + serveTicks);
    expect(flareServed - flarePressed).toBeLessThanOrEqual(5_400);
    expect(flareSpends).toBe(1);
    expect(flareDebits).toBe(1);
    expect(named, "the fewest go: one order").toHaveLength(1);
    expect(world.shop.bought.some((b) => b.item === "camera"), "no camera was served").toBe(false);
    expect(at.spendsAsked).toBe(0);
    expect(at.refused).toBe(0);
    for (let i = 0; i < 300; i++) step();
    expect(at.standing).toBe(8);
    expect(at.mostStanding).toBe(8);
    expect(shop.fullOrders).toHaveLength(1);
    console.log(`MEASURED the guard, unpaid: the camera pressed on tick ${at.cameraPressed}, the flare on ${flarePressed}; the camera left the queue on tick ${droppedAt} (${droppedAt - at.cameraPressed} ticks after its press, ${at.kept} of them with Sal kept from it: a line, a deal, a price in his hand, the table waiting), 0 spends asked for it, nothing named; its plate TABLE'S FULL for ${FULL_PLATE} ticks; the head turns from tick ${turnFrom}; the flare served on ${flareServed}, 1 spend, named ${named.join(" ")}`);
  }, 60_000);

  it(`the guard, an order paid for (B907, 2a): paid for and held because the head turned back, its reach begins when it has stood ${WAIT_LIMIT} ticks with Sal free (B1650, 4), ${GUARD_PAID.kept} ticks in which Sal was kept from it (a line, a deal, a price in his hand, the table waiting on him) not counted, on tick ${GUARD_PAID.reach} after its press on ${GUARD_PAID.pressed}, with the head where it is: the oldest order goes though the head sees it, no second spend, the eight stand`, () => {
    const { world, shop, step, at, turn } = liveNightOfEight();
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
    expect(at.phase, "the dealer still has to take the stacks").toBe("taking_payment");
    expectHeldCamera(world, at);
    expect(at.paid, "paid for").toBe(true);
    const paidAt = at.tick;
    // The head stays where it is. To the limit the order waits, paid; then its reach begins.
    let reachAt = 0; let servedAt = 0; const named: { uid: string; tick: number; nearest: number }[] = [];
    while (servedAt === 0 && at.tick < at.cameraPressed + WAIT_LIMIT + 3000) {
      step();
      expect(at.yaw, `tick ${at.tick}: the head has not moved`).toBe(heldYaw);
      for (const uid of at.named) {
        const head = world.hands.head as { p: number[]; q: number[] };
        const things = world.things.list.filter((t) => t.where !== "away" && t.data?.bought === uid);
        named.push({ uid, tick: at.tick, nearest: Math.min(...things.map((t) => degreesOff(head, t.p))) });
      }
      if (reachAt === 0 && world.shop.serve?.phase === "reaching_under") reachAt = at.tick;
      if (world.shop.bought.some((b) => b.uid === at.order)) servedAt = at.tick;
      if (reachAt === 0) {
        expect(at.tick - at.cameraPressed - at.kept, `tick ${at.tick}: the camera, paid for, still waits this many ticks after its press, those of a line or a deal (${at.kept}) not counted`).toBeLessThan(WAIT_LIMIT);
        expectHeldCamera(world, at);
        expect(at.clock, `tick ${at.tick}: only free ticks age a paid order`).toBe(at.tick - at.cameraPressed - at.kept);
        expect(world.shop.serve, `tick ${at.tick}: no serve`).toBeNull();
        expect(world.shop.gone, `tick ${at.tick}: nothing named`).toEqual([]);
        expect(world.shop.card.dollars, `tick ${at.tick}: the card's dollars`).toBe(nonPotDollars(shop.wallet, config));
      }
      expect(`${shop.plate("camera").word} ${shop.plate("camera").orders}`, `tick ${at.tick}: the camera's plate`).toBe(servedAt === 0 ? "ORDERED 1" : "BUY 0");
      expect(plateFromWorld(world.shop, "camera"), `tick ${at.tick}: the camera's plate read from the world`).toEqual(shop.plate("camera"));
    }
    expect(reachAt, "the reach begins on the tick of the limit: its press, the limit and the ticks Sal was kept").toBe(at.cameraPressed + WAIT_LIMIT + at.kept);
    expect([at.cameraPressed, at.kept, reachAt], "the camera's press, the ticks Sal was kept on this night, and the tick the reach began").toEqual([GUARD_PAID.pressed, GUARD_PAID.kept, GUARD_PAID.reach]);
    expect(servedAt).toBe(reachAt + secondsToTicks(config.shop.reachUnderSeconds, config) + secondsToTicks(config.shop.slideAcrossSeconds, config));
    expect(named, "one order goes").toHaveLength(1);
    expect(named[0].tick, "named on the tick the reach begins").toBe(reachAt);
    // This is the one case in which a thing the head sees goes: said here in a number, not hidden.
    expect(named[0].nearest, "the named order's thing, degrees from straight ahead of the head").toBeLessThan(SHOP_CAP_VIEW_DEGREES);
    expect(at.spendsAsked, "one spend in all").toBe(1);
    expect(at.moneySpent, "the money taken once").toBe(1);
    expect(shop.fullOrders, "nothing dropped: its money was taken").toHaveLength(0);
    for (let i = 0; i < 300; i++) step();
    expect(at.standing).toBe(8);
    expect(at.mostStanding).toBe(8);
    console.log(`MEASURED the guard, paid: the camera pressed on tick ${at.cameraPressed}, paid for and waiting from tick ${paidAt} with the head at ${heldYaw} degrees; reach from ${reachAt} (${reachAt - at.cameraPressed} ticks after its press), served on ${servedAt}; named ${named.map((n) => `${n.uid} at ${n.nearest.toFixed(1)} degrees from straight ahead`).join(" ")}; 1 spend`);
  }, 60_000);
});
