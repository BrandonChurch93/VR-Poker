// Actions and physics/state rules for all 18 shop items and hands-on-men interactions
// (kit/13-SHOP.md, sections 5 & 6; kit/addenda/001-shop-lines.md, section 4).
import { config, type ShowcaseConfig } from "../core/config";
import { isVinceMiss } from "../core/dart-miss";
import type { ManName } from "../game/events";
import { doorShare } from "./boomdoor";
import { isManName, manKey, secondsToTicks, type ShopSoundHook } from "./catalog";
import { sanitizeTick } from "./memory";
import {
  applyFrost,
  applySoot,
  applyWet,
  registerDisplacedObject,
  type RecoveryState,
} from "./comeback";
import type { HeldItemContext } from "./temper";

export type GrabThing =
  | "cigar"
  | "toothpick"
  | "chain"
  | "glass"
  | "cards"
  | "money"
  | "jacket";

export type HandOnManAction =
  | { readonly kind: "slap"; readonly man: ManName }
  | { readonly kind: "fist"; readonly man: ManName }
  | { readonly kind: "pat"; readonly man: ManName }
  | { readonly kind: "head_pat"; readonly man: "Sal" }
  | { readonly kind: "hair_ruffle"; readonly man: ManName }
  | { readonly kind: "drink_splash"; readonly man: ManName; readonly soundId?: string }
  // `atHit`: a peanut that flew and hit him (src/shop/hears.ts, the table's own hit row). The sound's system then
  // sounds it at the place of the hit (src/sound/peanutman.ts, STATED by the sound builder, Dec 15, 2026, 9:44 AM MT:
  // peanut.head, peanut.leather or peanut.land by where it lands), and the shop asks for no sound: both sounded twice.
  // Left out (a gag's press, no peanut in the air and no hit row): the shop asks for peanut.land at the man, as before.
  | { readonly kind: "throw_peanut"; readonly man: ManName; readonly atHit?: boolean }
  | { readonly kind: "throw_cards"; readonly man: ManName }
  | { readonly kind: "throw_cash"; readonly man: ManName; readonly stacks: number }
  | { readonly kind: "throw_other"; readonly man: ManName; readonly caught?: boolean }
  | { readonly kind: "cigar_cutter"; readonly man: ManName }
  | { readonly kind: "grab"; readonly man: ManName; readonly thing: GrabThing };

export type ClippersZone = "mullet" | "mustache" | "hair" | "sides" | "bald" | "newhair" | "skin";

// Only the two-hand reader settles stops after both hands. A script or a single
// engine use still owns its own stops. The private hand state is not a press.
export const HAND_CUTS = Symbol("clippers cutting this tick");
/** Only a physical strike has a lateral location. Not a script field. */
export const SAL_PATCH = Symbol("Sal scalp patch");
export const VINCE_PATCH = Symbol("Vince scalp patch");
export const DONNIE_PATCH = Symbol("Donnie mullet patch");
type Clippers = { readonly item: "clippers"; readonly [HAND_CUTS]?: Set<string> };

export type ItemUseAction =
  // Buy it again (6)
  | { readonly item: "lighter"; readonly kind: "flick" }
  // The lid shut: the flame is out (the hand that held it lit lets go of it: src/shop/hears.ts).
  | { readonly item: "lighter"; readonly kind: "shut" }
  | { readonly item: "lighter"; readonly kind: "flame_at_man"; readonly man: ManName }
  | { readonly item: "whiskey_bottle"; readonly kind: "pour_on_man"; readonly man: ManName }
  | { readonly item: "whiskey_bottle"; readonly kind: "break" }
  | { readonly item: "glass"; readonly kind: "throw_drink_at_man"; readonly man: ManName }
  | { readonly item: "glass"; readonly kind: "break" }
  | { readonly item: "beer"; readonly kind: "pour_on_man"; readonly man: ManName }
  | { readonly item: "dice"; readonly kind: "throw_at_man"; readonly man: ManName }
  | { readonly item: "peanuts"; readonly kind: "throw_at_man"; readonly man: ManName }
  | { readonly item: "peanuts"; readonly kind: "in_glass"; readonly man: ManName }
  // Fun and games (5)
  | { readonly item: "darts"; readonly kind: "throw_board"; readonly bullseye: boolean; readonly byPlayer?: boolean }
  | { readonly item: "darts"; readonly kind: "throw_wall" }
  | { readonly item: "darts"; readonly kind: "throw_at_man"; readonly man: ManName; readonly caught?: boolean }
  | { readonly item: "ball"; readonly kind: "bounce"; readonly surface: "floor" | "table" | "wall" }
  | {
      readonly item: "ball";
      readonly kind: "throw_at_man";
      readonly man: ManName;
      readonly hitHead?: boolean;
      readonly freeHandInReach?: boolean;
    }
  | { readonly item: "quarters"; readonly kind: "crack_roll" }
  | { readonly item: "quarters"; readonly kind: "throw_at_man"; readonly man: ManName }
  | { readonly item: "camera"; readonly kind: "snap"; readonly centerMan: ManName | null }
  | { readonly item: "boombox"; readonly kind: "play" }
  | { readonly item: "boombox"; readonly kind: "stop" }
  | { readonly item: "boombox"; readonly kind: "eject" }
  | { readonly item: "boombox"; readonly kind: "tape_end" }
  // Bad ideas (7)
  | { readonly item: "hairspray"; readonly kind: "spray"; readonly men: readonly ManName[]; readonly stream?: boolean; readonly contactOnly?: true }
  | { readonly item: "hairspray"; readonly kind: "spray_through_flame"; readonly men: readonly ManName[] }
  | { readonly item: "flare"; readonly kind: "strike" }
  | { readonly item: "firecrackers"; readonly kind: "light_string"; readonly nearbyProtectedIds?: readonly { id: string; kind: string }[] }
  | { readonly item: "firecrackers"; readonly kind: "pull_single" }
  | { readonly item: "firecrackers"; readonly kind: "throw_single"; readonly man: ManName; readonly cracker?: string }
  | { readonly item: "bottle_rocket"; readonly kind: "launch" }
  | { readonly item: "bottle_rocket"; readonly kind: "spent" }
  | { readonly item: "extinguisher"; readonly kind: "pull_pin" }
  /** Contact during a live squeeze, not another pull of the handle or a scripted press. */
  | { readonly item: "extinguisher"; readonly kind: "sweep"; readonly men: readonly ManName[] }
  | {
      readonly item: "extinguisher";
      readonly kind: "squeeze" | "blast";
      readonly men: readonly ManName[];
      readonly displacedProtected?: readonly { id: string; kind: string }[];
    }
  | { readonly item: "extinguisher"; readonly kind: "release" }
  | (Clippers & { readonly kind: "switch_on" })
  | (Clippers & { readonly kind: "switch_off" })
  /** The hand let go of running clippers (dropped, put down, thrown): they stop, with no click of the switch. */
  | (Clippers & { readonly kind: "let_go" })
  /** Running clippers that cut have left his hair (heard by the hands: src/shop/hears.ts): the cut's voice ends. */
  | (Clippers & { readonly kind: "left_hair" })
  | (Clippers & { readonly kind: "cut"; readonly man: ManName; readonly zone: ClippersZone;
      readonly [SAL_PATCH]?: 2 | 4; readonly [VINCE_PATCH]?: 2 | 4; readonly [DONNIE_PATCH]?: 1 | 2 | 4 })
  | { readonly item: "tonic"; readonly kind: "open" }
  | { readonly item: "tonic"; readonly kind: "shake_on_man"; readonly man: ManName };

export interface ActionEffect {
  /** Shop event names to resolve in exact order. */
  readonly events: {
    readonly event: string;
    readonly heldItem?: HeldItemContext | null;
    readonly momentNeedsTrue?: boolean;
  }[];
  /** Physical/room sounds to emit. */
  readonly sounds: ShopSoundHook[];
  /** True if the action was blocked (e.g. camera flash still recharging). */
  readonly blocked?: boolean;
  /** Optional note for diagnostics (e.g. "dart_never_sticks", "cash_kept_by_man"). */
  readonly notes: string[];
}

/** Resolves a hands-on-men physical interaction into exact shop_events.json events and sounds. */
export const applyHandOnManAction = (
  recovery: RecoveryState,
  action: HandOnManAction,
  tick: number,
  c: ShowcaseConfig = config,
): ActionEffect => {
  const safeTick = sanitizeTick(tick, 0);
  const sounds: ShopSoundHook[] = [];
  const notes: string[] = [];
  if (!action || typeof action !== "object") {
    return { events: [], sounds, notes };
  }
  if (action.kind !== "head_pat" && !isManName((action as { man?: unknown }).man)) {
    return { events: [], sounds, notes };
  }
  tick = safeTick;

  switch (action.kind) {
    case "slap":
      sounds.push({ id: "hit.slap", tick, source: action.man });
      return { events: [{ event: `hands.slap.${manKey(action.man)}` }], sounds, notes };

    case "fist":
      // A fast closed fist is always dodged or blocked and never lands; counts twice on temper.
      notes.push("fist_dodged_or_blocked");
      return { events: [{ event: `hands.fist.${manKey(action.man)}` }], sounds, notes };

    case "pat":
      sounds.push({ id: "hit.pat", tick, source: action.man });
      return { events: [{ event: `hands.pat.${manKey(action.man)}` }], sounds, notes };

    case "head_pat":
      // Once tonic has grown Sal's hair, hands.head.sal is no longer raised: it is hands.hair.sal (addendum 001 §4).
      if (!recovery.hair.salBald) {
        sounds.push({ id: "hair.ruffle", tick, source: "Sal" });
        return { events: [{ event: "hands.hair.sal" }], sounds, notes: ["sal_has_tonic_hair"] };
      }
      sounds.push({ id: "hit.head_pat", tick, source: "Sal" });
      return { events: [{ event: "hands.head.sal" }], sounds, notes };

    case "hair_ruffle":
      sounds.push({ id: "hair.ruffle", tick, source: action.man });
      if (action.man === "Sal" && recovery.hair.salBald) {
        return { events: [{ event: "hands.head.sal" }], sounds, notes: ["sal_still_bald"] };
      }
      if (action.man === "Vince") notes.push("vince_fixes_hair_at_once");
      return { events: [{ event: `hands.hair.${manKey(action.man)}` }], sounds, notes };

    case "drink_splash":
      applyWet(recovery, action.man, tick, c);
      recovery.room.betweenHandsMess.spilledDrink = true;
      if (action.soundId) sounds.push({ id: action.soundId, tick, source: action.man });
      return { events: [{ event: `hands.drink.${manKey(action.man)}` }], sounds, notes };

    case "throw_peanut":
      if (action.atHit !== true) sounds.push({ id: "peanut.land", tick, source: action.man });
      return { events: [{ event: `hands.peanut.${manKey(action.man)}` }], sounds, notes };

    case "throw_cards":
      sounds.push({ id: "hit.body", tick, source: action.man });
      return { events: [{ event: `hands.cards.${manKey(action.man)}` }], sounds, notes };

    case "throw_cash":
      // Money thrown at a man is the man's to keep; temper 0.
      notes.push(`cash_kept_by_${action.man}`);
      return { events: [{ event: `hands.cash.${manKey(action.man)}` }], sounds, notes };

    case "throw_other":
      sounds.push({ id: action.caught ? "catch.palm" : "hit.body", tick, source: action.man });
      return { events: [{ event: `hands.throw.${manKey(action.man)}` }], sounds, notes };

    case "cigar_cutter":
      // Cigar cutter stays open on a man's finger/cigar/toothpick; never injures.
      notes.push("cutter_stays_open_no_injury");
      return { events: [{ event: `hands.cutter.${manKey(action.man)}` }], sounds, notes };

    case "grab": {
      notes.push("man_keeps_own_thing");
      if (action.thing === "jacket" && action.man === "Vince") {
        return { events: [{ event: "hands.jacket.vince" }], sounds, notes };
      }
      if (action.thing === "cigar" && action.man === "Sal") {
        return { events: [{ event: "hands.grab.cigar.sal" }], sounds, notes };
      }
      if (action.thing === "toothpick" && action.man === "Vince") {
        return { events: [{ event: "hands.grab.toothpick.vince" }], sounds, notes };
      }
      if (action.thing === "chain" && action.man === "Donnie") {
        return { events: [{ event: "hands.grab.chain.donnie" }], sounds, notes };
      }
      if (action.thing === "glass" || action.thing === "cards" || action.thing === "money") {
        return {
          events: [{ event: `hands.grab.${action.thing}.${manKey(action.man)}` }],
          sounds,
          notes,
        };
      }
      // Nearest fallback if a non-matching grab combo is ever passed.
      return { events: [{ event: `hands.pat.${manKey(action.man)}` }], sounds, notes };
    }

    default:
      return { events: [], sounds, notes };
  }
};

/** Resolves using any of the 18 shop items into exact shop_events.json events, sounds, and state updates. */
export const applyItemUseAction = (
  recovery: RecoveryState,
  action: ItemUseAction,
  tick: number,
  heldItem: HeldItemContext | null = null,
  c: ShowcaseConfig = config,
  fromBottle = false,
  printHeld?: (printId: string) => boolean,
): ActionEffect => {
  const safeTick = sanitizeTick(tick, 0);
  const sounds: ShopSoundHook[] = [];
  const notes: string[] = [];
  if (!action || typeof action !== "object") {
    return { events: [], sounds, notes };
  }
  if ("man" in action && (action as { man?: unknown }).man !== undefined && !isManName((action as { man?: unknown }).man)) {
    return { events: [], sounds, notes };
  }
  tick = safeTick;

  switch (action.item) {
    case "lighter":
      if (action.kind === "flick") {
        // IN THE BLAST IT DOES NOT LIGHT (kit/13-SHOP.md, section 5, the extinguisher: "A white blast that puts out
        // the flare, the lighter, the cigar"; the sound's builder's ask of Dec 16, 2026 on the lead's B8267): a
        // flick while the extinguisher is squeezed leaves it unlit, as the cigar is not lit while doused
        // (src/shop/cigar.ts). No chance in it: a flick with no blast always lights (B8126).
        if (recovery.room.extinguisherBlasting === true) return { events: [], sounds, notes: ["lighter_missed"] };
        recovery.room.lighterLit = true;
        return { events: [], sounds, notes: ["lighter_lit"] };
      }
      if (action.kind === "shut") {
        // No sound is asked here: the sound's own system strikes the lighter where world.shop.lighterLit turns true
        // (src/sound, STATED by the sound builder), and the lid's sound is its to play the same way.
        recovery.room.lighterLit = false;
        return { events: [], sounds, notes: ["lighter_shut"] };
      }
      recovery.room.lighterLit = true;
      return {
        events: [{ event: `use.lighter.flame.${manKey(action.man)}`, heldItem }],
        sounds,
        notes,
      };

    case "whiskey_bottle":
      if (action.kind === "break") {
        recovery.room.betweenHandsMess.brokenGlass = true;
        recovery.room.betweenHandsMess.spilledDrink = true;
        return { events: [], sounds, notes: ["bottle_broken_tidied_between_hands"] };
      }
      applyWet(recovery, action.man, tick, c);
      recovery.room.betweenHandsMess.spilledDrink = true;
      // The drink landing on the man (src/sound/plan.json: "liquid.poured", the man it lands on).
      sounds.push({ id: "liquid.poured", tick, source: action.man });
      return {
        events: [{ event: `hands.drink.${manKey(action.man)}`, heldItem }],
        sounds,
        notes,
      };

    case "glass":
      if (action.kind === "break") {
        recovery.room.betweenHandsMess.brokenGlass = true;
        return { events: [], sounds, notes: ["glass_broken_tidied_between_hands"] };
      }
      applyWet(recovery, action.man, tick, c);
      recovery.room.betweenHandsMess.spilledDrink = true;
      // The drink landing on the man (src/sound/plan.json: "liquid.thrown", the man it lands on).
      sounds.push({ id: "liquid.thrown", tick, source: action.man });
      return {
        events: [{ event: `hands.drink.${manKey(action.man)}`, heldItem }],
        sounds,
        notes,
      };

    case "beer":
      applyWet(recovery, action.man, tick, c);
      recovery.room.betweenHandsMess.spilledDrink = true;
      // The drink landing on the man (src/sound/plan.json: "liquid.poured", the man it lands on).
      sounds.push({ id: "liquid.poured", tick, source: action.man });
      return {
        events: [{ event: `hands.drink.${manKey(action.man)}`, heldItem }],
        sounds,
        notes,
      };

    case "dice":
      sounds.push({ id: "hit.body", tick, source: action.man });
      return {
        events: [{ event: `hands.throw.${manKey(action.man)}` }],
        sounds,
        notes,
      };

    case "peanuts":
      if (action.kind === "in_glass") {
        // A peanut lands in a man's glass. The script has lines for Sal's glass alone (C6.19 to C6.24): there it
        // raises the talk's own name `peanut.in_glass` (row C6.m05). It hits no man, so it is no `hands.peanut.<man>`
        // and no temper is counted. In Vince's or Donnie's glass it raises nothing.
        notes.push(`peanut_in_glass_${manKey(action.man)}`);
        return { events: action.man === "Sal" ? [{ event: "peanut.in_glass" }] : [], sounds, notes };
      }
      sounds.push({ id: "peanut.land", tick, source: action.man });
      return {
        events: [{ event: `hands.peanut.${manKey(action.man)}` }],
        sounds,
        notes,
      };

    case "darts":
      if (action.kind === "throw_board") {
        sounds.push({ id: "darts.board", tick, source: "dartboard" });
        // use.darts.bull is for the player's own throw only (addendum 001 §4).
        const byPlayer = action.byPlayer ?? true;
        return {
          events: action.bullseye && byPlayer ? [{ event: "use.darts.bull" }] : [],
          sounds,
          notes,
        };
      }
      if (action.kind === "throw_wall") {
        sounds.push({ id: "darts.wall", tick, source: "wall" });
        return { events: [], sounds, notes };
      }
      // A dart thrown at a man NEVER sticks in him: caught (catch.palm) or bounces off jacket (darts.bounce).
      sounds.push({ id: action.caught ? "catch.palm" : "darts.bounce", tick, source: action.man });
      notes.push("dart_never_sticks_in_man");
      return {
        // Only the physical miss lacks its own line for temper rule 6.
        events: [{ event: `use.darts.hit.${manKey(action.man)}`, ...(isVinceMiss(action) ? { momentNeedsTrue: false } : {}) }],
        sounds,
        notes,
      };

    case "ball":
      if (action.kind === "bounce") {
        const id =
          action.surface === "floor"
            ? "ball.floor"
            : action.surface === "table"
              ? "ball.table"
              : "ball.wall";
        sounds.push({ id, tick, source: action.surface });
        return { events: [], sounds, notes };
      }
      // Sal never catches the ball (addendum 001 §4). Donnie/Vince catch when free hand is in reach.
      if (action.man !== "Sal" && action.freeHandInReach) {
        sounds.push({ id: "catch.palm", tick, source: action.man });
        return {
          events: [{ event: `use.ball.catch.${manKey(action.man)}` }],
          sounds,
          notes: ["ball_caught_and_thrown_back"],
        };
      }
      if (action.man === "Sal" && action.hitHead) {
        sounds.push({ id: "ball.head", tick, source: "Sal" });
        return { events: [{ event: "use.ball.head.sal" }], sounds, notes };
      }
      sounds.push({ id: "hit.body", tick, source: action.man });
      return { events: [{ event: `use.ball.hit.${manKey(action.man)}` }], sounds, notes };

    case "quarters":
      if (action.kind === "crack_roll") {
        sounds.push({ id: "coins.break", tick, source: "table" });
        sounds.push({ id: "coins.scatter", tick, source: "table" });
        return { events: [], sounds, notes: ["made_up_coins_no_real_face"] };
      }
      sounds.push({ id: "coins.single", tick, source: action.man });
      return { events: [{ event: `use.quarters.hit.${manKey(action.man)}` }], sounds, notes };

    case "camera": {
      const rechargeTicks = secondsToTicks(c.shop.cameraRechargeSeconds, c);
      if (recovery.room.lastCameraFlashTick !== null &&
          tick - recovery.room.lastCameraFlashTick < rechargeTicks) {
        return { events: [], sounds: [], blocked: true, notes: ["flash_recharging"] };
      }
      recovery.room.lastCameraFlashTick = tick;
      // The hand reader validates the camera's order against its thing id. A scripted snap has no physical grip.
      const source = heldItem?.kind === "camera" && !heldItem.scripted ? "thing:" + heldItem.uid : "camera";
      sounds.push({ id: "camera.shot", tick, source });
      // The sheet has not even left the slot. Its own motion is heard in noisesHeard.
      sounds.push({ id: "camera.charge", tick, source });

      const validSubject = isManName(action.centerMan) ? action.centerMan : null;
      recovery.room.prints.push({
        id: `print_${recovery.room.nextPrintSeq++}`,
        tick,
        subject: validSubject,
        developedAtTick: tick + secondsToTicks(c.shop.printDevelopSeconds, c),
      });
      while (recovery.room.prints.length > c.shop.printsKept) {
        // The table cannot retire paper in a hand. Keep its row in place
        // so it is again the oldest candidate as soon as it is let go.
        const oldest = recovery.room.prints.findIndex(p => !printHeld?.(p.id));
        if (oldest < 0) break;
        recovery.room.prints.splice(oldest, 1);
      }

      if (!validSubject) {
        return { events: [], sounds, notes: ["no_man_in_frame"] };
      }
      return {
        events: [{ event: `use.camera.shot.${manKey(validSubject)}`, heldItem }],
        sounds,
        notes,
      };
    }

    case "boombox":
      if (action.kind === "play") {
        // THE TAPE'S DOOR (the lead's B8306, Dec 16, 2026). A play with the door open (after an eject) reseats the
        // tape and shuts the door: the note "tape_loaded" and one row tape.load, on this play alone. The first
        // play, and a play after a stop, find the door shut: no note, no row.
        const reseated = recovery.room.tapeDoorOpen;
        if (reseated) {
          // Where the door stands on this tick is where its closing begins (a play in the middle of the opening).
          recovery.room.tapeDoorOpenAtMove = doorShare(true, recovery.room.tapeDoorMovedAtTick, recovery.room.tapeDoorOpenAtMove, tick);
          recovery.room.tapeDoorOpen = false;
          recovery.room.tapeDoorMovedAtTick = tick;
        }
        recovery.room.boomboxPlaying = true;
        // The tape is config.music.tape.seconds long and a play under its key begins it anew (src/sound/player.ts). A use
        // is given between two steps and its rows are the next step's (world.sound, MEASURED in tests/shop.tapeend):
        // the tape is heard from tick + 1 and is out its own length after that (stepTape).
        recovery.room.tapeEndsAtTick = tick + 1 + secondsToTicks(c.music.tape.seconds, c);
        recovery.room.radioDucked = true;
        sounds.push({ id: "tape.buttons", tick, source: "boombox" });
        if (reseated) sounds.push({ id: "tape.load", tick, source: "boombox" });
        // A loop (sound/sounds.json), so it carries loop: without it the hiss played its file once and ended under a tape that ran on (B3517 (5)).
        sounds.push({ id: "tape.hiss", tick, source: "boombox", key: "boombox.hiss", loop: true });
        sounds.push({
          id: c.music.tape.id,
          tick,
          source: "boombox",
          kind: "music",
          key: "boombox.tape",
        });
        return { events: [{ event: "use.boombox.play" }], sounds, notes: reseated ? ["tape_loaded", "tape_playing", "radio_down"] : ["tape_playing", "radio_down"] };
      }
      if (action.kind === "stop" || action.kind === "eject") {
        const wasPlaying = recovery.room.boomboxPlaying;
        // The eject opens the door, once; the tape stays in the machine. A stop does not move it (B8306).
        if (action.kind === "eject" && !recovery.room.tapeDoorOpen) {
          // Where the door stands on this tick is where its opening begins (an eject in the middle of the closing).
          recovery.room.tapeDoorOpenAtMove = doorShare(false, recovery.room.tapeDoorMovedAtTick, recovery.room.tapeDoorOpenAtMove, tick);
          recovery.room.tapeDoorOpen = true;
          recovery.room.tapeDoorMovedAtTick = tick;
        }
        recovery.room.boomboxPlaying = false;
        recovery.room.tapeEndsAtTick = null;
        recovery.room.radioDucked = false;
        sounds.push({ id: "tape.buttons", tick, source: "boombox" });
        if (wasPlaying) {
          sounds.push({
            id: c.music.tape.id,
            tick,
            source: "boombox",
            kind: "music",
            action: "stop",
            key: "boombox.tape",
          });
          sounds.push({
            id: "tape.hiss",
            tick,
            source: "boombox",
            action: "stop",
            key: "boombox.hiss",
          });
        }
        return {
          events: wasPlaying ? [{ event: "use.boombox.stop" }] : [],
          sounds,
          notes: [action.kind === "eject" ? "tape_ejected" : "tape_stopped", "radio_restored"],
        };
      }
      // Tape running out raises nothing (addendum 001 §4).
      if (recovery.room.boomboxPlaying) {
        sounds.push({
          id: c.music.tape.id,
          tick,
          source: "boombox",
          kind: "music",
          action: "stop",
          key: "boombox.tape",
        });
        sounds.push({
          id: "tape.hiss",
          tick,
          source: "boombox",
          action: "stop",
          key: "boombox.hiss",
        });
      }
      recovery.room.boomboxPlaying = false;
      recovery.room.tapeEndsAtTick = null;
      recovery.room.radioDucked = false;
      return { events: [], sounds, notes: ["tape_ended_silently"] };

    case "hairspray": {
      // A gag can name the kind alone. A hand works one specific nozzle, including when another can is nearer.
      const can = heldItem?.kind === "hairspray" && !heldItem.scripted ? heldItem.uid : null;
      const source = spraySource(can);
      if (action.kind === "spray") {
        // spray.stream is a loop of the list (sound/sounds.json: "while the nozzle is held down"): one voice under
        // one key (the lead's B3537 (3)). The use has no word for the nozzle let go, so "held down" is the stream
        // asked for again on every tick: the first asking writes the play row, and the engine's step writes the stop
        // row on the first tick with no asking (stopSprayStream). A burst is one sound, as before.
        if (!action.stream && !action.contactOnly) sounds.push({ id: "spray.burst", tick, source });
        if (action.stream) {
          if (recovery.room.sprayStreamThing !== can) stopSprayStream(recovery, tick, sounds);
          if (recovery.room.sprayStreamAskedTick === null) {
            recovery.room.sprayStreamThing = can;
            recovery.room.sprayStreamSince = tick;
            sounds.push({ id: "spray.stream", tick, source, key: SPRAY_STREAM_KEY, loop: true });
          }
          recovery.room.sprayStreamAskedTick = tick;
        }
        const validSprayMen = Array.isArray(action.men) ? action.men.filter(isManName) : [];
        const events = validSprayMen.map((man) => {
          applyWet(recovery, man, tick, c);
          return {
            event: `use.hairspray.spray.${manKey(man)}`,
            heldItem,
            // G4.m03 (Sal) requires sal=bald (addendum 001 §6).
            momentNeedsTrue: man === "Sal" ? recovery.hair.salBald : true,
          };
        });
        return { events, sounds, notes };
      }
      // Spray through lighter's flame: use.hairspray.fire FIRST, then use.hairspray.fire.<man> for each man.
      // A continuing squeeze changes over now, before the one-shot, not at the next missed heartbeat.
      if (can !== null && recovery.room.sprayStreamThing === can) stopSprayStream(recovery, tick, sounds);
      sounds.push({ id: "fire.ball", tick, source });
      recovery.room.sootFireActive = true;
      recovery.room.betweenHandsMess.scorch = true;
      notes.push("nothing_catches_fire");
      const validFireMen = Array.isArray(action.men) ? action.men.filter(isManName) : [];
      return {
        events: [
          { event: "use.hairspray.fire" },
          ...validFireMen.map((man) => {
            applySoot(recovery, man, tick, c);
            return { event: `use.hairspray.fire.${manKey(man)}`, heldItem };
          }),
        ],
        sounds,
        notes,
      };
    }

    case "flare":
      recovery.room.flareLitUntilTick = tick + secondsToTicks(c.shop.flareBurnSeconds, c);
      sounds.push({ id: "flare.strike", tick, source: "flare" });
      // A loop of the list (sound/sounds.json: "while the flare burns"): one voice under one key, asked for once
      // while it burns (the lead's B3537 (3)); the engine stops it when the flare is out (stopFlareBurn).
      if (!recovery.room.flareBurnSounding) {
        recovery.room.flareBurnSounding = true;
        sounds.push({ id: "flare.burn", tick, source: "flare", key: FLARE_BURN_KEY, loop: true });
      }
      notes.push("nothing_catches_fire");
      return { events: [{ event: "use.flare.strike" }], sounds, notes };

    case "firecrackers":
      if (action.kind === "light_string") {
        sounds.push({ id: "crackers.fuse", tick, source: "firecrackers" });
        sounds.push({ id: "crackers.string", tick, source: "firecrackers" });
        recovery.room.startledAtTick = tick;
        recovery.room.betweenHandsMess.scorch = true;
        // Cards and money near it jump and automatically come back.
        for (const obj of action.nearbyProtectedIds ?? []) {
          registerDisplacedObject(recovery, obj.id, obj.kind, tick, { manCanReach: true }, c);
        }
        return { events: [{ event: "use.firecrackers.string" }], sounds, notes };
      }
      if (action.kind === "pull_single") {
        // One cracker off the string: nothing is heard and nothing is raised until it is thrown.
        return { events: [], sounds, notes: ["cracker_pulled_off"] };
      }
      sounds.push({ id: "crackers.single", tick, source: action.man });
      recovery.room.startledAtTick = tick;
      return { events: [{ event: `use.firecrackers.single.${manKey(action.man)}` }], sounds, notes };

    case "bottle_rocket":
      if (action.kind === "launch") {
        sounds.push({ id: "rocket.launch", tick, source: "bottle_rocket" });
        if (!fromBottle) sounds.push({ id: "rocket.skitter", tick, source: "bottle_rocket" });
        recovery.room.startledAtTick = tick;
        recovery.room.rocketLaunchedAtTick = tick;
        recovery.room.betweenHandsMess.knockedOver = true;
        return { events: [{ event: "use.bottle_rocket.launch" }], sounds, notes };
      }
      return { events: [{ event: "use.bottle_rocket.spent" }], sounds, notes };

    case "extinguisher": {
      // kit/13-SHOP.md:79: two acts — "Pull the pin, squeeze", then release; the hand gives the times and no delay is invented.
      if (action.kind === "pull_pin") {
        sounds.push({ id: "ext.pin", tick, source: "extinguisher" });
        return { events: [], sounds, notes: ["extinguisher_pin_pulled"] };
      }
      if (action.kind === "release") {
        recovery.room.extinguisherBlasting = false;
        sounds.push({ id: "ext.blast", tick, source: "extinguisher", key: "ext.blast", action: "stop" });
        sounds.push({ id: "ext.end", tick, source: "extinguisher" });
        return { events: [], sounds, notes: ["extinguisher_released"] };
      }
      const frost = () => (Array.isArray(action.men) ? action.men.filter(isManName) : []).map(man => {
        applyFrost(recovery, man, tick, c);
        return { event: `use.extinguisher.blast.${manKey(man)}`, heldItem };
      });
      if (action.kind === "sweep") {
        // A physical sweep with no man is contact with the burning tip.
        // Do not replay the squeeze, frost a bystander or raise a new event.
        if (recovery.room.extinguisherBlasting && action.men?.length === 0)
          recovery.room.flareLitUntilTick = null;
        return { events: recovery.room.extinguisherBlasting ? frost() : [], sounds, notes };
      }
      recovery.room.extinguisherBlasting = true;
      sounds.push({ id: "ext.start", tick, source: "extinguisher" });
      // A loop (sound/sounds.json), so it carries loop: a squeeze held longer than its file went on in silence (B3517 (5)).
      sounds.push({ id: "ext.blast", tick, source: "extinguisher", key: "ext.blast", action: "play", loop: true });
      // Puts out flare, lighter, cigar, and any soot fire (kit/13-SHOP.md §5).
      recovery.room.flareLitUntilTick = null;
      recovery.room.lighterLit = false;
      recovery.room.cigarLit = false;
      recovery.room.sootFireActive = false;
      // Protected objects moved by the blast automatically return within returnSeconds.
      for (const obj of action.displacedProtected ?? []) {
        registerDisplacedObject(recovery, obj.id, obj.kind, tick, { manCanReach: true }, c);
      }
      return {
        events: frost(),
        sounds,
        notes: ["extinguished_all_flames", "cards_and_money_protected"],
      };
    }

    case "clippers":
      if (action.kind === "switch_on") {
        sounds.push({ id: "clip.on", tick, source: clipSwitchSource(action, heldItem) });
        // ONE VOICE FOR THE CLIPPERS (the lead's B3517 (5), by the sound's owner's rule, Dec 8, 2026): clip.buzz is a
        // loop (sound/sounds.json: "while the clippers run"), asked for here alone, under one key, and no cut asks
        // for it again. Before, every cut that found no hair left asked for it anew with no key and no loop: five
        // voices in 20 ticks, each played once and ended.
        // Nothing asks for it again while it runs: a second switch-on of clippers that run writes no second row.
        if (!recovery.room.clippersRunning) {
          recovery.room.clippersRunning = true;
          sounds.push({ id: "clip.buzz", tick, source: clipSwitchSource(action, heldItem), key: CLIPPERS_BUZZ_KEY, loop: true });
        }
        return { events: [], sounds, notes };
      }
      if (action.kind === "switch_off" || action.kind === "let_go") {
        // Switched off: the click, and the voice ends. Let go of: the voice ends, no click (nobody threw the switch).
        if (action.kind === "switch_off") sounds.push({ id: "clip.off", tick, source: clipSwitchSource(action, heldItem) });
        if (!action[HAND_CUTS]) {
          stopClippersCut(recovery, tick, sounds);
          stopClippersBuzz(recovery, tick, sounds);
        }
        return { events: [], sounds, notes };
      }
      if (action.kind === "left_hair") {
        if (!action[HAND_CUTS]) stopClippersCut(recovery, tick, sounds);
        return { events: [], sounds, notes };
      }
      return resolveClippersCut(recovery, action.man, action.zone, tick, heldItem, action[HAND_CUTS],
        action.man === "Donnie" ? action[DONNIE_PATCH] : action.man === "Vince" ? action[VINCE_PATCH] : action[SAL_PATCH]);

    case "tonic":
      if (action.kind === "open") {
        sounds.push({ id: "tonic.open", tick, source: "tonic" });
        return { events: [], sounds, notes };
      }
      return resolveTonicShake(recovery, action.man, tick, heldItem);

    default:
      return { events: [], sounds, notes };
  }
};

/** The key of the hairspray's one streaming voice. */
export const SPRAY_STREAM_KEY = "spray.stream";
export const spraySource = (can: string | null): string => can ? "thing:" + can : "hairspray";
/** The spray's stream ends: a stop row under its key, once, if it sounds. Asked by the engine on the first tick the stream is not asked for, and when the night begins anew. */
export const stopSprayStream = (recovery: RecoveryState, tick: number, sounds: ShopSoundHook[]): void => {
  if (recovery.room.sprayStreamAskedTick === null) return;
  const source = spraySource(recovery.room.sprayStreamThing);
  recovery.room.sprayStreamAskedTick = null;
  recovery.room.sprayStreamThing = null;
  recovery.room.sprayStreamSince = null;
  sounds.push({ id: "spray.stream", tick, source, action: "stop", key: SPRAY_STREAM_KEY });
};

/**
 * THE TAPE RUNS OUT (kit/13-SHOP.md: "It plays Donnie's tape. While it plays the radio is down."; addendum 001: "The
 * tape running out raises nothing."). Asked by the engine on every tick: on the tick the tape's own length is over
 * the boombox plays no more, exactly as the use `tape_end` leaves it (the tape and its hiss stopped under their keys,
 * the radio back, the play key up; no event, no button's click: nobody pressed one). A tape found playing with no end
 * written (a night read back from memory, src/shop/engine.ts) runs its whole length from that tick.
 */
export const stepTape = (recovery: RecoveryState, tick: number, sounds: ShopSoundHook[], c: ShowcaseConfig = config): void => {
  const room = recovery.room;
  if (!room.boomboxPlaying) {
    room.tapeEndsAtTick = null;
    return;
  }
  if (room.tapeEndsAtTick === null || !Number.isFinite(room.tapeEndsAtTick)) {
    room.tapeEndsAtTick = tick + secondsToTicks(c.music.tape.seconds, c);
    return;
  }
  if (tick < room.tapeEndsAtTick) return;
  for (const s of applyItemUseAction(recovery, { item: "boombox", kind: "tape_end" }, tick, null, c).sounds) sounds.push(s);
};

/** The key of the flare's one burning voice. */
export const FLARE_BURN_KEY = "flare.burn";
/** The flare's voice ends: a stop row under its key, once, if it sounds. Asked by the engine when the flare is out (burnt down, put out, gone from the room) or the night begins anew. */
export const stopFlareBurn = (recovery: RecoveryState, tick: number, sounds: ShopSoundHook[]): void => {
  if (!recovery.room.flareBurnSounding) return;
  recovery.room.flareBurnSounding = false;
  sounds.push({ id: "flare.burn", tick, source: "flare", action: "stop", key: FLARE_BURN_KEY });
};

/** The key of the clippers' one running voice: one for the clippers, not one a man (the lead's B3517 (5)). */
export const CLIPPERS_BUZZ_KEY = "clip.buzz";

/**
 * The clippers' voice ends: a stop row under its key, once, if it runs (the lead's B3517 (5): "a stop row under that
 * key when they are switched off, dropped or cleared"). Asked by the switch-off and the let-go here, and by the
 * engine when the night begins anew or the shop holds no loose clippers any more (src/shop/engine.ts).
 */
export const stopClippersBuzz = (recovery: RecoveryState, tick: number, sounds: ShopSoundHook[]): void => {
  if (!recovery.room.clippersRunning) return;
  recovery.room.clippersRunning = false;
  sounds.push({ id: "clip.buzz", tick, source: "clippers", action: "stop", key: CLIPPERS_BUZZ_KEY });
};

/** The key of the clippers' one cutting voice: one for the clippers, as the buzz's. */
export const CLIPPERS_CUT_KEY = "clip.cut";

/**
 * THE CUT'S VOICE (the lead's B3537 (3)): clip.cut is a loop of the list (sound/sounds.json: "while the clippers are
 * in hair"), so it is one voice under one key, asked for at a cut that finds hair, and not again while it sounds (a
 * second part cut on the same pass, Donnie's mullet after his mustache, is the same voice). It ends
 * (stopClippersCut) when the clippers leave his hair, including a pass onto bare scalp before leaving his head,
 * are switched off, let go of or cleared,
 * when the night begins anew, and on the engine's next step if the clippers do not run at all.
 */
const startClippersCut = (recovery: RecoveryState, tick: number, source: string, sounds: ShopSoundHook[]): void => {
  if (recovery.room.clippersCutting) return;
  recovery.room.clippersCutting = true;
  sounds.push({ id: "clip.cut", tick, source, key: CLIPPERS_CUT_KEY, loop: true });
};
/** The cut's voice ends: a stop row under its key, once, if it sounds. */
export const stopClippersCut = (recovery: RecoveryState, tick: number, sounds: ShopSoundHook[]): void => {
  if (!recovery.room.clippersCutting) return;
  recovery.room.clippersCutting = false;
  sounds.push({ id: "clip.cut", tick, source: "clippers", action: "stop", key: CLIPPERS_CUT_KEY });
};

const resolveClippersCut = (
  recovery: RecoveryState,
  man: ManName,
  zone: ClippersZone,
  tick: number,
  heldItem: HeldItemContext | null,
  cuts?: Set<string>,
  patch: 1 | 2 | 4 | 7 = man === "Donnie" ? 7 : 1,
): ActionEffect => {
  const sounds: ShopSoundHook[] = [];
  const notes: string[] = ["no_injury_clippers_cut_hair_only"];
  const cut = () => {
    if (heldItem) cuts?.add(heldItem.uid);
    startClippersCut(recovery, tick, man, sounds);
  };
  // Contact with a new part of the same head need not produce a left_hair edge. A bald or
  // already clipped part ends just the cutting loop. The independent motor keeps running.
  const bare = (event: "use.clippers.bald.sal" | "use.clippers.skin.sal" | "use.clippers.skin.vince" | "use.clippers.skin.donnie"): ActionEffect => {
    if (!cuts) stopClippersCut(recovery, tick, sounds);
    return { events: [{ event, heldItem }], sounds, notes };
  };

  if (man === "Donnie") {
    if (zone === "mustache" && recovery.hair.donnieMustacheWhole) {
      recovery.hair.donnieMustacheWhole = false;
      cut();
      return { events: [{ event: "use.clippers.mustache.donnie", heldItem }], sounds, notes };
    }
    // An unlocated use retains the original all-at-once cut and cannot
    // claim a new strip after any part has already been cut.
    const prior = recovery.hair.donnieMulletCut === true ? recovery.hair.donnieMulletMask ?? 7 : 0;
    if ((zone === "mullet" || zone === "hair") && !(prior & patch)) {
      recovery.hair.donnieMulletCut = true;
      if (patch === 7) delete recovery.hair.donnieMulletMask;
      else recovery.hair.donnieMulletMask = prior | patch;
      cut();
      return { events: [{ event: "use.clippers.mullet.donnie", heldItem }], sounds, notes };
    }
    return bare("use.clippers.skin.donnie");
  }

  if (man === "Vince") {
    const prior = recovery.hair.vinceHairCut ? recovery.hair.vinceHairMask ?? 1 : 0;
    if (zone === "hair" && !(prior & patch)) {
      recovery.hair.vinceHairCut = true;
      if ((prior | patch) !== 1) recovery.hair.vinceHairMask = prior | patch;
      cut();
      return { events: [{ event: "use.clippers.hair.vince", heldItem }], sounds, notes };
    }
    return bare("use.clippers.skin.vince");
  }

  // Sal: before tonic vs after tonic (addendum 001 §4).
  if (recovery.hair.salBald) {
    // Only drawn ear contacts have a side. An unlocated use still takes
    // both, and cannot claim a second cut after a located one.
    const grey = patch === 2 || patch === 4 ? patch : 6;
    const prior = recovery.hair.salSidesCut ? recovery.hair.salSidesMask ?? 6 : 0;
    if (zone === "sides" && !(prior & grey)) {
      recovery.hair.salSidesCut = true;
      if (grey === 6) delete recovery.hair.salSidesMask;
      else recovery.hair.salSidesMask = prior | grey;
      cut();
      return { events: [{ event: "use.clippers.sides.sal", heldItem }], sounds, notes };
    }
    return bare(zone === "bald" ? "use.clippers.bald.sal" : "use.clippers.skin.sal");
  } else {
    // Sal has tonic hair: sides/bald events are no longer raised; use newhair while hair remains, else skin.
    // A grey contact queued before the other hand's tonic is not a located grown cut.
    if (zone === "sides") patch = 1;
    const prior = recovery.hair.salNewHairCut ? recovery.hair.salNewHairMask ?? 1 : 0;
    if ((zone === "newhair" || zone === "hair" || zone === "sides" || zone === "bald") && !(prior & patch)) {
      recovery.hair.salNewHairCut = true;
      if ((prior | patch) !== 1) recovery.hair.salNewHairMask = prior | patch;
      cut();
      return { events: [{ event: "use.clippers.newhair.sal", heldItem }], sounds, notes };
    }
    return bare("use.clippers.skin.sal");
  }
};

const resolveTonicShake = (
  recovery: RecoveryState,
  man: ManName,
  tick: number,
  heldItem: HeldItemContext | null,
): ActionEffect => {
  const sounds: ShopSoundHook[] = [{ id: "tonic.splash", tick, source: man }];

  if (man === "Sal") {
    if (recovery.hair.salBald || recovery.hair.salNewHairCut || recovery.hair.salSidesCut) {
      const wasBald = recovery.hair.salBald;
      recovery.hair.salBald = false;
      recovery.hair.salSidesCut = false;
      delete recovery.hair.salSidesMask;
      recovery.hair.salNewHairCut = false;
      delete recovery.hair.salNewHairMask;
      if (wasBald) recovery.hair.salShufflePending = true;
      sounds.push({ id: "tonic.grow", tick, source: "Sal" });
      return {
        events: [{ event: "use.tonic.grow.sal", heldItem }],
        sounds,
        notes: ["sal_grew_luxurious_hair"],
      };
    }
    return { events: [{ event: "use.tonic.nothing.sal", heldItem }], sounds, notes: ["hair_already_whole"] };
  }

  if (man === "Donnie") {
    if (recovery.hair.donnieMulletCut === true || !recovery.hair.donnieMustacheWhole) {
      recovery.hair.donnieMulletCut = false;
      delete recovery.hair.donnieMulletMask;
      recovery.hair.donnieMustacheWhole = true;
      sounds.push({ id: "tonic.grow", tick, source: "Donnie" });
      return {
        events: [{ event: "use.tonic.grow.donnie", heldItem }],
        sounds,
        notes: ["donnie_hair_and_mustache_restored"],
      };
    }
    return { events: [{ event: "use.tonic.nothing.donnie", heldItem }], sounds, notes: ["hair_already_whole"] };
  }

  // Vince
  if (recovery.hair.vinceHairCut) {
    recovery.hair.vinceHairCut = false;
    delete recovery.hair.vinceHairMask;
    sounds.push({ id: "tonic.grow", tick, source: "Vince" });
    return {
      events: [{ event: "use.tonic.grow.vince", heldItem }],
      sounds,
      notes: ["vince_hair_restored"],
    };
  }
  return { events: [{ event: "use.tonic.nothing.vince", heldItem }], sounds, notes: ["hair_already_whole"] };
};

// Only the hand reader identifies the switched pair. The buzz and cut remain shared.
const clipSwitchSource = (action: Clippers, held: HeldItemContext | null): string =>
  action[HAND_CUTS] && held?.kind === "clippers" && !held.scripted ? "thing:" + held.uid : "clippers";
