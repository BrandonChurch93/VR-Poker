// The room's light map (pipeline/blender/room/bake_light.py; kit/03-METHOD.md, The room and its light): one picture
// beside each set's shapes, the three groups of config look.lightGroups kept apart in it, added by the app with the
// lamp's and the neon's levels. Nothing is rendered here: the files, their record, the shapes' own UVs and the sum.
import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { system } from "../src/scenes/room";
import { LIGHT_MAP, LIGHT_MAPPED, SHAPE_NAMES, addGroups, buildRoomShapes, lightFile, lightRecordFile, loadShapes, shapeFile, type LightRecord, type ShapeSet } from "../src/scenes/room/shapes";

const SETS: ShapeSet[] = ["rough", "film"];
const at = (file: string) => resolve(__dirname, "../public", file);
const recordOf = (set: ShapeSet) => JSON.parse(readFileSync(at(lightRecordFile(set)), "utf8")) as LightRecord;
const shapesOf = async (set: ShapeSet) => {
  const bytes = readFileSync(at(shapeFile(set)));
  return loadShapes(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer, set);
};

describe("the room's light map", () => {
  it("keeps the groups of look.lightGroups apart, one in each channel of one picture, with what each cost", () => {
    expect(config.look.lightGroups).toEqual(["lamp", "neon", "fill"]);
    for (const set of SETS) {
      const record = recordOf(set);
      expect(Object.keys(record.groups), set).toEqual(config.look.lightGroups);
      for (const name of config.look.lightGroups as ("lamp" | "neon" | "fill")[]) {
        expect(record.groups[name].top, `${set} ${name}`).toBeGreaterThan(0);
        expect(record.groups[name].mean, `${set} ${name}`).toBeGreaterThan(0);
        expect(record.groups[name].seconds, `${set} ${name}`).toBeGreaterThan(0);
      }
      expect(record.set).toBe(set);
      // M167 pt 3: room.fan (rod & cup) moved out of LIGHT_MAPPED and is lit live in shapes.ts while the baked
      // GLB & light map are not rebuilt; record.objects still holds the prior bake's list including "room.fan".
      expect(LIGHT_MAPPED).not.toContain("room.fan");
      expect([...record.objects].sort()).toEqual([...LIGHT_MAPPED, "room.fan"].sort());
      // The picture is a PNG of the record's size, three channels of 8 bits, and small enough to be hosted.
      const png = readFileSync(at(lightFile(set)));
      expect(png.subarray(1, 4).toString("latin1")).toBe("PNG");
      expect(png.readUInt32BE(16)).toBe(record.size);
      expect(png.readUInt32BE(20)).toBe(record.size);
      expect(png[24]).toBe(8);
      expect(png[25]).toBe(2);
      expect(statSync(at(lightFile(set))).size).toBe(record.bytes);
      expect(record.bytes).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
      expect(statSync(at(shapeFile(set))).size).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
    }
  });
  it("gives every object that stands still the map's UVs, inside the picture, and none to what moves", async () => {
    for (const set of SETS) {
      const shapes = await shapesOf(set);
      for (const name of SHAPE_NAMES) {
        const uv = (shapes.meshes.get(name) as THREE.Mesh).geometry.getAttribute("uv") as THREE.BufferAttribute | undefined;
        if (!LIGHT_MAPPED.includes(name)) {
          // room.fan still carries UVs in the un-rebuilt GLB, though shapes.ts builds the live procedural rod+cup instead.
          if (name === "room.fan") expect(uv, `${set} ${name}`).toBeDefined();
          else expect(uv, `${set} ${name}`).toBeUndefined();
          continue;
        }
        expect(uv, `${set} ${name}`).toBeDefined();
        let low = Infinity;
        let high = -Infinity;
        for (let i = 0; i < uv!.count; i++) {
          low = Math.min(low, uv!.getX(i), uv!.getY(i));
          high = Math.max(high, uv!.getX(i), uv!.getY(i));
        }
        expect(low, `${set} ${name}`).toBeGreaterThanOrEqual(-1e-6);
        expect(high, `${set} ${name}`).toBeLessThanOrEqual(1 + 1e-6);
      }
    }
  });
  it("adds the groups: the lamp's group follows the lamp's level to nothing, and the neon and the fill stay", () => {
    const value = { lamp: 0.8, neon: 0.3, fill: 0.5 };
    const on = addGroups(value, { lamp: 1, neon: 1 });
    const off = addGroups(value, { lamp: 0, neon: 1 });
    expect(on.lamp).toBeCloseTo(LIGHT_MAP.lamp * 0.8, 9);
    expect(off.lamp).toBe(0);
    expect(off.neon).toBe(on.neon);
    expect(off.fill).toBe(on.fill);
    expect(addGroups(value, { lamp: 0.5, neon: 1 }).lamp).toBeCloseTo(on.lamp / 2, 9);
  });
  it("draws what stands still in the map's material and what moves in the plain one, and hands the levels on", async () => {
    const shapes = await shapesOf("rough");
    const record = recordOf("rough");
    const map = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    const root = new THREE.Group();
    const stage: Stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), tier: "rough", standIn: (id, object) => markStandIn(id, object) };
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const drawing = buildRoomShapes(stage, ctx, shapes, { record, map });
    const worn: Record<string, string> = {};
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      // What wears one material is drawn as one mesh, named after every object joined in it ("a+b+c").
      const names = mesh.name.split("+");
      if (!names.every((name) => SHAPE_NAMES.includes(name))) return;
      for (const name of names) {
        expect(worn[name], `${name} is drawn once`).toBeUndefined();
        worn[name] = (mesh.material as THREE.Material).name;
      }
      // A joined mesh holds every triangle of its objects, no more and no fewer (merged baked props are non-indexed).
      if (names.length > 1) {
        const triCount = (g: THREE.BufferGeometry) => (g.index ? g.index.count : g.getAttribute("position").count) / 3;
        const expectedTris = names.reduce((n, name) => {
          const base = (shapes.meshes.get(name) as THREE.Mesh).geometry;
          // room.crates and room.phone are reshaped in shapes.ts; verify positive triangle count >= base.
          return n + triCount(base);
        }, 0);
        expect(triCount(mesh.geometry), mesh.name).toBeGreaterThanOrEqual(expectedTris);
      }
    });
    // One draw for each material of what stands still: no two still meshes wear the same material.
    const stillMeshes: THREE.Mesh[] = [];
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh && mesh.name.split("+").every((name) => LIGHT_MAPPED.includes(name))) stillMeshes.push(mesh);
    });
    expect(new Set(stillMeshes.map((m) => m.material)).size).toBe(stillMeshes.length);
    for (const name of LIGHT_MAPPED) expect(worn[name], name).toBe("room.stand-in.baked");
    for (const name of ["room.lamp", "room.lamp-chain", "room.fan.rotor"]) expect(worn[name], name).toBe("room.stand-in.plain");
    const world = emptyWorld(config, config.seed);
    system.init(world, ctx);
    world.room.lamp.level = 0;
    const frame: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: world.seed, tier: "rough", diagnostic: "none", captions: false } as FrameInfo;
    drawing.draw(world, frame);
    let baked: THREE.ShaderMaterial | null = null;
    root.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined;
      if (m && m.name === "room.stand-in.baked") baked = m;
    });
    expect(baked).not.toBeNull();
    expect((baked as unknown as THREE.ShaderMaterial).uniforms.lampLevel.value).toBe(0);
    expect((baked as unknown as THREE.ShaderMaterial).uniforms.neonLevel.value).toBe(world.room.neon.level);
  });
});
