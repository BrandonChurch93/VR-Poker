// For the shop's tests: stands in for the table's reader of world.shop (the lead's ruling B357, Dec 4, 2026).
// In the game the table's system makes each bought thing in world.things under the id its order gave it, and
// puts away the ones named in world.shop.gone; the shop only draws its model where the thing is. A test of the
// shop's drawing has no table system running, so this makes the same rows with the table's own makeThing.
// It is not the table's reader and places nothing by the table's rule: the places below are this file's own.
import type { Thing, Vec3, World } from "../src/core/world";
import { BOUGHT, KINDS } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";
import { thingIdsOfOrder } from "../src/shop/buying";
import { SHOP_DRAWN_KINDS } from "../src/shop/things";

/** Eighteen places on the felt, the middle of each at least 0.14 m from the others, for the n-th bought thing of a test. */
export const TEST_PLACES: readonly { x: number; z: number; yaw: number }[] = [
  { x: 0.185, z: 0.215, yaw: 0.0 },
  { x: -0.295, z: 0.185, yaw: 0.0 },
  { x: -0.195, z: 0.045, yaw: 0.0 },
  { x: 0.235, z: 0.02, yaw: -0.3 },
  { x: -0.435, z: 0.125, yaw: 1.57 },
  { x: -0.45, z: -0.045, yaw: 1.57 },
  { x: -0.31, z: -0.075, yaw: 0.4 },
  { x: 0.33, z: -0.085, yaw: -0.45 },
  { x: -0.17, z: -0.095, yaw: 0.25 },
  { x: 0.015, z: -0.195, yaw: -0.08 },
  { x: 0.245, z: -0.2, yaw: -0.45 },
  { x: -0.405, z: -0.2, yaw: 1.57 },
  { x: 0.39, z: -0.23, yaw: -1.57 },
  { x: -0.11, z: -0.265, yaw: 0.2 },
  { x: 0.295, z: -0.335, yaw: 0.0 },
  { x: -0.225, z: -0.395, yaw: 0.0 },
  { x: 0.05, z: -0.42, yaw: -0.1 },
  { x: -0.09, z: -0.44, yaw: 0.1 },
];

/**
 * The things of the menu the shop draws its own model for: all eighteen, since the lead's ruling B421, point 3
 * (a bought thing is drawn once, by the shop; the table's draw passes over a thing by its own `data.bought`).
 * Before it there were eleven, and the seven second copies were the table's to draw.
 */
export const SHOP_DRAWN_ITEMS: readonly string[] = Object.keys(BOUGHT).filter((item) => SHOP_DRAWN_KINDS.includes(BOUGHT[item].kind));

/**
 * How many of the shop's models a list of bought rows is drawn as: one for each thing the table makes for a row
 * (two dice for the dice, three darts for the darts, one for every other).
 */
export const drawnCountOf = (bought: readonly { item: string }[]): number => bought.reduce((n, b) => n + (SHOP_DRAWN_ITEMS.includes(b.item) ? BOUGHT[b.item].count : 0), 0);

/** The name of the shop's model of one thing of an item: one die and one dart have names of their own (B421, point 3). */
export const modelNameOf = (item: string): string => (item === "dice" ? "shop.thing.die" : item === "darts" ? "shop.thing.dart" : `shop.prop.${item}`);

/**
 * The bought things of the room a model is owed for, in the order of the table's list, by this file's own
 * reading of the rows (not the shop's): a thing not put away whose `data.bought` is a string that is not empty.
 */
export const boughtThingsInRoom = (world: World): Thing[] =>
  world.things.list.filter((t) => t.where !== "away" && !!t.data && typeof t.data.bought === "string" && t.data.bought.length > 0);

const yawQ = (yaw: number): [number, number, number, number] => [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];

/**
 * The place this file gives the n-th bought thing (from 0): the middle of the kind's box, standing on the felt.
 * Past the eighteenth the places are used again, each time half a metre higher, so that no two are the same.
 */
export const testPlaceOf = (index: number, kind: string): { p: Vec3; yaw: number } => {
  const n = Math.max(0, Math.floor(index));
  const s = TEST_PLACES[n % TEST_PLACES.length];
  const level = Math.floor(n / TEST_PLACES.length);
  return { p: [s.x, TABLE.feltY + KINDS[kind].size[1] / 2 + 0.5 * level, s.z], yaw: s.yaw };
};

/** Which place an order takes: the number its name ends in, less one (`bought.3` takes the third), else its row's number. */
const placeNumberOf = (uid: string, index: number): number => {
  const m = /(\d+)$/.exec(uid);
  return m ? Math.max(0, Number(m[1]) - 1) : index;
};

/**
 * Makes world.things agree with world.shop.bought, as the table's reader will: a thing (two dice, three darts)
 * for each bought row, under the row's `uid`, the player's, on the table, `data.bought` the `uid` and `data.item` the thing's name on the menu; a bought thing
 * whose `uid` is in world.shop.gone is put `away`, and one whose row is no longer there (a new night) is taken out of the list. A thing already made is left
 * where it is. Returns the things made by this call.
 */
export const tableStandIn = (world: World): Thing[] => {
  const made: Thing[] = [];
  const bought = Array.isArray(world.shop?.bought) ? world.shop.bought : [];
  const live = new Set<string>();
  bought.forEach((row, index) => {
    if (!row || typeof row.uid !== "string" || !Object.prototype.hasOwnProperty.call(BOUGHT, row.item)) return;
    const { kind, count } = BOUGHT[row.item];
    thingIdsOfOrder(row.uid, count).forEach((id, n) => {
      live.add(id);
      if (world.things.list.some((t) => t.id === id)) return;
      const place = testPlaceOf(placeNumberOf(row.uid, index), kind);
      const p: Vec3 = [place.p[0] + 0.03 * n, place.p[1], place.p[2]];
      made.push(makeThing(world.things, kind, p, { id, q: yawQ(place.yaw), owner: "You", where: "table", data: { bought: row.uid, item: row.item } }));
    });
  });
  const gone = new Set<string>(Array.isArray(world.shop?.gone) ? world.shop.gone : []);
  for (let i = world.things.list.length - 1; i >= 0; i--) {
    const t = world.things.list[i];
    const uid = t.data && typeof t.data.bought === "string" ? t.data.bought : null;
    if (uid === null) continue;
    if (gone.has(uid)) t.where = "away";
    // A row that is no longer there (a new night): the thing is no longer in the list at all.
    if (!live.has(t.id)) world.things.list.splice(i, 1);
  }
  return made;
};

/**
 * A shop scene whose every draw is first given the things of world.shop.bought by tableStandIn, as the table's
 * system would have done on the tick before. The scene itself is the shop's own and is not changed.
 */
export const withTable = <D extends { draw: (world: World, ...rest: never[]) => void }>(drawer: D): D => {
  const draw = drawer.draw.bind(drawer) as (world: World, ...rest: unknown[]) => void;
  (drawer as { draw: unknown }).draw = (world: World, ...rest: unknown[]): void => {
    if (world && world.things && Array.isArray(world.things.list) && world.shop) tableStandIn(world);
    draw(world, ...rest);
  };
  return drawer;
};

/**
 * Where the middle of a model's box is in the room, by the model's own account: its place, plus `userData.middle`
 * (the middle of its box from its foot, at the size it is drawn) turned as the model is turned. The scene puts
 * this on the thing's `p`. That the account agrees with the model's real shape is measured in tests/shop.things3d.test.ts.
 */
export const middleOfModel = (model: { position: { x: number; y: number; z: number }; quaternion: { x: number; y: number; z: number; w: number }; userData: Record<string, unknown> }): Vec3 => {
  const m = model.userData.middle as [number, number, number];
  const { x, y, z, w } = model.quaternion;
  // v' = v + 2w(q x v) + 2 q x (q x v)
  const cx = y * m[2] - z * m[1];
  const cy = z * m[0] - x * m[2];
  const cz = x * m[1] - y * m[0];
  const dx = y * cz - z * cy;
  const dy = z * cx - x * cz;
  const dz = x * cy - y * cx;
  return [model.position.x + m[0] + 2 * (w * cx + dx), model.position.y + m[1] + 2 * (w * cy + dy), model.position.z + m[2] + 2 * (w * cz + dz)];
};

type Drawn = { name?: string; parent?: Drawn | null; userData?: Record<string, unknown>; material?: unknown; traverse?: (f: (o: Drawn) => void) => void };

/**
 * Whose each picture (texture) in a scene is, one name for each, sorted: a picture's own name when it has one
 * (the flare's `shop.flare.spot` and `shop.flare.smoke`), else `thing.<item>` for one on a model the shop draws
 * for a thing, else the name of the mesh that wears it (the house card's). A test that counts the pictures of
 * the shop's scene names them with this, so that a count never moves without its names (the lead's ruling B359,
 * point 2).
 */
export const picturesOf = (root: Drawn): string[] => {
  const seen = new Map<object, string>();
  root.traverse?.((obj) => {
    if (!obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m || typeof m !== "object") continue;
      for (const value of Object.values(m as Record<string, unknown>)) {
        if (!value || typeof value !== "object" || (value as { isTexture?: boolean }).isTexture !== true || seen.has(value)) continue;
        const own = (value as { name?: string }).name;
        let owner = "";
        for (let o: Drawn | null | undefined = obj; o && !owner; o = o.parent) if (typeof o.userData?.item === "string") owner = `thing.${o.userData.item}`;
        seen.set(value, own ? own : owner ? owner : (obj.name ?? ""));
      }
    }
  });
  return [...seen.values()].sort();
};

/**
 * The pictures of the shop's scene with every thing of the menu bought: the house card's face, the flare's two,
 * and the pictures on the models that wear one. Before the lead's ruling B421, point 3, the shop drew eleven of
 * the eighteen and two of them wore a label (the extinguisher, the tonic). It now draws all eighteen, and four
 * more pictures come with the seven second copies, each named here: the beer's label, the whiskey bottle's
 * label, and the pips of the two dice (each die is a thing of its own and has its own).
 *
 * One more since B9631 (commit 1e6cd93da4; named here by the lead's B10194, Dec 17, 2026): the kept prints' fields
 * are one instanced shape (src/shop/printpicture3d.ts), and its material's `map` is a 1 px picture of the scene's
 * own, `shop.print.field.blank`, on every tier, with or without a print bought. It is made once a build and let go
 * once by the scene's teardown: tests/shop.disposal.test.ts reads that by name, through repaints and rebuilds
 * (SEEN RED with its `dispose()` taken out), and that row was read before this name was put in the list.
 */
export const PICTURES_WITH_ALL_BOUGHT: readonly string[] = ["shop.flare.smoke", "shop.flare.spot", "shop.house-card.lit", "shop.print.field.blank", "thing.beer", "thing.dice", "thing.dice", "thing.extinguisher", "thing.tonic", "thing.whiskey_bottle"];

/**
 * The same by tier (the lead's B605 and B656, Dec 5): on the rough tier a bought thing is one shape with one
 * material, and the roughness and metalness of its parts are read from one small picture the shop keeps for all
 * its things (src/shop/roughthing.ts), named `shop.rough-table`. One picture more on the rough tier, by name; the
 * film tier's nine are as they were.
 *
 * Step B of the one shape (the lead's B1562, Dec 6): the things at rest on the rough tier are one shape with one
 * material, and that material reads the dice's faces from one picture of the shop's own, named
 * `shop.things.still.faces` (it is the material's `map`, so a count of pictures sees it). A second picture more
 * on the rough tier, by name. The labels' four layers (`shop.things.still.labels`) reach the shader in
 * onBeforeCompile; since Dec 6 the material names them as well (its entry `stillLabels`), so these lists and the
 * page's count of the pictures it holds see them: a third picture more on the rough tier, by name. Before that
 * the lists did not see them, and the page's count gave the shop 0.83 MB too little. The two are let go by one
 * call (tests/shop.onestill.test.ts reads that it lets go of both).
 */
export const picturesWithAllBought = (tier: "rough" | "film" | "preview"): readonly string[] =>
  tier === "rough" ? [...PICTURES_WITH_ALL_BOUGHT, "shop.rough-table", "shop.things.still.faces", "shop.things.still.labels"].sort() : PICTURES_WITH_ALL_BOUGHT;

/** How many of these models have their joined shape in the shop's one still shape (rough tier; `shop.things.still`, src/shop/roughthing.ts; the lead's B930, point 7). */
export const heldInStillShape = (models: readonly { userData: Record<string, unknown> }[]): number => models.filter((m) => m.userData.inStillShape === true).length;

interface SeenShape {
  readonly name: string;
  readonly visible: boolean;
  parent: unknown;
}
/**
 * The names of the models the frame does not draw, given the shapes it does (`shapes`: the seen ones). A model is
 * drawn if a seen shape is its own (it, or a parent of it, is the model), or if its joined shape stands in the one
 * still shape and that shape is one of the seen. Empty when every model is drawn one way or the other.
 */
export const modelsNotDrawn = (models: readonly { name: string; userData: Record<string, unknown> }[], shapes: readonly SeenShape[]): string[] => {
  const stillSeen = shapes.some((x) => x.name === "shop.things.still" && x.visible);
  const owners = new Set<unknown>();
  for (const x of shapes) for (let o: unknown = x; o; o = (o as { parent: unknown }).parent) owners.add(o);
  return models.filter((m) => !owners.has(m) && !(m.userData.inStillShape === true && stillSeen)).map((m) => m.name);
};
