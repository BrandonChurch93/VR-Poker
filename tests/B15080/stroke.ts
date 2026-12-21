// Input only. Begin from a settled grip. No world mutations; the table
// computes velocity from wrist history and reacts to finger opening.
import { config } from "../../src/core/config";
import type { HandInput, HandSide, Pose, Vec3 } from "../../src/core/world";
import { add, lerp3, scale, smooth, sub } from "../../src/hands/math";
import { jointsOf } from "../../src/hands/skeleton";
import { SIM } from "../../src/scenes/table/things";

export function stroke(side: HandSide, wrist: Pose, heldCentre: Vec3,
    target: { x: number; z: number; r: number }) {
  const hz = config.clock.tickHz;
  const start: Vec3 = [side === "left" ? -.16 : .16, 1.05, .46];
  const t = .25, dx = target.x - start[0], dz = target.z - start[2];
  const fraction = 1 - (target.r - .02) / Math.hypot(dx,dz);
  const perTick: Vec3 = [dx*fraction/(t*hz), ((.90-start[1])/t + SIM.gravity*t/2)/hz, dz*fraction/(t*hz)];
  const zero = sub(start, sub(heldCentre, wrist.p));
  const swing = (u: number) => add(zero, scale(perTick, u));
  const closed: Vec3[] = [];
  for (let i = 1; i <= 54; i++) {
    const p = lerp3(wrist.p, swing(-4.5), smooth(i / 54));
    p[1] += .08 * Math.sin(Math.PI * i / 54);
    closed.push(p);
  }
  for (const u of [-4.5,-4.25,-3.75,-3,-2,-1,0]) closed.push(swing(u));
  const follow = [1,1.75,2.25,2.5].map(swing);
  // Withdraw the open hand toward the player before the ball reaches
  // anyone. Do not change an opponent's hand, occupancy or catch policy.
  const from = follow[follow.length-1];
  for (let i = 1; i <= 8; i++)
    follow.push(lerp3(from, [side === "left" ? -.21 : .21, 1.06, .66], smooth(i/8)));
  // Feed with zero-based elapsed ticks, including after follow-through.
  // The closed samples retain the existing source grip, not a named hold.
  function feed(h: HandInput, elapsed: number) {
    const open = elapsed >= closed.length;
    const p = open ? follow[Math.min(elapsed-closed.length,follow.length-1)] : closed[elapsed];
    h.wrist = { p, q: wrist.q };
    if (open) { h.pinch = 0; h.curl = [0,0,0,0,0]; }
    h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
  }
  return { closed, follow, feed };
}
