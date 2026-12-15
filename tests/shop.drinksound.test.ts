// A DRINK ON A MAN IS HEARD (the sound builder's mail of Dec 15, 2026, 5:16 AM MT: "liquid.thrown and liquid.poured
// are bought and nothing plays them (your drink_splash names no sound id)"). The shop's rows now ask for the sound,
// at the man the drink lands on (src/sound/plan.json: "the man it lands on"):
//   a glass with drink in it thrown at a man          liquid.thrown   (src/shop/hears.ts actOfThrownThing; src/shop/items.ts)
//   a glass or a bottle poured out over a man         liquid.poured   (src/shop/hears.ts poursHeard; src/shop/items.ts)
// Asked for is not heard: whether the sound system plays the row is the sound's proof (npm run sound:played).
import { describe, expect, it } from "vitest";
import { createShopEngine } from "../src/shop";
import { actOfThrownThing } from "../src/shop/hears";
import ranked from "../src/sound/ranked.json";

const MEN = ["Sal", "Vince", "Donnie"] as const;
const idsOf = (o: { effect: { sounds: readonly { id: string; source?: string }[] } }, man: string): string[] => o.effect.sounds.filter((s) => s.source === man).map((s) => s.id);

describe("a drink on a man asks for its sound at that man", () => {
  it("(1) a full glass thrown at a man is a drink_splash that names liquid.thrown; an empty one names none", () => {
    for (const man of MEN) {
      expect(actOfThrownThing({ kind: "glass", data: { fill: 0.5 } }, man)).toEqual({ hand: { kind: "drink_splash", man, soundId: "liquid.thrown" } });
      expect(actOfThrownThing({ kind: "glass", data: { fill: 0 } }, man)).toEqual({ hand: { kind: "throw_other", man } });
    }
  });

  it("(2) the hand's drink_splash with a sound id asks for that sound at the man, once; with none it asks for none", () => {
    for (const id of ["liquid.thrown", "liquid.poured"]) {
      const shop = createShopEngine();
      const got = shop.handOnMan({ kind: "drink_splash", man: "Vince", soundId: id });
      expect(idsOf(got, "Vince").filter((x) => x === id), id).toEqual([id]);
    }
    const bare = createShopEngine().handOnMan({ kind: "drink_splash", man: "Vince" });
    expect(bare.effect.sounds.map((s) => s.id).filter((x) => x.startsWith("liquid."))).toEqual([]);
  });

  it("(3) the bought things' own uses ask for it: the bottle and the beer poured liquid.poured, the glass thrown liquid.thrown", () => {
    const rows = [
      [{ item: "whiskey_bottle", kind: "pour_on_man", man: "Sal" }, "liquid.poured"],
      [{ item: "beer", kind: "pour_on_man", man: "Vince" }, "liquid.poured"],
      [{ item: "glass", kind: "throw_drink_at_man", man: "Donnie" }, "liquid.thrown"],
    ] as const;
    for (const [use, id] of rows) {
      const shop = createShopEngine();
      const got = shop.useItem(use);
      expect(got.effect.events.map((e) => e.event), `${use.item}: the use was worked`).toEqual([`hands.drink.${use.man.toLowerCase()}`]);
      expect(idsOf(got, use.man).filter((x) => x.startsWith("liquid.")), use.item).toEqual([id]);
    }
  });

  it("(4) both sounds have a take in the sound's list (src/sound/ranked.json)", () => {
    const text = JSON.stringify(ranked);
    for (const id of ["liquid.thrown", "liquid.poured"]) expect(text.includes(`"${id}"`), id).toBe(true);
  });
});
