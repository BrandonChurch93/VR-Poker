// Kit 13 §7. A floor stack outside all six seated arms has no collector.
// No timer or queue: re-read the same physical object and both views each step.
import type { EyePlanes, Inputs, Pose, Quat, StereoView, Thing, Vec3, World } from "../../core/world";
import { cashWhatOf } from "./cashkept";
import { unstampMove } from "./handsteps";
import { hyp3, hyp4 } from "./hyp";
import { hasKind, kindOf, qTurn, qUnit } from "./kinds";
import { footprintOf, gapBetween } from "./landing";
import { REACH_LINE, SEATS, type Flat } from "./layout";
import { clampInRoom, halfOf, layAt } from "./things";

// B14906 visit 3: upper_arm_L/R about the seat, then the longer straight
// upper arm + forearm + longest hand chain, rounded up (739/684/659 mm).
// Give either shoulder 350 mm of movement (even 25° of lean on a 0.5 m
// trunk moves it only 217 mm), plus 100 mm past the last finger bone.
// An outer bound, NOT a claim of contact. No render-time bone reads.
const arms = [
  { name: "Sal", half: .335, y: 1.018, chain: .74 },
  { name: "Vince", half: .225, y: 1, chain: .69 },
  { name: "Donnie", half: .205, y: 1.01, chain: .66 },
] as const;
const radius = hyp3(...kindOf("stack").size) / 2;

// Restrict this exception to the rear boards. The entire ten must
// clear the farthest point of the player's seated line. Do not reassign
// anyone else's pickup, including a slide along the side of the table.
const rear = Math.max(...REACH_LINE.map(p => p[1]));
export function beyondSeats([x, y, z]: Vec3): boolean {
  if (!(z > rear + radius) || ![x,y,z].every(Number.isFinite)) return false;
  for (const arm of arms) {
    const { at, facing } = SEATS[arm.name];
    const dx = x - at[0], dz = z - at[1];
    const span = arm.chain + .35 + .1 + radius;
    const side = Math.abs(dx * facing[1] - dz * facing[0]);
    const forward = dx * facing[0] + dz * facing[1];
    if (hyp3(side - arm.half, y - arm.y, forward) <= span) return false;
  }
  return true;
}

export function cashClaimed(w: World, input: Inputs, t: Thing, tick: number): boolean {
  const { id, data: d } = t;
  // keptBy survives a completed gift. Current owner and path exclude a
  // man's cash; the named spend below protects a gift still awaiting transfer.
  if (d.sideSince != null || d.stackLiftTicks != null || d.jolt != null || d.scripted || d.script ||
      d.broken || d.potWait != null || d.potThen != null ||
      d.takeSince != null || d.goN != null || d.homeN != null || d.fineGripThrough != null ||
      (typeof d.mvUntil === "number" && d.mvCut == null && tick < d.mvUntil) ||
      w.things.list.filter(g => g?.id === id).length !== 1 ||
      Object.values(w.men).some(m => m.handback?.id === id || m.catchMotion?.id === id ||
        m.carried?.some(c => c.what === id)) ||
      w.shop?.spends?.some(s => s.what === cashWhatOf(id)) ||
      w.things.owed?.some(r => r.aim?.thing === id || r.take?.things.includes(id))) return true;
  for (const side of ["left", "right"] as const) {
    const h = input?.hands?.[side];
    if (h?.pendingPickup === id || h?.holds === id || h?.liftStack === id || w.hands[side].holds === id) return true;
  }
  return false;
}

const valid = (a?: number): a is number => typeof a === "number" && a > 1 && a < 179;

// Plane distances, not the projected centre. A headset's common field is
// an intersection, not a bound on either eye. For unknown projections only
// accept a whole stack safely behind the head. The unturned desktop camera
// can use the room's default downward look rather than the supplied identity.
function outside(head: Pose | undefined, p: Vec3, radius: number, fx?: number, fy?: number): boolean {
  if (!head || !Array.isArray(head.p) || head.p.length !== 3 || !head.p.every(Number.isFinite) ||
      !Array.isArray(head.q) || head.q.length !== 4 || !(Math.abs(hyp4(...head.q) - 1) < .01)) return false;
  const q = qUnit(head.q);
  if (!q[0] && !q[1] && !q[2]) return false;
  const [x, y, back] = qTurn([-q[0], -q[1], -q[2], q[3]], [p[0] - head.p[0], p[1] - head.p[1], p[2] - head.p[2]]);
  if (!valid(fy)) return back > radius + .06;
  const clears = (offset: number, angle: number) => {
    const half = angle * Math.PI / 360;
    return Math.abs(offset) * Math.cos(half) + back * Math.sin(half) > radius;
  };
  return back > radius || clears(y, fy) || (valid(fx) && clears(x, fx));
}

// An explicit XR sample supersedes the legacy depth test, even at identity.
// Validate every plane, not just the first one that excludes the sphere.
const precision = 1e-6;
function finiteRow(row: number[], length: number): boolean {
  if (!Array.isArray(row) || row.length !== length) return false;
  for (let i = 0; i < length; i++) if (!Number.isFinite(row[i])) return false;
  return true;
}

function validHead(head: Pose): boolean {
  return !!head && finiteRow(head.p, 3) && finiteRow(head.q, 4) && Math.abs(hyp4(...head.q) - 1) <= precision;
}

function currentDesktop(w: World, input: Inputs): boolean {
  const view = input.desktopView;
  if (!view || !Number.isSafeInteger(view.tick) || view.tick < 0 || view.tick !== input.tick ||
      input.stereoView !== undefined || input.headsetField !== undefined ||
      !valid(input.desktopFovXDegrees) || !valid(input.desktopFovYDegrees) ||
      !view.previous || !valid(view.previous.fovXDegrees) || !valid(view.previous.fovYDegrees) ||
      !validHead(view.previous.head) || !validHead(input.head) || !validHead(w.hands.head)) return false;
  return input.head.p.every((v,i) => Math.abs(v-w.hands.head.p[i]) <= 1e-7) &&
    input.head.q.every((v,i) => Math.abs(v-w.hands.head.q[i]) <= 1e-7);
}

function currentStereo(w: World, input: Inputs, view: StereoView | null): view is StereoView {
  if (!view || !Number.isSafeInteger(view.tick) || view.tick < 0 || view.tick !== w.tick || view.tick !== input.tick ||
      input.xrHandoverAt !== undefined || input.desktopFovXDegrees !== undefined || input.desktopFovYDegrees !== undefined ||
      !validHead(view.head) || !view.previous || !validHead(view.previous.head) ||
      !validHead(input.head) || !validHead(w.hands.head)) return false;
  // HANDS precedes TABLE and rounds the current pose to 1e-7. Its head is
  // not a previous draw: several steps can share the same two XR frames.
  return view.head.p.every((v,i) => v === input.head.p[i] && Math.abs(v-w.hands.head.p[i]) <= 1e-7) &&
    view.head.q.every((v,i) => v === input.head.q[i] && Math.abs(v-w.hands.head.q[i]) <= 1e-7);
}

function clearsEye(eye: EyePlanes, p: Vec3, radius: number): boolean {
  if (!Array.isArray(eye) || eye.length !== 4) return false;
  let outside = false;
  for (const plane of eye) {
    if (!finiteRow(plane, 4)) return false;
    const [x,y,z,d] = plane;
    const length = hyp3(x,y,z);
    if (Math.abs(length - 1) > precision) return false;
    const distance = x*p[0] + y*p[1] + z*p[2] + d;
    if (!Number.isFinite(distance)) return false;
    if (distance < -(radius + precision) * length) outside = true;
  }
  return outside;
}

/** A whole sphere must clear both pictures. Null means there is no reliable exclusion. */
export function unseenSphere(w: World, input: Inputs, radius: number): ((p: Vec3) => boolean) | null {
  if (input.xrHandoverAt !== undefined || input.tick !== w.tick) return null;
  const view = input.stereoView;
  if (view === undefined && input.headsetField) return null;
  if (view !== undefined && !currentStereo(w, input, view)) return null;
  // Undefined is legacy input, not an invalidated live frame. In live
  // desktop play a previous submission is required, even after a resize
  // or a frame which ran several table ticks without submitting a picture.
  if (input.desktopView !== undefined && !currentDesktop(w, input)) return null;
  const previous = input.desktopView?.previous;
  const {desktopFovXDegrees: x, desktopFovYDegrees: y} = input;
  return (p: Vec3) => view === undefined
    ? outside(input.head, p, radius, x, y) && outside(w.hands.head, p, radius, x, y) &&
      (!previous || outside(previous.head, p, radius, previous.fovXDegrees, previous.fovYDegrees))
    : clearsEye(view.left, p, radius) && clearsEye(view.right, p, radius) &&
      clearsEye(view.previous.left, p, radius) && clearsEye(view.previous.right, p, radius);
}

export function restoreUnseen(w: World, input: Inputs, t: Thing, home: { at: Flat; q: Quat }): boolean {
  const unseen = unseenSphere(w, input, radius);
  if (!unseen || !unseen(t.p)) return false;
  // Preview the ordinary layout (including rail and supports) on a private
  // piece, never on the real one until there is room and both views miss it.
  const target = { ...t, data: { ...t.data, tip: false } };
  layAt(w.things, target, ...home.at, home.q);
  if (target.where !== "table" || !unseen(target.p)) return false;
  const outline = footprintOf(target);
  for (const other of w.things.list) {
    if (!other || other === t || other.where === "away" || !hasKind(other.kind)) continue;
    // stepBroken keeps the vessel's pose to draw debris until the hand ends.
    // Its old solid outline must not block the very ante needed to get there.
    if (other.where === "shards" && other.data.broken === true && other.asleep &&
        other.heldBy === null && !other.data.path) continue;
    const gap = Math.abs(other.p[1] - target.p[1]) - halfOf(target) - halfOf(other);
    if (gap > 1e-7 || gapBetween(outline, footprintOf(other)) > 0) continue;
    // Only accept a resting ten of this same pile immediately beneath
    // the target. Not a card, someone else's money or a moving support.
    if (gap < -1e-7 || other.p[1] >= target.p[1] || other.kind !== "stack" ||
        other.where !== "table" || !other.asleep || other.heldBy || other.data.path ||
        other.owner !== "You" || other.data.spot !== "pile" || other.data.pile !== t.data.pile) return false;
  }
  unstampMove(t);
  t.data.tip = false;
  layAt(w.things, t, ...home.at, home.q);
  // Same receipt as an ordinary path landing: the key reader prices this
  // stack as away on the landing tick, but a new press can use it next tick.
  w.things.happened.push({ what: "landed", id: t.id, at: clampInRoom(t.p), speed: 0, on: String(t.data.on) });
  return true;
}
