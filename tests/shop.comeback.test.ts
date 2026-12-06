import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { Game } from "../src/game/game";
import {
  createShopEngine,
  isAlwaysComeBack,
  isFlareLit,
  isManFrosted,
  isManSooty,
  isManWet,
  secondsToTicks,
} from "../src/shop";

describe("shop.comeback — always-come-back rule, state recovery, and Section 7 gauntlet", () => {
  it("automatically returns all 5 shop.alwaysComeBack kinds within shop.returnSeconds", () => {
    const shop = createShopEngine();
    const returnTicks = secondsToTicks(config.shop.returnSeconds);

    const protectedKinds = ["cards", "money", "ranking card", "car keys", "house card"] as const;
    for (const kind of protectedKinds) {
      expect(isAlwaysComeBack(kind)).toBe(true);
      const entry = shop.displaceObject(`obj_${kind}`, kind, { manCanReach: true, nearestMan: "Sal" });
      expect(entry).not.toBeNull();
      expect(entry!.returnByTick).toBe(shop.tick + returnTicks);
    }

    // Bought items are NOT in alwaysComeBack.
    expect(isAlwaysComeBack("ball")).toBe(false);
    expect(shop.displaceObject("ball_1", "ball")).toBeNull();

    // Still displaced 1 tick before returnSeconds; all 5 returned on exact returnSeconds tick.
    shop.advanceTicks(returnTicks - 1);
    expect(shop.recovery.displaced).toHaveLength(5);

    const { returned } = shop.advanceTicks(1);
    expect(returned).toHaveLength(5);
    expect(shop.recovery.displaced).toHaveLength(0);
    for (const item of returned) {
      expect(item.returned).toBe(true);
      expect(item.returnedBy).toBe("Sal");
    }
  });

  it("returns unreachable protected objects when their home spot is out of the player's view", () => {
    const shop = createShopEngine();
    shop.displaceObject("keys_1", "car keys", { manCanReach: false, homeInView: true });

    // Even after returnSeconds, waits while home spot is in view (never pops in front of player).
    shop.advanceTicks(secondsToTicks(config.shop.returnSeconds) + 60);
    expect(shop.recovery.displaced).toHaveLength(1);

    // Player looks away (homeInView = false) -> immediately back in place on next tick.
    shop.setProtectedHomeInView("keys_1", false);
    const { returned } = shop.advanceTicks(1);
    expect(returned).toHaveLength(1);
    expect(returned[0].returnedBy).toBe("out_of_view");
    expect(shop.recovery.displaced).toHaveLength(0);
  });

  it("recovers frost, soot, wet, and flare cleanly over their configured durations", () => {
    const shop = createShopEngine();
    shop.useItem({ item: "extinguisher", kind: "blast", men: ["Sal"] });
    shop.useItem({ item: "hairspray", kind: "spray_through_flame", men: ["Vince"] });
    shop.useItem({ item: "whiskey_bottle", kind: "pour_on_man", man: "Donnie" });
    shop.useItem({ item: "flare", kind: "strike" });

    expect(isManFrosted(shop.recovery, "Sal", shop.tick)).toBe(true);
    expect(isManSooty(shop.recovery, "Vince", shop.tick)).toBe(true);
    expect(isManWet(shop.recovery, "Donnie", shop.tick)).toBe(true);
    expect(isFlareLit(shop.recovery, shop.tick)).toBe(true);

    // After frostThawSeconds (5s): Sal thawed, others still active.
    shop.advanceTicks(secondsToTicks(config.shop.frostThawSeconds));
    expect(isManFrosted(shop.recovery, "Sal", shop.tick)).toBe(false);
    expect(isManSooty(shop.recovery, "Vince", shop.tick)).toBe(true);
    expect(isManWet(shop.recovery, "Donnie", shop.tick)).toBe(true);

    // After sootFadeSeconds / dryOffSeconds (8s total): Vince & Donnie clean, flare still burning.
    shop.advanceTicks(secondsToTicks(config.shop.sootFadeSeconds - config.shop.frostThawSeconds));
    expect(isManSooty(shop.recovery, "Vince", shop.tick)).toBe(false);
    expect(isManWet(shop.recovery, "Donnie", shop.tick)).toBe(false);
    expect(isFlareLit(shop.recovery, shop.tick)).toBe(true);

    // After flareBurnSeconds (20s total): flare burned out.
    shop.advanceTicks(secondsToTicks(config.shop.flareBurnSeconds - config.shop.sootFadeSeconds));
    expect(isFlareLit(shop.recovery, shop.tick)).toBe(false);
  });

  it("kit/13-SHOP.md section 7 gauntlet: fires items at every man mid-hand, recovers all protected objects, and finishes the poker hand cleanly", () => {
    const game = new Game({ seed: 101 });
    game.startNight();

    const shop = createShopEngine({ wallet: { looseStacks: 20, rolls: 4, potDollars: 0 } });
    const returnTicks = secondsToTicks(config.shop.returnSeconds);

    const unleashChaos = () => {
      shop.useItem({ item: "darts", kind: "throw_at_man", man: "Sal", caught: true });
      shop.useItem({ item: "ball", kind: "throw_at_man", man: "Vince", freeHandInReach: false });
      shop.useItem({ item: "hairspray", kind: "spray_through_flame", men: ["Sal", "Vince", "Donnie"] });
      shop.useItem({
        item: "firecrackers",
        kind: "light_string",
        nearbyProtectedIds: [
          { id: "player_card_0", kind: "cards" },
          { id: "house_card", kind: "house card" },
        ],
      });
      shop.useItem({
        item: "extinguisher",
        kind: "blast",
        men: ["Sal", "Vince", "Donnie"],
        displacedProtected: [{ id: "car_keys", kind: "car keys" }],
      });
      shop.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mullet" });
      shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" });
      shop.handOnMan({ kind: "slap", man: "Sal" });
      shop.handOnMan({ kind: "drink_splash", man: "Vince" });
      shop.handOnMan({ kind: "hair_ruffle", man: "Donnie" });
    };

    // Play hand #1 from start to end, firing chaos during ante, before_draw, draw, and after_draw.
    let chaosStages = 0;
    const seenStages = new Set<string>();
    let guard = 0;

    while (guard++ < 200) {
      const step = game.pending();
      if (!step) break;
      const view = game.view();
      shop.wallet.potDollars = view.potDollars;

      if (!seenStages.has(view.stage) && ["ante", "before_draw", "draw", "after_draw"].includes(view.stage)) {
        seenStages.add(view.stage);
        chaosStages += 1;
        const potBefore = view.potDollars;
        const handBefore = view.seats.You.cards.length;
        unleashChaos();
        // Verify pot and hand in play are NEVER lost by shop chaos.
        expect(game.view().potDollars).toBe(potBefore);
        expect(game.view().seats.You.cards.length).toBe(handBefore);
        // Advance returnSeconds so every displaced protected object comes back.
        shop.advanceTicks(returnTicks);
        expect(shop.recovery.displaced).toHaveLength(0);
      }

      if (step.what === "end_hand") {
        game.advance();
        shop.onHandEnd();
        break;
      }
      if (step.actor === "You") {
        if (step.what === "ante") {
          game.player({ do: "push_stacks", stacks: 1 });
        } else if (step.what === "turn") {
          const toCall = view.toCallStacks;
          if (toCall === 0) game.player({ do: "knock" });
          else game.player({ do: "push_stacks", stacks: Math.min(toCall, view.seats.You.stacks) });
        } else if (step.what === "draw") {
          game.player({ do: "knock" });
        } else if (step.what === "show") {
          game.player({ do: "show" });
        } else {
          game.advance();
        }
      } else {
        game.advance();
      }
    }

    expect(chaosStages).toBeGreaterThanOrEqual(2);
    expect(shop.recovery.displaced).toHaveLength(0);
    expect(shop.recovery.room.betweenHandsMess).toEqual({
      brokenGlass: false,
      spilledDrink: false,
      scorch: false,
      knockedOver: false,
    });
    // Men are never injured.
    expect(shop.recovery.men.Sal.injured).toBe(false);
    expect(shop.recovery.men.Vince.injured).toBe(false);
    expect(shop.recovery.men.Donnie.injured).toBe(false);
  });
});
