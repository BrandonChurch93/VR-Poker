// A bystander's response to public play, or a break in the talk. The script's
// sounds are missing; not one of their jaw-only files is played. The id here
// identifies the direction, not a line, sound, caption, or frame on the face.
import type { ShowcaseConfig } from "../core/config";
import type { ManState, World } from "../core/world";
import type { ManName } from "../game/events";
import { ACT_SECONDS, BAD_BEAT_KINDS, firstRowSince, hitsKnown } from "./acts";
import { liveOf } from "./live";
import type { FaceWorld } from "./types";

type Direction = NonNullable<ManState["witness"]>["id"];

function showdown(world: Readonly<World>, man: ManName, c: ShowcaseConfig): Direction | null {
  const g = world.game, result = g.view?.showdown;
  if (g.view?.stage !== "pot" || g.pending?.actor !== c.game.dealer ||
      result?.endedBy !== "showdown" || result.winners.length !== 1) return null;
  const winner = result.winners[0];
  const won = result.shown.find(x => x.seat === winner);
  if (!won || winner === man || result.shown.some(x => x.seat === man)) return null;
  const lost = result.shown.filter(x => x.seat !== winner);
  if (!lost.length) return null;

  // The announcement and the actual push may be many seconds apart. Decide
  // once from the same public result at either wait: no second reaction.
  const named = g.pending.what === "push_pot";
  if (man === "Sal") return named ? "F1.09" : null;
  if (man !== "Donnie") return null;
  if (lost.some(x => BAD_BEAT_KINDS.includes(x.handKind))) return named ? "F1.37" : null;
  if (won.handKind !== "two_pair" && BAD_BEAT_KINDS.includes(won.handKind)) return named ? "F1.38" : null;
  // Same dollars and boundary as the talk's big pots. Never use what is
  // left in the middle after the push, nor the value of a private hand.
  return g.pending.what === "end_hand" && result.potStacks * c.game.stackValue >= c.game.smallPotUnder
    ? "F1.36" : null;
}

function cue(world: Readonly<World>, man: ManName, tick: number, c: ShowcaseConfig, lull: boolean): Direction | null {
  const g = world.game, v = g.view;
  if (!v || !v.handNumber && v.stage !== "pot") return null;
  if (v.stage === "pot") {
    if (g.waitingSince + 1 !== tick) return null;
    const id = showdown(world, man, c);
    const event = id === "F1.36" ? "pot_pushed" : "pot_ended";
    return id && g.happenings.some(e => e.kind === event && e.tick === g.waitingSince) ? id : null;
  }
  if (v.stage === "before_draw" || v.stage === "after_draw") {
    // A bet of his was raised. Neither the reason for the raise nor either
    // man's cards, rank or bluff state is public. A free fold is public too.
    for (const e of g.happenings) {
      if (e.kind !== "move" || e.tick !== tick - 1 || e.hand !== v.handNumber ||
          e.round !== v.round || e.seat === man) continue;
      if (e.move === "raise" && e.raisedWhose === man) return man === "Sal" ? "F1.07" : "F1.43";
      if (man === "Donnie" && e.seat === "You" && e.move === "fold" && e.foldedWhenCheckWasFree) return "F1.43";
    }
  }
  // Finish just as the talk can try D5 ("Kid, you're humming."). It can
  // still choose any of its rows, or silence. Never read or draw a pick.
  if (!lull || man !== "Donnie" || world.men.Donnie.lastLullHand === v.handNumber ||
      !["ante", "before_draw", "draw", "after_draw"].includes(v.stage)) return null;
  if (v.phase === "late") return "F1.46";
  return world.room.radio.pieceId ? "F1.40" : "F1.39";
}

// The men have already taken their step. This is never a request to start,
// queue or delay anything. An unavailable observer misses the cue entirely.
export function stepWitness(world: World, man: ManName, tick: number, c: ShowcaseConfig,
  toFiller: number | null = null, siren = false): void {
  if (man === "Vince") return;
  const s = world.men[man], a = s.witness, g = world.game;
  const span = Math.round(ACT_SECONDS * c.clock.tickHz);
  if (!a && toFiller !== span && !g.happenings.length) return;
  const id = a?.id ?? cue(world, man, tick, c, toFiller === span);
  if (!id) return;
  const lull = id === "F1.39" || id === "F1.40" || id === "F1.46";
  const bet = id === "F1.07" || id === "F1.43";
  // A tell is visible to the table before the next four-tick puppet step.
  // Read both edges, so a quick change cannot allow a gesture between them.
  const still = man === "Donnie" && (s.tells.includes("donnie_goes_quiet") ||
    g.view?.seats.Donnie.tellsShowing.includes("donnie_goes_quiet"));
  const broken = lull && (world.shop.boomboxPlaying ||
    toFiller !== span - (tick - (a?.since ?? tick)) ||
    (id === "F1.40" && (!world.room.radio.pieceId || world.room.radio.since >= (a?.since ?? tick))) ||
    (id === "F1.39" && world.room.radio.pieceId !== null) ||
    g.happenings.some(e => e.kind === "move" || e.kind === "hand_started" || e.kind === "ante_paid" || e.kind === "hand_ended"));
  // Sal's turn to the player (src/scenes/sal/puppet/actions.ts, TURN_TO_PLAYER) is his body going with his
  // eyes as the player's turn begins; it has no face of its own. His frown at the raise (F1.07) may run
  // above it. Nothing is asked of the turn and nothing waits for the frown; every other action ends it.
  const turning = id === "F1.07" && s.action === "turn to the player";
  const busy = g.over || g.view?.nightOver || siren || still || broken ||
    (s.action !== "idle" && !turning) || (s.busyUntil != null && tick < s.busyUntil) ||
    s.dip || s.counter || s.catchMotion || s.homing || (s.gesture && !s.gesture.done) ||
    s.replies?.waiting.length || s.carried.length || (!bet && s.cards === "held") || s.queue.length || s.awaits.length ||
    s.lineId || s.faceLineId || world.talk.speaking.some(l => (lull || l.speaker === man) && l.cutTick === null && l.endTick > tick) ||
    (s.startledAt != null && tick - s.startledAt < span);
  if (a) {
    if (busy && a.cut == null) a.cut = tick;
    if (tick >= a.since + span || (a.cut != null && tick >= a.cut + Math.round(liveOf(c).lineEaseSeconds * c.clock.tickHz))) delete s.witness;
    return;
  }
  if (!busy) {
    s.witness = { id, since: tick };
    if (lull && g.view) s.lastLullHand = g.view.handNumber;
  }
}

const smooth = (t: number) => {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
};

/** A short live gesture above the mouth. Delays and holds are in units of
 * the normal line ease; the first and last values are always zero. */
export function witnessAt(world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig) {
  const a = world.men[man]?.witness;
  if (!a || man === "Vince" || (man === "Sal") !== (a.id === "F1.07" || a.id === "F1.09")) return null;
  const { since, id } = a, span = Math.round(ACT_SECONDS * c.clock.tickHz);
  if (tick < since || tick >= since + span) return null;
  const live = liveOf(c), ease = Math.max(1, Math.round(live.lineEaseSeconds * c.clock.tickHz));
  // The talk steps after the men. Respect its row on the very first draw,
  // before the next step can record the cut, as well as a hit on that tick.
  const row = firstRowSince(world, man, since - 1, tick);
  const hit = hitsKnown(world, man, tick, span)[0];
  const cut = Math.min(a.cut ?? Infinity, row ?? Infinity, hit ?? Infinity);
  if (cut <= since || tick >= cut + ease) return null;
  const time = (Math.min(tick, cut) - since) / ease;
  const tail = Math.min((since + span - tick) / ease, 1 - (tick - cut) / ease);
  const pulse = (start: number, peak: number, hold: number, end: number) =>
    smooth(Math.min((time - start) / (peak - start), (end - time) / (end - hold), tail));
  const values: Record<string, number> = {};
  const up = live.browUpMix, pinch = live.temperMix;
  if (id === "F1.07") {
    // Sal dismisses the raise: a heavy, short frown, then the nose creases.
    const drop = pulse(0, 1, 1.25, 2.5), nose = pulse(.5, 1.5, 1.75, 3.5);
    values.browDownLeft = pinch.browDownLeft * drop;
    values.browDownRight = pinch.browDownRight * .85 * drop;
    values.noseSneerLeft = pinch.noseSneerLeft * nose;
    values.noseSneerRight = pinch.noseSneerRight * nose;
  } else if (id === "F1.09") {
    // Sal sees the loss: inner brow first, a rueful narrowing after it.
    // Out by tick 42: he can start naming the pot at tick 44.
    values.browInnerUp = up.browInnerUp * .8 * pulse(0, 1, 1.5, 3.25);
    values.eyeSquintLeft = pinch.eyeSquintLeft * pulse(.75, 1.75, 2, 3.5);
    values.eyeSquintRight = pinch.eyeSquintRight * pulse(.75, 1.75, 2, 3.5);
  } else if (id === "F1.37") {
    // Donnie winces at the beat. Squeeze then release, nose trailing.
    const wince = pulse(0, 1, 1.25, 2.75), nose = pulse(.25, 1.25, 1.5, 3.25);
    values.eyeSquintLeft = pinch.eyeSquintLeft * wince;
    values.eyeSquintRight = pinch.eyeSquintRight * wince;
    values.noseSneerLeft = pinch.noseSneerLeft * nose;
    values.noseSneerRight = pinch.noseSneerRight * nose;
  } else if (id === "F1.38") {
    // Impressed by trips or better: a cocked brow, the other follows less.
    values.browOuterUpLeft = up.browOuterUpLeft * pulse(.25, 1.5, 2.5, 4.5);
    values.browOuterUpRight = up.browOuterUpRight * .4 * pulse(1, 2, 2.5, 4);
  } else if (id === "F1.39") {
    // Without the radio his eyebrows chase two uneven notes, out of time.
    values.browOuterUpRight = up.browOuterUpRight * .8 * pulse(0, 1, 1.25, 3);
    values.browOuterUpLeft = up.browOuterUpLeft * .65 * pulse(1.75, 3.25, 3.5, 5.75);
  } else if (id === "F1.40") {
    // Two equal beats with the radio, the second one smaller.
    const beat = pulse(0, 1, 1.25, 2.5) + .65 * pulse(2.5, 3.5, 3.75, 5);
    values.browInnerUp = up.browInnerUp * .6 * beat;
    values.browOuterUpRight = up.browOuterUpRight * .35 * beat;
    values.browOuterUpLeft = up.browOuterUpLeft * .35 * beat;
  } else if (id === "F1.43") {
    // A quick, one-sided scoff at somebody's move.
    values.eyeSquintLeft = pinch.eyeSquintLeft * pulse(0, 1, 1.25, 2.75);
    values.noseSneerLeft = pinch.noseSneerLeft * pulse(0, 1, 1.75, 3.5);
    values.browOuterUpRight = up.browOuterUpRight * .7 * pulse(.5, 1.5, 2, 3.5);
  } else if (id === "F1.46") {
    // Fighting a yawn late in the night. Eye squeeze, then an effort to
    // look alert. No eyelid closure is substituted for an actual blink.
    const squeeze = pulse(0, 2, 3.25, 5);
    values.eyeSquintLeft = pinch.eyeSquintLeft * squeeze;
    values.eyeSquintRight = pinch.eyeSquintRight * squeeze;
    values.browInnerUp = up.browInnerUp * .75 * pulse(2.5, 4, 4.5, 6);
  } else {
    // The long look as the money goes: a slower, sustained double lift.
    const lift = pulse(.5, 2.25, 4, 6);
    values.browInnerUp = up.browInnerUp * lift;
    values.browOuterUpLeft = up.browOuterUpLeft * .8 * lift;
    values.browOuterUpRight = up.browOuterUpRight * .8 * lift;
  }
  return { id, values };
}
