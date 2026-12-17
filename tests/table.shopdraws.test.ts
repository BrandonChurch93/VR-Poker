// The nine bought things whose model the shop has built are never drawn by the table (rulings B441 (3), B500 (1),
// B507 (2) and B522 (5)). Their stand-in flags are out of src/scenes/table/draw.ts: the table passes over a
// bought thing while the shop's scene is up, makes no shape for a kind of the nine at any time, and fails by the
// part's name if it is asked to draw one with no drawer of the shop's on the stage.
//
// What is held here:
//   The ten played nights (tests/table.helpers.ts, `PLAYED_NIGHTS`: the engine's night.later, seeds 1 to 10, the
//   made-up player's hands playing), each played from the preset's start to tick 3,600, on the rough tier and on
//   the film tier. In each night the nine are ordered by the page's own press, `shop.buy:<item>`, one every 300
//   ticks from tick 30, in an order that turns by one with each seed (the money of a night pays for six or seven
//   of them, so every one of the nine comes first in some night). The night's world is the engine's; the table
//   and the shop are built on one stage with no browser, the table first, and both draw the world on every tick.
//   Counted for each of the nine on each tier: the nights it was ordered in (it was served or bought), the nights
//   a thing of it lay in the room, and the nights the shop's drawer showed a model of it. Each is at least one.
//   On no tick does the table's draw fail, and at each night's end no shape of the table's stands for one of the
//   nine and nothing on the stage is flagged as a stand-in of one.
// The second half is the other side: with no drawer of the shop's, a bought thing of each of the nine makes the
// table's draw fail and name the part, and no shape is made first.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn, STAND_IN_MARK } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { system as tableSystem } from "../src/scenes/table";
import { FLAGGED_PARTS, SHOP_DRAWN_PARTS } from "../src/scenes/table/draw";
import { BOUGHT, KINDS } from "../src/scenes/table/kinds";
import { buildShopScene } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { PLAYED_NIGHTS } from "./table.helpers";

/** The items of the menu whose model the shop has built, and each one's part. */
const NINE: Record<string, string> = {
  darts: "shop.item.darts",
  ball: "shop.item.ball",
  boombox: "shop.item.boombox",
  hairspray: "shop.item.hairspray",
  flare: "shop.item.flare",
  bottle_rocket: "shop.item.bottle-rocket",
  extinguisher: "shop.item.extinguisher",
  clippers: "shop.item.clippers",
  tonic: "shop.item.tonic",
};
const ITEMS = Object.keys(NINE);
const PARTS = Object.values(NINE);
/** Each night is played from the preset's start to this tick. */
const PLAYED_TO = PLAYED_NIGHTS.looks[PLAYED_NIGHTS.looks.length - 1];
const FIRST_ORDER = 30;
const BETWEEN_ORDERS = 300;

const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };
const frame = (tick: number, tier: "rough" | "film"): FrameInfo => ({ tick, shutter: 0, next: null, frame: -1, seed: 0, tier, diagnostic: "none", captions: false });

/** The table and, if asked, the shop on one stage, as in the game: the table first. */
const build = async (tier: "rough" | "film", withTheShop: boolean) => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  await tableSystem.build!(stage, ctx);
  const shop = withTheShop ? buildShopScene(stage, ctx, { createCanvas: () => null }) : null;
  return { root, shop };
};

/** The table's shapes that stand for one of the nine, and every flag of one of the nine parts: none is wanted. */
const tableShapesOfTheNine = (root: THREE.Object3D, world: World): string[] => {
  const found: string[] = [];
  const shopScene = root.getObjectByName("shop.scene");
  const kinds = new Set(ITEMS.map((item) => BOUGHT[item].kind));
  const ids = new Set(world.things.list.filter((t) => kinds.has(t.kind)).map((t) => t.id));
  root.traverse((o) => {
    if (PARTS.includes(o.userData[STAND_IN_MARK] as string)) found.push(`${o.name} is flagged ${o.userData[STAND_IN_MARK]}`);
    for (let up: THREE.Object3D | null = o; up; up = up.parent) if (up === shopScene) return;
    if (ids.has(o.name) || [...kinds].some((k) => o.name === `every ${k}`)) found.push(`the table's shape ${o.name}`);
  });
  return found;
};

describe("the nine bought things the shop has built are the shop's to draw", () => {
  it("the nine are parts of kinds of the buy menu, named by the table's drawer as the shop's, and no file of the table's calls standIn with one of them", async () => {
    for (const [item, part] of Object.entries(NINE)) {
      expect(BOUGHT[item], item).toBeTruthy();
      expect(KINDS[BOUGHT[item].kind].part, item).toBe(part);
      expect(FLAGGED_PARTS, part).toContain(part);
    }
    // The nine of the played nights below, and the three built since (Dec 15, 2026, the lead's B8030, by the shop's
    // builder: the loose quarter, the print and the single cracker have their model; tests/shop.flags.test.ts).
    expect([...SHOP_DRAWN_PARTS].sort()).toEqual([...PARTS, "shop.item.quarters", "shop.item.camera", "shop.item.firecrackers"].sort());
    const { readFileSync } = await import("node:fs");
    const text = readFileSync("src/scenes/table/draw.ts", "utf8");
    for (const part of PARTS) expect(text.includes(`standIn("${part}"`), part).toBe(false);
  });

  for (const tier of ["rough", "film"] as const)
    it(`${tier} tier: over the ten played nights, each to tick ${PLAYED_TO}, every one of the nine is ordered, lies in the room and is shown by the shop's drawer; the table's draw never fails and makes no shape for one`, { timeout: 120_000 }, async () => {
      const { root, shop } = await build(tier, true);
      expect(root.userData.shopDrawsBought).toBe(true);
      const ordered: Record<string, number> = {};
      const inTheRoom: Record<string, number> = {};
      const shown: Record<string, number> = {};
      let draws = 0;
      for (const seed of PLAYED_NIGHTS.seeds) {
        const script = ITEMS.map((_, i) => ({ tick: FIRST_ORDER + BETWEEN_ORDERS * i, presses: [`shop.buy:${ITEMS[(i + seed) % ITEMS.length]}`] }));
        const night = startNight({ preset: PLAYED_NIGHTS.preset, seed, autoplay: PLAYED_NIGHTS.autoplay, script });
        const world = night.engine.world;
        const was = { ordered: new Set<string>(), inTheRoom: new Set<string>(), shown: new Set<string>() };
        for (let tick = 1; tick <= PLAYED_TO; tick++) {
          night.engine.step(1);
          try {
            tableSystem.draw!(world, frame(tick, tier));
          } catch (e) {
            throw new Error(`seed ${seed}, tick ${tick}, ${tier}: the table's draw failed: ${(e as Error).message}`);
          }
          shop!.draw(world, frame(tick, tier), closed, 500);
          draws++;
          if (world.shop.serve) was.ordered.add(world.shop.serve.item);
          for (const b of world.shop.bought) was.ordered.add(b.item);
          for (const item of ITEMS) if (world.things.list.some((t) => t.kind === BOUGHT[item].kind && t.where !== "away" && typeof t.data?.bought === "string" && t.data.bought.length > 0)) was.inTheRoom.add(item);
          const props = root.getObjectByName("shop.scene")?.getObjectByName("shop.active.props");
          for (const c of props?.children ?? []) if (c.visible && typeof c.userData.item === "string") was.shown.add(c.userData.item);
        }
        expect(tableShapesOfTheNine(root, world), `seed ${seed}, at the night's end`).toEqual([]);
        for (const item of ITEMS) {
          if (was.ordered.has(item)) ordered[item] = (ordered[item] ?? 0) + 1;
          if (was.inTheRoom.has(item)) inTheRoom[item] = (inTheRoom[item] ?? 0) + 1;
          if (was.shown.has(item)) shown[item] = (shown[item] ?? 0) + 1;
        }
      }
      expect(draws).toBe(PLAYED_NIGHTS.seeds.length * PLAYED_TO);
      console.log(`${tier}: nights of ${PLAYED_NIGHTS.seeds.length} in which each was ordered / lay in the room / was shown by the shop's drawer: ${ITEMS.map((item) => `${item} ${ordered[item] ?? 0}/${inTheRoom[item] ?? 0}/${shown[item] ?? 0}`).join(", ")}; ${draws} draws of the table, 0 failed`);
      for (const item of ITEMS) {
        expect(ordered[item] ?? 0, `${item} was ordered in some night`).toBeGreaterThanOrEqual(1);
        expect(inTheRoom[item] ?? 0, `a bought ${item} lay in the room in some night`).toBeGreaterThanOrEqual(1);
        expect(shown[item] ?? 0, `the shop's drawer showed a ${item} in some night`).toBeGreaterThanOrEqual(1);
      }
      shop!.dispose();
      expect(root.userData.shopDrawsBought).toBeUndefined();
    });

  /**
   * What one reading without the shop's drawer is faulted for, or null (the lead's B10415). `inTheRoomAt` is the
   * first tick of the world on which a bought thing of the item's kind is in the room, `failedAt` the first tick
   * the table's draw failed (each -1 with none by the search's end); the search ends on the first of the two.
   */
  const faultOf = (item: string, r: { inTheRoomAt: number; failedAt: number; said: string; shapes: string[] }): string | null => {
    if (r.failedAt > 0 && r.failedAt !== r.inTheRoomAt) return `the draw failed on tick ${r.failedAt} with no bought ${item} in the room`;
    if (r.inTheRoomAt < 0) return `no bought ${item} came into the room by tick ${PLAYED_TO}`;
    if (r.inTheRoomAt <= FIRST_ORDER) return `a bought ${item} was in the room on tick ${r.inTheRoomAt}, no later than its order on tick ${FIRST_ORDER}`;
    if (r.failedAt !== r.inTheRoomAt) return `a bought ${item} was in the room on tick ${r.inTheRoomAt} and the draw did not fail on it`;
    if (!r.said.includes(NINE[item])) return `the failure does not name ${NINE[item]}: ${r.said}`;
    const others = PARTS.filter((p) => p !== NINE[item] && r.said.includes(p));
    if (others.length > 0) return `the failure names another part: ${others.join(", ")}`;
    if (r.shapes.length > 0) return `the table made a shape for it: ${r.shapes.join("; ")}`;
    return null;
  };

  it("the reading faults a failure before the thing is in the room, none on its first tick there, a thing that never comes, another part's name and a shape of the table's", () => {
    const good = { inTheRoomAt: 940, failedAt: 940, said: `the part ${NINE.boombox}.`, shapes: [] as string[] };
    expect(faultOf("boombox", good)).toBeNull();
    expect(faultOf("boombox", { ...good, inTheRoomAt: -1, failedAt: 939 })).toContain("with no bought boombox in the room");
    expect(faultOf("boombox", { ...good, failedAt: -1 })).toContain("did not fail on it");
    expect(faultOf("boombox", { ...good, inTheRoomAt: -1, failedAt: -1 })).toContain(`by tick ${PLAYED_TO}`);
    expect(faultOf("boombox", { ...good, inTheRoomAt: FIRST_ORDER, failedAt: FIRST_ORDER })).toContain("no later than its order");
    expect(faultOf("boombox", { ...good, said: `the part ${NINE.ball}.` })).toContain("does not name");
    expect(faultOf("boombox", { ...good, said: `the part ${NINE.boombox}. the part ${NINE.ball}.` })).toContain("another part");
    expect(faultOf("boombox", { ...good, shapes: ["the table's shape every boombox"] })).toContain("made a shape");
  });

  it("with no drawer of the shop's on the stage, a bought thing of each of the nine makes the table's draw fail by the part's name on the first tick it is in the room, and no shape is made for it", { timeout: 60_000 }, async () => {
    for (const tier of ["rough", "film"] as const) {
      const { root } = await build(tier, false);
      expect(root.userData.shopDrawsBought).toBeUndefined();
      expect(tableShapesOfTheNine(root, { things: { list: [] } } as unknown as World), "after the build").toEqual([]);
      for (const [index, item] of ITEMS.entries()) {
        const night = startNight({ preset: PLAYED_NIGHTS.preset, seed: PLAYED_NIGHTS.seeds[index], autoplay: PLAYED_NIGHTS.autoplay, script: [{ tick: FIRST_ORDER, presses: [`shop.buy:${item}`] }] });
        const world = night.engine.world;
        // Counted from the world, not from a number of ticks after the press (the lead's B10415): the tick is the
        // first on which the bought thing is in the room, looked for no further than the played nights' own end.
        // This says when the table is first asked for it, and nothing of where the thing was before that tick.
        let inTheRoomAt = -1;
        let failedAt = -1;
        let said = "";
        for (let tick = 1; tick <= PLAYED_TO && inTheRoomAt < 0 && failedAt < 0; tick++) {
          night.engine.step(1);
          if (world.things.list.some((t) => t.kind === BOUGHT[item].kind && t.where !== "away" && typeof t.data?.bought === "string" && t.data.bought.length > 0)) inTheRoomAt = tick;
          try {
            tableSystem.draw!(world, frame(tick, tier));
          } catch (e) {
            failedAt = tick;
            said = (e as Error).message;
          }
        }
        expect(faultOf(item, { inTheRoomAt, failedAt, said, shapes: tableShapesOfTheNine(root, world) }), `${item}, ${tier}, seed ${PLAYED_NIGHTS.seeds[index]}`).toBeNull();
      }
    }
  });
});
