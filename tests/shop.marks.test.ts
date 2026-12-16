// What the things leave on the men and in the room, as the world holds it (kit/13-SHOP.md, sections 5 and 7):
// frost, soot and wet on a man each for its own time; the men's hair; the lighter's flame; the extinguisher's
// blast; the camera's flash and prints; a bang. A man's unit and the shop's drawing read world.shop and nothing
// of the shop's own.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { createShopEngine } from "../src/shop/engine";
import { BLAST_CLOUD_CLEAR_SECONDS } from "../src/shop/flare";
import { MARK_HOLD } from "../src/shop/markhold";

const HZ = config.clock.tickHz;
const ticks = (s: number) => Math.round(s * HZ);
const NONE = { frostUntil: null, sootUntil: null, wetUntil: null };

const start = () => {
  const shop = createShopEngine();
  const w = emptyWorld(config, 1);
  shop.advanceTicks(100);
  shop.syncWorld(w);
  return { shop, w };
};

describe("what the things leave, in world.shop", () => {
  it("a night starts with no man marked, Sal bald, Donnie's mustache whole, no flame, no blast, no flash, no bang, no prints", () => {
    const { w } = start();
    expect(w.shop.marks).toEqual({ Sal: NONE, Vince: NONE, Donnie: NONE });
    expect(w.shop.hair).toEqual({ salBald: true, salSidesCut: false, salNewHairCut: false, donnieMulletCut: false, donnieMustacheWhole: true, vinceHairCut: false });
    expect(w.shop.lighterLit).toBe(false);
    expect(w.shop.blast).toBeNull();
    expect(w.shop.flashTick).toBeNull();
    expect(w.shop.bangTick).toBeNull();
    expect(w.shop.prints).toEqual([]);
    // and the world's own start says the same
    expect(emptyWorld(config, 1).shop.marks).toEqual(w.shop.marks);
    expect(emptyWorld(config, 1).shop.hair).toEqual(w.shop.hair);
  });

  // Since Dec 15, 2026 (the lead's mail; src/shop/markhold.ts) the DRAWN soot and frost wait for the man's line about
  // it: with no line said (this engine has no talk) the end is MARK_HOLD.waitTicks later than the game's own length.
  // tests/shop.markhold.test.ts has the line said and the game's own length after it. The wet is as it was.
  it("a drink on a man wets him for shop.dryOffSeconds; the fire ball soots him and the blast frosts him, drawn for the wait for his line and then shop.sootFadeSeconds and shop.frostThawSeconds; each is gone at its tick", () => {
    const { shop, w } = start();
    shop.useItem({ item: "beer", kind: "pour_on_man", man: "Donnie" });
    shop.syncWorld(w);
    expect(w.shop.marks.Donnie).toEqual({ ...NONE, wetUntil: 100 + ticks(config.shop.dryOffSeconds) });
    expect(w.shop.marks.Sal).toEqual(NONE);

    shop.advanceTicks(60);
    shop.useItem({ item: "lighter", kind: "flick" });
    shop.syncWorld(w);
    expect(w.shop.lighterLit).toBe(true);
    shop.useItem({ item: "hairspray", kind: "spray_through_flame", men: ["Vince"] });
    shop.syncWorld(w);
    expect(w.shop.marks.Vince).toEqual({ ...NONE, sootUntil: 160 + MARK_HOLD.waitTicks + ticks(config.shop.sootFadeSeconds) });

    shop.advanceTicks(60);
    shop.useItem({ item: "extinguisher", kind: "squeeze", men: ["Sal"] });
    shop.syncWorld(w);
    expect(w.shop.marks.Sal).toEqual({ ...NONE, frostUntil: 220 + MARK_HOLD.waitTicks + ticks(config.shop.frostThawSeconds) });
    // the blast puts the lighter's flame out
    expect(w.shop.lighterLit).toBe(false);

    // each mark is gone from the state at its own tick, and not a tick before
    const ends: [("Sal" | "Vince" | "Donnie"), keyof typeof NONE, number][] = [
      ["Sal", "frostUntil", 220 + MARK_HOLD.waitTicks + ticks(config.shop.frostThawSeconds)],
      ["Donnie", "wetUntil", 100 + ticks(config.shop.dryOffSeconds)],
      ["Vince", "sootUntil", 160 + MARK_HOLD.waitTicks + ticks(config.shop.sootFadeSeconds)],
    ];
    ends.sort((a, b) => a[2] - b[2]);
    let now = 220;
    for (const [man, mark, until] of ends) {
      shop.advanceTicks(until - 1 - now);
      shop.syncWorld(w);
      expect(w.shop.marks[man][mark], `${man} ${mark} a tick before`).toBe(until);
      shop.advanceTicks(1);
      shop.syncWorld(w);
      expect(w.shop.marks[man][mark], `${man} ${mark} at its tick`).toBeNull();
      now = until;
    }
    expect(w.shop.marks).toEqual({ Sal: NONE, Vince: NONE, Donnie: NONE });
  });

  it("the blast is in the world from the squeeze, has its end from the tick the handle is let go, and is kept while the cloud clears", () => {
    const { shop, w } = start();
    shop.useItem({ item: "extinguisher", kind: "pull_pin" });
    shop.syncWorld(w);
    expect(w.shop.blast).toBeNull();
    shop.useItem({ item: "extinguisher", kind: "squeeze", men: [] });
    shop.syncWorld(w);
    expect(w.shop.blast).toEqual({ since: 100, until: null });
    shop.advanceTicks(90);
    shop.syncWorld(w);
    expect(w.shop.blast).toEqual({ since: 100, until: null });
    shop.useItem({ item: "extinguisher", kind: "release" });
    shop.syncWorld(w);
    expect(w.shop.blast).toEqual({ since: 100, until: 190 });
    shop.advanceTicks(ticks(BLAST_CLOUD_CLEAR_SECONDS) - 1);
    shop.syncWorld(w);
    expect(w.shop.blast).toEqual({ since: 100, until: 190 });
    shop.advanceTicks(1);
    shop.syncWorld(w);
    expect(w.shop.blast).toBeNull();
    // squeezed again before the cloud has cleared, it is a new blast
    shop.useItem({ item: "extinguisher", kind: "squeeze", men: [] });
    shop.syncWorld(w);
    shop.advanceTicks(30);
    shop.useItem({ item: "extinguisher", kind: "release" });
    shop.syncWorld(w);
    shop.advanceTicks(10);
    shop.useItem({ item: "extinguisher", kind: "squeeze", men: [] });
    shop.syncWorld(w);
    expect(w.shop.blast).toEqual({ since: 190 + ticks(BLAST_CLOUD_CLEAR_SECONDS) + 40, until: null });
  });

  it("the clippers and the tonic change the hair the world holds, and a new night makes it whole again", () => {
    const { shop, w } = start();
    shop.useItem({ item: "clippers", kind: "switch_on" });
    shop.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mustache" });
    shop.useItem({ item: "clippers", kind: "cut", man: "Vince", zone: "hair" });
    shop.useItem({ item: "clippers", kind: "cut", man: "Sal", zone: "sides" });
    shop.syncWorld(w);
    expect(w.shop.hair).toEqual({ salBald: true, salSidesCut: true, salNewHairCut: false, donnieMulletCut: false, donnieMustacheWhole: false, vinceHairCut: true });
    shop.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mullet" });
    shop.useItem({ item: "tonic", kind: "open" });
    shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" });
    shop.syncWorld(w);
    expect(w.shop.hair.donnieMulletCut).toBe(true);
    expect(w.shop.hair.salBald).toBe(false);
    shop.useItem({ item: "clippers", kind: "cut", man: "Sal", zone: "newhair" });
    shop.syncWorld(w);
    expect(w.shop.hair.salNewHairCut).toBe(true);
    shop.onNewNight();
    shop.syncWorld(w);
    expect(w.shop.hair).toEqual({ salBald: true, salSidesCut: false, salNewHairCut: false, donnieMulletCut: false, donnieMustacheWhole: true, vinceHairCut: false });
  });

  it("the camera's flash and prints and the last bang are in the world with their ticks; no more prints are kept than shop.printsKept", () => {
    const { shop, w } = start();
    shop.useItem({ item: "camera", kind: "snap", centerMan: "Sal" });
    shop.syncWorld(w);
    expect(w.shop.flashTick).toBe(100);
    expect(w.shop.prints).toEqual([{ id: w.shop.prints[0].id, tick: 100, developedAt: 100 + ticks(config.shop.printDevelopSeconds), subject: "Sal" }]);
    const recharge = ticks(config.shop.cameraRechargeSeconds);
    for (let i = 0; i < config.shop.printsKept + 2; i++) {
      shop.advanceTicks(recharge);
      shop.useItem({ item: "camera", kind: "snap", centerMan: null });
    }
    shop.syncWorld(w);
    expect(w.shop.prints.length).toBe(config.shop.printsKept);
    expect(w.shop.flashTick).toBe(100 + recharge * (config.shop.printsKept + 2));
    expect(w.shop.prints[w.shop.prints.length - 1].tick).toBe(w.shop.flashTick);
    expect(w.shop.prints.every((p, i, all) => i === 0 || p.tick > all[i - 1].tick)).toBe(true);
    expect(w.shop.prints.map((p) => p.subject)).toEqual(Array(config.shop.printsKept).fill(null));

    expect(w.shop.bangTick).toBeNull();
    const at = 100 + recharge * (config.shop.printsKept + 2);
    shop.useItem({ item: "bottle_rocket", kind: "launch" });
    shop.syncWorld(w);
    expect(w.shop.bangTick).toBe(at);
  });
});
