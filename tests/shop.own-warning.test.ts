import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { manKey, MEN_NAMES, secondsToTicks } from "../src/shop/catalog";
import { createShopEngine } from "../src/shop/engine";

const gap = secondsToTicks(config.talk.betweenCausesSeconds, config);

function setup() {
  const world = emptyWorld(config, 1987);
  const shop = createShopEngine({ config, startTick: 17 });
  let cursor = 0;
  const sync = () => {
    cursor = shop.syncWorld(world, cursor);
    return world.shop.ownWarning;
  };
  return { world, shop, sync };
}

describe("the man's own words carry his warning (addendum 001 §5.6)", () => {
  it.each(MEN_NAMES)("%s: a first fist counts twice but speaks once, and never lands", man => {
    const { shop, sync, world } = setup();
    const event = "hands.fist." + manKey(man);
    const act = shop.handOnMan({ kind: "fist", man });
    expect(act.resolutions[0]).toMatchObject({ tier: "warn", newTemper: 2, raisedEvents: [event] });
    expect(act.effect.notes).toContain("fist_dodged_or_blocked");
    const seen = sync();
    expect(seen).toEqual({ [man]: { event, tick: 17 } });
    expect(seen).not.toBe(shop.temper.ownWarning);
    expect(Object.isFrozen(seen![man])).toBe(true);
    expect(world.sound.events).toHaveLength(0);
    shop.advanceTicks(1);
    expect(shop.handOnMan({ kind: "fist", man }).resolutions[0].debounced).toBe(true);
    expect(sync()).toBe(seen);
    shop.handOnMan({ kind: "throw_cash", man, stacks: 1 });
    expect(sync()).toBe(seen);
    const last = shop.handOnMan({ kind: "pat", man });
    expect(last.resolutions[0].tier).toBe("answer_back");
    expect(sync()).toBeUndefined();
    expect(seen![man]).toEqual({ event, tick: 17 });
  });

  it.each(MEN_NAMES)("%s: step one, a new line at step two, then a quiet hand", man => {
    const { shop, sync } = setup();
    shop.handOnMan({ kind: "pat", man });
    expect(sync()).toBeUndefined();
    shop.advanceTicks(gap);
    const event = "hands.slap." + manKey(man);
    expect(shop.handOnMan({ kind: "slap", man }).resolutions[0].raisedEvents).toEqual([event]);
    const seen = sync();
    expect(seen).toEqual({ [man]: { event, tick: 17 + gap } });
    shop.onHandEnd();
    expect(sync()).toBe(seen);
    for (let i = 0; i < config.shop.tempers.coolAfterHands; i++) shop.onHandEnd();
    expect(sync()).toBeUndefined();
    expect(shop.temper.temper[man]).toBe(1);
    shop.advanceTicks(gap);
    expect(shop.handOnMan({ kind: "slap", man }).resolutions[0].raisedEvents)
      .toEqual([event, "temper." + manKey(man) + ".2"]);
    expect(sync()).toBeUndefined();
  });

  it("keeps the men separate and gives an incident with no line only the normal fallback", () => {
    const { shop, sync } = setup();
    shop.handOnMan({ kind: "fist", man: "Vince" });
    const first = sync();
    shop.advanceTicks(3);
    shop.handOnMan({ kind: "fist", man: "Sal" });
    const both = sync();
    expect(first).toEqual({ Vince: { event: "hands.fist.vince", tick: 17 } });
    expect(both).toEqual({ ...first, Sal: { event: "hands.fist.sal", tick: 20 } });
    shop.handOnMan({ kind: "pat", man: "Donnie" });
    expect(shop.handOnMan({ kind: "throw_other", man: "Donnie" }).resolutions[0].raisedEvents)
      .toEqual(["hands.throw.donnie", "temper.donnie.2"]);
    expect(sync()).toBe(both);
    shop.handOnMan({ kind: "slap", man: "Sal" });
    expect(sync()).toEqual(first);
    expect(both!.Sal!.tick).toBe(20);
  });

  it.each(["end", "new", "restore"])("never replays a warning after %s", which => {
    const { shop, sync } = setup();
    shop.handOnMan({ kind: "fist", man: "Sal" });
    expect(sync()!.Sal).toBeDefined();
    if (which === "restore") shop.restoreMemory(shop.exportMemory());
    else if (which === "end") shop.onNightEnd();
    else shop.onNewNight();
    expect(sync()).toBeUndefined();
    expect(shop.temper.temper.Sal).toBe(which === "new" ? 0 : 2);
  });
});
