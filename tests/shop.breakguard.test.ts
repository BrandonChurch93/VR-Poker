// NO ORDER BEGINS WHILE SAL'S HAND BREAKS A ROLL (the lead's B8928, Dec 16, 2026).
//
// The men's seated break of a roll is 68 ticks of his body (the change in his hand on +52, let go on +64, the
// action's end on +68: agent/men-seated-wholestep-on-5a5a6a25f2, 4c111b3517) while what the game waits for stays
// +52 (`busyUntil`, the game's own, not moved). The shop's gate read `busyUntil` alone. BEFORE (MEASURED on that
// line joined to e96f14ac6d, night.later seed 93, the camera, the boombox and the extinguisher pressed on ticks 700
// to 702 so that the next ante breaks the roll, the glass pressed 10 ticks into the break): the break began on tick
// 6528, the glass's price was asked on 6581 (+53) and its reach begun on 6582 (+54), his hand still on the change;
// his body went from the break to his shuffle, and the glass slid with no "serve" of his. NOW the gate holds every
// order while his action is the break, to the action's own end.
//
// What these rows hold, by ticks only:
//   - the action's name is the men's own
//   - the gate from the world: held on every tick of the break to its end, whatever the game waits for; free on the
//     tick it ends; any other action of his is held by what the game waits for alone, as before
//   - an order in line through the break: it stays in line, its guard clock does not run, its price is not asked;
//     on the tick the break ends its price is asked once, and it is paid for and reached for as any order
//   - a night (seed 93, the same presses): in no tick of a break of his is an order paid for or in a reach or a
//     slide begun in that break, the glass's price is asked once, on or after the break's end, and the glass comes
// What is NOT here: the drawn body; a headset. On a tree whose seated break is 52 ticks of body and of game alike
// (e96f14ac6d) the gate is as it was and these rows pass with and without the guard, the night's row too.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, stillInputs, type World } from "../src/core/world";
import { ROLL_BREAK_ACTION } from "../src/scenes/sal/built/rollbreak";
import { createShopEngine } from "../src/shop";
import { computeServeGate, SAL_BREAKS_A_ROLL } from "../src/shop/system";
import { readTheList } from "../src/sound/testing/listread";

/** The seated break as the men give it: the game waits 52 ticks, his body's action is 68. */
const SINCE = 100;
const GAME_WAITS = 52;
const BODY = 68;

const worldAt = (tick: number, action: string, busyUntil: number | null, actionUntil: number): World => {
  const world: World = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.tick = tick;
  world.men.Sal.action = action;
  world.men.Sal.actionSince = SINCE;
  world.men.Sal.busyUntil = busyUntil;
  world.men.Sal.actionUntil = actionUntil;
  return world;
};

describe("shop.breakguard: the gate, from the world alone", () => {
  it("the action's name is the men's own", () => {
    expect(SAL_BREAKS_A_ROLL).toBe(ROLL_BREAK_ACTION);
  });

  it(`held on every tick of his break to its end (+${BODY}), though the game waits only +${GAME_WAITS}; free on the tick it ends`, () => {
    const held: number[] = [];
    for (let t = SINCE; t <= SINCE + BODY + 4; t++) if (computeServeGate(worldAt(t, SAL_BREAKS_A_ROLL, SINCE + GAME_WAITS, SINCE + BODY), config).salTakesMoney) held.push(t - SINCE);
    expect(held).toEqual(Array.from({ length: BODY }, (_, i) => i));
  });

  it("only that action: any other of his is held by what the game waits for, and a business of his own (nothing waited for) holds nothing", () => {
    for (const action of ["shuffle", "call the ante", "take a fold"]) {
      const held: number[] = [];
      for (let t = SINCE; t <= SINCE + BODY + 4; t++) if (computeServeGate(worldAt(t, action, SINCE + GAME_WAITS, SINCE + BODY), config).salTakesMoney) held.push(t - SINCE);
      expect(held, action).toEqual(Array.from({ length: GAME_WAITS }, (_, i) => i));
    }
    for (let t = SINCE; t <= SINCE + BODY + 4; t++) expect(computeServeGate(worldAt(t, "sip", null, SINCE + BODY), config).salTakesMoney, `sip, tick ${t}`).toBe(false);
  });

  it("a break that is the game's whole wait (52 of body and of game) is held as it was: its 52 ticks and no more", () => {
    const held: number[] = [];
    for (let t = SINCE; t <= SINCE + BODY + 4; t++) if (computeServeGate(worldAt(t, SAL_BREAKS_A_ROLL, SINCE + GAME_WAITS, SINCE + GAME_WAITS), config).salTakesMoney) held.push(t - SINCE);
    expect(held).toEqual(Array.from({ length: GAME_WAITS }, (_, i) => i));
  });
});

describe("shop.breakguard: an order in line through the break", () => {
  it("it stays in line and unpaid, its guard clock does not run, no price is asked; on the tick the break ends its price is asked once and it goes on as any order", () => {
    const shop = createShopEngine({ wallet: { looseStacks: 5, rolls: 0, potDollars: 0 } });
    shop.buyDirect("glass");
    shop.buyDirect("beer");
    const first = shop.buying.queue[0]!;
    const since = first.phaseSinceTick;
    const asked: { tick: number; what: string }[] = [];
    let t = SINCE + GAME_WAITS;
    // From the tick the game stops waiting to the last tick of his body's action.
    for (; t < SINCE + BODY; t++) {
      const { serve } = shop.step(computeServeGate(worldAt(t, SAL_BREAKS_A_ROLL, SINCE + GAME_WAITS, SINCE + BODY), config));
      for (const sp of serve.spends) asked.push({ tick: t, what: sp.what });
      expect(shop.buying.queue.map((o) => [o.itemId, o.phase, o.paid === true]), `tick +${t - SINCE}`).toEqual([["glass", "queued", false], ["beer", "queued", false]]);
      expect(first.phaseSinceTick).toBe(since);
    }
    expect(asked).toEqual([]);
    expect(first.behindTicks, "the ticks the guard's clock does not count").toBeGreaterThanOrEqual(BODY - GAME_WAITS - 1);
    // The tick the break ends: he is in his rest, nothing owed.
    const { serve } = shop.step(computeServeGate(worldAt(t, "idle", null, SINCE + BODY), config));
    expect(serve.spends).toEqual([{ stacks: 1, to: "house", what: "glass" }]);
    expect(shop.buying.queue.map((o) => [o.itemId, o.phase])).toEqual([["glass", "taking_payment"], ["beer", "queued"]]);
    // The game takes it: paid once; the second order still in line, nothing asked for it. At a table no reach is
    // begun on the tick of the debit (B9353): the price is his hand's to take first.
    const idle = computeServeGate(worldAt(t + 1, "idle", null, SINCE + BODY), config);
    const next = shop.step({ ...idle, gameMoneySpent: [{ to: "house", stacks: 1, what: "glass" }] });
    expect(next.serve.spends).toEqual([]);
    expect(shop.buying.queue.map((o) => [o.itemId, o.phase, o.paid === true])).toEqual([["glass", "taking_payment", true], ["beer", "queued", false]]);
    // The tick after, nothing of a price owed on this table: the reach begun, nothing asked again.
    const after = shop.step(computeServeGate(worldAt(t + 2, "idle", null, SINCE + BODY), config));
    expect(after.serve.spends).toEqual([]);
    expect(shop.buying.queue.map((o) => [o.itemId, o.phase, o.paid === true])).toEqual([["glass", "reaching_under", true], ["beer", "queued", false]]);
  });
});

describe("shop.breakguard: a night in which an ante breaks the player's roll with an order pressed inside the break (seed 93)", () => {
  vi.setConfig({ testTimeout: 600_000 });
  beforeAll(async () => { await readTheList(); });
  /** The three that leave the player his roll and no loose stack ($200: $10 ante, $40, $50, $40, the roll's $50 left), so that the next ante breaks it. */
  const FIRST = [[700, "camera"], [701, "boombox"], [702, "extinguisher"]] as const;
  /** The glass is pressed this many ticks into the break. */
  const INTO = 10;
  /** The loop's own end, not a bar: the ticks played after the break began. */
  const AFTER = 1_500;
  /** The loop's own end where no break comes, not a bar. */
  const NIGHT = 9_000;
  /**
   * With the price taken by his hand before the reach (B9264) the glass comes after its take, not before: the loop
   * goes on past AFTER, by state, until the glass is down, this many ticks more at the most (the shop's own limit
   * on a wait, 30 s of ticks). The loop's end, not a bar: the bars are the rows below, as they were.
   */
  const GLASS_BY_MORE = 1_800;

  it("no order is paid for, reached for or slid in a tick of his break that it did not begin before; the glass's price is asked once, on or after the break's end; the glass comes", () => {
    const night = startNight({ preset: "night.later", seed: 93, autoplay: true });
    const w = night.engine.world;
    const shop = night.set.shop.engine();
    let pressAt = -1;
    night.setSource({
      name: "scripted",
      at: (tick: number) => {
        const inputs = stillInputs(tick, config);
        const now = tick - night.startTick;
        for (const [at, item] of FIRST) if (at === now) inputs.presses.push(`shop.buy:${item}`);
        if (now === pressAt) inputs.presses.push("shop.buy:glass");
        return inputs;
      },
    } as never);
    let brk: { since: number; busy: number; until: number; owed: boolean } | null = null;
    const inABreak: string[] = [];
    const glassSpent: number[] = [];
    let glassDown = -1;
    let glassSeen = false;
    const before = new Set<string>();
    while (!w.game.over && w.tick - night.startTick < (brk ? brk.since + AFTER + (glassDown < 0 ? GLASS_BY_MORE : 0) : NIGHT)) {
      night.engine.step(1);
      const t = w.tick - night.startTick;
      const sal = w.men.Sal;
      const breaking = sal.action === SAL_BREAKS_A_ROLL && w.tick < sal.actionUntil;
      const serving = shop.buying.queue.filter((o) => o.phase === "taking_payment" || o.phase === "reaching_under" || o.phase === "sliding");
      if (!brk && breaking && t > FIRST[2][0]) {
        const owed = (w.things.owed ?? []).some((r) => r.hand === "Sal" && r.stacks > 0);
        brk = { since: sal.actionSince - night.startTick, busy: (sal.busyUntil ?? sal.actionSince) - night.startTick, until: sal.actionUntil - night.startTick, owed };
        pressAt = t + INTO;
        for (const o of serving) before.add(o.orderId);
      }
      if (brk && breaking) {
        brk.until = Math.max(brk.until, sal.actionUntil - night.startTick);
        for (const o of serving) if (!before.has(o.orderId)) inABreak.push(`${o.itemId} ${o.phase} on tick ${t} (break +${t - brk.since})`);
      }
      for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string }[]) if (h.kind === "money_spent" && h.to === "house" && h.what === "glass") glassSpent.push(t);
      const glass = shop.buying.queue.some((o) => o.itemId === "glass" && o.phase !== "delivered");
      if (glass) glassSeen = true;
      else if (glassSeen && glassDown < 0) glassDown = t;
    }
    expect(brk, "a break of the roll after the three were bought").not.toBeNull();
    const b = brk!;
    console.log(`MEASURED seed 93: the break began on tick ${b.since}, the game waits +${b.busy - b.since}, his action ends +${b.until - b.since}${b.owed ? ", money owed him" : ", nothing owed him"}; the glass pressed on ${pressAt}, its price asked on ${glassSpent.join(", ")} (+${glassSpent.map((x) => x - b.since).join(", ")}), out of the queue on ${glassDown}.`);
    expect(inABreak).toEqual([]);
    expect(glassSpent).toHaveLength(1);
    expect(glassSpent[0]!).toBeGreaterThanOrEqual(b.until);
    expect(glassDown, "the glass served before the loop's end").toBeGreaterThan(glassSpent[0]!);
    expect(shop.buying.looseItems.some((l) => l.itemId === "glass"), "the glass is in the room").toBe(true);
  });
});
