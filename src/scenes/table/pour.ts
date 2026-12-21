// THE POUR (the lead's B8051 and B8053, Dec 15, 2026): what a glass or a bottle loses by its lean (glass.ts,
// `stepLiquids`) leaves it through its mouth as a stream, and the stream fills the glass it falls into.
//
//   THE NECK. `stepLiquids` keeps its rule: a vessel's `data.fill` is at once the most its shape holds at its
//     lean, and a "spill" row says what went. What went is not on the felt on that tick: it stands behind the
//     mouth (`data.neck`, litres) and leaves no faster than the mouth lets it (`POUR.flowLps`). A vessel stood
//     up again takes back what has not left, up to what it holds at its new lean. So the player ends a pour by
//     standing the bottle up, and a bottle thrown level pours for seconds, not in one tick.
//   THE STREAM falls straight down from the lowest point of the mouth (`mouthPointOf`).
//   INTO A GLASS: the stream that comes down inside the mouth of a glass that stands or is held upright
//     (leaning no more than `POUR.takesTiltRad`, not broken) fills it, litre for litre. A glass that is full
//     takes no more: the rest runs over (`data.overAt` on the glass) and lands wet at the glass's foot.
//   WET: where a stream or what ran over lands on the felt, the rail, a side table, the crate or the floor, the
//     source says where and when (`data.wetX`, `wetY`, `wetZ`, `wetTick`) and how much since the landing began
//     (`wetL`).
//   THE WET PLACES STAY (the lead's B8072 and B8104): the vessel keeps up to `WET.spots` places it made wet
//     (`data.wet0X`, `wet0Y`, `wet0Z`, `wet0L`, `wet0T`, `wet0On`, and 1 to 3 the same), in the room: a place
//     does not move with the vessel or with a glass that stood on it. What lands within `WET.joinM` of a place
//     the vessel made wet, on the same ground, adds to it; a fifth place takes the oldest's. `wetSpotsOf` is
//     the one reading of them for the drawer, the room and the shop. Between hands, unseen places of an intact
//     vessel are wiped after the pour stops. A vessel taken out of the world takes its
//     places with it, except a broken vessel whose pieces were swept while an earlier pour was still in view.
//   THE ROWS (src/core/CONTRACT.md, "An action with a thing"): one `{what:"activity"}` a pour, on the tick
//     `POUR.saidAtL` litres have gone into one glass from a vessel in the player's hand: `pour.own` (the glass
//     is the player's or no man's) or `pour.for` (`on` the man whose glass it is); and one `pour.overfill` a
//     pour, on the tick that glass first runs over. A pour is over when the vessel has let nothing go for
//     `POUR.gapSeconds` or the stream goes into another glass.
//   AT THE PLAYER'S MOUTH: what leaves a vessel in his hand while its mouth is within `POUR.atMouthM` of his
//     own (`mouthOf`, peanut.ts) is drunk: nothing falls, nothing is wet. One row a visit to his mouth, on the
//     first tick drink goes in: `sip` (a glass), `drink.bottle` (the whiskey bottle), `beer.drink` (a beer),
//     `on` "You", `at` his mouth. A visit is over when the vessel's mouth has been away from his for
//     `POUR.visitSeconds` (`data.mouthTick`, kept by drinks.ts on every tick it is there); leant further
//     without leaving, it is the same sip. An empty vessel at his mouth says nothing.
//
// WHAT THIS DOES NOT DO: nothing is thrown on a man (the shop reads the "spill" rows for that, as before); a
// stream is stopped by nothing but a glass's mouth and the ground; a sealed beer (`data.sealed === true`) and
// a broken vessel (`data.broken === true`), both written by the table's first builder, lose and take nothing.
// Headset: UNKNOWN.
import type { Thing, ThingsSlice, Vec3, World } from "../../core/world";
import { hasKind, kindOf, qTurn, qUnit } from "./kinds";
import { hyp2, hyp3 } from "./hyp";
import { holdsLiquid, mostFillAt, tiltOf, tiltThatHolds } from "./glass";
import { clampInRoom, groundAt } from "./things";
import { mouthOf } from "./peanut";

export const POUR = {
  /** What each holds when `data.fill` is 1, litres. */
  litres: { glass: 0.24, whiskey_bottle: 0.75, beer_bottle: 0.355 } as Record<string, number>,
  /** The most that leaves through its mouth, litres a second. */
  flowLps: { glass: 0.3, whiskey_bottle: 0.06, beer_bottle: 0.05 } as Record<string, number>,
  /**
   * THE FLOW FOLLOWS THE LEAN (the lead's B8200, Dec 15, 2026: "Correct afterflow to match physical rotation, no
   * sharp cutoff except an upright bottle; a normal stop short of full must be possible"). A bottle's mouth is
   * small and on its axis: at the lean where it begins to lose (`tiltThatHolds`) the level is at the mouth's
   * lower lip and a thread leaves; the mouth is under the level, and the whole of `flowLps` leaves, when the
   * bottle leans this much further, radians. Between, the share is the root of the lean's share of that turn. So a bottle stood up pours less
   * and less as it turns and ends where it began; nothing is cut. A glass has no neck: not named here, it lets
   * `flowLps` go at once, as before. STATED: 0.2 rad is the turn over which the level of a whiskey bottle 0.42
   * full, read as a cylinder of the kind's size, crosses a mouth of 22 mm (about 87 to 98 degrees of lean; the
   * rule begins it at `tiltThatHolds`, where the cylinder's own rim is met).
   */
  riseRad: { whiskey_bottle: 0.2, beer_bottle: 0.2 } as Record<string, number>,
  /** The open mouth's radius, metres: where its stream begins, and for a glass what it takes a stream within. */
  mouthM: { glass: 0.033, whiskey_bottle: 0.011, beer_bottle: 0.009 } as Record<string, number>,
  /** A glass leaning no more than this takes a stream, radians. */
  takesTiltRad: 0.6,
  /** A mouth this far under a glass's rim still pours into it (the neck dipped in), metres. */
  dipM: 0.03,
  /** A pour is named when this much has gone into the glass, litres (one fluid ounce). */
  saidAtL: 0.03,
  /** A vessel that let nothing go for this long begins a new pour, seconds. */
  gapSeconds: 1,
  /** The mouth of a vessel in the player's hand this near his own: what leaves it is drunk, metres. */
  atMouthM: 0.09,
  /** Away from his mouth for this long: the next is a new sip, seconds. */
  visitSeconds: 0.5,
  /**
   * A SHORT POUR (the list's pour.short, "a short pour"): a pour by hand that put this much or more into a glass,
   * litres, and stopped for this long, seconds, before it was named (under `saidAtL`). It is said once, and the
   * pour is over: what goes in after is a new pour.
   */
  shortLeastL: 0.003,
  shortSeconds: 0.25,
} as const;
const CUE_AT_MOUTH: Record<string, string> = { glass: "sip", whiskey_bottle: "drink.bottle", beer_bottle: "beer.drink" };

export const WET = {
  /** A vessel keeps this many places it made wet. */
  spots: 4,
  /** What lands within this of a place the vessel made wet, on the same ground, adds to it, metres. */
  joinM: 0.06,
  /** A wet place is taken to lie this deep, metres: its radius is that of a round of its litres so deep, */
  depthM: 0.002,
  /** no less than this and no more than this, metres. */
  leastM: 0.012,
  mostM: 0.12,
} as const;
const WET_KEYS = [0, 1, 2, 3].map((k) => ({ x: `wet${k}X`, y: `wet${k}Y`, z: `wet${k}Z`, l: `wet${k}L`, t: `wet${k}T`, on: `wet${k}On` }));
/** How wide a wet place of so many litres is drawn and read, metres (its radius). */
export const wetRadiusOf = (litres: number): number => (litres > 0 ? Math.min(WET.mostM, Math.max(WET.leastM, Math.sqrt((litres * 0.001) / (Math.PI * WET.depthM)))) : 0);
type WetReader = (x: number, y: number, z: number, litres: number, tick: number, on: string, from: Thing, volumeKey: string) => void;
const visitWet = (t: Thing, each: WetReader): void => {
  for (const k of WET_KEYS) {
    const litres = t.data[k.l];
    if (typeof litres !== "number" || !(litres > 0)) continue;
    each(num(t.data[k.x]), num(t.data[k.y]), num(t.data[k.z]), litres, num(t.data[k.t]), String(t.data[k.on] ?? ""), t, k.l);
  }
};

/** Wipe only drawing slots. Keep the last landing and the pour's litre count for the other readers.
 * Wait for a whole quiet gap even if the stream has moved to another spot or into a glass. */
export const tidyIntactPours = (t: Thing, tick: number, tickHz: number, unseen: (x: number, y: number, z: number, radius: number) => boolean): void => {
  const quietBefore = tick - Math.round(POUR.gapSeconds * tickHz);
  if (typeof t.data.pourTick !== "number" || !(t.data.pourTick < quietBefore)) return;
  visitWet(t, (x, y, z, litres, last, _on, _from, volumeKey) => {
    if (last < quietBefore && unseen(x, y, z, wetRadiusOf(litres))) t.data[volumeKey] = 0;
  });
};

/** Can the broken vessel go away? Without a measured desktop picture, keep the cluster together.
 * With one, keep drawing any visible pours in their original slots and wipe the others separately. */
export const tidyBrokenPours = (t: Thing, separate: boolean, unseen: (x: number, y: number, z: number, radius: number) => boolean): boolean => {
  let remaining = false;
  visitWet(t, (x, y, z, litres, _tick, _on, _from, volumeKey) => {
    if (!unseen(x, y, z, wetRadiusOf(litres))) remaining = true;
    else if (separate) t.data[volumeKey] = 0;
  });
  if (remaining && !separate) return false;
  if (remaining) t.data.wetPending = true;
  else delete t.data.wetPending;
  return true;
};

/**
 * Every wet place there is, each given once: where (room space, on its ground), how many litres lie there, the
 * tick the last of it landed, the ground's name (things.ts, groundAt) and the vessel it came from. Nothing is made.
 */
export const wetSpotsOf = (things: ThingsSlice, each: WetReader): void => {
  for (const t of things.list) {
    if (!t?.data) continue;
    if (t.where === "away") {
      if (t.data.broken !== true || t.data.wetPending !== true) continue;
    } else if (typeof t.data.wet0L !== "number") continue;
    visitWet(t, each);
  }
};

const MEN = ["Sal", "Vince", "Donnie"] as const;
const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : 0);
/** Has it a place and a turn of numbers? A thing that has not neither pours nor takes drink (tests/table.resilience.test.ts). */
export const placed = (t: Thing): boolean => Array.isArray(t.p) && Array.isArray(t.q) && Number.isFinite(t.p[0] + t.p[1] + t.p[2]) && Number.isFinite(t.q[0] + t.q[1] + t.q[2] + t.q[3]);
export const litresOf = (kind: string): number => POUR.litres[kind] ?? 0.24;
/** Does it pour and take drink now? Not a sealed beer, not a broken vessel, not a thing put away. */
export const isOpen = (t: Thing): boolean => holdsLiquid(t) && t.where !== "away" && t.data.sealed !== true && t.data.broken !== true && placed(t);

/** What `stepLiquids` took from `t` by its lean (a share of its fill) stands behind its mouth. */
export const lostByLean = (t: Thing, share: number): void => {
  if (!(share > 0) || !hasKind(t.kind)) return;
  t.data.neck = num(t.data.neck) + share * litresOf(t.kind);
};

/** The lowest point of the vessel's mouth, room space: where its stream begins. */
export const mouthPointOf = (t: Thing, out: Vec3 = [0, 0, 0]): Vec3 => {
  const kind = kindOf(t.kind);
  const a = qTurn(qUnit(t.q), [0, 1, 0]);
  const half = kind.size[1] / 2;
  const r = POUR.mouthM[t.kind] ?? kind.size[0] / 2;
  // The way down in the plane of the mouth: the room's down less its part along the vessel's axis.
  let dx = a[0] * a[1];
  let dy = a[1] * a[1] - 1;
  let dz = a[2] * a[1];
  const n = hyp3(dx, dy, dz);
  if (n > 1e-6) {
    dx /= n;
    dy /= n;
    dz /= n;
  } else dx = dy = dz = 0;
  out[0] = t.p[0] + a[0] * half + dx * r;
  out[1] = t.p[1] + a[1] * half + dy * r;
  out[2] = t.p[2] + a[2] * half + dz * r;
  return out;
};

/** The middle of a glass's rim, room space. */
export const rimOf = (g: Thing, out: Vec3 = [0, 0, 0]): Vec3 => {
  const a = qTurn(qUnit(g.q), [0, 1, 0]);
  const half = kindOf(g.kind).size[1] / 2;
  out[0] = g.p[0] + a[0] * half;
  out[1] = g.p[1] + a[1] * half;
  out[2] = g.p[2] + a[2] * half;
  return out;
};

const rimAt: Vec3 = [0, 0, 0];
/** The glass a stream from `m` falls into: the one with the highest rim under it whose mouth it comes down inside; or null. */
export const glassUnder = (list: readonly Thing[], from: Thing, m: Readonly<Vec3>): Thing | null => {
  let best: Thing | null = null;
  let bestY = -Infinity;
  for (const g of list) {
    if (!g || g === from || g.kind !== "glass" || !isOpen(g) || g.where === "man") continue;
    if (hyp2(g.p[0] - m[0], g.p[2] - m[2]) > 0.2) continue;
    if (tiltOf(g) > POUR.takesTiltRad) continue;
    rimOf(g, rimAt);
    if (m[1] < rimAt[1] - POUR.dipM || rimAt[1] <= bestY) continue;
    if (hyp2(rimAt[0] - m[0], rimAt[2] - m[2]) > POUR.mouthM.glass!) continue;
    best = g;
    bestY = rimAt[1];
  }
  return best;
};

/** Whose glass it is, as a row's `on`: the man, "You" for the player's, the thing's id for a glass of no one. */
/** The glass of that id that stands open, or null. */
const glassOf = (list: readonly Thing[], id: unknown): Thing | null => {
  if (typeof id !== "string" || id === "") return null;
  for (const g of list) if (g && g.id === id) return g.kind === "glass" && g.where !== "away" && placed(g) ? g : null;
  return null;
};
export const glassOn = (g: Thing): string => (g.owner === null || g.owner === undefined ? g.id : g.owner);
const isMan = (name: string): boolean => (MEN as readonly string[]).includes(name);

const mouthAt: Vec3 = [0, 0, 0];
/** Where the source's drink lands wet: said on the source. */
const landsWet = (from: Thing, x: number, z: number, litres: number, tick: number, gapTicks: number): void => {
  const ground = groundAt(x, z);
  const fresh = tick - num(from.data.wetTick) > gapTicks || typeof from.data.wetTick !== "number";
  from.data.wetX = x;
  from.data.wetY = ground.y;
  from.data.wetZ = z;
  from.data.wetL = (fresh ? 0 : num(from.data.wetL)) + litres;
  from.data.wetTick = tick;
  from.data.wetOn = ground.name;
  // The place that stays: one the vessel made wet near here on the same ground, or a free one, or the oldest's.
  let at = WET_KEYS[0]!;
  let joins = false;
  let oldest = Infinity;
  for (const k of WET_KEYS) {
    const has = num(from.data[k.l]);
    if (has > 0 && from.data[k.on] === ground.name && hyp2(num(from.data[k.x]) - x, num(from.data[k.z]) - z) <= WET.joinM) {
      at = k;
      joins = true;
      break;
    }
    const since = has > 0 ? num(from.data[k.t]) : -Infinity;
    if (since < oldest) {
      oldest = since;
      at = k;
    }
  }
  if (!joins) {
    from.data[at.x] = x;
    from.data[at.y] = ground.y;
    from.data[at.z] = z;
    from.data[at.on] = ground.name;
    from.data[at.l] = 0;
  }
  from.data[at.l] = num(from.data[at.l]) + litres;
  from.data[at.t] = tick;
};

// The shop asks after the table steps. On the first tick stepBought sets
// the bottle away, Vince's row still says away:false; the shop confirms it
// later that tick. Freeze the neck in place, not a second copy of the drink.
function keptBottle(t: Thing, neck: number, tick: number, world?: Readonly<World>): boolean {
  const shop = world?.shop, { id, data } = t;
  const item = t.kind === "beer_bottle" ? "beer" : t.kind === "whiskey_bottle" ? "whiskey_bottle" : null;
  if (!item || t.where !== "away" || t.heldBy !== null || t.owner !== "You" ||
      data.bought !== id || data.item !== item || !/^bought\.[1-9]\d*$/.test(id) ||
      data.broken || data.sealed || data.path || !placed(t) ||
      typeof data.fill !== "number" || !Number.isFinite(data.fill) || data.fill < 0 || data.fill > 1 ||
      !Number.isFinite(neck) || neck > (1 - data.fill) * litresOf(t.kind) + 1e-12 ||
      !Number.isSafeInteger(tick) || !shop || !Array.isArray(shop.kept) || !Array.isArray(shop.bought)) return false;
  const rows = shop.kept.filter(k => k?.id === id), k = rows[0];
  const orders = shop.bought.filter(b => b?.uid === id), order = orders[0];
  if (rows.length !== 1 || !k || k.man !== "Vince" || !Number.isSafeInteger(k.since) || k.since >= tick ||
      (k.dueAt !== undefined && (!Number.isSafeInteger(k.dueAt) || k.dueAt < k.since)) ||
      orders.length !== 1 || !order || order.item !== item || !Number.isSafeInteger(order.tick) ||
      order.tick < 0 || order.tick > k.since) return false;
  return k.away === true || (k.away === false && k.since === tick - 1 &&
    Array.isArray(shop.taken) && shop.taken.includes(id));
}

/** One tick of every vessel with drink behind its mouth. The world supplies the player's head and Vince's custody. */
export const stepPours = (things: ThingsSlice, tick: number, tickHz: number, world?: Readonly<World>): void => {
  const gapTicks = Math.round(POUR.gapSeconds * tickHz);
  const visitTicks = Math.round(POUR.visitSeconds * tickHz);
  const shortTicks = Math.round(POUR.shortSeconds * tickHz);
  let his: Vec3 | null = null;
  for (const t of things.list) {
    // A SHORT POUR: by hand, into a glass, stopped before it was named.
    if (t?.data?.pourSaid === false && t.data.pourHand === true && typeof t.data.pourInTick === "number" && tick - t.data.pourInTick >= shortTicks) {
      // (a pour that ran the glass over is no short pour: it was said as "pour.overfill")
      const g = num(t.data.pourL) >= POUR.shortLeastL && t.data.overSaid !== true ? glassOf(things.list, t.data.pourTo) : null;
      t.data.pourSaid = true;
      t.data.pourTo = "";
      if (g) things.happened.push({ what: "activity", cue: "pour.short", id: t.id, at: clampInRoom(rimOf(g)), speed: POUR.flowLps[t.kind] ?? 0.3, on: glassOn(g) });
    }
    const had = t?.data?.neck;
    if (typeof had !== "number" || !(had > 0)) continue;
    if (!isOpen(t)) {
      if (!keptBottle(t, had, tick, world)) t.data.neck = 0;
      continue;
    }
    const size = litresOf(t.kind);
    // Stood up again: what has not left goes back, up to what the vessel holds at this lean.
    const whole = num(t.data.fill) + had / size;
    const holds = Math.min(whole, mostFillAt(t, tiltOf(t)));
    if (holds > num(t.data.fill)) t.data.fill = holds;
    let neck = (whole - num(t.data.fill)) * size;
    if (!(neck > 1e-12)) {
      t.data.neck = 0;
      continue;
    }
    const rise = POUR.riseRad[t.kind];
    const lean = rise === undefined ? 1 : (tiltOf(t) - tiltThatHolds(t, whole)) / rise;
    // (the root: what leaves under a head goes as the head's root, so a bottle held still ends in a counted time)
    const flow = (POUR.flowLps[t.kind] ?? 0.3) * (lean >= 1 ? 1 : lean > 0 ? Math.sqrt(lean) : 0);
    const out = Math.min(neck, flow / tickHz);
    if (!(out > 0)) {
      t.data.neck = neck;
      continue;
    }
    neck -= out;
    t.data.neck = neck > 1e-12 ? neck : 0;
    t.data.pourTick = tick;
    mouthPointOf(t, mouthAt);
    if (world && t.heldBy !== null) {
      his ??= mouthOf(world);
      if (his.every(Number.isFinite) && hyp3(mouthAt[0] - his[0], mouthAt[1] - his[1], mouthAt[2] - his[2]) <= POUR.atMouthM) {
        // The same visit while its mouth has not been away from his for the visit's gap (drinks.ts keeps `mouthTick`
        // on every tick it is there, and names the visit by its first tick, `mouthSince`). The row is said once a
        // visit, on the first tick drink leaves in it: a glass brought to his mouth and tipped a while later (the
        // mouse's F, then T) is a sip each time it is brought, not only the first time of the night.
        if (typeof t.data.mouthTick !== "number" || tick - t.data.mouthTick > visitTicks) t.data.mouthSince = tick;
        const fresh = t.data.sipSince !== t.data.mouthSince;
        t.data.sipSince = t.data.mouthSince;
        t.data.sipL = (fresh ? 0 : num(t.data.sipL)) + out;
        t.data.sipTick = tick;
        t.data.mouthTick = tick;
        if (fresh) things.happened.push({ what: "activity", cue: CUE_AT_MOUTH[t.kind] ?? "sip", id: t.id, at: clampInRoom(his), speed: out * tickHz, on: "You" });
        continue;
      }
    }
    const g = glassUnder(things.list, t, mouthAt);
    if (g === null) {
      landsWet(t, mouthAt[0], mouthAt[2], out, tick, gapTicks);
      continue;
    }
    // A new pour: another glass, or nothing has gone into one for the gap.
    if (t.data.pourTo !== g.id || tick - num(t.data.pourInTick) > gapTicks) {
      t.data.pourTo = g.id;
      t.data.pourL = 0;
      t.data.pourSaid = false;
      t.data.overSaid = false;
    }
    t.data.pourInTick = tick;
    const glassSize = litresOf(g.kind);
    const was = num(g.data.fill);
    const room = Math.max(0, (1 - was) * glassSize);
    const into = Math.min(out, room);
    if (into > 0) {
      // What the glass now holds is named by what filled an empty one.
      if (was <= 0.02) g.data.drink = t.kind === "beer_bottle" ? "beer" : t.kind === "glass" ? String(t.data.drink ?? "whiskey") : "whiskey";
      g.data.fill = Math.min(1, was + into / glassSize);
      t.data.pourL = num(t.data.pourL) + into;
    }
    const byHand = t.heldBy !== null;
    t.data.pourHand = byHand;
    const on = glassOn(g);
    const speed = flow;
    if (byHand && t.data.pourSaid !== true && num(t.data.pourL) >= POUR.saidAtL) {
      t.data.pourSaid = true;
      things.happened.push({ what: "activity", cue: isMan(on) ? "pour.for" : "pour.own", id: t.id, at: clampInRoom(rimOf(g)), speed, on });
    }
    const over = out - into;
    if (over > 1e-12) {
      g.data.overAt = tick;
      landsWet(t, g.p[0], g.p[2], over, tick, gapTicks);
      if (byHand && t.data.overSaid !== true) {
        t.data.overSaid = true;
        things.happened.push({ what: "activity", cue: "pour.overfill", id: t.id, at: clampInRoom(rimOf(g)), speed, on });
      }
    }
  }
};
