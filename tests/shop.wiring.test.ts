// Phase 6 Pass 2a integration test: live System + Talk wiring, Section 7 gauntlet,
// alwaysComeBack hand/pot safety, salBald()/donnieMustacheWhole() Talk condition wiring,
// and Addendum 001 §9 event-to-line wait measurement.
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine, stillSource } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { SYSTEM_ORDER, stillInputs, type InputSource, type SpokenLine } from "../src/core/world";
import { MOMENT } from "../src/talk/data";
import {
  MEN_NAMES,
  SHOP_ITEMS,
  getShopItem,
  priceInStacks,
  secondsToTicks,
  type ItemUseAction,
  type ShopItemId,
} from "../src/shop";
import { SERVE_HAND_COMES_TICKS, SERVE_STEP_HOLD_MOST_TICKS } from "../src/shop/buying";
import { computeServeGate } from "../src/shop/system";
import { FINE, TAKE_ACTION } from "../src/scenes/sal/built/fine";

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

// THE PRICE BEFORE THE REACH, READ BY ITS STAGES (the lead's B9264, B9325 and B9722, Dec 16, 2026). An order is
// asked for its price, Sal's hand takes the stacks that lie, and only then does he reach under and slide. The rows
// below gave one window from the press to the thing (pay at the serve); they now read each stage against its own
// number, none moved: the price spent once and before the reach, every tick from the spend to the reach kept by a
// cause the gate names (src/shop/system.ts computeServeGate; the tick of the spend and the tick before the reach
// are the two the gate has no word for: the table writes the price's row on the tick after the spend, and the
// reach begins on the tick after the last cause), no price row of his left on the tick the reach begins, and the
// reach and the slide their own length plus the ticks the shop itself counted as held for a dated step of the
// game's (`stepHeldTicks`, SERVE_STEP_HOLD_MOST_TICKS at the most; src/shop/buying.ts).
const SERVED_BY_TICKS = 5_400;
const priceStagesOf = (engine: ReturnType<typeof createEngine>, shop: { buying: { queue: readonly object[] } }, item: ShopItemId) => {
  const seen = { spent: [] as number[], reach: -1, slide: -1, bought: -1, unkept: [] as number[], causes: {} as Record<string, number>, owedAtReach: [] as string[], handAway: 0, stepHeld: 0, takes: [] as number[], takeTicks: 0, lineTicks: 0, dealTicks: 0, otherTicks: [] as number[] };
  const tick = (): void => {
    const w = engine.world;
    const now = w.tick;
    for (const h of w.game.happenings) if (h.kind === "money_spent" && h.what === item) seen.spent.push(now);
    const o = (shop.buying.queue as readonly { itemId: string; phase: string; paid?: boolean; uid: string; stepHeldTicks?: number }[]).find((q) => q.itemId === item);
    const gate = computeServeGate(w);
    if (o?.phase === "reaching_under") {
      if (seen.reach < 0) {
        seen.reach = now;
        seen.owedAtReach = (w.things.owed ?? []).filter((r) => r.hand === "Sal" && r.kind === "purchase" && r.stacks > 0).map((r) => `${r.what}: ${r.stacks}`);
      }
      if (gate.salServes !== undefined && gate.salServes !== o.uid) seen.handAway += 1;
      seen.stepHeld = o.stepHeldTicks ?? 0;
    }
    if (seen.slide < 0 && o?.phase === "sliding") seen.slide = now;
    if (seen.bought < 0 && w.shop.bought.some((b) => b.item === item)) seen.bought = now;
    // THE COLLECTION, READ FROM THE MEN AND THE TALK ALONE (B9737): not one word of the gate's. From the spend to the
    // reach each tick is his take of a price (his own action, src/scenes/sal/built/fine.ts), or a level 1 line
    // spoken outside it, or his deal outside both, or none of the three.
    if (seen.spent.length > 0 && seen.reach < 0) {
      const sal = w.men.Sal;
      const taking = sal.action === TAKE_ACTION && sal.args[0] === "purchase" && now < sal.actionUntil;
      if (taking) { seen.takeTicks += 1; if (!seen.takes.includes(sal.actionSince)) seen.takes.push(sal.actionSince); }
      else if (w.talk.speaking.some((l) => l.momentId !== null && MOMENT.get(l.momentId)?.level === 1)) seen.lineTicks += 1;
      else if (sal.action === "deal" || w.game.view?.stage === "deal") seen.dealTicks += 1;
      else seen.otherTicks.push(now);
    }
    if (o?.phase === "taking_payment" && o.paid === true) {
      const cause = gate.handTakes?.priceOwed ? "a stack of the price not yet his" : gate.handTakes?.busy ? "his hand in a take or a break" : gate.salTakesMoney ? "money owed him lies free" : gate.tableWaitsOnSal ? "the table waits on him" : gate.salDealing ? "he deals" : gate.level1TalkActive ? "a level 1 line" : null;
      if (cause) seen.causes[cause] = (seen.causes[cause] ?? 0) + 1;
      else seen.unkept.push(now);
    }
  };
  return { seen, tick };
};

// THE COLLECTION'S OWN LIMIT (the lead's B9737), independent of the gate: from the spend to the reach, less the
// ticks of a level 1 line and of his deal outside the take (on neither does he begin a thing), one whole take of
// his (FINE.ticks, the men's) and no more than COLLECT_OUTSIDE_TAKE_MOST_TICKS besides: his body begins the take
// within 4 ticks of the price's row and the table's step is waited 4 ticks after it (src/shop/system.ts
// SAL_BODY_FOLLOWS_TICKS, not exported: STATED there), and the spend's tick and the tick before the reach.
// MEASURED on 77d37fbc8: the boombox 308 (the take 300, 8 besides), the clippers 572 (the take 300, a line 270, 2).
const COLLECT_OUTSIDE_TAKE_MOST_TICKS = 2 * 4 + 2;
const COLLECTED_BY_TICKS = FINE.ticks + COLLECT_OUTSIDE_TAKE_MOST_TICKS;
const expectCollected = (seen: ReturnType<typeof priceStagesOf>["seen"], what: string): void => {
  expect(seen.takes, `${what}: one take of his for the price`).toHaveLength(1);
  expect(seen.takeTicks, `${what}: the take is one whole take`).toBe(FINE.ticks);
  expect(seen.otherTicks.length, `${what}: ticks from the spend to the reach in no take, no level 1 line and no deal (${seen.otherTicks.join(",")})`).toBeLessThanOrEqual(COLLECT_OUTSIDE_TAKE_MOST_TICKS);
  expect(seen.reach - seen.spent[0]! - seen.lineTicks - seen.dealTicks, `${what}: from the spend to the reach, a level 1 line (${seen.lineTicks}) and his deal (${seen.dealTicks}) apart`).toBeLessThanOrEqual(COLLECTED_BY_TICKS);
};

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
    const saidBeforeTheUses: SpokenLine[] = [];
    for (const item of SHOP_ITEMS) {
      const beforeCount = engine.world.shop.bought.length;
      const buyTick = engine.world.tick;
      engine.setSource(pressOnceSource(buyTick, [`shop.buy:${item.id}`]));
      const delivered = stepUntil(
        engine,
        () => engine.world.shop.bought.length > beforeCount,
        2_000,
        () => saidBeforeTheUses.push(...engine.world.talk.started),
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
      // Two ticks as before, read one at a time: world.talk.started holds one tick's lines.
      for (let i = 0; i < 2; i++) {
        engine.step(1);
        startedLines.push(...engine.world.talk.started);
      }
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
    // B369 ITSELF, NOT THE TICK THE USES FELL ON (RED Dec 16, 2026 on lead/gameplay d436a9f3: "expected true to be
    // false"). This row asked that the first line to start after the uses answer a use. MEASURED on that tree: the
    // 18th thing was down with the exchange on the clippers (G5.m01) half said: G5.01 from 15910 to 16130, G5.02
    // started on 16142, the tick the first use was given, and the first answer (H1.12, set off 16143) started on
    // 16398, the tick G5.02 ended. No rule was broken: "No line that is being said is stopped by this"
    // (src/talk/triggers.ts). By the lead's B8584 and B8593 the rule is asked as it is written:
    //   (a) the first line that BEGINS a moment after the uses answers a use, not a buy;
    //   (b) from the tick that answer is set off to the tick it starts, no moment of a buy begins;
    //   (c) once it has started, an exchange on a buy that had begun before it says no further line;
    //   (d) what begins between its set-off and its start is of level 1 (the engine's order), goes on an exchange
    //       begun before, or answers a use itself.
    const eventsOf = (moment: string | null) => set.shop.dispatchedEvents().filter((e) => e.moment === moment).map((e) => e.event);
    const answersAUse = (l: SpokenLine): boolean => eventsOf(l.momentId).some((e) => e.startsWith("use.") || e.startsWith("hands."));
    const onABuy = (l: SpokenLine): boolean => eventsOf(l.momentId).length > 0 && eventsOf(l.momentId).every((e) => e.startsWith("buy."));
    const begunBefore = new Set(saidBeforeTheUses.map((l) => l.momentId));
    const begins: SpokenLine[] = [];
    for (const l of ofTheShop) if (!begunBefore.has(l.momentId) && !begins.some((b) => b.momentId === l.momentId)) begins.push(l);
    const say = (l: SpokenLine): string => `${l.lineId} (${l.momentId}, ${eventsOf(l.momentId).join(" ")}) set off ${l.setOffTick}, started ${l.startTick}`;
    expect(begins.length, "moments of the shop begun after the uses").toBeGreaterThan(0);
    // (a)
    expect(answersAUse(begins[0]) && !onABuy(begins[0]), `the first moment begun after the uses: ${say(begins[0])}`).toBe(true);
    const answer = begins[0];
    expect(typeof answer.setOffTick, "the answer's own set-off tick").toBe("number");
    // (b)
    expect(begins.filter((l) => onABuy(l) && l.startTick >= answer.setOffTick! && l.startTick < answer.startTick).map(say), "moments of a buy begun while the answer waited").toEqual([]);
    // (c)
    const buysBegunBefore = new Set([...saidBeforeTheUses, ...startedLines.filter((l) => l.startTick < answer.startTick)].filter(onABuy).map((l) => l.momentId));
    expect(startedLines.filter((l) => l.startTick >= answer.startTick && l !== answer && buysBegunBefore.has(l.momentId)).map(say), "lines of an exchange on a buy said after the answer started").toEqual([]);
    // (d)
    const before = [...saidBeforeTheUses, ...startedLines].filter((l) => l !== answer && l.startTick <= answer.setOffTick!);
    const floorFreeBy = Math.max(answer.setOffTick!, ...before.map((l) => l.cutTick ?? l.endTick));
    const between = [...saidBeforeTheUses, ...startedLines].filter((l) => l !== answer && l.startTick > answer.setOffTick! && l.startTick < answer.startTick);
    console.log(`MEASURED B369 after the 18 uses: the first moment begun is ${say(answer)}; the last line begun before its set-off ended on ${floorFreeBy}; begun between: ${between.map(say).join("; ") || "none"}`);
    expect(between.filter((l) => !begunBefore.has(l.momentId) && !answersAUse(l) && !(l.momentId !== null && MOMENT.get(l.momentId)?.level === 1)).map(say), "moments begun between the answer's set-off and its start that are not of level 1 and answer no use").toEqual([]);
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
    // The row stepped 400 ticks from the press and read the event inside them (pay at the serve). With the price
    // before the reach the event is raised when the thing is his, after the price is taken: MEASURED on 77d37fbc8,
    // pressed 4485, spent 4487, the reach 5059, the slide 5320, bought and buy.clippers raised 5399 (914 ticks).
    // The row's 400 ticks are now listened AFTER the event, so the line it forbids is heard for where it would come.
    const clip = priceStagesOf(engine, shop, "clippers");
    const clipServed = stepUntil(engine, () => clip.seen.bought >= 0, SERVED_BY_TICKS, () => {
      linesAfterClipBuy.push(...engine.world.talk.started);
      clip.tick();
    });
    const clipEventSeen = set.shop.dispatchedEvents().some((e) => e.event === "buy.clippers");
    for (let i = 0; i < 400; i++) {
      engine.step(1);
      linesAfterClipBuy.push(...engine.world.talk.started);
    }
    engine.setSource(stillSource(config));
    console.log(`MEASURED the clippers pressed on tick ${clipBuyTick}: spent on ${clip.seen.spent.join(",")}, the reach ${clip.seen.reach}, the slide ${clip.seen.slide}, bought ${clip.seen.bought} (+${clip.seen.bought - clipBuyTick}); from the spend to the reach kept by ${JSON.stringify(clip.seen.causes)}, ticks with no cause ${clip.seen.unkept.join(",")}; his hand away ${clip.seen.handAway} ticks of the reach, held for a dated step ${clip.seen.stepHeld}. The collection read from the men and the talk alone: ${clip.seen.reach - clip.seen.spent[0]!} ticks from the spend to the reach, ${clip.seen.takes.length} take(s) begun on ${clip.seen.takes.join(",")} of ${clip.seen.takeTicks} ticks, a level 1 line outside it ${clip.seen.lineTicks}, his deal outside both ${clip.seen.dealTicks}, none of the three on ${clip.seen.otherTicks.join(",")}. The old comparison: from the spend to bought ${clip.seen.bought - clip.seen.spent[0]!} ticks against 228 (the reach and the slide).`);
    expect(clipServed, `the clippers served within ${SERVED_BY_TICKS} ticks of the press`).toBe(true);
    expect(clip.seen.spent, "the price is spent once").toHaveLength(1);
    expect(clip.seen.spent[0], "the price before the reach").toBeLessThan(clip.seen.reach);
    expect(clip.seen.owedAtReach, "no stack of a price is left to take on the tick the reach begins").toEqual([]);
    expect(clip.seen.unkept, "no idle tick from the spend to the reach: the spend's own tick and the tick before the reach alone have no cause").toEqual([clip.seen.spent[0], clip.seen.reach - 1]);
    expectCollected(clip.seen, "the clippers");
    expect(clipEventSeen, "buy.clippers is raised by the tick the thing is his").toBe(true);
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
    // THE PRESS IS IN HIS DEAL (RED Dec 16, 2026 on lead/gameplay d436a9f3: "expected false to be true", the thing
    // in bought 618 ticks after the press against the 600 this row stepped). The effect is not missing: the first
    // tick of before_draw is the tick the game dealt, and his body deals and looks at his cards after it
    // (kit/13-SHOP.md, section 4: "never while he is dealing"). By the lead's B8584 and B8593 the press stays where
    // it was and the one budget is three, each under its own limit and read on every tick: his body's busy time,
    // the serve's beginning after it, the reach and the slide. MEASURED on that tree with the fair guard: his body
    // free 382 ticks after the press, the serve begun on that tick, spent the next, in bought 228 after the spend.
    const HIS_BODY_FREE_BY_TICKS = 400;
    const SERVE_BEGINS_BY_TICKS = 4;
    const REACH_AND_SLIDE_TICKS = secondsToTicks(config.shop.reachUnderSeconds) + secondsToTicks(config.shop.slideAcrossSeconds);
    const spends: { tick: number; stacks: number; to: string; what: string }[] = [];
    const buyTick = engine.world.tick;
    engine.setSource(pressOnceSource(buyTick, ["shop.buy:boombox"]));
    const salBusy = (): boolean => {
      const sal = engine.world.men.Sal;
      return sal.action === "deal" || (sal.busyUntil !== null && engine.world.tick < sal.busyUntil);
    };
    let freeTick: number | null = null;
    let seenBusy = false;
    let serveTick: number | null = null;
    const servedInHisBusy: string[] = [];
    const price = priceStagesOf(engine, shop, "boombox");
    const delivered = stepUntil(
      engine,
      () => engine.world.shop.bought.some((b) => b.item === "boombox"),
      // The loop's end is the shop's own bound for a served order (5,400 ticks), not a new one: each stage is read
      // against its own number below. Before (pay at the serve) the one window was the three limits and a tick.
      SERVED_BY_TICKS,
      () => {
        const now = engine.world.tick;
        for (const h of engine.world.game.happenings) {
          if (h.kind === "money_spent" && h.what === "boombox") spends.push({ tick: now, stacks: h.stacks, to: h.to, what: h.what });
        }
        const order = shop.buying.queue.find((o) => o.itemId === "boombox");
        const begun = order !== undefined && order.phase !== "queued" && order.phase !== "waiting";
        // His body begins the deal the game ordered a few ticks after the step (MEASURED: the press on 3882, his
        // deal from 3884): it is free on the first tick it is not busy after it was, or was never busy at all.
        if (freeTick === null && salBusy()) {
          seenBusy = true;
          if (begun || spends.length > 0) servedInHisBusy.push(`tick ${now}: ${order?.phase}, ${spends.length} spent, his action "${engine.world.men.Sal.action}"`);
        } else if (freeTick === null && (seenBusy || now - buyTick > SERVE_BEGINS_BY_TICKS)) freeTick = now;
        if (serveTick === null && begun) serveTick = now;
        price.tick();
      },
    );
    engine.setSource(stillSource(config));
    const boomboxPrice = getShopItem("boombox").price;
    const boomboxStacks = priceInStacks("boombox");
    const boughtTick = engine.world.tick;
    console.log(`MEASURED the boombox pressed in his deal on tick ${buyTick}: his body free on ${freeTick} (+${freeTick === null ? "never" : freeTick - buyTick}; the limit ${HIS_BODY_FREE_BY_TICKS}), the serve begun on ${serveTick} (+${serveTick === null || freeTick === null ? "never" : serveTick - freeTick}; the limit ${SERVE_BEGINS_BY_TICKS}), spent on ${spends.map((x) => x.tick).join(", ")}, in bought on ${boughtTick} (+${spends[0] ? boughtTick - spends[0].tick : "never"} after the spend; the limit ${REACH_AND_SLIDE_TICKS})`);
    expect(servedInHisBusy, "a serve begun or a price spent with his body in the deal or his look").toEqual([]);
    expect(freeTick, `his body free within ${HIS_BODY_FREE_BY_TICKS} ticks of the press on tick ${buyTick}`).not.toBeNull();
    expect(freeTick! - buyTick).toBeLessThanOrEqual(HIS_BODY_FREE_BY_TICKS);
    expect(serveTick, "the serve begun").not.toBeNull();
    expect(serveTick! - freeTick!, "the serve begins after his body is free").toBeLessThanOrEqual(SERVE_BEGINS_BY_TICKS);
    expect(delivered).toBe(true);
    expect(spends.map(({ stacks, to, what }) => ({ stacks, to, what })), "the price is spent once").toEqual([{ stacks: boomboxStacks, to: "house", what: "boombox" }]);
    // THE PRICE BEFORE THE REACH (B9264): the row read "the reach and the slide after the spend" in 228 ticks, when
    // the spend was the reach's first tick. MEASURED on 77d37fbc8: spent 4265, the reach 4573 (his hand takes the
    // five stacks in between: 123 ticks a stack of the price not yet his, 179 his hand in the take, 4 the table
    // waiting on him), the slide 4757 (the reach's 149 and 35 held for a dated step of the game's), bought 4836.
    // The same 228 are read from the reach, with the ticks the shop itself counted as held; nothing else is added.
    const seen = price.seen;
    console.log(`MEASURED the boombox's price: spent on ${seen.spent.join(",")}, the reach ${seen.reach}, the slide ${seen.slide}, bought ${seen.bought}; from the spend to the reach kept by ${JSON.stringify(seen.causes)}, ticks with no cause ${seen.unkept.join(",")}; his hand away ${seen.handAway} ticks of the reach, held for a dated step ${seen.stepHeld}. The collection read from the men and the talk alone: ${seen.reach - seen.spent[0]!} ticks from the spend to the reach, ${seen.takes.length} take(s) begun on ${seen.takes.join(",")} of ${seen.takeTicks} ticks, a level 1 line outside it ${seen.lineTicks}, his deal outside both ${seen.dealTicks}, none of the three on ${seen.otherTicks.join(",")}. The old comparison: from the spend to bought ${boughtTick - seen.spent[0]!} ticks against ${REACH_AND_SLIDE_TICKS} (the reach and the slide).`);
    expect(spends[0]!.tick, "the price is spent on the tick after the serve begins").toBe(serveTick! + 1);
    expect(seen.spent, "the spend seen by the stages is that one").toEqual([spends[0]!.tick]);
    expect(seen.spent[0], "the price before the reach").toBeLessThan(seen.reach);
    expect(seen.owedAtReach, "no stack of a price is left to take on the tick the reach begins").toEqual([]);
    expect(seen.unkept, "no idle tick from the spend to the reach: the spend's own tick and the tick before the reach alone have no cause").toEqual([seen.spent[0], seen.reach - 1]);
    expectCollected(seen, "the boombox");
    expect(seen.handAway, "his hand comes to the order inside the ticks the reach allows it").toBeLessThanOrEqual(SERVE_HAND_COMES_TICKS);
    expect(seen.stepHeld, "the ticks held for a dated step of the game's, counted by the shop").toBeLessThanOrEqual(SERVE_STEP_HOLD_MOST_TICKS);
    expect(boughtTick - seen.reach - seen.stepHeld, "the reach and the slide, the counted hold apart").toBe(REACH_AND_SLIDE_TICKS);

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
    // Sal's pile is read on the tick before, as the player's is (RED Dec 16, 2026 on lead/gameplay d436a9f3 with
    // the fair guard: "expected { stacks: 1, you: 120, sal: 19 } to deeply equal { ..., sal: 20 }"). The fine was
    // not lost: MEASURED his own call of 1 stack on tick 5537 (19 to 18), the fine on 5538 (18 to 19, the player's
    // 130 to 120). His pile may fall by his own moves on the way; it rises only by the game's own paying
    // (GAME_PAYS), never by a fine not yet spent.
    const GAME_PAYS: readonly string[] = ["pot_pushed", "pot_ended", "stacks_returned", "man_tops_up"];
    let salBefore = engine.world.game.view!.seats.Sal.stacks;
    expect(salBefore, "Sal's pile on the slap is his pile after the buy").toBe(salStacksBefore);
    const early: string[] = [];
    for (let i = 0; i < FINE_BY_TICKS && fine === null; i++) {
      engine.step(1);
      const view = engine.world.game.view!;
      const now = finesOf();
      if (now.length === 0) {
        if (view.seats.Sal.stacks > salBefore && !engine.world.game.happenings.some((h) => GAME_PAYS.includes(h.kind))) early.push(`Sal has ${view.seats.Sal.stacks} stacks on tick ${engine.world.tick}, ${salBefore} the tick before, with no fine spent and nothing paid by the game`);
        youBefore = view.seats.You.dollars;
        salBefore = view.seats.Sal.stacks;
        continue;
      }
      expect(now, "one fine on the tick it is spent").toHaveLength(1);
      fine = now[0]!;
      // the same tick: out of the player's pile, into Sal's
      expect({ stacks: fine.stacks, you: view.seats.You.dollars, sal: view.seats.Sal.stacks }, `the fine's tick ${engine.world.tick}`).toEqual({ stacks: config.shop.fineStacks, you: youBefore - fineDollars, sal: salBefore + config.shop.fineStacks });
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
    // THE LAST PRICES ARE SPENT AFTER THE PRESSES (RED Dec 16, 2026 on lead/gameplay d436a9f3 with the fair guard:
    // "expected false to be true"). The effect is not missing: Sal serves between the game's steps, so a thing
    // pressed in the draw is not down inside the 600 ticks this loop steps, the next press finds the pile already
    // promised (the card's dollars 0) and the loop ends with two orders in line and not a price of theirs spent.
    // MEASURED: the loop over on tick 8129 with 20 dollars in the pile, spent on 8189 and 9208, hand_ended 9921,
    // keys_offered on 10041. By the lead's B8584 and B8593 the 600 of each press stays, and the row steps on to the
    // game's own rule under an explicit limit with the receipts of the way: every press of this part is spent
    // once, for its own price, none is refused, and the pile is never under 0 and is 0 when the game says so.
    const RUNNING_OUT_BY_TICKS = 3000;
    const pileBefore = engine.world.game.view!.seats.You.dollars;
    const pressed: ShopItemId[] = [];
    const spentAfter: { tick: number; what: string; stacks: number }[] = [];
    const refused: number[] = [];
    let under = 0;
    let sawAllInOrKeys = false;
    const seeTheGame = (): void => {
      for (const h of engine.world.game.happenings) {
        if (h.kind === "keys_offered" || h.kind === "player_all_in") sawAllInOrKeys = true;
        if (h.kind === "money_spent" && h.to === "house") spentAfter.push({ tick: engine.world.tick, what: h.what, stacks: h.stacks });
        if (h.kind === "move_refused" && h.tried === "spend") refused.push(engine.world.tick);
      }
      if (engine.world.game.view!.seats.You.dollars < 0) under += 1;
    };
    while (shop.availableDollars >= 10) {
      const priceItem: ShopItemId = shop.availableDollars >= boomboxPrice ? "boombox" : "beer";
      const beforeBought = engine.world.shop.bought.length;
      const t = engine.world.tick;
      engine.setSource(pressOnceSource(t, [`shop.buy:${priceItem}`]));
      pressed.push(priceItem);
      stepUntil(
        engine,
        () => engine.world.shop.bought.length > beforeBought || sawAllInOrKeys,
        600,
        seeTheGame,
      );
      engine.setSource(stillSource(config));
      if (sawAllInOrKeys) break;
    }
    const loopOver = engine.world.tick;
    const inLine = shop.buying.queue.filter((o) => !o.paid).length;
    stepUntil(engine, () => sawAllInOrKeys, RUNNING_OUT_BY_TICKS, seeTheGame);
    console.log(`MEASURED the pile spent out: ${pileBefore} dollars before, pressed ${pressed.join(", ")}; the presses over on tick ${loopOver} with ${inLine} not yet paid; spent ${spentAfter.map((x) => `${x.what} ${x.stacks} on ${x.tick}`).join(", ")}; the game's keys or all-in on tick ${engine.world.tick} (+${engine.world.tick - loopOver} after the presses; the limit ${RUNNING_OUT_BY_TICKS}); the pile ${engine.world.game.view!.seats.You.dollars}`);
    expect(refused, "spends of the shop refused by the game").toEqual([]);
    expect(under, "ticks with the player's pile under 0").toBe(0);
    expect(spentAfter.map((x) => `${x.what} ${x.stacks}`), "every press of this part spent once, for its own price, in the order pressed").toEqual(pressed.map((id) => `${id} ${priceInStacks(id)}`));
    expect(spentAfter.reduce((a, x) => a + x.stacks * config.game.stackValue, 0), "the dollars spent in this part").toBeLessThanOrEqual(pileBefore);
    expect(sawAllInOrKeys).toBe(true);
  });
});
