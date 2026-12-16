// A PEANUT ON A MAN: THE CALLER OF `peanutOnHead` (the sound builder, Dec 15, 2026). What it reads and what
// it writes stand at the head of src/sound/peanut.ts, which holds the sound's part; this file sees the hit.
import { men } from "../core/config";
import type { Ctx, SoundEvent, ThingHappening, Vec3, World } from "../core/world";
import { sounding } from "./log";
import { PEANUT_ON_HAIR, PEANUT_ON_SCALP, peanutOnHead } from "./peanut";

/** The numbers of a peanut on a man. */
export const PEANUT_ON_MAN = {
  /** The men whose body under the head is a leather jacket (sound/sounds.json, peanut.leather: "the man's jacket"; src/sound/plan.json). */
  leather: ["Vince", "Donnie"] as readonly string[],
  /** A peanut whose middle is this far under the head's underside is still on the head: half its own height and a hair, metres. */
  underHeadM: 0.01,
  /** One row of a kind in so many seconds: a peanut that rattles on a man is said once. */
  onceSeconds: 0.15,
};

export interface PeanutOnMan {
  man: string;
  at: Vec3;
  speed: number;
  /** "head": on his drawn head. "body": under it. */
  where: "head" | "body";
  /** Only for "head": has that head hair now. */
  hair: boolean;
  /** The row it is: peanut.head, peanut.leather or peanut.land. */
  id: string;
}

/** How far the drawn head reaches up and down from its middle, in metres: the turned ellipsoid's own height. */
const headReachUp = (q: readonly number[], half: readonly number[]): number => {
  const [x, y, z, w] = [q[0]!, q[1]!, q[2]!, q[3]!];
  // The second row of the turn's matrix: how much of each of the head's own axes points up.
  const ux = 2 * (x * y + w * z);
  const uy = 1 - 2 * (x * x + z * z);
  const uz = 2 * (y * z - w * x);
  return Math.hypot(half[0]! * ux, half[1]! * uy, half[2]! * uz);
};

/** Has this man's head hair now, by the shop's own rows; with no shop: as the night begins (Sal bald, the others not). */
export const hasHair = (world: Readonly<World>, man: string): boolean => {
  const hair = world.shop?.hair;
  if (man === "Sal") return hair ? !hair.salBald : false;
  if (man === "Vince") return hair ? !hair.vinceHairCut : true;
  if (man === "Donnie") return hair ? !hair.donnieMulletCut : true;
  return true;
};

/**
 * The peanuts that hit a man on this tick, by the table's rows. Pure: it reads the world and writes nothing.
 * A row with no speed, a thing that is no peanut and a name that is no man's are passed over.
 */
export const peanutsOnMen = (world: Readonly<World>, menNames: readonly string[]): PeanutOnMan[] => {
  const out: PeanutOnMan[] = [];
  const rows: readonly ThingHappening[] | undefined = world.things?.happened;
  if (!Array.isArray(rows) || !rows.length) return out;
  for (let i = 0; i < rows.length; i++) {
    const h = rows[i]!;
    if (h.what !== "hit" || !(h.speed > 0) || !menNames.includes(h.on)) continue;
    // The third throw is intercepted. It sounds at Vince's mouth, not his head.
    if (h.on === "Vince" && world.shop?.peanutReplies?.some(r => r.man === "Vince" && r.thing === h.id && r.tick === world.tick)) continue;
    const thing = world.things.list.find((t) => t && t.id === h.id);
    if (!thing || thing.kind !== "peanut") continue;
    const head = (world.men as Record<string, { headDrawn?: { p: Vec3; q: readonly number[]; halfM: Vec3 } } | undefined> | undefined)?.[h.on]?.headDrawn;
    const onHead = !!head && head.p.every(Number.isFinite) && h.at[1] >= head.p[1] - headReachUp(head.q, head.halfM) - PEANUT_ON_MAN.underHeadM;
    const hair = onHead ? hasHair(world, h.on) : false;
    const id = onHead ? (hair ? PEANUT_ON_HAIR : PEANUT_ON_SCALP) : PEANUT_ON_MAN.leather.includes(h.on) ? PEANUT_ON_HAIR : "peanut.land";
    out.push({ man: h.on, at: [h.at[0], h.at[1], h.at[2]], speed: h.speed, where: onHead ? "head" : "body", hair, id });
  }
  return out;
};

/** Does the log hold a play row of this sound on a tick after `tick - ticks`. Read from the end; the log is in tick order. */
const soundedWithin = (events: readonly SoundEvent[], id: string, tick: number, ticks: number, source?: string): boolean => {
  for (let i = events.length - 1; i >= 0; i--) {
    const e = events[i]!;
    if (e.tick <= tick - ticks) return false;
    if (e.id === id && e.action === "play" && e.tick <= tick && (source === undefined || e.source === source)) return true;
  }
  return false;
};

/** Called once a tick by the sound system, after the things and the shop have stepped. Returns the rows it wrote. */
export const stepPeanutsOnMen = (world: World, ctx: Ctx): SoundEvent[] => {
  const written: SoundEvent[] = [];
  const hits = peanutsOnMen(world, men(ctx.config) as string[]);
  if (!hits.length) return written;
  const hold = Math.round(PEANUT_ON_MAN.onceSeconds * ctx.clock.tickHz);
  for (const hit of hits) {
    if (hit.id === "peanut.land") {
      // Sal's body: the shop's own row of this tick, from his seat, is the sound where it stands.
      if (soundedWithin(world.sound.events, "peanut.land", world.tick, 1, hit.man)) continue;
      if (soundedWithin(world.sound.events, "peanut.land", world.tick, hold)) continue;
      const row = sounding(world, ctx, { id: "peanut.land", at: hit.at, speed: hit.speed });
      if (row) written.push(row);
      continue;
    }
    if (soundedWithin(world.sound.events, hit.id, world.tick, hold)) continue;
    const row = hit.where === "head" ? peanutOnHead(world, ctx, { man: hit.man, at: hit.at, hair: hit.hair, speed: hit.speed }) : sounding(world, ctx, { id: PEANUT_ON_HAIR, at: hit.at, speed: hit.speed });
    if (row) written.push(row);
  }
  return written;
};
