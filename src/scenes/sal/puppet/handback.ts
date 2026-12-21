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
import { atPass, fanPad, fanSteps } from "../../table/fan-pass";
import { glassReturnAt } from "../../table/glass-return";
import { SEATS } from "../../table/layout";
import { alwaysComesBack } from "../../table/queries";
import { halfOf, thingById } from "../../table/things";
import { lerp3, norm, tidy3 } from "./vec";

type Body = FaceWorld & Partial<Pick<World, "things">>;
// pathAt still holds on pathT0. Men's tick is the table's input tick + 1.
const heldSteps = (h: NonNullable<ManState["handback"]>, k: number) => Math.floor((h.leaves + 1 - h.since) / k) + 1;
const free = (w: Body, man: ManName, t: number) => {
  const s = w.men[man];
  return s.action === "idle" && gestureFree(s, t) && !s.inbox.some(r => r.action) &&
    !s.lineId && !(s.faceLineUntil && s.faceLineUntil > t) && !s.catchMotion && !s.dip &&
    !s.counter && !s.homing && !s.showdownLoss && !hasPhysical(s) && (!s.gesture || s.gesture.done) &&
    !w.talk.speaking.some(l => l.speaker === man && l.startTick <= t && l.endTick > t && (l.cutTick == null || l.cutTick > t));
};

// A matching id alone is insufficient: the same card can be dealt again.
// For a guide being lifted, the target is where it meets his hand, not
// its changing position out on the felt. Never follow a throw into the air.
function matches(o: Thing | undefined, man: ManName, leaves: number, t: number): o is Thing {
  if (atPass(o, man, leaves)) return true;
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
  if (old && atPass(thingById(w.things, old.id), man, old.leaves) &&
      w.things.happened.some(e => e.what === "came_back" && e.on === man)) delete s.handback;
  // Simultaneous strays leave the same hand. Don't restart its approach.
  if (!s.handback) for (const e of w.things.happened) {
    if (e.what !== "came_back" || e.on !== man) continue;
    const o = thingById(w.things, e.id), leaves = o?.data.pathT0;
    if (typeof leaves !== "number" || !Number.isFinite(leaves) || leaves < t || !matches(o, man, leaves, t)) continue;
    const at = holdPointOf(man);
    at[1] += halfOf(o);
    s.handback = { id: o.id, since: Math.ceil(t / k) * k, leaves, at, share: 0 };
    break;
  }
  if (!s.handback) {
    const o = w.things.list.find(p => p.data.passStart === t && p.data.passMan === man);
    const leaves = o?.data.passLast;
    if (o && typeof leaves === "number" && atPass(o, man, leaves))
      s.handback = { id: o.id, since: Math.ceil(t / k) * k, leaves, at: fanPad(man), share: 0 };
  }
  const h = s.handback;
  if (!h) return;
  const pass = atPass(thingById(w.things, h.id), man, h.leaves);
  if (pass) {
    // One approach and recovery. Follow the actual card under the pad,
    // not another member of the fan already on its way to the player's row.
    const touching = w.things.list.find(o => atPass(o, man, h.leaves) && o.data.homeK === o.data.passK);
    if (touching) h.id = touching.id;
  }
  const dealer = man === ctx.config.game.dealer;
  // A stray already waiting when his other handwork ends may still
  // get a reach. A reach interrupted once must never spring back up.
  // His glass already occupies that hand. Wait only on the gesture:
  // the stray still leaves and lands on the table's original clock.
  if (glassReturnAt(w.things, man, t) || !free(w, man, t) || staringBack(man, s, t, ctx.config) || cashPoseAt(w, man, t, k) ||
      (dealer && w.game.view?.stage === "deal")) {
    if (pass || h.share || t >= h.leaves) delete s.handback;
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
    const span = pass ? fanSteps : Math.min(8, Math.max(5, Math.floor((due - h.since + k) / (2 * k))));
    // A guide can rise in just two steps. Meet it from underneath, then
    // withdraw over seven steps (inside even the shortest flight + slide).
    const approach = Math.min(step + 1, held) / Math.min(span, Math.max(2, held));
    const release = 1 - Math.max(0, step + 1 - held) / (pass ? fanSteps : 7);
    h.share = stroke(Math.min(approach, release, (due - t) / (span * k)), held <= 4 ? 0.015 : 0.1);
    if (!h.share) { delete s.handback; return; }
    h.player = player();
  }
  h.rest = { lookAt: s.lookAt, lookPoint: s.lookPoint, handR: s.handR };
  const glance = stroke((step - (pass ? held - 1 : 3)) / 5);
  s.lookAt = glance < 0.5 ? h.id : "You";
  s.lookPoint = tidy3(lerp3(s.lookPoint, lerp3(h.at, h.player ?? h.at, glance), Math.min(1, 2 * h.share)));
  // On short lifts the fingers span the last part; don't move the stand-in's entire wrist that far.
  if (s.handR) s.handR = tidy3(lerp3(s.handR, h.at, h.share * Math.min(1, held / 4)));
}

export function handbackPoseAt(w: Body, man: ManName, t: number, k: number): LinePose | null {
  const h = w.men[man].handback;
  if (!h?.rest && w.things && free(w, man, t)) {
    const glass = glassReturnAt(w.things, man, t);
    if (glass) {
      const [x, z] = SEATS[man].facing;
      return { id: "handback", step: Math.floor((t - glass.since) / k),
        R: { at: glass.at, along: norm([x + 0.4 * z, -0.25, z - 0.4 * x]), share: glass.share, lift: 0.045 } };
    }
  }
  if (!h?.rest || !w.things || !free(w, man, t) || !matches(thingById(w.things, h.id), man, h.leaves, t)) return null;
  const [x, z] = SEATS[man].facing;
  // Reach inward from his right. For a brief lift the palm turns up
  // instead of carrying the wrist all the way over the guide.
  const short = heldSteps(h, k) <= 4;
  const pass = atPass(thingById(w.things, h.id), man, h.leaves);
  const along = pass ? norm([x - z, -1, z + x]) :
    short ? norm([x + 1.3 * z, 0.9, z - 1.3 * x]) : norm([x + 0.4 * z, -0.25, z - 0.4 * x]);
  return { id: "handback", step: Math.floor((t - h.since) / k),
    R: { at: h.at, along, share: h.share, lift: short ? 0.003 : 0.01 } };
}
