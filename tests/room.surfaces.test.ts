// Wall & floor shader regression tests: verifies wallsMaterial (Pass 7 corner AO +
// Pass 8 wall-prop contact AO) and floorMaterial (Pass 9 perimeter/crate/keg contact AO)
// uniform wiring, Film-vs-Rough shader parity, zero-emissive ?lamp=0 behavior,
// strict room draw-call budget stability, and clean disposal of all resources.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { initRoom } from "../src/scenes/room";
import { door, places, shelf, shell, wallRelief } from "../src/scenes/room/layout";
import {
  PROPOSED_SHARE,
  buildRoomShapes,
  lightRecordFile,
  loadShapes,
  shapeFile,
  type LightRecord,
  type ShapeSet,
} from "../src/scenes/room/shapes";
import { floorMaterial, wallsMaterial } from "../src/scenes/room/surfaces";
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
    expect(cacheKeys[0]).toBe("world.room.walls.baked.v7");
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

const compileFloorShader = (tier: Stage["tier"]) => {
  const lightMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  const baked = bakedLight(lightMap, [1, 1, 1]);
  const material = floorMaterial(tier, baked);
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

describe("room floorMaterial shader, contact AO & draw-call budget regression", () => {
  it("wires all layout-derived perimeter, crate, and keg contact AO uniforms identically across rough and film", () => {
    const crateExpectations: Array<[string, string]> = [
      ["uCrateBack1", "crates.back.1.1"],
      ["uCrateBack2", "crates.back.2.1"],
      ["uCrateBack3", "crates.back.3.1"],
      ["uCrateRight1", "crates.right.1.1"],
      ["uCrateRight2", "crates.right.2.1"],
    ];
    const kegExpectations: Array<[string, string]> = [
      ["uKegBackLeft", "kegs.back.left.1"],
      ["uKegBackRight", "kegs.back.right.1"],
      ["uKegRight", "kegs.right.1"],
    ];

    const cacheKeys: string[] = [];
    for (const tier of ["rough", "film"] as const) {
      const { material, lightMap, shader } = compileFloorShader(tier);
      try {
        cacheKeys.push(material.customProgramCacheKey());
        const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;

        const floorBounds = u.uFloorBounds.value as THREE.Vector4;
        expect([floorBounds.x, floorBounds.y, floorBounds.z, floorBounds.w]).toEqual([
          shell.xLeft,
          shell.xRight,
          shell.zBack,
          shell.zOutside,
        ]);

        const floorDoor = u.uFloorDoor.value as THREE.Vector4;
        expect(floorDoor.x).toBeCloseTo(door.x, 5);
        expect(floorDoor.y).toBeCloseTo(door.width * 0.5, 5);
        expect(floorDoor.z).toBeCloseTo(shell.zBack, 5);

        for (const [uniformKey, placeId] of crateExpectations) {
          const row = places.find((p) => p.id === placeId)!;
          const v = u[uniformKey].value as THREE.Vector4;
          expect(v.x, `${tier} ${uniformKey}.x`).toBeCloseTo(row.at[0], 5);
          expect(v.y, `${tier} ${uniformKey}.y`).toBeCloseTo(row.at[2], 5);
          expect(v.z, `${tier} ${uniformKey}.z`).toBeCloseTo(row.size[0] * 0.5, 5);
          expect(v.w, `${tier} ${uniformKey}.w`).toBeCloseTo(row.size[2] * 0.5, 5);
        }

        for (const [uniformKey, placeId] of kegExpectations) {
          const row = places.find((p) => p.id === placeId)!;
          const v = u[uniformKey].value as THREE.Vector4;
          expect(v.x, `${tier} ${uniformKey}.x`).toBeCloseTo(row.at[0], 5);
          expect(v.y, `${tier} ${uniformKey}.y`).toBeCloseTo(row.at[2], 5);
          expect(v.z, `${tier} ${uniformKey}.z`).toBeCloseTo(row.size[0] * 0.5, 5);
        }

        for (const key of [
          "uFloorBounds",
          "uFloorDoor",
          ...crateExpectations.map(([k]) => k),
          ...kegExpectations.map(([k]) => k),
        ]) {
          expect(shader.uniforms[key], `${tier} missing compiled uniform ${key}`).toBeDefined();
          expect(shader.fragmentShader, `${tier} missing GLSL declaration ${key}`).toContain(`uniform vec4 ${key}`);
        }
        expect(shader.fragmentShader).toContain("float floorContactAO = 0.0;");
        expect(shader.fragmentShader).toContain("float perimAO =");
        expect(shader.fragmentShader).toContain("float crateAO = 0.0;");
        expect(shader.fragmentShader).toContain("float kegAO = 0.0;");
      } finally {
        material.dispose();
        lightMap.dispose();
      }
    }
    expect(cacheKeys[0]).toBe("world.room.floor.baked.v2");
    expect(cacheKeys[0]).toBe(cacheKeys[1]);
  });

  it("keeps floor contact AO purely albedo-modulated with zero self-emission at ?lamp=0", () => {
    const { material, lightMap, shader } = compileFloorShader("film");
    try {
      expect(material.emissive.getHex()).toBe(0x000000);
      expect(shader.fragmentShader).toContain(
        "diffuseColor.rgb *= vec3(1.0 - floorContactAO * 0.94, 1.0 - floorContactAO * 1.00, 1.0 - floorContactAO * 1.08);",
      );
      expect(shader.fragmentShader).toContain("floorVarnishMask *= (1.0 - floorContactAO * 0.85);");
      expect(shader.fragmentShader).toContain("if (flagged < 0.5 && lampLevel > 0.001 && floorVarnishMask > 0.05)");
      expect(shader.fragmentShader).toContain("reflectedLight.directSpecular += lampLevel * uLampColour");
      expect(shader.fragmentShader).not.toContain("totalEmissiveRadiance +=");
    } finally {
      material.dispose();
      lightMap.dispose();
    }
  });

  it("drives lampLevel to 0 at ?lamp=0, preserves strict room mesh count, and disposes cleanly", async () => {
    const totalRoomMeshCounts: number[] = [];
    for (const set of ["rough", "film"] as const) {
      const stage = makeStage(set);
      const ctx = makeCtx();
      const world = emptyWorld(config, config.seed);
      initRoom(world, ctx);
      const shapes = await shapesOf(set);
      const record = recordOf(set);
      const lightMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);

      const drawing = buildRoomShapes(stage, ctx, shapes, { record, map: lightMap });

      // Contact AO is folded into floorMaterial: room.floor remains a single mesh (0 extra meshes).
      const floorMeshes: THREE.Mesh[] = [];
      drawing.parts["room.floor"].traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) floorMeshes.push(obj as THREE.Mesh);
      });
      expect(floorMeshes.length, `${set} room.floor mesh count`).toBe(1);

      // Strict room mesh count stability across the entire baked room assembly (M163 8(b): counts
      // scene-graph meshes in room, 24 total; full-frame renderer draw calls per sample are ~244).
      let roomMeshes = 0;
      stage.root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) roomMeshes++;
      });
      totalRoomMeshCounts.push(roomMeshes);
      // B1064 merged default: Film: 13 room meshes + 2 smoke = 15. Rough: 11 room meshes + 2 smoke = 13 (-9 draws vs unmerged).
      const expectedMeshes = set === "rough" ? 13 : 15;
      expect(roomMeshes, `${set} total room mesh count`).toBe(expectedMeshes);

      // Drive ?lamp=0 and verify floor lampLevel drops to 0 with all floor AO uniforms wired.
      world.room.lamp.level = 0;
      drawing.draw(world, makeFrame(set));
      const floorMat = floorMeshes[0].material as THREE.MeshPhysicalMaterial;
      const floorUniforms = (floorMat as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
      expect(floorUniforms.lampLevel.value).toBe(0);
      expect(floorUniforms.uFloorBounds).toBeDefined();
      expect(floorUniforms.uCrateRight1).toBeDefined();
      expect(floorUniforms.uKegRight).toBeDefined();

      // Verify clean disposal of floor material, geometry, and lightMap without leaking.
      let matDisposed = false;
      let geoDisposed = false;
      let mapDisposed = false;
      floorMat.addEventListener("dispose", () => {
        matDisposed = true;
      });
      floorMeshes[0].geometry.addEventListener("dispose", () => {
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
    // B1064 merged default: rough has 11 room + 2 smoke = 13 meshes; film has 13 room + 2 smoke = 15 meshes.
    expect(totalRoomMeshCounts[0]).toBe(13);
    expect(totalRoomMeshCounts[1]).toBe(15);
  });

  it("B1064 flag-off road ({ mergeDraws: false }) keeps all unmerged room draws intact and disposes cleanly", async () => {
    for (const set of ["rough", "film"] as const) {
      const shapes = await shapesOf(set);
      const record = recordOf(set);
      const lightMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
      const stage = makeStage(set);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      const world = emptyWorld(config, config.seed);
      initRoom(world, ctx);
      const drawing = buildRoomShapes(stage, ctx, shapes, { record, map: lightMap }, { mergeDraws: false });
      drawing.draw(world, makeFrame(set));

      let roomMeshes = 0;
      const names = new Set<string>();
      stage.root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          roomMeshes++;
          names.add(obj.name);
        }
      });
      // Unmerged: rough = 20 room + 2 smoke = 22; film = 22 room + 2 smoke = 24.
      expect(roomMeshes, `${set} unmerged mesh count`).toBe(set === "rough" ? PROPOSED_SHARE.drawCalls + 2 : PROPOSED_SHARE.drawCalls + 4);
      for (const expected of ["room.radio", "room.crates", "room.lamp.bulb", "room.lamp.inside", "room.fan", "room.beads.rail"]) {
        expect(names.has(expected), `${set} unmerged has ${expected}`).toBe(true);
      }
      drawing.dispose();
      expect(stage.root.children.length).toBe(0);
    }
  });

  it("M176 Touch 5: wallsMaterial plaster/albedo fade uses fixed seat eye, never live cameraPosition", () => {
    for (const tier of ["rough", "film"] as const) {
      const { shader, material, lightMap } = compileWallsShader(tier);
      const start = shader.fragmentShader.indexOf("#include <color_fragment>");
      const end = shader.fragmentShader.indexOf("#include <roughnessmap_fragment>");
      expect(start).toBeGreaterThanOrEqual(0);
      expect(end).toBeGreaterThan(start);
      // Strip single-line comments before asserting zero live cameraPosition reads in wall plaster/albedo
      const albedoCode = shader.fragmentShader
        .slice(start, end)
        .replace(/\/\/[^\n]*/g, "");
      expect(albedoCode).not.toContain("cameraPosition");
      expect(albedoCode).toContain("length(vec3(0.0, 1.2, 0.9) - wRoom)");
      material.dispose();
      lightMap.dispose();
    }
  });
});
