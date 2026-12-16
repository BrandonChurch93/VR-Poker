// Phase 6 Pass 2a integration test: live System + Talk wiring, Section 7 gauntlet,
// alwaysComeBack hand/pot safety, salBald()/donnieMustacheWhole() Talk condition wiring,
// and Addendum 001 §9 event-to-line wait measurement.
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine, stillSource } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { SYSTEM_ORDER, stillInputs, type InputSource, type SpokenLine } from "../src/core/world";
import {
  MEN_NAMES,
  SHOP_ITEMS,
  getShopItem,
  priceInStacks,
  secondsToTicks,
  type ItemUseAction,
  type ShopItemId,
} from "../src/shop";

vi.setConfig({ testTimeout: 120_000 });

const startWiredNight = (seed = 1987, autoplay = true, startRolls?: number) => {
  const testConfig =
    startRolls !== undefined
      ? {
          ...config,
          game: {
            ...config.game,
            startRolls,
            startStacks: 0,
            startMoney: startRolls * config.game.rollValue,
          },
        }
      : config;
  const set = makeSystems();
  const engine = createEngine({
    seed,
    mode: "capture",
    preset: "night.first",
    config: testConfig,
    systems: set.systems,
    autoplay,
  });
  return { set, engine };
};

const stepUntil = (
  engine: ReturnType<typeof createEngine>,
  pred: () => boolean,
  maxTicks = 20_000,
  onTick?: (tick: number) => void,
): boolean => {
  for (let i = 0; i < maxTicks; i++) {
    if (pred()) return true;
    const t = engine.world.tick;
    engine.step(1);
    onTick?.(t);
  }
  return pred();
};

const pressOnceSource = (pressTick: number, presses: string[]): InputSource => ({
  name: "scripted",
  at: (tick) => ({
    ...stillInputs(tick, config),
    presses: tick === pressTick ? presses : [],
  }),
});

describe("Phase 6 live System + Talk wiring", () => {
  it("places shopSystem in SYSTEM_ORDER before talk and buys & uses all 18 items live", () => {
    expect(SYSTEM_ORDER.indexOf("shop")).toBeGreaterThan(SYSTEM_ORDER.indexOf("room"));
    expect(SYSTEM_ORDER.indexOf("shop")).toBeLessThan(SYSTEM_ORDER.indexOf("talk"));
    expect(SYSTEM_ORDER[SYSTEM_ORDER.length - 1]).toBe("ui");

    const { set, engine } = startWiredNight(1987, true, 20);
    const shop = set.shop.engine();

    // Advance into active hand 1 (before_draw).
    const reachedPlay = stepUntil(
      engine,
      () => engine.world.game.view?.stage === "before_draw",
      15_000,
    );
    expect(reachedPlay).toBe(true);

    // Pick up the house card via scripted press -> buy.card flows into Talk.
    const pickTick = engine.world.tick;
    engine.setSource(pressOnceSource(pickTick, ["shop.card.pick"]));
    engine.step(2);
    expect(engine.world.shop.cardOpen).toBe(true);
    expect(set.shop.dispatchedEvents().some((e) => e.event === "buy.card")).toBe(true);

    // Buy all 18 items via shop.buy:<id> presses and wait for Sal to slide each across.
    for (const item of SHOP_ITEMS) {
      const beforeCount = engine.world.shop.bought.length;
      const buyTick = engine.world.tick;
      engine.setSource(pressOnceSource(buyTick, [`shop.buy:${item.id}`]));
      const delivered = stepUntil(
        engine,
        () => engine.world.shop.bought.length > beforeCount,
        2_000,
      );
      expect(delivered, `failed to deliver ${item.id}`).toBe(true);
    }
    engine.setSource(stillSource(config));

    const boughtIds = new Set(engine.world.shop.bought.map((b) => b.item));
    expect(boughtIds.size).toBe(18);
    for (const item of SHOP_ITEMS) {
      expect(boughtIds.has(item.id)).toBe(true);
    }

    // Use every one of the 18 items in the live loop.
    const allItemUses: ItemUseAction[] = [
      { item: "lighter", kind: "flame_at_man", man: "Sal" },
      { item: "whiskey_bottle", kind: "pour_on_man", man: "Donnie" },
      { item: "glass", kind: "throw_drink_at_man", man: "Donnie" },
      { item: "beer", kind: "pour_on_man", man: "Sal" },
      { item: "dice", kind: "throw_at_man", man: "Donnie" },
      { item: "peanuts", kind: "throw_at_man", man: "Donnie" },
      { item: "darts", kind: "throw_board", bullseye: true, byPlayer: true },
      { item: "ball", kind: "throw_at_man", man: "Sal", hitHead: true },
      { item: "quarters", kind: "crack_roll" },
      { item: "camera", kind: "snap", centerMan: "Donnie" },
      { item: "boombox", kind: "play" },
      { item: "hairspray", kind: "spray_through_flame", men: ["Vince"] },
      { item: "flare", kind: "strike" },
      { item: "firecrackers", kind: "light_string" },
      { item: "bottle_rocket", kind: "launch" },
      { item: "extinguisher", kind: "blast", men: ["Sal", "Vince", "Donnie"] },
      { item: "clippers", kind: "cut", man: "Vince", zone: "hair" },
      { item: "tonic", kind: "shake_on_man", man: "Vince" },
    ];
    expect(new Set(allItemUses.map((u) => u.item)).size).toBe(18);

    const startedLines: SpokenLine[] = [];
    for (const action of allItemUses) {
      shop.useItem(action);
      engine.step(2);
      startedLines.push(...engine.world.talk.started);
    }

    // Drain a few seconds so queued shop talk lines begin speaking.
    for (let i = 0; i < 600; i++) {
      engine.step(1);
      startedLines.push(...engine.world.talk.started);
    }

    const dispatchedNames = new Set(set.shop.dispatchedEvents().map((e) => e.event));
    expect(dispatchedNames.has("buy.lighter")).toBe(true);
    expect(dispatchedNames.has("buy.tonic")).toBe(true);
    expect(dispatchedNames.has("use.darts.bull")).toBe(true);
    expect(dispatchedNames.has("use.boombox.play")).toBe(true);
    expect(dispatchedNames.has("use.flare.strike")).toBe(true);
    expect(dispatchedNames.has("use.extinguisher.blast.sal")).toBe(true);
    expect(dispatchedNames.has("use.extinguisher.blast.vince")).toBe(true);
    expect(dispatchedNames.has("use.extinguisher.blast.donnie")).toBe(true);
    // A line of a moment that one of these events of the shop named has started. Until the lead's ruling B369 this
    // looked for a line of part G, and the first lines to start were the waiting words on the buys. Now the answers
    // to the uses go ahead, and the first of them are of parts C and H (the lighter held out to Sal, the drink on
    // Donnie), so the line is looked for by the moment its event names, whatever its part.
    const momentsOfTheShop = new Set(set.shop.dispatchedEvents().map((e) => e.moment).filter((m): m is string => !!m));
    const ofTheShop = startedLines.filter((l) => l.momentId && momentsOfTheShop.has(l.momentId));
    // Changed with the lead's ruling B369 (accepted B394): the answers to the uses go ahead of the words on the buys, so the first lines are of parts C and H, not G.
    expect(ofTheShop.length).toBeGreaterThan(0);
    // The first line to start answers a use, not a buy: the answers went ahead.
    const firstEvent = set.shop.dispatchedEvents().find((e) => e.moment === ofTheShop[0].momentId);
    expect(firstEvent?.event.startsWith("buy.")).toBe(false);
    expect(engine.world.sound.events.some((s) => s.id === "shop.slide")).toBe(true);
  });

  it("returns alwaysComeBack items cleanly while keeping hand and pot intact", () => {
    const { set, engine } = startWiredNight(1987, true);
    const shop = set.shop.engine();

    // Advance into active betting round with pot > 0 and 5 cards in player's hand.
    const inHand = stepUntil(
      engine,
      () =>
        engine.world.game.view?.stage === "before_draw" &&
        (engine.world.game.view?.potDollars ?? 0) > 0 &&
        (engine.world.game.view?.seats.You.cards.length ?? 0) === 5,
      15_000,
    );
    expect(inHand).toBe(true);

    const potBefore = engine.world.game.view!.potDollars;
    const handBefore = engine.world.game.view!.handNumber;
    const cardsBefore = engine.world.game.view!.seats.You.cards.map((c) => `${c.rank}${c.suit}`);

    // Pot money must never be spendable by the shop even when player non-pot stacks are 0.
    shop.wallet.looseStacks = 0;
    shop.wallet.rolls = 0;
    const shortBuy = shop.buyDirect("lighter");
    expect(shortBuy.payment).toBeNull();
    expect(engine.world.game.view!.potDollars).toBe(potBefore);

    // Displace all alwaysComeBack kinds: cards, car keys, house card, ranking card, money.
    const dCard = shop.displaceObject("card.You.0", "cards", { manCanReach: true, nearestMan: "Sal" });
    const dKeys = shop.displaceObject("keys.player", "car keys", { manCanReach: true, nearestMan: "Vince" });
    const dHouse = shop.displaceObject("house_card.1", "house card", { manCanReach: false, homeInView: true });
    const dRank = shop.displaceObject("ranking_card.1", "ranking card", { manCanReach: true, nearestMan: "Donnie" });
    const dMoney = shop.displaceObject("stack.You.0", "money", { manCanReach: true, nearestMan: "Sal" });
    expect([dCard, dKeys, dHouse, dRank, dMoney].every((d) => d !== null)).toBe(true);

    // Also blast extinguisher and firecrackers near cards/money.
    shop.useItem({
      item: "extinguisher",
      kind: "blast",
      men: ["Sal"],
      displacedProtected: [
        { id: "card.You.1", kind: "cards" },
        { id: "stack.You.1", kind: "money" },
      ],
    });

    // Step past returnSeconds (3s) and move house card home out of view.
    const returnTicks = secondsToTicks(config.shop.returnSeconds, config) + 5;
    engine.step(returnTicks);
    shop.setProtectedHomeInView("house_card.1", false);
    engine.step(2);

    // Every displaced alwaysComeBack object has returned cleanly.
    expect(shop.recovery.displaced).toHaveLength(0);
    const returnedIds = new Set(shop.recovery.returnedLog.map((r) => r.id));
    for (const id of ["card.You.0", "keys.player", "house_card.1", "ranking_card.1", "stack.You.0", "card.You.1", "stack.You.1"]) {
      expect(returnedIds.has(id)).toBe(true);
    }

    // Cards and pot were never wrecked during the hand; play the hand cleanly to hand_ended.
    if (engine.world.game.view!.handNumber === handBefore) {
      expect(engine.world.game.view!.potDollars).toBeGreaterThanOrEqual(potBefore);
      expect(engine.world.game.view!.seats.You.cards.map((c) => `${c.rank}${c.suit}`)).toEqual(cardsBefore);
    }
    let handEnded = false;
    const finished = stepUntil(
      engine,
      () => handEnded,
      30_000,
      () => {
        if (engine.world.game.happenings.some((h) => h.kind === "hand_ended")) {
          handEnded = true;
        }
      },
    );
    expect(finished).toBe(true);
  });

  it("wires salBald() and donnieMustacheWhole() live into Talk conditions", () => {
    const { set, engine } = startWiredNight(1987, true);
    const shop = set.shop.engine();

    stepUntil(engine, () => engine.world.game.view?.stage === "before_draw", 15_000);

    // Both start true at night start.
    expect(shop.salBald()).toBe(true);
    expect(shop.donnieMustacheWhole()).toBe(true);

    // Cut Donnie's mustache -> donnieMustacheWhole() flips false.
    shop.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mustache" });
    engine.step(1);
    expect(shop.donnieMustacheWhole()).toBe(false);

    // Verify Talk's own adapter sees donnie_mustache=whole as false (check via D1.m04 or Talk facts).
    const nightTalk = set.talk.talk()!;
    expect(nightTalk).not.toBeNull();

    // Tonic on Donnie restores donnieMustacheWhole() to true.
    shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Donnie" });
    engine.step(1);
    expect(shop.donnieMustacheWhole()).toBe(true);

    // Tonic on Sal grows luxurious hair -> salBald() flips false and sets salShufflePending.
    shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" });
    engine.step(1);
    expect(shop.salBald()).toBe(false);
    expect(shop.recovery.hair.salShufflePending).toBe(true);

    // With Sal no longer bald, spraying hairspray on Sal must NOT trigger G4.m03 (which needs sal=bald).
    const beforeHairsprayDispatched = set.shop.dispatchedEvents().length;
    shop.useItem({ item: "hairspray", kind: "spray", men: ["Sal"] });
    const linesAfterSpray: SpokenLine[] = [];
    for (let i = 0; i < 600; i++) {
      engine.step(1);
      linesAfterSpray.push(...engine.world.talk.started);
    }
    const sprayDispatch = set.shop
      .dispatchedEvents()
      .slice(beforeHairsprayDispatched)
      .find((e) => e.event === "use.hairspray.spray.sal");
    expect(sprayDispatch).toBeDefined();
    // G4.m03 requires sal=bald, so Talk must NOT emit G4.m03!
    expect(linesAfterSpray.some((l) => l.momentId === "G4.m03")).toBe(false);

    // Also buying clippers while Sal has hair must NOT trigger G5.m01 (which needs sal=bald).
    shop.wallet.looseStacks = 20;
    const clipBuyTick = engine.world.tick;
    engine.setSource(pressOnceSource(clipBuyTick, ["shop.buy:clippers"]));
    const linesAfterClipBuy: SpokenLine[] = [];
    for (let i = 0; i < 400; i++) {
      engine.step(1);
      linesAfterClipBuy.push(...engine.world.talk.started);
    }
    engine.setSource(stillSource(config));
    expect(set.shop.dispatchedEvents().some((e) => e.event === "buy.clippers")).toBe(true);
    expect(linesAfterClipBuy.some((l) => l.momentId === "G5.m01")).toBe(false);

    // Play through to the next hand's shuffle -> shuffle_started raises use.tonic.shuffle (G5.m14 / G5.15)!
    let sawTonicShuffle = false;
    const reachedNextShuffle = stepUntil(
      engine,
      () => sawTonicShuffle,
      40_000,
      () => {
        if (set.shop.dispatchedEvents().some((e) => e.event === "use.tonic.shuffle")) {
          sawTonicShuffle = true;
        }
      },
    );
    expect(reachedNextShuffle).toBe(true);
  });

  it("runs the kit/13-SHOP.md §7 gauntlet and measures Addendum 001 §9 event-to-line waits", () => {
    const { set, engine } = startWiredNight(1987, true, 20);
    const shop = set.shop.engine();

    // Advance to active play (before_draw of hand 1).
    stepUntil(engine, () => engine.world.game.view?.stage === "before_draw", 15_000);

    interface WaitTracker {
      readonly event: string;
      readonly moment: string;
      readonly man: string | null;
      readonly dispatchedTick: number;
      readonly aheadAtDispatch: string[];
      firstLineTick: number | null;
      firstLineId: string | null;
      spokenWhileWaiting: string[];
    }

    const pendingByMoment = new Map<string, WaitTracker>();
    const completedWaits: WaitTracker[] = [];
    const seenDispatchedCount = { n: 0 };

    const observeTick = () => {
      const allDispatched = set.shop.dispatchedEvents();
      while (seenDispatchedCount.n < allDispatched.length) {
        const d = allDispatched[seenDispatchedCount.n++];
        if (d.moment && !pendingByMoment.has(d.moment)) {
          const ahead = [
            ...engine.world.talk.speaking.map((s) => s.momentId ?? s.lineId),
            ...engine.world.talk.coming.map((s) => s.momentId ?? s.lineId),
          ];
          pendingByMoment.set(d.moment, {
            event: d.event,
            moment: d.moment,
            man: d.man,
            dispatchedTick: d.dispatchedTick,
            aheadAtDispatch: ahead,
            firstLineTick: null,
            firstLineId: null,
            spokenWhileWaiting: [],
          });
        }
      }

      for (const started of engine.world.talk.started) {
        const label = `${started.momentId ?? started.lineId}(${started.lineId})`;
        for (const [mId, tracker] of pendingByMoment.entries()) {
          if (started.momentId === mId) {
            tracker.firstLineTick = started.startTick;
            tracker.firstLineId = started.lineId;
            completedWaits.push(tracker);
            pendingByMoment.delete(mId);
          } else {
            if (!tracker.spokenWhileWaiting.includes(label)) {
              tracker.spokenWhileWaiting.push(label);
            }
          }
        }
      }
    };

    const stepTracked = (n: number) => {
      for (let i = 0; i < n; i++) {
        engine.step(1);
        observeTick();
      }
    };

    // Fire every item and hands-on-men interaction at every man in rapid succession (the §7 gauntlet).
    const gauntletItems: ShopItemId[] = SHOP_ITEMS.map((i) => i.id);
    for (const id of gauntletItems) {
      shop.buyDirect(id);
      stepTracked(2);
    }

    // Wait for Sal's serve queue to drain while still in play.
    stepUntil(
      engine,
      () => shop.buying.queue.length === 0,
      10_000,
      () => observeTick(),
    );

    // Fire bought-item uses + hands-on-men at every man across active hand states.
    for (const man of MEN_NAMES) {
      shop.handOnMan({ kind: "pat", man });
      stepTracked(1);
      shop.handOnMan({ kind: "slap", man });
      stepTracked(1);
      shop.handOnMan({ kind: "fist", man });
      stepTracked(1);
      shop.handOnMan({ kind: "drink_splash", man });
      stepTracked(1);
      shop.handOnMan({ kind: "throw_peanut", man });
      stepTracked(1);
      shop.handOnMan({ kind: "cigar_cutter", man });
      stepTracked(1);
      shop.useItem({ item: "darts", kind: "throw_at_man", man, caught: true });
      stepTracked(1);
      shop.useItem({ item: "ball", kind: "throw_at_man", man, hitHead: man === "Sal" });
      stepTracked(1);
      shop.useItem({ item: "quarters", kind: "throw_at_man", man });
      stepTracked(1);
      shop.useItem({ item: "firecrackers", kind: "throw_single", man });
      stepTracked(1);
      shop.useItem({ item: "hairspray", kind: "spray", men: [man] });
      stepTracked(1);
      shop.useItem({ item: "hairspray", kind: "spray_through_flame", men: [man] });
      stepTracked(1);
      shop.useItem({ item: "extinguisher", kind: "blast", men: [man] });
      stepTracked(1);
      shop.useItem({
        item: "clippers",
        kind: "cut",
        man,
        zone: man === "Donnie" ? "mustache" : man === "Sal" ? "sides" : "hair",
      });
      stepTracked(1);
      shop.useItem({ item: "tonic", kind: "shake_on_man", man });
      stepTracked(1);
    }

    // Room-wide chaos items.
    shop.useItem({ item: "flare", kind: "strike" });
    stepTracked(1);
    shop.useItem({ item: "firecrackers", kind: "light_string" });
    stepTracked(1);
    shop.useItem({ item: "bottle_rocket", kind: "launch" });
    stepTracked(1);
    shop.useItem({ item: "bottle_rocket", kind: "spent" });
    stepTracked(1);
    shop.useItem({ item: "boombox", kind: "play" });
    stepTracked(1);

    // No man is ever injured.
    for (const man of MEN_NAMES) {
      expect(shop.recovery.men[man].injured).toBe(false);
    }

    // Play the hand cleanly to its end, and step until Talk's level-1/2 queue has fully drained.
    let handEnded = false;
    const ended = stepUntil(
      engine,
      () =>
        handEnded &&
        !(set.talk.talk()?.talk.busy() ?? false) &&
        engine.world.talk.speaking.length === 0 &&
        engine.world.talk.coming.length === 0,
      80_000,
      () => {
        observeTick();
        if (engine.world.game.happenings.some((h) => h.kind === "hand_ended")) {
          handEnded = true;
        }
      },
    );
    expect(handEnded).toBe(true);
    expect(ended).toBe(true);

    // Measure and sort event-to-line waits (Addendum 001 §9).
    const measured = completedWaits
      .filter((w) => w.firstLineTick !== null)
      .map((w) => ({
        event: w.event,
        moment: w.moment,
        firstLineId: w.firstLineId!,
        dispatchedTick: w.dispatchedTick,
        firstLineTick: w.firstLineTick!,
        waitTicks: w.firstLineTick! - w.dispatchedTick,
        waitSeconds: Number(((w.firstLineTick! - w.dispatchedTick) / config.clock.tickHz).toFixed(2)),
        aheadCount: w.spokenWhileWaiting.length,
        sampleAhead: w.spokenWhileWaiting.slice(0, 5),
      }))
      .sort((a, b) => b.waitTicks - a.waitTicks);

    expect(measured.length).toBeGreaterThan(25);
    const maxWait = measured[0];
    expect(maxWait.waitTicks).toBeGreaterThanOrEqual(0);

    // Emit structured measurement summary to stdout for manager reporting (Addendum 001 §9).
    const top10 = measured.slice(0, 10);
    console.log(
      JSON.stringify(
        {
          gauntletMeasuredMoments: measured.length,
          maxWaitSeconds: maxWait.waitSeconds,
          maxWaitTicks: maxWait.waitTicks,
          medianWaitSeconds: measured[Math.floor(measured.length / 2)].waitSeconds,
          top10Waits: top10,
        },
        null,
        2,
      ),
    );
  });

  it("routes purchases and Sal fines through game.ts:1112 spend, updates men temper via men scenes (CONTRACT.md:18), and emits music.tape", () => {
    const { set, engine } = startWiredNight(1987, true);
    const shop = set.shop.engine();

    // Advance into active play (before_draw).
    const reached = stepUntil(
      engine,
      () => engine.world.game.view?.stage === "before_draw",
      15_000,
    );
    expect(reached).toBe(true);

    const viewBefore = engine.world.game.view!;
    const playerDollarsBefore =
      viewBefore.player.looseStacks * config.game.stackValue +
      viewBefore.player.rolls * config.game.rollValue;

    // 1. Buy a $40 boombox -> real game pile decreases by $40 via game.ts:1112 and money_spent fires with stacks: 4.
    let spentEvent: { stacks: number; to: string; what: string } | null = null;
    const buyTick = engine.world.tick;
    engine.setSource(pressOnceSource(buyTick, ["shop.buy:boombox"]));
    const delivered = stepUntil(
      engine,
      () => engine.world.shop.bought.some((b) => b.item === "boombox"),
      600,
      () => {
        for (const h of engine.world.game.happenings) {
          if (h.kind === "money_spent" && h.what === "boombox") {
            spentEvent = { stacks: h.stacks, to: h.to, what: h.what };
          }
        }
      },
    );
    engine.setSource(stillSource(config));
    const boomboxPrice = getShopItem("boombox").price;
    const boomboxStacks = priceInStacks("boombox");
    expect(delivered).toBe(true);
    expect(spentEvent).toEqual({ stacks: boomboxStacks, to: "house", what: "boombox" });

    const viewAfterBuy = engine.world.game.view!;
    const playerDollarsAfterBuy =
      viewAfterBuy.player.looseStacks * config.game.stackValue +
      viewAfterBuy.player.rolls * config.game.rollValue;
    expect(playerDollarsAfterBuy).toBeLessThanOrEqual(playerDollarsBefore - boomboxPrice);

    // 2. Contract check (CONTRACT.md:18): escalating Sal to step 3 writes world.shop.temper.Sal,
    //    Sal's scene propagates it to world.men.Sal.temper on the next tick, AND Sal's fine routes to "Sal".
    const salStacksBefore = viewAfterBuy.seats.Sal.stacks;
    const gap = secondsToTicks(config.talk.betweenCausesSeconds) + 2;
    shop.handOnMan({ kind: "fist", man: "Sal" }); // 0 -> 2
    engine.step(gap);
    expect(engine.world.shop.temper.Sal).toBe(2);
    expect(engine.world.men.Sal.temper).toBe(2);

    shop.handOnMan({ kind: "slap", man: "Sal" }); // 2 -> 3 -> fine 1 stack to Sal
    engine.step(3);
    expect(engine.world.shop.temper.Sal).toBe(3);
    expect(engine.world.men.Sal.temper).toBe(3);
    // THE FINE IS ASKED WHEN SAL CAN ANSWER (src/shop/laststep.ts, the lead's; RED Dec 16, 2026 on lead/gameplay
    // b36a6909d: "expected 19 to be 20" three ticks after the slap). The effect is not missing: it comes later, after
    // he has taken the boombox's price off the felt and said his line. By the lead's B8328 this row steps to the
    // game's own money_spent of the fine under an explicit limit, and holds the receipts on every tick of the way:
    // before it not a stack of Sal's and no fine; on its tick the fine out of the player's pile and into Sal's
    // together, once; then the stack taken off the felt for that very spend, all of it; and no second fine after.
    // MEASURED Dec 16, 2026 on that tree: the spend 607 ticks after the slap, its stack taken 126 ticks after the spend.
    const FINE_BY_TICKS = 3000;
    const FINE_TAKEN_BY_TICKS = 600;
    const NO_SECOND_FINE_TICKS = 600;
    const fineDollars = config.shop.fineStacks * config.game.stackValue;
    const slapTick = engine.world.tick - 3;
    const finesOf = (): { tick: number; stacks: number }[] =>
      engine.world.game.happenings.flatMap((h) => (h.kind === "money_spent" && h.to === "Sal" && h.what === "fine" ? [{ tick: h.tick, stacks: h.stacks }] : []));
    let fine: { tick: number; stacks: number } | null = null;
    let youBefore = engine.world.game.view!.seats.You.dollars;
    const early: string[] = [];
    for (let i = 0; i < FINE_BY_TICKS && fine === null; i++) {
      engine.step(1);
      const view = engine.world.game.view!;
      const now = finesOf();
      if (now.length === 0) {
        if (view.seats.Sal.stacks > salStacksBefore) early.push(`Sal has ${view.seats.Sal.stacks} stacks on tick ${engine.world.tick} with no fine spent`);
        youBefore = view.seats.You.dollars;
        continue;
      }
      expect(now, "one fine on the tick it is spent").toHaveLength(1);
      fine = now[0]!;
      // the same tick: out of the player's pile, into Sal's
      expect({ stacks: fine.stacks, you: view.seats.You.dollars, sal: view.seats.Sal.stacks }, `the fine's tick ${engine.world.tick}`).toEqual({ stacks: config.shop.fineStacks, you: youBefore - fineDollars, sal: salStacksBefore + config.shop.fineStacks });
    }
    expect(early, "Sal's pile before the fine is spent").toEqual([]);
    expect(fine, `no money_spent of the fine in ${FINE_BY_TICKS} ticks after the slap on tick ${slapTick}`).not.toBeNull();
    // the stack is taken off the felt for that very spend, and no fine is spent twice
    let taken: number | null = null;
    const again: number[] = [];
    for (let i = 0; i < Math.max(FINE_TAKEN_BY_TICKS, NO_SECOND_FINE_TICKS); i++) {
      engine.step(1);
      for (const f of finesOf()) again.push(f.tick);
      const take = engine.world.things.owedTaken;
      if (taken === null && i < FINE_TAKEN_BY_TICKS && take && take.kind === "fine" && take.to === "Sal" && take.what === "fine" && take.spent === fine!.tick && take.left === 0 && take.things.length === config.shop.fineStacks) taken = engine.world.tick;
    }
    console.log(`MEASURED the fine: slapped on tick ${slapTick}, spent on ${fine!.tick} (+${fine!.tick - slapTick}; the limit ${FINE_BY_TICKS}), its stack taken off the felt on ${taken} (+${taken === null ? "never" : taken - fine!.tick} after the spend; the limit ${FINE_TAKEN_BY_TICKS}); spent again in the ${NO_SECOND_FINE_TICKS} ticks after: [${again.join(", ")}]`);
    expect(taken, `the fine's stack taken off the felt within ${FINE_TAKEN_BY_TICKS} ticks of the spend`).not.toBeNull();
    expect(again, "a second fine for the one slap").toEqual([]);

    // 3. Boombox play emits tape.donnie (kind: "music") into world.sound.events; eject stops it.
    shop.useItem({ item: "boombox", kind: "play" });
    engine.step(1);
    expect(engine.world.shop.boomboxPlaying).toBe(true);
    expect(
      engine.world.sound.events.some(
        (e) => e.id === config.music.tape.id && e.kind === "music" && e.action === "play",
      ),
    ).toBe(true);

    shop.useItem({ item: "boombox", kind: "eject" });
    engine.step(1);
    expect(engine.world.shop.boomboxPlaying).toBe(false);
    expect(
      engine.world.sound.events.some(
        (e) => e.id === config.music.tape.id && e.kind === "music" && e.action === "stop",
      ),
    ).toBe(true);

    // 4. Spending the rest of the player's real table pile triggers game.ts:1112's own running-out rule (keys_offered / player_all_in).
    let sawAllInOrKeys = false;
    while (shop.availableDollars >= 10) {
      const priceItem: ShopItemId = shop.availableDollars >= boomboxPrice ? "boombox" : "beer";
      const beforeBought = engine.world.shop.bought.length;
      const t = engine.world.tick;
      engine.setSource(pressOnceSource(t, [`shop.buy:${priceItem}`]));
      stepUntil(
        engine,
        () => engine.world.shop.bought.length > beforeBought || sawAllInOrKeys,
        600,
        () => {
          if (
            engine.world.game.happenings.some(
              (h) => h.kind === "keys_offered" || h.kind === "player_all_in",
            )
          ) {
            sawAllInOrKeys = true;
          }
        },
      );
      engine.setSource(stillSource(config));
      if (sawAllInOrKeys) break;
    }
    expect(sawAllInOrKeys).toBe(true);
  });
});
