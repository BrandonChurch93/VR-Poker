// A PEANUT ON A MAN SOUNDS ONCE (the sound builder's ask, Dec 15, 2026, 9:44 AM MT). MEASURED by him (night.later,
// seed 1987, a peanut thrown at tick 300): his peanut.head at the hit and the shop's peanut.land from the man's seat
// on the same tick 317. The shop no longer asks for a sound for a peanut that FLEW and hit a man (the table's hit
// row: src/shop/hears.ts actOfThrownThing gives the act `atHit`); the sound's system sounds it at the hit
// (src/sound/peanutman.ts, his file; STATED, not run here). A gag's press, with no peanut in the air and no hit row,
// keeps the shop's peanut.land.
// THE ROWS: (1) the thrown peanut's act carries atHit; (2) with atHit the shop raises hands.peanut.<man> and asks for
// no sound; (3) without it, the same event and peanut.land at the man, as before.
import { describe, expect, it } from "vitest";
import { createShopEngine } from "../src/shop/engine";
import { actOfThrownThing } from "../src/shop/hears";

const MEN = ["Sal", "Vince", "Donnie"] as const;

describe("a peanut on a man sounds once", () => {
  it("(1) the peanut that flew and hit him: the act carries atHit", () => {
    for (const man of MEN) expect(actOfThrownThing({ kind: "peanut", data: {} }, man)).toEqual({ hand: { kind: "throw_peanut", man, atHit: true } });
  });

  it.each(MEN)("(2) %s, atHit: the event is raised and the shop asks for no sound", (man) => {
    const shop = createShopEngine();
    const got = shop.handOnMan({ kind: "throw_peanut", man, atHit: true });
    expect(got.effect.events.map((e) => e.event)).toEqual([`hands.peanut.${man.toLowerCase()}`]);
    expect(got.resolutions.map((r) => r.event)).toContain(`hands.peanut.${man.toLowerCase()}`);
    expect(got.effect.sounds).toEqual([]);
  });

  it.each(MEN)("(3) %s, no atHit (a gag's press): the event and peanut.land at the man, once", (man) => {
    const shop = createShopEngine();
    const got = shop.handOnMan({ kind: "throw_peanut", man });
    expect(got.effect.events.map((e) => e.event)).toEqual([`hands.peanut.${man.toLowerCase()}`]);
    expect(got.effect.sounds.map((s) => ({ id: s.id, source: s.source }))).toEqual([{ id: "peanut.land", source: man }]);
  });
});
