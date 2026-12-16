// Manager Call 231 (M138) rule-by-rule regression suite.
// One named test for each of rules 1 through 7, plus rule 8 config-duration verification.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine, stillSource } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { emptyWorld, stillInputs, type InputSource } from "../src/core/world";
import {
  ALL_SHOP_EVENT_NAMES,
  createShopEngine,
  isReachTowardVince,
  lookupShopEvent,
  nonPotDollars,
  secondsToTicks,
  VINCE_REACH_EVENTS,
} from "../src/shop";
import { placeOf } from "../src/sound/places";
import ranked from "../src/sound/ranked.json";

const pressOnceSource = (pressTick: number, presses: string[]): InputSource => ({
  name: "scripted",
  at: (tick) => ({
    ...stillInputs(tick, config),
    presses: tick === pressTick ? presses : [],
  }),
});

describe("Manager Call 231 (M138) — shop rules 1 to 8", () => {
  it("rule 1: Sal serves only once game confirms money_spent; refused spend or night over delivers nothing for free", () => {
    const shop = createShopEngine({ wallet: { looseStacks: 3, rolls: 0, potDollars: 0 } });
    shop.buyDirect("beer"); // $10 = 1 stack

    // Tick 1: Sal sends the spend to game and enters taking_payment — NOT paid, NO shop.under yet.
    const t1 = shop.step({
      level1TalkActive: false,
      salDealing: false,
      deferSpendToGame: true,
      gameMoneySpent: [],
      gameSpendRefused: false,
    });
    expect(t1.serve.spends).toEqual([{ stacks: 1, to: "house", what: "beer" }]);
    expect(shop.buying.queue[0].phase).toBe("taking_payment");
    expect(shop.buying.queue[0].paid).toBe(false);
    expect(t1.serve.sounds.some((s) => s.id === "shop.under")).toBe(false);

    // Tick 2: game refuses the spend -> order is dropped, nothing served, buy.short raised.
    const t2 = shop.step({
      level1TalkActive: false,
      salDealing: false,
      deferSpendToGame: true,
      gameMoneySpent: [],
      gameSpendRefused: true,
    });
    expect(shop.buying.queue).toHaveLength(0);
    expect(t2.serve.delivered).toHaveLength(0);
    expect(t2.serve.events).toContain("buy.short");
    expect(shop.buying.looseItems).toHaveLength(0);

    // Night over while awaiting spend (src/game/system.ts:119 skips spends) -> dropped, nothing for free.
    shop.buyDirect("beer");
    shop.step({ level1TalkActive: false, salDealing: false, deferSpendToGame: true });
    expect(shop.buying.queue[0].phase).toBe("taking_payment");
    const tNightOver = shop.step({
      level1TalkActive: false,
      salDealing: false,
      deferSpendToGame: true,
      nightOver: true,
    });
    expect(shop.buying.queue).toHaveLength(0);
    expect(tNightOver.serve.delivered).toHaveLength(0);
    expect(shop.buying.looseItems).toHaveLength(0);

    // Live wired engine check: money_spent from game arrives BEFORE shop.under, shop.slide, and delivery.
    const set = makeSystems();
    const engine = createEngine({
      seed: 1987,
      mode: "capture",
      preset: "night.first",
      config,
      systems: set.systems,
      autoplay: true,
    });
    for (let i = 0; i < 15_000 && engine.world.game.view?.stage !== "before_draw"; i++) {
      engine.step(1);
    }
    let moneySpentTick: number | null = null;
    let shopUnderTick: number | null = null;
    let shopSlideTick: number | null = null;
    let deliveredTick: number | null = null;
    const buyTick = engine.world.tick;
    const beforeSoundLen = engine.world.sound.events.length;
    engine.setSource(pressOnceSource(buyTick, ["shop.buy:beer"]));
    for (let i = 0; i < 2_000 && deliveredTick === null; i++) {
      engine.step(1);
      for (const h of engine.world.game.happenings) {
        if (h.kind === "money_spent" && h.what === "beer" && moneySpentTick === null) {
          moneySpentTick = engine.world.tick;
        }
      }
      for (let j = beforeSoundLen; j < engine.world.sound.events.length; j++) {
        const ev = engine.world.sound.events[j];
        if (ev.id === "shop.under" && shopUnderTick === null) shopUnderTick = ev.tick;
        if (ev.id === "shop.slide" && shopSlideTick === null) shopSlideTick = ev.tick;
      }
      if (engine.world.shop.bought.some((b) => b.item === "beer")) {
        deliveredTick = engine.world.tick;
      }
    }
    engine.setSource(stillSource(config));
    expect(moneySpentTick).not.toBeNull();
    expect(shopUnderTick).not.toBeNull();
    expect(shopSlideTick).not.toBeNull();
    expect(deliveredTick).not.toBeNull();
    expect(shopUnderTick!).toBeGreaterThanOrEqual(moneySpentTick! - 1);
    expect(shopSlideTick!).toBeGreaterThan(shopUnderTick!);
    expect(deliveredTick!).toBeGreaterThan(shopSlideTick!);
  });

  it("rule 2: too little money when Sal comes to serve or game refuses spend answers with buy.short", () => {
    // Case A: wallet shrinks while Sal is busy dealing -> when Sal comes to serve, drops order AND raises buy.short.
    const shop = createShopEngine({ wallet: { looseStacks: 1, rolls: 0, potDollars: 50 } });
    shop.buyDirect("beer"); // $10 queued while Sal is dealing
    shop.step({ level1TalkActive: false, salDealing: true });
    expect(shop.buying.queue).toHaveLength(1);

    // Player bets their last loose stack before Sal can serve.
    shop.wallet.looseStacks = 0;
    const out = shop.step({ level1TalkActive: false, salDealing: false });
    expect(shop.buying.queue).toHaveLength(0);
    expect(out.serve.events).toContain("buy.short");
    expect(shop.raisedEvents.some((e) => e.event === "buy.short")).toBe(true);

    // Case B: deferSpendToGame mode with wallet short at serve time -> drops order AND raises buy.short.
    const shop2 = createShopEngine({ wallet: { looseStacks: 1, rolls: 0, potDollars: 50 } });
    shop2.buyDirect("beer");
    shop2.wallet.looseStacks = 0;
    const out2 = shop2.step({ level1TalkActive: false, salDealing: false, deferSpendToGame: true });
    expect(shop2.buying.queue).toHaveLength(0);
    expect(out2.serve.events).toContain("buy.short");
    expect(shop2.raisedEvents.some((e) => e.event === "buy.short")).toBe(true);
  });

  it("rule 3: Buy button and order check share one net available sum (off-pot minus unpaid queued orders)", () => {
    // $20 non-pot: buy $20 whiskey_bottle (queued, unpaid).
    const shop = createShopEngine({ wallet: { looseStacks: 2, rolls: 0, potDollars: 100 } });
    const first = shop.buyDirect("whiskey_bottle");
    expect(first.payment?.ok).toBe(true);
    expect(first.order).not.toBeNull();

    // Wallet still holds $20 until Sal takes it, but net availableDollars is $0.
    expect(nonPotDollars(shop.wallet)).toBe(20);
    expect(shop.availableDollars).toBe(0);

    // Buy button on a $10 beer sees the same net $0 sum (canBuy = false, buyStruckThrough = true).
    shop.tapTile("beer");
    const detail = shop.getDetailView();
    expect(detail?.id).toBe("beer");
    expect(detail?.canBuy).toBe(false);
    expect(detail?.buyStruckThrough).toBe(true);

    // Tapping Buy on beer gets buy.short instead of silently returning null with no event.
    const second = shop.tapBuy();
    expect(second.order).toBeNull();
    expect(second.menu.events).toContain("buy.short");
    expect(shop.raisedEvents.some((e) => e.event === "buy.short")).toBe(true);
  });

  it("rule 4: Vince dodge stance is decided before applying effects and strictly by act, not heldItem", () => {
    const gap = secondsToTicks(config.talk.betweenCausesSeconds) + 2;

    // Verify classification of every Vince event in script/shop_events.json.
    const vinceActEvents = ALL_SHOP_EVENT_NAMES.filter((name) => {
      const row = lookupShopEvent(name);
      return row.man === "Vince" && !name.startsWith("temper.");
    });
    const expectedReaches = new Set([
      "use.lighter.flame.vince",
      "use.clippers.hair.vince",
      "use.clippers.skin.vince",
      "hands.slap.vince",
      "hands.fist.vince",
      "hands.pat.vince",
      "hands.hair.vince",
      "hands.jacket.vince",
      "hands.cutter.vince",
      "hands.grab.toothpick.vince",
      "hands.grab.glass.vince",
      "hands.grab.cards.vince",
      "hands.grab.money.vince",
    ]);
    expect(VINCE_REACH_EVENTS).toEqual(expectedReaches);
    for (const ev of vinceActEvents) {
      expect(isReachTowardVince(ev), `classification for ${ev}`).toBe(expectedReaches.has(ev));
    }

    // Put Vince into dodge stance for this hand (bare fist -> 2, bare slap -> 3 -> dodging).
    const shop = createShopEngine();
    shop.handOnMan({ kind: "fist", man: "Vince" });
    shop.advanceTicks(gap);
    shop.handOnMan({ kind: "slap", man: "Vince" });
    expect(shop.temper.vinceDodgingThisHand).toBe(true);

    // 1. Dodged reach with clippers: decided BEFORE applying -> hair is NOT cut, zero sounds, zero events.
    shop.advanceTicks(gap);
    const soundCountBeforeClip = shop.sounds.length;
    const clipRes = shop.useItem(
      { item: "clippers", kind: "cut", man: "Vince", zone: "hair" },
      { uid: "clippers_1", kind: "clippers" },
    );
    expect(clipRes.resolutions[0].dodgedByVince).toBe(true);
    expect(shop.recovery.hair.vinceHairCut).toBe(false);
    expect(shop.sounds.length).toBe(soundCountBeforeClip);
    expect(clipRes.resolutions[0].raisedEvents).toEqual([]);

    // 2. Dodged reach with lighter flame -> zero sounds, zero events.
    shop.advanceTicks(gap);
    const soundCountBeforeFlame = shop.sounds.length;
    const flameRes = shop.useItem(
      { item: "lighter", kind: "flame_at_man", man: "Vince" },
      { uid: "lighter_1", kind: "lighter" },
    );
    expect(flameRes.resolutions[0].dodgedByVince).toBe(true);
    expect(shop.sounds.length).toBe(soundCountBeforeFlame);

    // 3. Dodged bare reach (grab toothpick, jacket, hair ruffle, cigar cutter) -> all dodged, zero sounds.
    for (const action of [
      { kind: "pat" as const, man: "Vince" as const },
      { kind: "hair_ruffle" as const, man: "Vince" as const },
      { kind: "cigar_cutter" as const, man: "Vince" as const },
      { kind: "grab" as const, man: "Vince" as const, thing: "toothpick" as const },
      { kind: "grab" as const, man: "Vince" as const, thing: "jacket" as const },
    ]) {
      shop.advanceTicks(gap);
      const before = shop.sounds.length;
      const out = shop.handOnMan(action);
      expect(out.resolutions[0].dodgedByVince).toBe(true);
      expect(out.resolutions[0].raisedEvents).toEqual([]);
      expect(shop.sounds.length).toBe(before);
    }

    // 4. NON-REACH with heldItem (extinguisher blast from seat): NOT dodged -> frost lands, sounds play, Vince says nothing.
    shop.advanceTicks(gap);
    const extRes = shop.useItem(
      { item: "extinguisher", kind: "squeeze", men: ["Vince"] },
      { uid: "ext_1", kind: "extinguisher" },
    );
    expect(extRes.resolutions[0].dodgedByVince).toBe(false);
    expect(shop.recovery.men.Vince.frostedUntilTick).not.toBeNull();
    expect(extRes.effect.sounds.map((s) => s.id)).toEqual(["ext.start", "ext.blast"]);
    expect(extRes.resolutions[0].raisedEvents).toEqual([]); // "He says nothing" holds until hand ends

    // 5. NON-REACH poured/thrown (drink splash): NOT dodged -> wet lands, Vince says nothing.
    shop.advanceTicks(gap);
    const drinkRes = shop.handOnMan({ kind: "drink_splash", man: "Vince" });
    expect(drinkRes.resolutions[0].dodgedByVince).toBe(false);
    expect(shop.recovery.men.Vince.wetUntilTick).not.toBeNull();
    expect(drinkRes.resolutions[0].raisedEvents).toEqual([]);

    // 6. NON-REACH sprayed with heldItem (hairspray fire): NOT dodged -> soot lands, Vince says nothing.
    shop.advanceTicks(gap);
    const sprayRes = shop.useItem(
      { item: "hairspray", kind: "spray_through_flame", men: ["Vince"] },
      { uid: "hairspray_1", kind: "hairspray" },
    );
    const vinceRes = sprayRes.resolutions.find((r) => r.man === "Vince")!;
    expect(vinceRes.dodgedByVince).toBe(false);
    expect(shop.recovery.men.Vince.sootyUntilTick).not.toBeNull();
    expect(vinceRes.raisedEvents).toEqual([]);
  });

  it("rule 5: radio is down while Donnie's tape plays and returns with its next piece when tape stops or is ejected", () => {
    const set = makeSystems();
    const engine = createEngine({
      seed: 1987,
      mode: "capture",
      preset: "night.first",
      config,
      systems: set.systems,
      autoplay: false,
    });
    const shop = set.shop.engine();

    // Step a few ticks so the night's first radio piece is playing.
    engine.step(5);
    const firstPiece = engine.world.room.radio.pieceId;
    expect(firstPiece).not.toBeNull();
    expect(
      engine.world.sound.events.some(
        (e) => e.id === firstPiece && e.kind === "music" && e.action === "play" && e.key === "radio",
      ),
    ).toBe(true);

    // Start Donnie's tape -> radio piece stops and stays silent (no radio piece, no static).
    const beforeTapeLen = engine.world.sound.events.length;
    shop.useItem({ item: "boombox", kind: "play" });
    engine.step(5);
    expect(engine.world.shop.boomboxPlaying).toBe(true);
    expect(engine.world.room.radio.pieceId).toBeNull();
    const duringTape = engine.world.sound.events.slice(beforeTapeLen);
    expect(
      duringTape.some((e) => e.kind === "music" && e.key === "radio" && e.action === "stop"),
    ).toBe(true);
    expect(
      duringTape.some((e) => e.id === config.music.tape.id && e.kind === "music" && e.action === "play"),
    ).toBe(true);
    expect(duringTape.some((e) => e.id === "bed.radio_static" && e.action === "play")).toBe(false);

    // Eject Donnie's tape -> radio returns with its NEXT piece from offsetTicks 0 (kit/12-SOUND.md:86).
    const beforeEjectLen = engine.world.sound.events.length;
    shop.useItem({ item: "boombox", kind: "eject" });
    engine.step(5);
    expect(engine.world.shop.boomboxPlaying).toBe(false);
    const nextPiece = engine.world.room.radio.pieceId;
    expect(nextPiece).not.toBeNull();
    expect(nextPiece).not.toBe(firstPiece);
    const afterEject = engine.world.sound.events.slice(beforeEjectLen);
    const nextRadioRow = afterEject.find(
      (e) => e.id === nextPiece && e.kind === "music" && e.key === "radio" && e.action === "play",
    );
    expect(nextRadioRow).toBeDefined();
    expect(nextRadioRow?.offsetTicks).toBe(0);
  });

  it("rule 6: Donnie's return slap/pat plays at player's cheek/shoulder, returned peanut lands at seat:You, and C6.m04 itself plays peanut.land once", () => {
    const gap = secondsToTicks(config.talk.betweenCausesSeconds) + 2;
    const world = emptyWorld(config, 1987, "capture", "night.first");
    const seatYouAt = placeOf("seat:You", world, config)!;
    const head = world.hands.head.p;

    // 1. At temper step 1, first peanut hit on Donnie triggers C6.m04, which itself plays peanut.land at seat:You.
    const shopC6 = createShopEngine();
    let cursor = 0;
    const c6Out = shopC6.handOnMan({ kind: "throw_peanut", man: "Donnie" });
    expect(c6Out.resolutions[0].newTemper).toBe(1);
    const c6ReturnSounds = c6Out.resolutions[0].sounds.filter((s) => s.id === "peanut.land");
    expect(c6ReturnSounds).toHaveLength(1);
    expect(c6ReturnSounds[0].source).toBe("seat:You");
    cursor = shopC6.syncWorld(world, cursor);
    const c6Row = world.sound.events.find((e) => e.id === "peanut.land" && e.source === "seat:You");
    expect(c6Row).toBeDefined();
    expect(c6Row?.at).toEqual(seatYouAt);

    // 2. At temper step 3 on FIRST peanut hit tonight (C6.m04 + step 3 both fire), peanut.land plays ONCE (not twice).
    const world2 = emptyWorld(config, 1987, "capture", "night.first");
    const shop = createShopEngine();
    let cur2 = 0;
    shop.handOnMan({ kind: "fist", man: "Donnie" }); // 0 -> 2
    shop.advanceTicks(gap);
    cur2 = shop.syncWorld(world2, cur2);

    const beforeFirstPeanut = world2.sound.events.length;
    const firstPeanutStep3 = shop.handOnMan({ kind: "throw_peanut", man: "Donnie" }); // 2 -> 3 + C6.m04
    cur2 = shop.syncWorld(world2, cur2);
    const firstReturnRows = world2.sound.events
      .slice(beforeFirstPeanut)
      .filter((e) => e.id === "peanut.land" && e.source === "seat:You");
    expect(firstPeanutStep3.resolutions[0].answerBack).toEqual({ kind: "donnie_throw_peanut" });
    expect(firstReturnRows).toHaveLength(1); // C6.m04 played it once; alreadyDoneByC6 prevented a duplicate.
    expect(firstReturnRows[0].at).toEqual(seatYouAt);

    // 3. On a LATER peanut hit at step 3 (C6.m04 already spoken), temper step 3 plays peanut.land at seat:You.
    shop.advanceTicks(gap);
    const beforeSecondPeanut = world2.sound.events.length;
    shop.handOnMan({ kind: "throw_peanut", man: "Donnie" });
    cur2 = shop.syncWorld(world2, cur2);
    const secondReturnRows = world2.sound.events
      .slice(beforeSecondPeanut)
      .filter((e) => e.id === "peanut.land" && e.source === "seat:You");
    expect(secondReturnRows).toHaveLength(1);
    expect(secondReturnRows[0].at).toEqual(seatYouAt);

    // 4. Bare slap & fist at step 3 -> hit.slap at player's right cheek (source: "head", at: cheek), NOT source "Donnie".
    // THE SOUND IS ON THE LANDING (the lead's B8211, Dec 15, 2026; src/shop/returns.ts): on the tick of the event a row
    // stands in world.shop.returns with the place and the tick it lands on, 64 ticks on, and no sound is asked for;
    // the sound is asked for on that tick and on no tick before it. It was asked for on the tick of the event until then.
    const returnsOf = (w: typeof world2) => (w.shop as unknown as { returns?: { man: string; how: string; at: number[]; since: number; impactTick: number }[] }).returns;
    const landing = (act: "slap" | "pat", id: string, at: number[]) => {
      shop.advanceTicks(gap);
      const before = world2.sound.events.length;
      const since = shop.tick;
      shop.handOnMan({ kind: act, man: "Donnie" });
      cur2 = shop.syncWorld(world2, cur2);
      expect(returnsOf(world2)).toEqual([{ man: "Donnie", how: act, at, since, impactTick: since + 64 }]);
      shop.advanceTicks(63);
      cur2 = shop.syncWorld(world2, cur2);
      expect(world2.sound.events.slice(before).filter((e) => e.id === id && e.source === "head")).toEqual([]);
      expect(returnsOf(world2)?.length).toBe(1);
      shop.advanceTicks(1);
      cur2 = shop.syncWorld(world2, cur2);
      const rows = world2.sound.events.slice(before).filter((e) => e.id === id && e.source === "head");
      expect(rows.length).toBe(1);
      expect(rows[0]!.at).toEqual(at);
      // The row stands through the tick it lands on and is gone on the next.
      expect(returnsOf(world2)?.length).toBe(1);
      shop.advanceTicks(1);
      cur2 = shop.syncWorld(world2, cur2);
      expect(returnsOf(world2)).toBeUndefined();
    };
    landing("slap", "hit.slap", [head[0] + 0.08, head[1] - 0.05, head[2]]);

    // 5. Bare pat at step 3 -> hit.pat at player's right shoulder (source: "head", at: shoulder), NOT source "Donnie".
    landing("pat", "hit.pat", [head[0] + 0.18, head[1] - 0.22, head[2]]);
  });

  it("rule 7: extinguisher splits pull_pin, squeeze, and release onto separate hand-driven ticks with no invented delay", () => {
    const shop = createShopEngine({ startTick: 10 });

    // Act 1: Pull the pin at tick 10 -> ONLY ext.pin.
    const pull = shop.useItem({ item: "extinguisher", kind: "pull_pin" });
    expect(pull.effect.sounds).toEqual([{ id: "ext.pin", tick: 10, source: "extinguisher" }]);
    expect(pull.effect.events).toEqual([]);

    // Act 2: Squeeze at tick 25 -> ONLY ext.start and ext.blast (play), frosts men, puts out flames.
    shop.tick = 25;
    shop.recovery.room.lighterLit = true;
    const squeeze = shop.useItem({ item: "extinguisher", kind: "squeeze", men: ["Sal"] });
    expect(squeeze.effect.sounds).toEqual([
      { id: "ext.start", tick: 25, source: "extinguisher" },
      { id: "ext.blast", tick: 25, source: "extinguisher", key: "ext.blast", action: "play", loop: true },
    ]);
    expect(shop.recovery.room.lighterLit).toBe(false);
    expect(shop.recovery.men.Sal.frostedUntilTick).not.toBeNull();

    // Act 3: Release at tick 80 -> stops ext.blast and plays ext.end at tick 80.
    shop.tick = 80;
    const release = shop.useItem({ item: "extinguisher", kind: "release" });
    expect(release.effect.sounds).toEqual([
      { id: "ext.blast", tick: 80, source: "extinguisher", key: "ext.blast", action: "stop" },
      { id: "ext.end", tick: 80, source: "extinguisher" },
    ]);
  });

  it("rule 8: shop serve and camera durations live in config.shop and match ranked.json sound lengths", () => {
    const underLengths = ranked.spans["shop.under"].map((s) => s[2]);
    const slideLengths = ranked.spans["shop.slide"].map((s) => s[2]);
    const chargeLengths = ranked.spans["camera.charge"].map((s) => s[2]);

    expect(config.shop.reachUnderSeconds).toBe(Math.max(...underLengths)); // 2.48 s
    expect(config.shop.slideAcrossSeconds).toBe(Math.max(...slideLengths)); // 1.31 s
    expect(config.shop.cameraRechargeSeconds).toBe(Math.max(...chargeLengths)); // 3 s
    expect(config.shop.printDevelopSeconds).toBe(4);
  });

  it("edge case: rapid consecutive-tick buys with exact budget settle taking_payment before new presses and deliver in FIFO order", () => {
    const shop = createShopEngine({ wallet: { looseStacks: 2, rolls: 0, potDollars: 50 } }); // $20 non-pot

    // Tick 1: buy $10 beer -> enters taking_payment, emits spend for beer.
    const first = shop.buyDirect("beer");
    expect(first.order?.itemId).toBe("beer");
    const t1 = shop.step({
      level1TalkActive: false,
      salDealing: false,
      deferSpendToGame: true,
      gameMoneySpent: [],
      gameSpendRefused: false,
    });
    expect(t1.serve.spends).toEqual([{ stacks: 1, to: "house", what: "beer" }]);
    expect(shop.buying.queue[0].phase).toBe("taking_payment");
    expect(shop.availableDollars).toBe(10);

    // Tick 2: game takes $10 (wallet drops to $10) and emits money_spent for beer.
    // Settle pending payment BEFORE processing a second $10 buy on the exact same tick.
    shop.wallet.looseStacks = 1;
    const confirmGate = {
      level1TalkActive: false,
      salDealing: false,
      deferSpendToGame: true,
      gameMoneySpent: [{ to: "house", stacks: 1, what: "beer" }],
      gameSpendRefused: false,
    };
    shop.settlePendingPayment(confirmGate);
    expect(shop.buying.queue[0].paid).toBe(true);
    expect(shop.buying.queue[0].phase).toBe("reaching_under");
    expect(shop.availableDollars).toBe(10);

    // Second $10 buy (dice) succeeds on exact remaining $10; a third $10 buy (peanuts) is struck through -> buy.short.
    const second = shop.buyDirect("dice");
    expect(second.order?.itemId).toBe("dice");
    expect(shop.availableDollars).toBe(0);
    const third = shop.buyDirect("peanuts");
    expect(third.order).toBeNull();
    expect(third.menu.events).toContain("buy.short");

    // Advance until beer delivers, then confirm dice spend and advance until dice delivers in FIFO order.
    const deliveredOrder: string[] = [];
    for (let i = 0; i < 400 && deliveredOrder.length < 1; i++) {
      const out = shop.step({ level1TalkActive: false, salDealing: false, deferSpendToGame: true });
      for (const d of out.serve.delivered) deliveredOrder.push(d.itemId);
    }
    expect(deliveredOrder).toEqual(["beer"]);

    // Next tick starts dice taking_payment; confirm dice spend on the tick after.
    const diceStart = shop.step({ level1TalkActive: false, salDealing: false, deferSpendToGame: true });
    expect(diceStart.serve.spends).toEqual([{ stacks: 1, to: "house", what: "dice" }]);
    shop.wallet.looseStacks = 0;
    shop.step({
      level1TalkActive: false,
      salDealing: false,
      deferSpendToGame: true,
      gameMoneySpent: [{ to: "house", stacks: 1, what: "dice" }],
    });
    for (let i = 0; i < 400 && deliveredOrder.length < 2; i++) {
      const out = shop.step({ level1TalkActive: false, salDealing: false, deferSpendToGame: true });
      for (const d of out.serve.delivered) deliveredOrder.push(d.itemId);
    }
    expect(deliveredOrder).toEqual(["beer", "dice"]);
  });

  it("edge case: nightOver drops both taking_payment and queued unpaid orders with nothing delivered", () => {
    const shop = createShopEngine({ wallet: { looseStacks: 5, rolls: 0, potDollars: 0 } });
    shop.buyDirect("beer");
    shop.buyDirect("dice");
    shop.buyDirect("peanuts");
    shop.step({ level1TalkActive: false, salDealing: false, deferSpendToGame: true });
    expect(shop.buying.queue).toHaveLength(3);
    expect(shop.buying.queue[0].phase).toBe("taking_payment");
    expect(shop.buying.queue[1].phase).toBe("queued");

    const out = shop.step({
      level1TalkActive: false,
      salDealing: false,
      deferSpendToGame: true,
      nightOver: true,
    });
    expect(shop.buying.queue).toHaveLength(0);
    expect(out.serve.delivered).toHaveLength(0);
    expect(shop.buying.looseItems).toHaveLength(0);
  });

  it("edge case: onNewNight cleanly resets menu, pendingSpends, hair, tempers, and stops active boombox audio", () => {
    const shop = createShopEngine({ wallet: { looseStacks: 10, rolls: 0, potDollars: 0 } });
    shop.tapCategory("Bad ideas");
    shop.useItem({ item: "boombox", kind: "play" });
    shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" });
    shop.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mustache" });
    shop.pendingSpends.push({ stacks: 1, to: "Sal", what: "fine" });
    expect(shop.salBald()).toBe(false);
    expect(shop.donnieMustacheWhole()).toBe(false);
    expect(shop.recovery.room.boomboxPlaying).toBe(true);

    const beforeSounds = shop.sounds.length;
    shop.onNewNight();
    const stopSounds = shop.sounds.slice(beforeSounds);

    expect(shop.menu.open).toBe(false);
    expect(shop.menu.category).toBe(config.shop.categories[0]);
    expect(shop.pendingSpends).toHaveLength(0);
    expect(shop.salBald()).toBe(true);
    expect(shop.donnieMustacheWhole()).toBe(true);
    expect(shop.recovery.room.boomboxPlaying).toBe(false);
    expect(shop.temper.temper).toEqual({ Sal: 0, Vince: 0, Donnie: 0 });
    expect(shop.temper.vinceDodgingThisHand).toBe(false);
    expect(stopSounds.some((s) => s.key === "boombox.tape" && s.action === "stop")).toBe(true);
    expect(stopSounds.some((s) => s.key === "boombox.hiss" && s.action === "stop")).toBe(true);
  });
});
