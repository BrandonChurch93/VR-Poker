#!/usr/bin/env node
// Call 203 (M115 pt 2) — Men's light trial runner.
// Modifies the page's actual live lights (world.light.lamp, world.light.lamp-wide,
// world.light.lamp-bounce, world.light.fill) in-place with ZERO extra lights and
// wide.castShadow = false strictly enforced, so draw calls and light counts match main.
//
// Usage:
//   node pipeline/look/bench/call203/run_trial.mjs \
//     --head out/work/head_B_I2/sal-head.rough.glb \
//     --tier rough --trials out/work/call203/explore.json \
//     --out out/work/call203/explore_rough --views v1,close --lamp 1
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { args, formatOf, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "0"));
const outDir = resolve(a.flag("out", "out/work/call203/run"));
const px = Number(a.flag("px", "1280"));
const format = formatOf(a.flag("format", "3566x2006"), cfg);
const eye = a.flag("eye", "0,1.2,0.9").split(",").map(Number);
const trials = JSON.parse(readFileSync(resolve(a.flag("trials")), "utf8"));
const lamps = a.flag("lamp", "1").split(",").map(Number);
const views = a.flag("views", "v1,close").split(",");
const headFile = a.flag("head", `out/work/head_B_I2/sal-head.${tier}.glb`);
const MEN = ["sal", "vince", "donnie"];
const lampGroup = JSON.parse(readFileSync(resolve(root, "config/look.json"), "utf8")).lightGroups.lamp;
const lampFull = lampGroup.baked * lampGroup.candelaPerBaked;

// Built head geometry constants (same as src/world/bench/men.mjs)
const HEAD = { boxBackM: 0.066, crownChinMidDownM: 0.02, skinMidDownM: 0.038, tallM: 0.3 };
const EYES_Y = { sal: 1.302 };

// Face measurement boxes (metres in head's file: 0,0,0 between eyes; +y up; +z forward; +x his left).
// Covers all M115 pt 2 + M116 pt 4 regions: dome, forehead, browGap, upperLid, eye, nose, cheek, chin, underChin.
const FACE = [
  { name: "dome", at: [0, 0.086, -0.032], mm: 20, side: 0 },
  { name: "forehead", at: [0, 0.055, 0.016], mm: 18, side: 0 },
  { name: "browGap", at: [0, 0.016, 0.029], mm: 10, side: 0 },
  { name: "upperLid", at: [0.036, 0.009, 0.025], mm: 12, mmHigh: 7, side: 1 },
  { name: "eye", at: [0.036, 0.0, 0.020], mm: 24, mmHigh: 12, side: 1 },
  { name: "nose", at: [0, -0.022, 0.046], mm: 12, side: 0 },
  { name: "cheek", at: [0.056, -0.032, 0.028], mm: 16, side: 1 },
  { name: "chin", at: [0, -0.105, 0.030], mm: 16, side: 0 },
  { name: "underChin", at: [0, -0.155, 0.012], mm: 14, side: 0 },
];
const WALL = { sal: [0.02, 0.1, 0.09, 0.14], vince: [0.9, 0.72, 0.08, 0.16], donnie: [0.02, 0.05, 0.09, 0.14] };
const NO_CIGAR = ["vince", "donnie"];

const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
const unit = (p) => {
  const l = Math.hypot(...p) || 1;
  return p.map((v) => v / l);
};
const project = (point, cam, width, height) => {
  const f = unit(sub(cam.aim, cam.place));
  const r = unit(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const d = sub(point, cam.place);
  const z = dot(d, f);
  const t = Math.tan((cam.fov * Math.PI) / 360);
  return { x: ((dot(d, r) / (z * t * (width / height)) + 1) / 2) * width, y: ((1 - dot(d, u) / (z * t)) / 2) * height, pxPerM: height / (2 * z * t) };
};
const headToRoom = (p, at, turn) => [
  at[0] + p[0] * Math.cos(turn) + p[2] * Math.sin(turn),
  at[1] + p[1],
  at[2] - p[0] * Math.sin(turn) + p[2] * Math.cos(turn),
];

const boxesOf = (man, cam, s, size) => {
  const boxes = {};
  const toCam = sub(cam.place, s.at);
  const across = toCam[0] * Math.cos(s.turn) - toCam[2] * Math.sin(s.turn);
  const front = Math.abs(across) < 0.05;
  const seen = across >= 0 ? 1 : -1;
  for (const b of FACE) {
    const sides = b.side === 0 ? [0] : front ? [1, -1] : [seen];
    for (const side of sides) {
      const x = side === 0 ? 0 : b.at[0] * side;
      const p = project(headToRoom([x, b.at[1], b.at[2]], s.at, s.turn), cam, size.width, size.height);
      const w = Math.round((b.mm / 1000) * p.pxPerM);
      const h = Math.round(((b.mmHigh ?? b.mm) / 1000) * p.pxPerM);
      boxes[`${b.name}${side === 0 ? "" : side > 0 ? ".L" : ".R"}`] = { x: Math.round(p.x - w / 2), y: Math.round(p.y - h / 2), w, h };
    }
  }
  const wall = WALL[man];
  boxes.wall = { x: Math.round(wall[0] * size.width), y: Math.round(wall[1] * size.height), w: Math.round(wall[2] * size.width), h: Math.round(wall[3] * size.height) };
  return boxes;
};

mkdirSync(outDir, { recursive: true });
const started = now();
let code = 0;
const statsOut = {};

for (const lamp of lamps) {
  for (const kind of views) {
    const size = kind === "v1" ? { width: format.width, height: format.height } : { width: px, height: px };
    const { page, close, consoleLines } = await openPage({ ...size, tier, seed, query: { preset, bench: "men", lamp: String(lamp) } });
    try {
      await page.evaluate(async ({ preset, seed }) => {
        const t = await window.vrPoker.makeTake({ preset, seed });
        await window.vrPoker.loadTake(t.text);
      }, { preset, seed });
      await page.evaluate((frame) => window.vrPoker.still("room.v1", frame), frame);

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
        window.vrPokerCall203 = {
          orig: {
            lampAngle: lights.lamp.angle,
            lampPenumbra: lights.lamp.penumbra,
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
          const st = window.vrPokerCall203;
          if (st.cfg) {
            const c = st.cfg;
            const lampL = lights.lamp;
            const wideL = lights.wide;
            // Level from lamp (0 when lamp is off, 1 when full)
            const lampLevel = lampL.intensity / (c.lampFull || 9.552);
            if (c.lamp) {
              if (c.lamp.angleDegrees !== undefined) lampL.angle = (c.lamp.angleDegrees * Math.PI) / 180;
              if (c.lamp.softness !== undefined) lampL.penumbra = c.lamp.softness;
              if (c.lamp.strengthMul !== undefined) lampL.intensity = lampL.intensity * c.lamp.strengthMul;
            }
            if (c.wide) {
              if (c.wide.strength !== undefined) wideL.intensity = c.wide.strength * lampLevel;
              if (c.wide.angleDegrees !== undefined) wideL.angle = (c.wide.angleDegrees * Math.PI) / 180;
              if (c.wide.softness !== undefined) wideL.penumbra = c.wide.softness;
              if (c.wide.decay !== undefined) wideL.decay = c.wide.decay;
              wideL.castShadow = false;
              const up = c.wide.up ?? 0;
              wideL.position.copy(lampL.position);
              wideL.position.y += up;
              wideL.target.position.copy(lampL.target.position);
              wideL.target.position.y += up;
              wideL.updateMatrixWorld(true);
              wideL.target.updateMatrixWorld(true);
            }
            if (c.bounce && typeof c.bounce === "object") {
              if (c.bounce.strength !== undefined) {
                st.bounce.intensity = lampLevel * (c.lampBaked || 2.4) * c.bounce.strength;
              }
            }
          }
          return before.apply(this, given);
        };
        return { places, lightCount: lights.group.children.length };
      }, { men: MEN });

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

      for (const trial of trials) {
        await page.evaluate(({ trial, lampFull }) => {
          const lights = window.vrPokerWorld.lights;
          const st = window.vrPokerCall203;
          // Reset to main originals
          lights.lamp.angle = st.orig.lampAngle;
          lights.lamp.penumbra = st.orig.lampPenumbra;
          lights.wide.angle = st.orig.wideAngle;
          lights.wide.penumbra = st.orig.widePenumbra;
          lights.wide.decay = st.orig.wideDecay;
          lights.wide.distance = st.orig.wideDistance;
          lights.wide.castShadow = false;
          if (trial.bounce && typeof trial.bounce === "object") {
            st.bounce.color.set(trial.bounce.sky ?? "#4a382a");
            st.bounce.groundColor.set(trial.bounce.ground ?? "#5d6e48");
          } else {
            st.bounce.color.copy(st.orig.bounceColor).multiplyScalar(trial.bounce ?? 1);
            st.bounce.groundColor.copy(st.orig.bounceGround).multiplyScalar(trial.bounce ?? 1);
          }
          st.fill.color.copy(st.orig.fillColor).multiplyScalar(trial.fill ?? 1);
          st.fill.groundColor.copy(st.orig.fillGround).multiplyScalar(trial.fill ?? 1);
          st.cfg = trial.main ? null : { ...trial, lampFull, lampBaked: 2.4 };
        }, { trial, lampFull });

        const shots = kind === "v1" ? [{ name: "v1", cam: null }] : MEN.map((man) => {
          const s = stood[man];
          const aim = [s.standInMiddle[0], s.at[1] - HEAD.skinMidDownM, s.standInMiddle[2]];
          const far = Math.hypot(...sub(aim, eye));
          return { name: man, cam: { place: eye, aim, fov: (2 * Math.atan(HEAD.tallM / 2 / far) * 180) / Math.PI } };
        });

        for (const shot of shots) {
          const t0 = now();
          const { dataUrl, stats, lightCheck } = await page.evaluate(async ({ cam, frame }) => {
            window.vrPoker.setCamera(cam ? cam.place : null, cam ? cam.aim : undefined, cam ? cam.fov : undefined);
            const dataUrl = await window.vrPoker.still("room.v1", frame);
            const stats = window.vrPoker.stats();
            const l = window.vrPokerWorld.lights;
            return {
              dataUrl,
              stats,
              lightCheck: {
                lightGroupChildren: l.group.children.length,
                lampAngleDeg: Number(((l.lamp.angle * 180) / Math.PI).toFixed(2)),
                lampPenumbra: Number(l.lamp.penumbra.toFixed(3)),
                lampIntensity: Number(l.lamp.intensity.toFixed(4)),
                wideCastShadow: l.wide.castShadow,
                wideIntensity: Number(l.wide.intensity.toFixed(4)),
                widePosY: Number(l.wide.position.y.toFixed(4)),
                lampPosY: Number(l.lamp.position.y.toFixed(4)),
              },
            };
          }, { cam: shot.cam, frame });

          const lampTag = lamp === 1 ? "on" : "off";
          const file = resolve(outDir, `${trial.name}.${lampTag}.${shot.name}.png`);
          writeFileSync(file, pngOf(dataUrl));
          const boxes = shot.cam ? boxesOf(shot.name, shot.cam, stood[shot.name], size) : {};
          writeFileSync(file.replace(/\.png$/, ".boxes.json"), JSON.stringify({ trial, lamp, man: shot.cam ? shot.name : null, camera: shot.cam, stood, width: size.width, height: size.height, boxes, stats, lightCheck }, null, 2) + "\n");
          writeRecord(file, { what: "call203 men light trial", tier, preset, seed, frame, lamp, trial, camera: shot.cam, format: size, stats, lightCheck });
          if (shot.name === "v1") statsOut[`${trial.name}.${lampTag}`] = { stats, lightCheck };
          console.log(`${trial.name} ${tier} lamp=${lampTag} ${shot.name}: draws=${stats.perSample.calls} wideShadow=${lightCheck.wideCastShadow} wideY=${lightCheck.widePosY} (${seconds(t0).toFixed(1)}s)`);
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
    if (code) break;
  }
  if (code) break;
}

writeFileSync(resolve(outDir, "run_stats.json"), JSON.stringify(statsOut, null, 2) + "\n");
console.log(`Done in ${seconds(started).toFixed(1)}s`);
process.exit(code);
