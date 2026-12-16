// The shop's fixed test view `shop.things`: "all eighteen things in rows on the felt" (kit/07-QUALITY-BAR.md).
// src/shop/showrows.ts gives the places, the view and the press; the table makes the things (world.shop.show) or,
// where it has not, the shop's drawer shows its own models. Every step here is counted in ticks.
import { describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, Thing, World } from "../src/core/world";
import { BOUGHT, KINDS } from "../src/scenes/table/kinds";
import { TABLE, VIEW_FROM_SEAT } from "../src/scenes/table/layout";
import { tablePort } from "../src/hands/table-port";
import { thingIdsOfOrder } from "../src/shop/buying";
import { cardHands } from "../src/shop/cardhands";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { gagNames } from "../src/shop/gags";
import { SHOW, SHOW_FRAME, SHOW_PRESET, SHOW_PRESS, VIEW_SHOP_THINGS, placeShownInList, showFeedOf, shownOf, shownThings, shownUid, showSource, type ShowFeed } from "../src/shop/showrows";
import { MAX_DRAWN_THINGS, SHOP_MODEL_OF_KIND } from "../src/shop/things";

const things = shownThings();
const gapOf = (a: (typeof things)[number], b: (typeof things)[number]): number =>
  Math.max(Math.abs(a.p[0] - b.p[0]) - a.half[0] - b.half[0], Math.abs(a.p[2] - b.p[2]) - a.half[1] - b.half[1]);

describe("the eighteen in rows: the places", () => {
  it("every thing of the shop once, each buy under its own order, each thing under the table's id", () => {
    const items = [...new Set(things.map((t) => t.item))];
    expect(items.length).toBe(18);
    expect([...items].sort()).toEqual(SHOP_ITEMS.map((i) => i.id).sort());
    const uids = [...new Set(things.map((t) => t.uid))];
    expect(uids).toEqual(Array.from({ length: 18 }, (_, i) => shownUid(i + 1)));
    for (const uid of uids) {
      const of = things.filter((t) => t.uid === uid);
      const b = BOUGHT[of[0]!.item]!;
      expect(of.length).toBe(b.count);
      expect(of.map((t) => t.id)).toEqual(thingIdsOfOrder(uid, b.count));
      for (const t of of) expect(t.kind).toBe(b.kind);
    }
    expect(things.length).toBe(21);
    expect(new Set(things.map((t) => t.id)).size).toBe(21);
  });

  it("each stands on the felt, inside its edge, and touches no other and not the house card", () => {
    for (const t of things) {
      const size = KINDS[t.kind]!.size;
      expect(t.p[1] - size[1] / 2).toBeCloseTo(TABLE.feltY, 9);
      expect(t.half).toEqual([size[0] / 2, size[2] / 2]);
      for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]] as const) expect(Math.hypot(t.p[0] + sx * t.half[0], t.p[2] + sz * t.half[1])).toBeLessThanOrEqual(TABLE.feltRadius - SHOW.edgeM);
    }
    for (const a of things) for (const b of things) if (a !== b) expect(gapOf(a, b), `${a.id} and ${b.id}`).toBeGreaterThanOrEqual((a.uid === b.uid ? SHOW.gapInBuyM : 0.02) - 1e-9);
    const card = KINDS.house_card!.size;
    const cardAt = { p: [0.005, TABLE.feltY, 0.286], half: [card[0] / 2, card[2] / 2] } as unknown as (typeof things)[number];
    for (const t of things) expect(gapOf(t, cardAt), t.id).toBeGreaterThan(0);
  });

  it("four rows from the back to the front, each row's things from left to right", () => {
    expect(SHOW.rows.length).toBe(4);
    for (let i = 1; i < SHOW.rows.length; i++) expect(SHOW.rows[i]!.z).toBeGreaterThan(SHOW.rows[i - 1]!.z);
    let n = 0;
    for (const row of SHOW.rows) {
      let lastX = -Infinity;
      for (const item of row.things) {
        n += 1;
        const of = things.filter((t) => t.uid === shownUid(n));
        expect(of[0]!.item).toBe(item);
        for (const t of of) {
          expect(t.p[2]).toBe(row.z);
          expect(t.p[0]).toBeGreaterThan(lastX);
          lastX = t.p[0];
        }
      }
    }
    // The tallest things stand in the back row.
    const tall = things.filter((t) => KINDS[t.kind]!.size[1] > 0.29).map((t) => t.p[2]);
    expect(tall.length).toBe(2);
    for (const z of tall) expect(z).toBe(SHOW.rows[0]!.z);
  });

  it("what the table is told: one row for each buy, the place of each of its things, the felt bare", () => {
    const feed = showFeedOf(things);
    expect(feed.bare).toBe(true);
    expect(feed.rows.length).toBe(18);
    for (const row of feed.rows) {
      expect(row.at.length).toBe(BOUGHT[row.item]!.count);
      expect(row.p).toEqual(row.at[0]);
      expect(row.yaw).toBe(0);
    }
  });
});

describe("the eighteen in rows: the view and the preset", () => {
  it("the page names the view with the shop's numbers, over the player's seat and looking down at the felt", () => {
    const view = gameViews[VIEW_SHOP_THINGS.name]!;
    expect(VIEW_SHOP_THINGS.name).toBe("shop.things");
    expect(view.from).toEqual(VIEW_SHOP_THINGS.from);
    expect(view.aim).toEqual(VIEW_SHOP_THINGS.aim);
    expect(view.fovDegrees).toBe(VIEW_SHOP_THINGS.fieldOfViewDegrees);
    expect(VIEW_SHOP_THINGS.from[2]).toBe(VIEW_FROM_SEAT.from[2]);
    expect(VIEW_SHOP_THINGS.from[1]).toBeGreaterThan(VIEW_FROM_SEAT.from[1]);
    // Every thing's middle is inside the picture at 16:9.
    const f = VIEW_SHOP_THINGS.from, a = VIEW_SHOP_THINGS.aim;
    const fwd = [a[0] - f[0], a[1] - f[1], a[2] - f[2]];
    const fl = Math.hypot(fwd[0]!, fwd[1]!, fwd[2]!);
    const z = fwd.map((v) => v / fl);
    const x = [-z[2]! / Math.hypot(z[0]!, z[2]!), 0, z[0]! / Math.hypot(z[0]!, z[2]!)];
    const y = [x[1]! * z[2]! - x[2]! * z[1]!, x[2]! * z[0]! - x[0]! * z[2]!, x[0]! * z[1]! - x[1]! * z[0]!];
    const tanV = Math.tan((VIEW_SHOP_THINGS.fieldOfViewDegrees * Math.PI) / 360);
    for (const t of things) {
      for (const top of [0, KINDS[t.kind]!.size[1] / 2]) {
        const d = [t.p[0] - f[0], t.p[1] + top - f[1], t.p[2] - f[2]];
        const depth = d[0]! * z[0]! + d[1]! * z[1]! + d[2]! * z[2]!;
        expect(depth).toBeGreaterThan(VIEW_SHOP_THINGS.near);
        expect(Math.abs(d[0]! * x[0]! + d[1]! * x[1]! + d[2]! * x[2]!) / depth, t.id).toBeLessThan((tanV * 16) / 9);
        expect(Math.abs(d[0]! * y[0]! + d[1]! * y[1]! + d[2]! * y[2]!) / depth, t.id).toBeLessThan(tanV);
      }
    }
  });

  it("the preset is no gag and no played night: hands at rest and the one press", () => {
    const preset = gamePresets[SHOW_PRESET]!;
    expect(SHOW_PRESET.startsWith("shop.")).toBe(false);
    expect(preset.autoplay).toBe(false);
    expect(preset.gag).toBeUndefined();
    expect(typeof preset.hands).toBe("function");
    expect(gagNames()).not.toContain(SHOW_PRESET);
    expect(preset.seconds * 30).toBeGreaterThan(SHOW_FRAME);
  });

  it("the press is given once, on the first tick", () => {
    const empty = (): Inputs => ({ presses: [] }) as unknown as Inputs;
    const source = showSource({ name: "rest", at: () => empty() } as never);
    const world = {} as World;
    expect(source.at(0, world).presses).toEqual([SHOW_PRESS]);
    expect(source.at(1, world).presses).toEqual([]);
    expect(source.at(2, world).presses).toEqual([]);
  });
});

describe("the eighteen in rows: in a night", () => {
  it("the preset's night: the table is told for one tick, the things are kept, nothing is paid, a buy after it is the night's first order", () => {
    const night = startNight({ preset: SHOW_PRESET, seed: 1987 });
    const world = night.engine.world as World;
    const shop = (): { show?: ShowFeed } => world.shop as never;
    const dollars = (): number | undefined => world.game.view?.seats.You.dollars;
    const money = dollars();
    let told = 0;
    let toldRows = 0;
    for (let i = 0; i < SHOW_FRAME * 2; i++) {
      night.engine.step(1);
      if (shop().show) {
        told += 1;
        toldRows = shop().show!.rows.length;
      }
    }
    expect(told).toBe(1);
    expect(toldRows).toBe(18);
    expect(shownOf(world).length).toBe(21);
    expect(shownOf(world).map((t) => t.id)).toEqual(things.map((t) => t.id));
    expect(dollars()).toBe(money);
    expect(world.shop.orders.length).toBe(0);
    expect(world.shop.bought.length).toBe(0);
    expect(world.shop.spends.length).toBe(0);
    expect(world.shop.held.length).toBe(0);
    // A buy after it takes the night's first order's name, never a shown thing's.
    let pressed = false;
    const base = cardHands([], tablePort, config, world.tick);
    night.setSource({ name: base.name, at: (tick: number, w: Readonly<World>): Inputs => { const inputs = base.at(tick, w); if (!pressed) { pressed = true; inputs.presses.push("shop.buy:ball"); } return inputs; } } as never);
    let waited = 0;
    for (; waited < 600 && world.shop.orders.length === 0 && world.shop.bought.length === 0; waited++) night.engine.step(1);
    console.log(`the order of the buy after the show was in world.shop after ${waited} ticks`);
    const after = [...world.shop.orders.map((o) => o.uid), ...world.shop.bought.map((o) => o.uid)];
    expect(after).toEqual(["bought.1"]);
    expect(things.some((t) => t.uid === after[0])).toBe(false);
    expect(shownUid(1)).toBe("bought.901");
    expect(shownUid(18)).toBe("bought.918");
    // No played night has the list.
    const plain = startNight({ preset: "night.later", seed: 1987 });
    plain.engine.step(SHOW_FRAME * 2);
    expect(shownOf(plain.engine.world as World).length).toBe(0);
    expect((plain.engine.world.shop as never as { show?: unknown }).show).toBeUndefined();
  });

  it("the drawer's list: each thing the table has not made is put in as the shop's own model, a made one is left to the table", () => {
    const list: Thing[] = [];
    expect(placeShownInList(list, things, [])).toBe(21);
    expect(list.length).toBe(21);
    for (const t of list) {
      expect(SHOP_MODEL_OF_KIND[t.kind as keyof typeof SHOP_MODEL_OF_KIND], t.kind).toBeTruthy();
      expect((t.data as { bought?: string }).bought).toMatch(/^bought\.\d+$/);
      expect(t.where).toBe("felt");
      expect(t.heldBy).toBeNull();
    }
    // Again into the same list: none twice.
    expect(placeShownInList(list, things, [])).toBe(0);
    // The table has made the first three: they are the table's.
    const made = things.slice(0, 3).map((t) => ({ id: t.id, where: "felt" }) as unknown as Thing);
    const second: Thing[] = [];
    expect(placeShownInList(second, things, made)).toBe(18);
    expect(second.some((t) => made.some((m) => m.id === t.id))).toBe(false);
    // Never past the drawer's count.
    const full: Thing[] = Array.from({ length: MAX_DRAWN_THINGS - 2 }, (_, i) => ({ id: `x${i}` }) as unknown as Thing);
    expect(placeShownInList(full, things, [])).toBe(2);
    expect(full.length).toBe(MAX_DRAWN_THINGS);
    expect(placeShownInList([], [], [])).toBe(0);
  });
});
