import * as THREE from "three";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { markStandIn } from "../../src/core/parts";
import { createRandom } from "../../src/core/random";
import { emptyWorld, type Stage, type Thing, type Vec3 } from "../../src/core/world";
import { serveOrder, stepBought } from "../../src/scenes/table/bought";
import { TABLE } from "../../src/scenes/table/layout";
import { makeThing } from "../../src/scenes/table/things";
import type { BallBack } from "../../src/shop/ballback";
import { buildShopScene } from "../../src/shop/draw3d";
import { createShopEngine } from "../../src/shop/engine";
import { keptAt } from "../../src/shop/kept";
import type { HouseCardState } from "../../src/shop/menu";
import { CUTTER } from "../../src/shop/stockcutter";
import { MAX_DRAWN_THINGS } from "../../src/shop/things";
import { KEEP, keepStep, newKeepMemory, vinceKeptOf } from "../../src/shop/vincekeeps";
import { middleOfModel } from "../shop.things-helper";

const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again",
  view: "grid", selectedItemId: null, hoveredItemId: null };
const clock = clockNumbers();

// The player grip, Vince's decision and hand-end tick are inputs. The purchase, served things,
// take/return, table acceptance, world publication and headless shop scene are production paths.
function fixture(item: "hairspray" | "dice" | "ball", tier: "rough" | "film") {
  const w = emptyWorld(config, 1987);
  const e = createShopEngine();
  e.buyDirect(item);
  e.advanceTicks(10 * clock.tickHz);
  w.tick = e.tick;
  e.syncWorld(w);
  const uid = e.buying.purchaseHistory.at(-1)!.uid;
  const things = serveOrder(w.things, uid, item, e.tick, e.tick, clock);
  expect(things).toHaveLength(item === "dice" ? 2 : 1);
  things.forEach((t, i) => {
    t.data.path = false;
    t.where = i === 0 ? "hand" : "table";
    t.heldBy = i === 0 ? "left" : null;
    t.p = i === 0 ? [-.22, .9, .14] : [.1, .76, .1];
  });
  w.hands.left.holds = uid;
  w.hands.left.tracked = true;
  w.men.Vince.handR = [-.55, .79, .17];
  const since = w.tick, end = since + 160;
  const mem = newKeepMemory();
  const step = (tick: number) => {
    w.tick = tick;
    stepBought(w, tick, clock);
    if (tick > since) w.hands.left.holds = null;
    const k = keepStep(w, tick, mem, tick === since ? [uid] : [], tick === end, TABLE.feltY, TABLE.feltRadius);
    e.keptOfTick(k.orders, k.taken, k.back, k.changed ? mem.kept : null);
    e.syncWorld(w);
    w.tick = tick + 1;
    return k;
  };
  expect(step(since).taken).toEqual(things.map(t => t.id));
  for (let tick = since + 1; tick < end; tick++) step(tick);
  expect(vinceKeptOf(w).map(k => k.id)).toEqual(things.map(t => t.id));
  expect(things.every(t => t.where === "away")).toBe(true);
  const stage: Stage = { root: new THREE.Group(), scene: new THREE.Scene(), tier,
    camera: new THREE.PerspectiveCamera(), standIn: (id, o) => markStandIn(id, o) };
  const shop = buildShopScene(stage, { config, clock, random: createRandom(1987) }, { createCanvas: () => null });
  const draw = () => {
    shop.draw(w, { tick: w.tick - 1, tier, frame: -1, next: null, seed: 1987, diagnostic: "none", shutter: 0, captions: false }, closed, 500);
    const props = stage.root.getObjectByName("shop.active.props")!;
    expect(props.visible).toBe(true);
    return props.children.filter(child => child.visible && child.userData.thingId);
  };
  const check = (t: Thing, p: Vec3, label: string) => {
    const rows = draw().filter(child => child.userData.thingId === t.id);
    expect(rows, label + " " + t.id + " tick " + (w.tick - 1)).toHaveLength(1);
    const model = rows[0]!;
    expect(model.userData.boughtUid).toBe(uid);
    expect(model.userData.kind).toBe(t.kind);
    const middle = middleOfModel(model);
    p.forEach((x, i) => expect(middle[i]).toBeCloseTo(x, 8));
    t.q.forEach((x, i) => expect(model.quaternion.toArray()[i]).toBeCloseTo(x, 8));
  };
  return { w, end, things, step, check, draw, shop };
}

for (const tier of ["rough", "film"] as const) {
  it.each(["hairspray", "dice"] as const)(tier + ": %s remains visible on each release tick", item => {
    const { w, end, things, step, check, shop } = fixture(item, tier);
    try {
      for (let tick = end - 1; tick <= end + (things.length - 1) * KEEP.betweenTicks + 1; tick++) {
        if (tick >= end) step(tick);
        const back = (w.shop as { back?: BallBack[] }).back ?? [];
        const kept = vinceKeptOf(w);
        const before = structuredClone({ things, back, kept });
        things.forEach((t, i) => {
          const release = end + i * KEEP.betweenTicks;
          const returning = back.find(r => r.id === t.id);
          const held = kept.find(r => r.id === t.id);
          expect(Boolean(held)).toBe(tick < release);
          expect(Boolean(returning)).toBe(tick === release);
          expect(t.where).toBe(tick <= release ? "away" : "air");
          if (held) check(t, keptAt(held, tick), "kept");
          else if (returning) {
            check(t, returning.p, "back");
            check(t, returning.p, "same frame again");
          } else check(t, t.p, "table");
        });
        expect({ things, back, kept }).toEqual(before);
      }
    } finally { shop.dispose(); }
  });
}

it("a stale back cannot override a live row or invent a missing or ambiguous purchase", () => {
  const { w, end, things, step, check, draw, shop } = fixture("hairspray", "rough");
  try {
    const t = things[0]!;
    const row = step(end).back[0]!;
    const original = w.things.list;
    const absent = (source: Thing[], back: BallBack[]) => {
      w.things.list = source;
      Object.assign(w.shop, { back });
      expect(draw().map(o => o.userData.thingId)).toEqual([]);
    };
    absent([], [row]);
    absent([t], []);
    absent([t], [row, { ...row, p: [.1, 1, .2] }]);
    absent([t], [{ ...row, p: [NaN, 0, 0] }]);
    absent([t], [{ ...row, v: [0, Infinity, 0] }]);
    absent([{ ...t, data: {} }], [row]);
    absent([{ ...t, data: { ...t.data, bought: "bought.987" } }], [row]);
    absent([{ ...t, kind: "lighter" }], [row]);
    absent([t, { ...t }], [row]);
    absent([{ ...t, id: CUTTER, kind: CUTTER, data: { place: CUTTER } }], [{ ...row, id: CUTTER }]);
    w.things.list = original;
    Object.assign(w.shop, { back: [row] });
    step(end + 1);
    expect(t.where).toBe("air");
    t.p = [.2, 1, .14];
    Object.assign(w.shop, { back: [row] });
    check(t, t.p, "stale");
  } finally { shop.dispose(); }
});

it("does not take over ball returns or override a full drawer", () => {
  const ball = fixture("ball", "rough");
  try {
    const row = ball.step(ball.end).back[0]!;
    const t = ball.things[0]!;
    // Ball catch drawing owns this pose, not the generic return path.
    Object.assign(ball.w.shop, { ballHeld: [{ id: t.id, man: "Vince", since: ball.end - 48,
      hand: t.p, p: t.p, backTick: ball.end, back: { p: row.p, v: row.v, how: "roll" } }] });
    ball.check(t, row.p, "ball");
  } finally { ball.shop.dispose(); }
  const { w, end, step, draw, shop } = fixture("hairspray", "rough");
  try {
    step(end);
    const ids = Array.from({ length: MAX_DRAWN_THINGS }, (_, i) => {
      const id = "made." + i;
      return makeThing(w.things, "quarter", [.01 * i, .76, .1], { id, data: { made: id } }).id;
    });
    expect(draw().map(o => o.userData.thingId)).toEqual(ids);
  } finally { shop.dispose(); }
});
