#!/usr/bin/env node
// Call 213 + Call 214 (M127 pt 4 LIGHT, M127 pt 6, M128 addendum) — Live spot trial bench
// on built Sal (head b1867823 + body 479fa27c) + built poker table (table.film.glb, 6398cf85).
// Renders from the player's seat (`room.v1`, 2720x1530) across:
//   - rest (0, 0)
//   - knock_sal (0, -0.153983 rad = -8.82 deg toward Sal)
//   - max_donnie (+0.600 rad = +34.38 deg toward Donnie)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { args, formatOf, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { openSite } from "../../../../tools/lib/frozen.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tiers = a.flag("tiers", "rough,film").split(",");
const trialFilter = a.flag("trials", "L3,L4a,L4b,L4c").split(",");
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "0"));
const siteDir = resolve(a.flag("from", "/tmp/wt-site"));
const tableGlbPath = resolve(a.flag("table", "/tmp/wt-site/public/models/table/table.film.glb"));
const outDir = resolve(a.flag("out", "out/work/call213_light"));
const seatFmt = formatOf(a.flag("seat", "2720x1530"), cfg);

const lampGroup = JSON.parse(readFileSync(resolve(root, "config/look.json"), "utf8")).lightGroups.lamp;
const lampFull = lampGroup.baked * lampGroup.candelaPerBaked; // 2.4 * 3.98 = 9.552

// Exact discrete peak of PRESS.knock in src/scenes/room/room.ts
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
const POSES = [
  { id: "rest", label: "At rest", swing: 0, swingZ: 0 },
  { id: "knock_sal", label: "lamp.knock far toward Sal (-8.82 deg)", swing: 0, swingZ: -K.peak },
  { id: "max_donnie", label: "maxSwing toward Donnie (+34.38 deg)", swing: K.maxSwing, swingZ: 0 },
];

// All candidate trials leave wide (2.8), bounce (1.4), fill (1.5), and neon untouched so Call 211 head readings hold.
const ALL_TRIALS = [
  {
    name: "L3",
    label: "L3 (main: 48 deg, soft 0.12, 1.00x = 9.55 cd)",
    live: true,
  },
  {
    name: "L4a",
    label: "L4a (tight cone: 38 deg, soft 0.22, 1.00x = 9.55 cd)",
    lamp: { angleDegrees: 38, softness: 0.22, shadowFocus: 0.95, scale: 1.00 },
  },
  {
    name: "L4b",
    label: "L4b (tight + low spot: 36 deg, soft 0.30, 0.40x = 3.82 cd)",
    lamp: { angleDegrees: 36, softness: 0.30, shadowFocus: 0.95, scale: 0.40 },
  },
  {
    name: "L4c",
    label: "L4c (tight + 2x spot: 38 deg, soft 0.22, 2.00x = 19.10 cd)",
    lamp: { angleDegrees: 38, softness: 0.22, shadowFocus: 0.95, scale: 2.00 },
  },
];

const TRIALS = ALL_TRIALS.filter((t) => trialFilter.includes(t.name));
const EYE = [0, 1.2, 0.9];
const TABLE_STANDINS = ["table.table", "table.felt", "table.rail", "table.the-line"];

const FACES_REST = {
  sal_cigarClench: 1.0,
  mouthFrownLeft: 0.4,
  mouthFrownRight: 0.4,
  mouthShrugLower: 0.6,
};

function patchTake(takeText, swingPose) {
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
  for (const entry of o.slices.room ?? []) {
    const r = entry[1];
    if (!r?.lamp) continue;
    r.lamp.swing = swingPose.swing;
    r.lamp.swingZ = swingPose.swingZ;
    r.lamp.swingSpeed = 0;
    r.lamp.swingZSpeed = 0;
  }
  return JSON.stringify(o);
}

mkdirSync(outDir, { recursive: true });
const started = now();
const tableB64 = readFileSync(tableGlbPath).toString("base64");
const meta = { knockPeak: K, lampFull, tableGlbPath, trials: TRIALS, poses: POSES, tiers: {} };

const openBuiltPage = (opts) =>
  openSite(resolve(siteDir, "dist"), { ...opts, beside: [resolve(siteDir, "public")] });

for (const tier of tiers) {
  console.log(`\n=== TIER: ${tier} ===`);
  meta.tiers[tier] = { shots: {} };

  const { page, close, consoleLines } = await openBuiltPage({
    width: seatFmt.width,
    height: seatFmt.height,
    tier,
    seed,
    query: { preset, bench: "men", lamp: "1" },
  });

  try {
    const baseTakeText = await page.evaluate(async ({ preset, seed }) => {
      const t = await window.vrPoker.makeTake({ preset, seed });
      await window.vrPoker.loadTake(t.text);
      return t.text;
    }, { preset, seed });

    await page.evaluate((f) => window.vrPoker.still("room.v1", f), frame);

    // Hide stand-in table structure and mount built table.film.glb (6398cf85) at [0, 0, 0]
    const tableInfo = await page.evaluate(async ({ encoded, standins }) => {
      const target = new Set(standins);
      let top = window.vrPokerWorld.bench.group;
      while (top.parent) top = top.parent;
      let hidden = 0;
      top.traverse((o) => {
        if (target.has(o.userData?.standIn)) {
          o.visible = false;
          hidden++;
        }
      });
      const raw = atob(encoded);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      await window.vrPokerWorld.bench.addHead(bytes.buffer, [0, 0, 0], 0);
      const added = window.vrPokerWorld.bench.group.children.at(-1);
      const mats = [];
      if (added) {
        added.traverse((o) => {
          if (!o.isMesh) return;
          o.castShadow = true;
          o.receiveShadow = true;
          const m = o.material;
          mats.push({
            mesh: o.name,
            mat: m?.name || m?.type,
            color: m?.color ? "#" + m.color.getHexString() : null,
            roughness: m?.roughness ?? null,
            metalness: m?.metalness ?? null,
            sheen: m?.sheen ?? null,
            hasMap: Boolean(m?.map),
          });
        });
      }
      return { hidden, mats };
    }, { encoded: tableB64, standins: TABLE_STANDINS });

    // Install built Sal rest face hook + spot override hook + inspect Sal materials & geometry angles
    const setupInfo = await page.evaluate(({ restFace, lampFull }) => {
      let top = window.vrPokerWorld.bench.group;
      while (top.parent) top = top.parent;
      top.updateMatrixWorld(true);

      const sal = top.getObjectByName("sal.built");
      if (!sal) throw new Error("sal.built not found in scene");

      let headMesh = null;
      let cigarObj = null;
      const salMats = [];
      const salBounds = {};
      const bulb = [0, 1.61, 0];

      sal.traverse((o) => {
        if (o.name === "cigar") cigarObj = o;
        if (!o.isMesh) return;
        if (o.morphTargetDictionary && o.morphTargetInfluences) headMesh = o;
        const m = o.material;
        const mlist = Array.isArray(m) ? m : [m];
        for (const mm of mlist) {
          if (!mm) continue;
          salMats.push({
            mesh: o.name,
            mat: mm.name || mm.type,
            color: mm.color ? "#" + mm.color.getHexString() : null,
            roughness: mm.roughness ?? null,
            metalness: mm.metalness ?? null,
            sheen: mm.sheen ?? null,
            sheenColor: mm.sheenColor ? "#" + mm.sheenColor.getHexString() : null,
            hasMap: Boolean(mm.map),
          });
        }
        o.geometry.computeBoundingBox();
        const bb = o.geometry.boundingBox;
        if (bb) {
          const e = o.matrixWorld.elements;
          const c = [(bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2];
          const wx = e[0] * c[0] + e[4] * c[1] + e[8] * c[2] + e[12];
          const wy = e[1] * c[0] + e[5] * c[1] + e[9] * c[2] + e[13];
          const wz = e[2] * c[0] + e[6] * c[1] + e[10] * c[2] + e[14];
          const dy = bulb[1] - wy;
          const r = Math.hypot(wx - bulb[0], wz - bulb[2]);
          const deg = (Math.atan2(r, dy) * 180) / Math.PI;
          salBounds[o.name] = {
            world: [Number(wx.toFixed(3)), Number(wy.toFixed(3)), Number(wz.toFixed(3))],
            coneDeg: Number(deg.toFixed(2)),
          };
        }
      });
      if (!headMesh) throw new Error("head mesh not found under sal.built");
      const cigarRest = cigarObj ? [cigarObj.position.x, cigarObj.position.y, cigarObj.position.z] : null;
      const rideM = cigarObj?.userData?.rideM ?? null;

      const lights = window.vrPokerWorld.lights;
      window.vrPokerCall213 = {
        orig: {
          angle: lights.lamp.angle,
          penumbra: lights.lamp.penumbra,
          shadowFocus: lights.lamp.shadow.focus,
        },
        lampFull,
        cfg: null,
        restFace,
        headMesh,
        cigarObj,
        cigarRest,
        rideM,
      };

      const before = top.onBeforeRender;
      top.onBeforeRender = function (...given) {
        const st = window.vrPokerCall213;
        const dict = st.headMesh.morphTargetDictionary;
        const inf = st.headMesh.morphTargetInfluences;
        for (let i = 0; i < inf.length; i++) inf[i] = 0;
        for (const [k, v] of Object.entries(st.restFace)) {
          const idx = dict[k];
          if (idx !== undefined) inf[idx] = v;
        }
        if (st.cigarObj && st.cigarRest && st.rideM) {
          let dx = 0, dy = 0, dz = 0;
          for (const [k, v] of Object.entries(st.restFace)) {
            const r = st.rideM[k];
            if (r && v) { dx += r[0] * v; dy += r[1] * v; dz += r[2] * v; }
          }
          st.cigarObj.position.set(st.cigarRest[0] + dx, st.cigarRest[1] + dy, st.cigarRest[2] + dz);
          st.cigarObj.updateMatrixWorld(true);
        }
        if (st.cfg && st.cfg.lamp) {
          const c = st.cfg.lamp;
          const lampL = lights.lamp;
          const lampLevel = lampL.intensity / st.lampFull;
          if (c.angleDegrees !== undefined) lampL.angle = (c.angleDegrees * Math.PI) / 180;
          if (c.softness !== undefined) lampL.penumbra = c.softness;
          if (c.shadowFocus !== undefined) lampL.shadow.focus = c.shadowFocus;
          if (c.scale !== undefined) lampL.intensity = st.lampFull * c.scale * lampLevel;
        }
        return before ? before.apply(this, given) : undefined;
      };

      return { salMats, salBounds };
    }, { restFace: FACES_REST, lampFull });

    meta.tiers[tier].tableInfo = tableInfo;
    meta.tiers[tier].salMats = setupInfo.salMats;
    meta.tiers[tier].salBounds = setupInfo.salBounds;
    console.log("Table mounted:", tableInfo.hidden, "stand-ins hidden,", tableInfo.mats.length, "meshes");

    for (const pose of POSES) {
      const patched = patchTake(baseTakeText, pose);
      await page.evaluate(async (txt) => {
        await window.vrPoker.loadTake(txt);
      }, patched);

      for (const trial of TRIALS) {
        await page.evaluate((trial) => {
          const lights = window.vrPokerWorld.lights;
          const st = window.vrPokerCall213;
          lights.lamp.angle = st.orig.angle;
          lights.lamp.penumbra = st.orig.penumbra;
          lights.lamp.shadow.focus = st.orig.shadowFocus;
          st.cfg = trial.live ? null : trial;
        }, trial);

        const t0 = now();
        const { dataUrl, stats, check } = await page.evaluate(async (f) => {
          window.vrPoker.setCamera(null);
          const dataUrl = await window.vrPoker.still("room.v1", f);
          const stats = window.vrPoker.stats();
          const l = window.vrPokerWorld.lights;
          const rl = window.vrPoker.state().room.lamp;
          return {
            dataUrl,
            stats,
            check: {
              swing: Number(rl.swing.toFixed(6)),
              swingZ: Number(rl.swingZ.toFixed(6)),
              lampIntensity: Number(l.lamp.intensity.toFixed(3)),
              lampAngleDeg: Number(((l.lamp.angle * 180) / Math.PI).toFixed(2)),
              lampPenumbra: Number(l.lamp.penumbra.toFixed(3)),
              lampShadowFocus: Number(l.lamp.shadow.focus.toFixed(3)),
              wideIntensity: Number(l.wide.intensity.toFixed(3)),
              wideCastShadow: l.wide.castShadow,
            },
          };
        }, frame);

        const file = resolve(outDir, `${pose.id}.${trial.name}.${tier}.png`);
        writeFileSync(file, pngOf(dataUrl));
        meta.tiers[tier].shots[`${pose.id}.${trial.name}`] = { file, stats, check };
        console.log(
          `  ${pose.id} ${trial.name} (${tier}): int=${check.lampIntensity} ang=${check.lampAngleDeg} pen=${check.lampPenumbra} wide=${check.wideIntensity} calls=${stats.perSample.calls} (${seconds(t0).toFixed(1)}s)`
        );
      }
    }

    for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-6)) console.log("  page " + l);
  } finally {
    await close();
  }
}

writeFileSync(resolve(outDir, "run_meta.json"), JSON.stringify(meta, null, 2) + "\n");
console.log(`\nDone in ${seconds(started).toFixed(1)}s`);
