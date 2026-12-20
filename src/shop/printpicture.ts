// THE PRINT'S PICTURE (kit/13-SHOP.md, the camera's row: "a print slides out and comes up over a few seconds into
// what the camera saw"; the lead's B5253 (4), Dec 9, 2026). The bars are words in
// kit/notes/shop/PRINT-PICTURE-BARS.md on the shop's notes branch, pushed before any line here.
//
// What is here needs no page: which thing is which row, how far the picture has come up, whether a row was met in
// time, where the lens is, and which target a print's picture is in. The draw itself is in src/shop/printpicture3d.ts (the
// rows of tests/shop.printpicture.browser.test.ts hold it). The numbers are the bars' own, each said there with where it
// comes from.
import { config, type ShowcaseConfig } from "../core/config";
import type { HandSide, Quat, ShopPrint, Thing, Vec3, World } from "../core/world";

/**
 * The lens's front in the camera thing's own space where the config names none, metres. MEASURED Dec 15, 2026 on the
 * joined top 363cec55, both tiers alike: the glass's middle across and up, at its front, of the camera's model as
 * the shop draws it on the table's thing (kind box 0.12 by 0.095 by 0.134): 0.000, 14.109, 26.954 mm. The number the
 * camera's branch wrote in the config (0, 0.01404, 0.04692) is for the kind box shortened to the body, which is the
 * table's to join; with that join the config's number is the one read.
 */
export const CAMERA_LENS_M: Vec3 = [0, 0.01411, 0.02695];

const lensAtOf = (c: ShowcaseConfig): Vec3 => {
  const at = (c.shop as { cameraLensM?: unknown }).cameraLensM;
  return Array.isArray(at) && at.length === 3 && at.every((n) => typeof n === "number" && Number.isFinite(n)) ? [at[0], at[1], at[2]] : [CAMERA_LENS_M[0], CAMERA_LENS_M[1], CAMERA_LENS_M[2]];
};

/**
 * The film before it has come up, as the loose print wears it in its window (src/shop/props3d.ts, buildLoosePrint:
 * dark and glossy). The picture comes up out of this and not out of white paper: the field laid over the window
 * starts as the window (src/shop/printpicture3d.ts).
 */
export const PRINT_FILM = { colour: 0x2c3a31, roughness: 0.22 } as const;

export const PRINT_PICTURE = {
  /** The target's side in px, on both tiers (bar P3). */
  px: 512,
  /** The field: the part of the face that carries the picture, a square of this side, metres (bar P4). */
  fieldM: 0.079,
  /** The field's distance in from the two long edges and from the short edge away from the wide border, metres. */
  borderM: 0.0045,
  /** The field's distance in from the short edge of the wide border, metres. */
  wideBorderM: 0.0235,
  /** The lens's angle, both ways, degrees, and its near plane from the front of the lens glass, metres (bar P5). */
  lensDegrees: 45,
  nearM: 0.05,
  /**
   * The middle of the front of the lens glass in the camera thing's own space, metres. It is config.shop.cameraLensM
   * where the config carries one (the lead's B5521 (2) 5: written there once), else `CAMERA_LENS_M` above, the
   * measure of the model as the joined top draws it.
   */
  lensAt: lensAtOf(config),
  /** The latest a print's row may first be met by a drawn sample, in ticks after the snap's tick, in a capture (bar P2). */
  captureLateTicks: 2,
  /** A print's thing is first in the room this many ticks after the snap's tick (MEASURED 12:35 PM MT, Dec 9; the row of 8 shots holds it). */
  thingLateTicks: 2,
  /** How far ahead along the lens's line a snap still names a man, metres (the lead's B5338 (c)); it names from `nearM`. */
  subjectFarM: 2.0,
} as const;

/** The number N of a made thing `made.N`, or -1. */
const madeNumber = (thing: Readonly<Thing>): number => {
  const made = (thing.data as { made?: unknown } | undefined)?.made;
  const n = typeof made === "string" && made.startsWith("made.") ? Number(made.slice(5)) : Number.NaN;
  return Number.isFinite(n) ? n : -1;
};

/**
 * The thing of a print's row in the room, or null (the lead's B5282 (2): from the newest back, out of the world
 * alone). The rows are oldest first; a row's thing is in the room `thingLateTicks` after the snap's tick, so a row
 * younger than that has none yet. The rows that are due are paired with the print things in the room, the newest
 * row with the thing made last, and so back; a due row with no thing left for it has none.
 */
export const thingOfPrint = (world: Readonly<World>, row: Readonly<ShopPrint>): Thing | null => {
  const rows = world.shop.prints;
  // How many due rows are as new as this one or newer (1 for the newest due row).
  let fromNewest = 0, met = false;
  for (let i = rows.length - 1; i >= 0; i--) {
    if (world.tick < rows[i].tick + PRINT_PICTURE.thingLateTicks) continue;
    fromNewest++;
    if (rows[i] === row || (rows[i].id === row.id && rows[i].tick === row.tick)) { met = true; break; }
  }
  if (!met) return null;
  // The thing made `fromNewest`-th from the last: found with no list made, by walking down from the greatest number.
  const list = world.things.list;
  let under = Number.POSITIVE_INFINITY, found: Thing | null = null;
  for (let k = 0; k < fromNewest; k++) {
    let best = -1;
    found = null;
    for (let i = 0; i < list.length; i++) {
      const thing = list[i];
      if (!thing || thing.kind !== "print" || thing.where === "away") continue;
      // The table reads gone next tick. Until then a retired sheet between
      // two surviving ones must not borrow the older one's picture.
      if (world.shop.gone?.includes(thing.id)) continue;
      const n = madeNumber(thing);
      if (n > best && n < under) { best = n; found = thing; }
    }
    if (!found) return null;
    under = best;
  }
  return found;
};

/** How far the picture has come up at a tick, 0 (the plain face) to 1 (the picture), by the row's own two ticks (bar P6). */
export const developShare = (tick: number, row: Readonly<Pick<ShopPrint, "tick" | "developedAt">>): number => {
  const span = row.developedAt - row.tick;
  if (!Number.isFinite(tick) || !Number.isFinite(span) || !(span > 0)) return 0;
  const share = (tick - row.tick) / span;
  return share <= 0 ? 0 : share >= 1 ? 1 : share;
};

/** Was the row first met by a drawn sample in time for the lens's draw to be the snap's (bar P2). */
export const snapInTime = (sampleTick: number, snapTick: number, live: boolean, c: ShowcaseConfig = config): boolean => {
  const late = sampleTick - snapTick;
  // The row is first in the world the tick after the snap's; a sample of the snap's own tick has not met it.
  return Number.isFinite(late) && late >= 1 && late <= (live ? c.clock.maxCatchUpTicks : PRINT_PICTURE.captureLateTicks);
};

/**
 * The root the hands name for each built hand (src/hands/built.ts, `hands.built.<side>`: the hand, its cuff and its
 * sleeve): the name the lens's draw leaves the holding hand out by. tests/shop.lenshand.test.ts, L4, holds it
 * against the hands' own line.
 */
export const HAND_ROOT: Readonly<Record<HandSide, string>> = { left: "hands.built.left", right: "hands.built.right" };

/**
 * The hand that holds the camera (the lead's B5561 (6): "the hand that holds the camera is left out of the lens's
 * draw by its own name, not by a sphere or a box"): the side the camera's thing names, when that hand holds that
 * thing; null with the camera in no hand, or when the two do not agree.
 */
export const holdingHand = (world: Readonly<{ hands?: Partial<Record<HandSide, { holds?: string | null } | undefined>> }>, camera: Readonly<Pick<Thing, "id" | "heldBy">>): HandSide | null => {
  const side = camera.heldBy;
  if (side !== "left" && side !== "right") return null;
  return world.hands?.[side]?.holds === camera.id ? side : null;
};

/** The lens of a camera thing in the room: where the draw is made from, and its turn (the draw looks down its own -z). */
export const lensOf = (camera: Readonly<Pick<Thing, "p" | "q">>): { p: Vec3; q: Quat } | null => {
  const [x, y, z, w] = camera.q;
  const [ax, ay, az] = PRINT_PICTURE.lensAt;
  // The lens's place: the thing's turn of `lensAt`, from the thing's middle.
  const tx = 2 * (y * az - z * ay), ty = 2 * (z * ax - x * az), tz = 2 * (x * ay - y * ax);
  const p: Vec3 = [camera.p[0] + ax + w * tx + (y * tz - z * ty), camera.p[1] + ay + w * ty + (z * tx - x * tz), camera.p[2] + az + w * tz + (x * ty - y * tx)];
  // The lens's turn: the thing's, then half a turn about its own upright, so the draw's -z is the thing's +z.
  const q: Quat = [-z, w, x, -y];
  for (let k = 0; k < 3; k++) if (!Number.isFinite(p[k])) return null;
  for (let k = 0; k < 4; k++) if (!Number.isFinite(q[k])) return null;
  return { p, q };
};

const isPose = (v: unknown): v is { p: Vec3; q: Quat } => {
  const o = v as { p?: unknown; q?: unknown } | null | undefined;
  return !!o && Array.isArray(o.p) && o.p.length === 3 && o.p.every((n) => Number.isFinite(n)) && Array.isArray(o.q) && o.q.length === 4 && o.q.every((n) => Number.isFinite(n));
};

/**
 * THE CAMERA A SNAP IS WORKED ON, AS IT STANDS ON THE SNAP'S TICK (the lead's B9519, Dec 16, 2026: "capture the
 * source id and lens pose at flash"). `order` is the order the hand's camera was bought on (src/shop/hears.ts gives
 * it beside the use). The camera is that order's thing in the room where a hand holds it, else a camera a hand
 * holds; its pose is the one the snap's man is read on (hears.ts, heldPose): the thing as the hand holds it on this
 * tick (world.hands.more[side].thing) where the hands write one, else the thing's own row. Null with no camera in a
 * hand: a snap no hand worked has no lens of its own to keep.
 */
export const cameraAtSnap = (world: Readonly<World>, order: string | undefined): { order: string | null; p: Vec3; q: Quat; hand: HandSide } | null => {
  const list = world.things?.list;
  if (!Array.isArray(list)) return null;
  let found: Thing | null = null;
  let side: HandSide | null = null;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!t || t.kind !== "camera" || t.where === "away") continue;
    const hand = holdingHand(world, t);
    if (hand === null) continue;
    const bought = (t.data as { bought?: unknown } | undefined)?.bought;
    if (order !== undefined && bought !== order) continue;
    found = t;
    side = hand;
    break;
  }
  if (found === null || side === null) return null;
  const held = (world.hands as { more?: Partial<Record<HandSide, { thing?: unknown }>> } | undefined)?.more?.[side]?.thing;
  const pose = isPose(held) ? held : isPose(found) ? found : null;
  if (pose === null) return null;
  const bought = (found.data as { bought?: unknown } | undefined)?.bought;
  return { order: typeof bought === "string" ? bought : null, p: [pose.p[0], pose.p[1], pose.p[2]], q: [pose.q[0], pose.q[1], pose.q[2], pose.q[3]], hand: side };
};

/**
 * THE LENS A PRINT'S PICTURE IS DRAWN THROUGH, asked once, on the drawn sample that first meets the print's row
 * (src/shop/printpicture3d.ts): the lens, and the hand that holds the camera (left out of the draw). Null with no
 * camera to draw through.
 *
 * IT IS THE SNAP'S OWN CAMERA AS IT STOOD AT THE FLASH (the lead's B9519): the row of world.shop.printOut the
 * snap wrote on its tick (src/shop/printout.ts; `since` is the print's own tick) carries the camera's pose and its
 * hand as the shop heard the snap, and that is the lens, on whatever tick it is asked. BEFORE THIS it was the first
 * camera in the room as it stood on the sample's tick: MEASURED Dec 16, 2026 on 97fcbe87, with two cameras bought
 * and the newer in the hand the lens was the one on the felt, 589 mm and 176 degrees off, with no man in it under
 * a print whose subject was Sal; and with the hand turning 3.99 degrees a tick it was the snap's on the row's
 * first tick and 3.99 degrees late on its second (a live sample may first meet the row up to
 * clock.maxCatchUpTicks after the snap).
 * A snap no hand worked (a script's use) has no kept pose: then the camera the row's `from` names (its order), as
 * it stands now; and with no such row, the first camera in the room, as before.
 */
export const pictureLensOf = (world: Readonly<World>, row: Readonly<Pick<ShopPrint, "id" | "tick">>): { lens: { p: Vec3; q: Quat }; hand: HandSide | null } | null => {
  const outs = (world.shop as { printOut?: readonly { from?: unknown; since?: unknown; lens?: unknown }[] } | undefined)?.printOut;
  let from: string | null = null;
  if (Array.isArray(outs)) {
    for (let i = outs.length - 1; i >= 0; i--) {
      const out = outs[i];
      if (!out || out.since !== row.tick) continue;
      if (isPose(out.lens)) {
        const lens = lensOf(out.lens);
        const hand = (out.lens as { hand?: unknown }).hand;
        return lens === null ? null : { lens, hand: hand === "left" || hand === "right" ? hand : null };
      }
      from = typeof out.from === "string" ? out.from : null;
      break;
    }
  }
  const list = world.things?.list;
  if (!Array.isArray(list)) return null;
  let first: Thing | null = null;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!t || t.kind !== "camera" || t.where === "away") continue;
    if (from !== null && (t.data as { bought?: unknown } | undefined)?.bought === from) { first = t; break; }
    if (first === null) first = t;
  }
  if (first === null) return null;
  const lens = lensOf(first);
  return lens === null ? null : { lens, hand: holdingHand(world, first) };
};

/**
 * The man a snap names when the camera is within reach of no head (the lead's B5321, B5338 (c): "a snap with no man
 * named names the man nearest the lens's line (22.5 degrees either way, 0.05 to 2.0 m ahead)"). Of the heads whose
 * middle is from `nearM` to `subjectFarM` ahead along the lens's line (its own -z) and no more than half the lens's
 * angle off it, the one the least angle off it; the first given, of two the same; null when there is none.
 */
export const manInLens = <M extends string>(lens: Readonly<{ p: Vec3; q: Quat }>, heads: readonly Readonly<{ man: M; p: Vec3 }>[]): M | null => {
  const [x, y, z, w] = lens.q;
  const n2 = x * x + y * y + z * z + w * w;
  if (!(n2 > 0) || !Number.isFinite(n2) || !lens.p.every((v) => Number.isFinite(v))) return null;
  // The lens's line: its own -z turned by q (q made a unit turn by n2).
  const d: Vec3 = [(-2 * (x * z + w * y)) / n2, (-2 * (y * z - w * x)) / n2, (2 * (x * x + y * y)) / n2 - 1];
  // The tangent of the angle off the line: the least wins, and none over half the lens's angle is named.
  const most = Math.tan(((PRINT_PICTURE.lensDegrees / 2) * Math.PI) / 180);
  let best: M | null = null;
  let least = Infinity;
  for (const h of heads) {
    const v: Vec3 = [h.p[0] - lens.p[0], h.p[1] - lens.p[1], h.p[2] - lens.p[2]];
    const ahead = v[0] * d[0] + v[1] * d[1] + v[2] * d[2];
    if (!Number.isFinite(ahead) || ahead < PRINT_PICTURE.nearM || ahead > PRINT_PICTURE.subjectFarM) continue;
    const off = Math.hypot(v[0] - ahead * d[0], v[1] - ahead * d[1], v[2] - ahead * d[2]) / ahead;
    if (off <= most && off < least) {
      least = off;
      best = h.man;
    }
  }
  return best;
};

/**
 * Which target a kept print's picture is in (bar P10): at most `cap` are ever made; a print that is no longer kept
 * gives its target to the next one.
 */
export class PictureSlots {
  /** How many targets have been made since the night's drawer came up. */
  made = 0;
  private readonly prints: (string | null)[] = [];
  constructor(readonly cap: number) {}
  /** The slot of a print, or null when it has none. */
  slotOf(print: string): number | null {
    const at = this.prints.indexOf(print);
    return at < 0 ? null : at;
  }
  /** Gives the print a slot, letting go the slots of prints not in `kept`. Null when none can be had. */
  take(print: string, kept: readonly string[]): { slot: number; made: boolean } | null {
    const has = this.prints.indexOf(print);
    if (has >= 0) return { slot: has, made: false };
    for (let i = 0; i < this.prints.length; i++) {
      const held = this.prints[i];
      if (held !== null && !kept.includes(held)) this.prints[i] = null;
    }
    const free = this.prints.indexOf(null);
    if (free >= 0) {
      this.prints[free] = print;
      return { slot: free, made: false };
    }
    if (this.made >= this.cap) return null;
    this.prints.push(print);
    this.made++;
    return { slot: this.prints.length - 1, made: true };
  }
  /** How many slots hold a print now. */
  get held(): number {
    let n = 0;
    for (let i = 0; i < this.prints.length; i++) if (this.prints[i] !== null) n++;
    return n;
  }
}
