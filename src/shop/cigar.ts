// THE PLAYER'S OWN CIGAR (kit/02-SUBJECT.md:170: "Cuts, lights and smokes a cigar", C15; the lead's B8051, B8059,
// B8063 and B8161, Dec 15, 2026: "handle player's cut/light/smoke/extinguish cigar via shop").
//
// It is the table's thing and it costs nothing: the open cigar box on the side table (kind `cigar_box`) and the
// cutter beside it (kind `cigar_cutter`) are the table's (src/scenes/table/layout.ts, keys 20 and 21). The shop
// hears what the hands do with them and says it in its own slice, as it does for a bought thing:
//
//   TAKE   an empty hand of the player's CLOSES within CIGAR.boxReachM of the box while he has no cigar: one row of
//          world.shop.made, `{ id: "made.<n>", kind: "cigar", count: 1, from: <the box's id> }`. The table makes the
//          one cigar on the tick after (src/scenes/table/bought.ts, makeMade) and the hand takes it as any thing.
//   CUT    the cutter in a hand, its middle within CIGAR.cutReachM of the cigar's MOUTH end (its own -z end), and
//          that hand's index finger closes anew (the rule of every held thing worked: src/shop/hears.ts, default 1).
//   LIGHT  the cigar's FOOT (its own +z end) within CIGAR.flameReachM of a lighter a hand holds while the lighter is
//          lit (world.shop.lighterLit). It lights uncut too; it draws only cut.
//   DRAW   cut and lit, its mouth end comes within CIGAR.mouthM of the player's mouth (the table's own mouthOf, the
//          one a peanut is eaten at): one draw each time it comes there.
//   OUT    the extinguisher is squeezed (kit/13-SHOP.md:79: "puts out the flare, the lighter, the cigar"), or the
//          lit foot is pressed within CIGAR.ashtrayM of the player's ashtray.
//
// WHAT IS WRITTEN. world.shop.cigar = { thing, cut, lit, litTick, drawTick } while he has one, absent when he has
// none (src/core/world.ts, ShopSlice.cigar: "the table and the room read this same state"). For the sound, one row
// of world.things.happened at the instant: `{ what: "activity", cue: "cigar.cut" | "cigar.light", id, at, speed: 0 }`
// (src/sound/things.ts, ACTIVITY_SOUNDS has both). For the talk, the name `cigar.light` once a lighting (C15.m01).
// No sound is said for a draw or for going out: the list has none of the player's (sound/sounds.json, cigar.draw is
// "the tip of Sal's cigar"). Every number here is this builder's and the lead's to move.
import type { HandSide, Inputs, Quat, Thing, Vec3, World } from "../core/world";
import { handsTuning } from "../hands/tuning";
import { mouthOf } from "../scenes/table/peanut";

export const CIGAR = {
  /** An empty hand's wrist this near the box's middle, closing, takes a cigar out of it, metres. */
  boxReachM: 0.25,
  /** The cutter's middle this near the mouth end cuts it, metres. */
  cutReachM: 0.05,
  /** The foot this near the lit lighter lights it, metres. */
  flameReachM: 0.1,
  /** The mouth end this near the player's mouth is a draw, metres. */
  mouthM: 0.1,
  /** The lit foot this near the ashtray's middle is put out, metres. */
  ashtrayM: 0.06,
  /** The two ends in the cigar's own frame (the table's kind is 0.13 m long along z): the foot is lit, the mouth is cut. */
  foot: [0, 0, 0.065] as Vec3,
  mouth: [0, 0, -0.065] as Vec3,
} as const;

export interface CigarState {
  thing: string;
  cut: boolean;
  lit: boolean;
  litTick: number | null;
  drawTick: number | null;
}

export interface CigarMemory {
  state: CigarState | null;
  /** Was each empty hand closed on the last tick. */
  closed: Record<HandSide, boolean>;
  /** The cutter a hand has held open since it last closed its index finger: the next closing works it. */
  armed: Record<HandSide, string | null>;
  /** Was the mouth end at the player's mouth on the last tick. */
  atMouth: boolean;
  /** A cigar was asked of the table on this tick and is not yet in the world. */
  askedAt: number | null;
}

export const newCigarMemory = (): CigarMemory => ({ state: null, closed: { left: false, right: false }, armed: { left: null, right: null }, atMouth: false, askedAt: null });

export interface CigarCue {
  cue: "cigar.cut" | "cigar.light";
  id: string;
  at: Vec3;
}

export interface CigarStep {
  /** The box a cigar is to be made out of on this tick (the engine names the row), or null. */
  takeFrom: string | null;
  /** The state to write in world.shop.cigar, or null (he has none). */
  state: CigarState | null;
  cues: CigarCue[];
  /** True on the tick it was lit: the talk's name `cigar.light` is raised. */
  lighted: boolean;
}

const SIDES: readonly HandSide[] = ["left", "right"];
const isPlace = (v: unknown): v is Vec3 => Array.isArray(v) && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);
const isTurn = (v: unknown): v is Quat => Array.isArray(v) && v.length === 4 && v.every((n) => Number.isFinite(n));
const dist = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const turn = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};

/** The player's cigar in this world: a cigar the table made out of the box (data.made) that is not away, or null. */
export const playersCigarOf = (world: Readonly<World>): Thing | null => {
  const list = world.things?.list;
  if (!Array.isArray(list)) return null;
  for (const t of list) if (t && t.kind === "cigar" && t.where !== "away" && typeof t.data?.made === "string") return t;
  return null;
};

/** A thing's place and turn on this tick: as the grip holds it where a hand does, else its own. */
const poseOf = (world: Readonly<World>, t: Thing): { p: Vec3; q: Quat } | null => {
  for (const side of SIDES) {
    if (world.hands?.[side]?.holds !== t.id) continue;
    const held = world.hands?.more?.[side]?.thing;
    if (held && isPlace(held.p) && isTurn(held.q)) return { p: held.p, q: held.q as Quat };
  }
  return isPlace(t.p) && isTurn(t.q) ? { p: t.p, q: t.q as Quat } : null;
};

/** The two ends of the cigar in the room on this tick, or null where its pose is not known. */
export const cigarEndsOf = (world: Readonly<World>, cigar: Thing): { foot: Vec3; mouth: Vec3 } | null => {
  const pose = poseOf(world, cigar);
  if (pose === null) return null;
  const f = turn(pose.q, CIGAR.foot);
  const m = turn(pose.q, CIGAR.mouth);
  return { foot: [pose.p[0] + f[0], pose.p[1] + f[1], pose.p[2] + f[2]], mouth: [pose.p[0] + m[0], pose.p[1] + m[1], pose.p[2] + m[2]] };
};

const heldOfKind = (world: Readonly<World>, side: HandSide, kind: string): Thing | null => {
  const id = world.hands?.[side]?.holds;
  if (typeof id !== "string") return null;
  return world.things?.list?.find((t) => t && t.id === id && t.kind === kind) ?? null;
};

/**
 * One tick of the player's cigar. `doused`: the extinguisher was squeezed on this tick. Reads the world and the
 * tick's inputs, changes the memory alone, and gives what the engine is to write.
 */
export const cigarStep = (world: Readonly<World>, inputs: Readonly<Inputs> | undefined, tick: number, mem: CigarMemory, doused: boolean): CigarStep => {
  const out: CigarStep = { takeFrom: null, state: null, cues: [], lighted: false };
  const list = world.things?.list;
  if (!Array.isArray(list)) {
    mem.state = null;
    return out;
  }
  const cigar = playersCigarOf(world);
  if (cigar !== null) mem.askedAt = null;

  // TAKE: an empty hand closes at the box while he has none and none is on its way.
  for (const side of SIDES) {
    const hand = world.hands?.[side];
    const empty = hand?.tracked === true && hand.holds === null;
    const closed = empty && Number(hand.pinch) >= handsTuning.grabPinch;
    const closedAnew = closed && !mem.closed[side];
    mem.closed[side] = closed;
    if (!closedAnew || cigar !== null || mem.askedAt !== null || out.takeFrom !== null || !isPlace(hand?.wrist?.p)) continue;
    const box = list.find((t) => t && t.kind === "cigar_box" && t.where !== "away" && isPlace(t.p) && dist(t.p, hand!.wrist.p) <= CIGAR.boxReachM);
    if (box) {
      out.takeFrom = box.id;
      mem.askedAt = tick;
    }
  }

  if (cigar === null) {
    mem.state = null;
    mem.atMouth = false;
    for (const side of SIDES) mem.armed[side] = null;
    return out;
  }
  if (mem.state === null || mem.state.thing !== cigar.id) mem.state = { thing: cigar.id, cut: false, lit: false, litTick: null, drawTick: null };
  const state = mem.state;
  const ends = cigarEndsOf(world, cigar);

  // CUT: the held cutter at the mouth end, its hand's index finger closing anew.
  for (const side of SIDES) {
    const cutter = heldOfKind(world, side, "cigar_cutter");
    const raw = Number(inputs?.hands?.[side]?.pinch);
    const pinch = Number.isFinite(raw) ? raw : 0;
    const settled = Number(world.hands?.[side]?.gripBlend) >= 1;
    if (cutter === null || !settled) {
      mem.armed[side] = null;
      continue;
    }
    if (pinch <= handsTuning.releasePinch) mem.armed[side] = cutter.id;
    else if (pinch >= handsTuning.grabPinch && mem.armed[side] === cutter.id) {
      mem.armed[side] = null;
      const at = poseOf(world, cutter)?.p ?? null;
      if (!state.cut && ends !== null && at !== null && dist(at, ends.mouth) <= CIGAR.cutReachM) {
        state.cut = true;
        out.cues.push({ cue: "cigar.cut", id: cigar.id, at: [ends.mouth[0], ends.mouth[1], ends.mouth[2]] });
      }
    }
  }

  // OUT: the extinguisher's blast, or the lit foot pressed in the ashtray.
  if (state.lit) {
    const tray = ends === null ? undefined : list.find((t) => t && t.kind === "ashtray" && t.where !== "away" && isPlace(t.p) && dist(t.p, ends.foot) <= CIGAR.ashtrayM);
    if (doused || tray) {
      state.lit = false;
      state.litTick = null;
    }
  }

  // LIGHT: the foot in the flame of a lit lighter a hand holds.
  if (!state.lit && !doused && ends !== null && world.shop?.lighterLit === true) {
    for (const side of SIDES) {
      const lighter = heldOfKind(world, side, "lighter");
      if (world.shop.lighterThing !== undefined && lighter?.id !== world.shop.lighterThing) continue;
      const at = lighter === null ? null : (poseOf(world, lighter)?.p ?? null);
      if (at === null || dist(at, ends.foot) > CIGAR.flameReachM) continue;
      state.lit = true;
      state.litTick = tick;
      out.lighted = true;
      out.cues.push({ cue: "cigar.light", id: cigar.id, at: [ends.foot[0], ends.foot[1], ends.foot[2]] });
      break;
    }
  }

  // DRAW: cut and lit, the mouth end comes to his mouth.
  const mouth = world.hands?.head && isPlace(world.hands.head.p) && isTurn(world.hands.head.q) ? mouthOf(world) : null;
  const atMouth = ends !== null && mouth !== null && isPlace(mouth) && dist(ends.mouth, mouth) <= CIGAR.mouthM;
  if (atMouth && !mem.atMouth && state.cut && state.lit) state.drawTick = tick;
  mem.atMouth = atMouth;

  out.state = { thing: state.thing, cut: state.cut, lit: state.lit, litTick: state.litTick, drawTick: state.drawTick };
  return out;
};
