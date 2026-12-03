#!/usr/bin/env node
// Call 237 (M144) — Trial L6: Steep Overhead Crown + Soft Chest/Chin Fill Men's Light
//
// Table lock (M144 pt 2):
//   - Main shadowed spot (world.light.lamp): 38 deg, penumbra 0.22, shadowFocus 0.95, 0.43x (4.107 cd = 0.43 * 9.552)
//   - Old 89 deg wide light: 0.000 (OFF)
//   - Warm overhead hemisphere bounce: 0.35x -> rendered intensity = 1.176 (1.0 * baked 2.4 * strength 1.4 * 0.35; src/world/look.ts:60)
//
// Men's light (M144 pt 4 & pt 5 — one shared strength per seat across Sal, Vince, Donnie, zero extra shadow maps / draw calls):
//   - 3x steep overhead crown SpotLights (man-top-{sal,vince,donnie}):
//       pos = lamp.position + (dy=+0.90, dr=0.76 toward seat), aimed steeply down at seat (ty=1.03, r=0.88),
//       angle=16 deg, penumbra=0.35, decay=0, castShadow=false, base strength=6.20
//   - 3x soft chest/chin fill SpotLights (man-fill-{sal,vince,donnie}):
//       pos = lamp.position + (dy=-0.34, dr=-0.25 back-set from lamp), aimed at upper chest (ty=0.950, r=0.82),
//       angle=14.0 deg, penumbra=0.45, decay=0, castShadow=false, base strength=1.88
//   - Both follow lamp.position on swing and scale by menScale * lampLevel (0.000 at lamp_out).
//
// Mounted assets (exact commits):
//   - Table & props GLBs: origin/agent/blender-table @ 36e13bb40543f4373c61be29458dccde1ccfecf0
//   - Scene & Sal build:  origin/agent/scene-sal-body @ cfda21a5 (479fa27c D3 body + b1867823 E1 head)
//   - Approved reference: references/approved/VR Poker - R4 V1 - 2720x1530.png (read-only)
//
// Bench-only: config/look.json, src/, and references/approved/ UNCHANGED.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { args, formatOf, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { openSite } from "../../../../tools/lib/frozen.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tiers = a.flag("tiers", "rough,film").split(",");
const trialFilter = a.flag("trials", "L6a,L6b,L6c,L6d").split(",");
const poseFilter = a.flag("poses", "rest,knock_sal,max_donnie").split(",").filter(Boolean);
const skipLampOut = a.flag("skipLampOut", "0") === "1";
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "0"));
const siteDir = resolve(a.flag("from", "/tmp/wt-site"));
const tableDir = resolve(a.flag("tableDir", "out/work/call237_table"));
const outDir = resolve(a.flag("out", "pipeline/look/bench/call237_light/raw"));
const metaOut = resolve(a.flag("metaOut", "pipeline/look/bench/call237_light/run_meta.json"));
const seatFmt = formatOf(a.flag("seat", "2720x1530"), cfg);

const lampGroup = JSON.parse(readFileSync(resolve(root, "config/look.json"), "utf8")).lightGroups.lamp;
const lampFull = lampGroup.baked * lampGroup.candelaPerBaked; // 2.4 * 3.98 = 9.552
const bounceFull = lampGroup.baked * lampGroup.bounce.strength; // 2.4 * 1.4 = 3.36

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
  { id: "rest", label: "At rest", swing: 0, swingZ: 0 },
  { id: "knock_sal", label: "lamp.knock far toward Sal (-8.82 deg)", swing: 0, swingZ: -K.peak },
  { id: "max_donnie", label: "maxSwing toward Donnie (+34.38 deg)", swing: K.maxSwing, swingZ: 0 },
];
const POSES = ALL_POSES.filter((p) => poseFilter.includes(p.id));

const BASE_TOP = { dy: 0.90, dr: 0.76, ty: 1.03, tr: 0.88, angleDeg: 16, penumbra: 0.35, decay: 0, strength: 6.20 };
const BASE_FILL = { dy: -0.34, dr: -0.25, ty: 0.950, tr: 0.82, angleDeg: 14.0, penumbra: 0.45, decay: 0, strength: 1.88 };

const TABLE_LOCK = { angleDegrees: 38, softness: 0.22, shadowFocus: 0.95, scale: 0.43, wideScale: 0.0, bounceScale: 0.35 };

const ALL_TRIALS = [
  { name: "L6a", role: "Low bracket", menScale: 0.55, lamp: TABLE_LOCK },
  { name: "L6b", role: "Low-mid bracket", menScale: 0.78, lamp: TABLE_LOCK },
  { name: "L6c", role: "Center candidate", menScale: 1.00, lamp: TABLE_LOCK },
  { name: "L6d", role: "High bracket", menScale: 1.30, lamp: TABLE_LOCK },
];
const TRIALS = ALL_TRIALS.filter((t) => trialFilter.includes(t.name));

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

async function installSalAndL6Hook(page) {
  return await page.evaluate(({ restFace, lampFull, baseTop, baseFill }) => {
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

    const lights = window.vrPokerWorld.lights;
    const SpotCtor = lights.wide.constructor;
    const makeSpot = (name) => {
      const s = new SpotCtor(lights.wide.color.clone(), 0, 0, 0.5, 0.5, 0);
      s.name = name;
      s.castShadow = false;
      lights.group.add(s, s.target);
      return s;
    };
    const topSpots = {
      sal: makeSpot("world.light.man-top-sal"),
      vince: makeSpot("world.light.man-top-vince"),
      donnie: makeSpot("world.light.man-top-donnie"),
    };
    const fillSpots = {
      sal: makeSpot("world.light.man-fill-sal"),
      vince: makeSpot("world.light.man-fill-vince"),
      donnie: makeSpot("world.light.man-fill-donnie"),
    };

    window.vrPokerCall237 = {
      orig: {
        angle: lights.lamp.angle,
        penumbra: lights.lamp.penumbra,
        shadowFocus: lights.lamp.shadow.focus,
      },
      lampFull,
      baseTop,
      baseFill,
      cfg: null,
      restFace,
      headMesh,
      cigarObj,
      cigarRest,
      rideM,
      topSpots,
      fillSpots,
    };

    const before = top.onBeforeRender;
    top.onBeforeRender = function (...given) {
      const st = window.vrPokerCall237;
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
        lampL.angle = (c.angleDegrees * Math.PI) / 180;
        lampL.penumbra = c.softness;
        lampL.shadow.focus = c.shadowFocus;
        lampL.intensity = st.lampFull * c.scale * lampLevel;
        lights.wide.intensity = lights.wide.intensity * c.wideScale;
        const b = lights.group.getObjectByName("world.light.lamp-bounce");
        if (b) b.intensity = b.intensity * c.bounceScale;

        const scale = st.cfg.menScale ?? 0;
        const applySet = (spots, spec) => {
          const applyOne = (s, ox, oy, oz, tx, ty, tz) => {
            s.position.set(lampL.position.x + ox, lampL.position.y + oy, lampL.position.z + oz);
            s.target.position.set(tx, ty, tz);
            s.angle = (spec.angleDeg * Math.PI) / 180;
            s.penumbra = spec.penumbra;
            s.decay = spec.decay;
            s.distance = 0;
            s.intensity = spec.strength * scale * lampLevel;
            s.updateMatrixWorld(true);
            s.target.updateMatrixWorld(true);
          };
          applyOne(spots.sal, 0, spec.dy, -spec.dr, 0, spec.ty, -spec.tr);
          applyOne(spots.vince, -spec.dr, spec.dy, 0, -spec.tr, spec.ty, 0);
          applyOne(spots.donnie, spec.dr, spec.dy, 0, spec.tr, spec.ty, 0);
        };
        applySet(st.topSpots, st.baseTop);
        applySet(st.fillSpots, st.baseFill);
      }
      return before ? before.apply(this, given) : undefined;
    };

    let spotCount = 0;
    let shadowCount = 0;
    top.traverse((o) => {
      if (o.isSpotLight) spotCount++;
      if (o.isLight && o.castShadow) shadowCount++;
    });
    return {
      spotCountBenchGraph: spotCount,
      spotCountProduction: spotCount - 1, // wide (intensity=0 in bench) removed in production src/world/lights.ts
      shadowCount,
    };
  }, { restFace: FACES_REST, lampFull, baseTop: BASE_TOP, baseFill: BASE_FILL });
}

mkdirSync(outDir, { recursive: true });
const started = now();
const meta = {
  call: "Call 237 (M144) — Trial L6",
  knockPeak: K,
  lampFull,
  bounceFull,
  bounceRenderedAt035: Number((bounceFull * 0.35).toFixed(3)),
  tableLock: TABLE_LOCK,
  menRig: { baseTop: BASE_TOP, baseFill: BASE_FILL },
  salSiteCommit: "cfda21a54de01ffef58aa96456a00fd0834be852 (479fa27c D3 body + b1867823 E1 head)",
  tableCommit: "36e13bb40543f4373c61be29458dccde1ccfecf0",
  trials: TRIALS.map((t) => t.name),
  poses: [...POSES.map((p) => p.id), ...(skipLampOut ? [] : ["lamp_out"])],
  tiers: {},
  seed,
};

const openBuiltPage = (opts) =>
  openSite(resolve(siteDir, "dist"), { ...opts, beside: [resolve(siteDir, "public")] });

for (const tier of tiers) {
  console.log(`\n=== TIER: ${tier} ===`);
  meta.tiers[tier] = {
    tier,
    mountInfo: null,
    hookInfo: null,
    spotLightsInBench: 0,
    spotLightsProd: 0,
    shadowMaps: 0,
    extraDrawCalls: 0,
    extraShadowMaps: 0,
    runs: [],
  };

  const tableGlbPath = resolve(tableDir, `table.${tier}.glb`);
  const propsGlbPath = resolve(tableDir, `table_props.${tier}.glb`);
  const tableB64 = readFileSync(tableGlbPath).toString("base64");
  const propsB64 = readFileSync(propsGlbPath).toString("base64");

  if (POSES.length > 0) {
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
      const mountInfo = await mountTableAndProps(page, tableB64, propsB64);
      const hookInfo = await installSalAndL6Hook(page);
      meta.tiers[tier].mountInfo = mountInfo;
      meta.tiers[tier].hookInfo = hookInfo;
      meta.tiers[tier].spotLightsInBench = hookInfo.spotCountBenchGraph;
      meta.tiers[tier].spotLightsProd = hookInfo.spotCountProduction;
      meta.tiers[tier].shadowMaps = hookInfo.shadowCount;
      console.log(`Mounted table.${tier}.glb (${mountInfo.hidden} hidden) + props (${mountInfo.swappedCount}) | spotsBench=${hookInfo.spotCountBenchGraph} spotsProd=${hookInfo.spotCountProduction} shadows=${hookInfo.shadowCount}`);

      for (const pose of POSES) {
        const patched = patchTake(baseTakeText, pose);
        await page.evaluate(async (txt) => {
          await window.vrPoker.loadTake(txt);
        }, patched);

        for (const trial of TRIALS) {
          await page.evaluate((tr) => {
            const lights = window.vrPokerWorld.lights;
            const st = window.vrPokerCall237;
            lights.lamp.angle = st.orig.angle;
            lights.lamp.penumbra = st.orig.penumbra;
            lights.lamp.shadow.focus = st.orig.shadowFocus;
            st.cfg = tr;
          }, trial);

          const t0 = now();
          const { dataUrl, stats, check } = await page.evaluate(async (f) => {
            window.vrPoker.setCamera(null);
            const dataUrl = await window.vrPoker.still("room.v1", f);
            const stats = window.vrPoker.stats();
            const l = window.vrPokerWorld.lights;
            const b = l.group.getObjectByName("world.light.lamp-bounce");
            const st = window.vrPokerCall237;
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
                manTopIntensity: Number(st.topSpots.sal.intensity.toFixed(3)),
                manFillIntensity: Number(st.fillSpots.sal.intensity.toFixed(3)),
              },
            };
          }, frame);

          const elapsed = Number(seconds(t0).toFixed(1));
          const relFile = `raw/${pose.id}.${trial.name}.${tier}.png`;
          const file = resolve(outDir, `${pose.id}.${trial.name}.${tier}.png`);
          writeFileSync(file, pngOf(dataUrl));
          meta.tiers[tier].runs.push({
            pose: pose.id,
            trial: trial.name,
            tier,
            file: relFile,
            menScale: trial.menScale,
            lampSpot: check.lampIntensity,
            lampWide: check.wideIntensity,
            lampBounce: check.bounceIntensity,
            manTop: check.manTopIntensity,
            manFill: check.manFillIntensity,
            drawCalls: stats.perSample.calls,
            seconds: elapsed,
          });
          console.log(
            `  ${pose.id} ${trial.name} (${tier}): spot=${check.lampIntensity} wide=${check.wideIntensity} bnc=${check.bounceIntensity} top=${check.manTopIntensity} fill=${check.manFillIntensity} calls=${stats.perSample.calls} (${elapsed.toFixed(1)}s)`
          );
        }
      }

      for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-6)) console.log("  page " + l);
    } finally {
      await close();
    }
  }

  if (skipLampOut) continue;
  const openedOff = await openBuiltPage({
    width: seatFmt.width,
    height: seatFmt.height,
    tier,
    seed,
    query: { preset, bench: "men", lamp: "0" },
  });
  try {
    const { page: pageOff, consoleLines: offLines } = openedOff;
    const baseTakeOff = await pageOff.evaluate(async ({ preset, seed }) => {
      const t = await window.vrPoker.makeTake({ preset, seed });
      await window.vrPoker.loadTake(t.text);
      return t.text;
    }, { preset, seed });

    await pageOff.evaluate((f) => window.vrPoker.still("room.v1", f), frame);
    await mountTableAndProps(pageOff, tableB64, propsB64);
    await installSalAndL6Hook(pageOff);
    const patchedOff = patchTake(baseTakeOff, ALL_POSES[0]);
    await pageOff.evaluate(async (txt) => {
      await window.vrPoker.loadTake(txt);
    }, patchedOff);

    const l6cTrial = ALL_TRIALS.find((t) => t.name === "L6c");
    await pageOff.evaluate((tr) => { window.vrPokerCall237.cfg = tr; }, l6cTrial);

    const t0 = now();
    const { dataUrl, stats, check } = await pageOff.evaluate(async (f) => {
      window.vrPoker.setCamera(null);
      const dataUrl = await window.vrPoker.still("room.v1", f);
      const stats = window.vrPoker.stats();
      const l = window.vrPokerWorld.lights;
      const b = l.group.getObjectByName("world.light.lamp-bounce");
      const st = window.vrPokerCall237;
      return {
        dataUrl,
        stats,
        check: {
          lampIntensity: Number(l.lamp.intensity.toFixed(3)),
          wideIntensity: Number(l.wide.intensity.toFixed(3)),
          bounceIntensity: b ? Number(b.intensity.toFixed(3)) : null,
          manTopIntensity: Number(st.topSpots.sal.intensity.toFixed(3)),
          manFillIntensity: Number(st.fillSpots.sal.intensity.toFixed(3)),
          neonIntensity: Number(l.neon.intensity.toFixed(3)),
        },
      };
    }, frame);
    const elapsed = Number(seconds(t0).toFixed(1));
    const relFile = `raw/lamp_out.L6c.${tier}.png`;
    const file = resolve(outDir, `lamp_out.L6c.${tier}.png`);
    writeFileSync(file, pngOf(dataUrl));
    meta.tiers[tier].runs.push({
      pose: "lamp_out",
      trial: "L6c",
      tier,
      file: relFile,
      menScale: 0.0,
      lampSpot: check.lampIntensity,
      lampWide: check.wideIntensity,
      lampBounce: check.bounceIntensity,
      manTop: check.manTopIntensity,
      manFill: check.manFillIntensity,
      neon: check.neonIntensity,
      drawCalls: stats.perSample.calls,
      seconds: elapsed,
    });
    console.log(
      `  lamp_out.L6c (${tier}): lamp=${check.lampIntensity} wide=${check.wideIntensity} bnc=${check.bounceIntensity} top=${check.manTopIntensity} fill=${check.manFillIntensity} neon=${check.neonIntensity} (${elapsed.toFixed(1)}s)`
    );
    for (const l of offLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-6)) console.log("  page(off) " + l);
  } finally {
    await openedOff.close();
  }
}

writeFileSync(metaOut, JSON.stringify(meta, null, 2) + "\n");
console.log(`\nDone in ${seconds(started).toFixed(1)}s`);
