import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs } from "../../src/core/world";
import { secondsToTicks, SHOP_ITEMS } from "../../src/shop/catalog";
import { readTheList } from "../../src/sound/testing/listread";

const EVERY = 300;
const FIRST = 30;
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

// Same presses and head sweep as shop.takeoff-table, with the page's line lengths.
it("delivers a paid order without holding the next man's check or bet", async () => {
  await readTheList();
  const seed = 1;
  const items = SHOP_ITEMS.map((i) => i.id);
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const world = night.engine.world;
  const shop = night.set.shop.engine();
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


  const stride = config.clock.tickHz / config.clock.puppetStepHz;
  const duration = secondsToTicks(config.shop.slideAcrossSeconds);
  while (!world.game.over && world.tick - night.startTick < NIGHT_BOUND) {
    night.engine.step(1);
    const order = shop.buying.queue[0];
    const turn = world.game.pending;
    const due = world.game.nextStepTick;
    if (order?.phase !== "sliding" || order.phaseSinceTick !== world.tick ||
        turn?.what !== "turn" || (turn.actor !== "Donnie" && turn.actor !== "Vince") ||
        due == null || due < world.tick || due >= order.phaseSinceTick + duration) continue;

    const start = order.phaseSinceTick;
    const end = start + duration;
    expect(order.paid).toBe(true);
    expect(order.priceDueSince).toBeLessThan(start);
    expect(world.game.view?.toCallStacks).toBe(0);
    expect(end).toBeLessThanOrEqual(Math.ceil((due + 1) / stride) * stride);
    const moves: number[] = [];
    while (world.tick < end) {
      const sal = world.men.Sal;
      expect([sal.action, sal.args[0], world.shop.serve?.uid]).toEqual(["serve", order.uid, order.uid]);
      night.engine.step(1);
      for (const e of world.game.happenings) {
        if (e.kind === "move" && e.seat === turn.actor) moves.push(e.tick);
      }
    }
    expect(moves).toEqual([due]);
    const cues = shop.sounds.filter(s => s.source === "Sal" && s.tick >= order.priceDueSince! &&
      (s.id === "shop.under" || s.id === "shop.slide"));
    expect(cues.map(s => s.id)).toEqual(["shop.under", "shop.slide"]);
    expect(cues[1].tick).toBe(start);
    expect(shop.buying.purchaseHistory.filter(p => p.uid === order.uid)).toEqual([
      { uid: order.uid, itemId: order.itemId, priceDollars: order.paidDollars, tick: end },
    ]);
    return;
  }
  throw new Error("No full delivery used the gap before the other man's first puppet step");
}, 90_000);
