// Script directions on the body clock. The player's action, the first spoken
// word, and the first time a hand is free can all have different ticks.
import type { ManState, World } from "../../core/world";
import { config } from "../../core/config";
import type { ManName } from "../../game/events";
import { COINS } from "../../shop/coins";
import { LINE } from "../table/layout";
import { potOf } from "../table/money";
import { halfOf } from "../table/things";
import { alreadyAnswered, eyesOnly, hasPhysical, peanutLook } from "./physicals";
import { knownNextTick } from "./known";
import { contactSpans } from "./contactbeats";
import { cashPoseAt } from "./cashplay";

// Rise, time at the target, recovery in whole puppet steps. Allow enough
// room to come down after a short line, in particular Vince's "We're even."
const spans: Record<string, readonly [number, number, number]> = {
  ...contactSpans,
  "B8.01": [10, 3, 11], "B8.06": [14, 7, 14],
  // The pile is beside his resting hand. A short cover and release
  // fits before even the first ante, without looking ahead to his words.
  "B9.07": [7, 3, 7], "B9.11": [6, 3, 6],
  // Glances on the impact clock only. A spoken-only take uses its own duration.
  "C6.07": [8, 8, 14], "C6.09": [6, 9, 6],
  "glass.vince": [12, 7, 12], "glass.donnie": [12, 7, 12],
  "C14.07": [12, 8, 12], "toothpick.vince": [16, 8, 16],
  "E5.04": [13, 4, 13],
  "G3.07": [12, 18, 12], "G3.15": [24, 12, 14], "G3.16": [11, 12, 11],
  // Donnie leans back on the same beat he raises his hand. Borrow one step
  // from the hold for that rise; keep the recovery and its end tick (B10227).
  "G4.03": [8, 22, 8], "G4.10": [18, 15, 17], "G4.24": [11, 16, 11],
  "G5.03": [17, 12, 17], "G5.05": [13, 19, 13], "G5.06": [8, 26, 8], "G5.07": [12, 12, 12],
  "cheek.vince": [13, 9, 13], "cheek.donnie": [13, 10, 13],
  "G5.11": [18, 20, 18], "G5.12": [26, 6, 18], "G5.16": [17, 17, 17], "G5.17": [16, 9, 16],
  "H1.05": [10, 6, 10], "H1.08": [6, 10, 6], "H1.13": [16, 10, 16], "H1.14": [17, 12, 17], "H1.17": [9, 17, 9],
};
// A quick check behind the ear with his free right hand. Six full
// contact poses (both endpoints inclusive), then a whole step at rest.
// Only selected before booking; a running stroke never changes pace.
const fanCheckSpan = [12, 5, 12] as const;
const heatFanSpan = [10, 5, 10] as const;
const spanOf = (g: { id: string; fanCheck?: true; heatFan?: true }) =>
  g.fanCheck ? fanCheckSpan : g.heatFan && g.id === "heat.donnie" ? heatFanSpan : spans[g.id]!;
const freeActions = new Set([
  "idle", "lean in", "lean back", "turn to the player", "turn to a man", "nod", "laugh",
  "look at the player", "look at another man", "drum the rail", "fix his hair", "smooth his jacket",
]);
export const handFree = (s: ManState, side: "R" | "L") =>
  !(side === "L" && s.cards === "held") && !s.carried?.some(c => c.hand === side);
export const gestureFree = (s: ManState, tick: number) =>
  freeActions.has(s.action) && (s.busyUntil == null || s.busyUntil <= tick) &&
  !s.awaits?.length && !s.queue?.length && handFree(s, "R");

// An ante or a win in flight does not belong to the gesture. Bracket the
// settled pot, measuring its top separately from its centre on the felt.
export function coverOf(things: World["things"]) {
  let top = -Infinity, x0 = Infinity, x1 = -Infinity, z0 = Infinity;
  for (const t of potOf(things)) {
    if (t.where !== "table" || t.heldBy || t.data.path || !t.p.every(Number.isFinite) ||
        Math.hypot(t.p[0], t.p[2]) > LINE.radius || t.v.some(v => Math.abs(v) > 0.001)) continue;
    top = Math.max(top, t.p[1] + halfOf(t));
    x0 = Math.min(x0, t.p[0]); x1 = Math.max(x1, t.p[0]);
    z0 = Math.min(z0, t.p[2]);
  }
  if (!Number.isFinite(top)) return null;
  const x = Math.max(-0.022, Math.min(0.022, (x0 + x1) / 2));
  return { x, top, z: Math.min(-0.028, Math.max(-0.064, z0)) };
}

// Short shoulders on each end of a near-linear stroke. A conventional
// smoothstep covers half the distance in its middle third, too abrupt at 15 Hz.
export function stroke(t: number, edge = 0.1): number {
  if (t <= 0 || t >= 1) return t <= 0 ? 0 : 1;
  if (t > 1 - edge) return 1 - stroke(1 - t, edge);
  return (t < edge ? t * t / (2 * edge) : t - edge / 2) / (1 - edge);
}

// Read the same stroke in the shop's live reach and in the pose the next
// action starts from. The receipt begins the way back, not another reach.
export function coinStepAt(shop: Readonly<World["shop"]>, tick: number, k: number) {
  const r = shop.coinReach, took = shop.coinsTaken?.at(-1);
  const at = r?.at ?? took?.at;
  if (!at || !at.every(Number.isFinite)) return null;
  const since = r?.since ?? (took!.tick - 1);
  const step = Math.floor((tick - since) / k);
  const share = r ? stroke(step * k / COINS.approachTicks) : 1 - stroke(step * k / COINS.recoverTicks);
  return step >= 0 && share > 0 ? { at, step, share } : null;
}

export function gestureAt(s: ManState, tick: number, k: number) {
  return gestureStep(s.gesture, tick, k);
}

export function gestureStep(g: Pick<NonNullable<ManState["gesture"]>, "id" | "since" | "done" | "fanCheck" | "heatFan"> | undefined, tick: number, k: number) {
  if (!g || g.done || g.since == null || tick < g.since || !spans[g.id]) return null;
  const [rise, hold, fall] = spanOf(g);
  const step = Math.floor((tick - g.since) / k);
  // Reserve a full step at either end for the short money covers to
  // accelerate and settle. The hand must still be back before his ante.
  const edge = g.id === "B9.11" ? 0.18 : g.id === "B9.07" ? 0.15 : 0.1;
  const phase = stroke(Math.min(step / rise, (rise + hold + fall - step) / fall), edge);
  // lineplay lifts the wrist on a parabola. Its first quarter travels
  // furthest, so spend more of the free-hand check there, both ways.
  // Keep the endpoints, the contact plateau and the normal strokes exact.
  const share = g.fanCheck ? phase - 0.24 * phase * (1 - phase) : phase;
  return { id: g.id, step, rise, hold, fall, share };
}

// The free right hand may fan the heat away. The left keeps the cards.
// Use only the original, still unplayed receipt, never a line or a repeat.
function flameWindow(world: Readonly<World>, man: ManName, tick: number, k: number, hz: number) {
  const s = world.men[man], g = s.gesture!, { view, pending, waitingSince } = world.game;
  if (!view || !pending || world.game.over || !view.stillIn.includes(man) ||
      !((man === "Donnie" && g.id === "heat.donnie" && g.event === "use.lighter.flame.donnie") ||
        (man === "Vince" && g.id === "C9.04" && g.event === "use.lighter.flame.vince")) ||
      g.cue !== s.replies?.seen[g.id] || g.until !== g.cue + 2 + 96*k ||
      s.replies?.waiting.length || s.clipperCue || s.lineId || s.heldBusiness || s.handback ||
      s.showdownLoss || s.cards !== "held" || s.carried.length || s.inbox.some(r => r.action) ||
      world.shop.serve || world.things.owed?.some(r => r.hand === man && r.stacks > 0) ||
      cashPoseAt(world,man,tick,k) || world.things.list.some(t => t.kind === "glass" &&
        t.owner === man && t.data.glassSince != null)) return;
  const gap = knownNextTick(world,man,s,tick,hz,false,true) - tick;
  const [up,on,down] = spans[g.id]!;
  if (tick >= g.until) {
    // The deal can leave him reading the fan until the round opens.
    // At most two puppet steps to see the actual first turn. Never
    // borrow time from that turn, or keep waiting once it's known.
    if (tick >= g.until + 2*k || view.stage !== "before_draw" || s.action !== "idle" ||
        s.before?.action !== "look at his cards" || s.before.since <= g.cue) return;
    if (pending.what === "open_round") return tick + k < g.until + 2*k;
    if (pending.what === "turn" && waitingSince >= tick - k && waitingSince <= tick &&
        gap >= k * (up + on + down + 1)) g.since = tick;
    return;
  }
  // Just the initial recoil. No second chance after a bet, no assumption
  // that a voice might keep the poker clock waiting longer.
  if (man === "Donnie" && s.action === "lean back" && s.actionSince === tick &&
      s.args.includes(g.event) && tick === Math.ceil((g.cue + 2) / k) * k &&
      ((view.stage === "after_draw" && pending.what === "open_round") ||
       (view.stage === "showdown" && pending.what === "show" && pending.actor === man)) &&
      gap >= k * (heatFanSpan[0] + heatFanSpan[1] + heatFanSpan[2] + 1)) {
    g.heatFan = true;
    g.since = tick;
  }
}

// A booked stroke (even one cut short) is final. Only an unstarted
// direction with its own uninterrupted words may use a later gap.
function missedCut(world: Readonly<World>, man: ManName, tick: number, k: number, hz: number) {
  const s = world.men[man], c = s.clipperCue;
  if (!c) return;
  const g = s.gesture, view = world.game.view;
  if (!view || view.handNumber !== c.hand || world.game.over || view.stage === "over" ||
      tick < c.cue || tick >= c.cue + 192*k || (g?.id === c.id && g.since != null)) {
    delete s.clipperCue;
    return;
  }
  const voice = world.talk.speaking.find(l => l.speaker === man && l.lineId === c.id &&
    l.setOffTick === c.cue && l.momentId === (man === "Sal" ? "G5.m05" : "G5.m02"));
  if (voice && voice.cutTick == null && voice.startTick <= tick && tick < voice.endTick &&
      g?.id === c.id && g.cue === (man === "Sal" ? voice.startTick : c.cue))
    c.end = voice.endTick;
  if (c.end == null) return;
  if (voice?.cutTick != null || (!voice && tick < c.end) || tick >= c.end + 96*k) {
    delete s.clipperCue;
    return;
  }
  if (tick < c.end || g || s.replies?.waiting.length || s.heldBusiness || s.handback || s.homing ||
      s.showdownLoss || s.counter || s.catchMotion || s.dip || s.lineId || s.carried.length ||
      !gestureFree(s,tick) || s.inbox.some(r => r.action) || world.shop.serve ||
      world.things.owed?.some(r => r.hand === man && r.stacks > 0) || cashPoseAt(world,man,tick,k) ||
      world.things.list.some(t => t.kind === "glass" && t.owner === man && t.data.glassSince != null)) return;
  const [up,on,down] = spans[c.id]!;
  const gap = knownNextTick(world,man,s,tick,hz,false,true) - tick;
  const short = gap < k * (up + on + down);
  if (short) {
    const pending = world.game.pending;
    if (man !== "Donnie" || s.action !== "idle" || s.cards !== "held" || s.lineUntil !== c.end ||
        pending?.what !== "turn" || pending.actor === man ||
        gap < k * (fanCheckSpan[0] + fanCheckSpan[1] + fanCheckSpan[2] + 1)) return;
  }
  // No wait in the physical queue. The normal booking below gets one
  // step to accept this, with all its existing guards and no new speech.
  s.gesture = { event:c.event, id:c.id, cue:c.cue, until:tick+k };
  if (short) s.gesture.fanCheck = true;
  delete s.clipperCue;
}

export function stepGesture(world: Readonly<World>, man: ManName, tick: number, k: number, hz = config.clock.tickHz): void {
  const s = world.men[man];
  const id = s.lineId;
  const waiting = s.replies?.waiting;
  const late = s.replies?.late;
  if (waiting?.length) {
    for (let i = waiting.length - 1; i >= 0; --i) {
      const row = waiting[i]!;
      if (tick < row.until) continue;
      if (late && row.event === late.event && row.cue === late.cue) late.expired = true;
      waiting.splice(i, 1);
    }
    if (waiting.length && (!s.gesture || s.gesture.done ||
        (!s.gesture.event && s.gesture.id !== "H1.05" && s.gesture.since == null))) {
      s.gesture = waiting.shift()!;
    }
  }
  // "Slow" is his verdict, never a second block during the ante.
  if (id && id !== "H1.05" && !peanutLook(id) && spans[id] && !hasPhysical(s) && s.lineSince <= tick &&
      (s.gesture?.id !== id || s.gesture.cue !== s.lineSince) &&
      !alreadyAnswered(s, id, world.talk.speaking.find(l => l.speaker === man &&
        l.lineId === id && l.startTick === s.lineSince)?.setOffTick) &&
      !(s.gesture?.id === "H1.05" && tick < s.gesture.until)) {
    s.gesture = { id, cue: s.lineSince, until: s.lineUntil };
  }
  // A receipt is not a stroke. Talk publishes a start at S after the men have
  // stepped. They next read it at S+1, posing for T=S+2 or the first multiple
  // of k after it. Offer an expired receipt on that step only, through the
  // same full booking check as a fresh touch. Never delay a bet or a line.
  let retry = false;
  if (late && s.replies) {
    if (man !== "Vince" || world.game.view?.handNumber !== late.hand || world.game.view.stage === "none" ||
        world.game.view.stage === "over" || world.game.over || s.replies.seen[late.id] !== late.cue) delete s.replies.late;
    else if (late.expired && id === late.id && tick === Math.ceil((s.lineSince + 2) / k) * k &&
        world.talk.speaking.some(l => l.speaker === man && l.lineId === id && l.startTick === s.lineSince &&
          l.setOffTick === late.cue && l.cutTick === null && tick < l.endTick)) {
      delete s.replies.late;
      if (!s.gesture && !waiting?.length) {
        s.gesture = { id, event: late.event, cue: late.cue, until: s.lineUntil };
        retry = true;
      }
    }
  }
  if (s.clipperCue) missedCut(world,man,tick,k,hz);
  const g = s.gesture;
  if (!g) return;
  const posing = gestureAt(s, tick, k);
  if (posing && posing.step >= posing.rise + posing.hold + posing.fall) g.done = true;
  // A cut is not an invitation to play the rest of the line later.
  if (!g.event && g.id !== "H1.05" && tick < g.until && (s.lineId !== g.id || s.lineSince !== g.cue)) g.done = true;
  if (!g.done) {
    // Vince can finish reacting to a flash as he takes the camera. The
    // catch blends from the live hand pose; deleting that pose on its
    // second step snaps the wrist back to rest. Don't start a new one.
    const counterFree = !s.counter || (s.counter.man === "Vince" && g.since != null);
    const free = gestureFree(s, tick) && !world.things.peanutActs?.some(a => a.man === man) &&
      (!(g.fanCheck || g.heatFan || ((g.id === "C9.04" || g.id === "heat.donnie") &&
        g.since != null && g.since >= g.until)) ||
        (s.cards === "held" && !s.carried.length && !s.handback && !s.heldBusiness &&
        !s.showdownLoss && !cashPoseAt(world,man,tick,k))) &&
      (!g.event || (counterFree && !s.catchMotion && !s.dip && !s.homing &&
        !(man === "Donnie" && (world.shop.coinReach || coinStepAt(world.shop, tick, k))) &&
        !world.shop.dartHeld?.some(d => d.man === man))) &&
      (g.id !== "E5.04" || (man === "Sal" && !s.carried?.length && !!coverOf(world.things)));
    if (g.since == null) {
      if (free && tick < g.until) {
        // A player can touch his hair between the call and his own ante.
        // Don't start a two-handed trip that the next wager will cut in half.
        // A glance by itself doesn't borrow a wrist or postpone the game.
        const [up, on, down] = spanOf(g);
        if (!g.event || eyesOnly(g.id) ||
            tick + k * (up + on + down) <= knownNextTick(world, man, s, tick, hz, false, true)) g.since = tick;
      }
      if (free && g.since == null && (g.id === "C9.04" || g.id === "heat.donnie") &&
          flameWindow(world,man,tick,k,hz)) return;
    } else if (!free) g.done = true;
  }
  if (late && s.replies?.late === late && g.event === late.event && g.cue === late.cue) {
    if (g.since != null || g.done) delete s.replies.late;
    else if (tick >= g.until) late.expired = true;
  }
  if ((retry && g.since == null) || (g.event && g.done) || (tick >= g.until && (g.done || g.since == null))) delete s.gesture;
}
