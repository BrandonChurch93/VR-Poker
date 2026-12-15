// The shared look and the stand-in flag. The room still flags every part as a stand-in, and some of those parts now
// wear a material of src/world/ (the walls, the wood, the steel, the floor, the lamp's shade, the smoke). In the
// `standins` view every one of them must be the one stand-in colour of src/core/parts.ts. Checked here without a
// browser: every material of the look that hangs on a marked mesh of the room takes the flag (`flagged` 1 and the
// colour) when the frame asks for `standins`, loses it again after, and its program writes that colour and no other.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { STAND_IN_COLOUR, STAND_IN_MARK, markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { system } from "../src/scenes/room";
import { buildRoomShapes, loadShapes, shapeFile, type RoomShapes } from "../src/scenes/room/shapes";
import { AT_FLAG, bakedLight, flagMaterial, worldMaterial } from "../src/world";

type Uniforms = Record<string, { value: unknown }>;
const uniformsOf = (material: THREE.Material): Uniforms | undefined => (material as unknown as { uniforms?: Uniforms }).uniforms;
const clock = clockNumbers();
const ctx: Ctx = { config, random: createRandom(config.seed), clock };
const frameOf = (world: World, more: Partial<FrameInfo> = {}): FrameInfo => ({ tick: world.tick, shutter: 0, next: null, frame: -1, seed: world.seed, tier: "rough", diagnostic: "none", captions: false, ...more });
const worldAt = (ticks: number): World => {
  const world = emptyWorld(config, config.seed);
  system.init(world, ctx);
  for (let tick = 0; tick < ticks; tick++) {
    system.step(world, stillInputs(tick, config), tick, ctx);
    world.tick = tick + 1;
  }
  return world;
};
/** The program a material of the look would be given: the hook is run on three.js's own physical or basic program. */
const programOf = (material: THREE.Material, lib: "physical" | "basic"): { vertexShader: string; fragmentShader: string; uniforms: Uniforms } => {
  const shader = { uniforms: {} as Uniforms, vertexShader: THREE.ShaderLib[lib].vertexShader, fragmentShader: THREE.ShaderLib[lib].fragmentShader };
  (material.onBeforeCompile as unknown as (s: typeof shader) => void)(shader);
  return shader;
};

describe("the shared look's materials in the `standins` view", () => {
  let shapes: RoomShapes;
  beforeAll(async () => {
    const bytes = readFileSync(resolve(__dirname, "../public", shapeFile("rough")));
    shapes = await loadShapes(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer, "rough");
  });

  it("flag every material of the room's marked meshes, the smoke's among them, and take the flag off again", () => {
    const root = new THREE.Group();
    const scene = new THREE.Scene();
    scene.add(root);
    const stage: Stage = { root, scene, camera: new THREE.PerspectiveCamera(), tier: "rough", standIn: (id, object) => markStandIn(id, object) };
    const drawing = buildRoomShapes(stage, ctx, shapes);
    const flaggedOnes = new Set<THREE.Material>();
    const marked = (o: THREE.Object3D | null): boolean => (o ? o.userData[STAND_IN_MARK] !== undefined || marked(o.parent) : false);
    const underSmoke = (o: THREE.Object3D | null): boolean => (o ? o === drawing.parts["room.smoke-in-the-room"] || underSmoke(o.parent) : false);
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      expect(marked(mesh), mesh.name).toBe(underSmoke(mesh));
      for (const material of [mesh.material].flat()) if (uniformsOf(material)?.flagged) flaggedOnes.add(material);
    });
    // The smoke's two materials, the room's plain one, and the shade's enamel carry the flag uniform (built here without the light map; the baked materials are checked below).
    const names = [...flaggedOnes].map((m) => m.name);
    expect(names).toEqual(expect.arrayContaining(["world.smoke.sheets", "world.smoke.threads", "room.stand-in.plain"]));
    expect([...flaggedOnes].some((m) => (m as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial && m.name === "room.stand-in.plain")).toBe(true);
    // No material of the look hangs on a marked mesh without the flag.
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !marked(mesh)) return;
      for (const material of [mesh.material].flat()) if (material.name.startsWith("world.") || material.defines?.W_BAKED !== undefined) expect(flaggedOnes.has(material), material.name).toBe(true);
    });
    const world = worldAt(10);
    drawing.draw(world, frameOf(world, { diagnostic: "standins" }));
    for (const material of flaggedOnes) {
      const name = material.name;
      const uniforms = uniformsOf(material) as Uniforms;
      expect(uniforms.flagged.value, name).toBe(1);
      const colour = (uniforms.uFlagColour ?? uniforms.colour).value as THREE.Color;
      expect(colour.getHex(), name).toBe(STAND_IN_COLOUR);
    }
    drawing.draw(world, frameOf(world));
    for (const material of flaggedOnes) expect((uniformsOf(material) as Uniforms).flagged.value, material.name).toBe(0);
  });

  it("write the stand-in colour and no other from a flagged program, baked or not, cloth or smoke", () => {
    for (const name of ["plaster", "enamel", "clay", "wool"] as const) {
      const material = worldMaterial(name, "rough");
      const program = programOf(material, "physical");
      expect(program.uniforms.flagged, name).toBe(uniformsOf(material)?.flagged);
      expect((program.uniforms.uFlagColour.value as THREE.Color).getHex(), name).toBe(STAND_IN_COLOUR);
      // The flag is the last word on the light, straight before the pixel is written.
      const at = program.fragmentShader.indexOf(AT_FLAG);
      expect(at, name).toBeGreaterThan(0);
      expect(program.fragmentShader.slice(at + AT_FLAG.length).trimStart().startsWith("#include <opaque_fragment>"), name).toBe(true);
      flagMaterial(material, true);
      expect(uniformsOf(material)?.flagged.value, name).toBe(1);
      flagMaterial(material, false);
      expect(uniformsOf(material)?.flagged.value, name).toBe(0);
    }
    // A baked material shares the one flag of the room's light map.
    const shared = bakedLight(null, [1, 1, 1]);
    for (const name of ["plaster", "wood", "steel", "floor"] as const) {
      const material = worldMaterial(name, "rough", { space: "room", baked: shared });
      const program = programOf(material, "physical");
      expect(program.uniforms.flagged, name).toBe(shared.flagged);
      expect(program.fragmentShader, name).toContain(AT_FLAG);
    }
    const root = new THREE.Group();
    const scene = new THREE.Scene();
    scene.add(root);
    const stage: Stage = { root, scene, camera: new THREE.PerspectiveCamera(), tier: "rough", standIn: (id, object) => markStandIn(id, object) };
    buildRoomShapes(stage, ctx, shapes);
    for (const name of ["world.smoke.sheets", "world.smoke.threads"]) {
      const mesh = root.getObjectByName(name) as THREE.Mesh;
      const program = programOf(mesh.material as THREE.Material, "basic");
      // Both the colour and how much of it is laid are mixed toward the flag: `mix(lit, uFlagColour, flagged)`.
      expect(program.fragmentShader, name).toContain("mix(lit, uFlagColour, flagged)");
      expect((program.uniforms.uFlagColour.value as THREE.Color).getHex(), name).toBe(STAND_IN_COLOUR);
    }
  });

  it("reads the file normal for triplanar weights on skinned clothes so wNormal matches wAt's frame (B627)", () => {
    for (const name of ["wool", "leather", "satin"] as const) {
      const material = worldMaterial(name, "rough");
      const program = programOf(material, "physical");
      // Object-space branch (#else of W_ROOM): wAt is bind-pose `transformed` (before skinning_vertex),
      // so wNormal must also be bind-pose `vec3(normal)`, not bone-turned `objectNormal`.
      const elseIdx = program.vertexShader.indexOf("#else");
      const endifIdx = program.vertexShader.indexOf("#endif", elseIdx);
      expect(elseIdx, name).toBeGreaterThan(0);
      const objBranch = program.vertexShader.slice(elseIdx, endifIdx);
      expect(objBranch, name).toContain("wAt = transformed;");
      expect(objBranch, name).toContain("wNormal = vec3(normal);");
      expect(objBranch, name).not.toContain("wNormal = objectNormal;");
      // wNormal is read solely for triplanar weights; shading/bump keeps the bone-turned view-space normal.
      const wNormalUses = program.fragmentShader.match(/\bwNormal\b/g) ?? [];
      expect(wNormalUses.length, name).toBe(2); // 1 declaration + 1 triplanar weight read
    }
  });
});
