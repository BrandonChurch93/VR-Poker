#!/usr/bin/env node
// Phase 3 Sal Look-lock capture runner (M116-M124, calls 205, 206, 208, 210, 211).
// Renders built Sal (head b1867823 + body 479fa27c) in the real Three.js game scene
// (origin/main 7b3a54df, live L3 men's light, ZERO light overrides) on both `film` and `rough`.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { args, formatOf, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { openSite } from "../../../../tools/lib/frozen.mjs";
import { config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tiers = a.flag("tiers", "rough,film").split(",");
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "0"));
const siteDir = resolve(a.flag("from", "/tmp/wt-site"));
const outDir = resolve(a.flag("out", "out/work/sal_look_lock"));
const seatFmt = formatOf(a.flag("seat", "2720x1530"), cfg);
const swingFmt = formatOf(a.flag("swing", "1920x1080"), cfg);

// Exact game expression presets from pipeline/blender/sal/sal.json and config/showcase.json
const FACES = {
  rest: {
    sal_cigarClench: 1.0,
    mouthFrownLeft: 0.4,
    mouthFrownRight: 0.4,
    mouthShrugLower: 0.6,
  },
  smile: {
    sal_cigarClench: 1.0,
    mouthSmileLeft: 0.7,
    mouthSmileRight: 0.7,
    cheekSquintLeft: 0.4,
    cheekSquintRight: 0.4,
  },
  chuckle: {
    sal_cigarClench: 0.7,
    jawOpen: 0.78,
    mouthSmileLeft: 0.9,
    mouthSmileRight: 0.65,
    cheekSquintLeft: 0.8,
    cheekSquintRight: 0.8,
    browOuterUpLeft: 1.0,
    browOuterUpRight: 1.0,
    browInnerUp: 1.0,
    mouthUpperUpLeft: 0.2,
    mouthUpperUpRight: 0.1,
    eyeWideLeft: 0.7,
    eyeWideRight: 0.7,
  },
  scowl: {
    sal_cigarClench: 1.0,
    browDownLeft: 1.0,
    browDownRight: 1.0,
    eyeSquintLeft: 0.4,
    eyeSquintRight: 0.4,
    noseSneerLeft: 0.5,
    noseSneerRight: 0.6,
    mouthFrownLeft: 1.0,
    mouthFrownRight: 1.0,
    mouthShrugLower: 1.0,
    mouthPressLeft: 0.5,
    mouthPressRight: 0.5,
    mouthShrugUpper: 0.3,
    browOuterUpLeft: 0.25,
    browOuterUpRight: 0.25,
  },
};

// Exact discrete peak of PRESS.knock in src/scenes/room/room.ts (same as call211_swing/run_swing.mjs)
const computeKnockPeak = () => {
  const gravity = 9.81;
  const swingLength = 0.95;
  const damping = 0.25;
  const maxSwing = 0.6;
  const dt = 1 / cfg.clock.tickHz;
  const w2 = gravity / swingLength;
  let angle = 0;
  let speed = 0.5 / swingLength;
  let peak = 0;
  let peakTick = 0;
  for (let tick = 1; tick <= 300; tick++) {
    speed += (-w2 * Math.sin(angle) - damping * speed) * dt;
    angle += speed * dt;
    if (Math.abs(angle) > maxSwing) {
      angle = Math.sign(angle) * maxSwing;
      speed = 0;
    }
    if (angle > peak) {
      peak = angle;
      peakTick = tick;
    }
  }
  return { peak, peakTick, peakDeg: (peak * 180) / Math.PI, maxSwing, maxSwingDeg: (maxSwing * 180) / Math.PI };
};

const K = computeKnockPeak();
const SWING_POSES = [
  { id: "rest", swing: 0, swingZ: 0 },
  { id: "knock_sal", swing: 0, swingZ: -K.peak },
  { id: "knock_donnie", swing: K.peak, swingZ: 0 },
  { id: "knock_vince", swing: -K.peak, swingZ: 0 },
  { id: "max_donnie", swing: K.maxSwing, swingZ: 0 },
];

const EYE = [0, 1.2, 0.9];

// Patch a take JSON so Sal looks directly at the player's seat [0, 1.2, 0.9]
// (instead of mid-transition from looking down at his cards at frame 0).
function patchSalLookAtPlayer(takeText, swingPose = null) {
  const o = JSON.parse(takeText);
  for (const entry of o.slices.men ?? []) {
    const s = entry[1]?.Sal;
    if (!s) continue;
    s.lookAt = "player";
    s.lookPoint = [...EYE];
    s.lookFromPoint = [...EYE];
    s.lookFromEyes = [...EYE];
    s.lookFromShoulders = [...EYE];
    s.lookFromStand = [...EYE];
    s.lookSince = 0;
  }
  if (swingPose) {
    for (const entry of o.slices.room ?? []) {
      const r = entry[1];
      if (!r?.lamp) continue;
      r.lamp.swing = swingPose.swing;
      r.lamp.swingZ = swingPose.swingZ;
      r.lamp.swingSpeed = 0;
      r.lamp.swingZSpeed = 0;
    }
  }
  return JSON.stringify(o);
}

mkdirSync(outDir, { recursive: true });
const started = now();
const meta = { knockPeak: K, tiers: {} };

const openBuiltPage = (opts) =>
  openSite(resolve(siteDir, "dist"), { ...opts, beside: [resolve(siteDir, "public")] });

async function installFaceHook(page) {
  return page.evaluate(() => {
    let top = window.vrPokerWorld.bench.group;
    while (top.parent) top = top.parent;
    top.updateMatrixWorld(true);

    const sal = top.getObjectByName("sal.built");
    if (!sal) throw new Error("sal.built not found in scene — BUILT_FILES_ON_MAIN may be false or GLBs missing");

    let headMesh = null;
    let cigarObj = null;
    let eyeL = null;
    let eyeR = null;
    const matNames = new Set();
    let headTris = 0;
    let bodyTris = 0;

    sal.traverse((o) => {
      if (o.name === "eyeball_L") eyeL = o;
      if (o.name === "eyeball_R") eyeR = o;
      if (o.name === "cigar") cigarObj = o;
      if (!o.isMesh) return;
      const g = o.geometry;
      const tris = (g.index ? g.index.count : g.getAttribute("position").count) / 3;
      if (o.morphTargetDictionary && o.morphTargetInfluences) {
        headMesh = o;
        headTris += tris;
      } else {
        bodyTris += tris;
      }
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) if (m) matNames.add(`${o.name}:${m.name || m.type}`);
    });

    if (!headMesh) throw new Error("head mesh with morphTargets not found under sal.built");

    const cigarRest = cigarObj ? [cigarObj.position.x, cigarObj.position.y, cigarObj.position.z] : null;
    const rideM = cigarObj?.userData?.rideM ?? null;

    // World position of Sal's eyes and chest
    const eyesWorld = [0, 1.302, -0.78];
    if (eyeL && eyeR) {
      eyeL.updateWorldMatrix(true, false);
      eyeR.updateWorldMatrix(true, false);
      const a = eyeL.matrixWorld.elements;
      const b = eyeR.matrixWorld.elements;
      eyesWorld[0] = (a[12] + b[12]) / 2;
      eyesWorld[1] = (a[13] + b[13]) / 2;
      eyesWorld[2] = (a[14] + b[14]) / 2;
    }

    const chestObj = sal.getObjectByName("chest");
    const chestWorld = [0, 0.95, -0.82];
    if (chestObj) {
      chestObj.updateWorldMatrix(true, false);
      const e = chestObj.matrixWorld.elements;
      chestWorld[0] = e[12];
      chestWorld[1] = e[13];
      chestWorld[2] = e[14];
    }

    window.vrPokerLookLock = { faceOverride: null, headMesh, cigarObj, cigarRest, rideM };
    const before = top.onBeforeRender;
    top.onBeforeRender = function (...given) {
      const st = window.vrPokerLookLock;
      if (st.faceOverride) {
        const dict = st.headMesh.morphTargetDictionary;
        const inf = st.headMesh.morphTargetInfluences;
        for (let i = 0; i < inf.length; i++) inf[i] = 0;
        for (const [k, v] of Object.entries(st.faceOverride)) {
          const idx = dict[k];
          if (idx !== undefined) inf[idx] = v;
        }
        if (st.cigarObj && st.cigarRest && st.rideM) {
          let dx = 0, dy = 0, dz = 0;
          for (const [k, v] of Object.entries(st.faceOverride)) {
            const r = st.rideM[k];
            if (r && v) {
              dx += r[0] * v;
              dy += r[1] * v;
              dz += r[2] * v;
            }
          }
          st.cigarObj.position.set(st.cigarRest[0] + dx, st.cigarRest[1] + dy, st.cigarRest[2] + dz);
          st.cigarObj.updateMatrixWorld(true);
        }
      }
      return before ? before.apply(this, given) : undefined;
    };

    const lights = window.vrPokerWorld.lights;
    return {
      eyesWorld,
      chestWorld,
      headTris,
      bodyTris,
      materials: [...matNames].sort(),
      lightCheck: {
        lightGroupChildren: lights.group.children.length,
        lampAngleDeg: Number(((lights.lamp.angle * 180) / Math.PI).toFixed(2)),
        lampPenumbra: Number(lights.lamp.penumbra.toFixed(3)),
        lampShadowFocus: Number(lights.lamp.shadow.focus.toFixed(3)),
        wideCastShadow: lights.wide.castShadow,
      },
    };
  });
}

async function setFace(page, faceObj) {
  await page.evaluate((f) => {
    window.vrPokerLookLock.faceOverride = f;
  }, faceObj);
}

for (const tier of tiers) {
  console.log(`\n=== TIER: ${tier} ===`);
  meta.tiers[tier] = { shots: {} };

  // 1. Full seat v1 shots (2720x1530, lamp ON): rest, smile, chuckle, scowl
  {
    const { page, close, consoleLines } = await openBuiltPage({
      width: seatFmt.width,
      height: seatFmt.height,
      tier,
      seed,
      from: siteDir,
      query: { preset, bench: "men", lamp: "1" },
    });
    try {
      const baseText = await page.evaluate(async ({ preset, seed }) => {
        const t = await window.vrPoker.makeTake({ preset, seed });
        return t.text;
      }, { preset, seed });
      await page.evaluate((text) => window.vrPoker.loadTake(text), patchSalLookAtPlayer(baseText));
      await page.evaluate((f) => window.vrPoker.still("room.v1", f), frame);
      const info = await installFaceHook(page);
      meta.tiers[tier].sceneInfo = info;
      console.log(`  built Sal verified: headTris=${info.headTris}, bodyTris=${info.bodyTris}, eyes=${info.eyesWorld.map(n=>n.toFixed(3))}, L3=${info.lightCheck.lampAngleDeg}deg`);

      for (const [name, weights] of Object.entries(FACES)) {
        const t0 = now();
        await setFace(page, weights);
        const { dataUrl, stats } = await page.evaluate(async (f) => {
          window.vrPoker.setCamera(null);
          const dataUrl = await window.vrPoker.still("room.v1", f);
          return { dataUrl, stats: window.vrPoker.stats() };
        }, frame);
        const file = resolve(outDir, `v1_${name}.${tier}.png`);
        writeFileSync(file, pngOf(dataUrl));
        meta.tiers[tier].shots[`v1_${name}`] = { file: `v1_${name}.${tier}.png`, draws: stats.perSample.calls };
        console.log(`  v1_${name}.${tier}.png: draws=${stats.perSample.calls} (${seconds(t0).toFixed(1)}s)`);
      }

      for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-4)) console.log("  page " + l);
    } finally {
      await close();
    }
  }

  // 2. Close-up faces & body detail from player's eye (1024x1024, lamp ON)
  {
    const { page, close } = await openBuiltPage({
      width: 1024,
      height: 1024,
      tier,
      seed,
      from: siteDir,
      query: { preset, bench: "men", lamp: "1" },
    });
    try {
      const baseText = await page.evaluate(async ({ preset, seed }) => {
        const t = await window.vrPoker.makeTake({ preset, seed });
        return t.text;
      }, { preset, seed });
      await page.evaluate((text) => window.vrPoker.loadTake(text), patchSalLookAtPlayer(baseText));
      await page.evaluate((f) => window.vrPoker.still("room.v1", f), frame);
      const info = await installFaceHook(page);
      const ew = info.eyesWorld;
      const headAim = [ew[0], ew[1] - 0.032, ew[2]];

      // 4 faces close-up from player's eye
      for (const [name, weights] of Object.entries(FACES)) {
        const t0 = now();
        await setFace(page, weights);
        const dataUrl = await page.evaluate(async ({ eye, aim, f }) => {
          window.vrPoker.setCamera(eye, aim, 11.5);
          return window.vrPoker.still("room.v1", f);
        }, { eye: EYE, aim: headAim, f: frame });
        const file = resolve(outDir, `face_${name}.${tier}.png`);
        writeFileSync(file, pngOf(dataUrl));
        console.log(`  face_${name}.${tier}.png (${seconds(t0).toFixed(1)}s)`);
      }

      // Seated torso/collar/tie/sleeve close-up from player's eye
      {
        const t0 = now();
        await setFace(page, FACES.rest);
        const bodyAim = [ew[0], ew[1] - 0.24, ew[2]];
        const dataUrl = await page.evaluate(async ({ eye, aim, f }) => {
          window.vrPoker.setCamera(eye, aim, 25);
          return window.vrPoker.still("room.v1", f);
        }, { eye: EYE, aim: bodyAim, f: frame });
        writeFileSync(resolve(outDir, `body_seat.${tier}.png`), pngOf(dataUrl));
        console.log(`  body_seat.${tier}.png (${seconds(t0).toFixed(1)}s)`);
      }

      // Elevated downward collar & sleeve-cap inspection shot (M120)
      {
        const t0 = now();
        await setFace(page, FACES.rest);
        const collarEye = [0.0, 1.56, 0.05];
        const collarAim = [ew[0], ew[1] - 0.17, ew[2]];
        const dataUrl = await page.evaluate(async ({ eye, aim, f }) => {
          window.vrPoker.setCamera(eye, aim, 34);
          return window.vrPoker.still("room.v1", f);
        }, { eye: collarEye, aim: collarAim, f: frame });
        writeFileSync(resolve(outDir, `collar_down.${tier}.png`), pngOf(dataUrl));
        console.log(`  collar_down.${tier}.png (${seconds(t0).toFixed(1)}s)`);
      }
    } finally {
      await close();
    }
  }

  // 3. Lamp OFF (ember glow check, M123 pt 2) — full seat v1 + close-up face
  {
    const { page, close } = await openBuiltPage({
      width: seatFmt.width,
      height: seatFmt.height,
      tier,
      seed,
      from: siteDir,
      query: { preset, bench: "men", lamp: "0" },
    });
    try {
      const baseText = await page.evaluate(async ({ preset, seed }) => {
        const t = await window.vrPoker.makeTake({ preset, seed });
        return t.text;
      }, { preset, seed });
      await page.evaluate((text) => window.vrPoker.loadTake(text), patchSalLookAtPlayer(baseText));
      await page.evaluate((f) => window.vrPoker.still("room.v1", f), frame);
      await installFaceHook(page);
      await setFace(page, FACES.rest);
      const t0 = now();
      const dataUrl = await page.evaluate(async (f) => {
        window.vrPoker.setCamera(null);
        return window.vrPoker.still("room.v1", f);
      }, frame);
      writeFileSync(resolve(outDir, `v1_lamp_off.${tier}.png`), pngOf(dataUrl));
      console.log(`  v1_lamp_off.${tier}.png (${seconds(t0).toFixed(1)}s)`);
    } finally {
      await close();
    }
  }
  {
    const { page, close } = await openBuiltPage({
      width: 1024,
      height: 1024,
      tier,
      seed,
      from: siteDir,
      query: { preset, bench: "men", lamp: "0" },
    });
    try {
      const baseText = await page.evaluate(async ({ preset, seed }) => {
        const t = await window.vrPoker.makeTake({ preset, seed });
        return t.text;
      }, { preset, seed });
      await page.evaluate((text) => window.vrPoker.loadTake(text), patchSalLookAtPlayer(baseText));
      await page.evaluate((f) => window.vrPoker.still("room.v1", f), frame);
      const info = await installFaceHook(page);
      await setFace(page, FACES.rest);
      const ew = info.eyesWorld;
      const headAim = [ew[0], ew[1] - 0.032, ew[2]];
      const t0 = now();
      const dataUrl = await page.evaluate(async ({ eye, aim, f }) => {
        window.vrPoker.setCamera(eye, aim, 11.5);
        return window.vrPoker.still("room.v1", f);
      }, { eye: EYE, aim: headAim, f: frame });
      writeFileSync(resolve(outDir, `face_lamp_off.${tier}.png`), pngOf(dataUrl));
      console.log(`  face_lamp_off.${tier}.png (${seconds(t0).toFixed(1)}s)`);
    } finally {
      await close();
    }
  }

  // 4. Lamp swung on built Sal body (M124 (a) & (b)) — 1920x1080
  {
    const { page, close } = await openBuiltPage({
      width: swingFmt.width,
      height: swingFmt.height,
      tier,
      seed,
      from: siteDir,
      query: { preset, bench: "men", lamp: "1" },
    });
    try {
      const baseTakeText = await page.evaluate(async ({ preset, seed }) => {
        const t = await window.vrPoker.makeTake({ preset, seed });
        return t.text;
      }, { preset, seed });
      await page.evaluate((text) => window.vrPoker.loadTake(text), patchSalLookAtPlayer(baseTakeText));
      await page.evaluate((f) => window.vrPoker.still("room.v1", f), frame);
      await installFaceHook(page);
      await setFace(page, FACES.rest);

      for (const pose of SWING_POSES) {
        const patched = patchSalLookAtPlayer(baseTakeText, pose);
        const t0 = now();
        const dataUrl = await page.evaluate(async ({ text, f }) => {
          await window.vrPoker.loadTake(text);
          window.vrPoker.setCamera(null);
          return window.vrPoker.still("room.v1", f);
        }, { text: patched, f: frame });
        writeFileSync(resolve(outDir, `swing_${pose.id}.${tier}.png`), pngOf(dataUrl));
        console.log(`  swing_${pose.id}.${tier}.png (${seconds(t0).toFixed(1)}s)`);
      }
    } finally {
      await close();
    }
  }
}

writeFileSync(resolve(outDir, "meta.json"), JSON.stringify(meta, null, 2) + "\n");
console.log(`\nAll Look-lock captures completed in ${seconds(started).toFixed(1)}s`);
