import * as THREE from "three";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { markStandIn } from "../../src/core/parts";
import { createRandom } from "../../src/core/random";
import { emptyWorld, type Stage, type Thing, type Vec3 } from "../../src/core/world";
import { serveOrder, stepBought } from "../../src/scenes/table/bought";
import { TABLE } from "../../src/scenes/table/layout";
import { makeThing, stepAlone } from "../../src/scenes/table/things";
import { standingOrders } from "../../src/shop/cap";
import { buildShopScene } from "../../src/shop/draw3d";
import { createShopEngine } from "../../src/shop/engine";
import { KEPT, keptAt } from "../../src/shop/kept";
import { headSees } from "../../src/shop/loose";
import type { HouseCardState } from "../../src/shop/menu";
import { drawnThings, MAX_DRAWN_THINGS } from "../../src/shop/things";
import { keepStep, newKeepMemory, vinceKeptOf } from "../../src/shop/vincekeeps";
import { middleOfModel } from "../shop.things-helper";

// Based on the B16661 fixture, 3c0fb6aa66e5da17b3f66644066c52afdb62c3c1. Check every tick and model identity.
// Supply resting poses, grip, nozzle contacts and hand end, not a played night.
const clock = clockNumbers();
const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again",
  view: "grid", selectedItemId: null, hoveredItemId: null };

for (const tier of ["rough", "film"] as const) it.each([47, 48])(
  tier + ": Vince's purchase with %i other eligible props", base => {
    const w = emptyWorld(config, 1987);
    const e = createShopEngine();
    const all = w.things.list, head = w.hands.head;
    head.p = [0, 1.1, .9];
    head.q = [0, 0, 0, 1];
    for (let i = 0; i < 4; i++) {
      e.buyDirect("firecrackers");
      e.advanceTicks(10 * clock.tickHz);
    }
    w.tick = e.tick;
    e.syncWorld(w);
    const packs = w.shop.bought.map(({ uid }, i) => makeThing(w.things, "firecrackers",
      [(i - 1.5) * .15, .76, .28], { id: uid, where: "table", data: { bought: uid } }));
    expect(packs).toHaveLength(4);
    e.readWorld(w);
    for (let i = 0; i < base - 4; i++) {
      e.useItem({ item: "firecrackers", kind: "pull_single" },
        { uid: packs[Math.floor(i / 11)]!.id, kind: "firecrackers" });
      e.advanceTicks(1);
      w.tick = e.tick;
      e.syncWorld(w);
      stepBought(w, w.tick, clock);
    }
    const singles = all.filter(t => t.kind === "firecracker");
    expect(singles).toHaveLength(base - 4);
    singles.forEach((t, i) => {
      t.where = "table";
      t.asleep = true;
      t.v = [0, 0, 0];
      t.w = [0, 0, 0];
      t.data.path = false;
      t.p = [(i % 11 - 10) * .04, .76, .04 + Math.floor(i / 11) * .05];
      expect(headSees(head, t.p) && e.hasLooseCracker(t.id)).toBe(true);
    });
    e.readWorld(w);
    e.advanceTicks(1);
    w.tick = e.tick;
    e.readWorld(w);
    e.buyDirect("hairspray");
    e.advanceTicks(10 * clock.tickHz);
    w.tick = e.tick;
    e.syncWorld(w);
    const order = e.buying.purchaseHistory.at(-1)!;
    expect(order.itemId).toBe("hairspray");
    expect(e.buying.purchaseHistory.map(o => o.priceDollars)).toEqual([20, 20, 20, 20, 20]);
    const can = serveOrder(w.things, order.uid, order.itemId, w.tick, w.tick, clock)[0]!;
    can.data.path = false;
    can.where = "hand";
    can.heldBy = "left";
    can.p = [-.22, .9, .14];
    w.hands.left.holds = can.id;
    w.hands.left.tracked = true;
    w.men.Vince.handR = [-.55, .79, .17];
    expect(standingOrders(all, head).map(o => o.things)).toEqual([1, 1, 1, 1, 1]);
    const stage: Stage = { root: new THREE.Group(), scene: new THREE.Scene(), tier,
      camera: new THREE.PerspectiveCamera(), standIn: (id, o) => markStandIn(id, o) };
    const shop = buildShopScene(stage, { config, clock, random: createRandom(1987) }, { createCanvas: () => null });
    const original = drawnThings(all).map(t => t.id).sort();
    const hidden = singles.at(-1)!;
    let model: THREE.Object3D | undefined;
    let checked = 0;
    const draw = (tick: number) => {
      w.tick = tick + 1;
      shop.draw(w, { tick, tier, frame: -1, next: null, seed: 1987, diagnostic: "none", shutter: 0, captions: false }, closed, 500);
      return stage.root.getObjectByName("shop.active.props")!.children.filter(m => m.visible && m.userData.thingId);
    };
    const sample = (label: string, tick: number, p: Vec3) => {
      const models = draw(tick);
      expect(models.map(m => m.userData.thingId).sort(), label + " " + tick).toEqual(original);
      expect(models.length).toBe(48);
      const copies = models.filter(m => m.userData.thingId === can.id);
      expect(copies).toHaveLength(1);
      model ??= copies[0]!;
      expect(copies[0] === model).toBe(true);
      const actual = middleOfModel(copies[0]!);
      p.forEach((x, i) => expect(actual[i]).toBeCloseTo(x, 8));
      can.q.forEach((x, i) => expect(copies[0]!.quaternion.toArray()[i]).toBeCloseTo(x, 8));
      checked++;
    };
    const protect = (tick: number) => {
      const ordinary = (things: Thing[]) => {
        w.things.list = things;
        const ids = draw(tick).map(m => m.userData.thingId).sort();
        expect(ids).toEqual(drawnThings(things).map(t => t.id).sort());
        expect(ids).not.toContain(can.id);
        w.things.list = all;
      };
      const alternative = { ...hidden, id: "made.501", data: { ...hidden.data, made: "made.501" } };
      if (base === 47) {
        ordinary([...all, alternative]); // no overflow at take
        return;
      }
      ordinary(all.filter(t => t !== can)); // no source
      ordinary([...all, { ...can }]); // ambiguous source
      ordinary([...all, { ...hidden }]); // ambiguous overflow identity
      const change = (patch: Partial<Thing>) => ordinary(all.map(t => t === hidden ? { ...hidden, ...patch } : t));
      change(alternative);
      change({ kind: "print" });
      change({ heldBy: "right", where: "hand" });
      change({ asleep: false });
      change({ v: [0, .01, 0] });
      change({ w: [0, 0, .01] });
      change({ data: { ...hidden.data, path: true } });
      change({ data: { ...hidden.data, bought: "bought.80" } });
      ordinary(all.map(t => t === can ? { ...can, data: { ...can.data, bought: "bought.81" } } : t));
    };
    try {
      sample("grip", e.tick, can.p);
      for (let i = 1; i <= 3; i++) {
        e.advanceTicks(3 * clock.tickHz);
        w.tick = e.tick;
        e.readWorld(w);
        const answer = e.useItem({ item: "hairspray", kind: "spray", men: ["Vince"] },
          { uid: can.id, kind: "hairspray" }).resolutions[0]!;
        expect(answer.newTemper).toBe(i);
        if (i === 3) expect(answer.answerBack).toEqual({ kind: "vince_take_item", itemUid: can.id });
      }
      const mem = newKeepMemory(), since = e.tick, end = since + 160;
      for (let tick = since; tick <= end + 1; tick++) {
        if (tick > since) e.advanceTicks(1);
        w.tick = tick;
        stepBought(w, tick, clock);
        if (tick > since) w.hands.left.holds = null;
        e.readWorld(w);
        const over = tick === end && e.onHandEnd().returnedVinceUids.includes(can.id);
        const k = keepStep(w, tick, mem, e.drainVinceTook(), over, TABLE.feltY, TABLE.feltRadius);
        e.keptOfTick(k.orders, k.taken, k.back, k.changed ? mem.kept : null);
        e.syncWorld(w);
        if (tick === since) {
          expect(k.taken).toEqual([can.id]);
          sample("take", tick, can.p);
        } else if (tick < end) {
          expect(can.where).toBe("away");
          const row = vinceKeptOf(w)[0]!;
          expect(row.id).toBe(can.id);
          const phase = tick - since;
          sample(phase === KEPT.catchTicks ? "catch" : phase === KEPT.restTicks ? "rest" : "carry", tick, keptAt(row, tick));
        } else if (tick === end) {
          expect(can.where).toBe("away");
          expect(vinceKeptOf(w)).toEqual([]);
          expect(k.back.map(row => row.id)).toEqual([can.id]);
          sample("back", tick, k.back[0]!.p);
        } else {
          expect(can.where).toBe("air");
          sample("air", tick, can.p);
          stepAlone(all, can, clock);
          sample("flight-step", tick + 1, can.p);
        }
      }
      expect(checked).toBe(164);
      console.log({ tier, base, since, end, checked, id: can.id });
      // Replay a separate take with the same world. Mutations here are
      // isolated draw inputs, not part of the uninterrupted trace above.
      can.where = "hand";
      can.heldBy = "left";
      w.hands.left.holds = can.id;
      const fresh = newKeepMemory();
      const publish = (tick: number, start: boolean, over: boolean) => {
        w.tick = tick;
        const k = keepStep(w, tick, fresh, start ? [can.id] : [], over, TABLE.feltY, TABLE.feltRadius);
        e.keptOfTick(k.orders, k.taken, k.back, k.changed ? fresh.kept : null);
        e.syncWorld(w);
      };
      publish(end + 3, true, false);
      stepBought(w, end + 4, clock);
      w.hands.left.holds = null;
      expect(String(can.where)).toBe("away");
      publish(end + 4, false, false);
      if (base === 48) {
        const invalidated = structuredClone(fresh);
        hidden.asleep = false;
        const next = keepStep(w, end + 5, invalidated, [], false, TABLE.feltY, TABLE.feltRadius);
        hidden.asleep = true;
        expect(next.changed).toBe(true);
        expect(invalidated.kept[0]).not.toHaveProperty("overflow");
        const release = keepStep(w, end + 6, invalidated, [], true, TABLE.feltY, TABLE.feltRadius);
        expect(release.back[0]).not.toHaveProperty("overflow");
      } else expect(fresh.kept[0]).not.toHaveProperty("overflow");
      protect(end + 4);
      publish(end + 5, false, true);
      protect(end + 5);
      if (base === MAX_DRAWN_THINGS) {
        expect(draw(end + 5).some(m => m.userData.thingId === can.id)).toBe(true);
        expect(draw(end + 6).some(m => m.userData.thingId === can.id)).toBe(false);
      }
    } finally { shop.dispose(); }
  },
);
