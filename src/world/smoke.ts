// The smoke (kit/03-METHOD.md, Smoke): a slow layer under the lamp, lit by it, and thin threads. A function of the
// tick, the seed and the room's smoke state (night thickening and up to 4 active hand/thrown-thing disturbances):
// nothing is random at run time, no wall clock. Every base number is config/look.json's (smoke).
import * as THREE from "three";
import { look } from "../core/config";
import { STAND_IN_COLOUR } from "../core/parts";
import type { FrameInfo } from "../core/world";
import type { LightsNow } from "./lights";
import { liveStrengths } from "./look";
import { layerOf, type Tier } from "./materials";

export const SMOKE_MAX_SWIRLS = 4;

export const SMOKE_NIGHT = {
  /** Seconds over which the room's smoke thickens by elapsed night time alone (900 s = 15 min). */
  fullSeconds: 900,
  /** Hands played over which the room's smoke thickens by hand count. */
  fullHands: 12,
  /** Maximum extra sheet density share at full night (1.0 -> 1.45x). */
  sheetGain: 0.45,
  /** Maximum extra thread density share at full night (1.0 -> 1.20x). */
  threadGain: 0.2,
  /** Lifetime of a hand or thrown-thing disturbance in seconds (converted to whole ticks via tickHz). */
  swirlLifetimeSeconds: 3.0,
} as const;

export interface SmokeSwirlInput {
  at: readonly [number, number, number];
  dir: readonly [number, number, number];
  strength: number;
  radius: number;
  tick: number;
}

export interface SmokeInput {
  /** Night thickening share [0..1]; if omitted, computed from frame.tick and tickHz. */
  nightThick?: number;
  /** Active disturbances recorded by room simulation (up to SMOKE_MAX_SWIRLS). */
  swirls?: readonly SmokeSwirlInput[];
  /** Ceiling fan angular speed in rad/s when running (0 when off); scales drift gently. */
  fanSpeed?: number;
  /** World-space ember tip of a lit cigar in the player's hand, or null when none is lit. */
  playerCigarTip?: readonly [number, number, number] | null;
}

/** The seed as places in the smoke's picture: the same seed, the same smoke. */
export const smokeShift = (seed: number): [number, number, number, number] => {
  const part = (n: number) => (((Math.imul(seed | 0, 0x9e3779b1) ^ Math.imul(n, 0x85ebca6b)) >>> 0) % 4096) / 4096;
  return [part(1), part(2), part(3), part(4)];
};
const finiteOr = (v: number, fallback: number): number => (Number.isFinite(v) ? v : fallback);

/** Night-long smoke thickening share [0..1] from tick, tickHz and hand number (0 at tick 0, hand <= 1). */
export const smokeNightProgress = (tick: number, tickHz: number, hand = 0): number => {
  const hz = Number.isFinite(tickHz) && tickHz > 0 ? tickHz : 60;
  const sec = Math.max(0, finiteOr(tick, 0) / hz);
  const byTime = Math.min(1, sec / SMOKE_NIGHT.fullSeconds);
  const h = Number.isFinite(hand) ? Math.max(0, hand - 1) : 0;
  const byHand = Math.min(1, h / SMOKE_NIGHT.fullHands);
  return Math.max(0, Math.min(1, Math.max(byTime, byHand)));
};

/** Decayed swirl strength [0..1] at `nowTick` for a disturbance recorded at `swirlTick`. */
export const smokeSwirlStrength = (peak: number, swirlTick: number, nowTick: number, tickHz: number): number => {
  const hz = Number.isFinite(tickHz) && tickHz > 0 ? tickHz : 60;
  const lifeTicks = Math.max(1, Math.round(SMOKE_NIGHT.swirlLifetimeSeconds * hz));
  const p = Math.max(0, Math.min(1, finiteOr(peak, 0)));
  if (p <= 0 || !Number.isFinite(swirlTick) || !Number.isFinite(nowTick)) return 0;
  const age = (nowTick - swirlTick) / lifeTicks;
  if (age < 0 || age >= 1) return 0;
  const rem = 1 - age;
  return p * rem * rem;
};

/** The smoke's time in seconds at a tick and a place inside the shutter. */
export const smokeSeconds = (tick: number, shutter: number, tickHz: number): number => {
  const hz = Number.isFinite(tickHz) && tickHz > 0 ? tickHz : 60;
  const t = finiteOr(tick, 0);
  const sh = finiteOr(shutter, 0);
  const sec = (t + sh) / hz;
  return Number.isFinite(sec) ? Math.max(-1e9, Math.min(1e9, sec)) : 0;
};

const COMMON = /* glsl */ `
uniform vec3 uColour;
uniform vec3 uBulb;
uniform vec3 uDown;
uniform vec3 uNeonAt;
uniform vec3 uLamp; // colour times strength
uniform vec3 uNeon;
uniform vec3 uFill;
uniform vec4 uSoft; // lamp soft, neon soft, cone cosine, cone softness
uniform float flagged;
uniform vec3 uFlagColour;
vec3 smokeLight(vec3 at) {
  vec3 toBulb = at - uBulb;
  float d2 = dot(toBulb, toBulb);
  vec3 dirBulb = d2 > 1e-8 ? toBulb * inversesqrt(d2) : uDown;
  float cone = smoothstep(uSoft.z - uSoft.w, uSoft.z + uSoft.w, dot(dirBulb, uDown));
  vec3 toNeon = at - uNeonAt;
  return uLamp * (mix(0.08, 1.0, cone) / (d2 + uSoft.x * uSoft.x)) + uNeon / (dot(toNeon, toNeon) + uSoft.y * uSoft.y) + uFill;
}
`;
const SHEET_VERTEX = /* glsl */ `
attribute vec3 aSheet; // height, share of the way up, own number
varying vec3 vRoom;
varying vec3 vSheet;
varying vec2 vDisc;
void main() {
  vDisc = position.xz;
  vSheet = aSheet;
  vec4 room = modelMatrix * vec4(position.x, aSheet.x, position.z, 1.0);
  vRoom = room.xyz;
  gl_Position = projectionMatrix * viewMatrix * room;
}`;
const SHEET_FRAGMENT = /* glsl */ `
${COMMON}
uniform sampler2D uShapes;
uniform vec4 uSheet; // density, 1 / cell, wisp, half across
uniform vec4 uTime; // drift now, turn now, -, -
uniform vec4 uShift;
uniform vec4 uSwirlPos[4]; // xyz room pos, w decayed strength [0..1]
uniform vec4 uSwirlDir[4]; // xyz travel dir, w radius m
varying vec3 vRoom;
varying vec3 vSheet;
varying vec2 vDisc;
void main() {
  float n = vSheet.z;
  float turn = uTime.y * (1.0 + 0.37 * n) + n * 2.4 + uShift.z * 6.2832;
  mat2 spin = mat2(cos(turn), -sin(turn), sin(turn), cos(turn));
  vec2 wakeShift = vec2(0.0);
  float wakePart = 0.0;
  for (int i = 0; i < 4; i++) {
    float sw = uSwirlPos[i].w;
    if (sw > 0.001) {
      vec3 delta = vRoom - uSwirlPos[i].xyz;
      float rad = max(0.05, uSwirlDir[i].w);
      float d2 = dot(delta, delta) / (rad * rad);
      float fall = exp(-d2 * 1.4) * sw;
      vec2 perp = vec2(-delta.z, delta.x) / max(0.05, length(delta.xz) + 0.12);
      wakeShift += (perp * 0.35 + uSwirlDir[i].xz * 0.25) * fall;
      wakePart += fall * 0.45;
    }
  }
  vec2 p = spin * (vDisc - wakeShift * 0.45) * uSheet.y;
  // Two slow pictures sliding over each other: the smoke's shapes come and go, and no sheet shows the same one.
  float a = texture2D(uShapes, p + uShift.xy + vec2(n * 0.173, n * 0.291) + vec2(uTime.x, 0.0)).b;
  float b = texture2D(uShapes, p * 2.3 + uShift.zw - vec2(n * 0.119, n * 0.07) - vec2(0.0, uTime.x * 1.7)).b;
  float thick = smoothstep(uSheet.z * 0.58, uSheet.z * 0.58 + 0.40, a * 0.65 + b * 0.35);
  vec3 toBulb = vRoom - uBulb;
  float d2 = dot(toBulb, toBulb);
  vec3 dirBulb = d2 > 1e-8 ? toBulb * inversesqrt(d2) : uDown;
  float cone = smoothstep(uSoft.z - uSoft.w, uSoft.z + uSoft.w, dot(dirBulb, uDown));
  float rNorm = length(vDisc) / uSheet.w;
  float edge = (1.0 - smoothstep(0.26, 0.96, rNorm)) * mix(0.18, 1.0, cone);
  // Softly fade to zero at the bottom (no straight level edge) and peak in the upper lamp cone above the dartboard.
  float ySoft = clamp(vSheet.y + (thick - 0.5) * 0.16, 0.0, 1.0);
  float botFade = smoothstep(0.0, 0.62, ySoft);
  float topFade = 1.0 - smoothstep(0.84, 1.0, ySoft);
  float vertBand = botFade * botFade * (0.25 + 0.75 * topFade);
  float wakeMod = clamp(1.0 - wakePart * 0.55 + wakePart * 0.35 * thick, 0.2, 1.35);
  float alpha = uSheet.x * thick * edge * vertBand * wakeMod;
  vec3 lit = uColour * smokeLight(vRoom);
  gl_FragColor = vec4(mix(lit, uFlagColour, flagged), mix(alpha, 0.5 * edge, flagged));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const THREAD_VERTEX = /* glsl */ `
${COMMON}
attribute vec4 aStart; // where it starts, and its own number
attribute vec2 aDrift; // gentle horizontal drift (x, z) over the thread's height
attribute float aGain; // 1.0 when active, 0.0 when inactive (e.g. unlit player cigar)
uniform vec4 uThread; // high, width at the foot, width at the top, sway
uniform vec4 uWave; // waves a metre, rise now, -, -
uniform vec4 uShift;
uniform vec4 uSwirlPos[4]; // xyz room pos, w decayed strength [0..1]
uniform vec4 uSwirlDir[4]; // xyz travel dir, w radius m
varying vec3 vRoom;
varying vec2 vAcross;
varying float vSeed;
varying float vGain;
void main() {
  float up = uv.y;
  float n = aStart.w + uShift.x * 7.0;
  float y = up * uThread.x;
  // The thread's bends travel up with the smoke: the same bend is higher a moment later.
  float along = (y - uWave.y) * uWave.x;
  float bendGrow = pow(up, 1.15);
  float widthGrow = pow(up, 1.25);
  // Zero at up = 0 (keeps the foot anchored to aStart / builtCigarTip), gently curving outward as it rises.
  float driftGrow = up * (1.65 - 0.65 * up);
  vec2 drift = aDrift * driftGrow;
  vec2 bend = uThread.w * bendGrow * vec2(sin(along + n * 1.7) + 0.5 * sin(along * 2.3 + n * 4.1), cos(along * 0.8 + n * 2.9) + 0.5 * sin(along * 1.9 + n));
  vec3 middle = aStart.xyz + vec3(drift.x + bend.x, y, drift.y + bend.y);
  vec3 swirlBend = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    float sw = uSwirlPos[i].w;
    if (sw > 0.001) {
      vec3 delta = middle - uSwirlPos[i].xyz;
      float rad = max(0.05, uSwirlDir[i].w);
      float fall = exp(-dot(delta, delta) / (rad * rad) * 1.2) * sw * up;
      swirlBend += (uSwirlDir[i].xyz * 0.18 + vec3(-delta.z, 0.0, delta.x) * 0.22) * fall;
    }
  }
  middle += swirlBend;
  vec3 rawSide = cross(vec3(0.0, 1.0, 0.0), cameraPosition - middle);
  vec3 side = dot(rawSide, rawSide) > 1e-8 ? normalize(rawSide) : vec3(1.0, 0.0, 0.0);
  vec3 room = middle + side * (uv.x - 0.5) * mix(uThread.y, uThread.z, widthGrow);
  vRoom = room;
  vAcross = uv;
  vSeed = n;
  vGain = aGain;
  gl_Position = projectionMatrix * viewMatrix * vec4(room, 1.0);
}`;
const THREAD_FRAGMENT = /* glsl */ `
${COMMON}
uniform sampler2D uShapes;
uniform vec4 uWave;
uniform vec4 uShift;
uniform float uThick;
varying vec3 vRoom;
varying vec2 vAcross;
varying float vSeed;
varying float vGain;
void main() {
  if (vGain <= 0.001) discard;
  float across = max(0.0, 1.0 - abs(vAcross.x * 2.0 - 1.0));
  // Soft curling wisp filaments rising with the plume; cohesive at the ember tip, wispy as it widens.
  vec2 sp = vec2(vAcross.x * 1.15 + sin(vAcross.y * 7.0 - uWave.y * 3.5) * 0.14, vAcross.y * 1.25 - uWave.y * 0.9);
  float wA = texture2D(uShapes, sp + uShift.xy + vec2(vSeed * 0.13, vSeed * 0.21)).b;
  float wB = texture2D(uShapes, sp * 2.2 + uShift.zw + vec2(0.37, -uWave.y * 0.55)).b;
  float wisp = mix(0.30, 1.15, smoothstep(0.26, 0.78, wA * 0.65 + wB * 0.35));
  float body = mix(1.0, wisp, smoothstep(0.06, 0.30, vAcross.y));
  float alpha = uThick * vGain * pow(across, 1.85) * body * smoothstep(0.0, 0.05, vAcross.y) * (1.0 - smoothstep(0.55, 1.0, vAcross.y));
  vec3 lit = uColour * smokeLight(vRoom);
  gl_FragColor = vec4(mix(lit, uFlagColour, flagged), mix(alpha, 0.6 * across * vGain, flagged));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/**
 * A smoke material: a plain three.js material whose whole program is the smoke's (set as it compiles), so that it draws
 * through the same path as every other material of the look and takes its numbers from the uniforms given.
 */
const smokeMaterial = (name: string, uniforms: Record<string, THREE.IUniform>, vertex: string, fragment: string): THREE.MeshBasicMaterial => {
  const material = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  material.name = name;
  // Kept on the material, so whoever holds it can read its numbers (the stand-in flag among them).
  (material as unknown as { uniforms: typeof uniforms }).uniforms = uniforms;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = vertex;
    shader.fragmentShader = fragment;
  };
  material.customProgramCacheKey = () => name;
  return material;
};

export interface Smoke {
  group: THREE.Group;
  set(now: LightsNow, frame: FrameInfo, tickHz: number, cigarTip?: readonly [number, number, number] | null, state?: SmokeInput | null): void;
  dispose(): void;
}

export const buildSmoke = (
  parent: THREE.Object3D,
  tier: Tier,
  middle: readonly [number, number, number],
  neonAt: readonly [number, number, number],
  cigarTip?: readonly [number, number, number] | null,
  fallbackLight = false,
): Smoke => {
  const s = look.smoke;
  const g = look.lightGroups;
  const group = new THREE.Group();
  group.name = "world.smoke";
  parent.add(group);
  const shared = {
    uColour: { value: new THREE.Color(s.colour) },
    uBulb: { value: new THREE.Vector3() },
    uDown: { value: new THREE.Vector3(0, -1, 0) },
    uNeonAt: { value: new THREE.Vector3(neonAt[0], neonAt[1], neonAt[2]) },
    uLamp: { value: new THREE.Color() },
    uNeon: { value: new THREE.Color() },
    uFill: { value: new THREE.Color() },
    uSoft: { value: new THREE.Vector4(s.light.lampSoftM, s.light.neonSoftM, Math.cos(THREE.MathUtils.degToRad(g.lamp.angleDegrees)), 0.5 * g.lamp.softness * (1 - Math.cos(THREE.MathUtils.degToRad(g.lamp.angleDegrees)))) },
    flagged: { value: 0 },
    uFlagColour: { value: new THREE.Color(STAND_IN_COLOUR) },
    uShift: { value: new THREE.Vector4() },
    uSwirlPos: { value: Array.from({ length: SMOKE_MAX_SWIRLS }, () => new THREE.Vector4()) },
    uSwirlDir: { value: Array.from({ length: SMOKE_MAX_SWIRLS }, () => new THREE.Vector4(0, 0, 0, 0.3)) },
  };
  // The sheets: one flat disc drawn once for each sheet (one draw), each at its own height.
  const disc = new THREE.CircleGeometry(s.sheet.acrossM / 2, 40);
  disc.rotateX(-Math.PI / 2);
  const sheetsGeometry = new THREE.InstancedBufferGeometry();
  sheetsGeometry.index = disc.index;
  sheetsGeometry.setAttribute("position", disc.getAttribute("position"));
  disc.dispose();
  const each = new Float32Array(s.sheet.sheets * 3);
  for (let i = 0; i < s.sheet.sheets; i++) {
    const share = s.sheet.sheets > 1 ? i / (s.sheet.sheets - 1) : 0.5;
    each.set([s.sheet.fromY + (s.sheet.toY - s.sheet.fromY) * share, share, i], i * 3);
  }
  sheetsGeometry.setAttribute("aSheet", new THREE.InstancedBufferAttribute(each, 3));
  sheetsGeometry.instanceCount = s.sheet.sheets;
  const sheetUniforms = {
    ...shared,
    uShapes: { value: layerOf("smoke" as never, tier).texture },
    uSheet: { value: new THREE.Vector4(s.sheet.density, 1 / s.sheet.cellM, s.sheet.wisp, s.sheet.acrossM / 2) },
    uTime: { value: new THREE.Vector4() },
  };
  const sheets = new THREE.Mesh(sheetsGeometry, smokeMaterial("world.smoke.sheets", sheetUniforms, SHEET_VERTEX, SHEET_FRAGMENT));
  sheets.name = "world.smoke.sheets";
  sheets.position.set(middle[0], 0, middle[2]);
  sheets.frustumCulled = false;
  sheets.renderOrder = 5;
  group.add(sheets);
  // The threads: one thin ribbon drawn once for each start (one draw), turned to face the eye.
  const ribbon = new THREE.PlaneGeometry(1, 1, 1, s.thread.segments);
  const threadsGeometry = new THREE.InstancedBufferGeometry();
  threadsGeometry.index = ribbon.index;
  threadsGeometry.setAttribute("position", ribbon.getAttribute("position"));
  threadsGeometry.setAttribute("uv", ribbon.getAttribute("uv"));
  ribbon.dispose();
  const isFiniteTip = (p: readonly [number, number, number] | null | undefined): p is readonly [number, number, number] =>
    !!p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);
  const baseThreadCount = s.thread.starts.length;
  const totalThreadCount = baseThreadCount + 1; // +1 dynamic slot for a lit cigar in the player's hand
  const starts = new Float32Array(totalThreadCount * 4);
  const drifts = new Float32Array(totalThreadCount * 2);
  const gains = new Float32Array(totalThreadCount);
  s.thread.starts.forEach((at, i) => {
    const p = i === 0 && isFiniteTip(cigarTip) ? cigarTip : at;
    starts.set([p[0], p[1], p[2], i * 1.37], i * 4);
    const d = s.thread.driftM[i];
    drifts.set([d?.[0] ?? 0, d?.[1] ?? 0], i * 2);
    gains[i] = 1;
  });
  // Dynamic player cigar slot: inactive (gain 0) until a lit cigar is held by the player.
  starts.set([0, 0.85, 0.35, baseThreadCount * 1.37], baseThreadCount * 4);
  drifts.set([0.04, -0.06], baseThreadCount * 2);
  gains[baseThreadCount] = 0;
  const startAttr = new THREE.InstancedBufferAttribute(starts, 4);
  const gainAttr = new THREE.InstancedBufferAttribute(gains, 1);
  threadsGeometry.setAttribute("aStart", startAttr);
  threadsGeometry.setAttribute("aDrift", new THREE.InstancedBufferAttribute(drifts, 2));
  threadsGeometry.setAttribute("aGain", gainAttr);
  threadsGeometry.instanceCount = totalThreadCount;
  const threadUniforms = {
    ...shared,
    uShapes: sheetUniforms.uShapes,
    uThread: { value: new THREE.Vector4(s.thread.highM, s.thread.widthM[0], s.thread.widthM[1], s.thread.swayM) },
    uWave: { value: new THREE.Vector4(s.thread.wavesPerM, 0, 0, 0) },
    uThick: { value: s.thread.density },
  };
  const threads = new THREE.Mesh(threadsGeometry, smokeMaterial("world.smoke.threads", threadUniforms, THREAD_VERTEX, THREAD_FRAGMENT));
  threads.name = "world.smoke.threads";
  threads.frustumCulled = false;
  threads.renderOrder = 6;
  group.add(threads);

  const lampColour = new THREE.Color(g.lamp.colour);
  const neonColour = new THREE.Color(g.neon.colour);
  const fillColour = new THREE.Color(g.fill.sky);
  let disposed = false;
  const set = (
    now: LightsNow,
    frame: FrameInfo,
    tickHz: number,
    liveCigarTip?: readonly [number, number, number] | null,
    state?: SmokeInput | null,
  ): void => {
    if (disposed) return;
    const hz = Number.isFinite(tickHz) && tickHz > 0 ? tickHz : 60;
    const shutter = frame.next ? finiteOr(frame.shutter, 0) : 0;
    const nowTick = finiteOr(frame.tick, 0) + shutter;
    const seconds = smokeSeconds(frame.tick, shutter, hz);
    const safeNow: LightsNow =
      Number.isFinite(now.lamp) &&
      Number.isFinite(now.neon) &&
      isFiniteTip(now.bulb) &&
      isFiniteTip(now.pivot)
        ? now
        : {
            lamp: finiteOr(now.lamp, 0),
            neon: finiteOr(now.neon, 0),
            bulb: isFiniteTip(now.bulb) ? now.bulb : [0, 1.61, 0],
            pivot: isFiniteTip(now.pivot) ? now.pivot : [0, 2.3, 0],
          };
    const live = liveStrengths(safeNow);
    const shift = smokeShift(frame.seed);
    shared.uShift.value.set(shift[0], shift[1], shift[2], shift[3]);
    shared.uBulb.value.set(safeNow.bulb[0], safeNow.bulb[1], safeNow.bulb[2]);
    const dx = safeNow.bulb[0] - safeNow.pivot[0];
    const dy = safeNow.bulb[1] - safeNow.pivot[1];
    const dz = safeNow.bulb[2] - safeNow.pivot[2];
    const dSq = dx * dx + dy * dy + dz * dz;
    if (Number.isFinite(dSq) && dSq > 1e-12) shared.uDown.value.set(dx, dy, dz).multiplyScalar(1 / Math.sqrt(dSq));
    else shared.uDown.value.set(0, -1, 0);
    const lampScale = Math.min(1e6, Math.max(0, finiteOr(safeNow.lamp, 0)) * g.lamp.baked * g.lamp.candelaPerBaked * s.light.lamp);
    const neonScale = Math.min(1e6, Math.max(0, finiteOr(live.neon, 0)) * s.light.neon);
    const fillScale = Math.min(1e6, Math.max(0, finiteOr(live.fill, 0)) * s.light.fill);
    shared.uLamp.value.copy(lampColour).multiplyScalar(finiteOr(lampScale, 0));
    shared.uNeon.value.copy(neonColour).multiplyScalar(finiteOr(neonScale, 0));
    shared.uFill.value.copy(fillColour).multiplyScalar(finiteOr(fillScale, 0));
    shared.flagged.value = fallbackLight && frame.diagnostic === "standins" ? 1 : 0;

    // Night-long thickening: 1.0x at tick 0 / hand 1, up to 1.45x sheets and 1.20x threads over the night.
    const nightThick = Math.max(0, Math.min(1, state?.nightThick !== undefined ? finiteOr(state.nightThick, 0) : smokeNightProgress(frame.tick, hz)));
    sheetUniforms.uSheet.value.x = finiteOr(s.sheet.density * (1 + SMOKE_NIGHT.sheetGain * nightThick), s.sheet.density);
    threadUniforms.uThick.value = finiteOr(s.thread.density * (1 + SMOKE_NIGHT.threadGain * nightThick), s.thread.density);

    // Ceiling fan coupling: normal speed (~1.0x) when on, gentler drift (0.55x) when the fan is stopped.
    const fanBoost = state?.fanSpeed !== undefined ? (finiteOr(state.fanSpeed, 0) > 0.01 ? 1.0 : 0.55) : 1.0;
    const driftNow = (seconds * s.sheet.driftMPerS * fanBoost) / s.sheet.cellM;
    const turnNow = seconds * s.sheet.turnPerS * fanBoost * Math.PI * 2;
    const riseNow = seconds * s.thread.riseMPerS;
    sheetUniforms.uTime.value.set(finiteOr(driftNow, 0), finiteOr(turnNow, 0), 0, 0);
    threadUniforms.uWave.value.y = finiteOr(riseNow, 0);

    // Up to SMOKE_MAX_SWIRLS active disturbances from hands or thrown things.
    const swirls = state?.swirls ?? [];
    for (let i = 0; i < SMOKE_MAX_SWIRLS; i++) {
      const sw = swirls[i];
      const posU = shared.uSwirlPos.value[i]!;
      const dirU = shared.uSwirlDir.value[i]!;
      if (sw && isFiniteTip(sw.at) && isFiniteTip(sw.dir)) {
        const str = smokeSwirlStrength(sw.strength, sw.tick, nowTick, hz);
        const rad = Math.max(0.05, Math.min(1.5, finiteOr(sw.radius, 0.3)));
        posU.set(sw.at[0], sw.at[1], sw.at[2], str);
        dirU.set(sw.dir[0], sw.dir[1], sw.dir[2], rad);
      } else {
        posU.set(0, 0, 0, 0);
        dirU.set(0, 0, 0, 0.3);
      }
    }

    if (liveCigarTip !== undefined && s.thread.starts.length > 0) {
      const at = isFiniteTip(liveCigarTip) ? liveCigarTip : s.thread.starts[0]!;
      const fx = Math.fround(at[0]);
      const fy = Math.fround(at[1]);
      const fz = Math.fround(at[2]);
      if (starts[0] !== fx || starts[1] !== fy || starts[2] !== fz) {
        startAttr.setXYZ(0, fx, fy, fz);
        startAttr.needsUpdate = true;
      }
    }
    // Dynamic player lit-cigar thread slot.
    const pTip = state?.playerCigarTip;
    const pGain = isFiniteTip(pTip) ? 1 : 0;
    if (gains[baseThreadCount] !== pGain) {
      gainAttr.setX(baseThreadCount, pGain);
      gainAttr.needsUpdate = true;
    }
    if (isFiniteTip(pTip)) {
      const px = Math.fround(pTip[0]);
      const py = Math.fround(pTip[1]);
      const pz = Math.fround(pTip[2]);
      const off = baseThreadCount * 4;
      if (starts[off] !== px || starts[off + 1] !== py || starts[off + 2] !== pz) {
        startAttr.setXYZ(baseThreadCount, px, py, pz);
        startAttr.needsUpdate = true;
      }
    }
  };
  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    sheetsGeometry.dispose();
    threadsGeometry.dispose();
    (sheets.material as THREE.Material).dispose();
    (threads.material as THREE.Material).dispose();
    group.parent?.remove(group);
  };
  return { group, set, dispose };
};
