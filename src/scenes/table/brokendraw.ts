import * as THREE from "three";
import type { Quat, Thing, Vec3 } from "../../core/world";

export type BrokenVesselKind = "glass" | "whiskey_bottle" | "beer_bottle";

export const BROKEN_VESSEL_KINDS: ReadonlySet<string> = new Set<BrokenVesselKind>([
  "glass",
  "whiskey_bottle",
  "beer_bottle",
]);

export const BROKEN_SETTLE_TICKS = 10;

export interface BrokenDrawRow {
  id: string;
  kind: BrokenVesselKind;
  brokeTick: number;
  brokeOn: string;
  seed: number;
  ageTicks: number;
  spread: number;
  shardCount: number;
  position: Vec3;
}

export interface BrokenDraw {
  readonly group: THREE.Group;
  begin(): void;
  put(thing: Pick<Thing, "id" | "kind" | "where" | "heldBy" | "data">, pos: Vec3, quat: Quat, tick: number): void;
  end(): void;
  dispose(): void;
}

interface VesselSpec {
  readonly glassColor: number;
  readonly spillColor: number;
  readonly baseRadius: number;
  readonly baseHeight: number;
  readonly shardCount: number;
  readonly spreadRadius: number;
  readonly spillRadius: number;
}

const VESSEL_SPECS: Record<BrokenVesselKind, VesselSpec> = {
  glass: {
    glassColor: 0xdce6ea,
    spillColor: 0xb67928,
    baseRadius: 0.036,
    baseHeight: 0.026,
    shardCount: 8,
    spreadRadius: 0.145,
    spillRadius: 0.115,
  },
  whiskey_bottle: {
    glassColor: 0x8f6b32,
    spillColor: 0x9e5d18,
    baseRadius: 0.044,
    baseHeight: 0.042,
    shardCount: 10,
    spreadRadius: 0.185,
    spillRadius: 0.155,
  },
  beer_bottle: {
    glassColor: 0x6f4018,
    spillColor: 0xc68f2c,
    baseRadius: 0.033,
    baseHeight: 0.036,
    shardCount: 9,
    spreadRadius: 0.165,
    spillRadius: 0.135,
  },
};

const MAX_SHARDS = 10;

export const isBrokenVessel = (
  thing: Pick<Thing, "kind" | "where" | "data"> | null | undefined,
): boolean =>
  Boolean(
    thing &&
      BROKEN_VESSEL_KINDS.has(thing.kind) &&
      thing.where !== "away" &&
      thing.data?.broken === true,
  );

export const hashBrokenSeed = (id: string, brokeTick: number): number => {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  const t = Number.isFinite(brokeTick) ? Math.trunc(brokeTick) : 0;
  h ^= t >>> 0;
  h = Math.imul(h, 16777619) >>> 0;
  h ^= (h >>> 16);
  return h >>> 0;
};

const makeRng = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const makeJaggedBaseGeometry = (): THREE.BufferGeometry => {
  const geom = new THREE.CylinderGeometry(1, 0.96, 1, 10, 1, false);
  const pos = geom.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > 0.25) {
      const ang = Math.atan2(pos.getZ(i), pos.getX(i));
      const jag = 0.55 + 0.45 * Math.abs(Math.sin(ang * 2.5 + 0.6));
      pos.setY(i, y * jag);
    }
  }
  geom.translate(0, 0.5, 0);
  geom.computeVertexNormals();
  return geom;
};

const makeShardGeometry = (): THREE.BufferGeometry => {
  const shape = new THREE.Shape();
  shape.moveTo(-0.012, -0.006);
  shape.lineTo(0.015, -0.004);
  shape.lineTo(0.004, 0.014);
  shape.closePath();
  const geom = new THREE.ExtrudeGeometry(shape, { depth: 0.0022, bevelEnabled: false });
  geom.center();
  geom.rotateX(-Math.PI * 0.5);
  geom.computeVertexNormals();
  return geom;
};

interface BrokenSlot {
  readonly root: THREE.Group;
  readonly base: THREE.Mesh;
  readonly spill: THREE.Mesh;
  readonly shards: THREE.Mesh[];
}

export const makeBrokenDraw = (
  opts: { receiveShadow?: boolean } = {},
): BrokenDraw => {
  const group = new THREE.Group();
  group.name = "table.thing.broken.clusters";
  group.userData.rows = [] as BrokenDrawRow[];

  const baseGeom = makeJaggedBaseGeometry();
  const shardGeom = makeShardGeometry();
  const spillGeom = new THREE.CircleGeometry(1, 16);
  spillGeom.rotateX(-Math.PI * 0.5);

  const glassMats = new Map<BrokenVesselKind, THREE.MeshStandardMaterial>();
  const spillMats = new Map<BrokenVesselKind, THREE.MeshStandardMaterial>();
  for (const kind of Object.keys(VESSEL_SPECS) as BrokenVesselKind[]) {
    const spec = VESSEL_SPECS[kind];
    glassMats.set(
      kind,
      new THREE.MeshStandardMaterial({
        color: spec.glassColor,
        roughness: 0.16,
        metalness: 0.05,
        transparent: true,
        opacity: kind === "glass" ? 0.58 : 0.78,
      }),
    );
    spillMats.set(
      kind,
      new THREE.MeshStandardMaterial({
        color: spec.spillColor,
        roughness: 0.12,
        metalness: 0.02,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
    );
  }

  const receiveShadow = opts.receiveShadow ?? false;
  const pool: BrokenSlot[] = [];
  let used = 0;
  let disposed = false;

  const ensureSlot = (index: number): BrokenSlot => {
    while (pool.length <= index) {
      const root = new THREE.Group();
      root.name = `broken.${pool.length}`;
      root.visible = false;

      const base = new THREE.Mesh(baseGeom, glassMats.get("glass")!);
      base.name = "broken.base";
      base.receiveShadow = receiveShadow;
      root.add(base);

      const spill = new THREE.Mesh(spillGeom, spillMats.get("glass")!);
      spill.name = "broken.spill";
      spill.position.y = 0.0012;
      spill.receiveShadow = receiveShadow;
      root.add(spill);

      const shards: THREE.Mesh[] = [];
      for (let s = 0; s < MAX_SHARDS; s++) {
        const shard = new THREE.Mesh(shardGeom, glassMats.get("glass")!);
        shard.name = `broken.shard.${s}`;
        shard.receiveShadow = receiveShadow;
        shard.visible = false;
        root.add(shard);
        shards.push(shard);
      }

      group.add(root);
      pool.push({ root, base, spill, shards });
    }
    return pool[index]!;
  };

  const begin = (): void => {
    if (disposed) return;
    used = 0;
    (group.userData.rows as BrokenDrawRow[]).length = 0;
  };

  const put = (
    thing: Pick<Thing, "id" | "kind" | "where" | "heldBy" | "data">,
    pos: Vec3,
    _quat: Quat,
    tick: number,
  ): void => {
    if (disposed || !isBrokenVessel(thing)) return;
    const kind = thing.kind as BrokenVesselKind;
    const spec = VESSEL_SPECS[kind];
    const brokeTick = typeof thing.data?.brokeTick === "number" ? thing.data.brokeTick : 0;
    const brokeOn = typeof thing.data?.brokeOn === "string" ? thing.data.brokeOn : "surface";
    const seed = hashBrokenSeed(thing.id, brokeTick);
    const rng = makeRng(seed);

    const ageTicks = Math.max(0, tick - brokeTick);
    const settle = Math.min(1, ageTicks / BROKEN_SETTLE_TICKS);
    const spread = 0.35 + 0.65 * settle;
    const spillScale = spec.spillRadius * (0.28 + 0.72 * settle);

    const slot = ensureSlot(used++);
    slot.root.visible = true;
    slot.root.position.set(pos[0], pos[1], pos[2]);

    const glassMat = glassMats.get(kind)!;
    const spillMat = spillMats.get(kind)!;

    slot.base.material = glassMat;
    slot.base.scale.set(spec.baseRadius, spec.baseHeight, spec.baseRadius);
    slot.base.rotation.set(0.18 * (rng() - 0.5), rng() * Math.PI * 2, 0.22 * (rng() - 0.5));
    slot.base.position.set((rng() - 0.5) * 0.015, 0, (rng() - 0.5) * 0.015);

    slot.spill.material = spillMat;
    slot.spill.scale.set(spillScale * (0.9 + 0.2 * rng()), 1, spillScale * (0.9 + 0.2 * rng()));
    slot.spill.rotation.y = rng() * Math.PI * 2;

    for (let s = 0; s < MAX_SHARDS; s++) {
      const shard = slot.shards[s]!;
      if (s >= spec.shardCount) {
        shard.visible = false;
        continue;
      }
      shard.visible = true;
      shard.material = glassMat;
      const angle = (s / spec.shardCount) * Math.PI * 2 + (rng() - 0.5) * 0.45;
      const dist = (0.25 + 0.75 * rng()) * spec.spreadRadius * spread;
      const lift = (1 - settle) * (0.012 + 0.025 * rng());
      shard.position.set(Math.cos(angle) * dist, 0.0025 + lift, Math.sin(angle) * dist);
      shard.rotation.set((rng() - 0.5) * 0.35 * (1 - settle), rng() * Math.PI * 2, (rng() - 0.5) * 0.35 * (1 - settle));
      const sc = 0.65 + 0.9 * rng();
      shard.scale.set(sc, sc, sc * (0.75 + 0.5 * rng()));
    }

    (group.userData.rows as BrokenDrawRow[]).push({
      id: thing.id,
      kind,
      brokeTick,
      brokeOn,
      seed,
      ageTicks,
      spread,
      shardCount: spec.shardCount,
      position: [pos[0], pos[1], pos[2]],
    });
  };

  const end = (): void => {
    if (disposed) return;
    for (let i = used; i < pool.length; i++) {
      pool[i]!.root.visible = false;
    }
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    for (const slot of pool) {
      group.remove(slot.root);
    }
    pool.length = 0;
    baseGeom.dispose();
    shardGeom.dispose();
    spillGeom.dispose();
    for (const mat of glassMats.values()) mat.dispose();
    for (const mat of spillMats.values()) mat.dispose();
    glassMats.clear();
    spillMats.clear();
    (group.userData.rows as BrokenDrawRow[]).length = 0;
  };

  return { group, begin, put, end, dispose };
};
