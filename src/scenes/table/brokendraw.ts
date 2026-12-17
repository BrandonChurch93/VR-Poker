import * as THREE from "three";
import type { Quat, Thing, Vec3 } from "../../core/world";
import { kindOf } from "./kinds";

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
// Match the table's initial room for glasses, whiskey bottles and beer bottles.
// A slot follows draw order, not vessel id: a restored glass frees its slot.
const CLUSTER_ROOM = 8 + 8 + 16;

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
  readonly base: THREE.Object3D;
  readonly spill: THREE.Object3D;
  readonly shards: THREE.Object3D[];
}

type Batches = Record<"base" | "spill" | "shards", THREE.InstancedMesh>;

export const makeBrokenDraw = (
  opts: { receiveShadow?: boolean; plain?: boolean } = {},
): BrokenDraw => {
  const group = new THREE.Group();
  group.name = "table.thing.broken.clusters";
  group.userData.rows = [] as BrokenDrawRow[];

  const baseGeom = makeJaggedBaseGeometry();
  const shardGeom = makeShardGeometry();
  const spillGeom = new THREE.CircleGeometry(1, 16);
  spillGeom.rotateX(-Math.PI * 0.5);
  for (const geom of [baseGeom, shardGeom, spillGeom]) {
    geom.computeBoundingBox();
    geom.computeBoundingSphere();
  }

  // Keep the local pose of each remnant in its named cluster. Submit those
  // poses together: three draws per broken kind, not twelve per bottle.
  const pool: BrokenSlot[] = [];
  const addSlot = (): BrokenSlot => {
    const root = new THREE.Group();
    root.name = `broken.${pool.length}`;
    root.matrixAutoUpdate = false;
    root.visible = false;
    group.add(root);
    const part = (name: string) => {
      const pose = new THREE.Object3D();
      pose.name = name;
      pose.matrixAutoUpdate = false;
      root.add(pose);
      return pose;
    };
    const base = part("broken.base");
    const spill = part("broken.spill");
    const shards = Array.from({ length: MAX_SHARDS }, (_, s) => part(`broken.shard.${s}`));
    const slot = { root, base, spill, shards };
    pool.push(slot);
    return slot;
  };
  for (let i = 0; i < CLUSTER_ROOM; i++) addSlot();

  const byKind = new Map<BrokenVesselKind, Batches[]>();
  const batches: THREE.InstancedMesh[] = [];
  const materials: THREE.Material[] = [];
  const makeBatches = (kind: BrokenVesselKind, glass: THREE.Material, liquid: THREE.Material): Batches => {
    const batch = (part: string, geom: THREE.BufferGeometry, mat: THREE.Material, perSlot = 1) => {
      const mesh = new THREE.InstancedMesh(geom, mat, CLUSTER_ROOM * perSlot);
      mesh.name = `broken.${kind}.${part}`;
      mesh.userData.rows = [] as string[];
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.receiveShadow = opts.receiveShadow ?? false;
      mesh.renderOrder = 2;
      mesh.frustumCulled = false;
      mesh.visible = false;
      mesh.count = 0;
      group.add(mesh);
      batches.push(mesh);
      return mesh;
    };
    return {
      base: batch("base", baseGeom, glass),
      spill: batch("spill", spillGeom, liquid),
      shards: batch("shards", shardGeom, glass, MAX_SHARDS),
    };
  };
  // Match the rest of the table: unlit on the plain path, lit glass with
  // no light of its own on the loaded table. Both use the same transforms.
  const surface = (color: number, opacity: number, spill = false) => {
    const common = { color, transparent: true, opacity, depthWrite: !spill };
    if (opts.plain) return new THREE.MeshBasicMaterial(common);
    return new THREE.MeshStandardMaterial({
      ...common, roughness: spill ? 0.12 : 0.16, metalness: spill ? 0.02 : 0.05, emissiveIntensity: 0,
    });
  };
  for (const kind of Object.keys(VESSEL_SPECS) as BrokenVesselKind[]) {
    const spec = VESSEL_SPECS[kind];
    const glass = surface(spec.glassColor, kind === "glass" ? 0.58 : 0.78);
    const liquid = surface(spec.spillColor, 0.42, true);
    materials.push(glass, liquid);
    byKind.set(kind, [makeBatches(kind, glass, liquid)]);
  }

  let used = 0;
  let disposed = false;

  const matrix = new THREE.Matrix4();
  const write = (mesh: THREE.InstancedMesh, root: THREE.Group, part: THREE.Object3D, id: string) => {
    part.updateMatrix();
    matrix.multiplyMatrices(root.matrix, part.matrix);
    // One source id per instance, including each individual shard.
    mesh.userData.rows[mesh.count] = id;
    mesh.setMatrixAt(mesh.count++, matrix);
  };

  const begin = (): void => {
    if (disposed) return;
    used = 0;
    for (const mesh of batches) mesh.count = 0;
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
    const at = thing.data?.brokeTick;
    const brokeTick = typeof at === "number" && Number.isFinite(at) ? at : 0;
    const brokeOn = typeof thing.data?.brokeOn === "string" ? thing.data.brokeOn : "surface";
    const seed = hashBrokenSeed(thing.id, brokeTick);
    const rng = makeRng(seed);

    // The first draw after restore may have no frame clock yet. Draw the
    // impact pose rather than writing a NaN to the spill and shard batches.
    const ageTicks = Number.isFinite(tick) ? Math.max(0, tick - brokeTick) : 0;
    const settle = Math.min(1, ageTicks / BROKEN_SETTLE_TICKS);
    const spread = 0.35 + 0.65 * settle;
    const spillScale = spec.spillRadius * (0.28 + 0.72 * settle);

    const slot = pool[used++] ?? addSlot();
    slot.root.visible = true;
    slot.root.position.set(pos[0], pos[1], pos[2]);
    slot.root.updateMatrix();
    // The solver carries the vessel centre. Keep that anchor for restore/diagnostics,
    // but seat the fragments at its underside (including a bottle on its side).
    const ground = -kindOf(kind).size[thing.data.tip === true ? 0 : 1] / 2;

    // The initial room is not a gameplay limit. Keep any overflow page
    // for subsequent frames, just as we keep the original cluster poses.
    const pages = byKind.get(kind)!;
    let batch = pages.find(page => page.base.count < CLUSTER_ROOM);
    if (!batch) {
      const first = pages[0]!;
      batch = makeBatches(kind, first.base.material as THREE.Material, first.spill.material as THREE.Material);
      pages.push(batch);
    }
    slot.base.scale.set(spec.baseRadius, spec.baseHeight, spec.baseRadius);
    slot.base.rotation.set(0.18 * (rng() - 0.5), rng() * Math.PI * 2, 0.22 * (rng() - 0.5));
    slot.base.position.set((rng() - 0.5) * 0.015, ground, (rng() - 0.5) * 0.015);
    write(batch.base, slot.root, slot.base, thing.id);

    // Consume the same three random values even when dry: the shards must
    // not change their flight. Old takes predate the impact-level field.
    const level = thing.data.brokeFill;
    slot.spill.position.y = ground + 0.0002; // wet felt, below a card lying on it
    slot.spill.visible = level === undefined || (typeof level === "number" && Number.isFinite(level) && level > 0);
    slot.spill.scale.set(spillScale * (0.9 + 0.2 * rng()), 1, spillScale * (0.9 + 0.2 * rng()));
    slot.spill.rotation.y = rng() * Math.PI * 2;
    if (slot.spill.visible) write(batch.spill, slot.root, slot.spill, thing.id);

    for (let s = 0; s < MAX_SHARDS; s++) {
      const shard = slot.shards[s]!;
      if (s >= spec.shardCount) {
        shard.visible = false;
        continue;
      }
      shard.visible = true;
      const angle = (s / spec.shardCount) * Math.PI * 2 + (rng() - 0.5) * 0.45;
      const dist = (0.25 + 0.75 * rng()) * spec.spreadRadius * spread;
      const lift = (1 - settle) * (0.012 + 0.025 * rng());
      shard.rotation.set((rng() - 0.5) * 0.35 * (1 - settle), rng() * Math.PI * 2, (rng() - 0.5) * 0.35 * (1 - settle));
      const sc = 0.65 + 0.9 * rng();
      shard.position.set(Math.cos(angle) * dist, ground + 0.0011 * sc + lift, Math.sin(angle) * dist);
      shard.scale.set(sc, sc, sc * (0.75 + 0.5 * rng()));
      write(batch.shards, slot.root, shard, thing.id);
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
    for (const mesh of batches) {
      mesh.userData.rows.length = mesh.count;
      mesh.visible = mesh.count > 0;
      if (!mesh.visible) continue;
      mesh.instanceMatrix.needsUpdate = true;
      // The renderer sorts transparent batches by the cached sphere center.
      mesh.computeBoundingSphere();
    }
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    group.clear();
    pool.length = 0;
    for (const mesh of batches) mesh.dispose();
    batches.length = 0;
    baseGeom.dispose();
    shardGeom.dispose();
    spillGeom.dispose();
    for (const mat of materials) mat.dispose();
    materials.length = 0;
    byKind.clear();
    (group.userData.rows as BrokenDrawRow[]).length = 0;
  };

  return { group, begin, put, end, dispose };
};
