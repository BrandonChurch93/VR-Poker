// Pass the bench result through unchanged. No world, input, clock or assertion writes.
import type { Pose, Vec3, World } from "../../src/core/world";
import { clearances as measure } from "../../src/hands/bench";
export { underFelt } from "../../src/hands/bench";
import { builtHandPose } from "../../src/hands/built";
import { chainGripFor, fingerDepthInPadded, LAMP_CHAIN_HANDLE, outsideLathe, PAD_GRIPS } from "../../src/hands/grips";
import { add, cross, dist, len, norm, qAxis, qConj, qMul, rot, sub, toLocal } from "../../src/hands/math";
import { fingerChain, HAND, thumbChain } from "../../src/hands/skeleton";
import { headLean, shoulderOf } from "../../src/hands/sleeve";
import { lampPlaces } from "../../src/scenes/room/room";

let previous: Vec3 | undefined, start: Vec3 | undefined, realY = 0;
let samples = 0, maxJump = 0, maxTravelError = 0, maxXZ = 0, maxGrip = 0;
let maxDepth = -Infinity, maxShownDepth = -Infinity, close = 0, openAfter = 0;
let returned = -1, bottom = Infinity, yaw = 0;
const events: unknown[] = [];
const grip = chainGripFor("left").thingInHand;

export function clearances(w: Readonly<World>) {
  const gaps = measure(w);
  const h = w.hands.left, m = w.hands.more.left, lamp = w.room.lamp;
  const shown = builtHandPose(w, "left").wrist;
  if (previous && (samples || lamp.chainHeldBy)) maxJump = Math.max(maxJump, dist(previous, shown.p));
  previous = shown.p;
  if (!lamp.chainHeldBy) {
    if (samples && returned < 0 && !m.shown && !m.chain && dist(shown.p, m.real.p) < 1e-6) returned = w.tick - 1;
    return gaps;
  }
  const handle = lampPlaces(w.room).handle;
  const shoulder = add(shoulderOf("left"), headLean(w)!);
  const contact = (pose: Pose) => {
    const thing = { p: toLocal(pose, handle), q: qConj(pose.q) };
    const tip = (p: Vec3) => {
      const [x,y,z] = rot(pose.q, sub(p, thing.p));
      return outsideLathe(PAD_GRIPS.lamp_chain!.lathe!, Math.hypot(x,z), y) - HAND.tipRadius;
    };
    return {
      thumb: tip(thumbChain("left",h.curl[0])[3]!),
      index: tip(fingerChain("left",1,h.curl[1])[3]!),
      depth: Math.max(...h.curl.map((c,f) => fingerDepthInPadded("left", f, c, thing, LAMP_CHAIN_HANDLE))),
      gripError: dist(thing.p,grip.p),
    };
  };
  const fit = contact(h.wrist);
  if (!start) {
    start = h.wrist.p;
    realY = m.real.p[1];
    const up = rot(m.real.q,rot(grip.q,[0,1,0])), axis = cross(up,[0,1,0]);
    const upright = qMul(qAxis(norm(axis),Math.atan2(len(axis),up[1])),m.real.q);
    const extra = qMul(h.wrist.q,qConj(upright));
    yaw = 360 * Math.atan2(extra[1],extra[3]) / Math.PI;
  }
  samples++;
  const travel = start[1] - h.wrist.p[1];
  maxTravelError = Math.max(maxTravelError, Math.abs(travel - lamp.chainPull), Math.abs(travel - (realY - m.real.p[1])));
  maxXZ = Math.max(maxXZ, Math.hypot(start[0]-h.wrist.p[0], start[2]-h.wrist.p[2]));
  maxGrip = Math.max(maxGrip, fit.gripError);
  maxDepth = Math.max(maxDepth, fit.depth);
  maxShownDepth = Math.max(maxShownDepth, contact(shown).depth);
  const off = Math.max(fit.thumb,fit.index);
  if (!close && off < .001) close = samples;
  if (close) openAfter = Math.max(openAfter,off);
  const reach = dist(shoulder,h.wrist.p);
  bottom = Math.min(bottom,reach);
  if (samples === 1 || samples === 8 || lamp.changedAt === w.tick-1 || samples === 56)
    events.push({tick:w.tick-1,reach,travel,fit,shown:!!m.shown});
  return gaps;
}

process.once("exit", () => console.log(JSON.stringify({samples,yaw,bottom,maxTravelError,maxXZ,maxGrip,
  maxDepth,maxShownDepth,close,openAfter,maxJump,returned,events})));
