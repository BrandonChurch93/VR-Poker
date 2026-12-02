// The point of light on a built eye (src/world/lights.ts, `eyesPoint`; the manager's M70). The built Sal's eyeball
// has no cornea and its upper lid covers the bulb's mirror point, so a material that says the eyes' word takes the
// wide light's mirror term at the place a cornea would show it. These tests hold: when the key is read, which
// light's lines it changes, that a material that does not say the word is lit by three.js's own lines, where the
// point falls for the measured eye, and that no light is added.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { look } from "../src/core/config";
import { buildLights, eyeMaterial, worldMaterial } from "../src/world";
import { EYE_FROM_BULB, EYE_OWN_POINT, eyesPointPars, wideShade, wideShadeLines } from "../src/world/lights";

/** three.js's own lines, read before any light is built. */
const STOCK_CHUNK = THREE.ShaderChunk.lights_fragment_begin;
const STOCK_PARS = THREE.ShaderChunk.lights_pars_begin;
const DIRECT = "RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );";
const WORDS = "#if defined( W_EYE_FROM_BULB ) && defined( STANDARD ) && ! defined( W_EYE_OWN_POINT )";
const shadow = { nearM: 0.58, farM: 1.05 };
const count = (text: string, part: string): number => text.split(part).length - 1;

describe("the point of light on a built eye", () => {
  it("is read only with the eyes' key on, and only for a share above 0 and under 1", () => {
    expect(wideShade({ upM: 0.5, eyesFromBulb: true, eyesPoint: { cornea: 0.1 }, shadow })).toEqual({ takeBelow: false, fadeFromDepth: 1, eyesFromBulbM: 0.5, eyesPoint: { cornea: 0.1 } });
    expect(wideShade({ upM: 0.5, eyesFromBulb: false, eyesPoint: { cornea: 0.1 }, shadow }).eyesPoint).toBeUndefined();
    expect(wideShade({ upM: 0.5, eyesPoint: { cornea: 0.1 }, shadow }).eyesPoint).toBeUndefined();
    expect(wideShade({ upM: 0.5, eyesFromBulb: true, shadow }).eyesPoint).toBeUndefined();
    expect(wideShade({ upM: 0.5, eyesFromBulb: true, eyesPoint: {}, shadow }).eyesPoint).toBeUndefined();
    expect(wideShade({ upM: 0.5, eyesFromBulb: true, eyesPoint: { cornea: 0 }, shadow }).eyesPoint).toBeUndefined();
    expect(wideShade({ upM: 0.5, eyesFromBulb: true, eyesPoint: { cornea: 1 }, shadow }).eyesPoint).toBeUndefined();
    // The file's own key, as it stands: on, and a share that is in range.
    const now = wideShade();
    expect(now.eyesFromBulbM).toBeGreaterThan(0);
    expect(now.eyesPoint?.cornea).toBeGreaterThan(0);
    expect(now.eyesPoint?.cornea).toBeLessThan(1);
  });
  it("changes the spot lights' one call, for the wide light only, behind the material's own words", () => {
    const off = wideShadeLines(STOCK_CHUNK, { takeBelow: true, fadeFromDepth: 1, eyesFromBulbM: 0.5 }) as string;
    const on = wideShadeLines(STOCK_CHUNK, { takeBelow: true, fadeFromDepth: 1, eyesFromBulbM: 0.5, eyesPoint: { cornea: 0.1 } }) as string;
    expect(count(off, WORDS)).toBe(0);
    expect(count(on, WORDS)).toBe(1);
    // The call stands three times where it stood once: the wide light's own, every other spot's, and the one a
    // material that does not say the words is given.
    expect(count(on, DIRECT)).toBe(count(STOCK_CHUNK, DIRECT) + 2);
    expect(on).toContain("\tif ( UNROLLED_LOOP_INDEX == 1 ) {\n\t\t\t\tvec3 wForward = normalize( normalMatrix * vec3( 0.0, 0.0, 1.0 ) );");
    // It stands in the spot lights' loop: after the spot's own first line and before the next kind of light.
    const at = on.indexOf(WORDS);
    expect(at).toBeGreaterThan(on.indexOf("getSpotLightInfo( spotLight, geometryPosition, directLight );"));
    expect(at).toBeLessThan(on.indexOf("NUM_DIR_LIGHTS > 0"));
    // What the preprocessor leaves for a material that does not say the words is the chunk without the key.
    const plain = on.replace(/\n#if defined\( W_EYE_FROM_BULB \) && defined\( STANDARD \) && ! defined\( W_EYE_OWN_POINT \)\n[\s\S]*?\n#else\n\t\t\t(RE_Direct[^\n]*)\n#endif/, "$1");
    expect(plain).toBe(off);
    // The eye's shading keeps the ball's own normal and one mirror term is drawn: the first call's mirror term is
    // put back to what it was, the second call's unmirrored light is put back to the first's.
    const lines = on.slice(at, on.indexOf("#else", at));
    expect(lines.indexOf("vec3 wMirrored = reflectedLight.directSpecular;")).toBeLessThan(lines.indexOf(DIRECT));
    expect(lines.indexOf("reflectedLight.directSpecular = wMirrored;")).toBeGreaterThan(lines.indexOf(DIRECT));
    expect(lines).toContain("RE_Direct( directLight, geometryPosition, wCornea, geometryViewDir, wCornea, material, reflectedLight );\n\t\t\t\t\treflectedLight.directDiffuse = wGiven;");
    // A least roughness is the wide light's mirror term's alone: a copy of the material, never the material.
    const wide = wideShadeLines(STOCK_CHUNK, { takeBelow: true, fadeFromDepth: 1, eyesFromBulbM: 0.5, eyesPoint: { cornea: 0.1, roughness: 0.1 } }) as string;
    expect(wide).toMatch(/PhysicalMaterial wWet = material;\n\t+wWet\.roughness = max\( material\.roughness, 0\.100000 \);/);
    expect(wide).toContain("RE_Direct( directLight, geometryPosition, wCornea, geometryViewDir, wCornea, wWet, reflectedLight );");
    expect(count(wide, "wWet")).toBe(3);
    expect(count(wide, DIRECT)).toBe(count(on, DIRECT));
    expect(count(on, "wWet")).toBe(0);
    expect(wideShade({ upM: 0.5, eyesFromBulb: true, eyesPoint: { cornea: 0.1, roughness: 0.1 }, shadow }).eyesPoint).toEqual({ cornea: 0.1, roughness: 0.1 });
    expect(wideShade({ upM: 0.5, eyesFromBulb: true, eyesPoint: { cornea: 0.1, roughness: 0 }, shadow }).eyesPoint).toEqual({ cornea: 0.1 });
    expect(wideShade({ upM: 0.5, eyesFromBulb: true, eyesPoint: { cornea: 0.1, roughness: 7 }, shadow }).eyesPoint).toEqual({ cornea: 0.1, roughness: 1 });
    // Not without the eyes' key.
    expect(wideShadeLines(STOCK_CHUNK, { takeBelow: true, fadeFromDepth: 1, eyesFromBulbM: 0, eyesPoint: { cornea: 0.1 } })).toBe(wideShadeLines(STOCK_CHUNK, { takeBelow: true, fadeFromDepth: 1, eyesFromBulbM: 0 }));
    expect(() => wideShadeLines(STOCK_CHUNK.split(DIRECT).join("RE_Direct();"), { takeBelow: true, fadeFromDepth: 1, eyesFromBulbM: 0.5, eyesPoint: { cornea: 0.1 } })).toThrow();
  });
  it("puts the point where a cornea of that share mirrors the light: 0.67 mm above the middle of the measured eye", () => {
    const on = wideShadeLines(STOCK_CHUNK, { takeBelow: false, fadeFromDepth: 1, eyesFromBulbM: 0.5, eyesPoint: { cornea: 0.1 } }) as string;
    const found = /vec3 wAt = \( sqrt\( ([0-9.]+) \* \( wLean \* wLean - 1\.0 \) \+ 1\.0 \) - ([0-9.]+) \* wLean \) \* wHalf \+ ([0-9.]+) \* wForward;/.exec(on);
    expect(found).not.toBeNull();
    const [keepSquared, keep, keepAgain] = [Number(found![1]), Number(found![2]), Number(found![3])];
    expect(keep).toBeCloseTo(0.9, 6);
    expect(keepAgain).toBe(keep);
    expect(keepSquared).toBeCloseTo(0.81, 6);
    // MEASURED on the built Sal from the player's eye: the half way between the bulb and the eye leans 14.49 degrees
    // from the eye's forward; the ball is 25.96 mm in radius.
    const lean = (14.49 * Math.PI) / 180;
    const forward = new THREE.Vector3(0, 0, 1);
    const half = new THREE.Vector3(0, Math.sin(lean), Math.cos(lean));
    const wLean = half.dot(forward);
    const at = half.clone().multiplyScalar(Math.sqrt(keepSquared * (wLean * wLean - 1) + 1) - keep * wLean).addScaledVector(forward, keep);
    // A normal of the ball (length 1) at which the dome's normal (the ball's less 0.9 of the forward) is the half way.
    expect(at.length()).toBeCloseTo(1, 6);
    const dome = at.clone().addScaledVector(forward, -keep).normalize();
    expect(dome.angleTo(half)).toBeLessThan(1e-6);
    const upMm = at.y * 25.96;
    expect(upMm).toBeGreaterThan(0.6);
    expect(upMm).toBeLessThan(0.75);
    // Against the ball's own point: 6.5 mm up, under the lid (the open eye ends 2.0 to 2.5 mm above the middle).
    expect(Math.sin(lean) * 25.96).toBeGreaterThan(6.4);
    // At that place the normal the mirror term reads is the half way itself, and beside it it turns as the ball does.
    const read = (ball: THREE.Vector3) => ball.clone().sub(at).add(half).normalize();
    expect(read(at).angleTo(half)).toBeLessThan(1e-6);
    const beside = new THREE.Vector3(0, Math.sin(lean / 10 + 0.01), Math.cos(lean / 10 + 0.01));
    expect(read(beside).angleTo(read(at)) / beside.angleTo(at)).toBeGreaterThan(0.9);
    expect(read(beside).angleTo(read(at)) / beside.angleTo(at)).toBeLessThan(1.1);
  });
  it("leaves the world's own eye and every other material as they were", () => {
    const key = look.lightGroups.lamp.wide as { eyesFromBulb?: boolean };
    const kept = key.eyesFromBulb;
    try {
      key.eyesFromBulb = true;
      expect(eyeMaterial().defines?.[EYE_FROM_BULB]).toBe("");
      expect(eyeMaterial().defines?.[EYE_OWN_POINT]).toBe("");
      expect(worldMaterial("clay", "rough").defines?.[EYE_FROM_BULB]).toBeUndefined();
      expect(worldMaterial("clay", "rough").defines?.[EYE_OWN_POINT]).toBeUndefined();
      key.eyesFromBulb = false;
      expect(eyeMaterial().defines?.[EYE_OWN_POINT]).toBeUndefined();
    } finally {
      if (kept === undefined) delete key.eyesFromBulb;
      else key.eyesFromBulb = kept;
    }
  });
  it("is set where the lights are built, adds no light, and three.js's own lines come back when the key is taken away", () => {
    const wide = look.lightGroups.lamp.wide as { eyesFromBulb?: boolean; eyesPoint?: { cornea?: number } };
    const kept = { eyes: wide.eyesFromBulb, point: wide.eyesPoint };
    try {
      wide.eyesFromBulb = true;
      wide.eyesPoint = { cornea: 0.1 };
      const lights = buildLights(new THREE.Group(), [1.2, 2.0, -1.9]);
      let lit = 0;
      lights.group.traverse((o) => {
        if ((o as THREE.Light).isLight) lit++;
      });
      expect(lit).toBe(5);
      expect(count(THREE.ShaderChunk.lights_fragment_begin, WORDS)).toBe(1);
      // The node's turn and place, asked for by name behind the same words, once.
      expect(THREE.ShaderChunk.lights_pars_begin).toBe(`${WORDS}\nuniform mat3 normalMatrix;\nuniform mat4 modelViewMatrix;\n#endif\n${STOCK_PARS}`);
      expect(eyesPointPars(STOCK_PARS)).toBe(THREE.ShaderChunk.lights_pars_begin);
      // Built twice: changed once.
      buildLights(new THREE.Group(), [1.2, 2.0, -1.9]);
      expect(count(THREE.ShaderChunk.lights_fragment_begin, WORDS)).toBe(1);
      expect(count(THREE.ShaderChunk.lights_pars_begin, "uniform mat3 normalMatrix;")).toBe(1);
      delete wide.eyesPoint;
      buildLights(new THREE.Group(), [1.2, 2.0, -1.9]);
      expect(count(THREE.ShaderChunk.lights_fragment_begin, WORDS)).toBe(0);
      expect(THREE.ShaderChunk.lights_pars_begin).toBe(STOCK_PARS);
      expect(eyesPointPars(STOCK_PARS)).toBeNull();
    } finally {
      if (kept.eyes === undefined) delete wide.eyesFromBulb;
      else wide.eyesFromBulb = kept.eyes;
      if (kept.point === undefined) delete wide.eyesPoint;
      else wide.eyesPoint = kept.point;
      buildLights(new THREE.Group(), [1.2, 2.0, -1.9]);
    }
  });
});
