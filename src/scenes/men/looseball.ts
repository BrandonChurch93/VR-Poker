import type { Vec3, World } from "../../core/world";
import type { ManName } from "../../game/events";
import { clamp01, dist, dot, lerp3, sub } from "../../hands/math";
import { ballCatchHand } from "../../shop/ballback";
import { KINDS } from "../table/kinds";

// Closest pair on the finite segments. When the unconstrained optimum is
// outside the pick, project its nearer end back onto the flight.
export function sweptBall(a: Vec3, b: Vec3, tip: Vec3, inner: Vec3, reserveM: number): boolean {
  const shaft = sub(inner, tip), way = sub(b, a), from = sub(a, tip);
  const aa = dot(way, way), bb = dot(shaft, shaft), ab = dot(way, shaft);
  if (!(aa > 0 && bb > 0 && reserveM >= 0)) return false;
  const u = dot(way, from), v = dot(shaft, from), det = aa * bb - ab * ab;
  const t = det > 0 ? clamp01((ab * v - bb * u) / det) : 0;
  const h = clamp01((ab * t + v) / bb);
  const r = clamp01((ab * h - u) / aa);
  return dist(lerp3(a, b, r), lerp3(tip, inner, h)) < KINDS.ball.size[0] / 2 - reserveM;
}

// At most one uninterrupted flight per hand per observer. Never project
// through a wall, bounce or catch. A copied world without history fails closed.
type Flight = { id: string; release: number; tick: number; p: Vec3; crossed?: number };
const sides = ["left", "right"] as const;
export function looseBallContact() {
  const last = new WeakMap<World["hands"]["more"]["left"], Flight>();
  function reset(world: World) {
    for (const side of sides) last.delete(world.hands.more[side]);
  }

  // Read the same head the table just used, BEFORE the man's step. The hit
  // point may be projected out of a solid; never extend the sweep to it.
  function before(world: World, tick: number, man: ManName, exposed: (a: Vec3, b: Vec3) => boolean): Vec3 | null {
    for (const side of sides) {
      const m = world.hands.more[side];
      const prior = last.get(m);
      if (!prior && m.letGoAt !== tick) continue;
      last.delete(m);
      // Require a tracked release, not tracking of the empty hand during flight.
      if (!m.lastHeld || (m.letGoAt === tick && !world.hands[side].tracked)) continue;
      const b = world.things.list.find(x => x.id === m.lastHeld);
      if (!b || b.kind !== "ball" || typeof b.data.bought !== "string" || b.where !== "air" ||
          b.heldBy !== null || b.asleep || b.data.path || !b.v.some(x => x !== 0)) continue;
      const impact = world.things.happened.find(e => e.id === b.id && (e.what === "hit" || e.what === "landed"));
      if (m.letGoAt === tick) {
        if (!impact) last.set(m, { id: b.id, release: tick, tick, p: [...b.p] });
        continue;
      }
      if (!prior || prior.id !== b.id || prior.release !== m.letGoAt || prior.tick !== tick - 1) continue;
      if (impact) {
        // One or two ticks from the exposed end to the solid in the
        // measured throws. A much later unrelated hit cannot confirm it.
        if (impact.on === man && impact.what === "hit" && impact.speed > 0 &&
            prior.crossed != null && tick - prior.crossed <= 2) return impact.at;
        continue;
      }
      if (exposed(prior.p, b.p)) prior.crossed = tick;
      prior.tick = tick;
      prior.p = [...b.p];
      last.set(m, prior);
    }
    return null;
  }

  // As in shop/system, the catch is judged AFTER the man's step.
  const uncaught = (world: World, man: ManName, at: Vec3 | null) =>
    at !== null && ballCatchHand(world, man, at) === null;
  return { before, uncaught, reset };
}
