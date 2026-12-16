// One copy of a bought thing (the lead's rulings B408 and B421, point 3, Dec 4, 2026). While the shop's scene is
// up, every thing that carries `data.bought` is drawn once, as the shop's model, at the pose of its entry in
// world.things, and the table's draw passes over it by the thing's own `data.bought`, not by its kind: the
// table's own lighter, glass, bottle and dice, which carry none, are drawn by the table. Taken down, the shop
// draws nothing and the table draws the bought things itself. The table and the shop are both built here, on
// one stage, with no browser. The rule was first made by the Sal scene's builder on an older state of the
// shop's drawer (agent/sal-serve-scratch, a960d637); this is the same rule on today's.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Quat, type Stage, type Thing, type World } from "../src/core/world";
import { system as tableSystem } from "../src/scenes/table";
import { BOUGHT, KINDS } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";
import { buildShopScene } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { boughtUidOf, drawnThings, SHOP_MODEL_OF_KIND } from "../src/shop/things";
import { middleOfModel, tableStandIn } from "./shop.things-helper";

const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };
const frame = (n = 0): FrameInfo => ({ frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" }) as unknown as FrameInfo;
const TURNED: Quat = (() => {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, 1.1, -0.2));
  return [q.x, q.y, q.z, q.w];
})();

/** The table and the shop on one stage, as in the game: the table first. */
const build = async (tier: "film" | "rough") => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  tableSystem.init(world, ctx);
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  await tableSystem.build!(stage, ctx);
  const shop = buildShopScene(stage, ctx, { createCanvas: () => null });
  const draw = (n: number) => {
    tableSystem.draw!(world, frame(n));
    shop.draw(world, frame(n), closed, 500);
  };
  return { world, root, shop, draw };
};

/** How many times the table draws a thing: a shown shape of its own, and every drawn row of a shape of many that names it or its liquid. */
const byTheTable = (root: THREE.Object3D, id: string): number => {
  let n = 0;
  const shopScene = root.getObjectByName("shop.scene");
  root.traverse((o) => {
    for (let up: THREE.Object3D | null = o; up; up = up.parent) if (up === shopScene || !up.visible) return;
    const many = o as THREE.InstancedMesh;
    if (many.isInstancedMesh && Array.isArray(many.userData.rows)) {
      for (let i = 0; i < many.count; i++) if (many.userData.rows[i] === id || many.userData.rows[i] === `${id} liquid`) n++;
    } else if ((o as THREE.Mesh).isMesh && o.name === id) n++;
    // The table's lighter with its hinged lid (src/scenes/table/lighterdraw.ts, B8141; in the tree since Dec 15,
    // 2026): one shown slot of the group `table.thing.lighter.hinged` for each lighter, named by userData.thingId.
    else if (o.parent?.name === "table.thing.lighter.hinged" && o.userData.thingId === id) n++;
  });
  return n;
};
/** The shop's shown models of a thing, under the group `shop.active.props` of the scene `shop.scene`. */
const byTheShop = (root: THREE.Object3D, id: string): THREE.Object3D[] => {
  const scene = root.getObjectByName("shop.scene");
  const props = scene?.getObjectByName("shop.active.props");
  if (!scene || !props || !scene.visible || !props.visible) return [];
  return props.children.filter((c) => c.visible && c.userData.thingId === id);
};
const millimetres = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 1000;

/**
 * The table's own things of kinds that are also bought: none carries `data.bought`. (A camera stood here until
 * Dec 15, 2026, drawn by the table as the flagged plain shape of a part with no model. The part is built now and
 * the table makes no shape for its kind: tests/shop.flags.test.ts holds that it fails by the part's name.)
 */
const ownThings = (world: World): Thing[] => {
  const y = (kind: string) => TABLE.feltY + KINDS[kind].size[1] / 2;
  const made = [
    makeThing(world.things, "lighter", [-0.18, y("lighter"), 0.25], { id: "own.lighter", owner: "You" }),
    makeThing(world.things, "die", [-0.12, y("die"), 0.25], { id: "own.die", owner: "You" }),
    makeThing(world.things, "die", [-0.1, y("die"), 0.25], { id: "own.die.2", owner: "You" }),
  ];
  const glass = world.things.list.find((t) => t.kind === "glass" && boughtUidOf(t) === null && t.where !== "away") ?? makeThing(world.things, "glass", [0.3, y("glass"), 0.3], { id: "own.glass", owner: "You" });
  const bottle = world.things.list.find((t) => t.kind === "whiskey_bottle" && boughtUidOf(t) === null && t.where !== "away") ?? makeThing(world.things, "whiskey_bottle", [-0.26, y("whiskey_bottle"), 0.22], { id: "own.bottle", owner: "You" });
  return [...made, glass, bottle];
};

describe("one copy of a bought thing: the shop's model, at the pose of its thing; the table's own things are the table's", () => {
  for (const tier of ["film", "rough"] as const)
    it(`${tier}: each of the eighteen bought, lying, turned in the air, and put away`, async () => {
      const { world, root, shop, draw } = await build(tier);
      const own = ownThings(world);
      expect(Object.keys(BOUGHT)).toHaveLength(18);
      let frames = 0;
      let worst = 0;
      Object.keys(BOUGHT).forEach((item, i) => {
        const uid = `bought.${i + 1}`;
        world.shop.bought = [{ uid, item, tick: i }];
        world.shop.gone = [];
        tableStandIn(world);
        const things = world.things.list.filter((t) => boughtUidOf(t) === uid);
        expect(things, item).toHaveLength(BOUGHT[item].count);
        for (const t of things) expect(SHOP_MODEL_OF_KIND[t.kind], t.kind).toBe(item);
        const check = (label: string) => {
          draw(++frames);
          for (const t of things) {
            expect(byTheTable(root, t.id), `${item} ${t.id} ${label}: copies by the table`).toBe(0);
            const models = byTheShop(root, t.id);
            expect(models, `${item} ${t.id} ${label}: copies by the shop`).toHaveLength(1);
            expect(models[0].userData.boughtUid).toBe(uid);
            expect(models[0].userData.item).toBe(item);
            expect(models[0].userData.kind).toBe(t.kind);
            // The pose: the model is turned as the thing is, and the middle of the model's box is on the thing's `p`.
            expect(models[0].quaternion.toArray().map((n) => +n.toFixed(9))).toEqual(t.q.map((n) => +n.toFixed(9)));
            const off = millimetres(middleOfModel(models[0] as never), t.p);
            worst = Math.max(worst, off);
            expect(off, `${item} ${t.id} ${label}: mm from the thing's place`).toBeLessThanOrEqual(0.5);
          }
          // The table's own things, of kinds that are bought too, in the same frame: once each, by the table.
          for (const t of own) {
            expect(byTheTable(root, t.id), `${t.id} while ${item} is out, ${label}`).toBeGreaterThanOrEqual(1);
            expect(byTheShop(root, t.id), `${t.id} while ${item} is out, ${label}`).toHaveLength(0);
          }
        };
        check("lying");
        // In the air, turned (carried by a hand, or thrown): the pose is the thing's, whoever moves it.
        things.forEach((t, n) => {
          t.p = [0.05 + 0.04 * n, TABLE.feltY + 0.3, 0.1];
          t.q = [...TURNED] as Quat;
          t.where = "air";
        });
        check("in the air");
        // Put away by the table: no copy at all.
        world.shop.gone = [uid];
        tableStandIn(world);
        draw(++frames);
        for (const t of things) expect(byTheTable(root, t.id) + byTheShop(root, t.id).length, `${item} ${t.id} away`).toBe(0);
      });
      console.log(`MEASURED one copy, ${tier}: 18 things of the menu, ${frames} frames, worst distance of a model's middle from its thing's place ${worst.toFixed(4)} mm`);
      shop.dispose();
    });

  it("the shop and the table read `data.bought` with the same words: a thing is drawn by the one or by the other, never by both and never by neither", async () => {
    const { world, root, shop, draw } = await build("rough");
    const y = TABLE.feltY + KINDS.lighter.size[1] / 2;
    const odd: [string, unknown][] = [["a uid", "bought.7"], ["any words", "x"], ["no words", ""], ["a number", 7], ["true", true], ["null", null], ["nothing", undefined]];
    const things = odd.map(([name, value], i) => {
      const t = makeThing(world.things, "lighter", [-0.3 + 0.08 * i, y, 0.3], { id: `odd.${i}`, owner: "You" });
      if (value !== undefined) (t.data as Record<string, unknown>).bought = value;
      return { name, t };
    });
    draw(1);
    for (const { name, t } of things) {
      const table = byTheTable(root, t.id);
      const mine = byTheShop(root, t.id).length;
      expect(table + mine, `${name}: copies`).toBe(1);
      expect(mine, `${name}: the shop's`).toBe(boughtUidOf(t) === null ? 0 : 1);
    }
    expect(drawnThings(world.things.list).map((t) => t.id)).toEqual(["odd.0", "odd.1"]);
    shop.dispose();
  });

  it("with the shop's scene taken down the table draws the bought things itself, and with it up again it does not", async () => {
    const { world, root, shop, draw } = await build("rough");
    // Two things of kinds the table has a model of its own for (a kind that only the shop draws fails by its part's name: tests/shop.flags.test.ts).
    world.shop.bought = [{ uid: "bought.1", item: "lighter", tick: 0 }, { uid: "bought.2", item: "glass", tick: 1 }];
    tableStandIn(world);
    draw(1);
    expect(root.userData.shopDrawsBought).toBe(true);
    for (const id of ["bought.1", "bought.2"]) expect([byTheTable(root, id), byTheShop(root, id).length], id).toEqual([0, 1]);
    shop.dispose();
    expect(root.userData.shopDrawsBought).toBeUndefined();
    tableSystem.draw!(world, frame(2));
    for (const id of ["bought.1", "bought.2"]) expect([byTheTable(root, id), byTheShop(root, id).length], id).toEqual([1, 0]);
  });
});
