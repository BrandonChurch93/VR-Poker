// What the shop hears of the table and the hands (the lead's B2793 and B2801, Dec 7, 2026).
//
// A press `shop.use:` or `shop.hands:` is made by a script or a gag alone (src/shop/gags.ts). In a night played by
// hands nobody makes one, so until this file nothing the player's hands did to a man reached the shop. The table
// already says what a thrown thing did: one row of world.things.happened, what "hit", `on` the man's name
// (src/core/world.ts, ThingHappening). The hands already say which thing a hand let go last and on which tick
// (world.hands.more[side].lastHeld and letGoAt). This file reads the two together and names the use or the hand
// on a man that a press would have named. The shop writes neither slice.
import type { HandSide, Inputs, Thing, Vec3, World } from "../core/world";
import type { ManName } from "../game/events";
import { handsTuning } from "../hands/tuning";
import { eyesOf } from "../scenes/table/layout";
import { isManName } from "./catalog";
import type { ClippersZone, HandOnManAction, ItemUseAction } from "./items";

/** What a thrown thing that hit a man is to the shop: a use of one of the eighteen, or a hand on a man. */
export type HeardAct = { readonly use: ItemUseAction } | { readonly hand: HandOnManAction };

export interface HeardThrow {
  /** The thing's id in world.things, and the tick the hand let it go: one flight is heard once. */
  readonly thing: string;
  readonly letGoAt: number;
  readonly man: ManName;
  readonly act: HeardAct;
}

/** How long after a hand let a thing go a hit on a man is still that throw's, seconds. */
export const FLIGHT_SECONDS = 3;

/**
 * The act a thrown thing is, by its kind, when it hits a man (kit/13-SHOP.md, sections 5 and 6). Null: not the
 * shop's to answer. Cards and money thrown at a man are the script's own (blocks B8 and B9; section 6).
 */
export const actOfThrownThing = (thing: Pick<Thing, "kind" | "data">, man: ManName): HeardAct | null => {
  switch (thing.kind) {
    case "card":
    case "stack":
    case "roll":
      return null;
    case "die":
      return { use: { item: "dice", kind: "throw_at_man", man } };
    case "dart":
      return { use: { item: "darts", kind: "throw_at_man", man } };
    case "ball":
      return { use: { item: "ball", kind: "throw_at_man", man } };
    case "peanut":
      return { hand: { kind: "throw_peanut", man } };
    case "glass":
      // A glass with drink in it: the drink is in his face. An empty one bounces off him.
      return typeof thing.data?.fill === "number" && thing.data.fill > 0 ? { hand: { kind: "drink_splash", man } } : { hand: { kind: "throw_other", man } };
    default:
      // "Throws a thing that bounces off him" (section 6): any other thing of the room or of the eighteen.
      return { hand: { kind: "throw_other", man } };
  }
};

const SIDES: readonly HandSide[] = ["left", "right"];

/**
 * The throws of this tick: every row of world.things.happened that says a thing hit a man, where the thing is
 * the one a hand of the player let go last, no longer than FLIGHT_SECONDS ago. A thing a man threw, a card Sal
 * dealt and a thing that fell by itself are no throw of the player's. `heard` holds the flights already
 * answered ("<thing>@<tick let go>") and is added to here.
 */
export const throwsHeard = (world: Readonly<World>, tick: number, tickHz: number, heard: Set<string>): HeardThrow[] => {
  const rows = Array.isArray(world.things?.happened) ? world.things.happened : [];
  const out: HeardThrow[] = [];
  for (const row of rows) {
    if (!row || row.what !== "hit" || !isManName(row.on)) continue;
    const letGoAt = Math.max(
      ...SIDES.map((side) => {
        const more = world.hands?.more?.[side];
        return more && more.lastHeld === row.id && Number.isInteger(more.letGoAt) && more.letGoAt >= 0 ? more.letGoAt : -1;
      }),
    );
    if (letGoAt < 0 || tick - letGoAt > FLIGHT_SECONDS * tickHz) continue;
    const key = `${row.id}@${letGoAt}`;
    if (heard.has(key)) continue;
    const thing = world.things.list.find((t) => t.id === row.id);
    const act = thing ? actOfThrownThing(thing, row.on) : null;
    if (!act) continue;
    heard.add(key);
    out.push({ thing: row.id, letGoAt, man: row.on, act });
  }
  return out;
};

// ---- a held thing worked by the hand that holds it (kit/13-SHOP.md, section 5: "What you do") ----
//
// The world's own hand does not say what the index finger does while a thing is held: world.hands[side].pinch is
// then the grip's (src/hands/system.ts, the line `st.pinch = tidy(lerp(Math.min(inPinch, grip.pinch), ...))`). The
// source's own input of the tick does (Inputs.hands[side].pinch: "thumb tip against index tip. A controller's
// trigger; the mouse button"), and every system is handed it. So the shop reads the finger there, and what the
// hand holds from world.hands[side].holds.
//
// THE DEFAULTS TAKEN HERE (the shop's builder, Dec 7, 2026; each is the lead's to move):
//   1. A thing is WORKED on the tick the index finger closes (pinch at or over the hands' own grabPinch) after it
//      has been open (at or under releasePinch) while the same hand held the same thing. The closing that took the
//      thing is no work. A hand that holds by the pinch alone cannot work a thing; one that holds by the last
//      three fingers, or a controller's squeeze, can.
//   2. A thing is AT A MAN while it is within HEAD_REACH_M of his eyes (src/scenes/table/layout.ts, eyesOf).
//   3. A fuse is lit, and a spray is through the flame, when the other hand holds the lit lighter within
//      FLAME_REACH_M of the thing.

/** How near a man's eyes a held thing is "at him", metres. */
export const HEAD_REACH_M = 0.4;
/** How near the lit lighter in the other hand a held thing is in its flame, metres. */
export const FLAME_REACH_M = 0.15;

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];
const dist = (a: Vec3, b: readonly number[]) => Math.hypot(a[0] - b[0]!, a[1] - b[1]!, a[2] - b[2]!);
const isPlace = (p: unknown): p is Vec3 => Array.isArray(p) && p.length === 3 && p.every((n) => typeof n === "number" && Number.isFinite(n));

/** The man at whom a thing at this place is: the nearest whose eyes are within HEAD_REACH_M, or null. */
export const manAt = (p: Vec3): ManName | null => {
  let best: ManName | null = null;
  let least = HEAD_REACH_M;
  for (const man of MEN) {
    const d = dist(p, eyesOf(man));
    if (d <= least) {
      least = d;
      best = man;
    }
  }
  return best;
};

/** What the shop keeps of the hands between ticks, to hear a finger close anew and a thing come to a man. */
export interface WorkMemory {
  /** The thing a hand held with its index finger open: the next closing works it. */
  armed: Record<HandSide, string | null>;
  /** The extinguisher a hand is squeezing: its opening is the release. */
  squeezing: Record<HandSide, string | null>;
  /** Things switched on, opened, or with the pin pulled or the fuse lit, by id. */
  on: Set<string>;
  /** The man a thing was at on the last tick, by thing id. */
  at: Map<string, ManName | null>;
  /** Pours already answered: "<thing>@<tick the hold began>@<man>". */
  poured: Set<string>;
}
export const newWorkMemory = (): WorkMemory => ({ armed: { left: null, right: null }, squeezing: { left: null, right: null }, on: new Set(), at: new Map(), poured: new Set() });

/** The part of a man's hair the clippers find first (src/shop/items.ts, resolveClippersCut): where a zone is not yet read from the hand. */
const zoneOf = (man: ManName, world: Readonly<World>): ClippersZone => (man === "Donnie" ? "mullet" : man === "Vince" ? "hair" : world.shop?.hair?.salBald === false ? "newhair" : "sides");

const other = (side: HandSide): HandSide => (side === "left" ? "right" : "left");

/**
 * The uses of this tick that the hands worked: one for each closing of the index finger on a held thing, and one
 * for each coming of a switched-on, lit or opened thing to a man. Reads world.hands, world.things, world.shop and
 * the tick's inputs; writes `mem` alone.
 */
export const worksHeard = (world: Readonly<World>, inputs: Readonly<Inputs> | undefined, mem: WorkMemory): ItemUseAction[] => {
  const out: ItemUseAction[] = [];
  const placeOf = (side: HandSide, thing: Thing): Vec3 => {
    const held = world.hands?.more?.[side]?.thing?.p;
    return isPlace(held) ? held : thing.p;
  };
  const heldBy = (side: HandSide): Thing | null => {
    const id = world.hands?.[side]?.holds;
    return typeof id === "string" ? (world.things?.list?.find((t) => t.id === id) ?? null) : null;
  };
  for (const side of SIDES) {
    const thing = heldBy(side);
    const raw = Number(inputs?.hands?.[side]?.pinch);
    const pinch = Number.isFinite(raw) ? raw : 0;
    if (thing === null) {
      mem.armed[side] = null;
      if (mem.squeezing[side] !== null) out.push({ item: "extinguisher", kind: "release" });
      mem.squeezing[side] = null;
      continue;
    }
    const id = thing.id;
    let worked = false;
    if (pinch <= handsTuning.releasePinch) {
      if (mem.squeezing[side] !== null) out.push({ item: "extinguisher", kind: "release" });
      mem.squeezing[side] = null;
      mem.armed[side] = id;
    } else if (pinch >= handsTuning.grabPinch && mem.armed[side] === id) {
      worked = true;
      mem.armed[side] = null;
    }
    const here = placeOf(side, thing);
    const man = manAt(here);
    const came = man !== null && mem.at.get(id) !== man;
    const far = heldBy(other(side));
    const inFlame = far !== null && far.kind === "lighter" && world.shop?.lighterLit === true && dist(here, placeOf(other(side), far)) <= FLAME_REACH_M;
    switch (thing.kind) {
      case "lighter":
        if (worked && world.shop?.lighterLit !== true) out.push({ item: "lighter", kind: "flick" });
        else if (man !== null && world.shop?.lighterLit === true && (worked || came)) out.push({ item: "lighter", kind: "flame_at_man", man });
        break;
      case "camera":
        if (worked) out.push({ item: "camera", kind: "snap", centerMan: man });
        break;
      case "boombox":
        if (worked) out.push({ item: "boombox", kind: world.shop?.boomboxPlaying === true ? "stop" : "play" });
        break;
      case "hairspray":
        if (worked) out.push(inFlame ? { item: "hairspray", kind: "spray_through_flame", men: man ? [man] : [] } : { item: "hairspray", kind: "spray", men: man ? [man] : [] });
        break;
      case "flare":
        if (worked && !world.shop?.flare) out.push({ item: "flare", kind: "strike" });
        break;
      case "firecrackers":
        if (inFlame && !mem.on.has(id)) {
          mem.on.add(id);
          out.push({ item: "firecrackers", kind: "light_string" });
        }
        break;
      case "bottle_rocket":
        if (inFlame && !mem.on.has(id)) {
          mem.on.add(id);
          out.push({ item: "bottle_rocket", kind: "launch" });
        }
        break;
      case "extinguisher":
        if (worked && !mem.on.has(id)) {
          mem.on.add(id);
          out.push({ item: "extinguisher", kind: "pull_pin" });
        } else if (worked) {
          mem.squeezing[side] = id;
          out.push({ item: "extinguisher", kind: "squeeze", men: man ? [man] : [] });
        }
        break;
      case "clippers":
        if (worked) {
          if (mem.on.has(id)) mem.on.delete(id);
          else mem.on.add(id);
          out.push({ item: "clippers", kind: mem.on.has(id) ? "switch_on" : "switch_off" });
        }
        if (man !== null && mem.on.has(id) && (worked || came)) out.push({ item: "clippers", kind: "cut", man, zone: zoneOf(man, world) });
        break;
      case "tonic":
        if (worked && !mem.on.has(id)) {
          mem.on.add(id);
          out.push({ item: "tonic", kind: "open" });
        } else if (man !== null && mem.on.has(id) && (worked || came)) out.push({ item: "tonic", kind: "shake_on_man", man });
        break;
      default:
        break;
    }
    mem.at.set(id, man);
  }
  return out;
};

/**
 * The pours of this tick: every row of world.things.happened that says a glass or a bottle lost drink ("spill",
 * src/scenes/table/glass.ts) while a hand of the player held it at a man. One hold of one thing wets one man once.
 */
export const poursHeard = (world: Readonly<World>, mem: WorkMemory): { man: ManName; act: HeardAct }[] => {
  const rows = Array.isArray(world.things?.happened) ? world.things.happened : [];
  const out: { man: ManName; act: HeardAct }[] = [];
  for (const row of rows) {
    if (!row || row.what !== "spill") continue;
    const side = SIDES.find((s) => world.hands?.[s]?.holds === row.id);
    if (side === undefined) continue;
    const thing = world.things.list.find((t) => t.id === row.id);
    if (!thing) continue;
    const held = world.hands?.more?.[side]?.thing?.p;
    const man = manAt(isPlace(held) ? held : thing.p);
    if (man === null) continue;
    const key = `${row.id}@${world.hands?.more?.[side]?.grabbedAt ?? -1}@${man}`;
    if (mem.poured.has(key)) continue;
    mem.poured.add(key);
    out.push({ man, act: thing.kind === "whiskey_bottle" ? { use: { item: "whiskey_bottle", kind: "pour_on_man", man } } : { hand: { kind: "drink_splash", man } } });
  }
  return out;
};
