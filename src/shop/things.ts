// The bought things as they are in the room (the lead's ruling B357, Dec 4, 2026). The table's system makes,
// slides and takes away every bought thing in world.things; the shop writes none of it. This file is how the
// shop finds them there: which things it draws its own model for, the thing or things of one order, the thing a
// hand holds, and a point of a thing's own shape in the room. It reads `id`, `kind`, `p`, `q`, `where`, `heldBy`
// and `data.bought`, and nothing else.
import type { HandSide, Quat, Thing, Vec3, World } from "../core/world";
import { BOUGHT, KINDS } from "../scenes/table/kinds";
import { orderUidOfThing } from "./buying";
import type { ShopItemId } from "./catalog";

/**
 * The kind of every bought thing, and the thing of the menu its model is. A bought thing is drawn once, by the
 * shop, as the shop's model, at the pose of its entry in world.things; the table's draw passes over a thing by
 * the thing's own `data.bought` (the lead's rulings B408 and B421, point 3, Dec 4, 2026). So the table's own
 * lighter, glasses, bottle and dice, which carry no `data.bought`, are the table's to draw, and a bought lighter
 * is the shop's. Before B421 the shop drew eleven kinds by their kind and hid the table's whole shape of each.
 */
export const SHOP_MODEL_OF_KIND: Readonly<Record<string, ShopItemId>> = {
  lighter: "lighter",
  whiskey_bottle: "whiskey_bottle",
  glass: "glass",
  beer_bottle: "beer",
  die: "dice",
  peanut_bowl: "peanuts",
  dart: "darts",
  ball: "ball",
  quarters: "quarters",
  camera: "camera",
  boombox: "boombox",
  hairspray: "hairspray",
  flare: "flare",
  firecrackers: "firecrackers",
  bottle_rocket: "bottle_rocket",
  extinguisher: "extinguisher",
  clippers: "clippers",
  tonic: "tonic",
};
export const SHOP_DRAWN_KINDS: readonly string[] = Object.keys(SHOP_MODEL_OF_KIND);

/** How many of the shop's models are drawn at once at the most: config shop.maxLooseOfAKind of each kind would be 99. */
export const MAX_DRAWN_THINGS = 48;

const finite3 = (v: unknown): v is Vec3 => Array.isArray(v) && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);
const own = (o: object, key: string): boolean => Object.prototype.hasOwnProperty.call(o, key);

/** Is this a thing that is in the room: a whole row, not put away. */
export const inTheRoom = (t: Thing | null | undefined): t is Thing => !!t && typeof t === "object" && typeof t.id === "string" && typeof t.kind === "string" && t.where !== "away" && finite3(t.p);

/**
 * The order a thing says it was bought under, in the thing's own `data.bought`: a string that is not empty.
 * These are the words the table's draw passes over a thing by (src/scenes/table/draw.ts), and the two must stay
 * the same words, or a thing is drawn twice or not at all (tests/shop.onecopy.test.ts).
 */
export const boughtUidOf = (t: Thing | null | undefined): string | null => {
  if (!t || typeof t !== "object" || !t.data || typeof t.data !== "object") return null;
  const said = (t.data as Record<string, unknown>).bought;
  return typeof said === "string" && said.length > 0 ? said : null;
};

/** The kinds a use makes out of a bought thing (src/scenes/table/bought.ts, WHAT A USE MAKES): each has a model of the shop's. */
export const SHOP_MADE_KINDS: readonly string[] = ["quarter", "print", "firecracker"];

/**
 * The row of `world.shop.made` a thing was made by, in the thing's own `data.made`: a string that is not empty,
 * on a thing of one of the three kinds a use makes. Such a thing carries no `data.bought` (it is no order), and
 * it is the shop's to draw all the same: the table's draw passes over it by the same words while the shop's scene
 * is up (src/scenes/table/draw.ts).
 */
export const madeRowOf = (t: Thing | null | undefined): string | null => {
  if (!t || typeof t !== "object" || !t.data || typeof t.data !== "object" || !SHOP_MADE_KINDS.includes(t.kind)) return null;
  const said = (t.data as Record<string, unknown>).made;
  return typeof said === "string" && said.length > 0 ? said : null;
};

// Only a full draw list needs a choice. A pile of loose change or unthrown
// singles can outnumber the slots without counting against the purchase cap.
const drawPriority = (t: Thing): number => {
  if (t.heldBy != null || t.where === "hand") return 3;
  if (t.kind === "print" || boughtUidOf(t) !== null) return 2;
  if (t.asleep && (t.where === "table" || t.where === "floor") && t.data.path !== true &&
      typeof t.data.quarterWith !== "string" && typeof t.data.quarterThrow !== "string") return 0;
  return 1;
};

/** Only an already omitted, stationary made row may stay out during a transfer. */
export const stableOverflow = (t: Thing): boolean =>
  madeRowOf(t) !== null && drawPriority(t) === 0 && t.heldBy === null &&
  finite3(t.v) && finite3(t.w) && t.v.every(n => n === 0) && t.w.every(n => n === 0);

/** Append in table order. On overflow give up the last lowest-priority
 * slot, keeping earlier ties. A launched rocket must still get its slot. */
export const appendDrawnThing = (out: Thing[], t: Thing, launched = false): void => {
  if (out.length >= MAX_DRAWN_THINGS) {
    let below = launched ? 4 : drawPriority(t);
    let drop = -1;
    for (let i = out.length - 1; i >= 0 && below > 0; i--) {
      const priority = drawPriority(out[i]);
      if (priority < below) {
        below = priority;
        drop = i;
      }
    }
    if (drop < 0) return;
    out.splice(drop, 1);
  }
  out.push(t);
};

/**
 * The things the shop draws: up to MAX_DRAWN_THINGS bought or made things that are in the room and of a
 * kind the table's list knows, in the order of the table's list. What a use makes (a loose quarter, a print, one cracker off the string) has its
 * own model (src/shop/props3d.ts, buildShopKindMesh).
 */
export const drawnThings = (list: readonly Thing[] | null | undefined): Thing[] => {
  const out: Thing[] = [];
  if (!Array.isArray(list)) return out;
  for (const t of list) {
    if (!inTheRoom(t) || (boughtUidOf(t) === null && madeRowOf(t) === null) || !own(KINDS, t.kind)) continue;
    appendDrawnThing(out, t);
  }
  return out;
};

/** The order a thing was bought under: the table writes it in `data.bought`; the id says it too. Null for a thing that was not bought. */
export const orderOf = (t: Thing | null | undefined): string | null => {
  if (!t || typeof t !== "object") return null;
  const said = t.data && typeof t.data === "object" ? (t.data as Record<string, unknown>).bought : undefined;
  if (typeof said === "string" && orderUidOfThing(said) === said) return said;
  return typeof t.id === "string" ? orderUidOfThing(t.id) : null;
};

/** The thing or things of one order that are in the room, the first first. */
export const thingsOfOrder = (list: readonly Thing[] | null | undefined, uid: string | null | undefined): Thing[] => {
  if (!Array.isArray(list) || typeof uid !== "string" || !uid) return [];
  return list.filter((t) => inTheRoom(t) && (t.id === uid || t.id.startsWith(`${uid}.`)) && orderOf(t) === uid).sort((a, b) => (a.id.length - b.id.length) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
};

/** The thing of the menu a thing in the room is, by its kind: the bought ball, and a ball that is the table's own, are both "ball". */
export const itemOfThing = (t: Thing | null | undefined): ShopItemId | null => {
  if (!t || typeof t.kind !== "string") return null;
  for (const item of Object.keys(BOUGHT)) if (BOUGHT[item].kind === t.kind) return item as ShopItemId;
  return null;
};

/** The thing a hand holds, if the hands and the table both say so. */
export const heldThing = (world: Readonly<World>, side: HandSide): Thing | null => {
  const id = world.hands?.[side]?.holds;
  if (typeof id !== "string" || !id) return null;
  const t = world.things?.list?.find((x) => x && x.id === id) ?? null;
  return inTheRoom(t) && t.heldBy === side ? t : null;
};

/**
 * The single source for the flame, its lid and its sound. A hand's flick is tied to that hold:
 * do not pass the flame to a spare (or leave it on the felt) during release. Only a script
 * can have an anonymous flame, on the first held lighter or, with none held, the first in the room.
 */
export const litLighterOf = (world: Readonly<World>): Thing | null => {
  if (world.shop?.lighterLit !== true || !Array.isArray(world.things?.list)) return null;
  const id = world.shop.lighterThing;
  let first: Thing | null = null;
  for (const t of world.things.list) {
    if (t?.kind !== "lighter" || !inTheRoom(t)) continue;
    const side = t.heldBy;
    if (id !== undefined) {
      if (t.id !== id) continue;
      return (side === "left" || side === "right") && world.hands?.[side]?.holds === id ? t : null;
    }
    if (side === "left" || side === "right") return t;
    first ??= t;
  }
  return first;
};

/** For hands-on uses the visible flame must also be in a confirmed grip. A script can light a wick on the felt. */
export const heldLitLighterOf = (world: Readonly<World>): Thing | null => {
  const lighter = litLighterOf(world);
  const side = lighter?.heldBy;
  return lighter && (side === "left" || side === "right") && world.hands?.[side]?.holds === lighter.id ? lighter : null;
};

/** The newest thing in the room that is this thing of the menu: the one a test hook's use is done with. Bought ones before the table's own. */
export const newestThingOf = (list: readonly Thing[] | null | undefined, item: string): Thing | null => {
  if (!Array.isArray(list) || !own(BOUGHT, item)) return null;
  const kind = BOUGHT[item].kind;
  let best: Thing | null = null;
  let bestN = -1;
  for (const t of list) {
    if (!inTheRoom(t) || t.kind !== kind) continue;
    const uid = orderOf(t);
    const n = uid ? Number(uid.slice("bought.".length)) : 0;
    if (n > bestN) {
      best = t;
      bestN = n;
    }
  }
  return best;
};

const turn = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const unitQ = (q: unknown): Quat => {
  if (!Array.isArray(q) || q.length < 4 || !q.slice(0, 4).every((n) => Number.isFinite(n))) return [0, 0, 0, 1];
  const n = Math.hypot(q[0], q[1], q[2], q[3]);
  return n > 1e-9 ? [q[0] / n, q[1] / n, q[2] / n, q[3] / n] : [0, 0, 0, 1];
};

/**
 * A point of a thing's own box in the room. `at` is in halves of the kind's size from the box's middle: [1, 0, 0]
 * is the middle of its +x face, [0, 1, 0] the middle of its top, [0, 0, 0] its middle (which is the thing's `p`).
 */
export const pointOfThing = (t: Thing, at: Vec3): Vec3 => {
  const size = own(KINDS, t.kind) ? KINDS[t.kind].size : ([0, 0, 0] as Vec3);
  const local: Vec3 = [(at[0] * size[0]) / 2, (at[1] * size[1]) / 2, (at[2] * size[2]) / 2];
  const r = turn(unitQ(t.q), local);
  return [t.p[0] + r[0], t.p[1] + r[1], t.p[2] + r[2]];
};

/** Which way a thing's own axis points in the room, a unit vector. */
export const axisOfThing = (t: Thing, axis: Vec3): Vec3 => turn(unitQ(t.q), axis);

/**
 * Where on its own box a thing does what it does, in halves of the kind's size (see pointOfThing), and which way
 * it sends it. A kind is given a row here when what it does is drawn from it, with the number read off the
 * shop's model of it as it is drawn on the thing (buildShopThingMesh of src/shop/props3d.ts). The flare burns at
 * its +x end, the end its kind's row calls the striking end: FLARE_TIP of src/shop/flare.ts is 0.056 m from the
 * model's origin, 0.060 m from the middle of a model 0.116 m long, so 1.034 half lengths from the middle of the
 * box: 3.4 mm past the end of a flare 0.2 m long, where the flame begins. tests/shop.things3d.test.ts holds the
 * two to each other within 2 mm.
 */
export const WORKING_END: Readonly<Record<string, { at: Vec3; toward: Vec3 }>> = {
  flare: { at: [1.034, 0, 0], toward: [1, 0, 0] },
  // What the other things show (src/shop/uses.ts), each read off the shop's model as the drawer sizes it on its
  // thing (MEASURED Dec 15, 2026; tests/shop.uses.test.ts holds each to its model within 2 mm):
  // the lighter's wick, under its open lid, and the flame stands up from it;
  lighter: { at: [0.573, 0.768, 0], toward: [0, 1, 0] },
  // the hairspray's nozzle, at the front of its cap;
  hairspray: { at: [0, 0.902, 0.756], toward: [0, 0, 1] },
  // the camera's flash window, beside its lens;
  camera: { at: [0.513, 0.686, 0.172], toward: [0, 0, 1] },
  // the extinguisher's horn, hanging before the tank;
  extinguisher: { at: [-0.641, -0.155, 0.373], toward: [0, 0, 1] },
  // the string of firecrackers lies along its own z.
  firecrackers: { at: [0, 0, 0], toward: [0, 0, 1] },
  // the bottle rocket's motor burns at the back of its red tube, where the stick begins, and sends its fire back
  // along the stick (the head is toward +x).
  bottle_rocket: { at: [0.036, 0, 0], toward: [-1, 0, 0] },
};

/** The working end of a thing in the room and which way it points, or null for a kind that has none. */
export const workingEnd = (t: Thing): { at: Vec3; toward: Vec3 } | null => {
  if (!own(WORKING_END, t.kind)) return null;
  const end = WORKING_END[t.kind];
  return { at: pointOfThing(t, end.at), toward: axisOfThing(t, end.toward) };
};
