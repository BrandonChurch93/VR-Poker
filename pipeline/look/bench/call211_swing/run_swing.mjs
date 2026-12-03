#!/usr/bin/env node
// Call 211 (M122 pt 3) — Lamp-swung comparison sheet runner.
// Renders `main (before Call 211)` beside live `L3` (ZERO overrides) from the seat (`v1`),
// `film` tier, with the B + I2 head (same as Call 207), across 5 lamp swing poses.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { args, formatOf, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "0"));
const outDir = resolve(a.flag("out", "out/work/call211_swing"));
const format = formatOf(a.flag("format", "1920x1080"), cfg);
const headFile = a.flag("head", `out/work/head_B_I2/sal-head.${tier}.glb`);
const MEN = ["sal", "vince", "donnie"];
const NO_CIGAR = ["vince", "donnie"];

const lampGroup = JSON.parse(readFileSync(resolve(root, "config/look.json"), "utf8")).lightGroups.lamp;
const lampFull = lampGroup.baked * lampGroup.candelaPerBaked;

// Exact discrete peak of `PRESS.knock` in src/scenes/room/room.ts (`stepLamp`):
//   pushX = 0.5, swingLength = 0.95 -> initial swingSpeed = 0.5 / 0.95 = 0.526316 rad/s
//   gravity = 9.81, damping = 0.25, tickHz = 60, maxSwing = 0.6 rad (34.3775 deg)
//   damped peak at tick 29 (t = 0.4833 s): 0.153983 rad (8.8226 deg)
//   (undamped small-angle peak: (0.5/0.95)/sqrt(9.81/0.95) = 0.163785 rad = 9.3842 deg)
const computeKnockPeak = () => {
  const gravity = 9.81;
  const swingLength = 0.95;
  const damping = 0.25;
  const maxSwing = 0.6;
  const hz = cfg.clock.tickHz;
  const dt = 1 / hz;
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

// Seat vectors from src/scenes/room/layout.ts (`menSeatsFromT`) & src/scenes/sal/puppet/picture.ts (`HEAD_CIRCLE_PX`):
//   Sal:    [ 0.000, 0, -0.855] -> exact -z
//   Vince:  [-0.855, 0,  0.000] -> exact -x
//   Donnie: [+0.855, 0,  0.000] -> exact +x
// Because Donnie's seat vector is exact +x, Row 3 is knock press (+x, toward Donnie)
// and Row 4 is maxSwing (+0.6 rad = +34.38 deg) toward Donnie (+x).
const POSES = [
  {
    id: "1_rest",
    label: "1. Lamp at rest",
    detail: "swing = (0.0000, 0.0000) rad  |  (0.00, 0.00) deg",
    swing: 0,
    swingZ: 0,
  },
  {
    id: "2_knock_vince",
    label: "2. Knock press far point toward Vince (-x)",
    detail: `swing = (${(-K.peak).toFixed(5)}, 0.0000) rad  |  (${(-K.peakDeg).toFixed(2)}, 0.00) deg  [seat -x: (-0.855, 0, 0)]`,
    swing: -K.peak,
    swingZ: 0,
  },
  {
    id: "3_knock_donnie",
    label: "3. Knock press far point toward Donnie (+x)",
    detail: `swing = (+${K.peak.toFixed(5)}, 0.0000) rad  |  (+${K.peakDeg.toFixed(2)}, 0.00) deg  [seat +x: (+0.855, 0, 0)]`,
    swing: K.peak,
    swingZ: 0,
  },
  {
    id: "4_max_donnie",
    label: "4. Max swing toward Donnie (+x, timing.lamp.maxSwing)",
    detail: `swing = (+${K.maxSwing.toFixed(5)}, 0.0000) rad  |  (+${K.maxSwingDeg.toFixed(2)}, 0.00) deg  [Donnie sits on exact +x]`,
    swing: K.maxSwing,
    swingZ: 0,
  },
  {
    id: "5_knock_sal",
    label: "5. Knock press far point toward Sal (-z)",
    detail: `swing = (0.0000, ${(-K.peak).toFixed(5)}) rad  |  (0.00, ${(-K.peakDeg).toFixed(2)}) deg  [seat -z: (0, 0, -0.855)]`,
    swing: 0,
    swingZ: -K.peak,
  },
];

const TRIALS = [
  {
    name: "main",
    lamp: { angleDegrees: 72, softness: 0.55, shadowFocus: 0.7 },
    wide: { strength: 3.0, angleDegrees: 89, softness: 0.1, decay: 0 },
    bounce: { sky: "#4a382a", ground: "#5d6e48", strength: 1.0 },
  },
  {
    name: "L3",
    live: true,
  },
];

// Built head geometry constants (same as call207/run_trial.mjs)
const HEAD = { boxBackM: 0.066, crownChinMidDownM: 0.02 };
const EYES_Y = { sal: 1.302 };

mkdirSync(outDir, { recursive: true });
const started = now();
let code = 0;
const statsOut = { knockPeak: K, poses: POSES, headFile, tier, format, shots: {} };

const { page, close, consoleLines } = await openPage({
  width: format.width,
  height: format.height,
  tier,
  seed,
  query: { preset, bench: "men", lamp: "1" },
});

try {
  // Build base take once
  const baseTakeText = await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
    return t.text;
  }, { preset, seed });

  await page.evaluate((frame) => window.vrPoker.still("room.v1", frame), frame);

  // Locate men stand-in heads, hide them, and install light override hook
  const found = await page.evaluate(({ men }) => {
    let top = window.vrPokerWorld.bench.group;
    while (top.parent) top = top.parent;
    top.updateMatrixWorld(true);
    const places = {};
    for (const man of men) {
      let best = null;
      top.traverse((o) => {
        if (!o.isMesh || o.userData.standIn !== `${man}.head`) return;
        o.geometry.computeBoundingBox();
        const bb = o.geometry.boundingBox;
        const e = o.matrixWorld.elements;
        const c = [(bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2];
        const at = [0, 1, 2].map((i) => e[i] * c[0] + e[4 + i] * c[1] + e[8 + i] * c[2] + e[12 + i]);
        const across = (bb.max.x - bb.min.x) * Math.hypot(e[0], e[1], e[2]);
        if (!best || across > best.across) best = { at, across };
        o.visible = false;
      });
      places[man] = best;
    }
    const lights = window.vrPokerWorld.lights;
    const named = (name) => lights.group.children.find((o) => o.name === name);
    const bounce = named("world.light.lamp-bounce");
    const fill = named("world.light.fill");
    window.vrPokerCall211 = {
      orig: {
        lampAngle: lights.lamp.angle,
        lampPenumbra: lights.lamp.penumbra,
        lampShadowFocus: lights.lamp.shadow.focus,
        wideAngle: lights.wide.angle,
        widePenumbra: lights.wide.penumbra,
        wideDecay: lights.wide.decay,
        wideDistance: lights.wide.distance,
        bounceColor: bounce.color.clone(),
        bounceGround: bounce.groundColor.clone(),
        fillColor: fill.color.clone(),
        fillGround: fill.groundColor.clone(),
      },
      bounce,
      fill,
      cfg: null,
    };
    const before = top.onBeforeRender;
    top.onBeforeRender = function (...given) {
      const st = window.vrPokerCall211;
      if (st.cfg) {
        const c = st.cfg;
        const lampL = lights.lamp;
        const wideL = lights.wide;
        const lampLevel = lampL.intensity / (c.lampFull || 9.552);
        if (c.lamp) {
          if (c.lamp.angleDegrees !== undefined) lampL.angle = (c.lamp.angleDegrees * Math.PI) / 180;
          if (c.lamp.softness !== undefined) lampL.penumbra = c.lamp.softness;
          if (c.lamp.shadowFocus !== undefined) lampL.shadow.focus = c.lamp.shadowFocus;
        }
        if (c.wide) {
          if (c.wide.strength !== undefined) wideL.intensity = c.wide.strength * lampLevel;
          if (c.wide.angleDegrees !== undefined) wideL.angle = (c.wide.angleDegrees * Math.PI) / 180;
          if (c.wide.softness !== undefined) wideL.penumbra = c.wide.softness;
          if (c.wide.decay !== undefined) wideL.decay = c.wide.decay;
          wideL.castShadow = false;
        }
        if (c.bounce && typeof c.bounce === "object") {
          if (c.bounce.strength !== undefined) {
            st.bounce.intensity = lampLevel * (c.lampBaked || 2.4) * c.bounce.strength;
          }
        }
      }
      return before.apply(this, given);
    };
    return { places };
  }, { men: MEN });

  // Mount B + I2 head at all three men's places
  const stood = {};
  for (const man of MEN) {
    const mid = found.places[man]?.at;
    const turn = Math.atan2(-mid[0], -mid[2]);
    const eyesY = EYES_Y[man] ?? mid[1] + HEAD.crownChinMidDownM;
    const at = [mid[0] + Math.sin(turn) * HEAD.boxBackM, eyesY, mid[2] + Math.cos(turn) * HEAD.boxBackM];
    stood[man] = { standInMiddle: mid, at, turn };
  }
  const b64 = readFileSync(resolve(headFile)).toString("base64");
  for (const man of MEN) {
    await page.evaluate(async ({ b64, at, turn }) => {
      const raw = atob(b64);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      return window.vrPokerWorld.bench.addHead(bytes.buffer, at, turn);
    }, { b64, at: stood[man].at, turn: stood[man].turn });
  }
  await page.evaluate((offAt) => {
    const heads = window.vrPokerWorld.bench.group.children.filter((o) => o.name.startsWith("world.bench.sal-head"));
    offAt.forEach((i) => heads[i].traverse((o) => { if (o.name === "cigar") o.visible = false; }));
  }, NO_CIGAR.map((m) => MEN.indexOf(m)));

  const baseTakeObj = JSON.parse(baseTakeText);

  for (const pose of POSES) {
    // Clone base take and pin room.lamp.swing / swingZ across all room slice entries
    const takeObj = structuredClone(baseTakeObj);
    for (const entry of takeObj.slices.room) {
      const roomSlice = entry[1];
      roomSlice.lamp.swing = pose.swing;
      roomSlice.lamp.swingZ = pose.swingZ;
      roomSlice.lamp.swingSpeed = 0;
      roomSlice.lamp.swingZSpeed = 0;
    }
    await page.evaluate(async (obj) => {
      await window.vrPoker.loadTake(obj);
    }, takeObj);

    for (const trial of TRIALS) {
      await page.evaluate(({ trial, lampFull }) => {
        const lights = window.vrPokerWorld.lights;
        const st = window.vrPokerCall211;
        lights.lamp.angle = st.orig.lampAngle;
        lights.lamp.penumbra = st.orig.lampPenumbra;
        lights.lamp.shadow.focus = st.orig.lampShadowFocus;
        lights.wide.angle = st.orig.wideAngle;
        lights.wide.penumbra = st.orig.widePenumbra;
        lights.wide.decay = st.orig.wideDecay;
        lights.wide.distance = st.orig.wideDistance;
        lights.wide.castShadow = false;
        st.bounce.color.copy(st.orig.bounceColor);
        st.bounce.groundColor.copy(st.orig.bounceGround);
        st.fill.color.copy(st.orig.fillColor);
        st.fill.groundColor.copy(st.orig.fillGround);
        if (!trial.live && trial.bounce && typeof trial.bounce === "object") {
          st.bounce.color.set(trial.bounce.sky);
          st.bounce.groundColor.set(trial.bounce.ground);
        }
        st.cfg = trial.live ? null : { ...trial, lampFull, lampBaked: 2.4 };
      }, { trial, lampFull });

      const t0 = now();
      const { dataUrl, stats, check } = await page.evaluate(async ({ frame }) => {
        window.vrPoker.setCamera(null);
        const dataUrl = await window.vrPoker.still("room.v1", frame);
        const stats = window.vrPoker.stats();
        const l = window.vrPokerWorld.lights;
        const roomLamp = window.vrPoker.state().room.lamp;
        return {
          dataUrl,
          stats,
          check: {
            swing: Number(roomLamp.swing.toFixed(6)),
            swingZ: Number(roomLamp.swingZ.toFixed(6)),
            bulb: [
              Number(l.lamp.position.x.toFixed(4)),
              Number(l.lamp.position.y.toFixed(4)),
              Number(l.lamp.position.z.toFixed(4)),
            ],
            target: [
              Number(l.lamp.target.position.x.toFixed(4)),
              Number(l.lamp.target.position.y.toFixed(4)),
              Number(l.lamp.target.position.z.toFixed(4)),
            ],
            lampAngleDeg: Number(((l.lamp.angle * 180) / Math.PI).toFixed(2)),
            lampPenumbra: Number(l.lamp.penumbra.toFixed(3)),
            lampShadowFocus: Number(l.lamp.shadow.focus.toFixed(3)),
            wideIntensity: Number(l.wide.intensity.toFixed(3)),
            bounceIntensity: Number(window.vrPokerCall211.bounce.intensity.toFixed(3)),
          },
        };
      }, { frame });

      const file = resolve(outDir, `${pose.id}.${trial.name}.v1.png`);
      writeFileSync(file, pngOf(dataUrl));
      writeRecord(file, { what: "call211 lamp-swung film sheet", tier, preset, seed, frame, pose, trial, format, stats, check });
      statsOut.shots[`${pose.id}.${trial.name}`] = { stats, check };
      console.log(
        `${pose.id} ${trial.name}: swing=(${check.swing}, ${check.swingZ}) bulb=[${check.bulb.join(",")}] ang=${check.lampAngleDeg} pen=${check.lampPenumbra} foc=${check.lampShadowFocus} draws=${stats.perSample.calls} (${seconds(t0).toFixed(1)}s)`
      );
    }
  }
  for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-6)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`Run failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}

writeFileSync(resolve(outDir, "run_stats.json"), JSON.stringify(statsOut, null, 2) + "\n");
console.log(`Done in ${seconds(started).toFixed(1)}s`);
process.exit(code);
