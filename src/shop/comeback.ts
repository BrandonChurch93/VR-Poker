// Always-come-back rule, pot/hand protection, and transient man/room state recovery
// (kit/13-SHOP.md, sections 2, 5, and 7).
import { config, type ShowcaseConfig } from "../core/config";
import type { ManName } from "../game/events";
import {
  isAlwaysComeBack,
  isManName,
  MEN_NAMES,
  normalizeComeBackKind,
  secondsToTicks,
  type AlwaysComeBackKind,
} from "./catalog";
import { isValidTick, sanitizeTick } from "./memory";

export interface DisplacedProtectedItem {
  readonly id: string;
  readonly kind: AlwaysComeBackKind;
  readonly displacedAtTick: number;
  readonly returnByTick: number;
  /** Whether a man can reach where it landed to hand/toss it back. */
  readonly manCanReach: boolean;
  /** The man who will return it when reachable. */
  readonly nearestMan: ManName;
  /** Whether its home place is currently in the player's view (relevant when no man can reach). */
  homeInView: boolean;
  returned: boolean;
  returnedAtTick: number | null;
  returnedBy: ManName | "out_of_view" | null;
}

export interface ManPhysicalState {
  frostedUntilTick: number | null;
  sootyUntilTick: number | null;
  wetUntilTick: number | null;
  /** True only while frosted, sooty, or wet is active; never injured. */
  readonly injured: false;
}

export interface HairState {
  /** Sal starts bald; tonic grows a full head of luxurious hair for the rest of the night. */
  salBald: boolean;
  /** Grey at the sides of Sal's head (before tonic). */
  salSidesCut: boolean;
  /** ShopHair grey bits, omitted on an unlocated full cut. */
  salSidesMask?: number;
  /** Strip cut from Sal's new tonic hair. */
  salNewHairCut: boolean;
  /** Same bit convention as ShopHair; a cut with no mask is the centre. */
  salNewHairMask?: number;
  /** True once tonic has grown Sal's hair and before Sal's first shuffle after it. */
  salShufflePending: boolean;
  /** Donnie's mullet hair. */
  donnieMulletCut: boolean;
  /** ShopHair bits; omitted on an unlocated full cut. */
  donnieMulletMask?: number;
  /** Donnie's mustache (feeds talk condition donnie_mustache=whole). */
  donnieMustacheWhole: boolean;
  /** Vince's slicked hair. */
  vinceHairCut: boolean;
  /** ShopHair bits; a legacy cut without a mask means centre only. */
  vinceHairMask?: number;
}

export interface CameraPrint {
  readonly id: string;
  readonly tick: number;
  readonly subject: ManName | null;
  readonly developedAtTick: number;
}

export interface RoomTransientState {
  flareLitUntilTick: number | null;
  lighterLit: boolean;
  cigarLit: boolean;
  sootFireActive: boolean;
  boomboxPlaying: boolean;
  /** The step's tick on which Donnie's tape is out, while it plays (config.music.tape.seconds after the tick its play row is of); null with no tape playing. Read by stepTape (src/shop/items.ts). */
  tapeEndsAtTick: number | null;
  /**
   * THE TAPE'S DOOR (the lead's B8306, Dec 16, 2026: "on eject open the door with a visible tape still in the
   * mechanism, first Play from open physically reseats and closes before playback"). True from an eject until the
   * next play; a stop leaves it as it is. The tape is in the machine all the while: no other thing is made.
   */
  tapeDoorOpen: boolean;
  /** The tick the door last moved (the eject that opened it, the play that reseated the tape and shut it); null while it has not moved this night. */
  tapeDoorMovedAtTick: number | null;
  /**
   * How far open the door stood (0 shut to 1 full open) on the tick it last began to move: the swing that follows
   * starts there, so a key pressed in the middle of a swing turns the door round where it is (src/shop/boomdoor.ts).
   */
  tapeDoorOpenAtMove: number;
  radioDucked: boolean;
  extinguisherBlasting: boolean;
  /** The clippers' one voice (clip.buzz) is asked for and not yet stopped: src/shop/items.ts, the lead's B3517 (5). */
  clippersRunning: boolean;
  /** The clippers' cutting voice (clip.cut) is asked for and not yet stopped (the lead's B3537 (3)). */
  clippersCutting: boolean;
  /** The flare's one voice (flare.burn) is asked for and not yet stopped (the lead's B3537 (3)). */
  flareBurnSounding: boolean;
  /** The spray's one voice (spray.stream) sounds: the tick the stream was last asked for; null while it does not sound (the lead's B3537 (3)). */
  sprayStreamAskedTick: number | null;
  sprayStreamThing: string | null;
  sprayStreamSince: number | null;
  prints: CameraPrint[];
  nextPrintSeq: number;
  lastCameraFlashTick: number | null;
  /** Set when loud shop items bang (firecrackers, bottle rocket). */
  startledAtTick: number | null;
  /** The tick the bottle rocket was last lit tonight, or null (src/shop/rocket.ts). */
  rocketLaunchedAtTick: number | null;
  /** Tidied between hands, out of view (kit/13-SHOP.md, section 7). */
  betweenHandsMess: {
    brokenGlass: boolean;
    spilledDrink: boolean;
    scorch: boolean;
    knockedOver: boolean;
  };
}

export interface RecoveryState {
  displaced: DisplacedProtectedItem[];
  returnedLog: DisplacedProtectedItem[];
  men: Record<ManName, ManPhysicalState>;
  hair: HairState;
  room: RoomTransientState;
}

export const CAMERA_RECHARGE_SECONDS = config.shop.cameraRechargeSeconds;
export const PRINT_DEVELOP_SECONDS = config.shop.printDevelopSeconds;

const freshManPhysical = (): ManPhysicalState => ({
  frostedUntilTick: null,
  sootyUntilTick: null,
  wetUntilTick: null,
  injured: false,
});

export const createRecoveryState = (): RecoveryState => ({
  displaced: [],
  returnedLog: [],
  men: {
    Sal: freshManPhysical(),
    Vince: freshManPhysical(),
    Donnie: freshManPhysical(),
  },
  hair: {
    salBald: true,
    salSidesCut: false,
    salNewHairCut: false,
    salShufflePending: false,
    donnieMulletCut: false,
    donnieMustacheWhole: true,
    vinceHairCut: false,
  },
  room: {
    flareLitUntilTick: null,
    lighterLit: false,
    cigarLit: true,
    sootFireActive: false,
    boomboxPlaying: false,
    tapeEndsAtTick: null,
    tapeDoorOpen: false,
    tapeDoorMovedAtTick: null,
    tapeDoorOpenAtMove: 0,
    radioDucked: false,
    extinguisherBlasting: false,
    clippersRunning: false,
    clippersCutting: false,
    flareBurnSounding: false,
    sprayStreamAskedTick: null,
    sprayStreamThing: null,
    sprayStreamSince: null,
    prints: [],
    nextPrintSeq: 1,
    lastCameraFlashTick: null,
    startledAtTick: null,
    rocketLaunchedAtTick: null,
    betweenHandsMess: {
      brokenGlass: false,
      spilledDrink: false,
      scorch: false,
      knockedOver: false,
    },
  },
});

/**
 * Registers a displaced object. Only objects in `shop.alwaysComeBack` are scheduled to return
 * automatically within `shop.returnSeconds`. Bought items leaving reach are NOT auto-returned.
 */
export const registerDisplacedObject = (
  state: RecoveryState,
  id: string,
  kind: string,
  tick: number,
  options: { manCanReach?: boolean; nearestMan?: ManName; homeInView?: boolean } = {},
  c: ShowcaseConfig = config,
): DisplacedProtectedItem | null => {
  if (!isAlwaysComeBack(kind, c)) return null;
  const normalized = normalizeComeBackKind(kind)!;
  const existing = state.displaced.find((d) => d.id === id && !d.returned);
  if (existing) return existing;

  const safeTick = sanitizeTick(tick, 0);
  const nearestMan = isManName(options.nearestMan) ? options.nearestMan : "Sal";
  const entry: DisplacedProtectedItem = {
    id,
    kind: normalized,
    displacedAtTick: safeTick,
    returnByTick: safeTick + secondsToTicks(c.shop.returnSeconds, c),
    manCanReach: options.manCanReach ?? true,
    nearestMan,
    homeInView: options.homeInView ?? true,
    returned: false,
    returnedAtTick: null,
    returnedBy: null,
  };
  state.displaced.push(entry);
  return entry;
};

/** Marks whether an unreachable displaced item's home spot is currently in the player's view. */
export const setHomeInView = (state: RecoveryState, id: string, inView: boolean): void => {
  const entry = state.displaced.find((d) => d.id === id && !d.returned);
  if (entry) entry.homeInView = inView;
};

export const applyFrost = (
  state: RecoveryState,
  man: ManName,
  tick: number,
  c: ShowcaseConfig = config,
): void => {
  if (!isManName(man)) return;
  const safeTick = sanitizeTick(tick, 0);
  state.men[man].frostedUntilTick = safeTick + secondsToTicks(c.shop.frostThawSeconds, c);
};

export const applySoot = (
  state: RecoveryState,
  man: ManName,
  tick: number,
  c: ShowcaseConfig = config,
): void => {
  if (!isManName(man)) return;
  const safeTick = sanitizeTick(tick, 0);
  state.men[man].sootyUntilTick = safeTick + secondsToTicks(c.shop.sootFadeSeconds, c);
};

export const applyWet = (
  state: RecoveryState,
  man: ManName,
  tick: number,
  c: ShowcaseConfig = config,
): void => {
  if (!isManName(man)) return;
  const safeTick = sanitizeTick(tick, 0);
  state.men[man].wetUntilTick = safeTick + secondsToTicks(c.shop.dryOffSeconds, c);
};

export const isManFrosted = (state: Readonly<RecoveryState>, man: ManName, tick: number): boolean =>
  isManName(man) &&
  isValidTick(tick) &&
  state.men[man].frostedUntilTick !== null &&
  tick < state.men[man].frostedUntilTick;

export const isManSooty = (state: Readonly<RecoveryState>, man: ManName, tick: number): boolean =>
  isManName(man) &&
  isValidTick(tick) &&
  state.men[man].sootyUntilTick !== null &&
  tick < state.men[man].sootyUntilTick;

export const isManWet = (state: Readonly<RecoveryState>, man: ManName, tick: number): boolean =>
  isManName(man) &&
  isValidTick(tick) &&
  state.men[man].wetUntilTick !== null &&
  tick < state.men[man].wetUntilTick;

export const isFlareLit = (state: Readonly<RecoveryState>, tick: number): boolean =>
  isValidTick(tick) &&
  state.room.flareLitUntilTick !== null &&
  tick < state.room.flareLitUntilTick;

/** Steps all timers: always-come-back returns, frost thaw, soot fade, wet dry-off, flare burnout. */
export const stepRecovery = (state: RecoveryState, tick: number): DisplacedProtectedItem[] => {
  const returnedNow: DisplacedProtectedItem[] = [];
  if (!isValidTick(tick)) return returnedNow;
  const safeTick = Math.floor(tick);

  for (const item of state.displaced) {
    if (item.returned) continue;
    if (item.manCanReach && safeTick >= item.returnByTick) {
      item.returned = true;
      item.returnedAtTick = safeTick;
      item.returnedBy = item.nearestMan;
      state.returnedLog.push(item);
      returnedNow.push(item);
    } else if (!item.manCanReach && !item.homeInView) {
      // Where no man can reach it, it is back in its place the next time that place is out of view.
      item.returned = true;
      item.returnedAtTick = safeTick;
      item.returnedBy = "out_of_view";
      state.returnedLog.push(item);
      returnedNow.push(item);
    }
  }
  state.displaced = state.displaced.filter((d) => !d.returned);

  for (const man of MEN_NAMES) {
    const m = state.men[man];
    if (m.frostedUntilTick !== null && safeTick >= m.frostedUntilTick) m.frostedUntilTick = null;
    if (m.sootyUntilTick !== null && safeTick >= m.sootyUntilTick) m.sootyUntilTick = null;
    if (m.wetUntilTick !== null && safeTick >= m.wetUntilTick) m.wetUntilTick = null;
  }

  if (state.room.flareLitUntilTick !== null && safeTick >= state.room.flareLitUntilTick) {
    state.room.flareLitUntilTick = null;
  }

  return returnedNow;
};

/** Tidies broken glass, spilled drink, scorch, and knocked-over props between hands (kit/13-SHOP.md, §7). */
export const tidyBetweenHands = (state: RecoveryState): void => {
  state.room.betweenHandsMess.brokenGlass = false;
  state.room.betweenHandsMess.spilledDrink = false;
  state.room.betweenHandsMess.scorch = false;
  state.room.betweenHandsMess.knockedOver = false;
};

/** Resets hair and transient states for a new night (Sal is bald again; cut hair is whole again). */
export const resetRecoveryForNewNight = (state: RecoveryState): void => {
  state.displaced = [];
  state.returnedLog = [];
  for (const man of MEN_NAMES) {
    state.men[man] = freshManPhysical();
  }
  state.hair = {
    salBald: true,
    salSidesCut: false,
    salNewHairCut: false,
    salShufflePending: false,
    donnieMulletCut: false,
    donnieMustacheWhole: true,
    vinceHairCut: false,
  };
  state.room = {
    flareLitUntilTick: null,
    lighterLit: false,
    cigarLit: true,
    sootFireActive: false,
    boomboxPlaying: false,
    tapeEndsAtTick: null,
    tapeDoorOpen: false,
    tapeDoorMovedAtTick: null,
    tapeDoorOpenAtMove: 0,
    radioDucked: false,
    extinguisherBlasting: false,
    clippersRunning: false,
    clippersCutting: false,
    flareBurnSounding: false,
    sprayStreamAskedTick: null,
    sprayStreamThing: null,
    sprayStreamSince: null,
    prints: [],
    nextPrintSeq: 1,
    lastCameraFlashTick: null,
    startledAtTick: null,
    rocketLaunchedAtTick: null,
    betweenHandsMess: {
      brokenGlass: false,
      spilledDrink: false,
      scorch: false,
      knockedOver: false,
    },
  };
};
