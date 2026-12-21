// Deterministic, headless-testable Phase 6 Shop Engine (kit/13-SHOP.md, kit/addenda/001-shop-lines.md).
// Orchestrates the house card menu, buying & Sal serve queue, always-come-back & physical recovery,
// all 18 shop items, and escalating hands-on-men temper reactions.
import { config, type ShowcaseConfig } from "../core/config";
import { carryPat, patContact } from "../core/pat-contact";
import { impactAt } from "./impact-at";
import type { Decks, DeckShop } from "./decks";
import type { DeckEdge } from "./deck-cues";
import { BOOM_DOOR, doorShare } from "./boomdoor";
import type { HandSide, Quat, ShopBlast, ShopBought, ShopCardFace, ShopFlare, ShopHair, ShopHeld, ShopMade, ShopManMarks, ShopOrder, ShopPrint, ShopServe, ShopSpend, SpokenLine, Thing, Vec3, World } from "../core/world";
import { addSound, HAND_SIDES, type ShopBurningString } from "../core/world";
import type { ManName } from "../game/events";
import { places as roomPlaces, shell as roomShell } from "../scenes/room/index";
import { releaseHold } from "../hands/release";
import { orderChoice, takeAway } from "../scenes/table/bought";
import { BOUGHT } from "../scenes/table/kinds";
import { placeOf } from "../sound/places";
import { TUNING } from "../sound/tuning";
import { capCallWhy, SHOP_FULL_PLATE_SECONDS, SHOP_WAIT_LIMIT_SECONDS, standingOrders } from "./cap";
import { createTakeOffState, stepTakeOff, TAKE_OFF, type MayTakeOff, type TakeOffState, type TakeOffStep } from "./takeoff";
import { plateOf, type ShopPlate } from "./plate";
import type { HeardNoise } from "./hears";
import type { DartHeld, StuckDart } from "./stuck";
import type { BallBack, BallHeld } from "./ballback";
import type { VinceBack, VinceKept } from "./vincekeeps";
import { CUTTER, heldCutter } from "./stockcutter";
import { stringJolt, type JoltRow } from "./jolt";
import { inTheRoom, workingEnd } from "./things";
import { USES_LOOK } from "./uses";
import { returnAt, RETURN_SOUND, RETURNS, type ShopReturn } from "./returns";
import { clearMarkHeld, MARK_MOMENTS, markHeldStep, newMarkHeld, type MarkHeld } from "./markhold";
import { PRINT_OUT, type PrintOut } from "./printout";
import type { CigarState, CigarStep } from "./cigar";
import type { ShowFeed, ShownThing } from "./showrows";
import {
  createBuyingState,
  netAvailableDollars,
  orderUidOfThing,
  nonPotDollars,
  orderUid,
  placePurchaseOrder,
  madeToRetire,
  readLooseFromWorld,
  settleTakingPayment,
  stepServeQueue,
  type BuyingState,
  type GivenBack,
  type ServeCap,
  type PaymentResult,
  type PendingServe,
  type PlayerWallet,
  type ServeGate,
  type ServeStepOutput,
} from "./buying";
import {
  findShopItem,
  getShopItem,
  MEN_NAMES,
  secondsToTicks,
  SHOP_EVENT_BY_NAME,
  SHOP_ITEM_BY_ID,
  TABLE_NAMES_THE_SHOP_RAISES,
  type RaisedShopEvent,
  type ShopCategory,
  type ShopItemId,
  type ShopSoundHook,
} from "./catalog";
import { BLAST_CLOUD_CLEAR_SECONDS, FLARE_SMOKE_CLEAR_SECONDS } from "./flare";
import { ROCKET_FLIGHT, type ShopRocket } from "./rocket";
import {
  isValidTick,
  readShopMemory,
  sanitizeNonNegFinite,
  sanitizeShopMemory,
  sanitizeTick,
  sanitizeWalletCount,
  SHOP_MEMORY_VERSION,
  type ShopMemorySnapshot,
} from "./memory";
import {
  createRecoveryState,
  registerDisplacedObject,
  resetRecoveryForNewNight,
  setHomeInView,
  stepRecovery,
  tidyBetweenHands,
  type DisplacedProtectedItem,
  type RecoveryState,
} from "./comeback";
import {
  applyHandOnManAction,
  applyItemUseAction,
  CLIPPERS_BUZZ_KEY,
  CLIPPERS_CUT_KEY,
  FLARE_BURN_KEY,
  SPRAY_STREAM_KEY,
  spraySource,
  stopClippersBuzz,
  stopClippersCut,
  stopFlareBurn,
  stepTape,
  stopSprayStream,
  type ActionEffect,
  type HandOnManAction,
  type ItemUseAction,
} from "./items";
import {
  createHouseCardState,
  getExpandedDetailView,
  getVisibleTiles,
  hoverItemTile,
  pickUpHouseCard,
  putDownHouseCard,
  tapBackButton,
  tapBuyButton,
  tapCategoryTab,
  tapItemTile,
  type HouseCardActionResult,
  type HouseCardDetailView,
  type HouseCardState,
  type HouseCardTile,
} from "./menu";
import {
  answerLastStep,
  answeredEvent,
  coolTempersOnHandEnd,
  createTemperState,
  isReachTowardVince,
  resetTemperForNewNight,
  resolveTemperEvent,
  type AnswerBackAct,
  type HeldItemContext,
  type LastStep,
  type TemperResolution,
  type TemperState,
} from "./temper";

export interface ShopEngineOptions {
  /** Only the joined game can observe a scheduled line and a man's actual contact. */
  readonly deferAnswer?: (step: LastStep) => void;
  readonly config?: ShowcaseConfig;
  /** Initial player wallet (defaults to 10 loose stacks + 2 rolls = $200 non-pot, $0 pot). */
  readonly wallet?: Partial<PlayerWallet>;
  /** Starting tick (defaults to 0). */
  readonly startTick?: number;
}

export interface ShopBuyOutcome {
  readonly menu: HouseCardActionResult;
  readonly payment: PaymentResult | null;
  readonly order: PendingServe | null;
}

export interface ShopActionOutcome {
  readonly effect: ActionEffect;
  readonly resolutions: readonly TemperResolution[];
}

// ---- B2078 (4): the parts of world.shop are kept while they say the same ----

type PlateRow = World["shop"]["full"][number];
const MEN_MARKED = ["Sal", "Vince", "Donnie"] as const;

// Shop-side eligibility only. Like the room's cigar cutoff, even an
// untargeted squeeze puts it out; the lingering cloud does not.
const salDoused = (marks: ShopManMarks, blast: ShopBlast | null, tick: number): boolean =>
  (marks.frostUntil ?? -1) > tick || (marks.wetUntil ?? -1) > tick ||
  (blast !== null && blast.since <= tick && (blast.until === null || tick < blast.until));
const NO_LINES: readonly SpokenLine[] = [];
const blankOrder = (): ShopOrder => ({ uid: "", item: "", tick: 0 });
const blankHeld = (): ShopHeld => ({ uid: "", item: "", stacks: 0 });
const blankPlate = (): PlateRow => ({ item: "", tick: 0 });
const blankPrint = (): ShopPrint => ({ id: "", tick: 0, developedAt: 0, subject: null });

/** Row `i` of a list the engine fills in place, made the first time the list is that long. */
const rowAt = <T>(rows: T[], i: number, blank: () => T): T => {
  while (rows.length <= i) rows.push(blank());
  return rows[i];
};

/** Whether two flat records say the same: every value of each, by its key. The key of what is kept is every value. */
const sameRecord = (a: object, b: object): boolean => {
  const x = a as Record<string, unknown>;
  const y = b as Record<string, unknown>;
  for (const k in x) if (!Object.is(x[k], y[k]) || !(k in y)) return false;
  for (const k in y) if (!(k in x)) return false;
  return true;
};

/** Whether the first `count` rows of `now` say what the list `was` says, row by row. */
const sameRows = (now: readonly object[], count: number, was: readonly object[]): boolean => {
  if (was.length !== count) return false;
  for (let i = 0; i < count; i++) {
    const row = was[i];
    if (row === null || typeof row !== "object" || !sameRecord(now[i], row)) return false;
  }
  return true;
};

/** The world's part if it says what `now` says; else a copy of `now`, whole. The part the world held is not written into. */
const keptRecord = <T extends object>(now: T, was: T | null | undefined): T =>
  was !== null && typeof was === "object" && sameRecord(now, was) ? was : { ...now };

/** The world's list if it says what the first `count` rows of `now` say; else a new list of copies of them. */
const keptRows = <T extends object>(now: readonly T[], count: number, was: readonly T[] | undefined): T[] => {
  if (Array.isArray(was) && sameRows(now, count, was)) return was as T[];
  const out: T[] = [];
  for (let i = 0; i < count; i++) out.push({ ...now[i] });
  return out;
};

/** A list of one tick (gone, made, spends): the world's own empty list while the engine has nothing to say, else what the engine has, taken from it. */
const keptEmpty = <T>(list: T[], was: T[] | undefined): T[] =>
  list.length === 0 && Array.isArray(was) && was.length === 0 ? was : list.splice(0, list.length);

/** How many quarters a paper roll holds (the table's row of kinds: "a paper roll of forty quarters"). Of them, at most config shop.maxLooseOfAKind are made loose things. */
/** A sound asked for from one thing of the room: `thing:<its id in world.things>` (resolveSoundPlacement). */
export const THING_SOURCE = "thing:";
export const QUARTERS_OUT_OF_A_ROLL = 40;
/** How many crackers one string holds: as many as go off when it is lit (src/shop/uses.ts, USES_LOOK.stringPops). */
export const CRACKERS_ON_A_STRING = USES_LOOK.stringPops;

export class ShopEngine {
  private decks?: Decks;
  /** Explicit private capture only. Not saved, projected, or enabled by normal play. */
  private cueTrace?: {
    edges: DeckEdge[];
    tags: WeakMap<ShopSoundHook, Pick<DeckEdge, "kind" | "share">>;
    active: Map<string, DeckEdge>;
    ending: boolean;
  };

  /** Attach after init, before the first action. Repeated reads return this run's sidecar. */
  recordDeckCues(): readonly DeckEdge[] {
    this.cueTrace ??= { edges: [], tags: new WeakMap(), active: new Map(), ending: false };
    return this.cueTrace.edges;
  }

  drainDeckCues(): readonly DeckEdge[] {
    return this.cueTrace?.edges.splice(0) ?? [];
  }

  disposeDeckCues(): void {
    this.cueTrace = undefined;
  }

  private observeDeckHook(hook: ShopSoundHook, world: World): void {
    const trace = this.cueTrace!;
    const rowIndex = world.sound.events.length - 1, row = world.sound.events[rowIndex];
    if (!row.source?.startsWith(THING_SOURCE)) return;
    const uid = row.source.slice(THING_SOURCE.length);
    const tag = trace.tags.get(hook);
    const retire = row.kind === "music" && row.key === "boombox.tape" &&
      row.id === this.config.music.tape.id && row.action === "stop";
    if (!tag && !retire) return;
    const kind = tag?.kind ?? "retire";
    const previous = trace.active.get(uid);
    if (!previous && (kind === "stop" || kind === "retire")) return;
    trace.tags.delete(hook);
    const edge: DeckEdge = { kind, source: `thing:${uid}`, tick: row.tick, rowIndex,
      at: row.at && [...row.at], share: tag?.share ?? 0 };
    trace.edges.push(edge);
    if (kind === "release" || kind === "reseat") trace.active.set(uid, edge);
    else if (kind !== "retire" || previous?.kind !== "release") trace.active.delete(uid);
  }

  /** Called after all this tick's commands and transport stops, including a reversal
   * on the very tick that would have closed the door. No sound row is synthesized. */
  private settleDeckCues(world: World): void {
    const trace = this.cueTrace!;
    for (const [uid, edge] of trace.active) {
      const hinge = this.decks?.doors.find(d => d.uid === uid);
      const due = edge.tick + BOOM_DOOR.shutTicks;
      if (trace.ending || !hinge || !this.canUseDeck(uid) ||
          (edge.kind === "reseat" && (hinge.tapeDoorOpen || hinge.tapeDoorMovedAtTick !== edge.tick ||
            this.decks?.focus !== uid || !this.recovery.room.boomboxPlaying || (edge.share > 0 && world.tick > due)))) {
        trace.edges.push({ ...edge, kind: "stop", tick: world.tick, rowIndex: null, at: null });
        trace.active.delete(uid);
      } else if (edge.kind === "reseat" && world.tick === due && edge.share > 0) {
        const share = doorShare(false, hinge.tapeDoorMovedAtTick, hinge.tapeDoorOpenAtMove, world.tick);
        if (share !== 0) continue;
        const { at } = resolveSoundPlacement(edge.source, world, this.config);
        const settled: DeckEdge = { ...edge, kind: "settled", tick: world.tick, share, at: [...at] };
        trace.edges.push(settled);
        trace.active.set(uid, settled);
      }
    }
    trace.ending = false;
  }

  private get tapeSource(): string {
    return this.decks?.focus ? THING_SOURCE + this.decks.focus : "boombox";
  }

  /** An eviction, a new player and the end of a night all retire the same two keys. */
  private finishTape(): void {
    const end = applyItemUseAction(this.recovery, { item: "boombox", kind: "tape_end" }, this.tick, null, this.config);
    for (const sound of end.sounds) this.sounds.push({ ...sound, source: this.tapeSource });
  }

  private deckUse(action: Extract<ItemUseAction, { item: "boombox" }>, held: HeldItemContext | null): ActionEffect {
    const physical = held && !held.scripted;
    let uid = physical ? held.uid : this.decks?.focus ?? (held && this.canUseDeck(held.uid) ? held.uid : null);
    // A kind-only replay can outlive its focused deck. Only the shop's
    // validated scripted alternative may replace that stale focus.
    if (held?.scripted && held.kind === "boombox" && uid && uid !== held.uid &&
        !this.canUseDeck(uid) && this.canUseDeck(held.uid)) uid = held.uid;
    if (physical && (held.kind !== "boombox" || !this.canUseDeck(held.uid))) {
      return { events: [], sounds: [], notes: ["boombox_unavailable"], blocked: true };
    }
    if (!uid) return applyItemUseAction(this.recovery, action, this.tick, held, this.config);
    const room = this.recovery.room;
    const single = !this.decks && this.buying.purchaseHistory.filter(h => h.itemId === "boombox").length === 1;
    const otherPlaying = room.boomboxPlaying && !single && this.decks?.focus !== uid;
    if (otherPlaying && action.kind === "play") this.finishTape();
    const prior = this.decks?.doors.find(d => d.uid === uid);
    const hinge = prior ?? (single ? room : undefined);
    // Operate the real item against this deck's hinge. A key on a silent
    // machine must not unduck the radio or rewrite the running tape's deadline.
    const local = { ...room, boomboxPlaying: room.boomboxPlaying && !otherPlaying,
      tapeDoorOpen: hinge?.tapeDoorOpen ?? false, tapeDoorMovedAtTick: hinge?.tapeDoorMovedAtTick ?? null,
      tapeDoorOpenAtMove: hinge?.tapeDoorOpenAtMove ?? 0 };
    const wasOpen = local.tapeDoorOpen;
    const result = applyItemUseAction({ ...this.recovery, room: local }, action, this.tick, held, this.config);
    const inactive = otherPlaying && action.kind !== "play";
    const doors = this.decks?.doors.filter(d => d.uid !== uid) ?? [];
    doors.push({ uid, tapeDoorOpen: local.tapeDoorOpen, tapeDoorMovedAtTick: local.tapeDoorMovedAtTick,
      tapeDoorOpenAtMove: local.tapeDoorOpenAtMove });
    if (!inactive) Object.assign(room, local);
    this.decks = { focus: inactive ? this.decks?.focus ?? null : uid, doors };
    const sounds = result.sounds.map(s => ({ ...s, source: THING_SOURCE + uid }));
    if (this.cueTrace && !result.blocked && this.canUseDeck(uid)) {
      const kind = action.kind === "eject" && !wasOpen && local.tapeDoorOpen ? "release" :
        action.kind === "play" && wasOpen && !local.tapeDoorOpen ? "reseat" :
        action.kind === "stop" ? "stop" : null;
      const hook = kind && sounds.find(s => s.id === (kind === "reseat" ? "tape.load" : "tape.buttons"));
      if (kind && hook) this.cueTrace.tags.set(hook, { kind, share: local.tapeDoorOpenAtMove });
    }
    return { ...result, sounds,
      notes: inactive ? result.notes.filter(n => n !== "radio_restored") : result.notes };
  }

  private canUseDeck(uid: string): boolean {
    if (!uid || this.gone.includes(uid)) return false;
    let sold = false, loose = false, present = false;
    for (const h of this.buying.purchaseHistory) if (h.uid === uid) {
      if (sold || h.itemId !== "boombox") return false;
      sold = true;
    }
    for (const l of this.buying.looseItems) if (l.uid === uid) {
      if (loose || l.itemId !== "boombox" || l.broken || l.confiscatedByVince) return false;
      loose = true;
    }
    if (this.roomThings) for (const t of this.roomThings) if (t?.id === uid && t.where !== "away") {
      if (present || t.kind !== "boombox" || t.data?.bought !== uid || t.data.broken) return false;
      present = true;
    }
    return sold && loose && present;
  }

  private savedDecks(): ShopMemorySnapshot["decks"] {
    if (!this.decks?.focus) return;
    const ticks = new Map(this.buying.purchaseHistory.filter(h => h.itemId === "boombox").map(h => [h.uid, h.tick]));
    const focus = ticks.get(this.decks.focus);
    if (focus === undefined) return;
    return { focus, doors: this.decks.doors.flatMap(({ uid, ...door }) => {
      const boughtAt = ticks.get(uid);
      return boughtAt === undefined ? [] : [{ ...door, boughtAt }];
    }) };
  }
  private readonly deferAnswer?: (step: LastStep) => void;
  readonly config: ShowcaseConfig;
  tick: number;
  readonly wallet: PlayerWallet;
  readonly menu: HouseCardState;
  readonly buying: BuyingState;
  readonly recovery: RecoveryState;
  readonly temper: TemperState;
  readonly raisedEvents: RaisedShopEvent[] = [];
  readonly sounds: ShopSoundHook[] = [];
  private readonly dartImpact = new WeakMap<ShopSoundHook, Vec3>();
  private readonly noiseThing = new WeakMap<ShopSoundHook, string>();
  private readonly noiseSpeed = new WeakMap<ShopSoundHook, number>();
  /** Spends queued for the game's `spend` input (`src/game/game.ts:1112`), drained into `world.shop.spends` by `syncWorld`. */
  readonly pendingSpends: ShopSpend[] = [];
  private lastBuyShortTick: number | null = null;
  /** The tick the guard last dropped an order of a thing, with no press of it since (B907: TABLE'S FULL). */
  private readonly fullAt = new Map<ShopItemId, number>();
  /** Every order the guard dropped tonight, in order, with the tick (B907, 2a). Read by tests and counts. */
  readonly fullOrders: { readonly orderId: string; readonly uid: string; readonly itemId: ShopItemId; readonly tick: number }[] = [];
  /** The tick an order of a thing last left the queue for want of dollars, with no order of it made since (B1537, 3: NO MONEY). */
  private readonly shortAt = new Map<ShopItemId, number>();
  /** Every order that left the queue tonight for want of dollars, in order, with the tick (B1537, 3). Read by tests and counts. */
  readonly shortOrders: { readonly orderId: string; readonly uid: string; readonly itemId: ShopItemId; readonly tick: number }[] = [];
  /** The flare as the world is told of it: kept past its burning until its smoke has cleared (src/shop/flare.ts). */
  /** The take-off (src/shop/takeoff.ts; B930, 2): the thing named for Sal's hand, written to world.shop.takeOff. */
  readonly takeOff: TakeOffState = createTakeOffState();
  /** What the take-off's step did on each tick it did something other than run or rest: for the counts. */
  /** The order whose price is asked before its room is made, on this tick only (src/shop/takeoff.ts, "price"). */
  private priceBeforeRoomFor: string | null = null;
  readonly takeOffLog: { readonly tick: number; readonly did: TakeOffStep; readonly thing: string | null; readonly orderId: string | null }[] = [];
  /**
   * The table's `mayTakeOff(list, thing)` (src/scenes/table), or null while the table has none: then no thing is
   * ever named. Set by the one that builds the engine; a test sets a stand-in.
   */
  mayTakeOff: MayTakeOff<Thing> | null = null;
  /** The ids of the things sent away since the world was last written (syncWorld empties it). */
  private readonly gone: string[] = [];
  /**
   * THE PRICES GIVEN BACK AT THE NIGHT'S END (the lead's ruling B1345, 2), in order: a price taken for a thing that
   * was not yet in `buying.purchaseHistory` (world.shop.bought) when the night ended. Each on the tick the night
   * ended, once: its order has left the queue. Emptied by a new night. The stacks are the wallet's again from that
   * tick (`availableDollars`, world.shop.card.dollars); where the wallet is read from the game's view on every tick
   * (src/shop/system.ts) they are added to what the view says, since the game's own count is not the shop's to write.
   */
  readonly givenBack: { readonly uid: string; readonly item: ShopItemId; readonly stacks: number; readonly dollars: number; readonly tick: number; readonly phase: string }[] = [];
  /** What uses made since the world was last written (syncWorld empties it), and the number the next one is named by. */
  private readonly made: ShopMade[] = [];
  private nextMadeSeq = 1;
  /** How many loose quarters cracked rolls have made tonight: with one or more, a quarter can be thrown though no roll is left. */
  private quartersMade = 0;
  /** How many crackers were pulled off each string tonight, by the string's id in world.things. */
  private readonly crackersPulled = new Map<string, number>();
  private readonly looseCrackers = new Set<string>();
  private pendingSingles: { tick: number; ids: readonly string[] } | null = null;
  private readonly litStrings: Omit<ShopBurningString, "since">[] = [];
  private burningStrings: readonly ShopBurningString[] = [];
  /** The `made` name of each kept print's thing, by the print's id: a print no longer kept is named in `gone`. */
  private readonly printThings = new Map<string, string>();
  private flareShown: ShopFlare | null = null;
  /** The flare a hand struck since world.shop.flare was last written: its id in world.things. */
  private flareStruckThing: string | null = null;
  /** The launched rocket as the world is told of it (src/shop/rocket.ts), and the launch it was last looked for on. */
  private rocketShown: ShopRocket | null = null;
  private rocketLookedTick: number | null = null;
  /**
   * The thing a launch named (the hands' launch says which rocket the hand held to the flame; the lead's B6023 (3)),
   * kept from the use to the one look for the launched rocket in `syncWorld`. Null: no thing was named (a press),
   * and the newest rocket bought tonight is the one.
   */
  private rocketNamed: { id: string; mounted: boolean } | null = null;
  /**
   * The launch (its tick) whose rocket was already said spent: use.bottle_rocket.spent is said once for one launch,
   * by the flight's end (src/shop/system.ts) or by a press, whichever comes first (the lead's B8059).
   */
  private rocketSpentFor: number | null = null;
  /** The darts asked of the table on this tick, and the darts that stuck on it (src/shop/stuck.ts): written by syncWorld, then emptied. */
  private readonly dartsAsk: string[] = [];
  /** Only cleanup is provisional. Keep it separate from actions even when both name the same coin. */
  private excessQuarters: readonly string[] | null = null;
  private readonly dartsNew: StuckDart[] = [];
  private dartsMost = 1;
  /** The balls given back on this tick and the balls the men have, where that list changed (src/shop/ballback.ts): written by syncWorld, then emptied. */
  private readonly ballsBack: BallBack[] = [];
  /** The orders Vince's step 3 took since they were last read (src/shop/vincekeeps.ts). */
  private readonly vinceTook: string[] = [];
  /** The orders whose things he has in the world: their mark stays until the things are given back. */
  private readonly vinceHas = new Set<string>();
  /** What Vince keeps, where that list is other than it was (null: as it was); the things taken on this tick. */
  private keptNow: VinceKept[] | null = null;
  private readonly takenNow: string[] = [];
  /** Donnie's hand on its way back to the player (src/shop/returns.ts); `at` null until the world is read for it. */
  private readonly returns: (Omit<ShopReturn, "at"> & { at: Vec3 | null })[] = [];
  private returnsChanged = false;
  /** The prints on their way out of the camera (src/shop/printout.ts). */
  private readonly printsOut: PrintOut[] = [];
  /** The darts the men hold (src/shop/stuck.ts, the system's memory of them), and the ids the world was last told. */
  private dartsHeld: readonly DartHeld[] = [];
  private dartsHeldSaid = "";
  private printsOutChanged = false;
  /** The bangs of this tick that kick what lies near (src/shop/jolt.ts). */
  private readonly joltsNow: JoltRow[] = [];
  /** The one reach toward Vince he dodged on this tick (the lead's B9181): said in world.shop.vinceDodged for this one tick. */
  private vinceDodgedNow: { event: string; tick: number } | null = null;
  /** The player's cigar as the shop last heard it (src/shop/cigar.ts): undefined, as it was. */
  private cigarNow: CigarState | null | undefined = undefined;
  /** Actions of this tick said to the sound (world.things.happened, what "activity"). */
  private readonly activities: { cue: string; id: string; at: Vec3 }[] = [];
  private ballsHeld: BallHeld[] | null = null;
  private showAsk: { things: ShownThing[]; feed: ShowFeed } | null = null;
  /** The extinguisher's blast as the world is told of it: kept past its end while its cloud clears. */
  private blastShown: ShopBlast | null = null;
  /** The shared voice, not the two independent frost streams. Null for anonymous uses. */
  private blastOwner: string | null = null;
  /** The play hooks of the loops stopped at a gag's end (onGagEnd), to be asked for again if the night goes on. */
  private heldOver: ShopSoundHook[] = [];
  /** The first tick past the gag's last tick: the tick the held-over loops are asked for again on, if it is stepped. */
  private heldOverFrom = 0;
  // B2078 (4). What each part of world.shop says on this tick, filled in place by syncWorld and held against the
  // world's part (`keptRecord`, `keptRows`). The world is never handed one of these: it gets a copy.
  private readonly nowCard: ShopCardFace = { view: "grid", category: "", selected: null, hovered: null, focus: null, dollars: 0 };
  private readonly nowBought: ShopBought[] = [];
  private readonly nowOrders: ShopOrder[] = [];
  private readonly nowHeld: ShopHeld[] = [];
  private readonly nowFull: PlateRow[] = [];
  private readonly nowShort: PlateRow[] = [];
  private readonly nowTemper: World["shop"]["temper"] = { Sal: 0, Vince: 0, Donnie: 0 };
  private readonly nowMark: ShopManMarks = { frostUntil: null, sootUntil: null, wetUntil: null };
  /** The drawn frost and soot of each man, held through his line about it (src/shop/markhold.ts). */
  private readonly marksHeld: Record<(typeof MEN_MARKED)[number], { frost: MarkHeld; soot: MarkHeld }> = { Sal: { frost: newMarkHeld(), soot: newMarkHeld() }, Vince: { frost: newMarkHeld(), soot: newMarkHeld() }, Donnie: { frost: newMarkHeld(), soot: newMarkHeld() } };
  private readonly markLinesSaid = new Set<string>();
  private readonly nowHair: ShopHair = { salBald: false, salSidesCut: false, salNewHairCut: false, donnieMulletCut: false, donnieMustacheWhole: false, vinceHairCut: false };
  private readonly nowPrints: ShopPrint[] = [];
  private readonly nowServe: ShopServe = { uid: "", item: "", phase: "taking_payment", since: 0 };
  /** The list `plateRow` fills, how many rows of it are this tick's, and how long a plate stands. */
  private plateRows: PlateRow[] = this.nowFull;
  private plateCount = 0;
  private plateTicks = 0;
  /** One order that left the queue (the guard's, or for want of dollars), if its plate still stands: a row. Made once, so that a walk of the map makes nothing. */
  private readonly plateRow = (tick: number, item: ShopItemId): void => {
    if (this.tick < tick || this.tick - tick >= this.plateTicks) return;
    const row = rowAt(this.plateRows, this.plateCount++, blankPlate);
    row.item = item;
    row.tick = tick;
  };
  private lastValidTick: number;
  /** The table's things and the head as last read (`readWorld`): what the cap counts from. Never written. */
  private roomThings: readonly Thing[] | null = null;
  private roomHead: { p: readonly number[]; q: readonly number[] } | null = null;
  /**
   * The cap (src/shop/cap.ts, B813), asked before Sal's reach for an order begins (B851, 1): the orders to
   * go first, or that it waits. With no room read yet nothing stands, so nothing goes and nothing waits.
   */
  private readonly capOf: ServeCap = (itemId, headHoldsNothing = false) => this.capOn(this.roomThings, itemId, headHoldsNothing);
  /** The cap's answer on a list: the room's, or the room's less some things (the take-off asks what its things gone would leave). */
  private capOn(list: readonly Thing[] | null, itemId: ShopItemId, headHoldsNothing = false): ReturnType<ServeCap> {
    if (!list) return { go: [], waits: false };
    return capCallWhy(standingOrders(list, this.roomHead, !headHoldsNothing), BOUGHT[itemId]?.count ?? 1, (gone) => {
      // The table's choice is a search of the floor: asked again only when a thing has moved, come or gone.
      let sum = 0;
      let count = 0;
      for (const t of list) {
        if (!t || t.where === "away" || !Array.isArray(t.p)) continue;
        count += 1;
        sum += t.p[0] * 3 + t.p[1] * 5 + t.p[2] * 7;
      }
      const key = `${itemId}|${gone.join(",")}|${count}|${sum}`;
      const known = this.capAsked.get(key);
      if (known !== undefined) return known;
      const left = gone.length === 0 ? list : list.filter((t) => !t || !t.data || !gone.includes(t.data.bought as string));
      const byFloor = orderChoice(left, itemId)?.landing.on === "floor";
      // The take-off asks on the room's list and on the list less one, two, three... things in the same tick
      // (B1029, 3): each answer is kept, so a tick with nothing moved searches the floor for none of them.
      if (this.capAsked.size >= 32) this.capAsked.clear();
      this.capAsked.set(key, byFloor);
      return byFloor;
    });
  }
  private readonly capAsked = new Map<string, boolean>();
  /**
   * A FINE ASKED OF THE GAME AND NOT YET COUNTED BY IT (the lead's B8563, Dec 16, 2026). Where the wallet is the
   * game's view, copied on every step (src/shop/system.ts, mirrorWallet), an answer's fine (beginAnswer) is a
   * spend the game counts on its NEXT step. BEFORE (MEASURED, tests/shop.engine-integration.test.ts, tick 142):
   * the fine was taken from `wallet` itself on the step it was asked, so the wallet read 490 dollars and the
   * game's view 500 for that one tick. Now `wallet` stays the view, and this is the wallet as it will be when the
   * game has counted the fine: what the rest of the shop's step may spend (availableDollars, the card's dollars,
   * the next order's price, the take-off's cover). Null with nothing asked; cleared by the next mirrorWallet, when
   * the game has answered (counted or refused) and its view says so itself.
   */
  private afterAsked: PlayerWallet | null = null;
  /** True from a mirrorWallet with a view to the next with none: the wallet is the game's, not the shop's to debit. */
  private walletMirrors = false;

  constructor(options: ShopEngineOptions = {}) {
    this.deferAnswer = options.deferAnswer;
    this.config = options.config ?? config;
    this.tick = sanitizeTick(options.startTick, 0);
    this.lastValidTick = this.tick;
    this.wallet = {
      looseStacks: sanitizeWalletCount(options.wallet?.looseStacks, 10),
      rolls: sanitizeWalletCount(options.wallet?.rolls, 2),
      potDollars: sanitizeNonNegFinite(options.wallet?.potDollars, 0),
    };
    this.menu = createHouseCardState(this.config);
    this.buying = createBuyingState();
    this.recovery = createRecoveryState();
    this.temper = createTemperState();
  }

  /** Ensures `this.tick` is a valid finite non-negative integer within safe bounds, recovering from corrupt direct mutation. */
  private ensureValidTick(): number {
    if (isValidTick(this.tick)) {
      this.lastValidTick = Math.floor(this.tick);
      this.tick = this.lastValidTick;
    } else {
      this.tick = this.lastValidTick;
    }
    return this.tick;
  }

  /** Ensures wallet counters remain finite, non-negative, and within safe integer bounds. */
  private ensureValidWallet(): void {
    this.wallet.looseStacks = sanitizeWalletCount(this.wallet.looseStacks, 0);
    this.wallet.rolls = sanitizeWalletCount(this.wallet.rolls, 0);
    this.wallet.potDollars = sanitizeNonNegFinite(this.wallet.potDollars, 0);
  }

  /** Net non-pot money available to spend in the shop (off-pot dollars minus unpaid queued orders). Pot money is never included. */
  get availableDollars(): number {
    return netAvailableDollars(this.buying, this.spendable(), this.config);
  }

  /** The wallet less a fine asked of the game and not yet counted by it (B8563); the wallet itself with none asked. */
  private spendable(): PlayerWallet {
    return this.afterAsked ?? this.wallet;
  }

  /**
   * The system's, at the top of each of its steps (B8563): the wallet is what the game's view says, and a fine
   * asked on the step before is no longer held apart, for the game has answered it and the view has its answer.
   * With no view (no game to count it) what was asked is taken from the wallet here, as a shop that stands alone
   * takes it, and the wallet is the shop's own again.
   */
  mirrorWallet(seen: Partial<PlayerWallet> | null): void {
    if (seen === null) {
      if (this.afterAsked) {
        this.wallet.looseStacks = this.afterAsked.looseStacks;
        this.wallet.rolls = this.afterAsked.rolls;
      }
      this.afterAsked = null;
      this.walletMirrors = false;
      return;
    }
    this.wallet.looseStacks = sanitizeWalletCount(seen.looseStacks, 0);
    this.wallet.rolls = sanitizeWalletCount(seen.rolls, 0);
    this.wallet.potDollars = sanitizeNonNegFinite(seen.potDollars, 0);
    this.afterAsked = null;
    this.walletMirrors = true;
  }

  /** Talk condition: sal=bald (true until tonic grows Sal's hair; resets on new night). */
  salBald(): boolean {
    return this.recovery.hair.salBald;
  }

  /** Talk condition: donnie_mustache=whole (false while clippers have cut it; restored by tonic/new night). */
  donnieMustacheWhole(): boolean {
    return this.recovery.hair.donnieMustacheWhole;
  }

  // ---- House card menu ----

  getVisibleTiles(): readonly HouseCardTile[] {
    return getVisibleTiles(this.menu, this.availableDollars, this.config);
  }

  getDetailView(): HouseCardDetailView | null {
    return getExpandedDetailView(this.menu, this.availableDollars, this.config);
  }

  pickUpCard(): HouseCardActionResult {
    const res = pickUpHouseCard(this.menu);
    this.recordMenuResult(res);
    return res;
  }

  putDownCard(): void {
    putDownHouseCard(this.menu);
  }

  hoverTile(itemId: ShopItemId | null | undefined): void {
    hoverItemTile(this.menu, itemId, this.config);
  }

  tapCategory(category: ShopCategory): HouseCardActionResult {
    const res = tapCategoryTab(this.menu, category, this.config);
    this.recordMenuResult(res);
    return res;
  }

  tapTile(itemId: ShopItemId): HouseCardActionResult {
    const res = tapItemTile(this.menu, itemId, this.config);
    this.recordMenuResult(res);
    return res;
  }

  tapBack(): HouseCardActionResult {
    const res = tapBackButton(this.menu);
    this.recordMenuResult(res);
    return res;
  }

  tapBuy(): ShopBuyOutcome {
    const tick = this.ensureValidTick();
    this.ensureValidWallet();
    const menuRes = tapBuyButton(this.menu, this.availableDollars, this.config);
    this.recordMenuResult(menuRes);
    if (!menuRes.purchaseRequest) {
      return { menu: menuRes, payment: null, order: null };
    }
    const { payment, order } = placePurchaseOrder(
      this.buying,
      this.wallet,
      menuRes.purchaseRequest.itemId,
      tick,
      this.config,
    );
    if (order) {
      this.fullAt.delete(order.itemId);
      this.shortAt.delete(order.itemId);
    }
    return { menu: menuRes, payment, order };
  }

  /** What the BUY plate of a thing's page says on this tick (src/shop/plate.ts; B907, 3). */
  plate(itemId: ShopItemId): ShopPlate {
    const orders = this.buying.queue.reduce((n, o) => n + (o.itemId === itemId && o.phase !== "delivered" ? 1 : 0), 0);
    return plateOf(orders, this.fullAt.get(itemId) ?? null, this.tick, secondsToTicks(SHOP_FULL_PLATE_SECONDS, this.config), this.shortAt.get(itemId) ?? null);
  }

  /** Convenience for scripted `shop.buy:<itemId>` presses: opens detail view and taps Buy. */
  buyDirect(itemId: ShopItemId): ShopBuyOutcome {
    if (!findShopItem(itemId, this.config)) {
      return {
        menu: { sounds: [], events: [], blockedReason: "not_in_detail_view" },
        payment: null,
        order: null,
      };
    }
    this.tapTile(itemId);
    return this.tapBuy();
  }

  /** Settles any `taking_payment` order against `game`'s happenings for this tick before presses run. */
  settlePendingPayment(gate: ServeGate, world?: Readonly<World>): void {
    const tick = this.ensureValidTick();
    // The room as it stands on this tick, for the cap's question as a paid-for order's reach begins.
    if (world) {
      this.roomThings = Array.isArray(world.things?.list) ? world.things.list : null;
      this.roomHead = world.hands?.head ?? null;
    }
    const settled = settleTakingPayment(this.buying, tick + 1, gate, this.capOf, this.config);
    if (settled.evictedUids) this.gone.push(...settled.evictedUids);
    this.giveBack(settled.givenBack, tick + 1, gate.deferSpendToGame === true);
    for (const s of settled.sounds) this.sounds.push(s);
    // An order that leaves here leaves with its event whatever was raised just before (B1094, 2).
    for (const eventName of settled.events) this.recordShopEvent(eventName, true);
    // An order that leaves here left for want of dollars (the game refused the spend, or took nothing: the dollars
    // went to the pot on the tick they were asked for): its thing's plate says NO MONEY from the tick now stepped,
    // as for one the serve's own step drops (B1537, 3).
    for (const f of settled.short ?? []) {
      this.shortAt.set(f.itemId, tick + 1);
      this.shortOrders.push({ ...f, tick: tick + 1 });
    }
  }

  /** The stacks given back tonight (B1345, 2), by the shop's own record. */
  givenBackStacks(): number {
    return this.givenBack.reduce((n, g) => n + g.stacks, 0);
  }

  /**
   * The night's end: each price given back is written down once. Where the game holds the money (`byGame`: the
   * price was a spend the game took, gate.deferSpendToGame) the game itself puts the stacks back in the player's
   * seat (B1379, 1: world.shop.held, Game.shopHolds) and the wallet, read from the game's view on every tick, has
   * them already: nothing is added here. Where the engine's own wallet paid, the stacks are the wallet's again.
   */
  private giveBack(rows: readonly GivenBack[] | undefined, tick: number, byGame: boolean): void {
    for (const g of rows ?? []) {
      this.givenBack.push({ uid: g.uid, item: g.itemId, stacks: g.stacks, dollars: g.dollars, tick, phase: g.phase });
      if (!byGame) this.wallet.looseStacks = sanitizeWalletCount(this.wallet.looseStacks + g.stacks, 0);
    }
  }

  // ---- Simulation stepping ----

  step(gate: ServeGate = { level1TalkActive: false, salDealing: false }): {
    readonly serve: ServeStepOutput;
    readonly returned: readonly DisplacedProtectedItem[];
  } {
    const baseTick = this.ensureValidTick();
    this.ensureValidWallet();
    this.tick = baseTick + 1;
    this.lastValidTick = this.tick;
    for (let i = this.printsOut.length - 1; i >= 0; i--) {
      if (this.tick <= this.printsOut[i]!.outTick) continue;
      this.printsOut.splice(i, 1);
      this.printsOutChanged = true;
    }
    // Donnie's hand lands (src/shop/returns.ts): its sound on the tick of the landing; the row stands through it.
    for (let i = this.returns.length - 1; i >= 0; i--) {
      const r = this.returns[i]!;
      if (this.tick === r.impactTick) this.sounds.push({ ...RETURN_SOUND[r.how], tick: this.tick });
      else if (this.tick > r.impactTick) {
        this.returns.splice(i, 1);
        this.returnsChanged = true;
      }
    }
    // THE NIGHT WENT ON PAST A GAG'S LAST TICK (onGagEnd; the lead's B3586 (1)): the take is named longer than the
    // gag. The loops stopped there whose source still runs are asked for again, each under its key.
    if (this.heldOver.length > 0 && this.tick >= this.heldOverFrom) {
      for (const h of this.heldOver) {
        if (h.key === "boombox.hiss" && h.source !== this.tapeSource) continue;
        if (h.key === SPRAY_STREAM_KEY && (this.recovery.room.sprayStreamAskedTick !== baseTick ||
            h.source !== spraySource(this.recovery.room.sprayStreamThing))) continue;
        if (this.loopRuns(h.id)) this.sounds.push(h.id === "ext.blast"
          ? { ...h, tick: this.tick, source: this.blastSource() } : { ...h, tick: this.tick });
      }
      this.heldOver = [];
    }
    this.stepTheTakeOff(gate);
    // Running clippers the shop holds no more (taken off, given away, confiscated, the night's things cleared) are
    // cleared: their voice ends (the lead's B3517 (5)).
    if ((this.recovery.room.clippersRunning || this.recovery.room.clippersCutting) && !this.buying.looseItems.some((l) => l.itemId === "clippers" && l.confiscatedByVince !== true)) {
      stopClippersCut(this.recovery, this.tick, this.sounds);
      stopClippersBuzz(this.recovery, this.tick, this.sounds);
    }
    // The cut's voice needs running clippers (the lead's B3537 (1): a looped voice never outlives its source): a
    // cut asked of clippers that do not run (a use given with no switch-on before it) is stopped here, one step on.
    if (this.recovery.room.clippersCutting && !this.recovery.room.clippersRunning) stopClippersCut(this.recovery, this.tick, this.sounds);
    const serve = stepServeQueue(this.buying, this.tick, this.takeOff.field ? { ...gate, takeOffRuns: true, takeOffFor: this.takeOff.forOrder } : this.priceBeforeRoomFor !== null ? { ...gate, priceBeforeRoomFor: this.priceBeforeRoomFor } : gate, this.config, gate.deferSpendToGame === true ? this.spendable() : this.wallet, this.capOf);
    for (const s of serve.sounds) this.sounds.push(s);
    for (const sp of serve.spends) this.pendingSpends.push(sp);
    // What the rule of shop.maxLooseOfAKind sent away on this tick: told to the table in world.shop.gone.
    for (const d of serve.delivered) this.gone.push(...d.evictedUids);
    this.gone.push(...serve.evictedUids);
    this.giveBack(serve.givenBack, this.tick, gate.deferSpendToGame === true);
    // The guard's drops of this tick: each thing's plate says TABLE'S FULL from now.
    for (const f of serve.full ?? []) {
      this.fullAt.set(f.itemId, this.tick);
      this.fullOrders.push({ ...f, tick: this.tick });
    }
    // The orders that left for want of dollars on this tick: each thing's plate says NO MONEY from now (B1537, 3).
    for (const f of serve.short ?? []) {
      this.shortAt.set(f.itemId, this.tick);
      this.shortOrders.push({ ...f, tick: this.tick });
    }
    for (const eventName of serve.events) {
      // buy.clippers triggers G5.m01 which requires sal=bald (addendum 001 §6).
      // A `buy.short` of the serve is an order leaving the line unserved: it is raised whatever was raised just
      // before (B1094, 2).
      this.recordShopEvent(eventName, true);
    }
    if (gate.nightOver) {
      this.menu.open = false;
      this.menu.view = "grid";
      this.menu.selectedItemId = null;
      this.menu.hoveredItemId = null;
      this.menu.detailFocus = null;
    }
    const returned = stepRecovery(this.recovery, this.tick);
    // A looped voice does not outlive its source (the lead's B3537 (1), (3)): the flare's burn ends when the flare
    // is out: burnt down (stepRecovery, just above), put out by the extinguisher, or gone from the room (readWorld).
    if (this.recovery.room.flareBurnSounding && this.recovery.room.flareLitUntilTick === null) stopFlareBurn(this.recovery, this.tick, this.sounds);
    // Donnie's tape runs out after its own length (src/shop/items.ts, stepTape): the radio comes back, nothing is raised.
    if (this.decks?.focus && this.recovery.room.boomboxPlaying && this.gone.includes(this.decks.focus)) this.finishTape();
    const beforeTape = this.sounds.length;
    stepTape(this.recovery, this.tick, this.sounds, this.config);
    if (this.decks) for (let i = beforeTape; i < this.sounds.length; i++)
      this.sounds[i] = { ...this.sounds[i], source: this.tapeSource };
    // The spray's stream ends on the first tick it was not asked for (the nozzle is held down no more).
    const sprayAsked = this.recovery.room.sprayStreamAskedTick;
    if (sprayAsked !== null && sprayAsked < baseTick) stopSprayStream(this.recovery, this.tick, this.sounds);
    return { serve, returned };
  }

  advanceTicks(
    count: number,
    gate: ServeGate = { level1TalkActive: false, salDealing: false },
  ): {
    readonly delivered: ServeStepOutput["delivered"];
    readonly returned: DisplacedProtectedItem[];
  } {
    const delivered: ServeStepOutput["delivered"] = [];
    const returned: DisplacedProtectedItem[] = [];
    if (typeof count !== "number" || !Number.isFinite(count) || count <= 0 || count > 100_000) {
      return { delivered, returned };
    }
    const steps = Math.floor(count);
    for (let i = 0; i < steps; i++) {
      const out = this.step(gate);
      delivered.push(...out.serve.delivered);
      returned.push(...out.returned);
    }
    return { delivered, returned };
  }

  // ---- Always-come-back ----

  displaceObject(
    id: string,
    kind: string,
    options: { manCanReach?: boolean; nearestMan?: ManName; homeInView?: boolean } = {},
  ): DisplacedProtectedItem | null {
    const tick = this.ensureValidTick();
    return registerDisplacedObject(this.recovery, id, kind, tick, options, this.config);
  }

  setProtectedHomeInView(id: string, inView: boolean): void {
    setHomeInView(this.recovery, id, inView);
  }

  // ---- Hands on men & 18 shop items ----

  handOnMan(action: HandOnManAction, world?: Readonly<World>): ShopActionOutcome {
    const tick = this.ensureValidTick();
    this.ensureValidWallet();
    if (!action || typeof action !== "object") {
      return { effect: { events: [], sounds: [], notes: [] }, resolutions: [] };
    }
    // Decide Vince's dodge BEFORE applying any physical mark or sound (kit/13-SHOP.md:104).
    if (this.temper.vinceDodgingThisHand) {
      const dodgedEvent = vinceReachEventForHand(action);
      if (dodgedEvent !== null) {
        const res = resolveTemperEvent(this.temper, this.wallet, dodgedEvent, tick, {}, this.config);
        this.noteVinceDodged(res, tick);
        return {
          effect: { events: [], sounds: [], notes: ["vince_dodged_reach"] },
          resolutions: [res],
        };
      }
    }
    const effect = applyHandOnManAction(this.recovery, action, tick, this.config);
    if (action.kind === "pat" && effect.events[0]) carryPat(action, effect.events[0]);
    // Only the physical reader supplies a world. An anonymous press cannot
    // authorise taking a stock prop that happens to be held at the time.
    if (action.kind === CUTTER && action.man === "Vince" && this.deferAnswer && world && heldCutter(world) && effect.events[0]) {
      effect.events[0] = { ...effect.events[0], heldItem: { uid: CUTTER, kind: CUTTER } };
    }
    const resolutions = this.resolveEffectEvents(effect);
    for (const s of effect.sounds) {
      // Only this incoming hook, never Donnie's separate shoulder reply.
      if (s.id === "hit.pat" && s.source === action.man) carryPat(action, s);
      this.sounds.push(s);
    }
    return { effect, resolutions };
  }

  // A bottle can hold an older order. The table's last snapshot and a different
  // loose rocket are not proof that this particular motor can still be used.
  private canLaunchMounted(uid: string | null, held: HeldItemContext | null): boolean {
    if (!uid || held?.uid !== uid || held.kind !== "bottle_rocket") return false;
    const orders = this.buying.purchaseHistory.filter(row => row.uid === uid);
    const loose = this.buying.looseItems.filter(row => row.uid === uid);
    return orders.length === 1 && orders[0].itemId === held.kind &&
      loose.length === 1 && loose[0].itemId === held.kind && !loose[0].confiscatedByVince && !loose[0].broken;
  }

  useItem(action: ItemUseAction, heldItem: HeldItemContext | null = null, namedThing: string | null = null, mounted = false): ShopActionOutcome {
    const tick = this.ensureValidTick();
    this.ensureValidWallet();
    if (!action || typeof action !== "object") {
      return { effect: { events: [], sounds: [], notes: [] }, resolutions: [] };
    }
    // Reject an empty or stale string before it can startle the room, spend another order, or move any cards.
    // A named single has already left the string. Its own lifetime continues even after that order is gone.
    let string: Thing | undefined;
    if (action.item === "firecrackers") {
      if (action.kind === "throw_single" && action.cracker !== undefined) {
        if (!this.looseCrackers.has(action.cracker))
          return { effect: { events: [], sounds: [], notes: ["cracker_unavailable"], blocked: true }, resolutions: [] };
      } else if (heldItem) {
        const uid = heldItem.uid;
        const live = heldItem.kind === action.item && this.buying.looseItems.some(l =>
          l.uid === uid && l.itemId === action.item && !l.confiscatedByVince && !l.broken);
        string = this.roomThings?.find(t => inTheRoom(t) && t.kind === action.item && t.id === uid && t.data?.bought === uid);
        if (!live || (this.crackersPulled.get(uid) ?? 0) >= CRACKERS_ON_A_STRING || (this.roomThings && !string))
          return { effect: { events: [], sounds: [], notes: ["string_unavailable"], blocked: true }, resolutions: [] };
      }
    }
    if (action.item === "hairspray" && heldItem && !heldItem.scripted && this.roomThings) {
      const uid = heldItem.uid;
      const owned = heldItem.kind === action.item && this.buying.looseItems.some(l =>
        l.uid === uid && l.itemId === action.item && !l.broken && !l.confiscatedByVince);
      if (!owned || !this.roomThings.some(t => inTheRoom(t) && t.kind === action.item &&
          t.id === uid && t.data?.bought === uid && !t.data.broken && t.where === "hand" &&
          (t.heldBy === "left" || t.heldBy === "right")))
        return { effect: { events: [], sounds: [], notes: ["can_unavailable"], blocked: true }, resolutions: [] };
    }
    // Decide Vince's dodge BEFORE applying any physical mark (hair cut, frost, wet, etc.) or sound (kit/13-SHOP.md:104).
    if (this.temper.vinceDodgingThisHand) {
      const dodgedEvent = vinceReachEventForItem(action);
      if (dodgedEvent !== null) {
        const res = resolveTemperEvent(
          this.temper,
          this.wallet,
          dodgedEvent,
          tick,
          { heldItem },
          this.config,
        );
        this.noteVinceDodged(res, tick);
        return {
          effect: { events: [], sounds: [], notes: ["vince_dodged_reach"] },
          resolutions: [res],
        };
      }
    }
    if (action.item === "bottle_rocket" && action.kind === "launch") {
      const last = this.recovery.room.rocketLaunchedAtTick;
      if ((last !== null && tick <= last + secondsToTicks(ROCKET_FLIGHT.seconds, this.config)) ||
          (mounted && !this.canLaunchMounted(namedThing, heldItem))) {
        return { effect: { events: [], sounds: [], notes: ["rocket_unavailable"], blocked: true }, resolutions: [] };
      }
    }
    if (action.item === "bottle_rocket" && action.kind === "spent") {
      const launched = this.recovery.room.rocketLaunchedAtTick;
      if (launched !== null && this.rocketSpentFor === launched) return { effect: { events: [], sounds: [], notes: ["rocket_already_said_spent"], blocked: true }, resolutions: [] };
      this.rocketSpentFor = launched;
    }
    // A scripted press names no cap. Only a physical strike overrides the anonymous fallback in syncWorld.
    if (action.item === "flare" && heldItem && !heldItem.scripted) {
      const owned = heldItem.kind === "flare" && this.buying.looseItems.some(l =>
        l.uid === heldItem.uid && l.itemId === "flare" && !l.confiscatedByVince);
      const struck = owned ? this.placeOfBought(heldItem.uid) : null;
      if (!struck || this.flareStruckThing !== null) return { effect: { events: [], sounds: [], notes: ["flare_unavailable"], blocked: true }, resolutions: [] };
      this.flareInHand(struck.id);
    }
    const litBefore = this.recovery.room.lighterLit === true;
    const joining = action.item === "extinguisher" && action.kind === "squeeze" &&
      namedThing !== null && this.extinguisherBlasting;
    const printHeld = action.item === "camera" ? (printId: string) => {
      const made = this.printThings.get(printId);
      return made !== undefined && !!this.roomThings?.some(t =>
        t.kind === "print" && t.heldBy != null && t.data.made === made);
    } : undefined;
    const effect = action.item === "boombox" ? this.deckUse(action, heldItem)
      : applyItemUseAction(this.recovery, action, tick, heldItem, this.config, mounted, printHeld);
    if (action.item === "extinguisher") {
      // Every squeeze has already applied its physical effects. Only the first starts
      // the shared voice. A handoff is decided below by followBlast, not by hand order.
      if (action.kind === "squeeze" && !joining) this.blastOwner = namedThing;
      const horn = action.kind === "release" ? this.blastOwner : namedThing;
      if (horn) {
        for (let i = effect.sounds.length - 1; i >= 0; i--) {
          const cue = effect.sounds[i]!;
          if (joining && (cue.id === "ext.start" || cue.id === "ext.blast")) effect.sounds.splice(i, 1);
          else if (cue.id.startsWith("ext.")) effect.sounds[i] = { ...cue, source: THING_SOURCE + horn };
        }
      }
      if (action.kind === "release") this.blastOwner = null;
    }
    if (effect.blocked !== true) this.noteWhatTheUseMakes(action, heldItem);
    // The string lit kicks what lies near it (src/shop/jolt.ts); the lighter's lid opened is said to the sound
    // (the lead's B8127: `lighter.open` on the tick the flame comes up). Both from where the thing held is.
    if (effect.blocked !== true && action.item === "firecrackers" && action.kind === "light_string" && heldItem) {
      const uid = heldItem.uid;
      const count = CRACKERS_ON_A_STRING - (this.crackersPulled.get(uid) ?? 0);
      this.crackersPulled.set(uid, CRACKERS_ON_A_STRING);
      this.buying.looseItems = this.buying.looseItems.filter(l => l.uid !== uid);
      if (string) {
        const at: Vec3 = [...string.p];
        this.litStrings.push({ thing: string.id, count, at, along: workingEnd(string)?.toward ?? [0, 0, 1] });
        this.joltOfTick(stringJolt(at));
      }
    }
    const miss = effect.notes.includes("lighter_missed");
    if (miss || (!litBefore && this.recovery.room.lighterLit === true)) {
      // The lighter the flame is on: the bought one, else the one the use names, else one a hand holds (the table's
      // own lighter, id "lighter", lies there from the start and is no order: the sound's builder's measure, Dec 15, 2026).
      const lighter = this.placeOfBought(heldItem?.uid ?? null) ?? this.placeOfLighter(typeof namedThing === "string" ? namedThing : null);
      if (lighter !== null) this.activity(miss ? "lighter.miss" : "lighter.open", lighter.id, lighter.p);
    }
    // A launch that names its thing (the hands'; B6023 (3)) is said for that thing; one that names none, for the newest bought.
    if (effect.blocked !== true && action.item === "bottle_rocket" && action.kind === "launch") {
      this.rocketNamed = namedThing ? { id: namedThing, mounted } : null;
    }
    const resolutions = this.resolveEffectEvents(effect);
    for (const s of effect.sounds) {
      if (s.id === "tonic.open" && heldItem?.kind === "tonic" && !heldItem.scripted) this.noiseThing.set(s, heldItem.uid);
      this.sounds.push(string && action.kind === "light_string" ? { ...s, source: THING_SOURCE + string.id } : s);
    }
    return { effect, resolutions };
  }

  /**
   * A sound of one of the shop's things that no use asks for (src/shop/hears.ts, noisesHeard: the can shaken or
   * dropped, the extinguisher set down): asked for on this tick from the thing, like the sounds of a use. No event,
   * no temper, nothing spent.
   */
  heardNoise(id: HeardNoise["id"], source: HeardNoise["source"], thing?: string, speed?: number, impact?: Vec3): void {
    this.sounds.push({ id, tick: this.ensureValidTick(), source });
    const hook = this.sounds[this.sounds.length - 1]!;
    if (speed !== undefined) this.noiseSpeed.set(hook, speed);
    if (thing && (id === "spray.shake" || id === "drop.can_floor" || id === "ext.down" ||
        id === "ball.floor" || id === "ball.table" || id === "ball.wall")) this.noiseThing.set(hook, thing);
    if (source === "floor" && Array.isArray(impact) && isFiniteVec3(impact)) this.dartImpact.set(hook, [...impact]);
  }
  /**
   * The darts of this tick (src/shop/stuck.ts, sticksStep). `ask`: bought darts that hit the wall, a crate or the
   * rail hard and straight enough: named to the table in world.shop.usedUp on this tick. `stuck`: the ones asked on
   * the tick before that the table has set away: kept in world.shop.stuck, and "a dart sticks" is asked for from
   * where the dart is (darts.board in the dartboard, darts.wall in anything else); one in the bullseye raises
   * `use.darts.bull` as the use `throw_board` does (its temper is 0). `most`: how
   * many stuck darts the world keeps (STICK.most of src/shop/stuck.ts, handed in by the caller). `nightOn`: false once
   * the night is over (a bullseye then raises nothing).
   */
  dartsOfTick(ask: readonly string[], stuck: readonly StuckDart[], most: number, nightOn = true): void {
    this.dartsMost = Math.max(1, Math.floor(most));
    for (const id of ask) if (!this.dartsAsk.includes(id)) this.dartsAsk.push(id);
    if (stuck.length === 0) return;
    const tick = this.ensureValidTick();
    for (const row of stuck) {
      this.dartsNew.push(row);
      // The dart Vince threw (src/shop/stuck.ts, CATCH) is in the air yet: its sound is the caller's, when it stands.
      if (row.by !== undefined) continue;
      this.sounds.push({ id: row.on === "dartboard" ? "darts.board" : "darts.wall", tick, source: `${THING_SOURCE}${row.id}` });
      // In the bullseye, while the night is on: the event of the use `throw_board` with a bullseye by the player
      // (src/shop/items.ts), without that use's own sound (the dart's is asked for above).
      if (row.bull === true && nightOn) this.resolveEffectEvents({ events: [{ event: "use.darts.bull" }], sounds: [], notes: [] });
    }
  }

  /**
   * The balls of this tick (src/shop/ballback.ts, ballStep). `ask`: bought balls that came within reach of a free hand
   * of a man who catches: named to the table in world.shop.usedUp on this tick, as a dart is. `back`: the balls
   * given back on this tick: named in world.shop.back for this one tick, each with the place and the speed it leaves
   * the man with (the table's to make real). `held`: the balls the men have, where that list is other than it was
   * (null: as it was): kept in world.shop.ballHeld for the drawer, absent while none is held.
   */
  ballsOfTick(ask: readonly string[], back: readonly BallBack[], held: readonly BallHeld[] | null): void {
    for (const id of ask) if (!this.dartsAsk.includes(id)) this.dartsAsk.push(id);
    for (const row of back) this.ballsBack.push({ id: row.id, p: [row.p[0], row.p[1], row.p[2]], v: [row.v[0], row.v[1], row.v[2]] });
    if (held !== null) this.ballsHeld = held.map((h) => ({ ...h, p: [h.p[0], h.p[1], h.p[2]] }));
  }

  /** The extinguisher is being squeezed (it puts out the player's cigar too: src/shop/cigar.ts). */
  get extinguisherBlasting(): boolean {
    return this.recovery.room.extinguisherBlasting === true;
  }

  private blastSource(): string {
    return this.blastOwner ? THING_SOURCE + this.blastOwner : "extinguisher";
  }

  /** Called once after both grips. Keep a working owner; a simultaneous start is left first. */
  followBlast(left?: string, right?: string): void {
    if (!this.extinguisherBlasting || this.blastOwner === left || this.blastOwner === right) return;
    const next = left ?? right;
    if (!next) return;
    this.blastOwner = next;
    // A paused gag resumes from the current horn; there is no open voice to move.
    if (this.heldOver.length && this.heldOver.some(h => h.key === "ext.blast")) return;
    this.sounds.push({ id: "ext.blast", tick: this.tick, source: this.blastSource(), key: "ext.blast", action: "set", loop: true });
  }

  /** Where the first thing of an order that is in the room is, as the world was last read (readWorld), or null. */
  private placeOfBought(uid: string | null): { id: string; p: Vec3 } | null {
    if (uid === null || this.roomThings === null) return null;
    for (const t of this.roomThings) {
      if (!t || t.data?.bought !== uid || t.where === "away" || !Array.isArray(t.p) || !t.p.every(Number.isFinite)) continue;
      return { id: t.id, p: [t.p[0], t.p[1], t.p[2]] };
    }
    return null;
  }

  /** A lighter in the room that is not away: the one named, else the first a hand holds; null with none. */
  private placeOfLighter(named: string | null): { id: string; p: Vec3 } | null {
    if (this.roomThings === null) return null;
    let held: Thing | null = null;
    for (const t of this.roomThings) {
      if (!t || t.kind !== "lighter" || t.where === "away" || !Array.isArray(t.p) || !t.p.every(Number.isFinite)) continue;
      if (named !== null && t.id === named) return { id: t.id, p: [t.p[0], t.p[1], t.p[2]] };
      if (held === null && t.heldBy !== null && t.heldBy !== undefined) held = t;
    }
    return held === null ? null : { id: held.id, p: [held.p[0], held.p[1], held.p[2]] };
  }

  /** The darts the men hold on this tick (src/shop/stuck.ts, StickMemory.held): written to world.shop.dartHeld. */
  dartsHeldOfTick(held: readonly DartHeld[]): void {
    this.dartsHeld = held;
  }

  /** Only the accepted dart's own palm, not a scripted catch or a later throw. */
  placeDartCatch(id: string, man: string, hooks: readonly ShopSoundHook[]): void {
    const held = this.dartsHeld.find(d => d.id === id && d.man === man && d.since === this.tick);
    if (!held || !isFiniteVec3(held.from)) return;
    const palm = hooks.find(s => s.id === "catch.palm" && s.source === man && s.tick === held.since);
    if (palm) this.dartImpact.set(palm, [...held.from]);
  }

  /** Orders or the stock cutter id requested by Vince since this was last asked (src/shop/vincekeeps.ts). */
  drainVinceTook(): string[] {
    return this.vinceTook.splice(0, this.vinceTook.length);
  }

  /**
   * What Vince keeps on this tick (src/shop/vincekeeps.ts, keepStep). `orders`: named in world.shop.gone on this
   * tick; `taken`: their things, named in world.shop.usedUp (so the table takes one out of a hand too) and in
   * world.shop.taken, for this one tick; `back`: given back, in world.shop.back as a ball is; `kept`: what he has,
   * where the list is other than it was (null: as it was), kept in world.shop.kept and absent while he has nothing.
   */
  keptOfTick(orders: readonly string[], taken: readonly string[], back: readonly VinceBack[], kept: readonly VinceKept[] | null): void {
    for (const uid of orders) {
      if (!this.gone.includes(uid)) this.gone.push(uid);
      this.vinceHas.add(uid);
    }
    for (const id of taken) {
      if (id !== CUTTER && !this.dartsAsk.includes(id)) this.dartsAsk.push(id);
      if (!this.takenNow.includes(id)) this.takenNow.push(id);
    }
    for (const row of back) {
      const next: VinceBack = { id: row.id, p: [...row.p], v: [...row.v] };
      if (row.overflow) {
        next.overflow = { ...row.overflow };
        next.returnedAt = row.returnedAt;
      }
      this.ballsBack.push(next);
    }
    if (kept !== null) {
      this.keptNow = kept.map((k) => ({ ...k }));
      // An order none of whose things he has any more is the player's again: its mark comes off.
      for (const uid of [...this.vinceHas]) {
        if (kept.some((k) => orderUidOfThing(k.id) === uid)) continue;
        this.vinceHas.delete(uid);
        const item = this.buying.looseItems.find((l) => l.uid === uid);
        if (item && !this.temper.vinceConfiscatedUids.includes(uid)) item.confiscatedByVince = false;
      }
    }
  }

  /**
   * A reach toward Vince that he dodged or blocked (the lead's B9181): one row for one attempt. An act the temper
   * counts as the same act as the one before it (talk.betweenCausesSeconds; `debounced`) is no new attempt and
   * gives no row. Nothing is raised and no sound is asked: the row is for Vince's own scene alone.
   */
  private noteVinceDodged(res: TemperResolution, tick: number): void {
    if (res.debounced || !res.dodgedByVince) return;
    this.vinceDodgedNow = { event: res.event, tick };
  }

  /** A bang of this tick that kicks what lies near it (src/shop/jolt.ts): said in world.shop.jolt for this one tick. */
  joltOfTick(row: JoltRow | null): void {
    if (row !== null) this.joltsNow.push({ p: [row.p[0], row.p[1], row.p[2]], reachM: row.reachM, mps: row.mps });
  }

  /** An action of this tick said to the sound: one row of world.things.happened, what "activity" (the lead's B8051). */
  activity(cue: string, id: string, at: Vec3): void {
    this.activities.push({ cue, id, at: [at[0], at[1], at[2]] });
  }

  /**
   * The player's cigar on this tick (src/shop/cigar.ts, cigarStep). `takeFrom`: the box one is taken out of: one row
   * of world.shop.made for the table to make it. `state`: written in world.shop.cigar, absent while he has none.
   * `lighted`: the talk's own name `cigar.light` (C15.m01) is raised once.
   */
  cigarOfTick(step: CigarStep): void {
    if (step.takeFrom !== null) this.made.push({ id: `made.${this.nextMadeSeq++}`, kind: "cigar", count: 1, from: step.takeFrom });
    this.cigarNow = step.state;
    for (const c of step.cues) this.activity(c.cue, c.id, c.at);
    if (step.lighted) this.raiseTableName("cigar.light");
  }

  /**
   * The eighteen set out in rows (src/shop/showrows.ts; the press `shop.show` of the preset `show.things`): said to
   * the table in world.shop.show on this one step and kept for the drawer in world.shop.shown. Nothing is paid, no
   * order is queued and nothing is written among tonight's buys (the shown things' names are their own: shownUid).
   * `feed` is showFeedOf(things), made by the caller (this file takes only types from ./showrows).
   */
  show(things: readonly ShownThing[], feed: ShowFeed): void {
    this.showAsk = { things: things.map((t) => ({ ...t, p: [t.p[0], t.p[1], t.p[2]], half: [t.half[0], t.half[1]] })), feed };
  }

  /**
   * The dart Vince caught and threw stands in the board (src/shop/stuck.ts, CATCH): "a dart sticks" is asked for
   * from the dart on this tick. No event (the bull is the player's throw only), no temper, nothing spent.
   */
  dartLanded(id: string, impact: Vec3): void {
    const hook: ShopSoundHook = { id: "darts.board", tick: this.ensureValidTick(), source: `${THING_SOURCE}${id}` };
    // The retired thing still sits at Vince's catch. His return lands at the stuck dart's pose.
    if (isFiniteVec3(impact)) this.dartImpact.set(hook, [...impact]);
    this.sounds.push(hook);
  }

  // A pulled single is not a bought order. Nominate only sleeping singles, then
  // recount after the next tick's grips, physics and throws. No substitute on
  // that tick if the player has seen, touched or taken a nominated one.
  private retireSingles(world: World): void {
    const prior = this.pendingSingles;
    if (prior?.tick === world.tick) return;
    this.pendingSingles = null;
    const cap = this.config.shop.maxLooseOfAKind;
    if (this.looseCrackers.size <= cap) return;
    const singles = world.things.list.filter(t => t.kind === "firecracker" && t.data.made === t.id &&
      this.looseCrackers.has(t.id) && t.asleep && !t.v.some(Boolean) && !t.w.some(Boolean) &&
      !world.things.happened.some(h => h.id === t.id) && !HAND_SIDES.some(side => {
        const grip = world.hands.more[side];
        return world.hands[side].holds === t.id || (grip.lastHeld === t.id && grip.letGoAt === world.tick);
      }));
    const ids = madeToRetire(singles, world.hands.head, "firecracker", cap);
    if (!ids.length) return;
    if (prior && prior.tick + 1 === world.tick) {
      for (const t of singles) {
        if (!ids.includes(t.id) || !prior.ids.includes(t.id)) continue;
        takeAway(t);
        if (t.where === "away") this.looseCrackers.delete(t.id);
      }
    }
    if (this.looseCrackers.size > cap) this.pendingSingles = { tick: world.tick, ids };
  }

  /**
   * One pulled-off cracker that came down thrown and went off where it is (src/shop/hears.ts, crackersLanded): its
   * bang is asked for from the cracker itself, the room hears a bang on this tick (world.shop.bangTick), and the
   * cracker is sent away (world.shop.gone names the row that made it). No man is named, so no event is raised.
   */
  hasLooseCracker(made: string): boolean {
    return this.looseCrackers.has(made);
  }

  crackerWentOff(made: string, thing: string): boolean {
    if (thing !== made || !this.looseCrackers.delete(made)) return false;
    const tick = this.ensureValidTick();
    this.sounds.push({ id: "crackers.single", tick, source: `${THING_SOURCE}${thing}` });
    this.recovery.room.startledAtTick = tick;
    this.gone.push(made);
    return true;
  }

  /**
   * One of the talk's own names (catalog.ts, TABLE_NAMES_THE_SHOP_RAISES) raised as it is, where no use of a thing
   * and no hand on a man stands for it (`peanut.eat`: the player eats a peanut). No temper is counted, no sound is
   * asked for and nothing is spent: the giver hands it to the game as it hands the shop's own events. Any other
   * name raises nothing; the answer says whether it was raised.
   */
  raiseTableName(name: string): boolean {
    const tableName = TABLE_NAMES_THE_SHOP_RAISES.get(name);
    if (!tableName) return false;
    this.raisedEvents.push({ event: name, tick: this.ensureValidTick(), man: tableName.man, moment: null, temperDelta: 0 });
    return true;
  }

  /** How many loose quarters cracked rolls have made tonight. */
  get looseQuartersMade(): number {
    return this.quartersMade;
  }

  /**
   * True from the step the shop says a launched rocket (world.shop.rocket): its thing is gone from the table and
   * the rocket lies spent where its flight ends, by the shop's word alone (the lead's B4028 (2)).
   */
  get rocketLaunchedTonight(): boolean {
    return this.rocketShown !== null;
  }

  /**
   * The camera a snap was worked on, as the hand held it on the snap's tick (src/shop/printpicture.ts, cameraAtSnap;
   * the lead's B9519): kept on the row of the print that snap made on this tick (world.shop.printOut), for the
   * print's picture. A snap that made no print (the flash recharging, no loose camera) has no row and keeps nothing.
   */
  noteSnapLens(at: Readonly<{ order: string | null; p: Vec3; q: Quat; hand: HandSide }>): void {
    const tick = this.ensureValidTick();
    for (let i = this.printsOut.length - 1; i >= 0; i--) {
      const row = this.printsOut[i]!;
      if (row.since !== tick || row.lens !== undefined || (at.order !== null && row.from !== at.order)) continue;
      row.lens = { p: [at.p[0], at.p[1], at.p[2]], q: [at.q[0], at.q[1], at.q[2], at.q[3]], hand: at.hand };
      this.printsOutChanged = true;
      return;
    }
  }

  /**
   * What a use makes, told to the table in world.shop.made (the lead's ruling B367, point 5): the loose quarters
   * of a cracked roll, a print out of the camera, one cracker pulled off the string. Only a use of a bought
   * thing that is loose in the room makes anything: `from` is that thing's id in world.things, which for these
   * three is its order's `uid`. The cracked roll itself is sent away (`gone`) on the same tick.
   */
  private noteWhatTheUseMakes(action: ItemUseAction, held: HeldItemContext | null): void {
    if (action.item === "firecrackers" && action.kind === "throw_single" && action.cracker !== undefined) {
      if (this.looseCrackers.delete(action.cracker)) this.gone.push(action.cracker);
      return;
    }
    if (!held || typeof held.uid !== "string" || held.kind !== action.item) return;
    const from = held.uid;
    const at = this.buying.looseItems.findIndex((l) => l.uid === from && l.itemId === action.item);
    if (at < 0) return;
    if (action.item === "quarters" && action.kind === "crack_roll") {
      const cap = Math.floor(Number(this.config.shop.maxLooseOfAKind));
      const count = Math.max(1, Math.min(QUARTERS_OUT_OF_A_ROLL, Number.isFinite(cap) ? cap : QUARTERS_OUT_OF_A_ROLL));
      this.buying.looseItems.splice(at, 1);
      this.made.push({ id: `made.${this.nextMadeSeq++}`, kind: "quarter", count, from });
      this.gone.push(from);
      this.quartersMade += count;
    } else if (action.item === "camera" && action.kind === "snap") {
      const prints = this.recovery.room.prints;
      const newest = prints[prints.length - 1];
      if (!newest || this.printThings.has(newest.id)) return;
      const id = `made.${this.nextMadeSeq++}`;
      this.made.push({ id, kind: "print", count: 1, from });
      this.printThings.set(newest.id, id);
      // It slides out of the camera (src/shop/printout.ts): a row from this tick until it is wholly out.
      const since = this.ensureValidTick();
      this.printsOut.push({ id, from, since, outTick: since + PRINT_OUT.ticks });
      this.printsOutChanged = true;
      // At most shop.printsKept prints are kept: the thing of one that is dropped is sent away.
      for (const [printId, madeId] of [...this.printThings.entries()]) {
        if (prints.some((p) => p.id === printId)) continue;
        this.gone.push(madeId);
        this.printThings.delete(printId);
      }
    } else if (action.item === "firecrackers" && action.kind === "pull_single") {
      // One cracker pulled off the string by the hand: made where the string is, to be taken up and thrown. A string
      // gives no more than it holds.
      const pulled = this.crackersPulled.get(from) ?? 0;
      if (pulled >= CRACKERS_ON_A_STRING) return;
      this.crackersPulled.set(from, pulled + 1);
      const id = `made.${this.nextMadeSeq++}`;
      this.looseCrackers.add(id);
      this.made.push({ id, kind: "firecracker", count: 1, from });
      if (pulled + 1 === CRACKERS_ON_A_STRING) {
        // stepBought makes the last single at the string's pose before it takes the empty string away.
        this.buying.looseItems.splice(at, 1);
        this.gone.push(from);
      }
    } else if (action.item === "firecrackers" && action.kind === "throw_single") {
      // An anonymous gag makes the one it throws. It is not an unused single.
      this.made.push({ id: `made.${this.nextMadeSeq++}`, kind: "firecracker", count: 1, from });
    }
  }

  // ---- Poker hand / night lifecycle hooks ----

  /** Called when Sal starts a shuffle; raises use.tonic.shuffle the first time after tonic grows Sal's hair. */
  onShuffleStart(): boolean {
    if (!this.recovery.hair.salShufflePending) return false;
    this.recovery.hair.salShufflePending = false;
    this.recordShopEvent("use.tonic.shuffle");
    return true;
  }

  /** Called at the end of a poker hand: cools tempers, returns Vince's confiscated items, tidies mess. */
  onHandEnd(): { readonly returnedVinceUids: string[]; readonly cooledMen: ManName[] } {
    const cooled = coolTempersOnHandEnd(this.temper, this.config);
    for (const uid of cooled.returnedVinceUids) {
      if (uid === CUTTER) continue;
      // One whose things he has in the world keeps its mark until they are given back (keptOfTick).
      if (this.vinceHas.has(uid)) continue;
      const item = this.buying.looseItems.find((l) => l.uid === uid);
      if (item) item.confiscatedByVince = false;
    }
    tidyBetweenHands(this.recovery);
    return cooled;
  }

  /**
   * NO LOOP OUTLIVES ITS NIGHT (the lead's B3553 (1), Dec 8, 2026: "At the night's last tick every loop of yours still
   * running gets a stop row whose cause reads night ended"). Every looped voice of the shop that still sounds is
   * stopped under its key, and each of those hooks says its cause. Asked by the shop's system (src/shop/system.ts)
   * on every tick the night is over (a gag's own last tick is onGagEnd's). The boombox stops as a tape that
   * has run out (the tape and its hiss together, the radio back); the extinguisher is let go of; the clippers'
   * buzz and cut, the flare's burn and the spray's stream end. Nothing else of the night is changed.
   */
  onNightEnd(): void {
    if (this.cueTrace) this.cueTrace.ending = true;
    this.heldOver = [];
    for (const man of MEN_MARKED) delete this.temper.ownWarning[man];
    const from = this.sounds.length;
    const room = this.recovery.room;
    if (room.boomboxPlaying) this.finishTape();
    if (room.extinguisherBlasting) {
      this.sounds.push({ id: "ext.blast", tick: this.tick, source: this.blastSource(), action: "stop", key: "ext.blast" });
      room.extinguisherBlasting = false;
      this.blastOwner = null;
    }
    stopClippersCut(this.recovery, this.tick, this.sounds);
    stopClippersBuzz(this.recovery, this.tick, this.sounds);
    stopFlareBurn(this.recovery, this.tick, this.sounds);
    stopSprayStream(this.recovery, this.tick, this.sounds);
    for (let i = from; i < this.sounds.length; i++) this.sounds[i] = { ...this.sounds[i]!, cause: "night ended" };
  }

  /** Whether what makes a looped voice of the shop sound still runs (the room's state of src/shop/comeback.ts). */
  private loopRuns(id: string): boolean {
    const room = this.recovery.room;
    if (id === "tape.hiss") return room.boomboxPlaying;
    if (id === "ext.blast") return room.extinguisherBlasting;
    if (id === "clip.buzz") return room.clippersRunning;
    if (id === "clip.cut") return room.clippersCutting;
    if (id === "flare.burn") return room.flareBurnSounding;
    if (id === "spray.stream") return room.sprayStreamAskedTick !== null;
    return false;
  }

  /**
   * THE LAST TICK OF A GAG'S OWN LENGTH (the lead's B3553 (1), B3554 (b), B3586 (1)). A gag's night says no end of
   * its own and the world does not tell the shop how long a take is, so the gag's last tick is taken for the night's:
   * every looped voice of the shop that still sounds gets a stop row under its key, cause night ended. Unlike
   * onNightEnd nothing that makes them sound is changed (the tape plays on, the flare burns on, the clippers run):
   * a take may be named longer than its gag, and if a further tick is stepped the same voices are asked for again
   * under the same keys (step, `heldOver`). The tape itself is music, no loop of the list, and is not touched.
   * A take that has told the shop its last stepped tick (the system's takeEndsAt, B3633) is ended here on that
   * tick instead, and the gag's own length then writes nothing.
   *
   * THE BOOMBOX'S HISS IS STOPPED ITS FADE SOONER (the lead's B3774 (4), Dec 8, 2026: "The boombox's stop row comes
   * 3 ticks sooner so that 0 of 24 loop voices are alive at the gag's last tick"). A stop row of the shop fades
   * over the sound's own stop fade (syncWorld; 3 ticks), so the hiss, stopped on the gag's last tick, sounded 50 ms
   * past it. At a gag's own length the system asks from `gagEndLeadTicks` before the last tick on, saying how many
   * ticks are to go: the hiss is stopped when its fade is what is left, every other voice on the last tick as
   * before, and the voices are asked for again only on a tick past the gag's last.
   */
  onGagEnd(ticksToGo = 0): void {
    const voices: readonly (readonly [string, string, string, boolean])[] = [
      ["tape.hiss", this.tapeSource, "boombox.hiss", true],
      ["ext.blast", this.blastSource(), "ext.blast", false],
      ["clip.cut", "clippers", CLIPPERS_CUT_KEY, false],
      ["clip.buzz", "clippers", CLIPPERS_BUZZ_KEY, false],
      ["flare.burn", "flare", FLARE_BURN_KEY, false],
      ["spray.stream", spraySource(this.recovery.room.sprayStreamThing), SPRAY_STREAM_KEY, false],
    ];
    const toGo = Number.isFinite(ticksToGo) ? Math.max(0, Math.floor(ticksToGo)) : 0;
    const from = this.tick + toGo + 1;
    if (this.heldOverFrom !== from) this.heldOver = [];
    this.heldOverFrom = from;
    for (const [id, source, key, itsFadeSooner] of voices) {
      if (toGo > (itsFadeSooner ? this.stopFadeTicks() : 0)) continue;
      if (!this.loopRuns(id) || this.heldOver.some((h) => h.key === key)) continue;
      this.sounds.push({ id, tick: this.tick, source, action: "stop", key, cause: "night ended" });
      this.heldOver.push({ id, tick: this.tick, source, key, loop: true });
    }
  }

  /** The ticks a stop row of the shop fades over: the sound's own, as its `quiet` writes it (src/sound/log.ts). */
  private stopFadeTicks(): number {
    return Math.max(1, Math.round(TUNING.stopFadeSeconds * this.config.clock.tickHz));
  }

  /** How many ticks before a gag's last tick onGagEnd is first to be asked: the stop fade (B3774 (4)). */
  gagEndLeadTicks(): number {
    return this.stopFadeTicks();
  }

  /** Resets night-scoped state (Sal bald again, cut hair whole, tempers 0, bought history cleared). */
  onNewNight(): void {
    if (this.cueTrace) this.cueTrace.ending = true;
    this.heldOver = [];
    if (this.recovery.room.boomboxPlaying) this.finishTape();
    this.decks = undefined;
    if (this.recovery.room.extinguisherBlasting) {
      this.sounds.push({
        id: "ext.blast",
        tick: this.tick,
        source: this.blastSource(),
        action: "stop",
        key: "ext.blast",
      });
    }
    stopClippersCut(this.recovery, this.tick, this.sounds);
    stopClippersBuzz(this.recovery, this.tick, this.sounds);
    stopFlareBurn(this.recovery, this.tick, this.sounds);
    stopSprayStream(this.recovery, this.tick, this.sounds);
    this.menu.open = false;
    this.menu.pickedUpTonight = false;
    this.menu.category = this.config.shop.categories[0] as ShopCategory;
    this.menu.view = "grid";
    this.menu.selectedItemId = null;
    this.menu.hoveredItemId = null;
    this.menu.detailFocus = null;
    this.buying.queue = [];
    this.buying.looseItems = [];
    this.buying.boughtThisNight.clear();
    this.buying.purchaseHistory = [];
    this.givenBack.length = 0;
    this.pendingSpends.length = 0;
    this.afterAsked = null;
    this.gone.length = 0;
    this.made.length = 0;
    this.nextMadeSeq = 1;
    this.vinceTook.length = 0;
    this.vinceHas.clear();
    this.takenNow.length = 0;
    this.keptNow = [];
    this.returns.length = 0;
    this.returnsChanged = true;
    this.printsOut.length = 0;
    this.printsOutChanged = true;
    this.dartsHeld = [];
    for (const man of MEN_MARKED) {
      clearMarkHeld(this.marksHeld[man].frost);
      clearMarkHeld(this.marksHeld[man].soot);
    }
    this.markLinesSaid.clear();
    this.joltsNow.length = 0;
    this.vinceDodgedNow = null;
    this.cigarNow = null;
    this.activities.length = 0;
    this.quartersMade = 0;
    this.crackersPulled.clear();
    this.looseCrackers.clear();
    this.pendingSingles = null;
    this.litStrings.length = 0;
    this.burningStrings = [];
    this.printThings.clear();
    this.lastBuyShortTick = null;
    this.fullAt.clear();
    this.fullOrders.length = 0;
    this.shortAt.clear();
    this.shortOrders.length = 0;
    Object.assign(this.takeOff, createTakeOffState());
    this.takeOffLog.length = 0;
    resetRecoveryForNewNight(this.recovery);
    resetTemperForNewNight(this.temper);
    this.flareShown = null;
    this.flareStruckThing = null;
    this.rocketShown = null;
    this.rocketLookedTick = null;
    this.rocketNamed = null;
    this.rocketSpentFor = null;
    this.blastShown = null;
    this.blastOwner = null;
  }

  /** Exports a sanitized, JSON-serializable snapshot of the shop engine state. */
  exportMemory(): ShopMemorySnapshot {
    return sanitizeShopMemory(
      {
        version: SHOP_MEMORY_VERSION,
        tick: this.tick,
        wallet: {
          looseStacks: this.wallet.looseStacks,
          rolls: this.wallet.rolls,
          potDollars: this.wallet.potDollars,
        },
        menu: {
          open: this.menu.open,
          pickedUpTonight: this.menu.pickedUpTonight,
          category: this.menu.category,
          view: this.menu.view,
          selectedItemId: this.menu.selectedItemId,
          hoveredItemId: this.menu.hoveredItemId ?? null,
          detailFocus: this.menu.detailFocus ?? null,
        },
        bought: this.buying.purchaseHistory.map((h) => ({
          item: h.itemId,
          tick: h.tick,
        })),
        temper: {
          Sal: this.temper.temper.Sal,
          Vince: this.temper.temper.Vince,
          Donnie: this.temper.temper.Donnie,
        },
        vinceDodging: this.temper.vinceDodgingThisHand,
        boomboxPlaying: this.recovery.room.boomboxPlaying,
        tapeDoorOpen: this.recovery.room.tapeDoorOpen,
        tapeDoorMovedAtTick: this.recovery.room.tapeDoorMovedAtTick,
        tapeDoorOpenAtMove: this.recovery.room.tapeDoorOpenAtMove,
        tapeEndsAtTick: this.recovery.room.tapeEndsAtTick,
        decks: this.savedDecks(),
        hair: {
          salBald: this.recovery.hair.salBald,
          ...(this.recovery.hair.salSidesCut ? { salSidesMask: this.recovery.hair.salSidesMask ?? 6 } : {}),
          ...(this.recovery.hair.donnieMulletCut === true ? { donnieMulletMask: this.recovery.hair.donnieMulletMask ?? 7 } : {}),
          donnieMustacheWhole: this.recovery.hair.donnieMustacheWhole,
        },
        nextOrderSeq: this.buying.nextOrderSeq,
        nextItemSeq: this.buying.nextItemSeq,
      },
      this.config,
    );
  }

  /**
   * Restores shop engine state from a serialized JSON string or untrusted/partial object.
   * Sanitizes every field so malformed payloads never throw or leave corrupt catalog/prop state.
   */
  restoreMemory(raw: unknown): ShopMemorySnapshot {
    this.cueTrace = undefined; // a fresh recording must attach explicitly, never replay saved motion
    const snap =
      typeof raw === "string"
        ? readShopMemory(raw, this.config)
        : sanitizeShopMemory(raw, this.config);

    this.tick = snap.tick;
    this.lastValidTick = snap.tick;
    this.wallet.looseStacks = snap.wallet.looseStacks;
    this.wallet.rolls = snap.wallet.rolls;
    this.wallet.potDollars = snap.wallet.potDollars;

    this.menu.open = snap.menu.open;
    this.menu.pickedUpTonight = snap.menu.pickedUpTonight;
    this.menu.category = snap.menu.category;
    this.menu.view = snap.menu.view;
    this.menu.selectedItemId = snap.menu.selectedItemId;
    this.menu.hoveredItemId = snap.menu.hoveredItemId;
    this.menu.detailFocus = snap.menu.detailFocus;

    this.buying.queue = [];
    this.buying.looseItems = [];
    this.buying.boughtThisNight.clear();
    this.buying.purchaseHistory = [];
    this.buying.nextOrderSeq = snap.nextOrderSeq;
    this.buying.nextItemSeq = snap.nextItemSeq;
    this.gone.length = 0;
    this.made.length = 0;
    this.nextMadeSeq = 1;
    this.vinceTook.length = 0;
    this.vinceHas.clear();
    this.takenNow.length = 0;
    this.keptNow = [];
    this.returns.length = 0;
    this.returnsChanged = true;
    this.printsOut.length = 0;
    this.printsOutChanged = true;
    this.dartsHeld = [];
    for (const man of MEN_MARKED) {
      clearMarkHeld(this.marksHeld[man].frost);
      clearMarkHeld(this.marksHeld[man].soot);
    }
    this.markLinesSaid.clear();
    this.joltsNow.length = 0;
    this.vinceDodgedNow = null;
    this.cigarNow = null;
    this.activities.length = 0;
    this.quartersMade = 0;
    this.crackersPulled.clear();
    this.looseCrackers.clear();
    this.pendingSingles = null;
    this.litStrings.length = 0;
    this.burningStrings = [];
    this.printThings.clear();
    for (const entry of snap.bought) {
      const item = getShopItem(entry.item, this.config);
      this.buying.boughtThisNight.add(entry.item);
      this.buying.purchaseHistory.push({
        itemId: entry.item,
        tick: entry.tick,
        priceDollars: item.price,
        // What is kept between visits holds no order names: a thing read back is named by its place in the list.
        uid: orderUid(this.buying.purchaseHistory.length + 1),
      });
    }

    this.pendingSpends.length = 0;
    this.afterAsked = null;
    this.givenBack.length = 0;
    this.lastBuyShortTick = null;
    this.fullAt.clear();
    this.fullOrders.length = 0;
    this.shortAt.clear();
    this.shortOrders.length = 0;
    Object.assign(this.takeOff, createTakeOffState());
    this.takeOffLog.length = 0;

    resetTemperForNewNight(this.temper);
    for (const man of MEN_NAMES) {
      this.temper.temper[man] = snap.temper[man];
    }
    this.temper.vinceDodgingThisHand = snap.vinceDodging;

    resetRecoveryForNewNight(this.recovery);
    this.blastOwner = null;
    this.flareShown = null;
    this.flareStruckThing = null;
    this.recovery.room.boomboxPlaying = snap.boomboxPlaying;
    this.recovery.room.radioDucked = snap.boomboxPlaying;
    this.recovery.room.tapeDoorOpen = snap.tapeDoorOpen;
    this.recovery.room.tapeDoorMovedAtTick = snap.tapeDoorMovedAtTick;
    this.recovery.room.tapeDoorOpenAtMove = snap.tapeDoorOpenAtMove;
    this.recovery.room.tapeEndsAtTick = snap.tapeEndsAtTick;
    this.decks = undefined;
    if (snap.decks) {
      const ids = new Map(this.buying.purchaseHistory.filter(h => h.itemId === "boombox").map(h => [h.tick, h.uid]));
      this.decks = { focus: ids.get(snap.decks.focus)!,
        doors: snap.decks.doors.map(({ boughtAt, ...door }) => ({ ...door, uid: ids.get(boughtAt)! })) };
    }
    this.recovery.hair.salBald = snap.hair.salBald;
    if (snap.hair.salSidesMask !== undefined) {
      this.recovery.hair.salSidesCut = true;
      this.recovery.hair.salSidesMask = snap.hair.salSidesMask;
    }
    if (snap.hair.donnieMulletMask !== undefined) {
      this.recovery.hair.donnieMulletCut = true;
      this.recovery.hair.donnieMulletMask = snap.hair.donnieMulletMask;
    }
    this.recovery.hair.donnieMustacheWhole = snap.hair.donnieMustacheWhole;

    return snap;
  }

  /** Reads where tonight's bought things are and whether the head sees them, from world.things and world.hands.head
   *  (the table's and the hands' slices; nothing is written). The rule of shop.maxLooseOfAKind then counts from that. */
  readWorld(world: Readonly<World>, pendingPickups?: ReadonlyMap<string, number>): void {
    this.roomThings = Array.isArray(world.things?.list) ? world.things.list : null;
    this.roomHead = world.hands?.head ?? null;
    readLooseFromWorld(this.buying, world.things?.list, world.hands?.head);
    if (this.decks?.focus && this.recovery.room.boomboxPlaying && !this.canUseDeck(this.decks.focus)) this.finishTape();
    // B11105: this only nominates coins. The table rechecks after both grips with the next head pose.
    this.excessQuarters = madeToRetire(this.roomThings, this.roomHead, "quarter", this.config.shop.maxLooseOfAKind, pendingPickups);
    // A burning flare that has left the room is gone (kit/13-SHOP.md, section 5: "A bought thing that leaves the
    // room's reach is gone"): it lights nothing from then on. Its smoke clears as after any flare.
    const lit = this.recovery.room.flareLitUntilTick;
    const burning = this.flareShown;
    if (lit !== null && burning && burning.thing !== null && Array.isArray(world.things?.list)) {
      const t = world.things.list.find((x) => x && x.id === (this.flareStruckThing ?? burning.thing));
      if (t && t.where === "away") this.recovery.room.flareLitUntilTick = null;
    }
  }

  /** Says which flare the next strike is of: the id in world.things of the one in the hand. */
  flareInHand(thingId: string | null): void {
    this.flareStruckThing = typeof thingId === "string" && thingId ? thingId : null;
  }

  /** Mirrors current shop slice (including temper, vinceDodging, boomboxPlaying, spends) and new sound hooks onto World.
   *  Strictly writes only `world.shop` and `world.sound` (via `addSound`), never `world.men` (CONTRACT.md:18,23). */
  /**
   * Writes the shop's slice of the world. B2078 (4): a part of the slice is kept, the same object, while it says
   * what the engine says, and is made anew, whole, on the tick it says something else (`keptRecord`, `keptRows`).
   * No part the world has handed out is written into. On a tick on which nothing of the shop's has changed this
   * makes no array and no object (tests/shop.syncworld-alloc.test.ts).
   */
  syncWorld(world: World, fromSoundIndex = 0, playback?: (world: World, hook: ShopSoundHook, speed?: number) => { take: number; gain: number } | undefined): number {
    const shop = world.shop;
    this.retireSingles(world);
    // Use the same clock as addSound. Keep a snapshot for each burning order, not just the most recent sound.
    if (this.litStrings.length) {
      this.burningStrings = [...this.burningStrings, ...this.litStrings.map(s => ({ ...s, since: world.tick }))];
      this.litStrings.length = 0;
    }
    if (this.burningStrings.length) {
      const lifetime = Math.ceil((USES_LOOK.stringSeconds + USES_LOOK.popPuffSeconds + 1) * this.config.clock.tickHz);
      for (const s of this.burningStrings) {
        if (world.tick - s.since < lifetime) continue;
        const t = world.things.list.find(t => t.id === s.thing);
        // Let the table take the spent string when no hand holds it. If picked up between ticks, try on release.
        if (inTheRoom(t)) {
          if (t.heldBy === null && !this.dartsAsk.includes(s.thing)) this.dartsAsk.push(s.thing);
        } else this.burningStrings = this.burningStrings.filter(row => row !== s);
      }
    }
    // An explicit empty list after cleanup/reset prevents the previous sound from relighting a spent string.
    if (this.burningStrings.length || shop.burningStrings !== undefined) shop.burningStrings = this.burningStrings;
    shop.cardOpen = this.menu.open;
    const card = this.nowCard;
    card.view = this.menu.view;
    card.category = this.menu.category;
    card.selected = this.menu.selectedItemId;
    card.hovered = this.menu.hoveredItemId ?? null;
    card.focus = this.menu.detailFocus ?? null;
    card.dollars = this.availableDollars;
    shop.card = keptRecord(card, shop.card);
    const history = this.buying.purchaseHistory;
    for (let i = 0; i < history.length; i++) {
      const row = rowAt(this.nowBought, i, blankOrder);
      row.uid = history[i].uid;
      row.item = history[i].itemId;
      row.tick = history[i].tick;
    }
    shop.bought = keptRows(this.nowBought, history.length, shop.bought);
    // One pass of the queue, in its order: the orders not yet begun, what the shop holds (B1379, 1: the prices
    // taken for things not yet handed over; a delivered order has left the queue and the night's end empties it),
    // and the first order Sal is serving.
    const queue = this.buying.queue;
    let orders = 0;
    let held = 0;
    let serving: PendingServe | null = null;
    let priceDue: string | null = null;
    for (let i = 0; i < queue.length; i++) {
      const o = queue[i];
      // An order whose price his hand has yet to take (B9264) is an order still (B9321): ordered, paid, not yet
      // reached for. It is said in `orders`, so the plate a drawing reads from the world (plate.ts, plateFromWorld)
      // says ORDERED as the engine's own does, from the press to the tick the thing is the player's.
      // So is one whose price is asked of the game on this tick (B9325): no serve is said before the money is
      // away, so his body begins no serve it must leave for the take one step later.
      if (o.phase === "taking_payment" && o.priceDueSince !== undefined && priceDue === null) priceDue = o.uid;
      if (o.phase === "queued" || o.phase === "waiting" || o.phase === "taking_payment") {
        const row = rowAt(this.nowOrders, orders++, blankOrder);
        row.uid = o.uid;
        row.item = o.itemId;
        row.tick = o.orderedAtTick;
      }
      if (o.paid && o.phase !== "delivered") {
        const row = rowAt(this.nowHeld, held++, blankHeld);
        row.uid = o.uid;
        row.item = o.itemId;
        row.stacks = o.paidStacks;
      }
      // An order whose price his hand has yet to take is no serve (B9264): paid, in `held` and in `orders`, not in
      // `serve` (the dealer takes no price in a serve). The table reads `priceDue`, below (src/scenes/table/owed.ts).
      // The serve is the reach and the slide alone (B9325): `serve.phase` is never "taking_payment".
      if (serving === null && (o.phase === "reaching_under" || o.phase === "sliding")) serving = o;
    }
    shop.orders = keptRows(this.nowOrders, orders, shop.orders);
    // The order whose price lies for his hand before its reach (B9264): the table gives that price its aim at once.
    // Written only while there is one, so that a world with none is the world it was, key for key.
    const slice = shop as { priceDue?: string };
    if (priceDue !== null) slice.priceDue = priceDue;
    else if (slice.priceDue !== undefined) delete slice.priceDue;
    // The launched rocket is looked for here, before this tick's `gone` is written (the lead's B4028 (2), ONE
    // SOURCE OF TRUTH): on the step the shop first says the launch it names the rocket's order gone, by the word
    // the table already reads (world.shop.gone; src/scenes/table/bought.ts sets a thing that is in no hand
    // away). From then the rocket is no thing of the table's: no hand can take it, and it is drawn by the shop's
    // word alone (src/shop/rocket.ts, placeRocketInList). A rocket that is in a hand at the launch is left there
    // by the table's rule for `gone`; for that one the shop says a second word on the same step,
    // world.shop.usedUp: the ids of the things this step's `gone` takes even from a hand (the table reads it in
    // stepBought, its builder's cd132732). Said on that one step and absent on every other.
    let usedUp: string | null = null;
    const launched = this.recovery.room.rocketLaunchedAtTick;
    if (launched === null) {
      this.rocketShown = null;
      this.rocketLookedTick = null;
    } else if (this.rocketLookedTick !== launched) {
      this.rocketLookedTick = launched;
      this.rocketShown = null;
      // Which rocket: the one the launch named (the thing the hand held to the flame; B6023 (3)), kept for this
      // one look; with no name, the newest one bought tonight.
      let uid = this.rocketNamed?.id ?? null;
      const mounted = this.rocketNamed?.mounted === true;
      this.rocketNamed = null;
      if (uid === null) for (const h of this.buying.purchaseHistory) if (h.itemId === "bottle_rocket") uid = h.uid;
      const things = world.things?.list;
      if (uid !== null && Array.isArray(things)) {
        for (const t of things) {
          if (t.id !== uid || t.where === "away") continue;
          this.rocketShown = { thing: uid, ...(mounted ? { mounted: true } : {}), since: launched, until: launched + secondsToTicks(ROCKET_FLIGHT.seconds, this.config), from: { p: [t.p[0], t.p[1], t.p[2]], q: [t.q[0], t.q[1], t.q[2], t.q[3]] } };
        }
        if (this.rocketShown !== null) {
          this.gone.push(uid);
          usedUp = uid;
          // A rocket launched out of a hand leaves the hand and the table on this same step (the lead's B9158 and
          // B9184): the shop steps after both, so it calls the hands' own let-go (src/hands/release.ts) and the
          // table's own taking away (src/scenes/table/bought.ts) here, for this one thing and only where a hand
          // holds it. The words above are said as before; the table's step after finds the thing away.
          for (const t of things) {
            if (t.id !== uid || t.where === "away") continue;
            let held = t.heldBy !== null;
            for (const side of HAND_SIDES) {
              const st = world.hands?.[side];
              const m = world.hands?.more?.[side];
              if (!st || !m || st.holds !== uid) continue;
              releaseHold(st, m, world.tick);
              held = true;
            }
            if (held) takeAway(t);
          }
        }
      }
    }
    shop.gone = keptEmpty(this.gone, shop.gone);
    // A hand can catch a slide on the very tick Leave refunds it. The table
    // respects that grip when it reads the one-tick gone. After the table
    // steps, finish only that refund on release, without repeating gone.
    if (this.givenBack.length && (world.game?.over || world.game?.view?.nightOver)) {
      for (const refund of this.givenBack) {
        if (refund.phase !== "sliding" || refund.tick >= this.tick || history.some(h => h.uid === refund.uid)) continue;
        for (const t of world.things?.list ?? []) {
          if (!inTheRoom(t) || t.data?.bought !== refund.uid || t.data.broken === true || t.heldBy !== null) continue;
          if (HAND_SIDES.some(side => world.hands?.[side]?.holds === t.id)) continue;
          takeAway(t);
        }
      }
    }
    // An actual use or catch wins over cleanup, whichever request arrived first.
    const retire = this.excessQuarters?.length
      ? this.excessQuarters.filter(id => id !== usedUp && !this.dartsAsk.includes(id))
      : null;
    this.excessQuarters = null;
    if (retire?.length) {
      shop.retireQuarters = retire;
      this.dartsAsk.push(...retire);
    } else if (shop.retireQuarters !== undefined) delete shop.retireQuarters;
    if (usedUp !== null || this.dartsAsk.length > 0) shop.usedUp = usedUp !== null ? [usedUp, ...this.dartsAsk] : [...this.dartsAsk];
    else if (shop.usedUp !== undefined) delete shop.usedUp;
    this.dartsAsk.length = 0;
    // The balls given back (src/shop/ballback.ts): said on this one step and absent on every other, as `usedUp` is;
    // the balls the men have: kept while one is held.
    const withBalls = shop as typeof shop & { back?: BallBack[]; ballHeld?: BallHeld[] };
    if (this.ballsBack.length > 0) {
      withBalls.back = [...this.ballsBack];
      this.ballsBack.length = 0;
    } else if (withBalls.back !== undefined) delete withBalls.back;
    if (this.ballsHeld !== null) {
      if (this.ballsHeld.length > 0) withBalls.ballHeld = this.ballsHeld;
      else if (withBalls.ballHeld !== undefined) delete withBalls.ballHeld;
      this.ballsHeld = null;
    }
    // What Vince took on this step and what he keeps (src/shop/vincekeeps.ts), the bangs that kick (src/shop/jolt.ts)
    // and the player's cigar (src/shop/cigar.ts). `taken` and `jolt` stand for this one step; `kept` and `cigar`
    // while there is one. `taken` and `kept` are no fields of ShopSlice (the engine's owner's file).
    const withKept = shop as typeof shop & { taken?: string[]; kept?: VinceKept[] };
    if (this.takenNow.length > 0) withKept.taken = this.takenNow.splice(0, this.takenNow.length);
    else if (withKept.taken !== undefined) delete withKept.taken;
    if (this.keptNow !== null) {
      if (this.keptNow.length > 0) withKept.kept = this.keptNow;
      else if (withKept.kept !== undefined) delete withKept.kept;
      this.keptNow = null;
    }
    {
      // The darts the men hold: a row's values never change while it stands, so the ids say whether the list has.
      let ids = "";
      for (let i = 0; i < this.dartsHeld.length; i++) ids += `${this.dartsHeld[i]!.id}@${this.dartsHeld[i]!.since};`;
      if (ids !== this.dartsHeldSaid) {
        const withDarts = shop as unknown as { dartHeld?: DartHeld[] };
        if (this.dartsHeld.length > 0) withDarts.dartHeld = this.dartsHeld.map((r) => ({ ...r, from: [r.from[0], r.from[1], r.from[2]] as Vec3, q: [r.q[0], r.q[1], r.q[2], r.q[3]] as DartHeld["q"] }));
        else delete withDarts.dartHeld;
        this.dartsHeldSaid = ids;
      }
    }
    if (this.printsOutChanged) {
      const withPrints = shop as typeof shop & { printOut?: PrintOut[] };
      if (this.printsOut.length > 0) withPrints.printOut = this.printsOut.map((r) => ({ ...r }));
      else if (withPrints.printOut !== undefined) delete withPrints.printOut;
      this.printsOutChanged = false;
    }
    for (const r of this.returns) {
      const at = returnAt(world, r.how, this.config, r.at);
      if (at === r.at) continue;
      r.at = at;
      this.returnsChanged = true;
    }
    if (this.returnsChanged) {
      const withReturns = shop as typeof shop & { returns?: ShopReturn[] };
      if (this.returns.length > 0) withReturns.returns = this.returns.map((r) => ({ man: r.man, how: r.how, at: [r.at![0], r.at![1], r.at![2]], since: r.since, impactTick: r.impactTick }));
      else if (withReturns.returns !== undefined) delete withReturns.returns;
      this.returnsChanged = false;
    }
    if (this.joltsNow.length > 0) shop.jolt = this.joltsNow.splice(0, this.joltsNow.length);
    else if (shop.jolt !== undefined) delete shop.jolt;
    if (this.vinceDodgedNow !== null) {
      shop.vinceDodged = this.vinceDodgedNow;
      this.vinceDodgedNow = null;
    } else if (shop.vinceDodged !== undefined) delete shop.vinceDodged;
    if (this.cigarNow !== undefined) {
      if (this.cigarNow === null) {
        if (shop.cigar !== undefined) delete shop.cigar;
      } else {
        const was = shop.cigar;
        const now = this.cigarNow;
        if (!was || was.thing !== now.thing || was.cut !== now.cut || was.lit !== now.lit || was.litTick !== now.litTick || was.drawTick !== now.drawTick) shop.cigar = now;
      }
      this.cigarNow = undefined;
    }
    if (this.activities.length > 0) {
      const happened = world.things?.happened;
      if (Array.isArray(happened)) for (const a of this.activities) happened.push({ what: "activity", cue: a.cue, id: a.id, at: a.at, speed: 0, on: "You" });
      this.activities.length = 0;
    }
    // The eighteen set out (src/shop/showrows.ts): `show` for the table on this one step, `shown` kept for the drawer.
    // Neither is a field of ShopSlice.
    const withShow = shop as typeof shop & { show?: ShowFeed; shown?: ShownThing[] };
    if (this.showAsk !== null) {
      withShow.show = this.showAsk.feed;
      withShow.shown = this.showAsk.things;
      this.showAsk = null;
    } else if (withShow.show !== undefined) delete withShow.show;
    // The darts that stuck (src/shop/stuck.ts): kept in the world for the night, the oldest going past its STICK.most.
    // Absent until one sticks. Not a field of ShopSlice (the engine's owner's file), as `usedUp` is not.
    if (this.dartsNew.length > 0) {
      const withStuck = shop as typeof shop & { stuck?: StuckDart[] };
      withStuck.stuck = [...(withStuck.stuck ?? []), ...this.dartsNew].slice(-this.dartsMost);
      this.dartsNew.length = 0;
    }
    shop.held = keptRows(this.nowHeld, held, shop.held);
    // The orders the guard dropped, each kept while its thing's plate says TABLE'S FULL (B930, 3; src/shop/plate.ts).
    this.plateTicks = secondsToTicks(SHOP_FULL_PLATE_SECONDS, this.config);
    this.plateRows = this.nowFull;
    this.plateCount = 0;
    if (this.fullAt.size > 0) this.fullAt.forEach(this.plateRow);
    shop.full = keptRows(this.nowFull, this.plateCount, shop.full);
    // The orders that left for want of dollars, each kept while its thing's plate says NO MONEY (B1537, 3).
    this.plateRows = this.nowShort;
    this.plateCount = 0;
    if (this.shortAt.size > 0) this.shortAt.forEach(this.plateRow);
    shop.short = keptRows(this.nowShort, this.plateCount, shop.short);
    shop.takeOff = this.takeOff.field ? keptRecord(this.takeOff.field, shop.takeOff) : null;
    shop.made = keptEmpty(this.made, shop.made);
    const temper = this.nowTemper;
    temper.Sal = this.temper.temper.Sal;
    temper.Vince = this.temper.temper.Vince;
    temper.Donnie = this.temper.temper.Donnie;
    shop.temper = keptRecord(temper, shop.temper);
    // The map is copied on change; its individual causes are frozen at the point of acceptance.
    const warnings = this.temper.ownWarning;
    if (warnings.Sal || warnings.Vince || warnings.Donnie) shop.ownWarning = keptRecord(warnings, shop.ownWarning);
    else if (shop.ownWarning) delete shop.ownWarning;
    shop.vinceDodging = this.temper.vinceDodgingThisHand;
    shop.boomboxPlaying = this.recovery.room.boomboxPlaying;
    if (this.decks) (shop as DeckShop).decks = this.decks;
    else delete (shop as DeckShop).decks;
    shop.tapeDoorOpen = this.recovery.room.tapeDoorOpen;
    shop.tapeDoorMovedAtTick = this.recovery.room.tapeDoorMovedAtTick;
    shop.tapeDoorOpenAtMove = this.recovery.room.tapeDoorOpenAtMove;
    const litUntil = this.recovery.room.flareLitUntilTick;
    if (litUntil !== null && litUntil > this.tick) {
      // Struck again while it burns, it only burns longer.
      const shown = this.flareShown;
      const burning = shown !== null && this.tick < shown.until;
      // Which flare: the one a hand struck, or (a strike that names none) the newest one bought tonight.
      let thing: string | null = shown !== null && burning ? shown.thing : null;
      if (this.flareStruckThing !== null) thing = this.flareStruckThing;
      else if (thing === null) for (const h of this.buying.purchaseHistory) if (h.itemId === "flare") thing = h.uid;
      const since = shown !== null && burning ? shown.since : litUntil - secondsToTicks(this.config.shop.flareBurnSeconds, this.config);
      // The engine's own flare too is made anew only when it says something else.
      if (shown === null || shown.since !== since || shown.until !== litUntil || shown.thing !== thing) this.flareShown = { since, until: litUntil, thing };
    } else if (this.flareShown && this.tick < this.flareShown.until) {
      // Put out before its time (the extinguisher, a new night).
      this.flareShown = { ...this.flareShown, until: this.tick };
    }
    this.flareStruckThing = null;
    if (this.flareShown && this.tick >= this.flareShown.until + secondsToTicks(FLARE_SMOKE_CLEAR_SECONDS, this.config)) this.flareShown = null;
    shop.flare = this.flareShown ? keptRecord(this.flareShown, shop.flare) : null;
    // Only the targeted fire changes Sal's mechanical soot base. His
    // delayed line may extend the drawn mark, but cannot reheat the cigar.
    const soot = this.recovery.men.Sal.sootyUntilTick;
    const fresh = soot !== null && soot !== this.marksHeld.Sal.soot.base;
    const emberAt = fresh ? soot - secondsToTicks(this.config.shop.sootFadeSeconds, this.config) : shop.salEmberAt;
    const outBefore = emberAt !== undefined && salDoused(shop.marks.Sal, shop.blast, emberAt);
    const mark = this.nowMark;
    for (let i = 0; i < MEN_MARKED.length; i++) {
      const man = MEN_MARKED[i];
      const m = this.recovery.men[man];
      const held = this.marksHeld[man];
      const speaking = world.talk?.speaking ?? NO_LINES;
      // A spray lands during Vince's dodge but raises no reply. The temper
      // reserves G4.m15 on every accepted first blast BEFORE dispatch, even
      // when the voice must wait. A silent re-entry makes no new reservation.
      const silentFrost = man === "Vince" && this.temper.vinceDodgingThisHand &&
        this.temper.lastEventTick.has("use.extinguisher.blast.vince") &&
        !this.temper.spokenMomentsTonight.has(MARK_MOMENTS.frost.Vince);
      mark.frostUntil = markHeldStep(held.frost, "frost", man, m.frostedUntilTick, this.tick,
        secondsToTicks(this.config.shop.frostThawSeconds, this.config), speaking, this.markLinesSaid, silentFrost);
      mark.sootUntil = markHeldStep(held.soot, "soot", man, m.sootyUntilTick, this.tick, secondsToTicks(this.config.shop.sootFadeSeconds, this.config), speaking, this.markLinesSaid);
      mark.wetUntil = m.wetUntilTick;
      shop.marks[man] = keptRecord(mark, shop.marks[man]);
    }
    const hair = this.recovery.hair;
    const nowHair = this.nowHair;
    nowHair.salBald = hair.salBald;
    nowHair.salSidesCut = hair.salSidesCut;
    if (hair.salSidesMask !== undefined) nowHair.salSidesMask = hair.salSidesMask;
    else if (nowHair.salSidesMask !== undefined) delete nowHair.salSidesMask;
    nowHair.salNewHairCut = hair.salNewHairCut;
    if (hair.salNewHairMask !== undefined) nowHair.salNewHairMask = hair.salNewHairMask;
    else if (nowHair.salNewHairMask !== undefined) delete nowHair.salNewHairMask;
    nowHair.donnieMulletCut = hair.donnieMulletCut;
    if (hair.donnieMulletMask !== undefined) nowHair.donnieMulletMask = hair.donnieMulletMask;
    else if (nowHair.donnieMulletMask !== undefined) delete nowHair.donnieMulletMask;
    nowHair.donnieMustacheWhole = hair.donnieMustacheWhole;
    nowHair.vinceHairCut = hair.vinceHairCut;
    if (hair.vinceHairMask !== undefined) nowHair.vinceHairMask = hair.vinceHairMask;
    else if (nowHair.vinceHairMask !== undefined) delete nowHair.vinceHairMask;
    shop.hair = keptRecord(nowHair, shop.hair);
    shop.lighterLit = this.recovery.room.lighterLit;
    // Keep long squeezes drawable after their play row leaves the renderer's bounded lookback.
    const { sprayStreamSince: since, sprayStreamThing: thing } = this.recovery.room;
    if (since === null || this.heldOver.some(h => h.key === SPRAY_STREAM_KEY)) delete shop.sprayStream;
    else if (shop.sprayStream?.since !== since || shop.sprayStream.thing !== thing) shop.sprayStream = { since, thing };
    if (this.recovery.room.extinguisherBlasting) {
      if (!this.blastShown || this.blastShown.until !== null) this.blastShown = { since: this.tick, until: null };
    } else if (this.blastShown && this.blastShown.until === null) {
      this.blastShown = { since: this.blastShown.since, until: this.tick };
    }
    if (this.blastShown && this.blastShown.until !== null && this.tick >= this.blastShown.until + secondsToTicks(BLAST_CLOUD_CLEAR_SECONDS, this.config)) this.blastShown = null;
    shop.blast = this.blastShown ? keptRecord(this.blastShown, shop.blast) : null;
    if (emberAt !== undefined) {
      if (soot === null || outBefore || salDoused(shop.marks.Sal, shop.blast, this.tick) ||
          this.tick >= emberAt + secondsToTicks(USES_LOOK.fireSeconds, this.config))
        delete shop.salEmberAt;
      else shop.salEmberAt = emberAt;
    }
    shop.flashTick = this.recovery.room.lastCameraFlashTick;
    shop.bangTick = this.recovery.room.startledAtTick;
    // The launched rocket (src/shop/rocket.ts, the lead's B3662 (2)): said on the tick of the launch, kept for
    // the night. Which rocket: the newest one bought tonight, where it is in world.things on that tick (looked
    // for above, where `gone` is written). Not yet a field of ShopSlice (the engine's owner's file): absent from
    // the slice until a rocket is lit.
    const withRocket = shop as typeof shop & { rocket?: ShopRocket | null };
    const shownRocket = this.rocketShown;
    if (shownRocket === null) {
      if (withRocket.rocket !== undefined) delete withRocket.rocket;
    } else if (!withRocket.rocket || withRocket.rocket.since !== shownRocket.since || withRocket.rocket.thing !== shownRocket.thing) {
      withRocket.rocket = { ...shownRocket, from: { p: [shownRocket.from.p[0], shownRocket.from.p[1], shownRocket.from.p[2]], q: [shownRocket.from.q[0], shownRocket.from.q[1], shownRocket.from.q[2], shownRocket.from.q[3]] } };
    }
    const prints = this.recovery.room.prints;
    for (let i = 0; i < prints.length; i++) {
      const row = rowAt(this.nowPrints, i, blankPrint);
      row.id = prints[i].id;
      row.tick = prints[i].tick;
      row.developedAt = prints[i].developedAtTick;
      row.subject = prints[i].subject;
    }
    shop.prints = keptRows(this.nowPrints, prints.length, shop.prints);
    if (serving !== null) {
      const serve = this.nowServe;
      serve.uid = serving.uid;
      serve.item = serving.itemId;
      serve.phase = serving.phase as ShopServe["phase"];
      serve.since = serving.phaseSinceTick;
      shop.serve = keptRecord(serve, shop.serve);
    } else {
      shop.serve = null;
    }
    shop.spends = keptEmpty(this.pendingSpends, shop.spends);
    for (let i = fromSoundIndex; i < this.sounds.length; i++) {
      const s = this.sounds[i];
      // The strike starts at the very same flare as the light. Keep the burn's moving source for the
      // player, including a resumed loop. A named spray keeps its exact can even on a one-shot or a stop.
      const flare = (s.id === "flare.burn" || s.id === "flare.strike") && shop.flare?.thing;
      const atFlare = flare && world.things.list.some(t => t.id === flare && t.kind === "flare")
        ? THING_SOURCE + flare : null;
      // A floor dart can move after impact in the same tick. Never follow it or replace its "floor" source.
      const impact = this.dartImpact.get(s) ?? impactAt(s);
      const heard = this.noiseThing.get(s);
      const one = heard && world.things.list.find(t => t.id === heard);
      const atNoise = one && one.kind === s.source && one.where !== "away" && isFiniteVec3(one.p)
        ? THING_SOURCE + one.id : null;
      const placement = resolveSoundPlacement(atFlare ?? atNoise ?? s.source, world, this.config);
      let at = impact ? clampInRoom(impact, placement.at) : placement.at;
      // The launch retired this particular rocket. Another order, even one already away,
      // can be first in the list. Keep the two one-shots at the flight's original pose.
      if ((s.id === "rocket.launch" || s.id === "rocket.skitter") &&
          shownRocket && shownRocket.since === s.tick && isFiniteVec3(shownRocket.from.p)) {
        at = clampInRoom(shownRocket.from.p, at);
      }
      const pat = s.id === "hit.pat" && patContact(s);
      if (pat) at = clampInRoom(pat.at, at);
      // Both tonic one-shots belong on the scalp. The shop steps after the men:
      // snapshot this tick's drawn centre (not next), keeping the seat on a missing or zero pose.
      if ((s.id === "tonic.splash" || s.id === "tonic.grow") &&
          (s.source === "Sal" || s.source === "Donnie" || s.source === "Vince")) {
        const p = world.men?.[s.source]?.headDrawn?.p;
        if (isFiniteVec3(p) && p[1] > 0) at = clampInRoom(p, at);
      }
      const namedSource = (s.id === "camera.print" || s.id === "spray.burst" || s.id === "spray.stream" || s.id === "fire.ball" ||
        s.id.startsWith("ext.") || s.id.startsWith("tape.") || s.key === "boombox.tape") &&
        s.source?.startsWith(THING_SOURCE) ? s.source : null;
      addSound(world, {
        id: s.id,
        ...playback?.(world, s, this.noiseSpeed.get(s)),
        source: atFlare && s.id === "flare.burn" ? atFlare : namedSource ?? placement.source,
        ...(at ? { at } : {}),
        ...(s.kind ? { kind: s.kind } : {}),
        ...(s.action ? { action: s.action } : {}),
        ...(s.key ? { key: s.key } : {}),
        ...(s.loop ? { loop: true } : {}),
        // A stop row says its fade (the lead's B3593 (2), B3605 (3)): the sound's own, as its `quiet` writes it
        // (src/sound/log.ts), so that the log says what plays. Before, every stop row of the shop held fadeTicks 0
        // and the player ended the voice in 0 s.
        ...(s.action === "stop" ? { fadeTicks: this.stopFadeTicks() } : {}),
      });
      if (this.cueTrace) this.observeDeckHook(s, world);
    }
    if (this.cueTrace) this.settleDeckCues(world);
    return this.sounds.length;
  }

  // ---- Internal helpers ----

  /** One tick of the take-off, before the serve's step of the same tick (src/shop/takeoff.ts). */
  private stepTheTakeOff(gate: ServeGate): void {
    const q = this.buying.queue;
    const next = q.find((o) => o.phase === "queued" || o.phase === "waiting") ?? null;
    const running = this.takeOff.field;
    // Before Sal commits his hand, leave enough for the player's possible call and raises.
    // Unlike the called ante this must NOT take the price early: the bet comes first. A
    // paid order needs no second price, and a free place needs no take-off (B9940).
    const unpaid = next !== null && !next.paid;
    const free = unpaid ? nonPotDollars(this.spendable(), this.config) : 0;
    const afterBet = free - Math.max(0, gate.clearingBetDollars ?? 0);
    // The cap is asked only on a tick a thing could be named: the order has waited and nothing else stops it.
    const asks = !running && this.mayTakeOff !== null && next !== null && next.phase === "waiting" && this.tick - next.phaseSinceTick >= TAKE_OFF.waitTicks;
    const did = stepTakeOff<Thing>(this.takeOff, {
      tick: this.tick,
      first: next ? { orderId: next.orderId, orderedAtTick: next.orderedAtTick, behindTicks: next.behindTicks, waiting: next.phase === "waiting", waitingSinceTick: next.phaseSinceTick } : null,
      cap: asks && next ? this.capOf(next.itemId) : { waits: false },
      capWithout: (gone) => (next && this.roomThings ? this.capOn(this.roomThings.filter((t) => !gone.includes(t)), next.itemId) : { waits: false }),
      serveRuns: q.some((o) => o.phase === "taking_payment" || o.phase === "reaching_under" || o.phase === "sliding"),
      covered: !unpaid || afterBet - Math.max(0, gate.anteOwedDollars ?? 0) >= next.paidDollars,
      coveredButForAnte: unpaid && afterBet >= next.paidDollars,
      gateOpen: !gate.level1TalkActive && !gate.salDealing && !gate.dealImminent && !gate.nightOver,
      dealing: gate.salDealing,
      limitTicks: secondsToTicks(SHOP_WAIT_LIMIT_SECONDS, this.config),
      list: this.roomThings,
      mayTakeOff: this.mayTakeOff,
      // B1470 (2a): asked only while a thing is named for this order and Sal has not touched it.
      roomWithoutIt: running !== null && next !== null && next.orderId === this.takeOff.forOrder && this.tick - running.since < TAKE_OFF.touchTicks && !this.capOf(next.itemId).waits,
    });
    // The price before the room (takeoff.ts, "price"): said to the serve's step of this tick, not logged.
    this.priceBeforeRoomFor = did === "price" && next ? next.orderId : null;
    if (did !== "none" && did !== "runs" && did !== "price") this.takeOffLog.push({ tick: this.tick, did, thing: (running ?? this.takeOff.field)?.thing ?? null, orderId: next?.orderId ?? null });
  }

  private recordMenuResult(res: HouseCardActionResult): void {
    const tick = this.ensureValidTick();
    for (const id of res.sounds) {
      this.sounds.push({ id, tick, source: "house_card" });
    }
    for (const eventName of res.events) {
      this.recordShopEvent(eventName);
    }
  }

  /**
   * `anOrderLeaves`: the event is the serve's, for an order that leaves the line unserved. A `buy.short` of a press
   * on a struck Buy is raised at most once in `talk.betweenCausesSeconds`; an order's is raised always, one for each
   * order (the lead's B1094, 2). MEASURED before this on seed 2's night, the head looking round: a lighter left the
   * line on tick 17,502 with the player's dollars at 0 and no event, because a press on a struck Buy had raised
   * `buy.short` 72 ticks before (tick 17,430; the gap is 90 ticks).
   */
  private recordShopEvent(eventName: string, anOrderLeaves = false, answerTo?: RaisedShopEvent["answerTo"]): RaisedShopEvent | null {
    const tick = this.ensureValidTick();
    if (eventName === "buy.short") {
      const debounceTicks = secondsToTicks(this.config.talk.betweenCausesSeconds, this.config);
      if (!anOrderLeaves && this.lastBuyShortTick !== null && tick - this.lastBuyShortTick < debounceTicks) {
        return null;
      }
      this.lastBuyShortTick = tick;
    }
    const row = typeof eventName === "string" ? SHOP_EVENT_BY_NAME.get(eventName) : undefined;
    if (!row) return null;
    const entry: RaisedShopEvent = {
      ...(answerTo ? { answerTo } : {}),
      event: row.event,
      tick,
      man: (row.man as ManName | null) ?? null,
      moment: row.moment,
      temperDelta: row.temper,
    };
    this.raisedEvents.push(entry);
    return entry;
  }

  /** The original use has already been counted. Emit only its physical consequences. */
  beginAnswer(step: LastStep): AnswerBackAct {
    // B8563: where the wallet is the game's view, the fine is worked out on a copy (rolls broken and change as
    // ever) and asked of the game; the wallet stays the view until the game has counted it. A second fine of the
    // same step is worked out on what the first left. A shop that stands alone takes it at once, as before.
    const wallet = this.walletMirrors ? { ...this.spendable() } : this.wallet;
    const { answerBack, spend } = answerLastStep(this.temper, wallet, step, this.config);
    this.performAnswer(answerBack);
    if (spend) {
      this.pendingSpends.push(spend);
      if (this.walletMirrors) this.afterAsked = wallet;
    }
    return answerBack;
  }

  finishAnswer(step: LastStep): void {
    this.recordShopEvent(answeredEvent(this.temper, step.man), false, { event: step.event, tick: step.tick });
  }

  private performAnswer(act: AnswerBackAct) {
    const how = act.kind === "donnie_return_slap" ? "slap" : act.kind === "donnie_return_pat" ? "pat" : null;
    if (how !== null) {
      const since = this.ensureValidTick();
      this.returns.push({ man: "Donnie", how, at: null, since, impactTick: since + RETURNS.impactTicks });
      this.returnsChanged = true;
    } else if (act.kind === "vince_take_item") {
      const loose = act.itemUid !== CUTTER && this.buying.looseItems.find(l => l.uid === act.itemUid);
      if (loose) loose.confiscatedByVince = true;
      if ((loose || act.itemUid === CUTTER) && !this.vinceTook.includes(act.itemUid)) this.vinceTook.push(act.itemUid);
    }
    return how;
  }

  private resolveEffectEvents(effect: ActionEffect): TemperResolution[] {
    const resolutions: TemperResolution[] = [];
    for (const item of effect.events) {
      const res = resolveTemperEvent(
        this.temper,
        this.wallet,
        item.event,
        this.tick,
        {
          heldItem: item.heldItem,
          momentNeedsTrue: item.momentNeedsTrue,
          deferAnswer: this.deferAnswer,
        },
        this.config,
      );
      resolutions.push(res);
      // One of the talk's own names (catalog.ts, TABLE_NAMES_THE_SHOP_RAISES): no row of script/shop_events.json,
      // so the temper answered it with nothing. It is raised as it is, for the giver to hand to the game.
      const tableName = TABLE_NAMES_THE_SHOP_RAISES.get(item.event);
      if (tableName) {
        this.raisedEvents.push({ event: item.event, tick: this.ensureValidTick(), man: tableName.man, moment: null, temperDelta: 0 });
        continue;
      }
      if (!res.debounced) {
        // Donnie gives a bare hand back (src/shop/returns.ts): a row from this tick, the sound when it lands.
        const how = this.performAnswer(res.answerBack);
        for (const s of res.sounds) if (how === null || s.id !== RETURN_SOUND[how].id || s.source !== RETURN_SOUND[how].source) this.sounds.push(s);
        for (const ev of res.raisedEvents) {
          const row = this.recordShopEvent(ev);
          if (row && ev === "hands.pat.vince") carryPat(item, row);
        }
        if (res.spend) this.pendingSpends.push(res.spend);
      }
    }
    return resolutions;
  }
}

const vinceReachEventForHand = (action: HandOnManAction): string | null => {
  if (!action || typeof action !== "object" || action.man !== "Vince") return null;
  let event: string | null = null;
  switch (action.kind) {
    case "slap":
      event = "hands.slap.vince";
      break;
    case "fist":
      event = "hands.fist.vince";
      break;
    case "pat":
      event = "hands.pat.vince";
      break;
    case "hair_ruffle":
      event = "hands.hair.vince";
      break;
    case "cigar_cutter":
      event = "hands.cutter.vince";
      break;
    case "grab":
      if (action.thing === "toothpick") event = "hands.grab.toothpick.vince";
      else if (action.thing === "glass") event = "hands.grab.glass.vince";
      else if (action.thing === "cards") event = "hands.grab.cards.vince";
      else if (action.thing === "money") event = "hands.grab.money.vince";
      else if (action.thing === "jacket") event = "hands.jacket.vince";
      else event = "hands.pat.vince";
      break;
    default:
      event = null;
  }
  return event !== null && isReachTowardVince(event) ? event : null;
};

const vinceReachEventForItem = (action: ItemUseAction): string | null => {
  if (!action || typeof action !== "object") return null;
  let event: string | null = null;
  if (action.item === "lighter" && action.kind === "flame_at_man" && action.man === "Vince") {
    event = "use.lighter.flame.vince";
  } else if (action.item === "clippers" && action.kind === "cut" && action.man === "Vince") {
    event = action.zone === "hair" ? "use.clippers.hair.vince" : "use.clippers.skin.vince";
  }
  return event !== null && isReachTowardVince(event) ? event : null;
};

const DARTBOARD_AT: Vec3 = (() => {
  const found = roomPlaces.find((p) => p.id === "dartboard")?.at;
  return found ? [found[0], found[1], found[2]] : [-0.465, 1.75, roomShell.zBack + 0.015];
})();

const isFiniteVec3 = (v: readonly number[] | null | undefined): v is Vec3 =>
  Boolean(v && v.length === 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]));

const clampInRoom = (at: Vec3, fallback: Vec3): Vec3 => {
  const src = isFiniteVec3(at) ? at : fallback;
  return [
    Math.min(roomShell.xRight, Math.max(roomShell.xLeft, src[0])),
    Math.min(roomShell.ceiling, Math.max(0, src[1])),
    Math.min(roomShell.zOutside, Math.max(roomShell.zBack, src[2])),
  ];
};

/**
 * Resolves a shop sound's `source` into the `(source, at)` pair written into `world.sound.events`
 * for the sound player (`src/sound/player.ts`). Every shop sound resolves to finite, in-room
 * spatial coordinates:
 * - `"player.cheek"` -> right cheek (Donnie sits at `+x`) relative to `world.hands.head.p` (`kit/13-SHOP.md:105`).
 * - `"player.shoulder"` -> right shoulder relative to `world.hands.head.p` (`kit/13-SHOP.md:105`).
 * - `"seat:You"` -> felt directly in front of the player (`kit/13-SHOP.md:106`).
 * - `"dartboard"`, `"wall"`, `"floor"` -> corresponding room surface coordinates inside `roomShell`.
 * - Shop item sources (`"boombox"`, `"extinguisher"`, `"camera"`, etc.) -> live thing position if present,
 *   else the player's table spot (`seat:You`).
 */
export const resolveSoundPlacement = (
  source: string | undefined,
  world: Readonly<World>,
  c: ShowcaseConfig,
): { readonly source: string | null; readonly at: Vec3 } => {
  const tableFallback: Vec3 = [0, c.seat.tableHeightM, 0];
  const seatYou: Vec3 = clampInRoom(placeOf("seat:You", world, c) ?? tableFallback, tableFallback);

  if (source === RETURN_SOUND.slap.source || source === RETURN_SOUND.pat.source) {
    return { source: "head", at: returnAt(world, source === RETURN_SOUND.slap.source ? "slap" : "pat", c) };
  }
  if (source === "seat:You") {
    return { source: "seat:You", at: seatYou };
  }
  if (source === "house_card") {
    const card = world.things.list.find((t) => t.kind === "house_card");
    const raw: Vec3 = card && isFiniteVec3(card.p) ? [card.p[0], card.p[1], card.p[2]] : seatYou;
    return { source: "house_card", at: clampInRoom(raw, seatYou) };
  }
  if (source === "Sal" || source === "Vince" || source === "Donnie") {
    const at = placeOf(`seat:${source}`, world, c) ?? tableFallback;
    return { source, at: clampInRoom(at, tableFallback) };
  }
  if (source !== undefined && source.startsWith(THING_SOURCE)) {
    // One thing of the room by its id in world.things: the sound is where the thing is, under its kind's name.
    const one = world.things.list.find((t) => t.id === source.slice(THING_SOURCE.length));
    const raw: Vec3 = one && isFiniteVec3(one.p) ? [one.p[0], one.p[1], one.p[2]] : tableFallback;
    return { source: one ? one.kind : null, at: clampInRoom(raw, tableFallback) };
  }
  if (source === "dartboard") {
    return { source: "dartboard", at: clampInRoom([DARTBOARD_AT[0], DARTBOARD_AT[1], DARTBOARD_AT[2]], tableFallback) };
  }
  if (source === "wall") {
    return { source: "wall", at: clampInRoom([0, 1.4, roomShell.zBack + 0.02], tableFallback) };
  }
  if (source === "floor") {
    return { source: "floor", at: clampInRoom([0, 0.02, 0.3], tableFallback) };
  }
  if (source && SHOP_ITEM_BY_ID.has(source as ShopItemId)) {
    const live = world.things.list.find((t) => t.kind === source);
    const raw: Vec3 = live && isFiniteVec3(live.p) ? [live.p[0], live.p[1], live.p[2]] : seatYou;
    return { source, at: clampInRoom(raw, seatYou) };
  }
  const resolvedSource = source ?? null;
  const placed = resolvedSource ? placeOf(resolvedSource, world, c) : null;
  return { source: resolvedSource, at: clampInRoom(placed ?? tableFallback, tableFallback) };
};

export const createShopEngine = (options: ShopEngineOptions = {}): ShopEngine =>
  new ShopEngine(options);
