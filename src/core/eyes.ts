import { dot, qConj, qMul, qNorm, rot, toLocal } from "../hands/math";
import { poseFromXR, type XRViewerLike } from "../hands/sources/tracked";
import type { HeadsetField, Pose } from "./world";

/** The nearest a speech plate may be pulled along its ray to clear the rail. */
export const CLOSEST_PLATE_M = 0.28;

/**
 * A single world-space plate must fit every eye, not the combined framebuffer.
 * In head coordinates write a corner as d * (x, y, -1). For each clip plane
 * w +/- u >= 0, take its normal back through the eye's pose. Over the centred
 * rectangle of half-tangents X, Y the worst corner then has clearance
 * d * (forward - |nx| X - |ny| Y) + offset. The offset includes the eye's
 * displacement from the viewer. This works for shifted projections and canted
 * displays as well as parallel eyes; no device name or assumed IPD is needed.
 */
export function commonField(head: Pose, views: XRViewerLike["views"]): HeadsetField | undefined {
  if (!views?.length) return;
  const planes: { x: number; y: number; forward: number; offset: number }[] = [];
  let tx = Infinity, ty = Infinity;
  for (const view of views) {
    const eye = poseFromXR(view), m = view?.projectionMatrix;
    if (!eye || m?.length !== 16 || !(m[0] > 0 && m[5] > 0 && m[11] < 0)) return;
    const pos = toLocal(head, eye.p);
    const orientation = qNorm(qMul(qConj(head.q), eye.q));
    for (let row = 0; row < 2; row++) for (let sign = -1; sign <= 1; sign += 2) {
      const n = rot(orientation, [m[3] + sign * m[row], m[7] + sign * m[row + 4], m[11] + sign * m[row + 8]]);
      const x = Math.abs(n[0]), y = Math.abs(n[1]), forward = -n[2];
      const offset = m[15] + sign * m[row + 12] - dot(n, pos);
      if (!(forward > 0) || !Number.isFinite(x + y + forward + offset)) return;
      planes.push({ x, y, forward, offset });
      tx = Math.min(tx, forward / x);
      ty = Math.min(ty, forward / y);
    }
  }
  // The axial depth of an image-parallel card is shortest at the furthest
  // corner of the untrimmed cone. Translation costs most there or at infinity.
  if (!Number.isFinite(tx + ty)) return;
  const minDepthM = CLOSEST_PLATE_M / Math.hypot(1, tx, ty);
  for (const p of planes) {
    p.forward += Math.min(0, p.offset) / minDepthM;
    if (!(p.forward > 0)) return;
    tx = Math.min(tx, p.forward / p.x);
    ty = Math.min(ty, p.forward / p.y);
  }
  // Axis intercepts suffice for parallel displays. An oblique plane can
  // still cut a corner, so shrink by its actual excess, not a fixed inset.
  let fit = 1;
  for (const p of planes) fit = Math.min(fit, p.forward / (tx * p.x + ty * p.y));
  return {
    fovXDegrees: Math.atan(fit * tx) * 360 / Math.PI,
    fovYDegrees: Math.atan(fit * ty) * 360 / Math.PI,
    minDepthM,
  };
}
