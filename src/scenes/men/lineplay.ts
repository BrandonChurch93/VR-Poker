// The hand goes where the thing is, not where its line says it used to be.
// A drawn pose has no memory: seeking a take and playing through it agree.
// This layer changes only bones. The table/shop own contact, ownership, money,
// sound and release. Nothing here starts an action or sets a busy tick.
import * as THREE from "three";
import { config } from "../../core/config";
import type { ManState, Vec3, World } from "../../core/world";
import type { ManName } from "../../game/events";
import type { FaceWorld } from "../../faces/types";
import { catchPoseAt } from "./catch";
import { TAKE_ACTION } from "../sal/built/fine";
import type { DartHeld, StuckDart } from "../../shop/stuck";
import type { DartApproach } from "../../shop/dartApproach";
import { headDrawnAt as salAt } from "../sal/built/headdrawn";
import { headDrawnAt as vinceAt } from "../vince/built/headdrawn";
import { headDrawnAt as donnieAt } from "../donnie/built/headdrawn";
import { LINE, TABLE } from "../table/layout";
import { potOf } from "../table/money";
import { PEANUT_REPLY, peanutMeet } from "../table/peanut";
import { coinStepAt, coverOf, gestureAt, gestureFree, gestureStep, handFree, stroke } from "./gesture";
import { FAN_WAY_TICKS, fanUpOf } from "../table/cards";
import { cashPoseAt } from "./cashplay";
import { handbackPoseAt } from "../sal/puppet/handback";
import { guardPoseAt } from "./guardplay";
import { directionFor } from "./physicals";
import { contactPlace } from "./contactbeats";
import { REACH, solveArm } from "./reach";

type BodyWorld = FaceWorld & Partial<Pick<World, "things" | "hands" | "shop" | "room">>;
type Hand = "R" | "L";
type ShopPlaces = {
  dartApproach?: DartApproach;
  dartHeld?: readonly DartHeld[];
  stuck?: readonly StuckDart[];
};
export type Place = { at: Vec3; along: Vec3; share: number; lift?: number };
export interface LinePose {
  id: string;
  step: number;
  R: Place;
  L?: Place;
  /** Solve this wrist first, then interpolate to R instead of starting from rest. */
  leadIn?: Place;
}

const ease = (v: number) => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
const roomPoint = (p?: readonly number[]): p is Vec3 => !!p && p.length === 3 && p.every(Number.isFinite);
const up: Vec3 = [0, 1, 0];
const place = (at: Vec3, along: Vec3, share: number, lift = 0): Place => ({ at, along, share, lift });
export const coinPlace = ({ at, share }: NonNullable<ManState["coinFrom"]>): Place =>
  place([at[0], at[1] + 0.003, at[2]], [-0.92, -0.35, 0.16], share, 0.05);

// Donnie gets caught in the act, not after Sal points it out. Start on
// the switch, not the sound (a muted game and a seek see the same pose).
// A quick double pull cannot skip his way in. He leaves the money alone.
function caughtAtPot(world: Readonly<BodyWorld>, tick: number, k: number): LinePose | null {
  const lamp = world.room?.lamp;
  const cue = world.talk.speaking.find(l => l.speaker === "Sal" && l.lineId === "C8.04" &&
    l.startTick <= tick && tick < l.endTick && (l.cutTick == null || tick < l.cutTick));
  const first = lamp && lamp.pulls > 0 && lamp.pulls <= 2 && lamp.darkSince != null && lamp.darkSince <= tick;
  if (!first && !cue) return null;
  const since = first ? lamp!.darkSince! : cue!.startTick;
  const step = Math.floor((tick - since) / k);
  const back = first && lamp!.on ? Math.floor((tick - lamp!.changedAt) / k) : -1;
  const remaining = cue ? Math.ceil((cue.endTick - tick) / k) : 0;
  const weight = ease(step / 12) * (back < 0 && first ? 1 : ease(Math.max(first ? 45 - back : 0, remaining) / 12));
  if (weight <= 0 || !world.things) return null;
  // Reach across the near edge of the highest settled packet. Use the
  // pot's real height, never a stack still in a bettor's hand or on a path.
  let top = -Infinity, near = -Infinity, side = 0;
  for (const t of potOf(world.things)) {
    if (t.heldBy || t.data.path || !roomPoint(t.p) || Math.hypot(t.p[0], t.p[2]) > LINE.radius) continue;
    top = Math.max(top, t.p[1]);
    if (t.p[0] > near) { near = t.p[0]; side = t.p[2]; }
  }
  if (!Number.isFinite(top)) return null;
  const z = Math.min(0.014, Math.max(-0.052, side));
  const x = Math.sqrt((LINE.potDiscRadius - 0.004) ** 2 - z ** 2);
  const y = Math.max(TABLE.feltY + 0.16, top + 0.074);
  return { id: "C8.04", step, R: place([x, y, z], [-1, -0.18, 0.12], weight, 0.046) };
}

// A reply's tick is a tick of the table. A row of talk may arrive before,
// after, or never. Never play a second catch to make up for an absent row.
function following(world: Readonly<BodyWorld>, man: ManName, tick: number, k: number, confirmedOnly = false): LinePose | null {
  const acts = world.things?.peanutActs;
  if (acts && man !== "Sal") {
    const a = acts.find(row => row.man === man && !row.released && row.since <= tick)
      ?? acts.find(row => row.man === man && row.since <= tick);
    if (a && roomPoint(a.at)) {
      const step = Math.floor((tick - a.since) / k);
      const end = PEANUT_REPLY[man];
      const share = stroke(step / PEANUT_REPLY.meet) * (1 - stroke((step - end) / PEANUT_REPLY.recover));
      // Vince turns his fingers back to his mouth. Donnie draws back over
      // his own rail, then points after the peanut as he lets go.
      const t = ease((step - PEANUT_REPLY.meet) / (end - PEANUT_REPLY.meet));
      const along: Vec3 = man === "Vince" ? [-0.34, 0.95, -0.43 - 0.27 * t] : [-0.58, 0.9 - 0.96 * t, 0.23 + 0.59 * t];
      const at = step < PEANUT_REPLY.meet ? peanutMeet(man) : a.at;
      // The actor drops his old gesture on the next simulation tick. Start
      // the reach at its last pose even when seeking straight to mid-catch.
      // At contact only the real peanut owns the hand, including on release.
      if (step < PEANUT_REPLY.meet && a.prior) {
        const prior = spoken(world, man, tick, k, gestureStep(a.prior, a.since, k));
        if (prior) {
          if (!step) return prior;
          return {
            id: man === "Vince" ? "C6.10" : "C6.11", step, R: place(at, along, share, 0.035), leadIn: prior.R,
            ...(prior.L ? { L: { ...prior.L, share: prior.L.share * (1 - share) } } : {}),
          };
        }
      }
      if (share > 0) return { id: man === "Vince" ? "C6.10" : "C6.11", step, R: place(at, along, share, 0.035) };
    }
  }
  const shop: ShopPlaces | undefined = world.shop as ShopPlaces | undefined;
  if (!shop) return null;
  if (man === "Donnie" && world.shop) {
    const coin = coinStepAt(world.shop, tick, k);
    if (coin) return { id: "G3.12", step: coin.step, R: coinPlace(coin) };
  }
  if (man === "Vince") {
    const held = shop.dartHeld?.find(h => h.man === "Vince" && h.since <= tick);
    const a = shop.dartApproach;
    const ready = a && a.tick === tick-1 && roomPoint(a.at) && a.share > 0 && a.share <= 1 &&
      a.launch <= a.since && a.since <= a.tick && a.hit >= a.since + 2*k && a.hit <= a.since + 4*k;
    // Receive with the fingers up, then roll into his ordinary throwing
    // grip about the actual centre. The last step and return are unchanged.
    const receiving = (at: Vec3, turn: number): Vec3 => {
      const high = Math.min(1,Math.max(0,(at[1]-TABLE.feltY-.09)/.16));
      return [.78-.75*high*turn,.15+.60*high*turn,-.57];
    };
    if (!confirmedOnly && ready && !held && a.phase !== "held" && world.men.Vince.action === "idle" &&
        (a.phase === "return" ? tick <= a.hit+4*k : a.tick <= a.hit &&
          world.things?.list.some(t => t.id === a.id && t.kind === "dart" && t.where === "air" &&
            t.owner === "You" && t.heldBy === null && t.data.takenTick === a.taken))) {
      return { id:"G3.05", step:Math.floor((a.tick-a.since)/k), R:place(a.at,receiving(a.at,1),a.share,.015) };
    }
    // The image at throwTick still shows the shop's last completed step
    // (draw3d.ts, syncThings). Keep its final grip, never a seventh step.
    // Once a throw is present the return below owns the hand instead.
    const terminal = held && tick === held.throwTick && Number.isSafeInteger(tick) &&
      Number.isSafeInteger(held.since) && held.since >= 0 && held.since < tick &&
      held.awayTick === undefined && !!held.id &&
      !shop.stuck?.some(d => d.id === held.id || (d.by === "Vince" && d.fromTick === tick)) &&
      world.things?.list.some(t => t.id === held.id && t.kind === "dart" && t.where === "away" && t.heldBy === null);
    if (held && roomPoint(held.from) && held.throwTick !== undefined && (tick < held.throwTick || terminal)) {
      if (confirmedOnly && (held.since >= tick || !acknowledged(world, held.id))) return null;
      const step = Math.floor(((terminal ? tick - 1 : tick) - held.since) / k);
      if (ready && a.phase === "held" && a.id === held.id && a.hit+1 === held.since &&
          held.from.every((v,i) => Math.abs(v-a.at[i]) < 1e-6)) {
        const turn = 1-stroke(step/Math.max(1,Math.ceil((held.throwTick-held.since)/k)-1));
        return { id:"G3.05", step, R:place(held.from,receiving(held.from,turn),1,.015) };
      }
      return { id: "G3.05", step, R: place(held.from, [0.78, 0.15, -0.57],
        stroke((step + 1) * k / (held.throwTick - held.since)), 0.015) };
    }
  }
  if (man === "Vince" && shop.stuck) {
    for (let j = shop.stuck.length - 1; j >= 0; --j) {
      const d = shop.stuck[j]!;
      if (d.by !== man || d.fromTick === undefined || !roomPoint(d.from)) continue;
      const step = Math.floor((tick - d.fromTick) / k);
      if (step < 0 || step >= 14) continue;
      if (confirmedOnly && !acknowledged(world, d.id)) return null;
      const follow = stroke(step / 5);
      const p: Vec3 = [d.from[0] + 0.06 * follow, d.from[1] + 0.06 * follow, d.from[2] - 0.14 * follow];
      return { id: "G3.05", step, R: place(p, [0.78 - 0.35 * follow, 0.15 + 0.12 * follow, -0.57 - 0.51 * follow], 1 - stroke((step - 5) / 9)) };
    }
  }
  return null;
}

// No pose starts in the middle because somebody was betting on the first word.
function spoken(world: Readonly<BodyWorld>, man: ManName, tick: number, k: number,
  act = gestureAt(world.men[man], tick, k)): LinePose | null {
  const s = world.men[man];
  if (!act || act.share <= 0) return null;
  const { id, step, rise, share } = act;
  const beat = Math.max(0, Math.min(act.hold, step - rise));
  const pose = (R: Place, L?: Place): LinePose | null => R.share <= 0 ? null :
    { id, step, R, ...(L && handFree(s, "L") ? { L } : {}) };
  if (man === "Sal" && id === "E5.04") {
    if (!world.things || s.carried?.length) return null;
    const cover = coverOf(world.things);
    if (!cover) return null;
    // The table puts the cards down, retaining their owner and slots. A
    // logical hand of poker is not permission to carry a fan into the pot.
    const wait = s.cards === "held" ? Math.ceil(FAN_WAY_TICKS / k) : 0;
    const fan = wait > 0 && world.things.list.some(t => t.kind === "card" &&
      t.data.seat === "Sal" && fanUpOf(t) > 0);
    const left = fan ? 0 : Math.min(share, stroke((step - wait) / (rise - wait)));
    const hand = (side: number, weight: number) =>
      place([cover.x + side * 0.068, cover.top + 0.108, cover.z], [-side * 0.3, -0.24, 1], weight, 0.055);
    return { id, step, R: hand(-1, share), ...(left > 0 ? { L: hand(1, left) } : {}) };
  }
  if (man === "Donnie" && id === "H1.17" && roomPoint(s.own?.chain)) {
    const [x, y, z] = s.own.chain;
    return pose(place([x - 0.025, y + 0.03, z + 0.01], [-0.2, 0.68, 0.78], share));
  }
  // headDrawn is a non-enumerable live read. The take has the same motion
  // but not the read: reconstruct it, never reach for the stand-in head.
  const head = s.headDrawn ?? (world.things && world.hands && world.room && world.shop
    ? ({ Sal: salAt, Vince: vinceAt, Donnie: donnieAt })[man](world as World, tick, config)
    : undefined);
  const mid = head?.p ?? s.head;
  if (!roomPoint(mid)) return null;
  const [x, y, z] = mid;
  if (man === "Sal") {
    if (id !== "G5.07") return null;
    return pose(place([x - 0.135, y + 0.064, z + 0.025], [0.1, 0.91, -0.34], share, 0.063));
  }
  // A moving target on his own face. +z is forward, -x his right. Use
  // the same rotation for the pad and the approach so the wrist stays
  // outside the cheek even if the speaker turns mid-stroke.
  const onHead = (offset: Vec3, along: Vec3, lift: number) => {
    const yaw = man === "Vince" ? Math.SQRT1_2 : -Math.SQRT1_2;
    const q = new THREE.Quaternion().fromArray(head?.q ?? [0, yaw, 0, Math.SQRT1_2]);
    const tip = new THREE.Vector3(...offset).applyQuaternion(q);
    return place([x + tip.x, y + tip.y, z + tip.z],
      new THREE.Vector3(...along).applyQuaternion(q).toArray(), share, lift);
  };
  const contact = contactPlace(id, man, mid, s.own?.jacket, onHead, beat, share, act.hold);
  if (contact) return pose(contact);
  if (id === "cheek.vince" || id === "cheek.donnie") {
    // A pass on bare skin: feel the cheek, not a missing lock of hair.
    const brush = ease(beat / act.hold);
    return pose(onHead([man === "Vince" ? -0.099 : -0.094, -0.04 + 0.038 * brush,
      0.081 + 0.01 * brush], [0.41, 0.88, -0.32], 0.042));
  }
  if (man === "Vince") {
    if (id === "G3.15")
      return pose(place([x + 0.42, y - 0.2, z + 0.31], [0.54, 0.33, 0.88], share));
    if (id === "H1.05")
      return pose(place([x + 0.184, y + 0.018, z + 0.246], up, share));
    if (id === "G5.12") {
      const sweep = ease(beat / 8);
      return pose(place([x + 0.103 - 0.2 * sweep, y + 0.147, z + 0.045], [-0.84, 0.3, -0.36], share, 0.062));
    }
    if (id === "H1.14") {
      const sweep = ease(beat / 11);
      return pose(onHead([-0.057 + 0.014 * sweep, 0.155 + 0.019 * Math.sin(sweep * Math.PI),
        0.086 - 0.17 * sweep], [0.43, 0.29, -0.85], 0.054));
    }
    if (id === "G5.17") {
      // Already whole: point out the hair at his temple, no big sweep.
      return pose(onHead([-0.112, 0.079, 0.035], [0.4, 0.88, -0.28], 0.041));
    }
    return null;
  }
  const pair = (dx: number, dy: number, dz: number, dir: Vec3, share: number, lift = 0) =>
    pose(place([x + dx, y + dy, z - dz], dir, share, lift),
      place([x + dx, y + dy, z + dz], [dir[0], dir[1], -dir[2]], share, lift));
  switch (id) {
    case "G3.07": return pair(-0.2, 0.06, 0.235, [-0.3, 1, -0.1], share);
    case "G3.16": return pair(-0.135, -0.059, 0.164, [0.1, 0.91, 0.38], share);
    case "G4.10":
      return pose(place([x - 0.03, y + 0.17 + (beat % 4 < 2 ? 0.045 : 0), z - 0.04], [0.86, -0.2, 0.39], share, 0.055));
    case "G4.24": {
      const tremble = beat % 2 ? 0.014 : -0.014;
      return pair(-0.212 + tremble, -0.192 + tremble, 0.044, [0.43, 0.52, 0.73], share);
    }
    case "G5.03": return pair(0.117, 0.06, 0.09, [0.38, 0.79, 0.45], share, 0.056);
    case "G5.05": {
      // The cut was to his mustache, not his crown. Cover the two halves
      // of his upper lip in head space, including when he turns to speak.
      const side = (sign: number) => onHead([sign * 0.024, -0.038, 0.146], [-sign * 0.84, 0.45, -0.22], 0.048);
      return pose(side(-1), side(1));
    }
    case "G5.11": {
      const rake = (1 - Math.cos(beat * Math.PI / 7)) / 2;
      return pair(-0.099 + 0.169 * rake, 0.169 + 0.019 * rake, 0.074, [0.87, 0.15, 0.42], share, 0.05);
    }
    case "G5.16": {
      // No growth to celebrate. Check the hairline, pause, check again.
      const feel = Math.sin(beat * Math.PI / 8) ** 2;
      return pose(onHead([-0.053 + 0.034 * feel, 0.149 + 0.013 * feel,
        0.084 - 0.026 * feel], [0.64, 0.46, -0.59], 0.055));
    }
    case "H1.13": {
      const sweep = ease(beat / 7);
      return pair(-0.078 + 0.188 * sweep, 0.129 - 0.041 * sweep, 0.102, [0.8, 0.42, 0.25], share, 0.05);
    }
    default: return null;
  }
}

const acknowledged = (world: Readonly<BodyWorld>, id: string) =>
  world.things?.list.some(t => t.id === id && t.kind === "dart" && t.where === "away" && t.heldBy === null);

export function linePoseAt(world: Readonly<BodyWorld>, man: ManName, tick: number, k: number, answering = false): LinePose | null {
  const s = world.men[man];
  // This is a physical catch, not a license for a spoken line to take a
  // busy hand. Both the payment and its return keep exclusive use of R.
  if (man === "Sal" && s.action === TAKE_ACTION) {
    const caught = catchPoseAt(world, man, tick, k);
    return caught?.id === "G3.04" && caught.L && caught.R.share === 0 ? caught : null;
  }
  const ownCatch = man === "Sal" && s.action === "answer" && s.args?.[0] === "use.darts.hit.sal" &&
    !s.queue?.length && !s.awaits?.length && handFree(s, "R");
  if (!ownCatch && !gestureFree(s, tick)) return null;
  if (!answering || s.args?.[0] === "use.ball.catch." + man.toLowerCase()) {
    const caught = catchPoseAt(world, man, tick, k);
    // An acknowledged left-hand roll (including its return) has no claim
    // on R. Keep the two independent solves; never add a speculative reach
    // or replace a right-hand roll, poker action or spoken response.
    if (man === "Vince" && !answering && caught?.L && caught.R.share === 0 &&
        s.action === "idle" && !s.homing && !s.handback && !s.replacingPick &&
        (!s.gesture || s.gesture.done) && !cashPoseAt(world, man, tick, k) &&
        !world.things?.peanutActs?.some(a => a.man === man)) {
      const dart = following(world, man, tick, k, true);
      if (dart?.id === "G3.05") return { ...caught, R: dart.R };
    }
    if (caught || ownCatch) return caught;
  }
  // A held object is the target for this very same answer (not a second
  // gesture). An unrelated flinch, guard or duck always takes precedence.
  const event = answering ? String(s.args?.[0]) : "";
  if (!answering || event === "hands.cash." + man.toLowerCase()) {
    const stack = cashPoseAt(world, man, tick, k);
    if (stack) return stack;
  }
  if (!answering || directionFor(event)) {
    const guard = guardPoseAt(world, man, tick, k);
    if (guard && (!answering || guard.id === directionFor(event))) return guard;
  }
  if (answering && event !== "use.ball.catch." + man.toLowerCase()) return null;
  const object = following(world, man, tick, k);
  if (object || answering) return object;
  if (man === "Donnie") {
    const caught = caughtAtPot(world, tick, k);
    if (caught) return caught;
  }
  return spoken(world, man, tick, k) ?? handbackPoseAt(world, man, tick, k);
}

const bone = (root: THREE.Object3D, name: string) => {
  let found: THREE.Object3D | undefined;
  root.traverse(o => { if (!found && (o as THREE.Bone).isBone && o.name === name) found = o; });
  return found;
};
export function arm(root: THREE.Object3D, side: Hand) {
  const shoulder = bone(root, "upper_arm_" + side), elbow = bone(root, "forearm_" + side);
  const wrist = bone(root, "hand_" + side), pad = bone(root, "index_3_" + side);
  if (!shoulder || !elbow || !wrist || !pad) return null;
  const at = new THREE.Vector3(), start = new THREE.Vector3(), span = new THREE.Vector3(), dir = new THREE.Vector3();
  const q = new THREE.Quaternion(), swing = new THREE.Quaternion();
  const collar = shoulder.parent;
  const pivot = new THREE.Vector3(), from = new THREE.Vector3(), toward = new THREE.Vector3(), joint = new THREE.Vector3();
  const twist = new THREE.Quaternion(), parent = new THREE.Quaternion(), initial = new THREE.Quaternion();
  // Let the collar follow only the last part of a long reach. Find the
  // smallest rotation of its arc that brings the wrist into the two-bone
  // solver's sphere. No bone grows, and the head and the other arm stay put.
  function followCollar(goal: THREE.Vector3) {
    if (!collar?.parent || collar.name !== "shoulder_" + side) return;
    shoulder!.getWorldPosition(from);
    elbow!.getWorldPosition(joint);
    const reach = (from.distanceTo(joint) + joint.distanceTo(wrist!.getWorldPosition(toward))) * (REACH.stretchMost - 0.002);
    if (from.distanceTo(goal) <= reach) return;
    collar.getWorldPosition(pivot);
    from.sub(pivot);
    toward.subVectors(goal, pivot);
    const r = from.length(), d = toward.length();
    if (r * d < 1e-9) return;
    const angle = from.angleTo(toward);
    const edge = Math.acos(THREE.MathUtils.clamp((r * r + d * d - reach * reach) / (2 * r * d), -1, 1));
    if (angle <= edge) return;
    twist.setFromUnitVectors(from.normalize(), toward.normalize());
    swing.identity().slerp(twist, 1 - edge / angle);
    collar.parent.getWorldQuaternion(parent);
    collar.getWorldQuaternion(initial);
    collar.quaternion.copy(parent.invert()).multiply(swing).multiply(initial);
    collar.updateMatrixWorld(true);
  }
  return (p: Place, moveTrunk?: () => void) => {
    wrist.getWorldPosition(start);
    pad.getWorldPosition(span).sub(start);
    if (span.lengthSq() < 1e-8) return;
    dir.fromArray(p.along).normalize();
    // Compute the wrist from the *posed finger's* length (not a constant
    // hand size). Rotate the offset and the wrist by the very same swing.
    at.fromArray(p.at).addScaledVector(dir, -span.length());
    swing.setFromUnitVectors(span.normalize(), dir);
    wrist.getWorldQuaternion(q);
    q.slerp(swing.multiply(q), p.share);
    start.lerp(at, p.share);
    start.y += (p.lift ?? 0) * 4 * p.share * (1 - p.share);
    // Interpolate from his original wrist, not one carried by a moving
    // shoulder. The trunk and collar close only the gap still outstanding.
    moveTrunk?.();
    followCollar(start);
    solveArm(shoulder, elbow, wrist, start, q);
  };
}

export function makeLinePlay(root: THREE.Object3D, man: ManName, k: number) {
  const R = arm(root, "R"), L = arm(root, "L");
  return (world: Readonly<BodyWorld>, tick: number, answering = false): LinePose | null => {
    const now = linePoseAt(world, man, tick, k, answering);
    if (!now || !R) return null;
    if (now.leadIn) R(now.leadIn);
    if (now.R.share > 0) R(now.R);
    if (now.L && L) L(now.L);
    return now;
  };
}
