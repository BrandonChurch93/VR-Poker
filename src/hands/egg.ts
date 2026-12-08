/**
 * A MAN'S HEAD AS AN ELLIPSOID (the lead's B2948: world.men.<man>.headDrawn = { p, q, halfM }, "Not a ball").
 *
 * `eggDepth` says how deep a ball of radius r, its middle at `at`, stands in the ellipsoid whose middle is c, whose
 * turn is q and whose half sizes along its own three axes are half (metres): over 0 when the ball is in it. The way
 * out, a unit length in the room's axes, is written into `out`.
 *
 * The distance to the skin is read to the first order: with k the root of the sum of the squares of the point's
 * own coordinates over the half sizes (1 on the skin) and g its slope, (k - 1) / |g|. For a ball (three equal half
 * sizes) that is the distance itself, at any depth; for a head it is the distance within 1 mm where the hand's
 * points come to rest (their radii are 6 to 40 mm against half sizes of 130 mm and more). Nothing is made here: no
 * array, no object.
 */
import type { Quat, Vec3 } from "../core/world";

export const eggDepth = (c: Readonly<Vec3>, q: Readonly<Quat>, half: Readonly<Vec3>, at: Readonly<Vec3>, r: number, out: Vec3): number => {
  const dx = at[0] - c[0];
  const dy = at[1] - c[1];
  const dz = at[2] - c[2];
  // into the head's own axes: the turn's inverse
  const qx = -q[0];
  const qy = -q[1];
  const qz = -q[2];
  const qw = q[3];
  let tx = (qy * dz - qz * dy) * 2;
  let ty = (qz * dx - qx * dz) * 2;
  let tz = (qx * dy - qy * dx) * 2;
  const lx = dx + qw * tx + (qy * tz - qz * ty);
  const ly = dy + qw * ty + (qz * tx - qx * tz);
  const lz = dz + qw * tz + (qx * ty - qy * tx);
  const ax = lx / half[0];
  const ay = ly / half[1];
  const az = lz / half[2];
  const k = Math.hypot(ax, ay, az);
  let gx = ax / half[0];
  let gy = ay / half[1];
  let gz = az / half[2];
  const g = Math.hypot(gx, gy, gz);
  if (!(k > 1e-9) || !(g > 1e-9)) {
    // at the very middle: out along the head's own z, the least half size deep
    out[0] = 0;
    out[1] = 0;
    out[2] = 1;
    return r + Math.min(half[0], half[1], half[2]);
  }
  gx /= g;
  gy /= g;
  gz /= g;
  // back into the room's axes
  tx = (q[1] * gz - q[2] * gy) * 2;
  ty = (q[2] * gx - q[0] * gz) * 2;
  tz = (q[0] * gy - q[1] * gx) * 2;
  out[0] = gx + qw * tx + (q[1] * tz - q[2] * ty);
  out[1] = gy + qw * ty + (q[2] * tx - q[0] * tz);
  out[2] = gz + qw * tz + (q[0] * ty - q[1] * tx);
  return r - ((k - 1) * k) / g;
};
