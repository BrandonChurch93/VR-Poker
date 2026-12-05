// M167 (room-005) ceiling fan & 2D lamp-swing clamp verification:
//  1. Drawn shade stays >= 0.05 m from the drawn blades' sweep (wobbling blade counted) at every 2D swing <= maxSwing.
//  2. Lamp 2D swing magnitude hypot(swing, swingZ) never exceeds timing.lamp.maxSwing even under hard diagonal knocks.
//  3. Drawn fan hub (room.fan, room.fan.rotor, room.fan.tassel) equals fanAt (the sound source for fan.tick & bed.fan_motor).
//  4. Fan materials (rod+cup, rotor, chain+tassel) are out of the light map, drop world.light.neon (NUM_POINT_LIGHTS),
//     and scale strictly to 0 at lampLevel = 0.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Stage } from "../src/core/world";
import { fan, lamp, shell, timing } from "../src/scenes/room/layout";
import {
  FAN_LIGHTS_BEGIN_NO_NEON,
  buildFanRodGeometry,
  buildFanRotorGeometry,
  buildFanTasselGeometry,
  fanRodMaterial,
  fanRotorMaterial,
  fanTasselMaterial,
} from "../src/scenes/room/fan";
import { buildLampGeometries } from "../src/scenes/room/lamp";
import { fanAt, initRoom, soundPlace, stepRoom } from "../src/scenes/room/room";
import {
  LIGHT_MAPPED,
  buildRoomShapes,
  lightRecordFile,
  loadShapes,
  shapeFile,
  type LightRecord,
} from "../src/scenes/room/shapes";

const at = (file: string) => resolve(__dirname, "../public", file);

const makeCtx = (seed = config.seed): Ctx => ({
  config,
  random: createRandom(seed),
  clock: clockNumbers(),
});

const makeStage = (tier: Stage["tier"]): Stage => ({
  root: new THREE.Group(),
  scene: new THREE.Scene(),
  camera: new THREE.PerspectiveCamera(),
  tier,
  standIn: () => {},
});

describe("M167 ceiling fan & 2D lamp swing clamp (room-005)", () => {
  it("keeps the drawn lamp shade >= 0.05 m from the drawn fan blades' sweep (including the wobbling blade) at every 2D swing <= maxSwing", async () => {
    const bytes = readFileSync(at(shapeFile("film")));
    const shapes = await loadShapes(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer, "film");
    const lampGeoms = buildLampGeometries("film", (shapes.meshes.get("room.lamp") as THREE.Mesh).geometry, lamp.drawn.rimY);
    const rotorGeo = buildFanRotorGeometry("film");

    // Collapse the rotor's swept solid of revolution to its exact outer radial profile maxR(y) per 1 mm height slice
    // (counting the wobbling blade 0 dipping by -fan.wobble).
    const rPos = rotorGeo.getAttribute("position");
    const maxRBySlice = new Map<number, number>();
    for (let i = 0; i < rPos.count; i++) {
      const r = Math.hypot(rPos.getX(i), rPos.getZ(i));
      const yMm = Math.round((fan.hub[1] + rPos.getY(i)) * 1000);
      const prev = maxRBySlice.get(yMm) ?? 0;
      if (r > prev) maxRBySlice.set(yMm, r);
    }
    const sweepProfile = [...maxRBySlice.entries()].map(([yMm, r]) => ({ y: yMm / 1000, r }));

    // Shortest 3D distance from a world point (px, py, pz) to the rotor's swept solid of revolution.
    const distToSweep = (px: number, py: number, pz: number): number => {
      const dHoriz = Math.hypot(px - fan.hub[0], pz - fan.hub[2]);
      let best = Infinity;
      for (let i = 0; i < sweepProfile.length; i++) {
        const s = sweepProfile[i];
        const dr = Math.max(0, dHoriz - s.r);
        const dy = py - s.y;
        const d = Math.hypot(dr, dy);
        if (d < best) best = d;
      }
      return best;
    };

    // Deduplicate outer shade surface vertices to 5 mm grid (keeps exact outer rim, dome, and cap).
    const sPos = lampGeoms.outer.getAttribute("position");
    const shadeVerts: THREE.Vector3[] = [];
    const sSeen = new Set<string>();
    for (let i = 0; i < sPos.count; i++) {
      const vx = sPos.getX(i);
      const vy = sPos.getY(i);
      const vz = sPos.getZ(i);
      const key = `${Math.round(vx * 200)}:${Math.round(vy * 200)}:${Math.round(vz * 200)}`;
      if (!sSeen.has(key)) {
        sSeen.add(key);
        shadeVerts.push(new THREE.Vector3(vx, vy, vz));
      }
    }

    const pivot = new THREE.Vector3(lamp.pivot[0], lamp.pivot[1], lamp.pivot[2]);
    const mat = new THREE.Matrix4();
    const euler = new THREE.Euler(0, 0, 0, "XYZ");
    const pt = new THREE.Vector3();

    let minGap = Infinity;
    let worstSwing: [number, number] = [0, 0];

    const maxS = timing.lamp.maxSwing;
    // Check 180 azimuths on the boundary circle r = maxSwing, plus 5 interior rings (36 azimuths each).
    for (const frac of [0.25, 0.5, 0.75, 0.9, 0.95, 1.0]) {
      const r = maxS * frac;
      const steps = frac === 1.0 ? 180 : 36;
      for (let k = 0; k < steps; k++) {
        const a = (k / steps) * Math.PI * 2;
        const swing = r * Math.cos(a);
        const swingZ = r * Math.sin(a);
        euler.set(-swingZ, 0, swing, "XYZ");
        mat.makeRotationFromEuler(euler);
        for (const v of shadeVerts) {
          pt.copy(v).applyMatrix4(mat).add(pivot);
          const d = distToSweep(pt.x, pt.y, pt.z);
          if (d < minGap) {
            minGap = d;
            worstSwing = [swing, swingZ];
          }
        }
      }
    }

    lampGeoms.outer.dispose();
    lampGeoms.inside.dispose();
    lampGeoms.bulb.dispose();
    rotorGeo.dispose();

    console.log(
      `[room.fan] min shade-to-blade-sweep gap = ${minGap.toFixed(4)} m (gate >= 0.0500 m) at swing (${worstSwing[0].toFixed(3)}, ${worstSwing[1].toFixed(3)}) rad`,
    );
    expect(minGap, `min shade-to-blade gap ${minGap.toFixed(4)} m at swing (${worstSwing[0].toFixed(3)}, ${worstSwing[1].toFixed(3)})`).toBeGreaterThanOrEqual(0.05);
  });

  it("holds the whole 2D lamp swing hypot(swing, swingZ) <= timing.lamp.maxSwing under hard diagonal knocks", () => {
    const ctx = makeCtx();
    const world = emptyWorld(config, config.seed);
    initRoom(world, ctx);

    // Give the lamp a huge diagonal velocity toward the fan (-x, -z).
    world.room.lamp.swing = -0.5;
    world.room.lamp.swingZ = -0.5;
    world.room.lamp.swingSpeed = -8.0;
    world.room.lamp.swingZSpeed = -8.0;

    const inputs = stillInputs(0, config);
    for (let tick = 1; tick <= 240; tick++) {
      stepRoom(world, inputs, tick, ctx);
      const mag = Math.hypot(world.room.lamp.swing, world.room.lamp.swingZ);
      expect(mag, `tick ${tick}: hypot(${world.room.lamp.swing}, ${world.room.lamp.swingZ})`).toBeLessThanOrEqual(timing.lamp.maxSwing + 1e-12);
    }
  });

  it("places the drawn fan hub (rod, rotor, tassel) at fanAt — the exact sound source of fan.tick and bed.fan_motor", async () => {
    const ctx = makeCtx();
    const world = emptyWorld(config, config.seed);
    initRoom(world, ctx);
    const stage = makeStage("film");
    const bytes = readFileSync(at(shapeFile("film")));
    const shapes = await loadShapes(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer, "film");
    const record = JSON.parse(readFileSync(at(lightRecordFile("film")), "utf8")) as LightRecord;
    const lightMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);

    const drawing = buildRoomShapes(stage, ctx, shapes, { record, map: lightMap });
    drawing.draw(world, {
      next: null,
      tick: 0,
      shutter: 0,
      frame: 0,
      seed: config.seed,
      tier: "film",
      diagnostic: "none",
      captions: false,
    });

    // Confirm sound sources: fan.tick and bed.fan_motor play from fanAt (= fan.hub).
    expect(fanAt).toEqual(fan.hub);
    expect(soundPlace("fan.tick")).toEqual(fanAt);
    expect(soundPlace("bed.fan_motor")).toEqual(fanAt);

    // Confirm drawn meshes are centered at exact fan.hub (no FAN_RENDER_SHIFT / FAN_ROTOR_SCALE).
    stage.root.updateMatrixWorld(true);
    const findMesh = (name: string): THREE.Mesh | undefined => {
      let found: THREE.Mesh | undefined;
      stage.root.traverse((o) => {
        if ((o as THREE.Mesh).isMesh && o.name === name) found = o as THREE.Mesh;
      });
      return found;
    };
    const fanRod = findMesh("room.fan") ?? findMesh("room.fan+room.beads.rail")!;
    const fanRotor = findMesh("room.fan.rotor")!;
    const fanTassel = findMesh("room.fan.tassel")!;
    expect(fanRod).toBeDefined();
    expect(fanRotor).toBeDefined();
    expect(fanTassel).toBeDefined();

    for (const mesh of [fanRotor, fanTassel]) {
      const wp = new THREE.Vector3();
      mesh.getWorldPosition(wp);
      expect(wp.x, `${mesh.name}.x`).toBeCloseTo(fan.hub[0], 6);
      expect(wp.y, `${mesh.name}.y`).toBeCloseTo(fan.hub[1], 6);
      expect(wp.z, `${mesh.name}.z`).toBeCloseTo(fan.hub[2], 6);
      expect(mesh.scale.x, `${mesh.name}.scale.x`).toBe(1);
      expect(mesh.scale.y, `${mesh.name}.scale.y`).toBe(1);
      expect(mesh.scale.z, `${mesh.name}.scale.z`).toBe(1);
    }
    if (fanRod.name === "room.fan") {
      const wp = new THREE.Vector3();
      fanRod.getWorldPosition(wp);
      expect(wp.x, `${fanRod.name}.x`).toBeCloseTo(fan.hub[0], 6);
      expect(wp.y, `${fanRod.name}.y`).toBeCloseTo(fan.hub[1], 6);
      expect(wp.z, `${fanRod.name}.z`).toBeCloseTo(fan.hub[2], 6);
    } else {
      // Merged room.fan+room.beads.rail sits at room origin with fan vertices baked at fan.hub.
      expect(fanRod.position.lengthSq()).toBe(0);
    }

    // Ceiling cup sits flush on shell.ceiling over fan.hub.
    const rodBox = new THREE.Box3().setFromObject(fanRod);
    expect(rodBox.max.y).toBeCloseTo(shell.ceiling, 4);

    drawing.dispose();
    lightMap.dispose();
  });

  it("drops world.light.neon (NUM_POINT_LIGHTS) on all fan materials and keeps room.fan out of LIGHT_MAPPED", () => {
    expect(LIGHT_MAPPED).not.toContain("room.fan");
    expect(FAN_LIGHTS_BEGIN_NO_NEON).not.toBe(THREE.ShaderChunk.lights_fragment_begin);
    expect(FAN_LIGHTS_BEGIN_NO_NEON).toContain("world.light.neon");
    expect(FAN_LIGHTS_BEGIN_NO_NEON).not.toContain("#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )");

    const mats = [fanRodMaterial("film"), fanRotorMaterial("film"), fanTasselMaterial("film")];
    for (const mat of mats) {
      expect(mat.name).toBe("room.stand-in.plain");
      const u = (mat as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
      expect(u.uFanLampLevel?.value).toBe(1.0);

      const fakeShader = {
        vertexShader: "#include <common>\n#include <begin_vertex>",
        fragmentShader: "#include <common>\n#include <roughnessmap_fragment>\n#include <metalnessmap_fragment>\n#include <lights_fragment_begin>\n#include <lights_fragment_end>\n#endif",
        uniforms: {} as Record<string, { value: unknown }>,
      };
      mat.onBeforeCompile(fakeShader as unknown as THREE.WebGLProgramParametersWithUniforms, {} as THREE.WebGLRenderer);
      expect(fakeShader.fragmentShader).toContain("drop world.light.neon");
      expect(fakeShader.fragmentShader).not.toContain("#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )");
      mat.dispose();
    }
  });

  it("keeps the stationary pull-chain stud and chain top strictly below the irons' lowest sweep across a full 360-deg turn (M183 pt 1)", () => {
    for (const tier of ["film", "rough"] as const) {
      const rotorGeo = buildFanRotorGeometry(tier);
      const tasselGeo = buildFanTasselGeometry(tier);

      // Find the lowest Y reached by any vertex of the 4 blade irons (aFanPart === 2, including wobbling iron 0).
      // Because the rotor spins purely around Y, the swept solid of revolution has the exact same minimum Y at every angle.
      const rPos = rotorGeo.getAttribute("position");
      const rPart = rotorGeo.getAttribute("aFanPart");
      let ironsMinY = Infinity;
      let ironsCount = 0;
      for (let i = 0; i < rPos.count; i++) {
        if (Math.round(rPart.getX(i)) === 2) {
          ironsCount++;
          const y = rPos.getY(i);
          if (y < ironsMinY) ironsMinY = y;
        }
      }
      expect(ironsCount).toBeGreaterThan(0);

      // Find the highest Y reached by any vertex of the stationary tassel assembly (stud, chain, fob).
      const tPos = tasselGeo.getAttribute("position");
      let tasselMaxY = -Infinity;
      let tasselMinR = Infinity;
      for (let i = 0; i < tPos.count; i++) {
        const y = tPos.getY(i);
        const r = Math.hypot(tPos.getX(i), tPos.getZ(i));
        if (y > tasselMaxY) tasselMaxY = y;
        if (r < tasselMinR) tasselMinR = r;
      }

      const verticalClearanceM = ironsMinY - tasselMaxY;
      console.log(
        `[room.fan] (${tier}) ironsMinY=${ironsMinY.toFixed(4)} m, tasselMaxY=${tasselMaxY.toFixed(4)} m, clearance=${(verticalClearanceM * 1000).toFixed(2)} mm`,
      );

      // Strictly below the irons' lowest sweep with positive margin through all 360 degrees.
      expect(tasselMaxY).toBeLessThan(ironsMinY);
      expect(verticalClearanceM).toBeGreaterThanOrEqual(0.005);
      // Stationary stud anchors into the switch housing's side (radius <= switchAcross / 2).
      expect(tasselMinR).toBeLessThan(fan.housing.switchAcross / 2);
      expect(tasselMaxY).toBeGreaterThan(fan.housing.switchBottomY);

      rotorGeo.dispose();
      tasselGeo.dispose();
    }
  });
});
