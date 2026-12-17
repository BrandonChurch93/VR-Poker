// The shop's gags: named, scripted pieces of the shop that the address's `gag=` and the presets of the game
// play (kit/05-ARCHITECTURE.md, "one per gag and per bought thing"; kit/13-SHOP.md). A gag is a short row of
// presses, the same presses a script gives a night (src/shop/system.ts): a thing is bought, Sal serves it,
// and then it is used on the room or on a man, or a hand is laid on a man. Nothing here draws or decides:
// what a press does is the shop engine's.
import { config } from "../core/config";
import type { ManName } from "../game/events";
import { SHOP_EVENTS } from "../talk/data";
import { SHOP_ITEM_BY_ID, SHOP_ITEMS, type ShopItemId } from "./catalog";
import type { GrabThing, HandOnManAction, ItemUseAction } from "./items";

/** A use of a thing, as a press: `shop.use:<json of an ItemUseAction>`. */
export const USE_PRESS = "shop.use:";
/** A hand on a man, as a press: `shop.hands:<json of a HandOnManAction>`. */
export const HANDS_PRESS = "shop.hands:";

export const usePress = (action: ItemUseAction): string => USE_PRESS + JSON.stringify(action);
export const handsPress = (action: HandOnManAction): string => HANDS_PRESS + JSON.stringify(action);

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];
const isMan = (v: unknown): v is ManName => typeof v === "string" && (MEN as readonly string[]).includes(v);
const isMen = (v: unknown): v is ManName[] => Array.isArray(v) && v.length > 0 && v.length <= 3 && v.every(isMan);
const optionalBool = (v: unknown): boolean => v === undefined || typeof v === "boolean";

/** The kinds of use of each thing, with what each must carry. A press that names anything else is not a use. */
const USE_KINDS: Record<ShopItemId, Record<string, (a: Record<string, unknown>) => boolean>> = {
  lighter: { flick: () => true, flame_at_man: (a) => isMan(a.man) },
  whiskey_bottle: { pour_on_man: (a) => isMan(a.man), break: () => true },
  glass: { throw_drink_at_man: (a) => isMan(a.man), break: () => true },
  beer: { pour_on_man: (a) => isMan(a.man) },
  dice: { throw_at_man: (a) => isMan(a.man) },
  peanuts: { throw_at_man: (a) => isMan(a.man), in_glass: (a) => isMan(a.man) },
  darts: {
    throw_board: (a) => typeof a.bullseye === "boolean" && optionalBool(a.byPlayer),
    throw_wall: () => true,
    throw_at_man: (a) => isMan(a.man) && optionalBool(a.caught),
  },
  ball: {
    bounce: (a) => a.surface === "floor" || a.surface === "table" || a.surface === "wall",
    throw_at_man: (a) => isMan(a.man) && optionalBool(a.hitHead) && optionalBool(a.freeHandInReach),
  },
  quarters: { crack_roll: () => true, throw_at_man: (a) => isMan(a.man) },
  camera: { snap: (a) => a.centerMan === null || isMan(a.centerMan) },
  boombox: { play: () => true, stop: () => true, eject: () => true, tape_end: () => true },
  hairspray: { spray: (a) => isMen(a.men) && optionalBool(a.stream), spray_through_flame: (a) => isMen(a.men) },
  flare: { strike: () => true },
  firecrackers: { light_string: () => true, pull_single: () => true, throw_single: (a) => isMan(a.man) && (a.cracker === undefined || typeof a.cracker === "string") },
  bottle_rocket: { launch: () => true, spent: () => true },
  extinguisher: { pull_pin: () => true, squeeze: (a) => isMen(a.men), blast: (a) => isMen(a.men), release: () => true },
  clippers: {
    switch_on: () => true,
    switch_off: () => true,
    cut: (a) => isMan(a.man) && typeof a.zone === "string" && ["mullet", "mustache", "hair", "sides", "bald", "newhair", "skin"].includes(a.zone),
  },
  tonic: { open: () => true, shake_on_man: (a) => isMan(a.man) },
};

const GRAB_THINGS: readonly GrabThing[] = ["cigar", "toothpick", "chain", "glass", "cards", "money", "jacket"];
const HAND_KINDS: Record<string, (a: Record<string, unknown>) => boolean> = {
  slap: (a) => isMan(a.man),
  fist: (a) => isMan(a.man),
  pat: (a) => isMan(a.man),
  head_pat: (a) => a.man === "Sal",
  hair_ruffle: (a) => isMan(a.man),
  drink_splash: (a) => isMan(a.man),
  throw_peanut: (a) => isMan(a.man),
  throw_cards: (a) => isMan(a.man),
  throw_cash: (a) => isMan(a.man) && typeof a.stacks === "number" && Number.isInteger(a.stacks) && a.stacks >= 1 && a.stacks <= 99,
  throw_other: (a) => isMan(a.man) && optionalBool(a.caught),
  cigar_cutter: (a) => isMan(a.man),
  grab: (a) => isMan(a.man) && typeof a.thing === "string" && (GRAB_THINGS as readonly string[]).includes(a.thing),
};

const objectOf = (text: string): Record<string, unknown> | null => {
  try {
    const v: unknown = JSON.parse(text);
    return typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
};

/** The use a press names, or null when the press is not a whole, known use of one of the eighteen things. */
export const useOfPress = (press: string): ItemUseAction | null => {
  if (!press.startsWith(USE_PRESS)) return null;
  const a = objectOf(press.slice(USE_PRESS.length));
  if (!a || typeof a.item !== "string" || typeof a.kind !== "string") return null;
  if (!SHOP_ITEM_BY_ID.has(a.item as ShopItemId)) return null;
  const kinds = USE_KINDS[a.item as ShopItemId];
  const check = Object.prototype.hasOwnProperty.call(kinds, a.kind) ? kinds[a.kind] : null;
  return check && check(a) ? (a as unknown as ItemUseAction) : null;
};

/** The hand on a man a press names, or null. */
export const handsOfPress = (press: string): HandOnManAction | null => {
  if (!press.startsWith(HANDS_PRESS)) return null;
  const a = objectOf(press.slice(HANDS_PRESS.length));
  if (!a || typeof a.kind !== "string") return null;
  const check = Object.prototype.hasOwnProperty.call(HAND_KINDS, a.kind) ? HAND_KINDS[a.kind] : null;
  return check && check(a) ? (a as unknown as HandOnManAction) : null;
};

/**
 * The things of "Buy it again" are in the room from the night's start (kit/13-SHOP.md, section 5: a bought one
 * is a new one). They can be used with none bought. Every other thing has to have been served tonight.
 */
export const IN_THE_ROOM_FROM_THE_START: readonly ShopItemId[] = SHOP_ITEMS.filter((it) => it.category === "Buy it again").map((it) => it.id);

// ---- the gags ----
//
// There is one gag for each event of script/shop_events.json, and it is named by the event: `gag=use.flare.strike`
// plays the shortest row of presses that raises `use.flare.strike` in a night. The men's answer to an event is
// Talk's (the event's moment), so a gag is also the way to see and hear each answer on its own.

export interface GagStep {
  /** Seconds after the step before it was done (or after the gag's start), and after `needs` is met. */
  wait: number;
  press: string;
  /** The thing that has to have been served (it is in world.shop.bought) before this step's wait starts. */
  needs?: ShopItemId;
}
export interface ShopGag {
  /** What happens, in the words of script/shop_events.json ("when"). */
  what: string;
  /** How long a take of it runs when none is named. */
  seconds: number;
  /** True: the night plays the player's part by itself, because the gag has to get to a later hand. */
  autoplay?: boolean;
  steps: GagStep[];
}

const SERVE = 5; // nominal reach and slide, also the spacing between repeated orders
// A take starts before the dealer has called for the ante or collected the price.
// At seed 1987 the first order is at tick 30, on the felt at 826 (13.27 s later).
// Budget that opening once; never use this allowance to decide when an item is ready.
const FIRST_DELIVERY_SECONDS = 14;
const ANSWER = 13; // seconds left after the last step for the men's answer: Sal's words on the card and on the thing come first
/** Seconds more for the answers that run long (the men speak one at a time, and these are rows of two or three lines). */
const LONG_ANSWER: Readonly<Record<string, number>> = {
  "buy.clippers": 2,
  "use.hairspray.fire": 4,
  "use.hairspray.fire.sal": 6,
  "use.hairspray.fire.vince": 6,
  "use.hairspray.fire.donnie": 13,
  "use.bottle_rocket.launch": 3,
  "use.clippers.mullet.donnie": 5,
  "use.tonic.grow.sal": 2,
  "hands.head.sal": 2,
};

const buy = (id: ShopItemId, wait = 0.5, needs: ShopItemId | null = null): GagStep => ({ wait, press: `shop.buy:${id}`, ...(needs ? { needs } : {}) });
const use = (action: ItemUseAction, wait = 1.5, needs: ShopItemId | null = action.item): GagStep => ({ wait, press: usePress(action), ...(needs ? { needs } : {}) });
const hand = (action: HandOnManAction, wait = 1, needs: ShopItemId | null = null): GagStep => ({ wait, press: handsPress(action), ...(needs ? { needs } : {}) });
const manOf = (key: string): ManName => (key === "sal" ? "Sal" : key === "vince" ? "Vince" : "Donnie");

/** The presses that raise an event, or null when the list names an event this file has no row for. */
const stepsOf = (event: string): { steps: GagStep[]; autoplay?: boolean; extra?: number } | null => {
  const p = event.split(".");
  const last = p[p.length - 1];
  const man = manOf(last);
  if (p[0] === "buy") {
    if (p[1] === "card") return { steps: [{ wait: 0.5, press: "shop.card.pick" }] };
    // The player sits down with 15 stacks and a roll (game.startStacks, game.startRolls): the fifth boombox is one too many.
    // The fourth price empties the wallet. Keep the take open through the keys decision
    // and the final delivery or refund. This is a capture allowance, not a delay between buys.
    if (p[1] === "short") return { steps: [buy("boombox"), buy("boombox", 0.5, "boombox"), buy("boombox", SERVE), buy("boombox", SERVE), buy("boombox", SERVE)], extra: config.game.keysHoldSeconds + 4 };
    if (p[1] === "again") return { steps: [buy("lighter"), buy("lighter", 1, "lighter")], extra: SERVE };
    return { steps: [buy(p[1] as ShopItemId)] };
  }
  if (p[0] === "temper") {
    const slap = (wait: number, needs: ShopItemId | null = null) => hand({ kind: "slap", man: manOf(p[1]) }, wait, needs);
    if (last === "2") return { steps: [slap(1), slap(4)] };
    // Vince's last step takes a thing out of the player's hand (kit/13-SHOP.md, section 7): the third act is one with
    // a thing held that he can take, the camera bought tonight. With a bare hand he dodges and says nothing.
    if (p[1] === "vince") return { steps: [buy("camera"), slap(1, "camera"), slap(4), use({ item: "camera", kind: "snap", centerMan: "Vince" }, 4)] };
    return { steps: [slap(1), slap(4), slap(4)] };
  }
  if (p[0] === "hands") {
    switch (p[1]) {
      case "slap":
      case "fist":
      case "pat":
        return { steps: [hand({ kind: p[1], man })] };
      case "drink":
        // One for each vessel of "Buy it again": the glass at Sal, the beer on Vince, the whiskey on Donnie.
        if (man === "Sal") return { steps: [buy("glass"), use({ item: "glass", kind: "throw_drink_at_man", man })] };
        if (man === "Vince") return { steps: [buy("beer"), use({ item: "beer", kind: "pour_on_man", man })] };
        return { steps: [buy("whiskey_bottle"), use({ item: "whiskey_bottle", kind: "pour_on_man", man })] };
      case "hair":
        // Sal has hair to ruffle only after the tonic.
        if (man === "Sal") return { steps: [buy("tonic"), use({ item: "tonic", kind: "open" }), use({ item: "tonic", kind: "shake_on_man", man }, 1), hand({ kind: "hair_ruffle", man }, 6)] };
        return { steps: [hand({ kind: "hair_ruffle", man })] };
      case "head":
        return { steps: [hand({ kind: "head_pat", man: "Sal" })] };
      case "jacket":
        return { steps: [hand({ kind: "grab", man: "Vince", thing: "jacket" })] };
      case "peanut":
        return { steps: [buy("peanuts"), use({ item: "peanuts", kind: "throw_at_man", man })] };
      case "cards":
        return { steps: [hand({ kind: "throw_cards", man })] };
      case "cash":
        return { steps: [hand({ kind: "throw_cash", man, stacks: 1 })] };
      case "throw":
        return { steps: [buy("dice"), use({ item: "dice", kind: "throw_at_man", man })] };
      case "cutter":
        return { steps: [hand({ kind: "cigar_cutter", man })] };
      case "grab":
        return { steps: [hand({ kind: "grab", man, thing: p[2] as GrabThing })] };
      default:
        return null;
    }
  }
  if (p[0] !== "use") return null;
  const thing = p[1] as ShopItemId;
  const clip = (...cuts: GagStep[]): GagStep[] => [use({ item: "clippers", kind: "switch_on" }), ...cuts, use({ item: "clippers", kind: "switch_off" }, 2)];
  const tonicOn = (m: ManName, wait = 1, needs: ShopItemId | null = "tonic"): GagStep[] => [use({ item: "tonic", kind: "open" }, wait, needs), use({ item: "tonic", kind: "shake_on_man", man: m }, 1)];
  // The thing and what is done with it, with a slash between: a dot would make these read as ids of sounds (src/sound/testing/played.mjs).
  switch (`${p[1]}/${p[2]}`) {
    case "lighter/flame":
      return { steps: [buy(thing), use({ item: "lighter", kind: "flame_at_man", man })] };
    case "darts/bull":
      return { steps: [buy(thing), use({ item: "darts", kind: "throw_board", bullseye: true })] };
    case "darts/hit":
      return { steps: [buy(thing), use({ item: "darts", kind: "throw_at_man", man, caught: man === "Vince" })] };
    case "ball/catch":
      return { steps: [buy(thing), use({ item: "ball", kind: "throw_at_man", man, freeHandInReach: true })] };
    case "ball/head":
      return { steps: [buy(thing), use({ item: "ball", kind: "throw_at_man", man: "Sal", hitHead: true })] };
    case "ball/hit":
      return { steps: [buy(thing), use({ item: "ball", kind: "throw_at_man", man })] };
    case "quarters/hit":
      return { steps: [buy(thing), use({ item: "quarters", kind: "crack_roll" }), use({ item: "quarters", kind: "throw_at_man", man }, 2)] };
    case "camera/shot":
      return { steps: [buy(thing), use({ item: "camera", kind: "snap", centerMan: man })] };
    case "boombox/play":
      return { steps: [buy(thing), use({ item: "boombox", kind: "play" })], extra: 6 };
    case "boombox/stop":
      return { steps: [buy(thing), use({ item: "boombox", kind: "play" }), use({ item: "boombox", kind: "stop" }, 8)], extra: 6 };
    case "hairspray/spray":
      return { steps: [buy(thing), use({ item: "hairspray", kind: "spray", men: [man] })] };
    case "hairspray/fire":
      // Through the flame of the lighter that is on the table from the start. With no man named it is aimed at Vince.
      return { steps: [buy(thing), use({ item: "lighter", kind: "flick" }, 1.5, "hairspray"), use({ item: "hairspray", kind: "spray_through_flame", men: [p.length === 4 ? man : "Vince"] }, 1)], extra: 3 };
    case "flare/strike":
      // It burns shop.flareBurnSeconds and its smoke hangs ten more: the take runs until the room is clear again.
      return { steps: [buy(thing), use({ item: "flare", kind: "strike" })], extra: 20 };
    case "firecrackers/string":
      return { steps: [buy(thing), use({ item: "firecrackers", kind: "light_string" })] };
    case "firecrackers/single":
      return { steps: [buy(thing), use({ item: "firecrackers", kind: "throw_single", man })] };
    case "bottle_rocket/launch":
      return { steps: [buy(thing), use({ item: "bottle_rocket", kind: "launch" })] };
    case "bottle_rocket/spent":
      return { steps: [buy(thing), use({ item: "bottle_rocket", kind: "launch" }), use({ item: "bottle_rocket", kind: "spent" }, 3)], extra: 4 };
    case "extinguisher/blast":
      return { steps: [buy(thing), use({ item: "extinguisher", kind: "pull_pin" }), use({ item: "extinguisher", kind: "blast", men: [man] }, 1), use({ item: "extinguisher", kind: "release" }, 2)] };
    case "clippers/mullet":
    case "clippers/mustache":
    case "clippers/hair":
    case "clippers/sides":
    case "clippers/bald":
    case "clippers/skin":
      // "skin": there is nothing there to cut. On Vince and Donnie the clippers are held to the cheek.
      return { steps: [buy(thing), ...clip(use({ item: "clippers", kind: "cut", man, zone: p[2] as "mullet" | "mustache" | "hair" | "sides" | "bald" | "skin" }, 1))] };
    case "clippers/newhair":
      // Sal's new hair is there only after the tonic.
      return { steps: [buy("tonic"), buy("clippers", 0.5, "tonic"), ...tonicOn("Sal", 1.5, "clippers"), ...clip(use({ item: "clippers", kind: "cut", man: "Sal", zone: "newhair" }, 1)).map((st, i) => (i === 0 ? { ...st, wait: 6 } : st))], extra: SERVE };
    case "tonic/grow":
      if (man === "Sal") return { steps: [buy(thing), ...tonicOn(man)] };
      // Vince's and Donnie's hair grows back only where it was cut.
      return { steps: [buy("clippers"), buy("tonic", 0.5, "clippers"), ...clip(use({ item: "clippers", kind: "cut", man, zone: man === "Donnie" ? "mullet" : "hair" }, 1)).map((st, i) => (i === 0 ? { ...st, needs: "tonic" as ShopItemId } : st)), ...tonicOn(man, 6)], extra: SERVE + 6 };
    case "tonic/nothing":
      // On Sal: the second bottle, when his hair has already grown.
      if (man === "Sal") return { steps: [buy(thing), ...tonicOn(man), ...tonicOn(man, 8)], extra: 8 };
      return { steps: [buy(thing), ...tonicOn(man)] };
    case "tonic/shuffle":
      // Sal's next shuffle with his new hair: the night plays itself to the next hand.
      return { steps: [buy(thing), ...tonicOn("Sal")], autoplay: true, extra: 150 };
    default:
      return null;
  }
};

const gags: Record<string, ShopGag> = {};
/** Events of the list this file has no presses for. A test holds it empty. */
export const EVENTS_WITH_NO_GAG: string[] = [];
for (const row of SHOP_EVENTS) {
  const made = stepsOf(row.event);
  if (!made) {
    EVENTS_WITH_NO_GAG.push(row.event);
    continue;
  }
  const buys = made.steps.filter((st) => st.press.startsWith("shop.buy:")).length;
  const waits = made.steps.reduce((sum, st) => sum + st.wait, 0);
  const delivery = buys === 0 ? 0 : FIRST_DELIVERY_SECONDS + (buys > 1 ? SERVE : 0);
  gags[row.event] = { what: row.when, seconds: Math.ceil(waits + delivery + ANSWER + (made.extra ?? 0) + (LONG_ANSWER[row.event] ?? 0)), ...(made.autoplay ? { autoplay: true } : {}), steps: made.steps };
}

/** Every gag by name: the 125 events of script/shop_events.json. */
export const SHOP_GAGS: Readonly<Record<string, ShopGag>> = gags;
export const gagNames = (): string[] => Object.keys(gags);
export const isGag = (name: unknown): name is string => typeof name === "string" && Object.prototype.hasOwnProperty.call(gags, name);

const THING_IDS: readonly string[] = SHOP_ITEMS.map((it) => it.id);
/** The preset of the game that plays a gag: `shop.<thing>` for the gag that only buys a thing, `gag.<event>` for the rest. */
export const presetOfGag = (name: string): string => (name.startsWith("buy.") && THING_IDS.includes(name.slice(4)) ? `shop.${name.slice(4)}` : `gag.${name}`);
