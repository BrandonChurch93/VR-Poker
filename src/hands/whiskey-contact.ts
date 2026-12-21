// Material registration of an already selected, thumb-up whiskey wrap.
// No lookup by world position, object id, source, scene or visual tier.
// No authority to acquire, displace a wrist or change a bottle's turn.
import type { FiveFingers, HandSide, Pose, Vec3 } from "../core/world";
import type { Grip } from "./grips";
import type { ThingShape } from "./port";
import { qConj, qMul } from "./math";

/** Relative turn in degrees, centre corrections in mm, five absolute curls. */
export type WhiskeyKnot = readonly [number, number, number, ...FiveFingers];
export const WHISKEY_LAW = "whiskey-wall/1" as const;
export const WHISKEY_KNOT_CAP = 512;
export type WhiskeyLaw = {
  format: typeof WHISKEY_LAW;
  /** Unchanged stock wrist-space seat in metres, positive thumb side. */
  seat: Vec3;
  knots: readonly WhiskeyKnot[];
};
type Bottle = Pick<ThingShape, "kind" | "flat" | "radius" | "halfHeight">;
export type WhiskeyContact = (side: HandSide, shape: Bottle, base: Grip, alignedFrom: Pose) => Grip | null;

// The generator uses the actual stock grip, not these limits as a substitute
// for any measured contact. In particular the fingers never enter adduction.
export const inWhiskeyDomain = (k: readonly number[]): boolean =>
  k.length === 8 && Array.from(k).every(Number.isFinite) && k[0] >= 0 && k[0] <= 90 &&
  Math.hypot(k[1], k[2]) <= 8 && k[1] <= 0.5 && k[2] >= -8 &&
  k[3] >= 0.01 && k[3] <= 0.33 &&
  k.slice(4).every(c => c > 0.1 && c <= 0.34);

/**
 * Construct once, only with a reviewed bake. Invalid/missing data yields no
 * sampler. A runtime null is not a grip or permission to grab. This module
 * neither imports coefficients nor enables a partial table.
 */
export function compileWhiskeyLaw(input: unknown): WhiskeyContact | null {
  const law = input as Partial<WhiskeyLaw> | null;
  if (law?.format !== WHISKEY_LAW || !Array.isArray(law.knots) ||
      law.knots.length > WHISKEY_KNOT_CAP || !Array.isArray(law.seat) ||
      law.seat.length !== 3 || !Array.from(law.seat).every(Number.isFinite)) return null;
  const [sx,sy,sz] = law.seat;
  if (!(sx > 0 && sx < .041 && Math.abs(Math.hypot(sy+.064,sz+.082)-.046) < 1e-12)) return null;
  const rows: WhiskeyKnot[] = [];
  for (const k of law.knots) {
    const previous = rows[rows.length - 1];
    if (!Array.isArray(k) || !inWhiskeyDomain(k) ||
        (previous && (k[0] - previous[0] < .0001 || k[0] - previous[0] > 5.625))) return null;
    rows.push([...k] as unknown as WhiskeyKnot);
  }
  const first = rows[0], last = rows[rows.length - 1];
  if (rows.length < 2 || first[0] !== 0 || last[0] !== 90 ||
      first.some((v, i) => i > 0 && v !== last[i])) return null;

  const stock = rows.find(k => k[0] === 78.75);
  if (!stock || stock[1] !== 0 || stock[2] !== 0) return null;
  return (side, shape, base, from): Grip | null => {
    if ((side !== "left" && side !== "right") || shape.kind !== "whiskey_bottle" ||
        shape.flat !== false || shape.radius !== 0.046 || shape.halfHeight !== 0.14 ||
        base.core !== "whiskey bottle" || base.around !== 1 || base.pinch !== 0 ||
        base.name !== "fist" || base.reach !== "side" || base.takeAt || base.twoStage ||
        base.up || base.level || base.upright || base.thingInBy !== undefined) return null;
    const sign = side === "left" ? 1 : -1;
    const p = base.thingInHand.p, q = from.q, a = sign * from.p[0];
    const [x0,y0,z0,w0] = base.thingInHand.q;
    if (!(Math.hypot(x0,y0,z0+sign*Math.SQRT1_2,w0-Math.SQRT1_2) < 1e-10) ||
        !(Math.hypot(sign*base.thumbSeat[0]-sx,base.thumbSeat[1]-sy,base.thumbSeat[2]-sz) < 1e-12) ||
        base.curl.length !== 5 || !stock.slice(3).every((c,i) => c === base.curl[i])) return null;
    // Include the actual unrounded endpoint returned by gripFor: 140 mm
    // minus the little edge and underhang can differ from .073 by one ULP.
    if (!Number.isFinite(a) || a < 0.003 || a > Math.max(.073,sign*p[0]) ||
        from.p.length !== 3 || q.length !== 4 ||
        !Number.isFinite(Math.hypot(...from.p)) ||
        !(Math.abs(Math.hypot(...q) - 1) < 1e-9) ||
        !(Math.hypot(sign*p[0] - 0.073, p[1] + 0.064, p[2] + 0.082) < 1e-15)) return null;
    // The caller supplies the result of the existing wrapAxis. Only the
    // component about bottle +Y is free. A reversed axis isn't thumb-up.
    const spin = qMul(qConj(base.thingInHand.q), q);
    if (!(Math.hypot(spin[0], spin[2]) < 1e-6) || !spin.every(Number.isFinite)) return null;
    const turns = sign * 2 * Math.atan2(spin[1], spin[3]) * 180 / Math.PI;
    const deg = (turns % 90 + 90) % 90;
    let l = 0, h = rows.length - 1;
    while (h - l > 1) {
      const m = (l + h) >> 1;
      if (deg < rows[m][0]) h = m;
      else l = m;
    }
    const u = rows[l], v = rows[h], t = (deg - u[0]) / (v[0] - u[0]);
    const at = (i: number) => u[i] + (v[i] - u[i]) * t;
    const y = p[1] + at(1) * 0.001, z = p[2] + at(2) * 0.001;
    // No axial slide. Reject a remote approach rather than close the gap
    // by changing the reported hand, the station, or the bottle's yaw.
    if (!(Math.hypot(from.p[1] - y, from.p[2] - z) <= 0.008)) return null;
    return {
      ...base, thumbSeat: [...base.thumbSeat],
      thingInHand: { p: [from.p[0], y, z], q: [...q] },
      curl: [at(3), at(4), at(5), at(6), at(7)],
    };
  };
}
