// What takes the wide light's shade (src/world/lights.ts, `wideShade` and `wideShadeLines`): the step at the band's
// floor. The wide light's shadow picture holds the heads' height only; three.js lets a point take shade from a
// picture only while the point is inside the picture's box, so the shade ended on one level line at the box's floor.
// These tests hold the words that change three.js's lines for a spot light's shadow: which light they change, that
// nothing is changed when no key asks, and what each key does to a point's depth and to its shade.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { look } from "../src/core/config";
import { buildLights, eyeMaterial, worldMaterial, type LightsNow } from "../src/world";
import { WIDE_SHADOW_INDEX, wideShade, wideShadeLines } from "../src/world/lights";

/** three.js's own lines, read before any light is built (building the lights changes the chunk when a key asks). */
const STOCK_CHUNK = THREE.ShaderChunk.lights_fragment_begin;
const STOCK = "getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] )";
const now = (lamp: number): LightsNow => ({ lamp, neon: 1, bulb: [0.005, 1.61, -0.007], pivot: [0, 2.4, 0] });
const frame = { tick: 0, shutter: 0, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: false } as const;
/** The picture's depth of a point `m` metres from the light along its aim (three.js's own, 0 at near and 1 at far). */
const depthOf = (m: number, near: number, far: number): number => (far * (m - near)) / (m * (far - near));

describe("what takes the wide light's shade", () => {
  it("changes three.js's one line for a spot light's shadow, and no other", () => {
    const stock = STOCK_CHUNK;
    // The line is in three.js's chunk once (the test fails here when three.js is changed for another).
    expect(stock.split(STOCK).length - 1).toBe(1);
    const lines = wideShadeLines(stock, { takeBelow: true, fadeFromDepth: 0.8, eyesFromBulbM: 0 }) as string;
    expect(lines).not.toBeNull();
    expect(lines).not.toContain(STOCK);
    // Everything before and after the changed line is three.js's own.
    const at = stock.indexOf(STOCK);
    const head = stock.slice(0, stock.lastIndexOf("\n", at));
    const tail = stock.slice(stock.indexOf("\n", at));
    expect(lines.startsWith(head)).toBe(true);
    expect(lines.endsWith(tail)).toBe(true);
    // The new words stand in a block of their own (three.js writes a loop's lines out once a light, without braces).
    const mid = lines.slice(head.length, lines.length - tail.length).trim();
    expect(mid.startsWith("{")).toBe(true);
    expect(mid.endsWith("}")).toBe(true);
    expect(mid.split("{").length).toBe(mid.split("}").length);
    // A chunk without three.js's line is not changed in silence.
    expect(() => wideShadeLines("void main() {}", { takeBelow: true, fadeFromDepth: 1, eyesFromBulbM: 0 })).toThrow();
  });
  it("changes the wide light's shade only: the second spot with a shadow, after the lamp", () => {
    const lights = buildLights(new THREE.Group(), [1.2, 2.0, -1.9]);
    lights.set(now(1), frame);
    const casting: string[] = [];
    lights.group.traverse((o) => {
      if ((o as THREE.SpotLight).isSpotLight && o.castShadow) casting.push(o.name);
    });
    expect(casting.indexOf("world.light.lamp-wide")).toBe(WIDE_SHADOW_INDEX);
    expect(casting.indexOf("world.light.lamp")).toBe(0);
    // The wide light throws no shadow without the lamp's: its place among the shadows is never the lamp's.
    for (const level of [1, 0.3, 0.01, 0]) {
      lights.set(now(level), frame);
      expect(lights.wide.castShadow && !lights.lamp.castShadow, `at ${level}`).toBe(false);
    }
    const lines = wideShadeLines(STOCK_CHUNK, { takeBelow: true, fadeFromDepth: 0.8, eyesFromBulbM: 0 }) as string;
    expect(lines).toContain(`if ( UNROLLED_LOOP_INDEX == ${WIDE_SHADOW_INDEX} ) {`);
    // Outside that `if` the picture is read with the point's own place and no fade: the lamp's shade is as it was.
    expect(lines).toContain("vec4 wCoord = vSpotLightCoord[ i ];");
    expect(lines).toContain("float wFade = 0.0;");
    expect(lines).toContain("spotLightShadow.shadowRadius, wCoord ), 1.0, wFade )");
  });
  it("changes nothing when no key asks", () => {
    expect(wideShadeLines(STOCK_CHUNK, { takeBelow: false, fadeFromDepth: 1, eyesFromBulbM: 0 })).toBeNull();
    expect(wideShade({ upM: 0.5, shadow: { nearM: 0.58, farM: 1.05 } })).toEqual({ takeBelow: false, fadeFromDepth: 1, eyesFromBulbM: 0 });
    expect(wideShade({ upM: 0.5, eyesFromBulb: false, shadow: { nearM: 0.58, farM: 1.05, takeBelow: false, fadeM: 0 } })).toEqual({ takeBelow: false, fadeFromDepth: 1, eyesFromBulbM: 0 });
  });
  it("`takeBelow`: a point under the picture's floor reads the picture with its depth held at the floor's", () => {
    const lines = wideShadeLines(STOCK_CHUNK, { takeBelow: true, fadeFromDepth: 1, eyesFromBulbM: 0 }) as string;
    // Before the divide by w: z at most w is depth at most 1, the floor's. Across the picture (x, y) nothing is changed.
    expect(lines).toContain("wCoord.z = min( wCoord.z, wCoord.w );");
    expect(lines).not.toContain("smoothstep");
    expect(lines).not.toMatch(/wCoord\.[xy]\s*=/);
    const held = (z: number, w: number): number => Math.min(z, w) / w;
    const key = look.lightGroups.lamp.wide.shadow;
    // A picture from 0.58 to 1.05 m under the light. In the band: the point's own depth. Under the floor (the felt,
    // 1.37 m under the light): the floor's depth, 1.
    expect(held(depthOf(0.9, 0.58, 1.05) * 0.9, 0.9)).toBeCloseTo(depthOf(0.9, 0.58, 1.05), 12);
    expect(depthOf(1.37, 0.58, 1.05)).toBeGreaterThan(1);
    expect(held(depthOf(1.37, 0.58, 1.05) * 1.37, 1.37)).toBe(1);
    // So what stands in the band over the point (depth under 1) shades it, and an empty place of the picture (three.js
    // clears it to 1) does not: the light's bias is under 0, so the held depth is read as a little less than 1.
    expect(key.bias).toBeLessThan(0);
  });
  it("`fadeM`: the shade fades to none over the last metres above the floor", () => {
    const how = wideShade({ upM: 0.5, shadow: { nearM: 0.58, farM: 1.05, fadeM: 0.14 } });
    expect(how.takeBelow).toBe(false);
    expect(how.fadeFromDepth).toBeCloseTo(depthOf(0.91, 0.58, 1.05), 12);
    expect(how.fadeFromDepth).toBeCloseTo(0.8101, 3);
    const lines = wideShadeLines(STOCK_CHUNK, how) as string;
    expect(lines).toContain(`wFade = smoothstep( ${how.fadeFromDepth.toFixed(6)}, 1.0, wCoord.z / wCoord.w );`);
    expect(lines).not.toContain("min( wCoord.z");
    // The fade is read from the point's own depth, before it is held at the floor's.
    const both = wideShadeLines(STOCK_CHUNK, { takeBelow: true, fadeFromDepth: how.fadeFromDepth, eyesFromBulbM: 0 }) as string;
    expect(both.indexOf("smoothstep")).toBeLessThan(both.indexOf("min( wCoord.z"));
  });
  it("`eyesFromBulb`: a material that says so takes the wide light from the bulb's place and none of its shade (M51)", () => {
    const stock = STOCK_CHUNK;
    const how = wideShade({ upM: 0.5, eyesFromBulb: true, shadow: { nearM: 0.58, farM: 1.05 } });
    expect(how).toEqual({ takeBelow: false, fadeFromDepth: 1, eyesFromBulbM: 0.5 });
    const lines = wideShadeLines(stock, how) as string;
    // The light's place in the eye's own lines: `upM` under the wide light, straight down in the room (the view's turn of 0, up, 0).
    expect(lines).toContain("#ifdef W_EYE_FROM_BULB\n\t\t\tif ( UNROLLED_LOOP_INDEX == 1 ) directLight.direction = normalize( spotLight.position - ( viewMatrix * vec4( 0.0, 0.500000, 0.0, 0.0 ) ).xyz - geometryPosition );\n#endif");
    // No shade of the wide light's picture on such a material.
    expect(lines).toContain("#ifdef W_EYE_FROM_BULB\n\t\t\t\twFade = 1.0;\n#endif");
    // Every changed word stands behind the material's own word or inside the wide light's `if`: a material that does
    // not say it is lit as before (with the two words taken out, the chunk is three.js's own but for an empty `if`).
    const plain = lines.replace(/#ifdef W_EYE_FROM_BULB\n[^\n]*\n#endif\n?/g, "");
    expect(plain).not.toContain("viewMatrix * vec4");
    expect(plain).not.toContain("wFade = 1.0");
    expect(plain).toContain("getSpotLightInfo( spotLight, geometryPosition, directLight );");
    // The world's eye says the word when the file's key is on, and not when it is off.
    const key = look.lightGroups.lamp.wide as { eyesFromBulb?: boolean };
    const kept = key.eyesFromBulb;
    try {
      key.eyesFromBulb = true;
      expect(eyeMaterial().defines?.W_EYE_FROM_BULB).toBe("");
      expect(worldMaterial("clay", "rough").defines?.W_EYE_FROM_BULB).toBeUndefined();
      key.eyesFromBulb = false;
      expect(eyeMaterial().defines?.W_EYE_FROM_BULB).toBeUndefined();
    } finally {
      if (kept === undefined) delete key.eyesFromBulb;
      else key.eyesFromBulb = kept;
    }
    // No light is added for it: the lights are the same five.
    const lights = buildLights(new THREE.Group(), [1.2, 2.0, -1.9]);
    let count = 0;
    lights.group.traverse((o) => {
      if ((o as THREE.Light).isLight) count++;
    });
    expect(count).toBe(5);
  });
  it("is set where the lights are built, from config/look.json, and three.js's own lines come back when the keys are taken away", () => {
    const wide = look.lightGroups.lamp.wide as { eyesFromBulb?: boolean; shadow: { takeBelow?: boolean; fadeM?: number } };
    const kept = { eyes: wide.eyesFromBulb, takeBelow: wide.shadow.takeBelow, fadeM: wide.shadow.fadeM };
    try {
      delete wide.eyesFromBulb;
      delete wide.shadow.takeBelow;
      delete wide.shadow.fadeM;
      buildLights(new THREE.Group(), [1.2, 2.0, -1.9]);
      const plain = THREE.ShaderChunk.lights_fragment_begin;
      expect(plain).toContain(STOCK);
      expect(plain).not.toContain("vec4 wCoord");
      wide.shadow.takeBelow = true;
      buildLights(new THREE.Group(), [1.2, 2.0, -1.9]);
      expect(THREE.ShaderChunk.lights_fragment_begin).toBe(wideShadeLines(plain, { takeBelow: true, fadeFromDepth: 1, eyesFromBulbM: 0 }));
      // Built twice: changed once.
      buildLights(new THREE.Group(), [1.2, 2.0, -1.9]);
      expect(THREE.ShaderChunk.lights_fragment_begin.split("wCoord.z = min(").length - 1).toBe(1);
      delete wide.shadow.takeBelow;
      buildLights(new THREE.Group(), [1.2, 2.0, -1.9]);
      expect(THREE.ShaderChunk.lights_fragment_begin).toBe(plain);
    } finally {
      if (kept.eyes !== undefined) wide.eyesFromBulb = kept.eyes;
      if (kept.takeBelow !== undefined) wide.shadow.takeBelow = kept.takeBelow;
      if (kept.fadeM !== undefined) wide.shadow.fadeM = kept.fadeM;
      buildLights(new THREE.Group(), [1.2, 2.0, -1.9]);
    }
  });
});
