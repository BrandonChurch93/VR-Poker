// A bystander's response to public play, or a break in the talk. The marker
// clocks an upper-face file. It never makes a line, sound or caption.
import type { ShowcaseConfig } from "../core/config";
import type { ManState, World } from "../core/world";
import type { ManName } from "../game/events";
import { ACT_SECONDS, BAD_BEAT_KINDS, firstRowSince, gestureSample, hitsKnown } from "./acts";
import { liveOf } from "./live";
import { gestureSeconds } from "./gesture-pulse";
import type { FaceWorld } from "./types";

type Direction = NonNullable<ManState["witness"]>["id"];

function showdown(world: Readonly<World>, man: ManName, c: ShowcaseConfig): Direction | null {
  const g = world.game, result = g.view?.showdown;
  if (g.view?.stage !== "pot" || !g.pending || g.pending.actor !== c.game.dealer ||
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
  const release = s.witnessRelease;
  if (release && (a ? a.id !== release.id || a.since !== release.since : tick >= release.until))
    delete s.witnessRelease;
  const tail = !a ? s.witnessRelease : undefined;
  if (!a && !tail && toFiller !== span && !g.happenings.length) return;
  const next = a?.id ?? cue(world, man, tick, c, toFiller === span);
  const id = next ?? tail?.id;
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
  // Never hold the act open, consume another cue or read the player.
  // A superseding speaker can end the private release without changing
  // the original expression. Keep that decision even after speech ends.
  const interrupted = busy || world.talk.speaking.length || world.talk.started.length ||
    g.happenings.some(e => e.kind === "player_left");
  if (tail && interrupted) delete s.witnessRelease;
  if (!next) return;
  if (a) {
    if (busy && a.cut == null) a.cut = tick;
    const seconds = gestureSeconds(id);
    if (seconds && a.cut == null && !s.witnessRelease && (interrupted || tick >= a.since + span)) {
      const until = interrupted ? tick : a.since + Math.ceil(seconds * c.clock.tickHz);
      if (until > tick || tick < a.since + span) s.witnessRelease = { id, since: a.since, until };
    }
    if (tick >= a.since + span || (a.cut != null && tick >= a.cut + Math.round(liveOf(c).lineEaseSeconds * c.clock.tickHz))) delete s.witness;
    if (!s.witness && s.witnessRelease && (a.cut != null || tick >= s.witnessRelease.until)) delete s.witnessRelease;
    return;
  }
  if (!busy) {
    delete s.witnessRelease;
    s.witness = { id, since: tick };
    if (lull && g.view) s.lastLullHand = g.view.handNumber;
  }
}

const smooth = (t: number) => {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
};

/** The authored file runs once. On interruption hold its current frame
 * and let that frame go, even if another line or hit follows the first. */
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
  const phase = (Math.min(tick, cut) - since) / span;
  const tail = Math.min((since + span - tick) / ease, 1 - (tick - cut) / ease);
  return gestureSample(id, man, phase, smooth(tail), c);
}
