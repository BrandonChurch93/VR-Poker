import { expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { ridesRest } from "../src/scenes/sal/puppet/rides";
import { computeServeGate } from "../src/shop/system";
import { readTheList } from "../src/sound/testing/listread";

it("asks once on the resting tail of Sal's ante call, then waits for his take and own ante before reaching", async () => {
  await readTheList();
  const preset = "shop.card.where-it-lies";
  const night = startNight({ preset, seed: 1987 });
  const w = night.engine.world;
  let call = -1, tail = -1, asked = -1, debit = -1, touch = -1, anteEnd = -1, reach = -1;
  const clashes: number[] = [];
  for (let i = 0; i < gamePresets[preset].seconds * config.clock.tickHz; i++) {
    night.engine.step(1);
    const sal = w.men.Sal;
    if (sal.action === "call the ante") {
      if (call < 0) {
        call = w.tick;
        expect(ridesRest(sal)).toBe(false);
        expect(computeServeGate(w).holdNewPrice).toBe(true);
      }
      if (tail < 0 && ridesRest(sal)) tail = w.tick;
    }
    for (const sp of w.shop.spends) {
      expect(asked).toBe(-1);
      expect(sp.what).toBe("lighter");
      expect(sal.action).toBe("call the ante");
      expect(ridesRest(sal)).toBe(true);
      expect(w.shop.serve).toBeNull();
      asked = w.tick;
    }
    for (const h of w.game.happenings) if (h.kind === "money_spent") {
      expect(debit).toBe(-1);
      expect([h.to, h.what, h.stacks]).toEqual(["house", "lighter", 1]);
      debit = w.tick;
    }
    for (const t of w.things.owedTakes ?? []) if (t.kind === "purchase" && t.tick !== touch) {
      expect(touch).toBe(-1);
      expect([t.what, t.left, sal.action]).toEqual(["lighter", 0, "take the money"]);
      touch = t.tick;
    }
    if (sal.action === "ante") anteEnd = sal.actionUntil;
    if (w.shop.serve) {
      if (reach < 0 && w.shop.serve.phase === "reaching_under") reach = w.tick;
      if (["call the ante", "take the money", "ante"].includes(sal.action)) clashes.push(w.tick);
    }
  }
  expect(w.shop.bought.map(b => b.item)).toEqual(["lighter"]);
  const delivery = w.shop.bought[0].tick;
  console.log({ call, tail, asked, debit, touch, anteEnd, reach, delivery, clashes });
  expect(call).toBeGreaterThanOrEqual(0);
  expect(tail).toBeGreaterThan(call);
  expect(asked).toBeGreaterThanOrEqual(tail);
  expect(debit).toBe(asked + 1);
  expect(touch).toBeGreaterThan(debit);
  expect(anteEnd).toBeGreaterThan(touch);
  expect(reach).toBeGreaterThanOrEqual(anteEnd);
  expect(delivery).toBeGreaterThan(reach);
  expect(clashes).toEqual([]);
}, 60_000);
