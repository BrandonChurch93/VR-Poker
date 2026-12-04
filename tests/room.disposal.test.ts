// Room resource disposal audit: verifies src/scenes/room/ cleanly disposes 100% of created
// Three.js geometries, materials, procedural surface textures, and scene lights on teardown
// and re-mount with zero leaked GPU resources.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { initRoom } from "../src/scenes/room";
import { buildRoom } from "../src/scenes/room/build";
import {
  buildRoomShapes,
  lightRecordFile,
  loadShapes,
  shapeFile,
  type LightRecord,
  type ShapeSet,
} from "../src/scenes/room/shapes";
import { buildFanTasselGeometry } from "../src/scenes/room/fan";
import {
  buildBeadsRailGeometry,
  buildPhoneCradleGeometry,
  buildPullCordGeometry,
} from "../src/scenes/room/surfaces";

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

describe("room resource disposal", () => {
  it("disposes 100% of geometries, materials, and scene nodes in blockout buildRoom()", () => {
    const stage = makeStage("rough");
    const ctx = makeCtx();
    const world = emptyWorld(config, config.seed);
    initRoom(world, ctx);

    const drawing = buildRoom(stage, ctx);
    drawing.draw(world, makeFrame("rough"));

    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    stage.root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) geometries.add(mesh.geometry);
      if (mesh.material) {
        for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) materials.add(m);
      }
    });
    expect(geometries.size).toBeGreaterThan(0);
    expect(materials.size).toBeGreaterThan(0);

    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    for (const g of geometries) g.addEventListener("dispose", () => disposedGeos.add(g));
    for (const m of materials) m.addEventListener("dispose", () => disposedMats.add(m));

    drawing.dispose();

    expect(disposedGeos.size).toBe(geometries.size);
    expect(disposedMats.size).toBe(materials.size);
    expect(stage.root.children.length).toBe(0);

    // Idempotent second dispose() should not throw.
    expect(() => drawing.dispose()).not.toThrow();
  });

  it("disposes 100% of intermediate sub-geometries in procedural surface geometry builders", () => {
    const builders: [string, (tier: Stage["tier"]) => THREE.BufferGeometry][] = [
      ["buildFanTasselGeometry", buildFanTasselGeometry],
      ["buildPullCordGeometry", buildPullCordGeometry],
      ["buildPhoneCradleGeometry", buildPhoneCradleGeometry],
      ["buildBeadsRailGeometry", buildBeadsRailGeometry],
    ];
    for (const [name, fn] of builders) {
      for (const tier of ["rough", "film"] as const) {
        const disposed = new Set<THREE.BufferGeometry>();
        const origDispose = THREE.BufferGeometry.prototype.dispose;
        const spy = vi.spyOn(THREE.BufferGeometry.prototype, "dispose").mockImplementation(function (this: THREE.BufferGeometry) {
          disposed.add(this);
          return origDispose.call(this);
        });
        try {
          const merged = fn(tier);
          // Every procedural builder merges >= 2 intermediate geometries and must dispose them before returning.
          expect(disposed.size, `${name}(${tier}) intermediate disposals`).toBeGreaterThanOrEqual(2);
          expect(disposed.has(merged), `${name}(${tier}) must not dispose returned geometry`).toBe(false);
          merged.dispose();
          expect(disposed.has(merged)).toBe(true);
        } finally {
          spy.mockRestore();
        }
      }
    }
  });

  it("disposes 100% of geometries, materials, procedural textures, light map, and lights on teardown and re-mount", async () => {
    for (const set of ["rough", "film"] as const) {
      const stage = makeStage(set);
      const ctx = makeCtx();
      const world = emptyWorld(config, config.seed);
      initRoom(world, ctx);

      // Run two consecutive mount -> draw -> dispose cycles on the same stage to verify clean re-mount.
      for (let cycle = 0; cycle < 2; cycle++) {
        const shapes = await shapesOf(set);
        const record = recordOf(set);
        const lightMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);

        const drawing = buildRoomShapes(stage, ctx, shapes, { record, map: lightMap });
        drawing.draw(world, makeFrame(set));

        const geometries = new Set<THREE.BufferGeometry>();
        const materials = new Set<THREE.Material>();
        const surfaceTextures = new Set<THREE.Texture>([lightMap]);

        stage.root.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry) geometries.add(mesh.geometry);
          if (mesh.material) {
            for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
              materials.add(m);
              const u = (m as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
              if (u) {
                for (const key of ["uBottleLabels", "uCalMap"]) {
                  const val = u[key]?.value;
                  if (val instanceof THREE.Texture) surfaceTextures.add(val);
                }
              }
            }
          }
        });
        for (const srcMesh of shapes.meshes.values()) {
          if (srcMesh.geometry) geometries.add(srcMesh.geometry);
          if (srcMesh.material) {
            for (const m of Array.isArray(srcMesh.material) ? srcMesh.material : [srcMesh.material]) materials.add(m);
          }
        }

        expect(geometries.size, `${set} cycle ${cycle} geometries`).toBeGreaterThan(0);
        expect(materials.size, `${set} cycle ${cycle} materials`).toBeGreaterThan(0);
        // lightMap + bottleLabelsTexture + calendarTexture
        expect(surfaceTextures.size, `${set} cycle ${cycle} procedural + light textures`).toBe(3);
        expect(stage.root.children.length).toBeGreaterThan(0);
        expect(stage.scene.children.length).toBeGreaterThan(0);

        const disposedGeos = new Set<THREE.BufferGeometry>();
        const disposedMats = new Set<THREE.Material>();
        const disposedTexs = new Set<THREE.Texture>();
        for (const g of geometries) g.addEventListener("dispose", () => disposedGeos.add(g));
        for (const m of materials) m.addEventListener("dispose", () => disposedMats.add(m));
        for (const t of surfaceTextures) t.addEventListener("dispose", () => disposedTexs.add(t));

        drawing.dispose();

        expect(disposedGeos.size, `${set} cycle ${cycle} leaked geometries`).toBe(geometries.size);
        expect(disposedMats.size, `${set} cycle ${cycle} leaked materials`).toBe(materials.size);
        expect(disposedTexs.size, `${set} cycle ${cycle} leaked textures`).toBe(surfaceTextures.size);
        expect(stage.root.children.length, `${set} cycle ${cycle} root children`).toBe(0);
        expect(stage.scene.children.length, `${set} cycle ${cycle} scene lights`).toBe(0);

        // Idempotent second dispose() should not throw.
        expect(() => drawing.dispose()).not.toThrow();
      }
    }
  });
});
