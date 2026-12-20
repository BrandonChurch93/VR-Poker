// Shop §7. Only the table can give him a stray. No order, busy time, line or
// random look: the same ordinary step runs underneath, even across a seek.
import { staringBack } from "../../../core/stare";
import type { Ctx, ManState, Thing, Vec3, World } from "../../../core/world";
import type { FaceWorld } from "../../../faces/types";
import type { ManName } from "../../../game/events";
import { cashPoseAt } from "../../men/cashplay";
import { gestureFree, stroke } from "../../men/gesture";
import { knownNextTick } from "../../men/known";
import type { LinePose } from "../../men/lineplay";
import { hasPhysical } from "../../men/physicals";
import { holdPointOf } from "../../table/cards";
import { glassReturnAt } from "../../table/glass-return";
import { SEATS } from "../../table/layout";
import { alwaysComesBack } from "../../table/queries";
import { halfOf, thingById } from "../../table/things";
import { len, lerp3, mul, norm, sub, tidy3 } from "./vec";

type Body = FaceWorld & Partial<Pick<World, "things">>;
// Donnie can flick the ten up from below with his right index instead
// of bringing the whole palm over it. Leave the last 13 mm of finger
// beyond the joint for the actual paper. The wrist is then within one
// puppet step of its resting place, ready to knock.
const flick = norm([-1, 1.27, 1.51]);
// Save the style on the reach, not on the thing: the table clears
// stackLiftTicks at launch while his glance is still easing away.
type Reach = NonNullable<ManState["handback"]> & { lift?: true; flick?: true };
// pathAt still holds on pathT0. Men's tick is the table's input tick + 1.
const heldSteps = (h: NonNullable<ManState["handback"]>, k: number) => Math.floor((h.leaves + 1 - h.since) / k) + 1;
const free = (w: Body, man: ManName, t: number, finishing = false) => {
  const s = w.men[man];
  return s.action === "idle" && gestureFree(s, t) && !s.inbox.some(r => r.action && !(finishing && r.must && r.action === "knock")) &&
    !s.lineId && !(s.faceLineUntil && s.faceLineUntil > t) && !s.catchMotion && !s.dip &&
    !s.counter && !s.homing && !s.showdownLoss && !hasPhysical(s) && (!s.gesture || s.gesture.done) &&
    !w.talk.speaking.some(l => l.speaker === man && l.startTick <= t && l.endTick > t && (l.cutTick == null || l.cutTick > t));
};

// Only finish an already drawn pose between body steps. His order is
// waiting in the inbox, untouched; the next step belongs to the knock.
const finishingFlick = (h: Reach, t: number, k: number) =>
  h.flick && h.share === 1 && t % k !== 0 && t <= h.leaves + 1 && t - t % k + k > h.leaves + 1;

// A matching id alone is insufficient: the same card can be dealt again.
// For a guide being lifted, the target is where it meets his hand, not
// its changing position out on the felt. Never follow a throw into the air.
function matches(o: Thing | undefined, man: ManName, leaves: number, t: number): o is Thing {
  if (!o || o.heldBy || o.data.keptBy || o.data.broken || !alwaysComesBack(o) ||
      o.data.path !== true || o.data.pathT0 !== leaves || o.data.mvKind ||
      o.where !== (t <= leaves + 1 ? "man" : "air")) return false;
  const [x, y, z] = holdPointOf(man);
  return o.data.fromX === x && o.data.fromY === y && o.data.fromZ === z;
}

export function uncoverHandback(s: ManState) {
  const h = s.handback;
  if (!h?.rest) return;
  s.lookAt = h.rest.lookAt;
  s.lookPoint = h.rest.lookPoint;
  if (h.rest.handR) s.handR = h.rest.handR;
  delete h.rest;
}

export function stepHandback(w: World, man: ManName, t: number, ctx: Ctx, player: () => Vec3) {
  const s = w.men[man], k = ctx.clock.tickHz / ctx.clock.puppetStepHz;
  const old = s.handback;
  if (old && !matches(thingById(w.things, old.id), man, old.leaves, t)) delete s.handback;
  // Simultaneous strays leave the same hand. Don't restart its approach.
  if (!s.handback) for (const e of w.things.happened) {
    if (e.what !== "came_back" || e.on !== man) continue;
    const o = thingById(w.things, e.id), leaves = o?.data.pathT0;
    if (typeof leaves !== "number" || !Number.isFinite(leaves) || leaves < t || !matches(o, man, leaves, t)) continue;
    const at = holdPointOf(man);
    at[1] += halfOf(o);
    const reach: Reach = { id: o.id, since: Math.ceil(t / k) * k, leaves, at, share: 0 };
    if (o.kind === "stack" && typeof o.data.stackLiftTicks === "number") reach.lift = true;
    s.handback = reach;
    break;
  }
  const h: Reach | undefined = s.handback;
  if (!h) return;
  const piece = thingById(w.things, h.id)!;
  const dealer = man === ctx.config.game.dealer;
  // A stray already waiting when his other handwork ends may still
  // get a reach. A reach interrupted once must never spring back up.
  // His glass already occupies that hand. Wait only on the gesture:
  // the stray still leaves and lands on the table's original clock.
  const finishing = finishingFlick(h, t, k);
  if (glassReturnAt(w.things, man, t) || !free(w, man, t, finishing) || staringBack(man, s, t, ctx.config) || cashPoseAt(w, man, t, k) ||
      (dealer && w.game.view?.stage === "deal")) {
    if (h.share || t >= h.leaves) delete s.handback;
    else h.since = Math.ceil((t + 1) / k) * k;
    return;
  }
  if (!h.share && h.since > h.leaves + 1) { delete s.handback; return; }
  if (t < h.since) return;
  const step = Math.floor((t - h.since) / k);
  const held = heldSteps(h, k);
  if (t % k === 0) {
    // Release from the last held point. A known turn or line shortens
    // the gesture, never the move. Short gaps get a smaller reach.
    // The dealer also turns to the next seat when another man finishes.
    const turn = dealer && w.game.pending?.what === "turn" ? w.game.nextStepTick : null;
    const due = Math.min(turn ?? Infinity, s.nextBusinessAt, knownNextTick(w, man, s, t, ctx.clock.tickHz, true, true));
    const span = Math.min(8, Math.max(5, Math.floor((due - h.since + k) / (2 * k))));
    // A guide can rise in just two steps. Meet it from underneath, then
    // withdraw over seven steps (inside even the shortest flight + slide).
    const approach = Math.min(step + 1, held) / Math.min(span, Math.max(2, held));
    const release = 1 - Math.max(0, step + 1 - held) / 7;
    // A turn is decided on the table tick; its order can first own the
    // next puppet step. Only use this final idle pose if the ten leaves
    // in it. Lines, business and an actual order still take precedence.
    const last = h.since + (held - 1) * k;
    const quick = man === "Donnie" && h.lift && (!h.share || h.flick) && w.game.pending?.what === "turn" &&
      w.game.pending.actor === man && w.game.nextStepTick === last && due === last &&
      s.nextBusinessAt > last && !w.talk.coming.some(l => l.speaker === man && l.cutTick === null && l.startTick <= last);
    if (quick) h.flick = true;
    h.share = stroke(Math.min(approach, release, quick ? (due + k - t) / k : (due - t) / (span * k)), held <= 4 ? 0.015 : 0.1);
    if (!h.share) { delete s.handback; return; }
    h.player = player();
  }
  h.rest = { lookAt: s.lookAt, lookPoint: s.lookPoint, handR: s.handR };
  if (finishing && s.inbox.some(r => r.action)) return;
  // Don't swivel his shoulders to stare behind his seat. Pick up the
  // incoming paper within a hand's length of the catch, then look up.
  const rising = h.lift && piece.where === "man";
  const glance = stroke((step - (h.lift ? held - 1 : 3)) / 5);
  s.lookAt = glance < 0.5 && (!h.lift || rising) ? h.id : "You";
  const focus = rising ? lerp3(h.at, piece.p, 0.2 / Math.max(0.2, len(sub(piece.p, h.at)))) : h.at;
  s.lookPoint = tidy3(lerp3(s.lookPoint, lerp3(focus, h.player ?? h.at, glance), Math.min(1, 2 * h.share)));
  // On short lifts the fingers span the last part; don't move the stand-in's entire wrist that far.
  if (s.handR) s.handR = tidy3(lerp3(s.handR, h.at, h.share * Math.min(1, held / 4)));
}

export function handbackPoseAt(w: Body, man: ManName, t: number, k: number): LinePose | null {
  const h: Reach | undefined = w.men[man].handback;
  if (!h?.rest && w.things && free(w, man, t)) {
    const glass = glassReturnAt(w.things, man, t);
    if (glass) {
      const [x, z] = SEATS[man].facing;
      return { id: "handback", step: Math.floor((t - glass.since) / k),
        R: { at: glass.at, along: norm([x + 0.4 * z, -0.25, z - 0.4 * x]), share: glass.share, lift: 0.045 } };
    }
  }
  if (!h?.rest || !w.things || !free(w, man, t, finishingFlick(h, t, k))) return null;
  const piece = thingById(w.things, h.id);
  if (!matches(piece, man, h.leaves, t)) return null;
  const [x, z] = SEATS[man].facing;
  if (h.flick) {
    return { id: "handback", step: Math.floor((t - h.since) / k),
      R: { at: sub(holdPointOf(man), mul(flick, 0.013)), along: flick, share: h.share, lift: 0.003 } };
  }
  // Reach inward from his right. For a brief lift the palm turns up
  // instead of carrying the wrist all the way over the guide.
  const short = heldSteps(h, k) <= 4;
  const along = short ? norm([x + 1.3 * z, 0.9, z - 1.3 * x]) : norm([x + 0.4 * z, -0.25, z - 0.4 * x]);
  return { id: "handback", step: Math.floor((t - h.since) / k),
    R: { at: h.at, along, share: h.share, lift: short ? 0.003 : 0.01 } };
}
