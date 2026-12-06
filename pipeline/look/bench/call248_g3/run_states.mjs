#!/usr/bin/env node
// Call 248 (M157) — Real game-pipeline G3 grade ([1.13, 0.93, 0.93]) + max_sal stop verification
//
// Runs 100% from src/world/lights.ts + src/world/look.ts + config/look.json on agent/world-light:
//   - rig_on  (scale 1.00): ZERO light or grade overrides in this script; renders directly from game code.
//   - rig_off (scale 0.00): zeros only the 6 men spots (man-top/man-fill) so the lamp's own part can be read.
//
// States rendered for both rig_on and rig_off on rough and film tiers (20 frames total):
//   - rest       (0 deg)
//   - knock_sal  (-8.82 deg toward Sal, swingZ = -0.153983)
//   - max_sal    (-34.38 deg toward Sal, swingZ = -maxSwing = -0.60, M157 pt 2e)
//   - max_donnie (+34.38 deg toward Donnie, swing = +maxSwing = +0.60)
//   - lamp_out   (lamp level 0)
//
// Mounted assets (same as Call 242 for exact G3 rendered vs recoloured comparison):
//   - Table & props GLBs: origin/agent/blender-table @ 36e13bb40543f4373c61be29458dccde1ccfecf0
//   - Sal built GLBs:     origin/agent/scene-sal-body @ cfda21a5 (479fa27c D3 body + b1867823 E1 head)
//   - Game lighting/grade: agent/world-light src/world/{lights,look}.ts + config/look.json (grade.gain = [1.13, 0.93, 0.93])
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import os from "node:os";
import { resolve } from "node:path";
import { args, formatOf, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { openSite } from "../../../../tools/lib/frozen.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tiers = a.flag("tiers", "rough,film").split(",").filter(Boolean);
const modes = a.flag("modes", "rig_on,rig_off").split(",").filter(Boolean);
const poseFilter = a.flag("poses", "rest,knock_sal,max_sal,max_donnie,lamp_out").split(",").filter(Boolean);
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "0"));
const siteDir = resolve(a.flag("from", "/tmp/wt-site"));
const tableDir = resolve(a.flag("tableDir", "/tmp/call248_table"));
const outDir = resolve(a.flag("out", "pipeline/look/bench/call248_g3/raw"));
const metaOut = resolve(a.flag("metaOut", "pipeline/look/bench/call248_g3/run_meta.json"));
const seatFmt = formatOf(a.flag("seat", "2720x1530"), cfg);

const lookJson = JSON.parse(readFileSync(resolve(root, "config/look.json"), "utf8"));
const lampCfg = lookJson.lightGroups.lamp;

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
const ALL_POSES = [
  { id: "rest", label: "At rest (0 deg)", swing: 0, swingZ: 0, lamp: "1" },
  { id: "knock_sal", label: "knock_sal (-8.82 deg toward Sal)", swing: 0, swingZ: -K.peak, lamp: "1" },
  { id: "max_sal", label: "max_sal (-34.38 deg toward Sal, swingZ=-maxSwing)", swing: 0, swingZ: -K.maxSwing, lamp: "1" },
  { id: "max_donnie", label: "max_donnie (+34.38 deg toward Donnie)", swing: K.maxSwing, swingZ: 0, lamp: "1" },
  { id: "lamp_out", label: "lamp_out (0.00)", swing: 0, swingZ: 0, lamp: "0" },
];
const POSES = ALL_POSES.filter((p) => poseFilter.includes(p.id));

const EYE = [0, 1.2, 0.9];
const TABLE_STANDINS = ["table.table", "table.felt", "table.rail", "table.the-line"];
const KIND_TO_GLB_NAME = {
  card: "table.thing.cards",
  stack: "table.thing.banded-stack",
  roll: "table.thing.roll",
  glass: "table.thing.whiskey-glass",
  liquid: "table.thing.liquid",
  whiskey_bottle: "table.thing.whiskey-bottle",
  beer_bottle: "table.thing.beer-bottle",
  beer_case: "table.thing.beer-case",
  ashtray: "table.thing.ashtray",
  lighter: "table.thing.lighter",
  die: "table.thing.dice",
  keys: "table.thing.car-keys",
  peanut_bowl: "table.thing.peanut-bowl",
  peanut: "table.thing.peanut",
  cigar: "table.thing.cigars",
  cigar_box: "table.thing.cigar-box",
  cigar_cutter: "table.thing.cigar-cutter",
  matchbook: "table.thing.matchbook",
  bottle_opener: "table.thing.bottle-opener",
  cap: "table.thing.bottle-caps",
};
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

async function mountTableAndProps(page, tableB64, propsB64) {
  return await page.evaluate(
    async ({ encodedTable, encodedProps, standins, kindMap }) => {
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

      const toBuf = (b64) => {
        const raw = atob(b64);
        const bytes = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
        return bytes.buffer;
      };
      await window.vrPokerWorld.bench.addHead(toBuf(encodedTable), [0, 0, 0], 0);
      const addedTable = window.vrPokerWorld.bench.group.children.at(-1);
      if (addedTable) {
        addedTable.traverse((o) => {
          if (!o.isMesh) return;
          o.castShadow = true;
          o.receiveShadow = true;
        });
      }

      await window.vrPokerWorld.bench.addHead(toBuf(encodedProps), [0, 0, 0], 0);
      const propsGroup = window.vrPokerWorld.bench.group.children.at(-1);
      if (propsGroup && propsGroup.parent) propsGroup.parent.remove(propsGroup);

      const templates = new Map();
      if (propsGroup) {
        propsGroup.traverse((o) => {
          if (o.isMesh) {
            templates.set(o.name, o);
            if (o.userData?.kind) templates.set(`kind:${o.userData.kind}`, o);
          }
        });
      }

      const pairs = [];
      const standInList = [];
      top.traverse((o) => {
        if (o.isInstancedMesh && typeof o.name === "string" && o.name.startsWith("every ")) {
          standInList.push(o);
        }
      });

      const swapped = [];
      for (const si of standInList) {
        const kind = si.name.slice("every ".length);
        const glbName = kindMap[kind];
        const tmpl = templates.get(`kind:${kind}`) || (glbName ? templates.get(glbName) : null);
        if (!tmpl) continue;

        const cap = Math.max(1, si.instanceMatrix.count);
        const mat = tmpl.material.clone();
        const isGlass = kind === "glass" || kind === "whiskey_bottle" || kind === "ashtray";
        if (isGlass && mat.transmission > 0) {
          mat.transparent = false;
          mat.depthWrite = true;
          mat.thickness = kind === "whiskey_bottle" ? 0.012 : kind === "ashtray" ? 0.018 : 0.014;
        }
        const inst = new si.constructor(tmpl.geometry, mat, cap);
        inst.name = `pass2 ${kind}`;
        inst.frustumCulled = false;
        inst.castShadow = kind !== "glass" && kind !== "whiskey_bottle";
        inst.receiveShadow = true;

        si.visible = false;
        if (si.parent) si.parent.add(inst);
        pairs.push({ si, inst, kind });
        swapped.push({ kind, glbName: tmpl.name, count: si.count });
      }

      const syncProps = () => {
        for (const { si, inst, kind } of pairs) {
          si.visible = false;
          inst.count = si.count;
          const n = Math.min(si.count * 16, inst.instanceMatrix.array.length);
          for (let i = 0; i < n; i++) inst.instanceMatrix.array[i] = si.instanceMatrix.array[i];
          if (kind === "roll") {
            for (let k = 0; k < si.count; k++) inst.instanceMatrix.array[k * 16 + 13] -= 0.006;
          }
          if (kind === "liquid") {
            const arr = inst.instanceMatrix.array;
            for (let k = 0; k < si.count; k++) {
              const tall = arr[k * 16 + 5];
              if (tall > 0.12) {
                const newTall = 0.086;
                const oldY = arr[k * 16 + 13];
                const botY = oldY - tall * 0.5 + 0.008;
                arr[k * 16 + 5] = newTall;
                arr[k * 16 + 13] = botY + newTall * 0.5;
              }
            }
          }
          inst.instanceMatrix.needsUpdate = true;
        }
      };
      syncProps();
      const prevBefore = top.onBeforeRender;
      top.onBeforeRender = function (...given) {
        syncProps();
        return prevBefore ? prevBefore.apply(this, given) : undefined;
      };

      return { hidden, swappedCount: swapped.length };
    },
    { encodedTable: tableB64, encodedProps: propsB64, standins: TABLE_STANDINS, kindMap: KIND_TO_GLB_NAME }
  );
}

async function installSalAndModeHook(page) {
  return await page.evaluate(({ restFace }) => {
    let top = window.vrPokerWorld.bench.group;
    while (top.parent) top = top.parent;
    top.updateMatrixWorld(true);

    const sal = top.getObjectByName("sal.built");
    if (!sal) throw new Error("sal.built not found in scene");

    let headMesh = null;
    let cigarObj = null;
    sal.traverse((o) => {
      if (o.name === "cigar") cigarObj = o;
      if (o.isMesh && o.morphTargetDictionary && o.morphTargetInfluences) headMesh = o;
    });
    if (!headMesh) throw new Error("head mesh not found under sal.built");
    const cigarRest = cigarObj ? [cigarObj.position.x, cigarObj.position.y, cigarObj.position.z] : null;
    const rideM = cigarObj?.userData?.rideM ?? null;

    window.vrPokerCall248 = {
      mode: "rig_on",
      restFace,
      headMesh,
      cigarObj,
      cigarRest,
      rideM,
    };

    const before = top.onBeforeRender;
    top.onBeforeRender = function (...given) {
      const st = window.vrPokerCall248;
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
      // For rig_on: ZERO light or grade overrides — runs 100% from src/world/lights.ts + config/look.json.
      // For rig_off: zero only the 6 men spots so the lamp's own contribution can be measured.
      if (st.mode === "rig_off") {
        const men = window.vrPokerWorld.lights.men;
        for (const seat of ["sal", "vince", "donnie"]) {
          men[seat].top.intensity = 0;
          men[seat].fill.intensity = 0;
        }
      }
      return before ? before.apply(this, given) : undefined;
    };

    let spotCount = 0;
    let shadowCount = 0;
    top.traverse((o) => {
      if (o.isSpotLight) spotCount++;
      if (o.isLight && o.castShadow) shadowCount++;
    });

    // Query WebGL renderer string
    let renderer = "unknown";
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      if (gl) {
        const dbg = gl.getExtension("WEBGL_debug_renderer_info");
        renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      }
    } catch {}
    return { spotCount, shadowCount, renderer };
  }, { restFace: FACES_REST });
}

mkdirSync(outDir, { recursive: true });
const started = now();

const cpus = os.cpus();
const machineStr = `${os.type()} ${os.release()} ${os.arch()} (${cpus.length}x ${cpus[0]?.model?.trim() || "CPU"})`;

let meta = existsSync(metaOut)
  ? JSON.parse(readFileSync(metaOut, "utf8"))
  : {
      call: "Call 248 (M157) — Real Game-Pipeline G3 Grade ([1.13, 0.93, 0.93]) + max_sal Stop",
      machine: machineStr,
      renderer: "pending",
      seed,
      knockPeak: K,
      configGrade: lookJson.grade,
      configLamp: {
        colour: lampCfg.colour,
        liveAngleDegrees: lampCfg.liveAngleDegrees,
        liveSoftness: lampCfg.liveSoftness,
        liveShadowFocus: lampCfg.liveShadowFocus,
        liveScale: lampCfg.liveScale,
        baked: lampCfg.baked,
        candelaPerBaked: lampCfg.candelaPerBaked,
        bounceStrength: lampCfg.bounce.strength,
        bounceRendered: Number((lampCfg.baked * lampCfg.bounce.strength).toFixed(3)),
        wideStrength: lampCfg.wide.strength,
        men: lampCfg.men,
      },
      salSiteCommit: "cfda21a54de01ffef58aa96456a00fd0834be852 (479fa27c D3 body + b1867823 E1 head)",
      tableCommit: "36e13bb40543f4373c61be29458dccde1ccfecf0",
      tiers: {},
    };

const openBuiltPage = (opts) =>
  openSite(resolve(siteDir, "dist"), { ...opts, beside: [resolve(siteDir, "public")] });

for (const tier of tiers) {
  console.log(`\n=== TIER: ${tier} ===`);
  meta.tiers[tier] = meta.tiers[tier] || { shots: {} };

  const tableGlbPath = resolve(tableDir, `table.${tier}.glb`);
  const propsGlbPath = resolve(tableDir, `table_props.${tier}.glb`);
  const tableB64 = readFileSync(tableGlbPath).toString("base64");
  const propsB64 = readFileSync(propsGlbPath).toString("base64");

  for (const lampFlag of ["1", "0"]) {
    const groupPoses = POSES.filter((p) => p.lamp === lampFlag);
    if (groupPoses.length === 0) continue;

    const { page, close, consoleLines } = await openBuiltPage({
      width: seatFmt.width,
      height: seatFmt.height,
      tier,
      seed,
      query: { preset, bench: "men", lamp: lampFlag },
    });

    try {
      const baseTakeText = await page.evaluate(async ({ preset, seed }) => {
        const t = await window.vrPoker.makeTake({ preset, seed });
        await window.vrPoker.loadTake(t.text);
        return t.text;
      }, { preset, seed });

      await page.evaluate((f) => window.vrPoker.still("room.v1", f), frame);
      const mountInfo = await mountTableAndProps(page, tableB64, propsB64);
      const hookInfo = await installSalAndModeHook(page);
      if (hookInfo.renderer && hookInfo.renderer !== "unknown") {
        meta.renderer = hookInfo.renderer;
      }
      if (lampFlag === "1") {
        meta.tiers[tier].mountInfo = mountInfo;
        meta.tiers[tier].hookInfo = { spotCount: hookInfo.spotCount, shadowCount: hookInfo.shadowCount };
        console.log(`Mounted table.${tier}.glb (${mountInfo.hidden} hidden) + props (${mountInfo.swappedCount}) | spots=${hookInfo.spotCount} shadows=${hookInfo.shadowCount} | renderer=${hookInfo.renderer}`);
      }

      for (const pose of groupPoses) {
        const patched = patchTake(baseTakeText, pose);
        await page.evaluate(async (txt) => {
          await window.vrPoker.loadTake(txt);
        }, patched);

        for (const mode of modes) {
          await page.evaluate((m) => {
            window.vrPokerCall248.mode = m;
          }, mode);

          const t0 = now();
          const { dataUrl, stats, check } = await page.evaluate(async (f) => {
            window.vrPoker.setCamera(null);
            const dataUrl = await window.vrPoker.still("room.v1", f);
            const stats = window.vrPoker.stats();
            const l = window.vrPokerWorld.lights;
            const b = l.group.getObjectByName("world.light.lamp-bounce");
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
                wideIntensity: Number(l.wide.intensity.toFixed(3)),
                bounceIntensity: b ? Number(b.intensity.toFixed(3)) : null,
                salTop: Number(l.men.sal.top.intensity.toFixed(3)),
                salFill: Number(l.men.sal.fill.intensity.toFixed(3)),
                vinceTop: Number(l.men.vince.top.intensity.toFixed(3)),
                vinceFill: Number(l.men.vince.fill.intensity.toFixed(3)),
                donnieTop: Number(l.men.donnie.top.intensity.toFixed(3)),
                donnieFill: Number(l.men.donnie.fill.intensity.toFixed(3)),
                neonIntensity: Number(l.neon.intensity.toFixed(3)),
              },
            };
          }, frame);

          const elapsed = Number(seconds(t0).toFixed(2));
          const key = `${pose.id}.${mode}`;
          const relFile = `raw/${key}.${tier}.png`;
          const file = resolve(outDir, `${key}.${tier}.png`);
          writeFileSync(file, pngOf(dataUrl));
          meta.tiers[tier].shots[key] = {
            pose: pose.id,
            mode,
            tier,
            file: relFile,
            elapsedS: elapsed,
            drawCalls: stats.perSample.calls,
            stats,
            check,
          };
          console.log(
            `  ${key} (${tier}): spot=${check.lampIntensity} bnc=${check.bounceIntensity} sal=${check.salTop}/${check.salFill} vince=${check.vinceTop} donnie=${check.donnieTop} calls=${stats.perSample.calls} (${elapsed.toFixed(2)}s)`
          );
        }
      }

      for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-6)) console.log("  page " + l);
    } finally {
      await close();
    }
  }
}

writeFileSync(metaOut, JSON.stringify(meta, null, 2) + "\n");
console.log(`\nDone in ${seconds(started).toFixed(1)}s`);
