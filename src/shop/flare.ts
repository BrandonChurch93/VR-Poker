// The struck flare (kit/13-SHOP.md, section 5: "Red light and smoke fill the room"; "It burns out after
// shop.flareBurnSeconds. Nothing catches fire"). The engine writes world.shop.flare (since, until, thing). From
// that and the tick alone this file gives the flare's light, how much smoke hangs in the room, and where each
// puff of the plume is. Nothing is kept from one frame to the next and nothing is random at run time, so a frame
// of a take is drawn the same whatever was drawn before it (src/core/CONTRACT.md, section C).
// "Fire, smoke, sparks, frost and spray ... move smoothly; only the men are stepped": the time here is a tick and
// a place inside it.
import { config, type ShowcaseConfig } from "../core/config";
import type { ShopFlare } from "../core/world";

/** Seconds the smoke takes to clear after the flare goes out. world.shop.flare is kept that long. */
export const FLARE_SMOKE_CLEAR_SECONDS = 10;
/** Seconds the extinguisher's cloud takes to clear after the handle is let go. world.shop.blast is kept that long. */
export const BLAST_CLOUD_CLEAR_SECONDS = 3;
/** Seconds of burning after which the room holds all the smoke it will. */
export const FLARE_SMOKE_FILL_SECONDS = 9;
/** Seconds the light takes to come up when it is struck, and to die at the end. */
export const FLARE_CATCH_SECONDS = 0.35;
export const FLARE_DIE_SECONDS = 1.4;
/** How much the light wavers about its steady level. */
export const FLARE_FLICKER = 0.14;
/** The burning end, from the foot of the flare's model as it lies (src/shop/props3d.ts, buildFlare), before its turn.
 *  In the room it is taken from the flare's own thing: WORKING_END.flare of src/shop/things.ts says the same end. */
export const FLARE_TIP: readonly [number, number, number] = [-0.056, 0.0112, 0];

/** The plume: how many puffs, how long one lives, how fast it leaves the tip, and how high the room lets it go. */
export const PLUME = { puffs: 30, lifeSeconds: 5.5, riseMetresPerSecond: 0.62, slowing: 0.42, firstSizeM: 0.03, lastSizeM: 0.5, topY: 2.45 } as const;
/** The hanging smoke: how many sheets of it, and between which heights. */
export const HAZE = { sheets: 7, lowY: 1.25, highY: 2.3, acrossM: 2.6 } as const;

/** A number from 0 to 1 that depends only on the two whole numbers given. */
export const hash01 = (a: number, b: number): number => {
  let h = (Math.imul(a | 0, 0x9e3779b1) ^ Math.imul(b | 0, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const smooth = (v: number): number => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};

/** Seconds since it was struck, and seconds since it went out (below 0 while it burns). Null with no flare. */
export const flareSeconds = (flare: ShopFlare | null | undefined, tickNow: number, c: ShowcaseConfig = config): { burnt: number; out: number } | null => {
  if (!flare || !Number.isFinite(tickNow) || tickNow < flare.since) return null;
  return { burnt: (tickNow - flare.since) / c.clock.tickHz, out: (tickNow - flare.until) / c.clock.tickHz };
};

/** The flare's light now: 0 when it does not burn, about 1 while it does, with a flare-up when it catches and a waver. */
export const flareLight = (flare: ShopFlare | null | undefined, tickNow: number, c: ShowcaseConfig = config): number => {
  const s = flareSeconds(flare, tickNow, c);
  if (!s || s.out >= 0) return 0;
  const catching = smooth(s.burnt / FLARE_CATCH_SECONDS);
  const flareUp = 0.35 * Math.exp(-Math.pow((s.burnt - FLARE_CATCH_SECONDS) / 0.18, 2));
  const dying = smooth(-s.out / FLARE_DIE_SECONDS);
  // Three slow waves that never line up, and a quick one: a waver with no repeat inside the burn.
  const waver = 0.45 * Math.sin(s.burnt * 23.1) + 0.3 * Math.sin(s.burnt * 37.7 + 1.3) + 0.15 * Math.sin(s.burnt * 61.3 + 0.4) + 0.1 * Math.sin(s.burnt * 149);
  // At the end it sputters: the waver grows as the light dies.
  const sputter = 1 + 2.2 * (1 - dying);
  return Math.max(0, catching * (1 + flareUp) * dying * (1 + FLARE_FLICKER * waver * sputter));
};

/** How much of the flare's smoke hangs in the room now, 0 to 1: it gathers while the flare burns and clears after. */
export const flareSmoke = (flare: ShopFlare | null | undefined, tickNow: number, c: ShowcaseConfig = config): number => {
  const s = flareSeconds(flare, tickNow, c);
  if (!s) return 0;
  const burning = Math.min(s.burnt, s.burnt - Math.max(0, s.out));
  const gathered = smooth(burning / FLARE_SMOKE_FILL_SECONDS);
  return s.out <= 0 ? gathered : gathered * (1 - smooth(s.out / FLARE_SMOKE_CLEAR_SECONDS));
};

export interface Puff {
  /** From the burning end, in metres. */
  x: number;
  y: number;
  z: number;
  sizeM: number;
  /** 0 to 1: how much of it is there. */
  alpha: number;
  /** 0 to 1: how much of the flare's own light is on it (the foot of the plume glows, the top is grey). */
  lit: number;
  ageSeconds: number;
}

/**
 * The puffs of the plume now. Puff `i` is let go every `lifeSeconds`, a little after puff `i - 1`; one that would
 * have been let go before the flare caught or after it went out is not there. `tipY` is the height of the burning
 * end, so that no puff goes through the ceiling.
 */
export const flarePuffs = (flare: ShopFlare | null | undefined, tickNow: number, tipY: number, c: ShowcaseConfig = config): Puff[] => {
  const s = flareSeconds(flare, tickNow, c);
  if (!flare || !s) return [];
  const out: Puff[] = [];
  const burnSeconds = (flare.until - flare.since) / c.clock.tickHz;
  for (let i = 0; i < PLUME.puffs; i++) {
    const offset = (i / PLUME.puffs) * PLUME.lifeSeconds;
    const round = Math.floor((s.burnt - offset) / PLUME.lifeSeconds);
    if (round < 0) continue;
    const born = offset + round * PLUME.lifeSeconds;
    if (born > burnSeconds) continue;
    const age = s.burnt - born;
    const part = age / PLUME.lifeSeconds;
    const own = hash01(i, round);
    const own2 = hash01(i + 101, round);
    // It leaves fast and slows: the way up is v * (1 - e^(-k a)) / k, held under the ceiling.
    const up = Math.min((PLUME.riseMetresPerSecond * (1 - Math.exp(-PLUME.slowing * age))) / PLUME.slowing, Math.max(0.05, PLUME.topY - tipY));
    // It wanders more the older it is, and spreads out under the ceiling.
    const wander = 0.02 + 0.2 * part * part;
    const turn = own * Math.PI * 2 + age * (0.5 + own2);
    out.push({
      x: Math.cos(turn) * wander + 0.05 * part * (own - 0.5),
      y: up,
      z: Math.sin(turn) * wander + 0.05 * part * (own2 - 0.5),
      sizeM: PLUME.firstSizeM + (PLUME.lastSizeM - PLUME.firstSizeM) * Math.pow(part, 0.8) * (0.8 + 0.4 * own2),
      alpha: smooth(part / 0.06) * (1 - smooth((part - 0.35) / 0.65)),
      lit: Math.exp(-up / 0.22),
      ageSeconds: age,
    });
  }
  return out;
};
