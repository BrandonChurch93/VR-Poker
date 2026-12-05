// Room Pass 10 Audit: room-wide zero-emissive audit (?lamp=0 darkness), geometry integrity
// (finite positions/normals/UVs, valid indices, positive bounding volume), wall-mount & floor
// seating flushness, and two-run build determinism + 100% GPU resource disposal across film & rough tiers.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config, look } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { initRoom } from "../src/scenes/room";
import { buildRoom } from "../src/scenes/room/build";
import { door, shell } from "../src/scenes/room/layout";
import {
  PROPOSED_SHARE,
  buildRoomShapes,
  lightRecordFile,
  loadShapes,
  shapeFile,
  type LightRecord,
  type ShapeSet,
} from "../src/scenes/room/shapes";

const TIERS: readonly ShapeSet[] = ["rough", "film"];

const at = (file: string) => resolve(__dirname, "../public", file);
const recordOf = (set: ShapeSet) => JSON.parse(readFileSync(at(lightRecordFile(set)), "utf8")) as LightRecord;
const shapesOf = async (set: ShapeSet) => {
  const bytes = readFileSync(at(shapeFile(set)));
  return loadShapes(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer, set);
};

const makeStage = (tier: Stage["tier"]): Stage => ({
  root: new THREE.Group(),
  scene: new THREE.Scene(),
  camera: new THREE.PerspectiveCamera(),
  tier,
  standIn: (id, object) => markStandIn(id, object),
});

const makeCtx = (): Ctx => ({
  config,
  random: createRandom(config.seed),
  clock: clockNumbers(),
});

const makeFrame = (tier: Stage["tier"]): FrameInfo => ({
  tick: 0,
  shutter: 0,
  next: null,
  frame: 0,
  seed: config.seed,
  tier,
  diagnostic: "none",
  captions: false,
});

const collectMeshes = (root: THREE.Object3D): THREE.Mesh[] => {
  const meshes: THREE.Mesh[] = [];
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) meshes.push(obj as THREE.Mesh);
  });
  return meshes;
};

const worldBoxOf = (mesh: THREE.Mesh): THREE.Box3 => {
  mesh.updateWorldMatrix(true, false);
  mesh.geometry.computeBoundingBox();
  return (mesh.geometry.boundingBox as THREE.Box3).clone().applyMatrix4(mesh.matrixWorld);
};

const compileMaterialShader = (material: THREE.Material): { fragmentShader: string; vertexShader: string } => {
  const shader = {
    uniforms: {} as Record<string, { value: unknown }>,
    vertexShader: [
      "#include <common>",
      "#include <begin_vertex>",
      "#include <beginnormal_vertex>",
      "#include <project_vertex>",
    ].join("\n"),
    fragmentShader: [
      "#include <common>",
      "#include <color_fragment>",
      "#include <roughnessmap_fragment>",
      "#include <metalnessmap_fragment>",
      "#include <lights_fragment_begin>",
      "#include <lights_fragment_end>",
      "#endif",
      "#include <opaque_fragment>",
    ].join("\n"),
  };
  material.onBeforeCompile(shader as unknown as THREE.WebGLProgramParametersWithUniforms, {} as THREE.WebGLRenderer);
  return { fragmentShader: shader.fragmentShader, vertexShader: shader.vertexShader };
};

/** Meshes that intentionally carry self-luminous or non-PBR shader materials. */
const GLOW_OR_SPECIAL_MESHES = new Set([
  "room.lamp.bulb",
  "room.lamp.inside",
  "room.neon-sign.tube",
  "room.beads.strands",
  "world.smoke.sheets",
  "world.smoke.threads",
]);

/** Passive PBR room surfaces and props that must remain strictly zero-emissive. */
const PASSIVE_PBR_MESHES = new Set([
  "room.walls",
  "room.floor",
  "room.door",
  "room.kegs",
  "room.crates",
  "room.shelf",
  "room.lamp",
  "room.lamp-chain",
  "room.fan",
  "room.fan.rotor",
  "room.fan.tassel",
  "room.beads.rail",
  "room.neon-sign",
  "room.dartboard",
  "room.radio",
  "room.phone",
  "room.phone.cradle",
  "room.calendar",
]);

const buildAuditedRoom = async (tier: ShapeSet) => {
  const stage = makeStage(tier);
  const ctx = makeCtx();
  const world = emptyWorld(config, config.seed);
  initRoom(world, ctx);
  const shapes = await shapesOf(tier);
  const record = recordOf(tier);
  const lightMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  const drawing = buildRoomShapes(stage, ctx, shapes, { record, map: lightMap });
  drawing.draw(world, makeFrame(tier));
  stage.root.updateMatrixWorld(true);
  return { stage, ctx, world, shapes, lightMap, drawing };
};

describe("room pass-10 audit: zero-emissive, geometry integrity, seating, and determinism", () => {
  it("audits zero-emissive passive surfaces and strict ?lamp=0 darkness across film and rough tiers", async () => {
    for (const tier of TIERS) {
      const { stage, world, drawing } = await buildAuditedRoom(tier);
      try {
        const meshes = collectMeshes(stage.root);
        // B1064 merged default: -9 draws on both rough (22 -> 13) and film (24 -> 15).
        const expectedCount =
          GLOW_OR_SPECIAL_MESHES.size + PASSIVE_PBR_MESHES.size - (tier === "rough" ? 2 : 0) - 9;
        expect(meshes.length, `${tier} mesh count`).toBe(expectedCount);

        const seenNames = new Set<string>();
        for (const mesh of meshes) {
          const parts = mesh.name.split("+");
          for (const p of parts) seenNames.add(p);
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];

          if (parts.every((p) => PASSIVE_PBR_MESHES.has(p))) {
            for (const mat of mats) {
              const pbr = mat as THREE.MeshStandardMaterial;
              expect(pbr.isMeshStandardMaterial, `${tier} ${mesh.name} should be PBR`).toBe(true);
              const isZeroEmissive =
                pbr.emissiveIntensity === 0 || (pbr.emissive.r === 0 && pbr.emissive.g === 0 && pbr.emissive.b === 0);
              expect(isZeroEmissive, `${tier} ${mesh.name} must have zero emissive`).toBe(true);
              expect(pbr.emissiveMap, `${tier} ${mesh.name} must not have emissiveMap`).toBeNull();

              // Verify custom fragment shader does not inject totalEmissiveRadiance or a non-zero lamp floor.
              const { fragmentShader } = compileMaterialShader(mat);
              expect(fragmentShader, `${tier} ${mesh.name} shader must not inject totalEmissiveRadiance`).not.toContain(
                "totalEmissiveRadiance",
              );
              expect(fragmentShader, `${tier} ${mesh.name} shader must not have residual lamp floor`).not.toMatch(
                /max\([^)]*LampLevel\s*\*\s*0\.\d+\s*\+\s*0\.\d+/i,
              );
            }
          } else {
            expect(parts.every((p) => GLOW_OR_SPECIAL_MESHES.has(p)), `${tier} unexpected mesh ${mesh.name}`).toBe(true);
          }
        }

        // Every expected passive and glow mesh must be present (tassel & phone cradle are merged on rough).
        const mergedOnRough = new Set(["room.fan.tassel", "room.phone.cradle"]);
        for (const expected of [...PASSIVE_PBR_MESHES, ...GLOW_OR_SPECIAL_MESHES]) {
          if (tier === "rough" && mergedOnRough.has(expected)) continue;
          expect(seenNames.has(expected), `${tier} missing mesh ${expected}`).toBe(true);
        }

        // Drive ?lamp=0 and verify all lamp-level uniforms drop to 0 and bulb dims to bulbWhenOff.
        world.room.lamp.level = 0;
        drawing.draw(world, makeFrame(tier));

        const lampUniformKeys = ["lampLevel", "uLampLevel", "uFanLampLevel", "uCradleLampLevel", "uRailLampLevel"];
        for (const mesh of meshes) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            const u = (mat as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
            if (!u) continue;
            for (const key of lampUniformKeys) {
              if (u[key] !== undefined) {
                expect(u[key].value, `${tier} ${mesh.name} uniform ${key} at ?lamp=0`).toBe(0);
              }
            }
          }
        }

        const bulbMesh = (stage.root.getObjectByName("room.lamp.bulb") ??
          stage.root.getObjectByName("room.lamp.inside+room.lamp.bulb")) as THREE.Mesh;
        const bulbMat = bulbMesh.material as THREE.MeshBasicMaterial;
        if (bulbMesh.name === "room.lamp.bulb") {
          const expectedOffBulb = new THREE.Color(look.lightGroups.lamp.bulb).multiplyScalar(
            look.lightGroups.lamp.bulbWhenOff,
          );
          expect(bulbMat.color.r, `${tier} bulb.r at ?lamp=0`).toBeCloseTo(expectedOffBulb.r, 5);
          expect(bulbMat.color.g, `${tier} bulb.g at ?lamp=0`).toBeCloseTo(expectedOffBulb.g, 5);
          expect(bulbMat.color.b, `${tier} bulb.b at ?lamp=0`).toBeCloseTo(expectedOffBulb.b, 5);
        } else {
          const u = (bulbMat as unknown as { uniforms: { uLampLevel: { value: number } } }).uniforms;
          expect(u.uLampLevel.value, `${tier} merged lamp glow uLampLevel at ?lamp=0`).toBe(0);
        }

        // When lit, bulb and neon tube carry strictly positive colour intensity.
        world.room.lamp.level = 1;
        world.room.neon.level = 1;
        drawing.draw(world, makeFrame(tier));
        if (bulbMesh.name === "room.lamp.bulb") {
          expect(bulbMat.color.r + bulbMat.color.g + bulbMat.color.b, `${tier} lit bulb`).toBeGreaterThan(1);
        } else {
          const u = (bulbMat as unknown as { uniforms: { uLampLevel: { value: number } } }).uniforms;
          expect(u.uLampLevel.value, `${tier} merged lamp glow uLampLevel lit`).toBe(1);
        }
        const tubeMesh = stage.root.getObjectByName("room.neon-sign.tube") as THREE.Mesh;
        const tubeMat = tubeMesh.material as THREE.MeshBasicMaterial;
        expect(tubeMat.color.r + tubeMat.color.g + tubeMat.color.b, `${tier} lit neon tube`).toBeGreaterThan(0.1);
      } finally {
        drawing.dispose();
      }
    }
  });

  it("audits geometry integrity (finite vertices/normals/UVs, valid indices, positive bounding volume) across film and rough", async () => {
    for (const tier of TIERS) {
      const { stage, drawing } = await buildAuditedRoom(tier);
      try {
        const meshes = collectMeshes(stage.root);
        expect(meshes.length).toBeGreaterThan(0);

        for (const mesh of meshes) {
          const geom = mesh.geometry;
          const pos = geom.getAttribute("position");
          expect(pos, `${tier} ${mesh.name} position attribute`).toBeDefined();
          expect(pos.count, `${tier} ${mesh.name} vertex count`).toBeGreaterThan(0);

          let badPos = 0;
          for (let i = 0; i < pos.count; i++) {
            if (!Number.isFinite(pos.getX(i)) || !Number.isFinite(pos.getY(i)) || !Number.isFinite(pos.getZ(i))) badPos++;
          }
          expect(badPos, `${tier} ${mesh.name} non-finite vertex positions`).toBe(0);

          const index = geom.getIndex();
          if (index) {
            expect(index.count, `${tier} ${mesh.name} index count`).toBeGreaterThan(0);
            let badIdx = 0;
            for (let i = 0; i < index.count; i++) {
              const idx = index.getX(i);
              if (!Number.isInteger(idx) || idx < 0 || idx >= pos.count) badIdx++;
            }
            expect(badIdx, `${tier} ${mesh.name} out-of-range indices`).toBe(0);
          }

          const uv = geom.getAttribute("uv");
          if (uv) {
            let badUv = 0;
            for (let i = 0; i < uv.count; i++) {
              if (!Number.isFinite(uv.getX(i)) || !Number.isFinite(uv.getY(i))) badUv++;
            }
            expect(badUv, `${tier} ${mesh.name} non-finite UVs`).toBe(0);
          }

          const bb = worldBoxOf(mesh);
          const size = bb.getSize(new THREE.Vector3());
          expect(Number.isFinite(size.x) && Number.isFinite(size.y) && Number.isFinite(size.z)).toBe(true);

          if (mesh.name.startsWith("room.")) {
            // Every 3D room mesh must have finite non-zero normals and strictly positive 3D bounding volume.
            const norm = geom.getAttribute("normal");
            expect(norm, `${tier} ${mesh.name} normal attribute`).toBeDefined();
            expect(norm.count, `${tier} ${mesh.name} normal count`).toBe(pos.count);
            let badNorm = 0;
            let zeroNorm = 0;
            for (let i = 0; i < norm.count; i++) {
              const nx = norm.getX(i);
              const ny = norm.getY(i);
              const nz = norm.getZ(i);
              if (!Number.isFinite(nx) || !Number.isFinite(ny) || !Number.isFinite(nz)) badNorm++;
              else if (nx * nx + ny * ny + nz * nz <= 1e-6) zeroNorm++;
            }
            expect(badNorm, `${tier} ${mesh.name} non-finite normals`).toBe(0);
            expect(zeroNorm, `${tier} ${mesh.name} zero-length normals`).toBe(0);
            const volume = size.x * size.y * size.z;
            expect(volume, `${tier} ${mesh.name} bounding volume`).toBeGreaterThan(0);
          } else {
            // Planar smoke cards (world.smoke.*) have strictly positive 2D area.
            const dims = [size.x, size.y, size.z].sort((a, b) => b - a);
            expect(dims[0] * dims[1], `${tier} ${mesh.name} bounding area`).toBeGreaterThan(0);
          }
        }
      } finally {
        drawing.dispose();
      }
    }
  });

  it("audits wall-mount flushness and floor seating across film and rough tiers", async () => {
    const alcoveBackZ = shell.zBack - shell.wallThick - door.alcoveDepth;

    for (const tier of TIERS) {
      const { stage, drawing } = await buildAuditedRoom(tier);
      try {
        const allMeshes = collectMeshes(stage.root);
        const meshByName = new Map(allMeshes.map((m) => [m.name, m]));
        const mergedPropNames = [
          "room.radio",
          "room.calendar",
          "room.dartboard",
          "room.neon-sign",
          "room.door",
          "room.crates",
          "room.kegs",
          "room.phone",
        ];
        const subBox = (mesh: THREE.Mesh, attrName: string, match: (v: number) => boolean): THREE.Box3 => {
          mesh.updateWorldMatrix(true, false);
          const pos = mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
          const tag = mesh.geometry.getAttribute(attrName) as THREE.BufferAttribute;
          const bb = new THREE.Box3();
          const v = new THREE.Vector3();
          for (let i = 0; i < pos.count; i++) {
            if (!match(tag.getX(i))) continue;
            v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
            bb.expandByPoint(v);
          }
          return bb;
        };
        const box = (name: string) => {
          const obj = meshByName.get(name);
          if (obj) return worldBoxOf(obj);
          const propIdx = mergedPropNames.indexOf(name);
          if (propIdx >= 0) {
            const merged = allMeshes.find((m) => m.name.split("+").includes(name));
            expect(merged, `${tier} missing merged mesh for ${name}`).toBeDefined();
            return subBox(merged!, "aRoomProp", (v) => Math.round(v) === propIdx);
          }
          if (name === "room.fan" || name === "room.beads.rail") {
            const merged = meshByName.get("room.fan+room.beads.rail");
            expect(merged, `${tier} missing merged mesh for ${name}`).toBeDefined();
            return subBox(merged!, "aStaticPart", (v) => (name === "room.beads.rail" ? v > 1.5 : v < 1.5));
          }
          expect(obj, `${tier} missing mesh ${name}`).toBeDefined();
          return worldBoxOf(obj!);
        };

        // Floor plane: top surface sits flush with y = 0 (within 2 mm above / 5 mm below).
        const floorBox = box("room.floor");
        expect(floorBox.max.y, `${tier} floor maxY`).toBeLessThanOrEqual(0.002);
        expect(floorBox.max.y, `${tier} floor maxY`).toBeGreaterThanOrEqual(-0.005);

        // Standing floor props (crates, kegs, door casing): rest cleanly on floor plane y = 0 (zero floating or deep sinking).
        for (const floorProp of ["room.crates", "room.kegs", "room.door"]) {
          const bb = box(floorProp);
          expect(bb.min.y, `${tier} ${floorProp} minY no floating`).toBeLessThanOrEqual(0.005);
          expect(bb.min.y, `${tier} ${floorProp} minY no deep sinking`).toBeGreaterThanOrEqual(-0.01);
        }

        // Wall phone: flush against back wall (z = shell.zBack = -2.0), extending into room (+z).
        const phoneBox = box("room.phone");
        expect(Math.abs(phoneBox.min.z - shell.zBack), `${tier} phone flush to zBack`).toBeLessThanOrEqual(0.01);
        expect(phoneBox.max.z, `${tier} phone extends into room`).toBeGreaterThan(shell.zBack + 0.05);

        // Phone cradle: seated cleanly within phone housing bounds (separate mesh on film; merged into room.phone on rough).
        if (tier !== "rough") {
          const cradleBox = box("room.phone.cradle");
          expect(cradleBox.min.x, `${tier} phone cradle minX`).toBeGreaterThanOrEqual(phoneBox.min.x - 0.01);
          expect(cradleBox.max.x, `${tier} phone cradle maxX`).toBeLessThanOrEqual(phoneBox.max.x + 0.01);
          expect(cradleBox.min.y, `${tier} phone cradle minY`).toBeGreaterThanOrEqual(phoneBox.min.y - 0.01);
          expect(cradleBox.max.y, `${tier} phone cradle maxY`).toBeLessThanOrEqual(phoneBox.max.y + 0.01);
          expect(cradleBox.min.z, `${tier} phone cradle minZ`).toBeGreaterThanOrEqual(shell.zBack - 0.005);
        }

        // Calendar: flush against left wall (x = shell.xLeft = -1.3), extending into room (+x).
        const calBox = box("room.calendar");
        expect(Math.abs(calBox.min.x - shell.xLeft), `${tier} calendar flush to xLeft`).toBeLessThanOrEqual(0.01);
        expect(calBox.max.x, `${tier} calendar extends into room`).toBeGreaterThan(shell.xLeft + 0.01);

        // Dartboard: flush against back wall (z = shell.zBack = -2.0), zero floating gap or through-wall clipping.
        const dartBox = box("room.dartboard");
        expect(dartBox.min.z, `${tier} dartboard no floating gap`).toBeLessThanOrEqual(shell.zBack + 0.005);
        expect(dartBox.min.z, `${tier} dartboard no through-wall clip`).toBeGreaterThanOrEqual(shell.zBack - 0.015);
        expect(dartBox.max.z, `${tier} dartboard extends into room`).toBeGreaterThan(shell.zBack + 0.02);

        // Door casing: straddles back wall cleanly without clipping past alcove back wall.
        const doorBox = box("room.door");
        expect(doorBox.min.z, `${tier} door enters wall`).toBeLessThan(shell.zBack);
        expect(doorBox.min.z, `${tier} door clears alcove back`).toBeGreaterThan(alcoveBackZ + 0.1);
        expect(doorBox.max.z, `${tier} door trim protrudes into room`).toBeGreaterThan(shell.zBack + 0.03);

        // Shelf: flush against left wall (x = shell.xLeft = -1.3), extending into room (+x).
        const shelfBox = box("room.shelf");
        expect(Math.abs(shelfBox.min.x - shell.xLeft), `${tier} shelf flush to xLeft`).toBeLessThanOrEqual(0.01);
        expect(shelfBox.max.x, `${tier} shelf extends into room`).toBeGreaterThan(shell.xLeft + 0.15);

        // Beads header rail: flush at doorway header (y = door.height, z = shell.zBack).
        const railBox = box("room.beads.rail");
        expect(Math.abs(railBox.max.y - door.height), `${tier} beads rail flush to door.height`).toBeLessThanOrEqual(0.01);
        expect(railBox.min.z, `${tier} beads rail straddles zBack`).toBeLessThanOrEqual(shell.zBack);
        expect(railBox.max.z, `${tier} beads rail straddles zBack`).toBeGreaterThanOrEqual(shell.zBack);

        // Ceiling fan mount: flush against ceiling plane (y = shell.ceiling = 2.6).
        const fanBox = box("room.fan");
        expect(Math.abs(fanBox.max.y - shell.ceiling), `${tier} fan mount flush to ceiling`).toBeLessThanOrEqual(0.005);

        // Neon sign housing: flush against alcove back wall (z = -2.8).
        const neonBox = box("room.neon-sign");
        expect(Math.abs(neonBox.min.z - alcoveBackZ), `${tier} neon sign flush to alcove back`).toBeLessThanOrEqual(0.01);
        expect(neonBox.max.z, `${tier} neon sign protrudes forward`).toBeGreaterThan(alcoveBackZ + 0.02);
      } finally {
        drawing.dispose();
      }
    }
  });

  it("verifies two-run build determinism (mesh counts, world bounds, draw calls) and 100% disposal on film and rough", async () => {
    const snapshot = (stage: Stage) => {
      stage.root.updateMatrixWorld(true);
      const meshes = collectMeshes(stage.root);
      return {
        drawCalls: meshes.length,
        entries: meshes.map((m) => {
          const bb = worldBoxOf(m);
          const pos = m.geometry.getAttribute("position");
          const idx = m.geometry.getIndex();
          const tris = (idx ? idx.count : pos.count) / 3;
          return {
            name: m.name,
            verts: pos.count,
            tris,
            min: [bb.min.x, bb.min.y, bb.min.z].map((v) => +v.toFixed(6)),
            max: [bb.max.x, bb.max.y, bb.max.z].map((v) => +v.toFixed(6)),
          };
        }),
      };
    };

    const verifyDisposal = (
      stage: Stage,
      shapes: Awaited<ReturnType<typeof shapesOf>>,
      lightMap: THREE.Texture,
      drawing: ReturnType<typeof buildRoomShapes>,
      label: string,
    ) => {
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      const textures = new Set<THREE.Texture>([lightMap]);

      stage.root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) geometries.add(mesh.geometry);
        if (mesh.material) {
          for (const mat of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
            materials.add(mat);
            const u = (mat as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
            if (u) {
              for (const key of ["uBottleLabels", "uCalMap"]) {
                const val = u[key]?.value;
                if (val instanceof THREE.Texture) textures.add(val);
              }
            }
          }
        }
      });
      for (const srcMesh of shapes.meshes.values()) {
        if (srcMesh.geometry) geometries.add(srcMesh.geometry);
        if (srcMesh.material) {
          for (const mat of Array.isArray(srcMesh.material) ? srcMesh.material : [srcMesh.material]) {
            materials.add(mat);
          }
        }
      }

      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      const disposedTexs = new Set<THREE.Texture>();
      for (const g of geometries) g.addEventListener("dispose", () => disposedGeos.add(g));
      for (const m of materials) m.addEventListener("dispose", () => disposedMats.add(m));
      for (const t of textures) t.addEventListener("dispose", () => disposedTexs.add(t));

      drawing.dispose();

      expect(disposedGeos.size, `${label} geometries disposed`).toBe(geometries.size);
      expect(disposedMats.size, `${label} materials disposed`).toBe(materials.size);
      expect(disposedTexs.size, `${label} textures disposed`).toBe(textures.size);
      expect(stage.root.children.length, `${label} root emptied`).toBe(0);
      expect(stage.scene.children.length, `${label} scene lights emptied`).toBe(0);
      expect(() => drawing.dispose(), `${label} idempotent dispose`).not.toThrow();
    };

    for (const tier of TIERS) {
      const run1 = await buildAuditedRoom(tier);
      const snap1 = snapshot(run1.stage);
      verifyDisposal(run1.stage, run1.shapes, run1.lightMap, run1.drawing, `${tier} run 1`);

      const run2 = await buildAuditedRoom(tier);
      const snap2 = snapshot(run2.stage);
      verifyDisposal(run2.stage, run2.shapes, run2.lightMap, run2.drawing, `${tier} run 2`);

      expect(snap2.drawCalls, `${tier} deterministic draw calls`).toBe(snap1.drawCalls);
      expect(snap2.entries, `${tier} deterministic mesh bounds & counts`).toEqual(snap1.entries);
      if (tier === "rough") {
        // 24 meshes: room shapes + procedural details + smoke cards, staying strictly within rough budget.
        expect(snap1.drawCalls).toBeLessThanOrEqual(PROPOSED_SHARE.drawCalls + 4);
      }
    }

    // Blockout fallback buildRoom() is also deterministic and disposes 100% of geometries/materials across both tiers.
    for (const tier of TIERS) {
      const runBlockout = () => {
        const stage = makeStage(tier);
        const ctx = makeCtx();
        const world = emptyWorld(config, config.seed);
        initRoom(world, ctx);
        const drawing = buildRoom(stage, ctx);
        drawing.draw(world, makeFrame(tier));
        const snap = snapshot(stage);

        const geos = new Set<THREE.BufferGeometry>();
        const mats = new Set<THREE.Material>();
        for (const m of collectMeshes(stage.root)) {
          geos.add(m.geometry);
          for (const mat of Array.isArray(m.material) ? m.material : [m.material]) mats.add(mat);
        }
        const dGeos = new Set<THREE.BufferGeometry>();
        const dMats = new Set<THREE.Material>();
        for (const g of geos) g.addEventListener("dispose", () => dGeos.add(g));
        for (const m of mats) m.addEventListener("dispose", () => dMats.add(m));

        drawing.dispose();
        expect(dGeos.size, `blockout ${tier} geos`).toBe(geos.size);
        expect(dMats.size, `blockout ${tier} mats`).toBe(mats.size);
        expect(stage.root.children.length, `blockout ${tier} root`).toBe(0);
        return snap;
      };

      const b1 = runBlockout();
      const b2 = runBlockout();
      expect(b2.drawCalls, `blockout ${tier} draw calls`).toBe(b1.drawCalls);
      expect(b2.entries, `blockout ${tier} entries`).toEqual(b1.entries);
    }
  });
});
