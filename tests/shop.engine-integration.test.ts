// Pass 24 — 2-Night Full-Engine Shop Integration, Bankroll/Pot Coupling & Spatial Audio Bounds Audit.
// Exercises Shop end-to-end through the real createEngine / makeSystems stack alongside Poker, Table,
// Room, Hands, Talk, and Sound across two full multi-hand nights.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type InputSource, type SoundEvent } from "../src/core/world";
import { shell as roomShell } from "../src/scenes/room/index";
import { moneyOf } from "../src/scenes/table/money";
import {
  nonPotDollars,
  priceInStacks,
  SHOP_CATEGORIES,
  SHOP_ITEM_BY_ID,
  type ShopCategory,
  type ShopItemId,
} from "../src/shop";

// Set the bankroll once, where the table, the hands and the game all read it.
// A game-only numbers override left the shipped 15 stacks and one roll on
// the felt, so the second night could pay on paper without any roll to break.
const withCash = (startStacks: number, startRolls: number) => ({
  ...config,
  game: {
    ...config.game, startStacks, startRolls,
    startMoney: startStacks * config.game.stackValue + startRolls * config.game.rollValue,
  },
});

const assertInRoomSpatialAudio = (ev: SoundEvent, label: string): void => {
  expect(ev.at, `${label} (${ev.id} / ${ev.source}) must carry spatial coordinates`).not.toBeNull();
  const [x, y, z] = ev.at!;
  expect(Number.isFinite(x), `${label} (${ev.id}) x must be finite`).toBe(true);
  expect(Number.isFinite(y), `${label} (${ev.id}) y must be finite`).toBe(true);
  expect(Number.isFinite(z), `${label} (${ev.id}) z must be finite`).toBe(true);
  expect(x, `${label} (${ev.id}) x within roomShell`).toBeGreaterThanOrEqual(roomShell.xLeft);
  expect(x, `${label} (${ev.id}) x within roomShell`).toBeLessThanOrEqual(roomShell.xRight);
  expect(y, `${label} (${ev.id}) y within roomShell`).toBeGreaterThanOrEqual(0);
  expect(y, `${label} (${ev.id}) y within roomShell`).toBeLessThanOrEqual(roomShell.ceiling);
  expect(z, `${label} (${ev.id}) z within roomShell`).toBeGreaterThanOrEqual(roomShell.zBack);
  expect(z, `${label} (${ev.id}) z within roomShell`).toBeLessThanOrEqual(roomShell.zOutside);
  expect(Number.isFinite(ev.gain), `${label} (${ev.id}) gain must be finite`).toBe(true);
  expect(ev.gain, `${label} (${ev.id}) gain in (0, 1]`).toBeGreaterThan(0);
  expect(ev.gain, `${label} (${ev.id}) gain in (0, 1]`).toBeLessThanOrEqual(1);
  expect(Number.isFinite(ev.rate), `${label} (${ev.id}) rate must be finite`).toBe(true);
  expect(ev.rate, `${label} (${ev.id}) rate in (0, 4]`).toBeGreaterThan(0);
  expect(ev.rate, `${label} (${ev.id}) rate in (0, 4]`).toBeLessThanOrEqual(4);
};

interface ScheduledBuy {
  readonly hand: number;
  readonly when: "between_hands" | "mid_hand";
  readonly item: ShopItemId;
}

const NIGHT_PLANS: readonly (readonly ScheduledBuy[])[] = [
  // Night 1: buys from all 3 tabs ("Buy it again", "Fun and games", "Bad ideas") both between hands & mid-hand
  [
    { hand: 1, when: "mid_hand", item: "beer" }, // Buy it again (drink)
    { hand: 1, when: "mid_hand", item: "boombox" }, // Fun and games (gag / radio mute)
    { hand: 2, when: "between_hands", item: "lighter" }, // Buy it again (smokes/flame)
    { hand: 2, when: "mid_hand", item: "extinguisher" }, // Bad ideas (two-act lifecycle)
    { hand: 3, when: "between_hands", item: "darts" }, // Fun and games
    { hand: 3, when: "mid_hand", item: "clippers" }, // Bad ideas
  ],
  // Night 2: second full night exercising fresh state + remaining items from all 3 tabs
  [
    { hand: 1, when: "mid_hand", item: "whiskey_bottle" }, // Buy it again (drink)
    { hand: 1, when: "mid_hand", item: "camera" }, // Fun and games
    { hand: 2, when: "between_hands", item: "hairspray" }, // Bad ideas
    { hand: 2, when: "mid_hand", item: "flare" }, // Bad ideas
    { hand: 3, when: "between_hands", item: "ball" }, // Fun and games
    { hand: 3, when: "mid_hand", item: "tonic" }, // Bad ideas
  ],
];

interface NightRunSnapshot {
  readonly seed: number;
  readonly ticks: number;
  readonly handsCompleted: number;
  readonly boughtItems: readonly ShopItemId[];
  readonly boughtCategories: readonly ShopCategory[];
  readonly betweenHandBuys: number;
  readonly midHandBuys: number;
  readonly shopSoundCount: number;
  readonly radioMutedByBoombox: boolean;
  readonly radioResumedAfterBoombox: boolean;
  readonly extinguisherLifecycleVerified: boolean;
  readonly gagDrinkCigarVerified: boolean;
  readonly shopSliceJson: string;
  readonly shopMemoryJson: string;
  readonly bankrollJson: string;
  readonly paymentLogJson: string;
  readonly soundLogJson: string;
}

const runTwoNightFullEnginePlaythrough = (
  seeds: readonly [number, number],
): readonly [NightRunSnapshot, NightRunSnapshot] => {
  const snapshots: NightRunSnapshot[] = [];

  for (let nightIdx = 0; nightIdx < 2; nightIdx++) {
    const seed = seeds[nightIdx];
    const config = withCash(10, 8);
    const set = makeSystems({ config });

    const pendingPresses: string[] = [];
    const scriptedSource: InputSource = {
      name: "scripted",
      at: (tick) => {
        const base = stillInputs(tick, config);
        if (pendingPresses.length === 0) return base;
        return { ...base, presses: pendingPresses.splice(0, pendingPresses.length) };
      },
    };

    const engine = createEngine({
      seed,
      mode: "autopilot",
      preset: "night.first",
      config,
      systems: set.systems,
      autoplay: true,
      source: scriptedSource,
    });

    const shopEngine = set.shop.engine();
    const plan = NIGHT_PLANS[nightIdx];
    const mine = moneyOf(engine.world.things, "You");
    expect(mine.filter(t => t.kind === "stack")).toHaveLength(config.game.startStacks);
    expect(mine.filter(t => t.kind === "roll")).toHaveLength(config.game.startRolls);
    const takes = new Map<string, string[]>();
    const charges = new Map<string, number>();
    const paymentLog: string[] = [];
    let lastBreak = -1;
    let brokeForTonic = false;
    let lastTake = -1;
    const firedPlan = new Set<number>();
    const shopSoundsRecorded: SoundEvent[] = [];

    let handsCompleted = 0;
    let betweenHandBuys = 0;
    let midHandBuys = 0;
    let leaveSent = false;

    // Active-effect verification flags
    let boomboxStarted = false;
    let boomboxStartedTick = -1;
    let radioMutedByBoombox = false;
    let boomboxStopped = false;
    let radioResumedAfterBoombox = false;
    let extinguisherPhase = 0; // 0 = idle, 1 = pin pulled, 2 = squeezed, 3 = released
    let gagDrinkCigarVerified = false;
    let effectsDone = false;

    const maxTicks = 70_000;
    let totalTicks = 0;

    for (let t = 0; t < maxTicks && !engine.world.game.over; t++) {
      const viewBefore = engine.world.game.view;
      const potBefore = viewBefore?.potDollars ?? 0;

      if (viewBefore && !viewBefore.nightOver) {
        // Schedule purchases across all 3 tabs both between hands and mid-hand
        for (let i = 0; i < plan.length; i++) {
          if (firedPlan.has(i)) continue;
          const step = plan[i];
          const isBetweenHands = viewBefore.stage === "none" && viewBefore.handNumber >= step.hand - 1;
          const isMidHand =
            viewBefore.handNumber === step.hand &&
            viewBefore.stage !== "none" &&
            viewBefore.stage !== "showdown" &&
            viewBefore.potDollars > 0;

          if ((step.when === "between_hands" && isBetweenHands) || (step.when === "mid_hand" && isMidHand)) {
            const cost = priceInStacks(step.item, config) * config.game.stackValue;
            if (shopEngine.availableDollars >= cost) {
              firedPlan.add(i);
              const cat = SHOP_ITEM_BY_ID.get(step.item)!.category;
              pendingPresses.push("shop.card.pick");
              pendingPresses.push(`shop.category:${cat}`);
              pendingPresses.push(`shop.buy:${step.item}`);
              if (step.when === "between_hands") betweenHandBuys += 1;
              else midHandBuys += 1;
            }
          }
        }

        // Exercise live active effects on Night 1 & Night 2 once the radio is playing
        if (!boomboxStarted && engine.world.room.radio.pieceId !== null && t > 20) {
          boomboxStarted = true;
          boomboxStartedTick = engine.world.tick;
          shopEngine.useItem({ item: "boombox", kind: "play" });
        } else if (boomboxStarted && !boomboxStopped) {
          if (engine.world.shop.boomboxPlaying && engine.world.room.radio.pieceId === null) {
            radioMutedByBoombox = true;
          }
          if (radioMutedByBoombox && engine.world.tick - boomboxStartedTick >= 20) {
            boomboxStopped = true;
            shopEngine.useItem({ item: "boombox", kind: "eject" });
          }
        } else if (boomboxStopped && !radioResumedAfterBoombox) {
          if (!engine.world.shop.boomboxPlaying && engine.world.room.radio.pieceId !== null) {
            radioResumedAfterBoombox = true;
          }
        }

        // Two-act extinguisher lifecycle (flare + lighter + hairspray fire -> pull_pin -> squeeze -> release)
        if (extinguisherPhase === 0 && t === 60) {
          shopEngine.useItem({ item: "lighter", kind: "flick" });
          shopEngine.useItem({ item: "flare", kind: "strike" });
          shopEngine.useItem({ item: "hairspray", kind: "spray_through_flame", men: ["Donnie"] });
          expect(shopEngine.recovery.room.lighterLit).toBe(true);
          expect(shopEngine.recovery.room.flareLitUntilTick).not.toBeNull();
          expect(shopEngine.recovery.room.sootFireActive).toBe(true);
          shopEngine.useItem({ item: "extinguisher", kind: "pull_pin" });
          // Act 1 (pull_pin) does NOT extinguish flames yet
          expect(shopEngine.recovery.room.flareLitUntilTick).not.toBeNull();
          expect(shopEngine.recovery.room.extinguisherBlasting).toBe(false);
          extinguisherPhase = 1;
        } else if (extinguisherPhase === 1 && t === 75) {
          // Act 2 (squeeze) extinguishes all flames, frosts target, and sets blasting flag
          shopEngine.useItem({
            item: "extinguisher",
            kind: "squeeze",
            men: ["Donnie", "Sal"],
            displacedProtected: [{ id: "card.1", kind: "card" }],
          });
          expect(shopEngine.recovery.room.extinguisherBlasting).toBe(true);
          expect(shopEngine.recovery.room.flareLitUntilTick).toBeNull();
          expect(shopEngine.recovery.room.lighterLit).toBe(false);
          expect(shopEngine.recovery.room.cigarLit).toBe(false);
          expect(shopEngine.recovery.room.sootFireActive).toBe(false);
          expect(shopEngine.recovery.men.Donnie.frostedUntilTick).not.toBeNull();
          extinguisherPhase = 2;
        } else if (extinguisherPhase === 2 && t === 95) {
          // Act 3 (release) stops blast and clears blasting flag
          shopEngine.useItem({ item: "extinguisher", kind: "release" });
          expect(shopEngine.recovery.room.extinguisherBlasting).toBe(false);
          extinguisherPhase = 3;
        }

        // Gag / drink / cigar / room-surface sound triggers
        if (!effectsDone && t === 140) {
          effectsDone = true;
          // Drink splash
          shopEngine.useItem({ item: "beer", kind: "pour_on_man", man: "Donnie" });
          expect(shopEngine.recovery.men.Donnie.wetUntilTick).not.toBeNull();
          expect(shopEngine.recovery.room.betweenHandsMess.spilledDrink).toBe(true);
          // Cigar grab & cutter
          const cigarGrab = shopEngine.handOnMan({ kind: "grab", man: "Sal", thing: "cigar" });
          expect(cigarGrab.effect.events.map((e) => e.event)).toEqual(["hands.grab.cigar.sal"]);
          const cigarCut = shopEngine.handOnMan({ kind: "cigar_cutter", man: "Sal" });
          expect(cigarCut.effect.events.map((e) => e.event)).toEqual(["hands.cutter.sal"]);
          // Gags across room surfaces & items
          shopEngine.useItem({ item: "darts", kind: "throw_board", bullseye: true });
          shopEngine.useItem({ item: "darts", kind: "throw_wall" });
          shopEngine.useItem({ item: "ball", kind: "bounce", surface: "floor" });
          shopEngine.useItem({ item: "ball", kind: "bounce", surface: "table" });
          shopEngine.useItem({ item: "ball", kind: "bounce", surface: "wall" });
          shopEngine.useItem({ item: "camera", kind: "snap", centerMan: "Vince" });
          shopEngine.useItem({ item: "quarters", kind: "crack_roll" });
          shopEngine.useItem({ item: "clippers", kind: "switch_on" });
          shopEngine.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mustache" });
          shopEngine.useItem({ item: "clippers", kind: "switch_off" });
          expect(shopEngine.donnieMustacheWhole()).toBe(false);
          shopEngine.useItem({ item: "tonic", kind: "open" });
          shopEngine.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" });
          expect(shopEngine.salBald()).toBe(false);
          shopEngine.useItem({ item: "firecrackers", kind: "light_string" });
          shopEngine.useItem({ item: "bottle_rocket", kind: "launch" });
          gagDrinkCigarVerified = true;
        }

        // Leave cleanly after 3 completed hands + all buys settled + radio resumed
        if (
          !leaveSent &&
          handsCompleted >= 3 &&
          firedPlan.size === plan.length &&
          engine.world.shop.bought.length === plan.length &&
          shopEngine.buying.queue.length === 0 &&
          radioResumedAfterBoombox &&
          extinguisherPhase === 3 &&
          gagDrinkCigarVerified &&
          viewBefore.stage === "none"
        ) {
          leaveSent = true;
          pendingPresses.push('move:{"do":"leave"}');
        }
      }

      const soundCountBefore = engine.world.sound.events.length;
      const shopSoundsBefore = shopEngine.sounds.length;
      engine.step(1);
      totalTicks += 1;
      // One touch can pay several rows. The table retains its most recent
      // take until another one, so count all rows of a touch exactly once.
      const { owedTaken, owedTakes } = engine.world.things;
      if (owedTaken && owedTaken.tick !== lastTake) {
        lastTake = owedTaken.tick;
        for (const row of owedTakes ?? []) {
          if (row.kind !== "purchase") continue;
          expect(row.hand).toBe("Sal");
          expect(row.spent, row.what).toBe(charges.get(row.what));
          paymentLog.push(JSON.stringify(row));
          takes.set(row.what, [...(takes.get(row.what) ?? []), ...row.things]);
        }
      }

      // Capture every sound emitted by shop on this tick and audit spatial bounds + gain/rate
      if (shopEngine.sounds.length > shopSoundsBefore) {
        const addedShopIds = new Set(shopEngine.sounds.slice(shopSoundsBefore).map((s) => s.id));
        for (let i = soundCountBefore; i < engine.world.sound.events.length; i++) {
          const ev = engine.world.sound.events[i];
          if (addedShopIds.has(ev.id)) {
            assertInRoomSpatialAudio(ev, `Night ${nightIdx + 1} tick ${engine.world.tick}`);
            shopSoundsRecorded.push(ev);
          }
        }
      }

      // Bankroll/pot invariant: shop spending NEVER reduces the live pot
      const viewAfter = engine.world.game.view;
      let spentOnTick = false;
      let potResetByHandEnd = false;
      for (const h of engine.world.game.happenings) {
        if (h.kind === "roll_broken") {
          lastBreak = h.tick;
          paymentLog.push(JSON.stringify(h));
        }
        if (h.kind === "money_spent" && h.to === "house") {
          spentOnTick = true;
          // These two plans order each item only once. Check the debit as
          // well as the later transfer of the actual stacks to Sal.
          expect(charges.has(h.what), h.what).toBe(false);
          charges.set(h.what, h.tick);
          paymentLog.push(JSON.stringify(h));
          if (h.what === "tonic") brokeForTonic = lastBreak === h.tick;
        }
        if (h.kind === "hand_ended" || h.kind === "pot_ended" || h.kind === "pot_pushed") potResetByHandEnd = true;
        if (h.kind === "hand_ended") handsCompleted += 1;
      }
      if (spentOnTick && !potResetByHandEnd && viewAfter) {
        expect(viewAfter.potDollars).toBeGreaterThanOrEqual(potBefore);
      }

      // Non-pot bankroll gating invariant on every tick
      if (viewAfter) {
        const expectedNonPot =
          viewAfter.player.looseStacks * config.game.stackValue +
          viewAfter.player.rolls * config.game.rollValue;
        expect(nonPotDollars(shopEngine.wallet, config)).toBe(expectedNonPot);
        expect(shopEngine.availableDollars).toBeLessThanOrEqual(expectedNonPot);
      }
    }

    expect(engine.world.shop.bought.map(b => b.item)).toEqual(plan.map(step => step.item));
    expect(shopEngine.givenBack).toHaveLength(0);
    expect(charges.size).toBe(plan.length);
    if (seed === 2402) expect(brokeForTonic).toBe(true);
    for (const { item } of plan) {
      expect(takes.get(item), item).toHaveLength(priceInStacks(item, config));
      expect(new Set(takes.get(item)).size, item).toBe(priceInStacks(item, config));
    }
    expect(leaveSent, `Night ${nightIdx + 1} reached the scripted exit`).toBe(true);
    expect(engine.world.game.over, `Night ${nightIdx + 1} should finish cleanly`).toBe(true);
    expect(handsCompleted).toBeGreaterThanOrEqual(3);
    expect(firedPlan.size).toBe(plan.length);
    expect(betweenHandBuys).toBeGreaterThanOrEqual(2);
    expect(midHandBuys).toBeGreaterThanOrEqual(3);
    expect(shopSoundsRecorded.length).toBeGreaterThan(25);
    expect(radioMutedByBoombox).toBe(true);
    expect(radioResumedAfterBoombox).toBe(true);
    expect(extinguisherPhase).toBe(3);
    expect(gagDrinkCigarVerified).toBe(true);

    const boughtItems = engine.world.shop.bought.map((b) => b.item as ShopItemId);
    const boughtCategories = Array.from(
      new Set(boughtItems.map((id) => SHOP_ITEM_BY_ID.get(id)!.category)),
    ).sort();
    expect(boughtCategories).toEqual([...SHOP_CATEGORIES].sort());

    const finalView = engine.world.game.view!;
    snapshots.push({
      seed,
      ticks: totalTicks,
      handsCompleted,
      boughtItems,
      boughtCategories,
      betweenHandBuys,
      midHandBuys,
      shopSoundCount: shopSoundsRecorded.length,
      radioMutedByBoombox,
      radioResumedAfterBoombox,
      extinguisherLifecycleVerified: extinguisherPhase === 3,
      gagDrinkCigarVerified,
      shopSliceJson: JSON.stringify(engine.world.shop),
      shopMemoryJson: JSON.stringify(shopEngine.exportMemory()),
      bankrollJson: JSON.stringify({
        looseStacks: finalView.player.looseStacks,
        rolls: finalView.player.rolls,
        potDollars: finalView.potDollars,
        totalDollars: finalView.totalDollars,
        youDollars: finalView.seats.You.dollars,
      }),
      paymentLogJson: paymentLog.join("\n"),
      soundLogJson: JSON.stringify(engine.world.sound.events),
    });
  }

  return [snapshots[0], snapshots[1]];
};

describe("Pass 24 — 2-Night Full-Engine Shop Integration, Bankroll/Pot Coupling & Spatial Audio Bounds", () => {
  it(
    "completes a 2-night full-engine playthrough across all 3 tabs, audits spatial audio bounds & active effects, and matches bit-exact determinism",
    () => {
      const [runANight1, runANight2] = runTwoNightFullEnginePlaythrough([2401, 2402]);
      const [runBNight1, runBNight2] = runTwoNightFullEnginePlaythrough([2401, 2402]);

      // Both nights exercised all 3 catalog tabs, mid-hand + between-hand buys, and active effects
      for (const snap of [runANight1, runANight2]) {
        expect(snap.boughtCategories).toEqual([...SHOP_CATEGORIES].sort());
        expect(snap.betweenHandBuys).toBeGreaterThan(0);
        expect(snap.midHandBuys).toBeGreaterThan(0);
        expect(snap.shopSoundCount).toBeGreaterThan(25);
        expect(snap.radioMutedByBoombox).toBe(true);
        expect(snap.radioResumedAfterBoombox).toBe(true);
        expect(snap.extinguisherLifecycleVerified).toBe(true);
        expect(snap.gagDrinkCigarVerified).toBe(true);
      }

      // Bit-exact determinism across two independent runs with identical seeds
      expect(runBNight1.ticks).toBe(runANight1.ticks);
      expect(runBNight1.shopSliceJson).toBe(runANight1.shopSliceJson);
      expect(runBNight1.shopMemoryJson).toBe(runANight1.shopMemoryJson);
      expect(runBNight1.bankrollJson).toBe(runANight1.bankrollJson);
      expect(runBNight1.paymentLogJson).toBe(runANight1.paymentLogJson);
      expect(runBNight1.soundLogJson).toBe(runANight1.soundLogJson);

      expect(runBNight2.ticks).toBe(runANight2.ticks);
      expect(runBNight2.shopSliceJson).toBe(runANight2.shopSliceJson);
      expect(runBNight2.shopMemoryJson).toBe(runANight2.shopMemoryJson);
      expect(runBNight2.bankrollJson).toBe(runANight2.bankrollJson);
      expect(runBNight2.paymentLogJson).toBe(runANight2.paymentLogJson);
      expect(runBNight2.soundLogJson).toBe(runANight2.soundLogJson);
    },
    // Two full nights plus their independent replays took 122 s on the
    // build machine. This is only the runner's watchdog; the engine still
    // has to leave within 70,000 ticks on each of the four runs.
    300_000,
  );

  it("enforces non-pot bankroll gating mid-hand so pot dollars can never subsidize a shop purchase", () => {
    // Start player with $40 total (4 loose stacks, 0 rolls) so after ante/betting mid-hand,
    // non-pot bankroll is strictly less than a $40+ item (e.g. boombox = $50 or extinguisher = $50)
    // even while nonPotDollars + potDollars >= itemPrice.
    const config = withCash(4, 0);
    const set = makeSystems({ config });

    const pendingPresses: string[] = [];
    const scriptedSource: InputSource = {
      name: "scripted",
      at: (tick) => {
        const base = stillInputs(tick, config);
        if (pendingPresses.length === 0) return base;
        return { ...base, presses: pendingPresses.splice(0, pendingPresses.length) };
      },
    };

    const engine = createEngine({
      seed: 2410,
      mode: "autopilot",
      preset: "night.first",
      config,
      systems: set.systems,
      autoplay: true,
      source: scriptedSource,
    });

    const shopEngine = set.shop.engine();
    let testedMidHandRefusal = false;

    for (let t = 0; t < 20_000 && !engine.world.game.over && !testedMidHandRefusal; t++) {
      const view = engine.world.game.view;
      if (view && view.potDollars > 0 && view.stage !== "none" && view.stage !== "showdown") {
        const offPot =
          view.player.looseStacks * config.game.stackValue +
          view.player.rolls * config.game.rollValue;
        // Find an item that exceeds off-pot dollars but would be affordable if potDollars were wrongly counted
        const blockedItem = Array.from(SHOP_ITEM_BY_ID.values()).find(
          (item) => item.price > offPot && item.price <= offPot + view.potDollars,
        );
        if (blockedItem) {
          const potBefore = view.potDollars;
          const boughtBefore = engine.world.shop.bought.length;
          const shortBefore = shopEngine.raisedEvents.filter((e) => e.event === "buy.short").length;

          pendingPresses.push("shop.card.pick");
          pendingPresses.push(`shop.buy:${blockedItem.id}`);
          engine.step(1);

          // Must be refused with buy.short; pot and bought list untouched; nothing queued
          const shortAfter = shopEngine.raisedEvents.filter((e) => e.event === "buy.short").length;
          expect(shortAfter).toBeGreaterThan(shortBefore);
          expect(shopEngine.buying.queue.length).toBe(0);
          expect(engine.world.shop.bought.length).toBe(boughtBefore);
          expect(engine.world.game.view!.potDollars).toBeGreaterThanOrEqual(potBefore);
          testedMidHandRefusal = true;
          break;
        }
      }
      engine.step(1);
    }

    expect(testedMidHandRefusal).toBe(true);
  });

  it("resets all active effects (boombox, extinguisher blast, hair, tempers, menu, loose items) cleanly on night_started rollover", () => {
    const set = makeSystems();
    const engine = createEngine({
      seed: 2420,
      mode: "autopilot",
      preset: "night.first",
      config,
      systems: set.systems,
      autoplay: true,
    });

    const shopEngine = set.shop.engine();
    // Advance a few ticks so tick > 0 and radio is live
    engine.step(30);

    // Activate boombox, extinguisher blast, hair changes, tempers, menu open, and a loose item
    shopEngine.pickUpCard();
    shopEngine.useItem({ item: "boombox", kind: "play" });
    shopEngine.useItem({ item: "extinguisher", kind: "pull_pin" });
    shopEngine.useItem({ item: "extinguisher", kind: "squeeze", men: ["Donnie"] });
    shopEngine.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mustache" });
    shopEngine.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" });
    shopEngine.handOnMan({ kind: "slap", man: "Vince" });
    engine.step(1);

    expect(engine.world.shop.boomboxPlaying).toBe(true);
    expect(engine.world.shop.cardOpen).toBe(true);
    expect(shopEngine.recovery.room.extinguisherBlasting).toBe(true);
    expect(shopEngine.salBald()).toBe(false);
    expect(shopEngine.donnieMustacheWhole()).toBe(false);
    expect(engine.world.shop.temper.Vince).toBeGreaterThan(0);

    // Trigger live night_started rollover on tick > 0 through shopSystem.step
    const soundLenBefore = engine.world.sound.events.length;
    engine.world.game.happenings = [
      {
        kind: "night_started",
        tick: engine.world.tick + 1,
        hand: 0,
        nightNumber: 2,
        seed: 2421,
        startDollars: 200,
        lastNightBust: false,
      },
    ];
    set.shop.step(engine.world, stillInputs(engine.world.tick + 1, config), engine.world.tick + 1, engine.ctx);

    // Active audio loops (boombox tape, boombox hiss, extinguisher blast) must all emit stop rows with finite in-room coords
    const rolloverSounds = engine.world.sound.events.slice(soundLenBefore);
    const tapeStop = rolloverSounds.find((e) => e.key === "boombox.tape" && e.action === "stop");
    const hissStop = rolloverSounds.find((e) => e.key === "boombox.hiss" && e.action === "stop");
    const extStop = rolloverSounds.find((e) => e.key === "ext.blast" && e.action === "stop");
    expect(tapeStop).toBeDefined();
    expect(hissStop).toBeDefined();
    expect(extStop).toBeDefined();
    for (const ev of rolloverSounds) {
      assertInRoomSpatialAudio(ev, "night_started rollover");
    }

    // All night-scoped state must be cleanly reset
    expect(engine.world.shop.boomboxPlaying).toBe(false);
    expect(engine.world.shop.cardOpen).toBe(false);
    expect(engine.world.shop.bought).toEqual([]);
    expect(engine.world.shop.temper).toEqual({ Sal: 0, Vince: 0, Donnie: 0 });
    expect(engine.world.shop.vinceDodging).toBe(false);
    expect(shopEngine.recovery.room.extinguisherBlasting).toBe(false);
    expect(shopEngine.recovery.room.cigarLit).toBe(true);
    expect(shopEngine.salBald()).toBe(true);
    expect(shopEngine.donnieMustacheWhole()).toBe(true);
    expect(shopEngine.buying.queue).toEqual([]);
    expect(shopEngine.buying.looseItems).toEqual([]);
  });

  it("clamps and sanitizes spatial coordinates even when player head pose is non-finite or out of room bounds", () => {
    const set = makeSystems();
    const engine = createEngine({
      seed: 2430,
      mode: "autopilot",
      preset: "night.first",
      config,
      systems: set.systems,
      autoplay: true,
    });

    const shopEngine = set.shop.engine();
    engine.step(5);

    // Corrupt head pose to NaN / out-of-room and trigger cheek/shoulder answer-back sounds
    engine.world.hands.head.p = [Number.NaN, Number.POSITIVE_INFINITY, -999];
    const soundLenBefore = engine.world.sound.events.length;
    shopEngine.sounds.push(
      { id: "hit.slap", tick: engine.world.tick, source: "player.cheek" },
      { id: "hit.pat", tick: engine.world.tick, source: "player.shoulder" },
      { id: "darts.board", tick: engine.world.tick, source: "dartboard" },
      { id: "ball.wall", tick: engine.world.tick, source: "wall" },
      { id: "ball.floor", tick: engine.world.tick, source: "floor" },
      { id: "ext.blast", tick: engine.world.tick, source: "extinguisher", key: "ext.blast", action: "play" },
    );
    shopEngine.syncWorld(engine.world, shopEngine.sounds.length - 6);

    const emitted = engine.world.sound.events.slice(soundLenBefore);
    expect(emitted).toHaveLength(6);
    for (const ev of emitted) {
      assertInRoomSpatialAudio(ev, "sanitized head/surface placement");
    }
  });
});
