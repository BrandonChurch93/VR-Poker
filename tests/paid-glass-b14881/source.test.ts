// Controlled shop observations alongside B14844's unmodified live pour test.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { eyesOf } from "../../src/scenes/table/layout";
import { makeThing } from "../../src/scenes/table/things";
import { createShopEngine } from "../../src/shop/engine";
import { newWorkMemory, poursHeard } from "../../src/shop/hears";
import { LastSteps } from "../../src/shop/laststep";

it.each(["continuous", "alias", "broken", "stale", "replaced", "switched", "regripped",
  "wrong sale", "missing sale", "already kept", "broken order", "thrown", "anonymous"])(
  "Vince has a spare glass in reach: %s", mode => {
    const w = emptyWorld(config, 1987), queue = new LastSteps();
    const shop = createShopEngine({ config, deferAnswer: queue.add });
    const vessel = (uid: string, side: "left" | "right") => {
      shop.buying.purchaseHistory.push({ uid, itemId: "glass", tick: 1, priceDollars: 10 });
      shop.buying.looseItems.push({ uid, itemId: "glass", spawnedAtTick: 1, onTable: false,
        broken: false, confiscatedByVince: false, inView: true, flags: {} });
      const t = makeThing(w.things, "glass", eyesOf("Vince"), { id: uid, where: "hand", data: { bought: uid, fill: .27 } });
      t.heldBy = side;
      w.hands[side].holds = uid;
      w.hands.more[side].grabbedAt = 2;
      return t;
    };
    const spare = vessel("bought.1", "left"), glass = vessel("bought.2", "right");
    shop.temper.temper.Vince = 2;
    shop.tick = w.tick = 150;
    w.things.happened = [{ what: "spill", id: glass.id, at: [...glass.p], speed: .02, on: "felt" }];
    const pours = poursHeard(w, newWorkMemory());
    const splash = { kind: "drink_splash", man: "Vince", soundId: "liquid.poured" } as const;
    expect(pours).toEqual([{ man: "Vince", order: glass.id, act: { hand: splash } }]);
    if (mode === "wrong sale") shop.buying.purchaseHistory[1].itemId = "beer";
    if (mode === "missing sale") shop.buying.purchaseHistory.pop();
    if (mode === "already kept") shop.buying.looseItems[1].confiscatedByVince = true;
    if (mode === "broken order") shop.buying.looseItems[1].broken = true;
    const action = mode === "thrown" ? { ...splash, soundId: "liquid.thrown" } : splash;
    const { effect } = shop.handOnMan(action, w, mode === "anonymous" ? null : pours[0].order);
    expect(effect.events.map(e => e.event)).toEqual(["hands.drink.vince"]);
    expect(effect.sounds).toEqual([{ id: action.soundId, source: "Vince", tick: 150 }]);
    expect(shop.temper.temper.Vince).toBe(3);
    const advance = (tick: number, talking: boolean) => {
      shop.tick = w.tick = tick;
      queue.advance(shop, w, () => talking);
    };
    advance(151, true);
    expect(shop.temper.vinceConfiscatedUids).toEqual([]);
    if (mode === "alias") makeThing(w.things, "glass", spare.p, { id: "alias", data: { bought: glass.id } });
    if (mode === "broken") glass.data.broken = true;
    if (mode === "stale") shop.buying.looseItems.pop();
    if (mode === "replaced") w.things.list[w.things.list.indexOf(glass)] = { ...glass };
    if (mode === "switched") {
      glass.heldBy = "left";
      spare.heldBy = "right";
      w.hands.left.holds = glass.id;
      w.hands.right.holds = spare.id;
    }
    if (mode === "regripped") w.hands.more.right.grabbedAt = 152;
    advance(152, true);
    advance(153, false);
    expect(shop.temper.vinceConfiscatedUids).toEqual(mode === "continuous" ? [glass.id] : []);
    expect(shop.temper.vinceDodgingThisHand).toBe(mode !== "continuous");
    expect(shop.buying.looseItems[0].confiscatedByVince).toBe(false);
  });
