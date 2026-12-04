// Wall shader regression tests: verifies wallsMaterial uniform wiring (Pass 7 corner AO +
// Pass 8 wall-prop contact AO), Film-vs-Rough shader parity, zero-emissive ?lamp=0 behavior,
// zero extra draw calls, and clean disposal of all resources.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { initRoom } from "../src/scenes/room";
import { places, shelf, shell, wallRelief } from "../src/scenes/room/layout";
import {
  buildRoomShapes,
  lightRecordFile,
  loadShapes,
  shapeFile,
  type LightRecord,
  type ShapeSet,
} from "../src/scenes/room/shapes";
import { wallsMaterial } from "../src/scenes/room/surfaces";
import { bakedLight } from "../src/world";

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

const compileWallsShader = (tier: Stage["tier"]) => {
  const lightMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  const baked = bakedLight(lightMap, [1, 1, 1]);
  const material = wallsMaterial(tier, baked);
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
      "#include <lights_fragment_begin>",
      "#include <lights_fragment_end>",
      "#endif",
      "#include <opaque_fragment>",
    ].join("\n"),
  };
  material.onBeforeCompile(shader as unknown as THREE.WebGLProgramParametersWithUniforms, {} as THREE.WebGLRenderer);
  return { material, lightMap, baked, shader };
};

describe("room wallsMaterial shader & contact AO regression", () => {
  it("wires all layout-derived geometry, bounds, and wall-prop contact AO uniforms identically across rough and film", () => {
    const calRow = places.find((p) => p.id === "calendar")!;
    const phoneRow = places.find((p) => p.id === "phone")!;
    const cordRow = places.find((p) => p.id === "phone.cord")!;
    const brk1Row = places.find((p) => p.id === "shelf.bracket.1")!;
    const brk2Row = places.find((p) => p.id === "shelf.bracket.2")!;

    const cacheKeys: string[] = [];
    for (const tier of ["rough", "film"] as const) {
      const { material, lightMap, shader } = compileWallsShader(tier);
      try {
        cacheKeys.push(material.customProgramCacheKey());
        const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;

        const wallGeom = u.uWallGeom.value as THREE.Vector4;
        expect(wallGeom.x).toBeCloseTo(wallRelief.baseboardHigh, 5);
        expect(wallGeom.y).toBeCloseTo(shell.ceiling, 5);
        expect(wallGeom.z).toBeCloseTo(shell.zBack, 5);

        const wallBounds = u.uWallBounds.value as THREE.Vector4;
        expect([wallBounds.x, wallBounds.y, wallBounds.z, wallBounds.w]).toEqual([
          shell.xLeft,
          shell.xRight,
          shell.zBack,
          shell.zOutside,
        ]);

        const shelfContact = u.uShelfContact.value as THREE.Vector4;
        expect(shelfContact.x).toBeCloseTo(shelf.z, 5);
        expect(shelfContact.y).toBeCloseTo(shelf.y, 5);
        expect(shelfContact.z).toBeCloseTo(shelf.length * 0.5, 5);

        const shelfBrackets = u.uShelfBrackets.value as THREE.Vector4;
        expect(shelfBrackets.x).toBeCloseTo(brk1Row.at[2], 5);
        expect(shelfBrackets.y).toBeCloseTo(brk2Row.at[2], 5);
        expect(shelfBrackets.z).toBeCloseTo(brk1Row.at[1], 5);
        expect(shelfBrackets.w).toBeCloseTo(brk1Row.size[1] * 0.5, 5);

        const calContact = u.uCalContact.value as THREE.Vector4;
        expect(calContact.x).toBeCloseTo(calRow.at[2], 5);
        expect(calContact.y).toBeCloseTo(calRow.at[1], 5);
        expect(calContact.z).toBeCloseTo(calRow.size[2] * 0.5, 5);
        expect(calContact.w).toBeCloseTo(calRow.size[1] * 0.5, 5);

        const phoneContact = u.uPhoneContact.value as THREE.Vector4;
        expect(phoneContact.x).toBeCloseTo(phoneRow.at[0], 5);
        expect(phoneContact.y).toBeCloseTo(phoneRow.at[1], 5);
        expect(phoneContact.z).toBeCloseTo(phoneRow.size[0] * 0.5, 5);
        expect(phoneContact.w).toBeCloseTo(phoneRow.size[1] * 0.5, 5);

        const cordContact = u.uPhoneCordContact.value as THREE.Vector4;
        expect(cordContact.x).toBeCloseTo(cordRow.at[0], 5);
        expect(cordContact.y).toBeCloseTo(cordRow.at[1], 5);
        expect(cordContact.z).toBeCloseTo(cordRow.size[0] * 0.5, 5);
        expect(cordContact.w).toBeCloseTo(cordRow.size[1] * 0.5, 5);

        // Verify all uniforms & contact-AO shader code are injected on compile.
        for (const key of [
          "uWallGeom",
          "uWallBounds",
          "uShelfContact",
          "uShelfBrackets",
          "uCalContact",
          "uPhoneContact",
          "uPhoneCordContact",
        ]) {
          expect(shader.uniforms[key], `${tier} missing compiled uniform ${key}`).toBeDefined();
          expect(shader.fragmentShader, `${tier} missing GLSL declaration ${key}`).toContain(`uniform vec4 ${key}`);
        }
        expect(shader.fragmentShader).toContain("float propAO = 0.0;");
        expect(shader.fragmentShader).toContain("isLeftWall");
        expect(shader.fragmentShader).toContain("isBackWall");
      } finally {
        material.dispose();
        lightMap.dispose();
      }
    }
    expect(cacheKeys[0]).toBe("world.room.walls.baked.v6");
    expect(cacheKeys[0]).toBe(cacheKeys[1]);
  });

  it("keeps wall contact AO purely albedo-modulated with zero self-emission at ?lamp=0", () => {
    const { material, lightMap, shader } = compileWallsShader("film");
    try {
      // Base material must not self-emit.
      expect(material.emissive.getHex()).toBe(0x000000);
      // Contact AO and corner AO must strictly modulate diffuseColor.rgb multiplicatively.
      expect(shader.fragmentShader).toContain("diffuseColor.rgb *= vec3(1.0 - propAO * 0.94, 1.0 - propAO * 1.00, 1.0 - propAO * 1.08);");
      expect(shader.fragmentShader).toContain("diffuseColor.rgb *= vec3(1.0 - cornerAO * 0.95, 1.0 - cornerAO * 1.00, 1.0 - cornerAO * 1.06);");
      // Baseboard specular sheen must be strictly gated on lampLevel > 0.001 and scaled by lampLevel.
      expect(shader.fragmentShader).toContain("if (flagged < 0.5 && lampLevel > 0.001 && wallBaseboardMask > 0.05)");
      expect(shader.fragmentShader).toContain("reflectedLight.directSpecular += lampLevel * uLampColour");
      // No additive emissive radiance injected by wallsMaterial.
      expect(shader.fragmentShader).not.toContain("totalEmissiveRadiance +=");
    } finally {
      material.dispose();
      lightMap.dispose();
    }
  });

  it("drives lampLevel to 0 at ?lamp=0, adds zero extra draw calls to room.walls, and disposes cleanly", async () => {
    for (const set of ["rough", "film"] as const) {
      const stage = makeStage(set);
      const ctx = makeCtx();
      const world = emptyWorld(config, config.seed);
      initRoom(world, ctx);
      const shapes = await shapesOf(set);
      const record = recordOf(set);
      const lightMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);

      const drawing = buildRoomShapes(stage, ctx, shapes, { record, map: lightMap });

      // Contact AO is folded into wallsMaterial: room.walls must remain a single mesh (0 extra draw calls).
      const wallMeshes: THREE.Mesh[] = [];
      drawing.parts["room.walls"].traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) wallMeshes.push(obj as THREE.Mesh);
      });
      expect(wallMeshes.length, `${set} room.walls draw count`).toBe(1);

      // Draw with lamp off (?lamp=0) and verify baked lampLevel uniform drops to 0.
      world.room.lamp.level = 0;
      drawing.draw(world, makeFrame(set));
      const wallMat = wallMeshes[0].material as THREE.MeshPhysicalMaterial;
      const wallUniforms = (wallMat as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
      expect(wallUniforms.lampLevel.value).toBe(0);
      expect(wallUniforms.uPhoneContact).toBeDefined();
      expect(wallUniforms.uShelfContact).toBeDefined();
      expect(wallUniforms.uCalContact).toBeDefined();

      // Verify clean disposal of walls material & geometry without leaking.
      let matDisposed = false;
      let geoDisposed = false;
      let mapDisposed = false;
      wallMat.addEventListener("dispose", () => {
        matDisposed = true;
      });
      wallMeshes[0].geometry.addEventListener("dispose", () => {
        geoDisposed = true;
      });
      lightMap.addEventListener("dispose", () => {
        mapDisposed = true;
      });

      drawing.dispose();

      expect(matDisposed).toBe(true);
      expect(geoDisposed).toBe(true);
      expect(mapDisposed).toBe(true);
      expect(stage.root.children.length).toBe(0);
    }
  });
});
