// Kit 13 §7. A floor stack outside all six seated arms has no collector.
// No timer or queue: re-read the same physical object and both views each step.
import type { EyePlanes, Inputs, Pose, Quat, StereoView, Thing, Vec3, World } from "../../core/world";
import type { ManName } from "../../game/events";
import { cashWhatOf } from "./cashkept";
import { unstampMove } from "./handsteps";
import { hyp2, hyp3, hyp4 } from "./hyp";
import { hasKind, kindOf, qTurn, qUnit } from "./kinds";
import { footprintOf, gapBetween } from "./landing";
import { SEATS, type Flat } from "./layout";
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

export function possibleCollector([x, y, z]: Vec3): ManName | null {
  let nearest: ManName | null = null, best = Infinity;
  for (const arm of arms) {
    const { at, facing } = SEATS[arm.name];
    const dx = x - at[0], dz = z - at[1];
    const span = arm.chain + .35 + .1 + radius;
    const side = Math.abs(dx * facing[1] - dz * facing[0]);
    const forward = dx * facing[0] + dz * facing[1];
    if (hyp3(side - arm.half, y - arm.y, forward) > span) continue;
    const d = hyp2(dx, dz);
    if (d < best) { best = d; nearest = arm.name; }
  }
  return nearest;
}

export function cashClaimed(w: World, input: Inputs, t: Thing, tick: number): boolean {
  const { id, data: d } = t;
  // keptBy survives a completed gift. Current owner and path exclude a
  // man's cash; the named spend below protects a gift still awaiting transfer.
  if (d.broken || d.potWait != null || d.potThen != null ||
      d.takeSince != null || d.goN != null || d.homeN != null || d.fineGripThrough != null ||
      (typeof d.mvUntil === "number" && d.mvCut == null && tick < d.mvUntil) ||
      w.shop?.spends?.some(s => s.what === cashWhatOf(id)) ||
      w.things.owed?.some(r => r.aim?.thing === id || r.take?.things.includes(id))) return true;
  for (const side of ["left", "right"] as const) {
    const h = input?.hands?.[side];
    if (h?.pendingPickup === id || h?.holds === id || h?.liftStack === id || w.hands[side].holds === id) return true;
  }
  return false;
}

type Eyes = Inputs & { desktopFovXDegrees?: number };
const valid = (a?: number): a is number => typeof a === "number" && a > 1 && a < 179;

// Plane distances, not the projected centre. A headset's common field is
// an intersection, not a bound on either eye. For unknown projections only
// accept a whole stack safely behind the head. The unturned desktop camera
// can use the room's default downward look rather than the supplied identity.
function outside(head: Pose | undefined, input: Eyes, p: Vec3): boolean {
  if (!head || !Array.isArray(head.p) || head.p.length !== 3 || !head.p.every(Number.isFinite) ||
      !Array.isArray(head.q) || head.q.length !== 4 || !(Math.abs(hyp4(...head.q) - 1) < .01)) return false;
  const q = qUnit(head.q);
  if (!q[0] && !q[1] && !q[2]) return false;
  const [x, y, back] = qTurn([-q[0], -q[1], -q[2], q[3]], [p[0] - head.p[0], p[1] - head.p[1], p[2] - head.p[2]]);
  const fy = input?.desktopFovYDegrees, fx = input?.desktopFovXDegrees;
  if (input?.headsetField || !valid(fy)) return back > radius + .06;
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

function clearsEye(eye: EyePlanes, p: Vec3): boolean {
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

export function restoreUnseen(w: World, input: Eyes, t: Thing, home: { at: Flat; q: Quat }): boolean {
  const view = input.stereoView;
  if (view !== undefined && !currentStereo(w, input, view)) return false;
  const unseen = (p: Vec3) => view === undefined
    ? outside(input.head, input, p) && outside(w.hands.head, input, p)
    : clearsEye(view.left, p) && clearsEye(view.right, p) &&
      clearsEye(view.previous.left, p) && clearsEye(view.previous.right, p);
  if (!unseen(t.p)) return false;
  // Preview the ordinary layout (including rail and supports) on a private
  // piece, never on the real one until there is room and both views miss it.
  const target = { ...t, data: { ...t.data, tip: false } };
  layAt(w.things, target, ...home.at, home.q);
  if (target.where !== "table" || !unseen(target.p)) return false;
  const outline = footprintOf(target);
  for (const other of w.things.list) {
    if (!other || other === t || other.where === "away" || !hasKind(other.kind)) continue;
    if (Math.abs(other.p[1] - target.p[1]) >= halfOf(target) + halfOf(other) - 1e-7) continue;
    if (gapBetween(outline, footprintOf(other)) === 0) return false;
  }
  unstampMove(t);
  t.data.tip = false;
  layAt(w.things, t, ...home.at, home.q);
  // Same receipt as an ordinary path landing: the key reader prices this
  // stack as away on the landing tick, but a new press can use it next tick.
  w.things.happened.push({ what: "landed", id: t.id, at: clampInRoom(t.p), speed: 0, on: String(t.data.on) });
  return true;
}
