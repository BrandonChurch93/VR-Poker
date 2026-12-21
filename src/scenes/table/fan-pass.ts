// A split fan can miss a man just outside his right elbow. The
// independent ways home pass under one finger, one at a time. This isn't
// a hit, a purchase or a transfer to the man: nobody owns the cards but
// the player and a new grip can still interrupt any of the ways.
import type { ClockNumbers } from "../../core/tick";
import type { Thing, Vec3, World } from "../../core/world";
import type { ManName } from "../../game/events";
import { config } from "../../core/config";
import { staringBack } from "../../core/stare";
import { gestureFree } from "../men/gesture";
import { cashPoseAt } from "../men/cashplay";
import { knownNextTick } from "../men/known";
import { hasPhysical } from "../men/physicals";
import { MAN_HOLD, SEATS, TABLE } from "./layout";

// Reach over the right end of the rail, not across the torso.
export const fanPad = (man: ManName): Vec3 => {
  const { facing: [x,z], solidRadius } = SEATS[man];
  const lateral = solidRadius + MAN_HOLD.fromSeatM / 2;
  return [-x * TABLE.radius - z * lateral, TABLE.feltY + MAN_HOLD.aboveFeltM / 2, -z * TABLE.radius + x * lateral];
};
export const fanSteps = 11;

// Only a complete packet approaching one hand from beyond that seat.
// Reject a cross-body reach, a long detour, or an occupied actor. Return
// clocks are measured from release (at least as strict as first exit).
export function fanPass(w: World, packet: Thing[], now: number, launch: number, clock: ClockNumbers) {
  const k = clock.tickHz / clock.puppetStepHz;
  const since = Math.ceil((now + 1) / k) * k;
  const first = since + fanSteps * k;
  const last = first + (packet.length - 1) * 2 * k;
  const end = last + (fanSteps + 1) * k;
  if (!packet.length || end - launch > config.shop.returnSeconds * clock.tickHz || w.game.over ||
      w.game.pending?.actor !== "You" || !["draw","turn"].includes(w.game.pending.what) ||
      w.things.happened.some(e => e.what === "came_back")) return;
  for (const man of ["Vince","Donnie"] as const) {
    const [px,,pz] = fanPad(man);
    const { facing: [x,z], at: [sx,sz], solidRadius } = SEATS[man];
    if (!packet.every(o => {
      const [a,b,c] = o.p;
      const along = (px-a)*x + (pz-c)*z;
      const across = (px-a)*z - (pz-c)*x;
      return along > solidRadius && Math.abs(across) < solidRadius &&
        Math.hypot(a-sx,c-sz) <= 2 * MAN_HOLD.fromSeatM && Math.abs(b-TABLE.feltY) <= TABLE.railRise * 2;
    })) continue;
    const s = w.men?.[man];
    if (!s || s.handback || s.action !== "idle" || s.lineId || s.catchMotion || s.homing || s.dip ||
        s.replacingPick?.since != null || s.inbox.some(r => r.action) || (s.faceLineUntil && s.faceLineUntil > now) ||
        s.counter || s.showdownLoss || s.gesture && !s.gesture.done || hasPhysical(s) ||
        !gestureFree(s, now) || staringBack(man, s, now, config) || s.nextBusinessAt <= end ||
        cashPoseAt(w, man, now, k) || w.things.list.some(o => o.owner === man && typeof o.data.glassSince === "number") ||
        w.talk.speaking.some(l => l.speaker === man && l.startTick <= now && l.endTick > now && (l.cutTick == null || l.cutTick > now)) ||
        knownNextTick(w, man, s, now, clock.tickHz, true, true) <= end) continue;
    packet.sort((a,b) => (b.p[0]-a.p[0])*x + (b.p[2]-a.p[2])*z);
    return { man, first, last, end, k };
  }
}

export function atPass(o: Thing | undefined, man: ManName, leaves: number): boolean {
  return !!o && o.kind === "card" && o.owner === "You" && o.data.seat === "You" &&
    !o.heldBy && o.where === "air" && o.data.spot === "row" && o.data.path === true &&
    o.data.passMan === man && o.data.passLast === leaves && typeof o.data.homeN === "number";
}

// Start at rest and finish at rest. Match the same point on the body
// and path clocks. The nearer cards pass through first.
export function passPoint(man: ManName, from: Vec3, end: Vec3, k: number, meet: number, n: number): Vec3 {
  const at = fanPad(man), other = k < meet ? from : end;
  const s = 1 - (k < meet ? k / meet : (n - k) / (n - meet)) ** 2;
  return [at[0] + (other[0] - at[0]) * s, at[1] + (other[1] - at[1]) * s, at[2] + (other[2] - at[2]) * s];
}
