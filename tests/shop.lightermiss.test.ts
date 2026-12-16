// A FLICK IN THE EXTINGUISHER'S BLAST DOES NOT LIGHT (src/shop/items.ts; kit/13-SHOP.md, section 5: the blast "puts
// out the flare, the lighter, the cigar"; asked by the sound's builder Dec 16, 2026 for the lead's B8267, the cue
// lighter.miss from a real act of the player's). The shop's half: the flame stays down and the use is noted
// "lighter_missed". The cue itself is said by src/shop/engine.ts (the lead's file; the line is mailed to him).
import { describe, expect, it } from "vitest";
import { createShopEngine } from "../src/shop/engine";

describe("the lighter flicked while the extinguisher blasts", () => {
  it("with no blast a flick lights it, every time of 50 (no chance in it, B8126)", () => {
    for (let i = 0; i < 50; i++) {
      const shop = createShopEngine();
      shop.advanceTicks(i);
      const got = shop.useItem({ item: "lighter", kind: "flick" });
      expect(got.effect.notes).toEqual(["lighter_lit"]);
      expect(shop.recovery.room.lighterLit).toBe(true);
    }
  });

  it("the blast puts a lit lighter out; a flick while it is squeezed leaves it out and is noted lighter_missed, with no event and no sound of the shop's; let go, the next flick lights", () => {
    const shop = createShopEngine();
    shop.useItem({ item: "lighter", kind: "flick" });
    expect(shop.recovery.room.lighterLit).toBe(true);
    shop.useItem({ item: "extinguisher", kind: "blast", men: [] });
    expect(shop.recovery.room.extinguisherBlasting).toBe(true);
    expect(shop.recovery.room.lighterLit).toBe(false);
    for (let i = 0; i < 3; i++) {
      shop.advanceTicks(10);
      const missed = shop.useItem({ item: "lighter", kind: "flick" });
      expect(missed.effect.notes).toEqual(["lighter_missed"]);
      expect(missed.effect.events).toEqual([]);
      expect(missed.effect.sounds).toEqual([]);
      expect(missed.resolutions).toEqual([]);
      expect(shop.recovery.room.lighterLit).toBe(false);
    }
    shop.useItem({ item: "extinguisher", kind: "release" });
    expect(shop.recovery.room.extinguisherBlasting).toBe(false);
    shop.advanceTicks(10);
    expect(shop.useItem({ item: "lighter", kind: "flick" }).effect.notes).toEqual(["lighter_lit"]);
    expect(shop.recovery.room.lighterLit).toBe(true);
  });
});
