// B14903. The hand reader and the flat pieces use the same short cartoon effect.
// A piece's contact volume is a ball of half its width, independent of the lens.
// Neither a glow nor the smoke it leaves can touch a head.
import type { Thing, Vec3, World } from "../core/world";
import type { ManName } from "../game/events";
import { dot, len, scale, sub } from "../hands/math";
import { hash01 } from "./flare";
import { nozzleOf, outOf, STREAM } from "./stream";
import type { PutPiece } from "./uses";

export const FIRE_LOOK = {
  /** The lighter's flame: how high it stands over the wick, how wide, and how much it wavers. */
  flameHighM: 0.03,
  flameWideM: 0.02,
  flameWaver: 0.14,
  flameGlowM: 0.2,
  flameGlowAlpha: 0.1,
  /** The ball of fire: "a short soft ball of fire". Its fire, then the smoke it leaves. */
  fireSeconds: 0.7,
  fireSmokeSeconds: 1.6,
  fireReachM: 0.3,
  fireWideM: 0.42,
  fireLobes: 6,
} as const;
const L = FIRE_LOOK;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const flamePieces = (flameAt: Vec3, now: number, put: PutPiece): void => {
  const step = Math.floor(now / 3);
  const w = 1 + L.flameWaver * (hash01(step, 11) - 0.5) * 2;
  const lean = (hash01(step, 23) - 0.5) * 0.004;
  const [x, y, z] = flameAt;
  const h = L.flameHighM * w;
  put("shop.lighter.glow", x, y + h * 0.5, z, L.flameGlowM, L.flameGlowAlpha * w, 1, 0.3, 0.06, 0, true);
  put("shop.lighter.flame.root", x, y + h * 0.12, z, L.flameWideM * 0.55, 0.7, 0.1, 0.2, 1, 0, true);
  put("shop.lighter.flame.outer", x + lean * 0.5, y + h * 0.42, z, L.flameWideM, 0.9, 1, 0.2, 0.02, 0, true);
  put("shop.lighter.flame.inner", x + lean * 0.5, y + h * 0.36, z, L.flameWideM * 0.62, 0.95, 1, 0.7, 0.3, 0, true);
  put("shop.lighter.flame.tip", x + lean, y + h * 0.8, z, L.flameWideM * 0.6, 0.6, 1, 0.15, 0.01, 0, true);
};

export const ballPieces = (from: Vec3, toward: Vec3, tick: number, age: number, grey: number, put: PutPiece): number => {
  let strength = 0;
  const u = clamp01(age / L.fireSeconds);
  const grow = 1 - (1 - u) * (1 - u);
  const cx = from[0] + toward[0] * L.fireReachM * grow;
  const cy = from[1] + toward[1] * L.fireReachM * grow + 0.1 * u * u;
  const cz = from[2] + toward[2] * L.fireReachM * grow;
  const wide = L.fireWideM * (0.25 + 0.75 * grow);
  if (age < L.fireSeconds) {
    // Whole for most of its time, then quickly out.
    const burn = 1 - u * u * u;
    strength = burn;
    put("shop.hairspray.fire.glow", cx, cy, cz, wide * 2.2, 0.3 * burn, 1, 0.18, 0.02, 0, true);
    for (let i = 0; i < L.fireLobes; i++) {
      const a = hash01(i + 5, tick) * Math.PI * 2 + age * 2.2 * (hash01(i, 71) - 0.5);
      const r = wide * 0.3 * hash01(i + 19, tick);
      put(`shop.hairspray.fire.lobe.${i}`, cx + Math.cos(a) * r * toward[2], cy + Math.sin(a) * r, cz - Math.cos(a) * r * toward[0], wide * (0.5 + 0.3 * hash01(i + 9, tick)), 0.75 * burn, 1, 0.14 + 0.16 * hash01(i, 3), 0.015, 1, true);
    }
    put("shop.hairspray.fire.core", cx, cy, cz, wide * 0.55, burn, 1, 0.75, 0.35, 0, true);
  }
  // The smoke it leaves: it rises and thins. Nothing catches fire.
  const s = clamp01((age - L.fireSeconds * 0.45) / (L.fireSmokeSeconds - L.fireSeconds * 0.45));
  if (age > L.fireSeconds * 0.45) put("shop.hairspray.fire.smoke", cx, cy + 0.22 * s, cz, wide * (0.8 + 0.7 * s), 0.38 * (1 - s) * Math.min(1, s * 6), 0.16 * grey, 0.15 * grey, 0.14 * grey, 1, false);
  return strength;
};

interface Path { readonly from: Vec3; readonly toward: Vec3 }
export interface HandBall extends Path {
  readonly tick: number;
  readonly can: string;
  readonly men: readonly ManName[];
}
export type BallShop = World["shop"] & { handBall?: HandBall };

/** Only the forward cone against a solid flame piece. Keep its nearest overlapping centre. */
export const flameCrossing = (can: Pick<Thing, "kind" | "p" | "q">, wick: Vec3, tick: number): Path | null => {
  const nozzle = nozzleOf(can);
  if (!nozzle) return null;
  const { from, along } = nozzle;
  const slope = Math.tan(STREAM.hairspray.halfDeg * Math.PI / 180);
  let nearest = Infinity;
  let crossing: Path | null = null;
  flamePieces(wick, tick, (name, x, y, z, size) => {
    if (!name.startsWith("shop.lighter.flame.")) return;
    const p: Vec3 = [x, y, z];
    const offset = sub(p, from);
    const depth = dot(offset, along);
    if (!(depth > 0 && depth <= STREAM.hairspray.rangeM)) return;
    const miss = len(sub(offset, scale(along, depth)));
    if (miss < nearest && miss <= depth * slope + size / 2) {
      nearest = miss;
      crossing = { from: p, toward: along };
    }
  });
  return crossing;
};

/** Resolve on the closing/crossing tick, against the drawn heads then present.
 * Sample every shown simulation tick; a later turn, drop or lean cannot redirect it. */
export const handBall = (world: Readonly<World>, can: string, path: Path, hz: number): HandBall => {
  const men = new Set<ManName>();
  const contact: PutPiece = (name, x, y, z, size, alpha) => {
    if (!(alpha > 0.002 && size > 0) || name.endsWith(".glow") || name.endsWith(".smoke")) return;
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      const h = world.men?.[man]?.headDrawn;
      if (!h || men.has(man) || !h.halfM.every(v => v > 0 && Number.isFinite(v))) continue;
      if (dot(sub(h.p, path.from), path.toward) <= 0) continue;
      if (outOf(h.p, h.q, h.halfM, [x, y, z], size / 2) <= 1) men.add(man);
    }
  };
  for (let frame = 0; frame < L.fireSeconds * hz; frame++)
    ballPieces(path.from, path.toward, world.tick, frame / hz, 1, contact);
  return { ...path, can, tick: world.tick, men: [...men] };
};
