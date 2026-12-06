import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createShopEngine, secondsToTicks } from "../src/shop";

describe("shop.temper — escalating hands-on-men reaction state machine", () => {
  const gap = secondsToTicks(config.talk.betweenCausesSeconds) + 1;

  it("walks Sal from 0 -> 1 -> 2 -> 3 (fines 1 stack) and cools back down to 0", () => {
    const shop = createShopEngine({ wallet: { looseStacks: 3, rolls: 0, potDollars: 50 } });
    expect(shop.temper.temper.Sal).toBe(0);

    // Step 1: surprised / amused
    const r1 = shop.handOnMan({ kind: "pat", man: "Sal" }).resolutions[0];
    expect(r1.newTemper).toBe(1);
    expect(r1.tier).toBe("surprised_or_amused");
    expect(r1.raisedEvents).toEqual(["hands.pat.sal"]);

    // Step 2 with null-moment act -> warn + temper.sal.2
    shop.advanceTicks(gap);
    const r2 = shop.handOnMan({ kind: "throw_other", man: "Sal" }).resolutions[0];
    expect(r2.newTemper).toBe(2);
    expect(r2.tier).toBe("warn");
    expect(r2.raisedEvents).toEqual(["hands.throw.sal", "temper.sal.2"]);

    // Step 3 -> Sal fines shop.fineStacks (1 stack = $10) from non-pot money and raises temper.sal.3
    shop.advanceTicks(gap);
    const r3 = shop.handOnMan({ kind: "slap", man: "Sal" }).resolutions[0];
    expect(r3.newTemper).toBe(3);
    expect(r3.tier).toBe("answer_back");
    expect(r3.answerBack).toEqual({
      kind: "sal_fine",
      stacksTaken: config.shop.fineStacks,
      dollarsTaken: config.shop.fineStacks * config.game.stackValue,
    });
    expect(r3.spend).toEqual({
      stacks: config.shop.fineStacks,
      to: "Sal",
      what: "fine",
    });
    expect(r3.raisedEvents).toEqual(["hands.slap.sal", "temper.sal.3"]);
    expect(shop.wallet.looseStacks).toBe(2);
    expect(shop.wallet.potDollars).toBe(50);

    // Staying on step 3: another bother fines again (never repeats a lower tier).
    shop.advanceTicks(gap);
    const r4 = shop.handOnMan({ kind: "slap", man: "Sal" }).resolutions[0];
    expect(r4.newTemper).toBe(3);
    expect(r4.tier).toBe("answer_back");
    expect(r4.answerBack.kind).toBe("sal_fine");
    expect(shop.wallet.looseStacks).toBe(1);

    // Cooling off: hand where Sal was bothered does not cool; next unbothered hands cool by 1 each.
    shop.onHandEnd();
    expect(shop.temper.temper.Sal).toBe(3);
    shop.onHandEnd();
    expect(shop.temper.temper.Sal).toBe(2);
    shop.onHandEnd();
    expect(shop.temper.temper.Sal).toBe(1);
    shop.onHandEnd();
    expect(shop.temper.temper.Sal).toBe(0);
  });

  it("Sal lets fine go on bare felt when player has too little non-pot money (even with pot money) and does not raise temper.sal.3", () => {
    const shop = createShopEngine({ wallet: { looseStacks: 0, rolls: 0, potDollars: 100 } });
    // Fist (+2) then slap (+1) -> step 3
    shop.handOnMan({ kind: "fist", man: "Sal" });
    shop.advanceTicks(gap);
    const r3 = shop.handOnMan({ kind: "slap", man: "Sal" }).resolutions[0];
    expect(r3.newTemper).toBe(3);
    expect(r3.answerBack).toEqual({ kind: "sal_bare_felt" });
    expect(r3.raisedEvents).toEqual(["hands.slap.sal"]); // no temper.sal.3
    expect(shop.wallet.potDollars).toBe(100);
  });

  it("Vince confiscates a held non-alwaysComeBack item at step 3 until hand ends, and dodges/blocks otherwise", () => {
    const shop = createShopEngine();
    // Fist (+2) -> step 2 (own moment H1.m05 gives a line -> temper.vince.2 is NOT raised!)
    const r2 = shop.handOnMan({ kind: "fist", man: "Vince" }).resolutions[0];
    expect(r2.newTemper).toBe(2);
    expect(r2.tier).toBe("warn");
    expect(r2.raisedEvents).toEqual(["hands.fist.vince"]);

    // Step 3 with held bought item -> Vince takes it and raises temper.vince.3.
    shop.advanceTicks(gap);
    const r3 = shop.useItem(
      { item: "hairspray", kind: "spray", men: ["Vince"] },
      { uid: "hairspray_1", kind: "hairspray" },
    ).resolutions[0];
    expect(r3.newTemper).toBe(3);
    expect(r3.answerBack).toEqual({ kind: "vince_take_item", itemUid: "hairspray_1" });
    expect(r3.raisedEvents).toEqual(["use.hairspray.spray.vince", "temper.vince.3"]);

    // Step 3 with an alwaysComeBack item (cards) -> Vince NEVER takes it; dodges/blocks, no temper.vince.3.
    shop.advanceTicks(gap);
    const r4 = shop.useItem(
      { item: "lighter", kind: "flame_at_man", man: "Vince" },
      { uid: "card_1", kind: "cards" },
    ).resolutions[0];
    expect(r4.newTemper).toBe(3); // temper 0 event doesn't trigger step 3 answer-back

    shop.advanceTicks(gap);
    const r5 = shop.useItem(
      { item: "hairspray", kind: "spray", men: ["Vince"] },
      { uid: "house_card_1", kind: "house card" },
    ).resolutions[0];
    expect(r5.answerBack).toEqual({ kind: "vince_dodge_block" });
    expect(r5.raisedEvents).toEqual(["use.hairspray.spray.vince"]);
    expect(shop.temper.vinceDodgingThisHand).toBe(true);

    // While vinceDodgingThisHand is true, Vince dodges/blocks EVERY subsequent reach toward him
    // until the hand is over, says nothing, and no slap sound lands (kit/13-SHOP.md:104).
    shop.advanceTicks(gap);
    const soundCountBefore = shop.sounds.length;
    const dodged = shop.handOnMan({ kind: "slap", man: "Vince" }).resolutions[0];
    expect(dodged.dodgedByVince).toBe(true);
    expect(dodged.answerBack).toEqual({ kind: "vince_dodge_block" });
    expect(dodged.raisedEvents).toEqual([]);
    expect(shop.sounds.length).toBe(soundCountBefore);

    // Hand end returns confiscated item and clears dodge stance.
    const ended = shop.onHandEnd();
    expect(ended.returnedVinceUids).toEqual(["hairspray_1"]);
    expect(shop.temper.vinceDodgingThisHand).toBe(false);
  });

  it("Donnie answers back lightly at step 3 (returns slap/pat on bare hand or throws peanut otherwise) without moving view or injuring", () => {
    const shop = createShopEngine();
    shop.handOnMan({ kind: "fist", man: "Donnie" }); // 0 -> 2
    shop.advanceTicks(gap);

    const slapBack = shop.handOnMan({ kind: "slap", man: "Donnie" }).resolutions[0];
    expect(slapBack.newTemper).toBe(3);
    expect(slapBack.answerBack).toEqual({ kind: "donnie_return_slap" });
    expect(slapBack.sounds.map((s) => s.id)).toContain("hit.slap");
    expect(slapBack.raisedEvents).toEqual(["hands.slap.donnie", "temper.donnie.3"]);
    expect(slapBack.injured).toBe(false);
    expect(slapBack.playerViewMoved).toBe(false);

    // Fast closed fist is also a bare hand (kit/13-SHOP.md:93,105) -> light slap back.
    shop.advanceTicks(gap);
    const fistBack = shop.handOnMan({ kind: "fist", man: "Donnie" }).resolutions[0];
    expect(fistBack.answerBack).toEqual({ kind: "donnie_return_slap" });
    expect(fistBack.sounds.map((s) => s.id)).toContain("hit.slap");

    shop.advanceTicks(gap);
    const patBack = shop.handOnMan({ kind: "pat", man: "Donnie" }).resolutions[0];
    expect(patBack.answerBack).toEqual({ kind: "donnie_return_pat" });
    expect(patBack.sounds.map((s) => s.id)).toContain("hit.pat");

    // Drink / bought thing / thrown thing -> peanut back (kit/13-SHOP.md:106-107).
    shop.advanceTicks(gap);
    const peanutBack = shop.handOnMan({ kind: "drink_splash", man: "Donnie" }).resolutions[0];
    expect(peanutBack.answerBack).toEqual({ kind: "donnie_throw_peanut" });
    expect(peanutBack.sounds.map((s) => s.id)).toContain("peanut.land");
  });

  it("deduplicates identical events within talk.betweenCausesSeconds and ignores temper 0 events for cooling", () => {
    const shop = createShopEngine();
    const first = shop.handOnMan({ kind: "slap", man: "Sal" }).resolutions[0];
    expect(first.debounced).toBe(false);
    expect(shop.temper.temper.Sal).toBe(1);

    // Same event 10 ticks later (< 1.5s = 90 ticks) is treated as the same act.
    shop.advanceTicks(10);
    const dup = shop.handOnMan({ kind: "slap", man: "Sal" }).resolutions[0];
    expect(dup.debounced).toBe(true);
    expect(shop.temper.temper.Sal).toBe(1);

    // End the bothered hand, then throw cash (temper 0) on the next hand -> Sal still cools!
    shop.onHandEnd();
    expect(shop.temper.temper.Sal).toBe(1);
    shop.handOnMan({ kind: "throw_cash", man: "Sal", stacks: 1 });
    expect(shop.temper.temper.Sal).toBe(1);
    const cooled = shop.onHandEnd();
    expect(cooled.cooledMen).toContain("Sal");
    expect(shop.temper.temper.Sal).toBe(0);
  });
});
