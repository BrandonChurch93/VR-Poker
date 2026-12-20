import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { makeThing } from "../src/scenes/table/things";
import { createShopEngine } from "../src/shop/engine";
import { flareTipOf } from "../src/shop/flare3d";
import { workingEnd } from "../src/shop/things";
import { placeOf } from "../src/sound/places";

const setup = () => {
  const w = emptyWorld(config, 1987);
  const e = createShopEngine();
  for (let i = 0; i < 2; i++) {
    e.buyDirect("flare");
    e.advanceTicks(10 * config.clock.tickHz);
  }
  e.syncWorld(w);
  expect(w.shop.bought).toHaveLength(2);
  const pair = w.shop.bought.map(({ uid }, i) => makeThing(w.things, "flare", [i ? .25 : -.25, .85, .15],
    { id: uid, owner: "You", data: { bought: uid } }));
  e.readWorld(w);
  return { w, e, a: pair[0]!, b: pair[1]! };
};
const strike = { item: "flare", kind: "strike" } as const;

describe("two purchased flares", () => {
  it.each([0, 1])("uses flare %i for the light, sound, movement and loss", index => {
    const { w, e, a, b } = setup();
    const [held, spare] = index === 0 ? [a, b] as const : [b, a] as const;
    held.heldBy = "right";
    e.useItem(strike, { uid: held.id, kind: "flare" });
    e.syncWorld(w);
    expect(w.shop.flare?.thing).toBe(held.id);
    const plays = w.sound.events.filter(s => s.action === "play" && s.id.startsWith("flare."));
    expect(plays.map(s => s.id)).toEqual(["flare.strike", "flare.burn"]);
    for (const s of plays) expect(s.at).toEqual(held.p);
    const loop = plays[1]!;
    expect(loop.source).toBe("thing:" + held.id);
    held.p[2] += .18;
    expect(placeOf(loop.source, w, config)).toEqual(held.p);
    expect(flareTipOf(w)).toEqual(workingEnd(held)!.at);
    spare.where = "away";
    e.readWorld(w);
    expect(e.recovery.room.flareLitUntilTick).not.toBeNull();
    held.where = "away";
    e.readWorld(w);
    expect(e.recovery.room.flareLitUntilTick).toBeNull();
  });

  it("does not replace a stale order and still uses the newest flare for an unnamed gag", () => {
    const { w, e, a, b } = setup();
    a.where = "away";
    e.readWorld(w);
    expect(e.useItem(strike, { uid: a.id, kind: "flare" }).effect.blocked).toBe(true);
    expect(e.recovery.room.flareBurnSounding).toBe(false);
    e.useItem(strike);
    e.syncWorld(w);
    expect(w.shop.flare?.thing).toBe(b.id);
    expect(w.sound.events.find(s => s.id === "flare.burn")?.at).toEqual(b.p);
  });
});
