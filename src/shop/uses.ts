// WHAT A USED THING SHOWS (kit/13-SHOP.md, section 5): the lighter's flame, the hairspray's mist and its soft ball
// of fire through the flame, the camera's flash, the firecrackers going off where they lie, the extinguisher's
// white blast and the cloud it leaves, the bottle rocket's fire while it climbs, its pop and its smoke. Nothing here draws: this file says, from the world and the tick alone,
// which flat pieces there are, where, how wide and how thin; src/shop/uses3d.ts puts them in the room.
//
// READ FROM THE WORLD ALONE, as the card and the flare are (a take is played back by another night's systems,
// whose own engine never saw the take's presses):
//   world.shop.lighterLit, world.shop.blast, world.shop.flashTick   the shop's own rows (src/shop/engine.ts);
//   world.shop.burningStrings   remaining counts and positions when each fuse caught; older takes use sound rows.
//   world.shop.sprayStream      the active nozzle and its start, even after a minute of uninterrupted spray.
//   world.shop.rocket    the shop's word of a launched rocket (src/shop/rocket.ts): its fire, pop and smoke are laid
//                        on the path that word gives, on the ticks it gives;
//   world.sound.events   the night's sound rows: the shop asks for `spray.burst`, `spray.stream` (a loop under one
//                        key, with its stop row), `fire.ball`, `crackers.string`, `crackers.single` and
//                        `rocket.launch` on the tick of the use (src/shop/items.ts), each with the place of its
//                        thing then; the tick of such a row is the tick the use began;
//   world.things.list    where the thing is NOW: every piece starts from the thing's own pose (ruling B357), at the
//                        working end of its kind (src/shop/things.ts, WORKING_END).
// Every number is counted from ticks; nothing here reads a clock. One tick and one world give the same pieces.
//
// NOT HERE (said, not hidden): no light falls on the room, the men or the hands from any of these (the flare's
// light is the world light's; these are small or short); frost, soot and wet on a man and his hair are his own
// model's (world.shop.marks, world.shop.hair); the room draws the blast's frost on things (world.shop.propFrost).
// Nothing jumps when the string goes off and the rocket knocks into nothing (the table is the one writer
// of world.things). The cloud of the
// extinguisher hangs before the horn where the extinguisher is NOW: the world keeps no place of the blast, so a
// tank carried off within the three seconds takes its thinning cloud along.
import { config, type ShowcaseConfig } from "../core/config";
import type { SoundEvent, Thing, Vec3, World } from "../core/world";
import { BLAST_CLOUD_CLEAR_SECONDS, hash01 } from "./flare";
import { printsOutOf } from "./printout";
import { ROCKET_FLIGHT, rocketPoseAt, shopRocketOf, type ShopRocket } from "./rocket";
import { SPRAY_BURST_SECONDS, SPRAY_EMIT_SECONDS, STREAM, STREAM_WIDE_M } from "./stream";
import { axisOfThing, inTheRoom, litLighterOf, pointOfThing, WORKING_END, workingEnd } from "./things";
export { litLighterOf };

/**
 * THE COLOURS OF THE FIRES ARE LINEAR NUMBERS, as the drawn shape takes them (the flare gives its own through
 * THREE.Color, which makes them linear). Until Dec 15, 2026 the fires here were written as screen numbers and read
 * pale: an orange of 1, 0.5, 0.1 is drawn as a cream. An orange is 1, 0.2, 0.02 here.
 * One flat piece, as src/shop/pieces3d.ts takes it: `picture` 0 the soft spot, 1 the lumpy one; `adds` its light or
 * covers; `notForLens` true for a piece the camera's own lens does not draw (its flash). */
export type PutPiece = (name: string, x: number, y: number, z: number, size: number, alpha: number, r: number, g: number, b: number, picture: 0 | 1, adds: boolean, notForLens?: boolean) => void;

/** The seconds and sizes of what is shown. Each is a number of this builder's (Dec 15, 2026), the lead's to move. */
export const USES_LOOK = {
  /** The lighter's flame: how high it stands over the wick, how wide, and how much it wavers. */
  flameHighM: 0.03,
  flameWideM: 0.02,
  flameWaver: 0.14,
  flameGlowM: 0.2,
  flameGlowAlpha: 0.1,
  /** One burst of spray: how long its mist is seen, how far it reaches, how wide it ends. */
  burstSeconds: SPRAY_BURST_SECONDS,
  // (the reach and the width at its end are the rule's own: src/shop/stream.ts, the lead's B8380. Before it the mist
  // went 0.34 m and ended 0.15 wide, and the man was the one the can was near.)
  sprayReachM: STREAM.hairspray.rangeM,
  sprayWideM: STREAM_WIDE_M.hairspray,
  sprayPuffs: 8,
  sprayAlpha: 0.32,
  /** The ball of fire: "a short soft ball of fire". Its fire, then the smoke it leaves. */
  fireSeconds: 0.7,
  fireSmokeSeconds: 1.6,
  fireReachM: 0.3,
  fireWideM: 0.42,
  fireLobes: 6,
  /** The camera's flash: its white, then what is left in the eye. */
  flashSeconds: 0.08,
  flashAfterSeconds: 0.3,
  flashWideM: 1.7,
  flashCoreM: 0.3,
  /** The string of firecrackers: how many go off, over how long; one pop's light and its puff. */
  stringPops: 14,
  stringSeconds: 1.7,
  popSeconds: 0.09,
  popWideM: 0.11,
  popPuffSeconds: 1.1,
  popPuffWideM: 0.12,
  /** The extinguisher's blast: the puffs on their way out, how far, how wide; and the cloud that hangs after. */
  blastPuffs: 14,
  blastPuffSeconds: 0.55,
  // (the blast's reach and width are the rule's too; the cloud hangs where it hung, about cloudReachM out)
  blastReachM: STREAM.extinguisher.rangeM,
  blastWideM: STREAM_WIDE_M.extinguisher,
  cloudReachM: 1.1,
  blastAlpha: 0.5,
  cloudSheets: 5,
  cloudWideM: 0.7,
  cloudAlpha: 0.34,
  /**
   * The bottle rocket: its fire behind it while it climbs to the pop (how long the fire is, how wide), the puffs
   * of smoke it leaves on its way (one every so many seconds, each seen so long), and the pop at the top of its
   * path: its light, then the puff that hangs there.
   */
  rocketFireM: 0.16,
  rocketFireWideM: 0.075,
  rocketGlowM: 0.5,
  rocketGlowAlpha: 0.34,
  rocketTrailPuffs: 6,
  rocketTrailEverySeconds: 0.08,
  rocketTrailWideM: 0.15,
  rocketPopSeconds: 0.12,
  rocketPopWideM: 0.3,
  rocketPopPuffSeconds: 1.5,
  rocketPopPuffWideM: 0.3,
} as const;

/** One of every use at once, with both horns squeezed. The shape also allows for overlapping strings and clouds. */
export const USES_MOST_PIECES = 5 + USES_LOOK.sprayPuffs + (USES_LOOK.fireLobes + 3) + 3 + 2 * USES_LOOK.stringPops + 4 + 2 * (USES_LOOK.blastPuffs + USES_LOOK.cloudSheets) + (4 + USES_LOOK.rocketTrailPuffs) + 8;

/** How far back in the night's sound rows a use is looked for: the longest of what is shown, and a held stream. */
export const USES_LOOK_BACK_SECONDS = 60;

const finite3 = (p: unknown): p is Vec3 => Array.isArray(p) && p.length >= 3 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * The thing of a kind a use is shown at: the one a hand of the player holds; else the one nearest to where the
 * use's sound row was asked for (`near`); else the first in the room. Null when none is in the room.
 */
export const thingOfUse = (world: Readonly<World>, kind: string, near: Vec3 | null): Thing | null => {
  const list = Array.isArray(world.things?.list) ? world.things.list : [];
  let best: Thing | null = null;
  let bestD = Infinity;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!inTheRoom(t) || t.kind !== kind) continue;
    if (t.heldBy === "left" || t.heldBy === "right") return t;
    const d = near && finite3(near) ? Math.hypot(t.p[0] - near[0], t.p[1] - near[1], t.p[2] - near[2]) : best === null ? 0 : Infinity;
    if (best === null || d < bestD) {
      best = t;
      bestD = d;
    }
  }
  return best;
};

// A named use never falls back to an unrelated spare, even if its owner is gone.
// Unnamed, recorded gags keep their original placement.
const deviceOf = (world: Readonly<World>, kind: "camera" | "extinguisher", id: string | undefined) =>
  id === undefined ? thingOfUse(world, kind, null) :
    world.things?.list?.find(t => inTheRoom(t) && t.id === id && t.kind === kind && t.data?.bought === id &&
      !t.data.broken && t.where !== "shards" && !world.shop.gone?.includes(id)) ?? null;

const sprayCan = (world: Readonly<World>, row: SoundEvent | null, owner?: string | null): Thing | null => {
  const id = owner ?? (row?.source?.startsWith("thing:") ? row.source.slice(6) : null);
  if (id === null) return thingOfUse(world, "hairspray", row?.at ?? null);
  return world.things?.list?.find(t => inTheRoom(t) && t.id === id && t.kind === "hairspray" && !t.data?.broken) ?? null;
};

/** Where the lighter's flame stands (the top of the wick of the lit lighter), or null when no flame is up. */
export const flameAtOf = (world: Readonly<World>): Vec3 | null => {
  const t = litLighterOf(world);
  const end = t ? workingEnd(t) : null;
  return end ? end.at : null;
};

interface Found {
  burst: SoundEvent | null;
  streamSince: SoundEvent | null;
  fire: SoundEvent | null;
  string: SoundEvent | null;
  single: SoundEvent | null;
}
const found: Found = { burst: null, streamSince: null, fire: null, string: null, single: null };

/** The newest row of each use in the night's sound rows, no older than USES_LOOK_BACK_SECONDS. */
const lookBack = (world: Readonly<World>, now: number, hz: number): Found => {
  found.burst = found.streamSince = found.fire = found.string = found.single = null;
  const rows = Array.isArray(world.sound?.events) ? world.sound.events : [];
  const oldest = now - USES_LOOK_BACK_SECONDS * hz;
  let streamSeen = false;
  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i];
    if (!row || !(row.tick >= oldest)) break;
    if (row.tick > now) continue;
    switch (row.id) {
      case "spray.burst":
        // A stopped stream has already consumed its opening burst. Do not resurrect that burst on release.
        if (row.action === "play" && !streamSeen && !found.burst) found.burst = row;
        break;
      case "spray.stream":
        if (!streamSeen) {
          streamSeen = true;
          if (row.action === "play") found.streamSince = row;
        }
        break;
      case "fire.ball":
        if (row.action === "play" && !found.fire) found.fire = row;
        break;
      case "crackers.string":
        if (row.action === "play" && !found.string) found.string = row;
        break;
      case "crackers.single":
        if (row.action === "play" && !found.single) found.single = row;
        break;
      default:
        break;
    }
  }
  // A crossing during the opening puff consumes that can's burst before a
  // loop can start. Never fall back to an older burst from another can.
  if (found.burst?.source?.startsWith("thing:") && found.fire?.source === found.burst.source &&
      found.fire.tick >= found.burst.tick) found.burst = null;
  return found;
};

/** What `usePieces` counted last: for the tools and the tests. */
export interface UsesShown {
  flame: boolean;
  spray: boolean;
  fire: number;
  flash: number;
  pops: number;
  blast: boolean;
  cloud: number;
  /** The rocket: 1 while its fire burns, the pop's light as it falls from 1 to 0 after, else 0. */
  rocket: number;
}
const shown: UsesShown = { flame: false, spray: false, fire: 0, flash: 0, pops: 0, blast: false, cloud: 0, rocket: 0 };

/** The tick of the rocket's pop, at the top of its path (src/shop/rocket.ts, ROCKET_FLIGHT.popSeconds), never past its flight's end. */
export const rocketPopTick = (r: Readonly<ShopRocket>, hz: number): number => Math.min(r.until, r.since + Math.round(ROCKET_FLIGHT.popSeconds * hz));

/** Where the rocket's motor burns on `tick` and which way its fire goes, by the shop's word alone. */
export const rocketFireAt = (r: Readonly<ShopRocket>, tick: number): { at: Vec3; toward: Vec3 } => {
  const pose = rocketPoseAt(r as ShopRocket, tick);
  const as = { kind: "bottle_rocket", p: pose.p, q: pose.q } as unknown as Thing;
  return { at: pointOfThing(as, WORKING_END.bottle_rocket.at), toward: axisOfThing(as, WORKING_END.bottle_rocket.toward) };
};

/** The tick each cracker of a string goes off, counted from the string's own tick: uneven, as a string is. */
export const stringPopTick = (stringTick: number, i: number, hz: number): number => {
  const each = (USES_LOOK.stringSeconds * hz) / USES_LOOK.stringPops;
  return stringTick + Math.round(hz * 0.25 + i * each + (hash01(i + 3, stringTick) - 0.5) * each * 0.8);
};

/**
 * Every piece of this tick, handed to `put` in the order it is drawn. `now` is the world's tick plus the frame's
 * shutter. Gives back what it counted (one record, written anew on every call).
 */
export const usePieces = (world: Readonly<World>, now: number, put: PutPiece, c: ShowcaseConfig = config): UsesShown => {
  const hz = c.clock.tickHz;
  const L = USES_LOOK;
  shown.flame = shown.spray = shown.blast = false;
  shown.fire = shown.flash = shown.pops = shown.cloud = shown.rocket = 0;
  if (!world || !world.shop || !Number.isFinite(now)) return shown;
  const lamp = clamp01(Number(world.room?.lamp?.level ?? 1));
  const grey = 0.3 + 0.7 * lamp;
  const step = Math.floor(now / 3);

  // ---- the lighter's flame ----
  const flameAt = flameAtOf(world);
  if (flameAt) {
    shown.flame = true;
    const w = 1 + L.flameWaver * (hash01(step, 11) - 0.5) * 2;
    const lean = (hash01(step, 23) - 0.5) * 0.004;
    const [x, y, z] = flameAt;
    const h = L.flameHighM * w;
    put("shop.lighter.glow", x, y + h * 0.5, z, L.flameGlowM, L.flameGlowAlpha * w, 1, 0.3, 0.06, 0, true);
    put("shop.lighter.flame.root", x, y + h * 0.12, z, L.flameWideM * 0.55, 0.7, 0.1, 0.2, 1, 0, true);
    put("shop.lighter.flame.outer", x + lean * 0.5, y + h * 0.42, z, L.flameWideM, 0.9, 1, 0.2, 0.02, 0, true);
    put("shop.lighter.flame.inner", x + lean * 0.5, y + h * 0.36, z, L.flameWideM * 0.62, 0.95, 1, 0.7, 0.3, 0, true);
    put("shop.lighter.flame.tip", x + lean, y + h * 0.8, z, L.flameWideM * 0.6, 0.6, 1, 0.15, 0.01, 0, true);
  }

  const rows = lookBack(world, now, hz);

  // ---- the hairspray's mist: one burst, or the stream while the nozzle is held down ----
  const burstAge = rows.burst ? (now - rows.burst.tick) / hz : Infinity;
  const live = world.shop.sprayStream && world.shop.sprayStream.since <= now ? world.shop.sprayStream : null;
  const streaming = live !== null || rows.streamSince !== null;
  if (streaming || burstAge < L.burstSeconds) {
    const row = streaming ? rows.streamSince : rows.burst;
    const can = sprayCan(world, row, live?.thing);
    const end = can ? workingEnd(can) : null;
    if (end) {
      const since = (now - (live?.since ?? row!.tick)) / hz +
        (live?.thing ? Math.round(hz * SPRAY_EMIT_SECONDS) / hz : 0);
      const life = 0.4;
      for (let i = 0; i < L.sprayPuffs; i++) {
        const offset = (i / L.sprayPuffs) * life;
        const round = Math.floor((since - offset) / life);
        if (round < 0) continue;
        const born = offset + round * life;
        // A burst sends mist out for a third of its time; what is out then drifts on and thins.
        if (!streaming && born > SPRAY_EMIT_SECONDS) continue;
        const u = (since - born) / life;
        if (u < 0 || u >= 1) continue;
        const far = L.sprayReachM * (1 - (1 - u) * (1 - u));
        const out = (hash01(i + 31, round) - 0.5) * 0.3 * far;
        const up = (hash01(i + 47, round) - 0.5) * 0.3 * far - 0.04 * u * u;
        shown.spray = true;
        put(
          `shop.hairspray.mist.${i}`,
          end.at[0] + end.toward[0] * far + end.toward[2] * out,
          end.at[1] + end.toward[1] * far + up,
          end.at[2] + end.toward[2] * far - end.toward[0] * out,
          0.012 + (L.sprayWideM - 0.012) * u,
          L.sprayAlpha * (1 - u) * (0.6 + 0.4 * u),
          0.86 * grey,
          0.89 * grey,
          0.92 * grey,
          1,
          false,
        );
      }
    }
  }

  // ---- the ball of fire: the spray through the flame ----
  if (rows.fire) {
    const age = (now - rows.fire.tick) / hz;
    if (age >= 0 && age < L.fireSmokeSeconds) {
      const can = sprayCan(world, rows.fire);
      const end = can ? workingEnd(can) : null;
      // It starts at the flame it was sprayed through when that flame is still up, else at the nozzle.
      const from = flameAtOf(world) ?? (end ? end.at : finite3(rows.fire.at) ? rows.fire.at : null);
      const toward: Vec3 = end ? end.toward : [0, 0, -1];
      if (from) {
        const u = clamp01(age / L.fireSeconds);
        const grow = 1 - (1 - u) * (1 - u);
        const cx = from[0] + toward[0] * L.fireReachM * grow;
        const cy = from[1] + toward[1] * L.fireReachM * grow + 0.1 * u * u;
        const cz = from[2] + toward[2] * L.fireReachM * grow;
        const wide = L.fireWideM * (0.25 + 0.75 * grow);
        if (age < L.fireSeconds) {
          // Whole for most of its time, then quickly out.
          const burn = 1 - u * u * u;
          shown.fire = burn;
          put("shop.hairspray.fire.glow", cx, cy, cz, wide * 2.2, 0.3 * burn, 1, 0.18, 0.02, 0, true);
          for (let i = 0; i < L.fireLobes; i++) {
            const a = hash01(i + 5, rows.fire.tick) * Math.PI * 2 + age * 2.2 * (hash01(i, 71) - 0.5);
            const r = wide * 0.3 * hash01(i + 19, rows.fire.tick);
            put(`shop.hairspray.fire.lobe.${i}`, cx + Math.cos(a) * r * toward[2] , cy + Math.sin(a) * r, cz - Math.cos(a) * r * toward[0], wide * (0.5 + 0.3 * hash01(i + 9, rows.fire.tick)), 0.75 * burn, 1, 0.14 + 0.16 * hash01(i, 3), 0.015, 1, true);
          }
          put("shop.hairspray.fire.core", cx, cy, cz, wide * 0.55, burn, 1, 0.75, 0.35, 0, true);
        }
        // The smoke it leaves: it rises and thins. Nothing catches fire.
        const s = clamp01((age - L.fireSeconds * 0.45) / (L.fireSmokeSeconds - L.fireSeconds * 0.45));
        if (age > L.fireSeconds * 0.45) put("shop.hairspray.fire.smoke", cx, cy + 0.22 * s, cz, wide * (0.8 + 0.7 * s), 0.38 * (1 - s) * Math.min(1, s * 6), 0.16 * grey, 0.15 * grey, 0.14 * grey, 1, false);
      }
    }
  }

  // ---- the camera's flash ----
  const flashTick = world.shop.flashTick;
  if (typeof flashTick === "number" && Number.isFinite(flashTick)) {
    const age = (now - flashTick) / hz;
    if (age >= 0 && age < L.flashSeconds + L.flashAfterSeconds) {
      // The paper stays in the slot longer than the afterflash. A blocked shutter makes no new row.
      const cam = deviceOf(world, "camera", printsOutOf(world).find(row => row.since === flashTick)?.from);
      const end = cam ? workingEnd(cam) : null;
      if (end) {
        const level = age < L.flashSeconds ? 1 : Math.pow(1 - (age - L.flashSeconds) / L.flashAfterSeconds, 2) * 0.35;
        shown.flash = level;
        // Seen by the eye; not in the camera's own picture (the last `true`: src/shop/pieces3d.ts, LENS_DRAW).
        put("shop.camera.flash.room", end.at[0] + end.toward[0] * 0.25, end.at[1] + end.toward[1] * 0.25, end.at[2] + end.toward[2] * 0.25, L.flashWideM, 0.42 * level, 1, 0.98, 0.94, 0, true, true);
        put("shop.camera.flash.core", end.at[0], end.at[1], end.at[2], L.flashCoreM, level, 1, 1, 1, 0, true, true);
        put("shop.camera.flash.window", end.at[0], end.at[1], end.at[2], 0.05, Math.min(1, level * 3), 1, 1, 1, 0, true, true);
      }
    }
  }

  // ---- the firecrackers: the string where it lies, one cracker where it is ----
  const pop = (name: string, x: number, y: number, z: number, age: number, seed: number): void => {
    if (age < 0 || age >= L.popPuffSeconds) return;
    if (age < L.popSeconds) {
      const v = 1 - age / L.popSeconds;
      shown.pops += 1;
      put(`${name}.light`, x, y + 0.01, z, L.popWideM * (0.7 + 0.6 * hash01(seed, 5)), 0.6 + 0.4 * v, 1, 0.75, 0.35, 0, true);
      put(`${name}.glow`, x, y + 0.01, z, L.popWideM * 3, 0.22 * v, 1, 0.3, 0.05, 0, true);
    }
    const s = age / L.popPuffSeconds;
    put(`${name}.puff`, x + (hash01(seed, 13) - 0.5) * 0.03, y + 0.02 + 0.16 * s, z + (hash01(seed, 17) - 0.5) * 0.03, 0.03 + L.popPuffWideM * s, 0.3 * (1 - s) * Math.min(1, s * 8), 0.72 * grey, 0.7 * grey, 0.68 * grey, 1, false);
  };
  const drawString = (since: number, count: number, at: Vec3, along: Vec3): void => {
    if (now < since || now - since >= (L.stringSeconds + L.popPuffSeconds + 1) * hz) return;
    for (let i = 0; i < count && i < L.stringPops; i++) {
      const t = stringPopTick(since, i, hz);
      // Each pull leaves one fewer place on the string, not a full row of more widely spaced flashes.
      const k = (i / (L.stringPops - 1) - 0.5) * 0.13;
      const off = (hash01(i + 41, since) - 0.5) * 0.03;
      pop(`shop.firecrackers.pop.${i}`, at[0] + along[0] * k + along[2] * off, at[1] + along[1] * k, at[2] + along[2] * k - along[0] * off, (now - t) / hz, i + since);
    }
  };
  const burning = world.shop.burningStrings;
  if (burning !== undefined) {
    for (const s of burning) drawString(s.since, s.count, s.at, s.along);
  } else if (rows.string) {
    // Pre-count captures have only a sound row. Never play that row a second time over a live string.
    const lies = thingOfUse(world, "firecrackers", rows.string.at ?? null);
    const at: Vec3 | null = lies ? lies.p : finite3(rows.string.at) ? rows.string.at : null;
    if (at) drawString(rows.string.tick, L.stringPops, at, (lies && workingEnd(lies)?.toward) ?? [0, 0, 1]);
  }
  if (rows.single) {
    // One cracker goes off where the row was asked for: at the man it was thrown at, a hand over the table's top; or
    // (a row asked for from the cracker itself, its source the cracker's kind) where the cracker came down.
    const at = finite3(rows.single.at) ? rows.single.at : null;
    const whereItLay = rows.single.source === "firecracker";
    if (at && whereItLay) pop("shop.firecracker.pop", at[0], at[1], at[2], (now - rows.single.tick) / hz, rows.single.tick);
    else if (at) pop("shop.firecracker.pop", at[0] * 0.8, Math.max(at[1], c.seat.tableHeightM) + 0.25, at[2] * 0.8, (now - rows.single.tick) / hz, rows.single.tick);
  }

  // ---- the bottle rocket: its fire while it climbs, the smoke it leaves, the pop at the top of its path ----
  // "A whistle, a pop": it climbs under its own fire to the pop and falls from there with none (src/shop/rocket.ts).
  const rocket = shopRocketOf(world);
  if (rocket && now > rocket.since) {
    const popTick = rocketPopTick(rocket, hz);
    if (now < popTick) {
      const { at, toward } = rocketFireAt(rocket, now);
      const w = 0.8 + 0.4 * hash01(step, 131);
      const long = L.rocketFireM * w;
      shown.rocket = 1;
      put("shop.bottle_rocket.fire.glow", at[0], at[1], at[2], L.rocketGlowM, L.rocketGlowAlpha * w, 1, 0.2, 0.02, 0, true);
      put("shop.bottle_rocket.fire.outer", at[0] + toward[0] * long * 0.6, at[1] + toward[1] * long * 0.6, at[2] + toward[2] * long * 0.6, L.rocketFireWideM * 1.3 * w, 0.9, 1, 0.16, 0.01, 0, true);
      put("shop.bottle_rocket.fire.inner", at[0] + toward[0] * long * 0.3, at[1] + toward[1] * long * 0.3, at[2] + toward[2] * long * 0.3, L.rocketFireWideM, 0.95, 1, 0.45, 0.08, 0, true);
      put("shop.bottle_rocket.fire.core", at[0], at[1], at[2], L.rocketFireWideM * 0.6, 1, 1, 0.8, 0.45, 0, true);
    }
    // The smoke: one puff left behind every so often while the fire burns, where the motor was then; each widens and thins.
    const every = Math.max(1, Math.round(L.rocketTrailEverySeconds * hz));
    const newest = Math.floor(Math.min(now, popTick) / every);
    for (let i = 0; i < L.rocketTrailPuffs; i++) {
      const born = (newest - i) * every;
      if (born <= rocket.since) break;
      const u = (now - born) / (every * L.rocketTrailPuffs);
      if (u < 0 || u >= 1) continue;
      const was = rocketFireAt(rocket, born).at;
      put(`shop.bottle_rocket.smoke.${(newest - i) % L.rocketTrailPuffs}`, was[0], was[1] + 0.03 * u, was[2], 0.03 + L.rocketTrailWideM * u, 0.5 * (1 - u), 0.74 * grey, 0.72 * grey, 0.7 * grey, 1, false);
    }
    // The pop, where the rocket is on its tick: a short light, then a puff that hangs and thins.
    const age = (now - popTick) / hz;
    if (age >= 0 && age < L.rocketPopPuffSeconds) {
      const at = rocketPoseAt(rocket, popTick).p;
      if (age < L.rocketPopSeconds) {
        const v = 1 - age / L.rocketPopSeconds;
        shown.rocket = v;
        put("shop.bottle_rocket.pop.glow", at[0], at[1], at[2], L.rocketPopWideM * 3, 0.45 * v, 1, 0.3, 0.05, 0, true);
        put("shop.bottle_rocket.pop.light", at[0], at[1], at[2], L.rocketPopWideM * (0.6 + 0.4 * v), 0.6 + 0.4 * v, 1, 0.75, 0.35, 0, true);
        put("shop.bottle_rocket.pop.core", at[0], at[1], at[2], L.rocketPopWideM * 0.4, 1, 1, 0.9, 0.6, 0, true);
      }
      const s = age / L.rocketPopPuffSeconds;
      put("shop.bottle_rocket.pop.puff", at[0], at[1] + 0.1 * s, at[2], 0.06 + L.rocketPopPuffWideM * s, 0.36 * (1 - s) * Math.min(1, s * 10), 0.72 * grey, 0.7 * grey, 0.68 * grey, 1, false);
    }
  }

  // ---- the extinguisher's blast, and the cloud that hangs until it clears ----
  const roomBlast = world.shop.blast;
  const sources = world.shop.blastSources;
  for (let k = 0; roomBlast && k < (sources?.length ?? 1); k++) {
    const source = sources?.[k];
    const blast = source ?? roomBlast;
    if (!Number.isFinite(blast.since)) continue;
    const ext = deviceOf(world, "extinguisher", source?.thing);
    const end = ext ? workingEnd(ext) : null;
    if (end) {
      const since = (now - blast.since) / hz;
      const ended = typeof blast.until === "number" && Number.isFinite(blast.until) ? (now - blast.until) / hz : -1;
      const blasting = ended < 0;
      shown.blast ||= blasting && since >= 0;
      const life = L.blastPuffSeconds;
      for (let i = 0; i < L.blastPuffs; i++) {
        const offset = (i / L.blastPuffs) * life;
        const round = Math.floor((since - offset) / life);
        if (round < 0) continue;
        const born = offset + round * life;
        // No puff leaves the horn once the handle is let go; those on their way go on.
        if (!blasting && born > since - ended) continue;
        const u = (since - born) / life;
        if (u < 0 || u >= 1) continue;
        const far = L.blastReachM * (1 - (1 - u) * (1 - u));
        const out = (hash01(i + 61, round) - 0.5) * 0.35 * far;
        const up = (hash01(i + 67, round) - 0.5) * 0.3 * far;
        put(
          `shop.extinguisher.blast.${k * L.blastPuffs + i}`,
          end.at[0] + end.toward[0] * far + end.toward[2] * out,
          end.at[1] + end.toward[1] * far + up,
          end.at[2] + end.toward[2] * far - end.toward[0] * out,
          0.03 + (L.blastWideM - 0.03) * u,
          L.blastAlpha * (1 - u * u),
          0.95 * grey,
          0.96 * grey,
          0.97 * grey,
          1,
          false,
        );
      }
      // The cloud: it gathers while the handle is held and clears over BLAST_CLOUD_CLEAR_SECONDS after.
      const gathered = clamp01(Math.min(since, blasting ? since : since - ended) / 1.2);
      const clear = blasting ? 1 : clamp01(1 - ended / BLAST_CLOUD_CLEAR_SECONDS);
      const level = gathered * clear * clear;
      shown.cloud = Math.max(shown.cloud, level);
      if (level > 0) {
        for (let i = 0; i < L.cloudSheets; i++) {
          const far = L.cloudReachM * (0.45 + 0.75 * (i / (L.cloudSheets - 1)));
          const drift = blasting ? 0 : ended * 0.05;
          put(
            `shop.extinguisher.cloud.${k * L.cloudSheets + i}`,
            end.at[0] + end.toward[0] * far + (hash01(i, 83) - 0.5) * 0.3,
            end.at[1] + end.toward[1] * far + (hash01(i, 89) - 0.5) * 0.2 + drift,
            end.at[2] + end.toward[2] * far + (hash01(i, 97) - 0.5) * 0.3,
            L.cloudWideM * (0.75 + 0.5 * hash01(i, 101)) * (1 + 0.25 * (1 - clear)),
            L.cloudAlpha * level,
            0.93 * grey,
            0.94 * grey,
            0.95 * grey,
            1,
            false,
          );
        }
      }
    }
  }
  return shown;
};
