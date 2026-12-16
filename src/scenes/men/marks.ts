// WHAT THE SHOP'S THINGS LEAVE ON A MAN, DRAWN ON HIM (the lead's B8045, Dec 15, 2026: "actually play shop
// effects on characters where missing incl frost, wetness").
//
// What was so: the shop says what is on each man (world.shop.marks[man]: frostUntil, sootUntil, wetUntil, each the
// tick it lasts until; src/core/world.ts, ShopManMarks) and no man's scene read it: a man blasted with the
// extinguisher, burnt by the fire ball or with a drink thrown on him looked as before.
// Now: each built man lays the three on his own materials on every draw. How much of each is on him is the shop's
// rule (its builder's mail of 9:28 PM): 1 on the tick it is done, falling evenly to 0 at the `until` tick, over
// config.shop.frostThawSeconds, sootFadeSeconds and dryOffSeconds. At 0 every material is as his file made it,
// number for number. It reads the world and the tick only; it changes no pose, no place and no tick of anything.
//
// Frost: a white glow laid on (his rough tier's colours are painted on his corners, so a colour cannot whiten
// them; a glow can) and a dry surface. Soot: his colour darkened. Wet: his colour a little darker and his surface
// smooth. His eyes, his teeth, the inside of his mouth, metal, glass and what he holds are left as they are.
import * as THREE from "three";
import type { ShowcaseConfig } from "../../core/config";
import type { ManName } from "../../game/events";

export interface MarkShares { frost: number; soot: number; wet: number }
interface MarkWorld { shop?: { marks?: Partial<Record<ManName, { frostUntil: number | null; sootUntil: number | null; wetUntil: number | null }>> } }

const shareOf = (until: number | null | undefined, tick: number, seconds: number, tickHz: number): number => {
  if (until === null || until === undefined || !Number.isFinite(until) || !(seconds > 0)) return 0;
  const share = (until - tick) / (seconds * tickHz);
  return share <= 0 ? 0 : share >= 1 ? 1 : share;
};

/** How much frost, soot and wet is on the man on this tick, each 0..1, written into `out`. */
export const markShares = (world: MarkWorld, man: ManName, tick: number, c: ShowcaseConfig, out: MarkShares = { frost: 0, soot: 0, wet: 0 }): MarkShares => {
  const m = world.shop?.marks?.[man];
  const hz = c.clock.tickHz;
  out.frost = shareOf(m?.frostUntil, tick, c.shop.frostThawSeconds, hz);
  out.soot = shareOf(m?.sootUntil, tick, c.shop.sootFadeSeconds, hz);
  out.wet = shareOf(m?.wetUntil, tick, c.shop.dryOffSeconds, hz);
  return out;
};

/** Material names the marks leave alone: eyes, teeth, the mouth's inside, metal, glass, and what he holds. */
export const UNMARKED = /eye|teeth|tooth|mouth|metal|chain|zipper|glass|whiskey|amber|ice|prop|card|cigar|ember|pick|ring|watch|standin/i;
export const marksPaint = (name: string): boolean => !UNMARKED.test(name);

/** What full frost, soot and wet do (shares of 1). */
export const MARK_LOOK = {
  frostGlow: [0.5, 0.56, 0.62] as const,
  frostRoughness: 1,
  sootColour: 0.18,
  wetColour: 0.7,
  wetRoughness: 0.3,
} as const;

interface Base { m: THREE.MeshStandardMaterial; r: number; g: number; b: number; er: number; eg: number; eb: number; rough: number }

export interface MarkPainter {
  /** Lays the man's marks of this tick on his materials; returns the shares it laid. */
  paint(world: MarkWorld, tick: number, c: ShowcaseConfig): Readonly<MarkShares>;
  /** The names of the materials it paints (read on the first paint; empty before). */
  names(): string[];
}

/** One man's painter. His materials are read under `root` on the first paint (his head and what he wears are on by then). */
export const markPainter = (root: THREE.Object3D, man: ManName): MarkPainter => {
  let bases: Base[] | null = null;
  let clean = true;
  const now: MarkShares = { frost: 0, soot: 0, wet: 0 };
  const read = (): Base[] => {
    const seen = new Set<THREE.Material>();
    const out: Base[] = [];
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      for (const mat of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        const m = mat as THREE.MeshStandardMaterial;
        if (seen.has(m) || !m.color || !m.emissive || typeof m.roughness !== "number") continue;
        seen.add(m);
        if (!marksPaint(m.name) || !marksPaint(mesh.name)) continue;
        out.push({ m, r: m.color.r, g: m.color.g, b: m.color.b, er: m.emissive.r, eg: m.emissive.g, eb: m.emissive.b, rough: m.roughness });
      }
    });
    return out;
  };
  return {
    paint(world, tick, c) {
      markShares(world, man, tick, c, now);
      const any = now.frost > 0 || now.soot > 0 || now.wet > 0;
      if (!any && clean) return now;
      bases ??= read();
      const L = MARK_LOOK;
      const dark = (1 - now.soot * (1 - L.sootColour)) * (1 - now.wet * (1 - L.wetColour));
      for (const x of bases) {
        if (!any) {
          x.m.color.setRGB(x.r, x.g, x.b);
          x.m.emissive.setRGB(x.er, x.eg, x.eb);
          x.m.roughness = x.rough;
          continue;
        }
        x.m.color.setRGB(x.r * dark, x.g * dark, x.b * dark);
        x.m.emissive.setRGB(x.er + L.frostGlow[0] * now.frost, x.eg + L.frostGlow[1] * now.frost, x.eb + L.frostGlow[2] * now.frost);
        const wet = x.rough + (L.wetRoughness * x.rough - x.rough) * now.wet;
        x.m.roughness = wet + (L.frostRoughness - wet) * now.frost;
      }
      clean = !any;
      return now;
    },
    names: () => (bases ?? []).map((x) => x.m.name),
  };
};
