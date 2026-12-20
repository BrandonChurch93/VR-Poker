// THE BOOMBOX'S KEYS (kit/13-SHOP.md, section 5: "Press play, stop, eject | It plays Donnie's tape (music.tape).
// While it plays the radio is down").
//
// The boombox stands where Sal put it (on the floor by the player's chair: no place on the felt is wide enough) or
// is held by its handle. Its three keys are on the top bar, in front of the handle. A key is pressed by the index
// fingertip of a hand that does not hold that boombox: the fingertip comes onto the key's top and the key's use is
// heard ONCE; both eligible fingertips must be off that key before it rises again.
// A hand that has just let the boombox go does not press it either, until LET_GO_TICKS have gone by and its
// fingertip has been off its keys (the opening hand's finger lies over them: the lead's B9608, B9621).
//   play   the tape plays (src/shop/items.ts, the boombox's row). Pressed while it plays: nothing, the key is down.
//   stop   the tape stops.
//   eject  the tape stops (the rule's own word: `tape_ejected`) and the tape's door opens with the tape standing
//          in it (the lead's B8306; src/shop/boomdoor.ts, `world.shop.tapeDoorOpen`). Pressed with the door open:
//          the key's click, nothing else. The next play seats the tape, shuts the door and plays.
// The mouse's hands press Eject as the headset's do: Shift and T with the boombox in the hand brings the other
// hand's fingertip down on the key (the lead's B9186; src/hands/sources/mouse.ts, `eject`). Nothing here knows of it.
// What is here needs no page: where the keys are, which key a fingertip is on, and what a press is. The keys as
// drawn are in src/shop/boomkeys3d.ts, laid by the same numbers.
import type { HandSide, Quat, Thing, Vec3, World } from "../core/world";
import { HAND } from "../hands/skeleton";
import type { ItemUseAction } from "./items";
import { indexTipOf } from "./touch";
import { deckPlaying, deliveredDeck, previewDeck } from "./decks";

export type BoomKey = "play" | "stop" | "eject";
export const BOOM_KEY_NAMES: readonly BoomKey[] = ["play", "stop", "eject"];

/**
 * The keys in the boombox thing's own space (the middle of the table's kind box, the speakers toward +z), metres.
 * `topY` is the top of the bar the keys stand on: MEASURED on the model as the shop draws it on the thing (the
 * bar's top 85.1 mm over the middle, its front edge at z +36.5 mm, the handle's front at z +1.5 mm;
 * tests/shop.boomkeys.test.ts casts the drawn model against these).
 */
export const BOOM_KEYS = {
  /** The top of the control bar, over the thing's middle. */
  topY: 0.0851,
  /** A key's width (x), depth (z) and how far it stands out of the bar, up and pressed down. */
  wideM: 0.04,
  deepM: 0.024,
  upM: 0.007,
  downM: 0.003,
  /** The keys' middles across (x) and their one middle along z. */
  x: { play: -0.05, stop: 0, eject: 0.05 } as Readonly<Record<BoomKey, number>>,
  z: 0.02,
  /** A fingertip is on a key from this far over its top (its skin, not its middle) to this far under it. */
  touchM: 0.003,
  throughM: 0.03,
} as const;

const finite = (v: unknown, n: number): v is number[] => Array.isArray(v) && v.length >= n && v.slice(0, n).every((x) => typeof x === "number" && Number.isFinite(x));

/** A point of the room in a thing's own space. */
export const inThing = (thing: Readonly<Pick<Thing, "p" | "q">>, at: Readonly<Vec3>, out: Vec3 = [0, 0, 0]): Vec3 => {
  const q = thing.q as Quat;
  const x = -q[0], y = -q[1], z = -q[2], w = q[3];
  const vx = at[0] - thing.p[0], vy = at[1] - thing.p[1], vz = at[2] - thing.p[2];
  const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
  out[0] = vx + w * tx + (y * tz - z * ty);
  out[1] = vy + w * ty + (z * tx - x * tz);
  out[2] = vz + w * tz + (x * ty - y * tx);
  return out;
};

/** The key a point of a fingertip's middle is on, the point in the boombox's own space; null when on none. */
export const keyAt = (local: Readonly<Vec3>): BoomKey | null => {
  const gap = local[1] - (BOOM_KEYS.topY + BOOM_KEYS.upM) - HAND.tipRadius;
  if (!(gap <= BOOM_KEYS.touchM && gap >= -BOOM_KEYS.throughM)) return null;
  if (Math.abs(local[2] - BOOM_KEYS.z) > BOOM_KEYS.deepM / 2) return null;
  for (const key of BOOM_KEY_NAMES) if (Math.abs(local[0] - BOOM_KEYS.x[key]) <= BOOM_KEYS.wideM / 2) return key;
  return null;
};

/** A boombox in the room: where the table has it. */
const isBoombox = (t: Thing | null | undefined): t is Thing => !!t && t.kind === "boombox" && t.where !== "away" && finite(t.p, 3) && finite(t.q, 4);

const tipScratch: Vec3 = [0, 0, 0];
const localScratch: Vec3 = [0, 0, 0];

/**
 * The key of a boombox the index fingertip of one hand is on this tick, as "<thing id>:<key>"; null when on none.
 * A hand is not read against the boombox it holds (its fingers are round the handle).
 */
export const keyUnder = (world: Readonly<World>, side: HandSide): { thing: string; key: BoomKey } | null => {
  const hand = world.hands?.[side];
  const list = world.things?.list;
  if (!hand || !Array.isArray(list) || !hand.wrist || !finite(hand.wrist.p, 3) || !finite(hand.wrist.q, 4) || !finite(hand.curl, 5) || !Number.isFinite(hand.pinch)) return null;
  let tip: Vec3 | null = null;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!isBoombox(t) || hand.holds === t.id) continue;
    if (!deliveredDeck(world, t) && !previewDeck(world, t)) continue;
    if (tip === null) {
      tip = indexTipOf(side, hand.wrist, hand.pinch, hand.curl, tipScratch);
      if (!finite(tip, 3)) return null;
    }
    const key = keyAt(inThing(t, tip, localScratch));
    if (key !== null) return { thing: t.id, key };
  }
  return null;
};

/**
 * The boombox a hand holds, or has let go and may not press yet: `ticks` is how many ticks of LET_GO_TICKS are left
 * since the let-go (the whole of them while it is held).
 */
export interface OwnBoombox {
  thing: string;
  ticks: number;
}
/**
 * What the reading keeps between ticks: the key each eligible fingertip held down, as "<thing id>:<key>", and in `own`
 * the boombox each hand holds or has just let go.
 */
export type KeysOn = Record<HandSide, string | null> & {
  own: Record<HandSide, OwnBoombox | null>;
  waitForClear?: Partial<Record<HandSide, boolean>>;
};
export const newKeysOn = (): KeysOn => ({ left: null, right: null, own: { left: null, right: null } });

/**
 * THE HAND THAT OPENS PRESSES NOTHING (the lead's B9608, B9621, Dec 16, 2026). A hand that lets go of a boombox
 * has its index finger round the handle, over the keys: on the tick it said it held nothing, a fingertip lying on a
 * key was read as come onto it and the key's use was given (SEEN: "work boombox.stop" on the tick the hand that
 * carried the boombox into Sal opened; tests/shop.boomkeys-held.test.ts). So a hand gives no use of the boombox it
 * held for this many ticks after the let-go, and after them for as long as its fingertip has not been off that
 * boombox's keys. A fifth of a second at 60 ticks a second. This builder's number, the lead's to move.
 */
export const LET_GO_TICKS = 12;

const SIDES: readonly HandSide[] = ["left", "right"];

/** The id of the boombox this hand holds; null when it holds none. */
const heldBoombox = (world: Readonly<World>, side: HandSide): string | null => {
  const id = world.hands?.[side]?.holds;
  const list = world.things?.list;
  if (typeof id !== "string" || !Array.isArray(list)) return null;
  for (let i = 0; i < list.length; i++) if (list[i]?.id === id) return isBoombox(list[i]) ? id : null;
  return null;
};

/**
 * The presses of this tick: one use for each physical key that went from no eligible tips to at least one. Play
 * pressed while the tape plays is no use (the key is down already). A hand gives no use of the boombox it holds or
 * has just let go (LET_GO_TICKS). Writes `on` alone.
 */
export const keysPressed = (world: Readonly<World>, on: KeysOn, orders?: Map<ItemUseAction, string>): ItemUseAction[] => {
  let out: ItemUseAction[] | null = null;
  const owns = (on.own ??= { left: null, right: null });
  const wasLeft = on.left, wasRight = on.right;
  for (const side of SIDES) {
    const under = keyUnder(world, side);
    on[side] = null;
    const holds = heldBoombox(world, side);
    let own = owns[side];
    if (holds !== null) {
      if (own === null || own.thing !== holds) own = owns[side] = { thing: holds, ticks: LET_GO_TICKS };
      else own.ticks = LET_GO_TICKS;
    } else if (own !== null) {
      if (own.ticks > 0) own.ticks--;
      // Its ticks run out and the fingertip off its keys: the hand may press it again.
      if (own.ticks <= 0 && (under === null || under.thing !== own.thing)) own = owns[side] = null;
    }
    // A returning wrist needs a tracked lift before even an adjacent key.
    // Its unmeasured contact must not hold a key down for the other hand.
    const more = world.hands?.more?.[side];
    if (world.hands?.[side]?.tracked === false || more?.recoveryStep || more?.awaitingOpen) {
      if (under) (on.waitForClear ??= {})[side] = true;
      continue;
    }
    if (on.waitForClear?.[side]) {
      if (under) continue;
      delete on.waitForClear[side];
    }
    if (under === null || under.thing === own?.thing) continue;
    // Keep both contacts even when only the first tip issues a command:
    // lifting either tip alone must not re-arm a shared key.
    const name = `${under.thing}:${under.key}`;
    on[side] = name;
    if (name === wasLeft || name === wasRight || (side === "right" && name === on.left)) continue;
    if (under.key === "play" && deckPlaying(world.shop, under.thing)) continue;
    const use: ItemUseAction = { item: "boombox", kind: under.key };
    orders?.set(use, under.thing);
    (out ??= []).push(use);
  }
  return out ?? NONE;
};
const NONE: ItemUseAction[] = [];
