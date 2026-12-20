import * as THREE from "three";
import { config as defaultConfig } from "../../core/config";
import type { Vec3, World } from "../../core/world";
import { hasKind, KINDS } from "../table/kinds";

export type RoomEffectsConfig = Pick<typeof defaultConfig, "shop" | "clock">;

export type RoomEffectMan = "Sal" | "Vince" | "Donnie";

export const ROOM_EFFECT_MEN: readonly RoomEffectMan[] = ["Sal", "Vince", "Donnie"];

/** Default head centers for the three seated men when world.men.<man>.headDrawn is absent. */
const SEAT_HEAD_FALLBACK: Record<RoomEffectMan, readonly [number, number, number]> = {
  Sal: [0, 1.12, -0.859],
  Vince: [-0.859, 1.2, 0],
  Donnie: [0.857, 1.18, 0],
};

/** Seconds the extinguisher blast cloud lingers while clearing (matches src/shop/flare.ts BLAST_CLEAR_SECONDS). */
export const ROOM_BLAST_CLEAR_SECONDS = 3;

export interface ManRoomShares {
  frost: number;
  soot: number;
  wet: number;
}

export interface RoomEffectsSummary {
  blastShare: number;
  blastActiveCount: number;
  salCigarExtinguished: boolean;
  men: Record<RoomEffectMan, ManRoomShares & { frostCount: number; dripCount: number; sootCount: number }>;
}

export interface RoomEffects {
  readonly group: THREE.Group;
  set(world: Readonly<World>, tick: number, tickHz?: number, salCigarTip?: readonly [number, number, number] | null): RoomEffectsSummary;
  dispose(): void;
}

const clamp01 = (v: number): number => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);

const shareOfUntil = (until: number | null | undefined, tick: number, durationTicks: number): number => {
  if (typeof until !== "number" || !Number.isFinite(until) || durationTicks <= 0) return 0;
  const rem = until - tick;
  if (rem <= 0) return 0;
  return clamp01(rem / durationTicks);
};

/** Pure share helper (0..1) for frost, soot, and wet on one man at `tick` (asserted by ticks, never wall seconds). */
export const roomMarkShares = (
  world: Readonly<World> | null | undefined,
  man: RoomEffectMan,
  tick: number,
  cfg: RoomEffectsConfig = defaultConfig,
): ManRoomShares => {
  const m = world?.shop?.marks?.[man];
  if (!m) return { frost: 0, soot: 0, wet: 0 };
  const hz = cfg.clock.tickHz;
  return {
    frost: shareOfUntil(m.frostUntil, tick, Math.max(1, Math.round(cfg.shop.frostThawSeconds * hz))),
    soot: shareOfUntil(m.sootUntil, tick, Math.max(1, Math.round(cfg.shop.sootFadeSeconds * hz))),
    wet: shareOfUntil(m.wetUntil, tick, Math.max(1, Math.round(cfg.shop.dryOffSeconds * hz))),
  };
};

/** Share (0..1) of the room-level extinguisher blast cloud: 1 while blasting, fading linearly to 0 over 3 s after release. */
export const roomBlastShare = (
  world: Readonly<World> | null | undefined,
  tick: number,
  tickHz: number = defaultConfig.clock.tickHz,
): number => {
  const blast = world?.shop?.blast;
  if (!blast || !Number.isFinite(blast.since) || tick < blast.since) return 0;
  if (blast.until === null || blast.until === undefined) return 1;
  if (!Number.isFinite(blast.until)) return 0;
  if (tick < blast.until) return 1;
  const clearTicks = Math.max(1, Math.round(ROOM_BLAST_CLEAR_SECONDS * tickHz));
  const elapsed = tick - blast.until;
  if (elapsed >= clearTicks) return 0;
  return clamp01(1 - elapsed / clearTicks);
};

/** True when Sal's cigar is extinguished by frost, soaking wet, or an active extinguisher blast. */
export const isSalCigarExtinguished = (
  world: Readonly<World> | null | undefined,
  tick: number,
  cfg: RoomEffectsConfig = defaultConfig,
): boolean => {
  const sal = roomMarkShares(world, "Sal", tick, cfg);
  if (sal.frost > 0 || sal.wet > 0) return true;
  const blast = world?.shop?.blast;
  if (blast && Number.isFinite(blast.since) && tick >= blast.since) {
    if (blast.until === null || blast.until === undefined || tick < blast.until) return true;
  }
  return false;
};

const headCenterOf = (world: Readonly<World>, man: RoomEffectMan): readonly [number, number, number] => {
  const drawn = (world.men as Record<string, { headDrawn?: { middle?: Vec3 } }> | undefined)?.[man]?.headDrawn?.middle;
  if (drawn && Number.isFinite(drawn[0]) && Number.isFinite(drawn[1]) && Number.isFinite(drawn[2])) {
    return drawn;
  }
  return SEAT_HEAD_FALLBACK[man];
};

const BLAST_PUFFS = 10;
const FROST_PER_MAN = 6;
const DRIPS_PER_MAN = 6;
const SOOT_PER_MAN = 5;

export const makeRoomEffects = (parent: THREE.Object3D, cfg: RoomEffectsConfig = defaultConfig): RoomEffects => {
  const group = new THREE.Group();
  group.name = "room.effects";
  // Lazily attached to `parent` only while at least one effect is active so rest room mesh/draw-call budgets stay untouched.

  const puffGeom = new THREE.SphereGeometry(1, 10, 8);
  const dripGeom = new THREE.CapsuleGeometry(0.0045, 0.016, 4, 6);

  const blastMat = new THREE.MeshBasicMaterial({
    color: 0xeaf0f5,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const frostMat = new THREE.MeshBasicMaterial({
    color: 0xdaf2ff,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });
  const dripMat = new THREE.MeshBasicMaterial({
    color: 0xb88642,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const sootMat = new THREE.MeshBasicMaterial({
    color: 0x24201d,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const extinguishMat = new THREE.MeshBasicMaterial({
    color: 0xcfd6dc,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
  });

  const blastMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < BLAST_PUFFS; i++) {
    const m = new THREE.Mesh(puffGeom, blastMat);
    m.name = `room.effect.blast.${i}`;
    m.visible = false;
    group.add(m);
    blastMeshes.push(m);
  }

  const extinguishPuff = new THREE.Mesh(puffGeom, extinguishMat);
  extinguishPuff.name = "room.effect.cigar.extinguish";
  extinguishPuff.visible = false;
  group.add(extinguishPuff);

  const manPools: Record<
    RoomEffectMan,
    { frost: THREE.Mesh[]; drips: THREE.Mesh[]; soot: THREE.Mesh[] }
  > = {
    Sal: { frost: [], drips: [], soot: [] },
    Vince: { frost: [], drips: [], soot: [] },
    Donnie: { frost: [], drips: [], soot: [] },
  };

  for (const man of ROOM_EFFECT_MEN) {
    for (let i = 0; i < FROST_PER_MAN; i++) {
      const m = new THREE.Mesh(puffGeom, frostMat);
      m.name = `room.effect.frost.${man}.${i}`;
      m.visible = false;
      group.add(m);
      manPools[man].frost.push(m);
    }
    for (let i = 0; i < DRIPS_PER_MAN; i++) {
      const m = new THREE.Mesh(dripGeom, dripMat);
      m.name = `room.effect.drip.${man}.${i}`;
      m.visible = false;
      group.add(m);
      manPools[man].drips.push(m);
    }
    for (let i = 0; i < SOOT_PER_MAN; i++) {
      const m = new THREE.Mesh(puffGeom, sootMat);
      m.name = `room.effect.soot.${man}.${i}`;
      m.visible = false;
      group.add(m);
      manPools[man].soot.push(m);
    }
  }

  // A small uneven cap of white on the struck face, not a cloud at the
  // former world position. Reuse the room's frost material and puff geometry;
  // do not tint the shared instances of every die or glass in the room.
  const patches: THREE.Group[] = [];
  const up = new THREE.Vector3(0, 1, 0), normal = new THREE.Vector3();
  const surface = new THREE.Quaternion();
  const propMarks = (world: Readonly<World>, tick: number, hz: number) => {
    let count = 0;
    for (const mark of world.shop?.propFrost ?? []) {
      const share = shareOfUntil(mark.until, tick, Math.max(1, Math.round(cfg.shop.frostThawSeconds * hz)));
      if (!share || !hasKind(mark.kind)) continue;
      const t = world.things.list.find(row => row.id === mark.id && row.kind === mark.kind);
      if (!t || t.where === "away" || t.where === "shards" || t.data.broken) continue;
      let patch = patches[count++];
      if (!patch) {
        patch = new THREE.Group();
        for (let i = 0; i < 6; i++) {
          const grain = new THREE.Mesh(puffGeom, frostMat);
          const a = i * 2.4, r = i ? .62 : 0, width = i ? .25 + .09 * (i % 3) : .78;
          grain.position.set(r * Math.cos(a), i % 2 * .06, r * Math.sin(a));
          grain.scale.set(width, .12 + .08 * width, width * .86);
          patch.add(grain);
        }
        patches.push(patch);
        group.add(patch);
      }
      patch.visible = true;
      patch.name = "room.effect.propFrost." + t.id;
      patch.quaternion.fromArray(t.q);
      patch.position.fromArray(mark.at).applyQuaternion(patch.quaternion).add(normal.fromArray(t.p));
      patch.quaternion.multiply(surface.setFromUnitVectors(up, normal.fromArray(mark.normal).normalize()));
      const radius = Math.min(.029, .43 * Math.min(...KINDS[t.kind].size));
      patch.scale.setScalar(radius * Math.sqrt(share));
    }
    for (let i = count; i < patches.length; i++) patches[i].visible = false;
    return count;
  };

  let disposed = false;

  const set = (
    world: Readonly<World>,
    tick: number,
    tickHz: number = cfg.clock.tickHz,
    salCigarTip?: readonly [number, number, number] | null,
  ): RoomEffectsSummary => {
    const safeTick = Number.isFinite(tick) ? tick : 0;
    const summary: RoomEffectsSummary = {
      blastShare: 0,
      blastActiveCount: 0,
      salCigarExtinguished: false,
      men: {
        Sal: { frost: 0, soot: 0, wet: 0, frostCount: 0, dripCount: 0, sootCount: 0 },
        Vince: { frost: 0, soot: 0, wet: 0, frostCount: 0, dripCount: 0, sootCount: 0 },
        Donnie: { frost: 0, soot: 0, wet: 0, frostCount: 0, dripCount: 0, sootCount: 0 },
      },
    };
    if (disposed) return summary;

    // 1. Extinguisher blast cloud across the room/table.
    const blastShare = roomBlastShare(world, safeTick, tickHz);
    summary.blastShare = blastShare;
    blastMat.opacity = 0.34 * blastShare;
    const blastSince = world?.shop?.blast?.since ?? 0;
    const blastAge = Math.max(0, safeTick - blastSince);
    for (let i = 0; i < BLAST_PUFFS; i++) {
      const m = blastMeshes[i]!;
      if (blastShare <= 0) {
        m.visible = false;
        continue;
      }
      m.visible = true;
      summary.blastActiveCount++;
      const angle = (i / BLAST_PUFFS) * Math.PI * 2 + blastAge * 0.015;
      const radius = 0.14 + ((i * 0.075 + blastAge * 0.008) % 0.62);
      const y = 0.88 + 0.16 * Math.sin(i * 1.7 + blastAge * 0.04) + (1 - blastShare) * 0.25;
      m.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius - 0.15);
      const sc = (0.09 + 0.07 * (i % 3)) * (0.65 + 0.65 * (1 - blastShare * 0.5));
      m.scale.set(sc, sc * 0.72, sc);
    }

    // 2. Per-man frost vapor, wet dripping, and rising soot wisps.
    for (const man of ROOM_EFFECT_MEN) {
      const shares = roomMarkShares(world, man, safeTick, cfg);
      const head = headCenterOf(world, man);
      const pool = manPools[man];
      const out = summary.men[man];
      out.frost = shares.frost;
      out.soot = shares.soot;
      out.wet = shares.wet;

      for (let i = 0; i < FROST_PER_MAN; i++) {
        const m = pool.frost[i]!;
        if (shares.frost <= 0) {
          m.visible = false;
          continue;
        }
        m.visible = true;
        out.frostCount++;
        const phase = ((safeTick * 0.025 + i / FROST_PER_MAN) % 1 + 1) % 1;
        const ang = (i / FROST_PER_MAN) * Math.PI * 2 + safeTick * 0.01;
        const r = 0.11 + 0.08 * phase;
        m.position.set(head[0] + Math.cos(ang) * r, head[1] + 0.05 - 0.28 * phase, head[2] + Math.sin(ang) * r);
        const sc = (0.035 + 0.03 * phase) * (0.4 + 0.6 * shares.frost);
        m.scale.set(sc, sc * 0.75, sc);
      }

      for (let i = 0; i < DRIPS_PER_MAN; i++) {
        const m = pool.drips[i]!;
        if (shares.wet <= 0) {
          m.visible = false;
          continue;
        }
        m.visible = true;
        out.dripCount++;
        const cycle = ((safeTick * 0.055 + i / DRIPS_PER_MAN) % 1 + 1) % 1;
        const ang = (i / DRIPS_PER_MAN) * Math.PI * 2 + 0.4;
        const r = 0.08 + 0.04 * (i % 2);
        const dropY = head[1] - 0.06 - cycle * cycle * 0.36;
        m.position.set(head[0] + Math.cos(ang) * r, dropY, head[2] + Math.sin(ang) * r);
        const sc = 0.6 + 0.55 * shares.wet;
        m.scale.set(sc, sc * (0.9 + 0.45 * cycle), sc);
      }

      for (let i = 0; i < SOOT_PER_MAN; i++) {
        const m = pool.soot[i]!;
        if (shares.soot <= 0) {
          m.visible = false;
          continue;
        }
        m.visible = true;
        out.sootCount++;
        const phase = ((safeTick * 0.022 + i / SOOT_PER_MAN) % 1 + 1) % 1;
        const ang = (i / SOOT_PER_MAN) * Math.PI * 2 + safeTick * 0.012;
        const r = 0.06 + 0.09 * phase;
        m.position.set(head[0] + Math.cos(ang) * r, head[1] + 0.08 + 0.34 * phase, head[2] + Math.sin(ang) * r);
        const sc = (0.032 + 0.045 * phase) * (0.35 + 0.65 * shares.soot);
        m.scale.set(sc, sc * 0.85, sc);
      }
    }

    // 3. Sal's cigar extinguish puff (room suppresses Sal's cigar smoke thread while extinguished).
    const cigarOut = isSalCigarExtinguished(world, safeTick, cfg);
    summary.salCigarExtinguished = cigarOut;
    if (cigarOut && salCigarTip && Number.isFinite(salCigarTip[0])) {
      extinguishPuff.visible = true;
      const drift = ((safeTick * 0.03) % 1 + 1) % 1;
      extinguishPuff.position.set(salCigarTip[0], salCigarTip[1] + 0.03 + 0.08 * drift, salCigarTip[2]);
      const sc = 0.022 + 0.028 * drift;
      extinguishPuff.scale.set(sc, sc, sc);
    } else {
      extinguishPuff.visible = false;
    }

    const anyActive =
      propMarks(world, safeTick, tickHz) > 0 ||
      summary.blastActiveCount > 0 ||
      extinguishPuff.visible ||
      ROOM_EFFECT_MEN.some((man) => {
        const m = summary.men[man];
        return m.frostCount > 0 || m.dripCount > 0 || m.sootCount > 0;
      });
    if (anyActive) {
      if (group.parent !== parent) parent.add(group);
    } else if (group.parent) {
      group.removeFromParent();
    }

    group.userData.summary = summary;
    return summary;
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    group.removeFromParent();
    group.clear();
    patches.length = 0;
    puffGeom.dispose();
    dripGeom.dispose();
    blastMat.dispose();
    frostMat.dispose();
    dripMat.dispose();
    sootMat.dispose();
    extinguishMat.dispose();
  };

  return { group, set, dispose };
};
