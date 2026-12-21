import { dot, qNorm, rot } from "../hands/math";
import { poseFromXR, type XRViewerLike } from "../hands/sources/tracked";
import type { EyePlane, EyePlanes, Pose, StereoSample } from "./world";

type View = NonNullable<XRViewerLike["views"]>[number];

// poseFromXR is intentionally tolerant for hands and captions. An invalid
// rotation repaired to identity is not, however, an observation of the room.
export function rigid(raw: XRViewerLike): Pose | null {
  const q = raw?.transform?.orientation;
  if (!q || ![q.x, q.y, q.z, q.w].every(Number.isFinite) ||
      Math.abs(Math.hypot(q.x, q.y, q.z, q.w) - 1) > 1e-5) return null;
  return poseFromXR(raw);
}

function planes(view: View): EyePlanes | null {
  const eye = rigid(view), m = view.projectionMatrix;
  if (!eye || m?.length !== 16) return null;
  for (let i = 0; i < 16; i++) if (!Number.isFinite(m[i])) return null;
  // Only ordinary WebGL asymmetric perspective, including infinite far.
  // Don't interpret a degenerate, orthographic or unrecognised projection.
  if (!(m[0] > 0 && m[5] > 0 && Math.abs(m[8]) < 1 && Math.abs(m[9]) < 1 &&
      m[10] <= -1 && m[11] === -1 && m[14] < 0) ||
      m[1] || m[2] || m[3] || m[4] || m[6] || m[7] || m[12] || m[13] || m[15]) return null;
  const q = qNorm(eye.q);
  // Pull each clip inequality (w +/- x or y >= 0) through this eye's
  // projection. Scale BEFORE rotation, then translate by the actual eye,
  // not the viewer midpoint. The eye pose is already relative to the room.
  const side = (row: 0 | 1, sign: number): EyePlane => {
    const a = sign * m[row * 5], z = -1 + sign * m[8 + row];
    const length = Math.hypot(a, z);
    const n = rot(q, row ? [0, a / length, z / length] : [a / length, 0, z / length]);
    return [...n, -dot(n, eye.p)];
  };
  const result: EyePlanes = [side(0, 1), side(0, -1), side(1, 1), side(1, -1)];
  return result.every(p => p.every(Number.isFinite) && Math.abs(Math.hypot(p[0], p[1], p[2]) - 1) < 1e-12) ? result : null;
}

/** A single sample, NOT proof it was drawn. No browser-owned arrays escape. */
export function stereoSample(viewer: XRViewerLike | null | undefined): StereoSample | null {
  if (viewer?.views?.length !== 2 || ("emulatedPosition" in viewer && viewer.emulatedPosition)) return null;
  const head = rigid(viewer);
  if (!head) return null;
  let left: EyePlanes | null = null, right: EyePlanes | null = null;
  for (const view of viewer.views) {
    if (!view || typeof view !== "object" || !("eye" in view)) return null;
    if (view.eye === "left") left = planes(view);
    else if (view.eye === "right") right = planes(view);
  }
  return left && right ? { head, left, right } : null;
}
