// THE GLASS HELD UP, THE CLINK, AND A MAN'S SIP (the lead's B8051, B8053 and B8063, Dec 15, 2026). The drink
// that goes into the player's own mouth is in pour.ts (it is the stream's other end).
//
//   GLASS UP (`glass.up`), by the measures the talk names (src/talk/tuning.ts, `glassMiddle`, `glassToward`): a
//     glass in the player's hand whose underside is `UP.overFeltM` over the felt, for `UP.seconds`, and
//       within `UP.middleM` of the middle of the table seen from above: `on` "middle" (this wins);
//       else within `UP.towardM` of a man's own glass: `on` that man (the nearest).
//     One row a time held up: said again only after the glass has come down or away. Not while he drinks from it.
//   CLINK (`glass.clink`): a glass or a bottle in the player's hand meets another glass or bottle (in his other
//     hand, a man's, or one standing): the two were apart on the tick before and close at `CLINK.leastMps` or
//     more. `id` the one in his hand, `on` the other's id, `at` between them, `speed` the closing speed.
//     Each vessel is read as its axis with its half width round it.
//   A MAN'S SIP: half way through a sip the game gave him (`world.men[man].action === "sip"`, not cut) his own
//     glass holds `MAN_SIP_L` less. Once a sip (`data.manSip` keeps the sip's first tick).
//
// WHAT THIS DOES NOT DO: no man lifts his glass to the player's (the men's); nothing is drawn or sounded here;
// a broken vessel (`data.broken === true`, the table's first builder's) is skipped. Headset: UNKNOWN.
import type { Thing, Vec3, World } from "../../core/world";
import { kindOf, qTurn, qUnit } from "./kinds";
import { hyp2, hyp3 } from "./hyp";
import { holdsLiquid } from "./glass";
import { TABLE } from "./layout";
import { clampInRoom, sanitizeEventSpeed } from "./things";
import { POUR, litresOf, mouthPointOf, placed } from "./pour";
import { mouthOf } from "./peanut";

export const UP = { overFeltM: 0.25, middleM: 0.25, towardM: 0.5, seconds: 0.5 } as const;
export const CLINK = {
  /** The two are met when their sides are no further apart than this, metres. */
  touchM: 0.003,
  /** Looked at when no further apart than this. */
  nearM: 0.15,
  /** The least closing speed that sounds, metres a second. */
  leastMps: 0.05,
  /** No second clink of the same vessel sooner than this, seconds. */
  againSeconds: 0.15,
} as const;
/** What a man drinks at one sip, litres. */
export const MAN_SIP_L = 0.006;

const MEN = ["Sal", "Vince", "Donnie"] as const;
const SIDES = ["left", "right"] as const;
const VESSELS: ReadonlySet<string> = new Set(["glass", "whiskey_bottle", "beer_bottle"]);
const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const isVessel = (t: Thing | undefined | null): t is Thing => Boolean(t && VESSELS.has(t.kind) && holdsLiquid(t) && t.where !== "away" && t.data.broken !== true && placed(t));

/** Which way a glass in the player's hand is held up now: "middle", a man's name, or null. */
export const heldUpTo = (world: Readonly<World>, g: Thing): string | null => {
  const kind = kindOf(g.kind);
  if (g.p[1] - kind.size[1] / 2 < TABLE.feltY + UP.overFeltM) return null;
  if (hyp2(g.p[0], g.p[2]) <= UP.middleM) return "middle";
  let best: string | null = null;
  let bestD: number = UP.towardM;
  for (const t of world.things.list) {
    if (!t || t.kind !== "glass" || t === g || typeof t.owner !== "string" || !(MEN as readonly string[]).includes(t.owner) || t.where === "away" || !Array.isArray(t.p)) continue;
    const d = hyp3(t.p[0] - g.p[0], t.p[1] - g.p[1], t.p[2] - g.p[2]);
    if (d <= bestD) {
      best = t.owner;
      bestD = d;
    }
  }
  return best;
};

const a0: Vec3 = [0, 0, 0];
const a1: Vec3 = [0, 0, 0];
const b0: Vec3 = [0, 0, 0];
const b1: Vec3 = [0, 0, 0];
const onA: Vec3 = [0, 0, 0];
const onB: Vec3 = [0, 0, 0];
const mouthAt: Vec3 = [0, 0, 0];
/** The ends of a vessel's axis, drawn in by its half width at each end. */
const axisOf = (t: Thing, lo: Vec3, hi: Vec3): number => {
  const kind = kindOf(t.kind);
  const r = kind.size[0] / 2;
  const half = Math.max(0, kind.size[1] / 2 - r);
  const a = qTurn(qUnit(t.q), [0, 1, 0]);
  for (let i = 0; i < 3; i++) {
    lo[i] = t.p[i]! - a[i]! * half;
    hi[i] = t.p[i]! + a[i]! * half;
  }
  return r;
};
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
/** The gap between the sides of two vessels, metres (under 0: one is in the other); `onA` and `onB` are left at the nearest points of the two axes. */
export const vesselGap = (a: Thing, b: Thing): number => {
  const ra = axisOf(a, a0, a1);
  const rb = axisOf(b, b0, b1);
  const d1: Vec3 = [a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]];
  const d2: Vec3 = [b1[0] - b0[0], b1[1] - b0[1], b1[2] - b0[2]];
  const r: Vec3 = [a0[0] - b0[0], a0[1] - b0[1], a0[2] - b0[2]];
  const A = d1[0] * d1[0] + d1[1] * d1[1] + d1[2] * d1[2];
  const E = d2[0] * d2[0] + d2[1] * d2[1] + d2[2] * d2[2];
  const F = d2[0] * r[0] + d2[1] * r[1] + d2[2] * r[2];
  let s = 0;
  let u = 0;
  if (A <= 1e-12 && E <= 1e-12) {
    s = u = 0;
  } else if (A <= 1e-12) {
    u = clamp01(F / E);
  } else {
    const C = d1[0] * r[0] + d1[1] * r[1] + d1[2] * r[2];
    if (E <= 1e-12) s = clamp01(-C / A);
    else {
      const B = d1[0] * d2[0] + d1[1] * d2[1] + d1[2] * d2[2];
      const den = A * E - B * B;
      s = den > 1e-12 ? clamp01((B * F - C * E) / den) : 0;
      u = (B * s + F) / E;
      if (u < 0) {
        u = 0;
        s = clamp01(-C / A);
      } else if (u > 1) {
        u = 1;
        s = clamp01((B - C) / A);
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    onA[i] = a0[i]! + d1[i]! * s;
    onB[i] = b0[i]! + d2[i]! * u;
  }
  return hyp3(onA[0] - onB[0], onA[1] - onB[1], onA[2] - onB[2]) - ra - rb;
};

/** One tick: a glass held up, a clink, a man's sip. After the pour's step. */
export const stepDrinks = (world: World, tick: number, tickHz: number): void => {
  const things = world.things;
  const list = things.list;
  let his: Vec3 | null = null;
  for (const side of SIDES) {
    const id = world.hands?.[side]?.holds;
    if (!id) continue;
    const t = list.find((x) => x?.id === id);
    if (!isVessel(t) || t.heldBy === null) continue;
    // AT HIS MOUTH: the tick is kept, so the pour knows one visit from the next.
    his ??= mouthOf(world);
    mouthPointOf(t, mouthAt);
    if (his.every(Number.isFinite) && hyp3(mouthAt[0] - his[0], mouthAt[1] - his[1], mouthAt[2] - his[2]) <= POUR.atMouthM) {
      // (a visit begins on the tick the mouth is there after `POUR.visitSeconds` away: `mouthSince`, the visit's own name)
      if (typeof t.data.mouthTick !== "number" || tick - t.data.mouthTick > Math.round(POUR.visitSeconds * tickHz)) t.data.mouthSince = tick;
      t.data.mouthTick = tick;
    }
    // GLASS UP.
    if (t.kind === "glass") {
      const drinks = typeof t.data.mouthTick === "number" && tick - t.data.mouthTick <= Math.round(UP.seconds * tickHz);
      const to = drinks ? null : heldUpTo(world, t);
      if (to !== null) {
        const goesOn = t.data.upTick === tick - 1;
        if (!goesOn) t.data.upSaid = false;
        if (!goesOn || t.data.upOn !== to) {
          t.data.upSince = tick;
          t.data.upOn = to;
        }
        t.data.upTick = tick;
        if (t.data.upSaid !== true && tick - num(t.data.upSince) >= Math.round(UP.seconds * tickHz)) {
          t.data.upSaid = true;
          things.happened.push({ what: "activity", cue: "glass.up", id: t.id, at: clampInRoom(t.p), speed: 0, on: to });
        }
      }
    }
    // CLINK: the nearest other vessel.
    let other: Thing | null = null;
    let gap = Infinity;
    for (const b of list) {
      if (b === t || !isVessel(b)) continue;
      if (hyp3(b.p[0] - t.p[0], b.p[1] - t.p[1], b.p[2] - t.p[2]) > 0.5) continue;
      const g = vesselGap(t, b);
      if (g < gap) {
        gap = g;
        other = b;
      }
    }
    if (other === null || gap > CLINK.nearM) continue;
    const wasGap = t.data.clinkWith === other.id && t.data.clinkSeen === tick - 1 ? num(t.data.clinkGap) : null;
    t.data.clinkWith = other.id;
    t.data.clinkGap = gap;
    t.data.clinkSeen = tick;
    if (wasGap === null || wasGap <= CLINK.touchM || gap > CLINK.touchM) continue;
    const closing = (wasGap - gap) * tickHz;
    if (closing < CLINK.leastMps) continue;
    const again = Math.round(CLINK.againSeconds * tickHz);
    if (typeof t.data.clinkTick === "number" && tick - t.data.clinkTick < again) continue;
    // Two in his two hands: one row, of the one whose id reads first.
    if (other.heldBy !== null && other.data.clinkTick === tick) continue;
    t.data.clinkTick = tick;
    if (other.heldBy !== null) other.data.clinkTick = tick;
    vesselGap(t, other);
    things.happened.push({
      what: "activity",
      cue: "glass.clink",
      id: t.id,
      at: clampInRoom([(onA[0] + onB[0]) / 2, (onA[1] + onB[1]) / 2, (onA[2] + onB[2]) / 2]),
      speed: sanitizeEventSpeed(closing),
      on: other.id,
    });
  }
  // A MAN'S SIP.
  for (const man of MEN) {
    const state = world.men?.[man];
    if (!state || state.action !== "sip" || state.cut === true) continue;
    const since = state.actionSince;
    if (!(tick >= since + (state.actionUntil - since) / 2)) continue;
    const g = list.find((x) => x?.kind === "glass" && x.owner === man && x.id === `glass.${man}`);
    // A scheduled sip cannot draw from a glass left on the floor.
    if (!g || g.where === "floor" || !isVessel(g) || g.data.manSip === since) continue;
    g.data.manSip = since;
    const before = num(g.data.fill);
    if (man === "Sal") {
      // His head and hand both read the fill as it stood at the start of their step.
      g.data.manSipBefore = before;
      g.data.manSipTick = tick;
    }
    g.data.fill = Math.max(0, before - MAN_SIP_L / litresOf(g.kind));
  }
};
