#!/usr/bin/env node
// Call 215 pt 4 & pt 5 (M129) — Live spot trial bench re-run on FIXED 36e13bb4 table & table_props GLBs
// with built Sal (origin/agent/scene-sal-body cfda21a5: head b1867823 + body 479fa27c).
// Renders from the player's seat (`room.v1`, 2720x1530) across:
//   - rest (0, 0)
//   - knock_sal (0, -0.153983 rad = -8.82 deg toward Sal)
//   - max_donnie (+0.600 rad = +34.38 deg toward Donnie)
//   - lamp_out (overhead lamp off: room, Sal, table, props, cigar ember)
//   - smoke_beam (smoke's 72 deg / 0.55 beam beside L3 48 deg vs L4a 38 deg live pools, real + 5x diagnostic)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { args, formatOf, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { openSite } from "../../../../tools/lib/frozen.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tiers = a.flag("tiers", "film,rough").split(",");
const trialFilter = a.flag("trials", "L3,L4a,L4b,L4c,L4d,L4e,L4f,L4g,L4h").split(",");
const poseFilter = a.flag("poses", "rest,knock_sal,max_donnie").split(",");
const skipSmoke = a.flag("skipSmoke", "0") === "1";
const skipLampOut = a.flag("skipLampOut", "0") === "1";
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "0"));
const siteDir = resolve(a.flag("from", "/tmp/wt-site"));
const tableDir = resolve(a.flag("tableDir", "out/work/call215_table"));
const outDir = resolve(a.flag("out", "out/work/call215_light"));
const seatFmt = formatOf(a.flag("seat", "2720x1530"), cfg);
const smokeFmt = formatOf(a.flag("smokeFmt", "1600x900"), cfg);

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
const ALL_POSES = [
  { id: "rest", label: "At rest", swing: 0, swingZ: 0 },
  { id: "knock_sal", label: "lamp.knock far toward Sal (-8.82 deg)", swing: 0, swingZ: -K.peak },
  { id: "max_donnie", label: "maxSwing toward Donnie (+34.38 deg)", swing: K.maxSwing, swingZ: 0 },
];
const POSES = ALL_POSES.filter((p) => poseFilter.includes(p.id));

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
  {
    name: "L4d",
    label: "L4d (tight + 0.20x spot: 38 deg, soft 0.22, 0.20x = 1.91 cd)",
    lamp: { angleDegrees: 38, softness: 0.22, shadowFocus: 0.95, scale: 0.20 },
  },
  {
    name: "L4e",
    label: "L4e (tight + 0.10x spot: 38 deg, soft 0.22, 0.10x = 0.96 cd)",
    lamp: { angleDegrees: 38, softness: 0.22, shadowFocus: 0.95, scale: 0.10 },
  },
  {
    name: "L4f",
    label: "L4f (tight + 0.04x spot: 38 deg, soft 0.22, 0.04x = 0.38 cd)",
    lamp: { angleDegrees: 38, softness: 0.22, shadowFocus: 0.95, scale: 0.04 },
  },
  {
    name: "L4g",
    label: "L4g (group 0.35x: 38 deg, spot 3.34 cd, wide 0.98, bounce 0.49)",
    lamp: { angleDegrees: 38, softness: 0.22, shadowFocus: 0.95, scale: 0.35, wideScale: 0.35, bounceScale: 0.35 },
  },
  {
    name: "L4h",
    label: "L4h (group 0.25x: 38 deg, spot 2.39 cd, wide 0.70, bounce 0.35)",
    lamp: { angleDegrees: 38, softness: 0.22, shadowFocus: 0.95, scale: 0.25, wideScale: 0.25, bounceScale: 0.25 },
  },
];

const TRIALS = ALL_TRIALS.filter((t) => trialFilter.includes(t.name));
const EYE = [0, 1.2, 0.9];
const TABLE_STANDINS = ["table.table", "table.felt", "table.rail", "table.the-line"];

// Exact map from stand-in InstancedMesh name ("every <kind>") to Pass 2 GLB object name (36e13bb4)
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

      // 1. Mount Pass 1 table GLB
      const rawT = atob(encodedTable);
      const bytesT = new Uint8Array(rawT.length);
      for (let i = 0; i < rawT.length; i++) bytesT[i] = rawT.charCodeAt(i);
      await window.vrPokerWorld.bench.addHead(bytesT.buffer, [0, 0, 0], 0);
      const addedTable = window.vrPokerWorld.bench.group.children.at(-1);
      const tableMats = [];
      if (addedTable) {
        addedTable.traverse((o) => {
          if (!o.isMesh) return;
          o.castShadow = true;
          o.receiveShadow = true;
          const m = o.material;
          tableMats.push({
            mesh: o.name,
            mat: m?.name || m?.type,
            color: m?.color ? "#" + m.color.getHexString() : null,
            roughness: m?.roughness ?? null,
            metalness: m?.metalness ?? null,
            hasMap: Boolean(m?.map),
          });
        });
      }

      // 2. Mount Pass 2 loose props GLB via InstancedMesh replacement synced from live solver stand-ins
      const rawP = atob(encodedProps);
      const bytesP = new Uint8Array(rawP.length);
      for (let i = 0; i < rawP.length; i++) bytesP[i] = rawP.charCodeAt(i);
      await window.vrPokerWorld.bench.addHead(bytesP.buffer, [0, 0, 0], 0);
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

      return { hidden, tableMats, swappedCount: swapped.length, swapped };
    },
    { encodedTable: tableB64, encodedProps: propsB64, standins: TABLE_STANDINS, kindMap: KIND_TO_GLB_NAME }
  );
}

async function installSalAndLightHook(page) {
  return await page.evaluate(({ restFace, lampFull }) => {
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

    // Locate smoke sheets/threads uniforms so we can inspect uSoft and optionally boost visibility for diagnostic shot
    let smokeSheets = null;
    let smokeThreads = null;
    top.traverse((o) => {
      if (o.name === "world.smoke.sheets") smokeSheets = o;
      if (o.name === "world.smoke.threads") smokeThreads = o;
    });
    const smokeUSoft = smokeSheets?.material?.uniforms?.uSoft?.value;
    const smokeOrigDensity = smokeSheets?.material?.uniforms?.uSheet?.value?.x ?? null;
    const smokeOrigThreadThick = smokeThreads?.material?.uniforms?.uThick?.value ?? null;

    const lights = window.vrPokerWorld.lights;
    window.vrPokerCall215 = {
      orig: {
        angle: lights.lamp.angle,
        penumbra: lights.lamp.penumbra,
        shadowFocus: lights.lamp.shadow.focus,
      },
      lampFull,
      cfg: null,
      smokeBoost: 1.0,
      smokeSheets,
      smokeThreads,
      smokeOrigDensity,
      smokeOrigThreadThick,
      restFace,
      headMesh,
      cigarObj,
      cigarRest,
      rideM,
    };

    const before = top.onBeforeRender;
    top.onBeforeRender = function (...given) {
      const st = window.vrPokerCall215;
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
        if (c.wideScale !== undefined) lights.wide.intensity = lights.wide.intensity * c.wideScale;
        if (c.bounceScale !== undefined) {
          const b = lights.group.getObjectByName("world.light.lamp-bounce");
          if (b) b.intensity = b.intensity * c.bounceScale;
        }
      }
      if (st.smokeSheets?.material?.uniforms?.uSheet && st.smokeOrigDensity !== null) {
        st.smokeSheets.material.uniforms.uSheet.value.x = st.smokeOrigDensity * st.smokeBoost;
      }
      if (st.smokeThreads?.material?.uniforms?.uThick && st.smokeOrigThreadThick !== null) {
        st.smokeThreads.material.uniforms.uThick.value = st.smokeOrigThreadThick * (st.smokeBoost > 1 ? 2.5 : 1.0);
      }
      return before ? before.apply(this, given) : undefined;
    };

    return {
      smokeUSoft: smokeUSoft ? [smokeUSoft.x, smokeUSoft.y, smokeUSoft.z, smokeUSoft.w] : null,
      smokeOrigDensity,
    };
  }, { restFace: FACES_REST, lampFull });
}

mkdirSync(outDir, { recursive: true });
const started = now();
const meta = {
  knockPeak: K,
  lampFull,
  salSiteCommit: "cfda21a5 (479fa27c body + b1867823 head)",
  tableCommit: "36e13bb4",
  trials: TRIALS,
  poses: POSES,
  tiers: {},
};

const openBuiltPage = (opts) =>
  openSite(resolve(siteDir, "dist"), { ...opts, beside: [resolve(siteDir, "public")] });

for (const tier of tiers) {
  console.log(`\n=== TIER: ${tier} ===`);
  meta.tiers[tier] = { shots: {} };

  const tableGlbPath = resolve(tableDir, `table.${tier}.glb`);
  const propsGlbPath = resolve(tableDir, `table_props.${tier}.glb`);
  const tableB64 = readFileSync(tableGlbPath).toString("base64");
  const propsB64 = readFileSync(propsGlbPath).toString("base64");

  // 1. Main lamp-on session (rest, knock_sal, max_donnie across L3, L4a, L4b, L4c)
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
    const hookInfo = await installSalAndLightHook(page);
    meta.tiers[tier].mountInfo = mountInfo;
    meta.tiers[tier].hookInfo = hookInfo;
    console.log(`Mounted table.${tier}.glb (${mountInfo.hidden} stand-ins hidden) + table_props.${tier}.glb (${mountInfo.swappedCount} prop kinds)`);
    console.log(`Smoke uSoft:`, hookInfo.smokeUSoft);

    for (const pose of POSES) {
      const patched = patchTake(baseTakeText, pose);
      await page.evaluate(async (txt) => {
        await window.vrPoker.loadTake(txt);
      }, patched);

      for (const trial of TRIALS) {
        await page.evaluate((trial) => {
          const lights = window.vrPokerWorld.lights;
          const st = window.vrPokerCall215;
          lights.lamp.angle = st.orig.angle;
          lights.lamp.penumbra = st.orig.penumbra;
          lights.lamp.shadow.focus = st.orig.shadowFocus;
          st.smokeBoost = 1.0;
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
            },
          };
        }, frame);

        const file = resolve(outDir, `${pose.id}.${trial.name}.${tier}.png`);
        writeFileSync(file, pngOf(dataUrl));
        meta.tiers[tier].shots[`${pose.id}.${trial.name}`] = { file, stats, check };
        console.log(
          `  ${pose.id} ${trial.name} (${tier}): int=${check.lampIntensity} ang=${check.lampAngleDeg} pen=${check.lampPenumbra} calls=${stats.perSample.calls} (${seconds(t0).toFixed(1)}s)`
        );
      }
    }

    // Smoke beam beside live pool (film tier only, at rest, L3 vs L4a, side-wide view + 5x diagnostic)
    if (tier === "film" && !skipSmoke) {
      const patchedRest = patchTake(baseTakeText, POSES[0]);
      await page.evaluate(async (txt) => {
        await window.vrPoker.loadTake(txt);
      }, patchedRest);

      const smokeTrials = ALL_TRIALS.filter((t) => t.name === "L3" || t.name === "L4a");
      const smokeViews = [
        { id: "smoke_wide", boost: 1.0, cam: { place: [0.98, 1.24, 1.08], aim: [-0.04, 1.12, -0.18], fov: 56 } },
        { id: "smoke_boost", boost: 5.0, cam: { place: [0.98, 1.24, 1.08], aim: [-0.04, 1.12, -0.18], fov: 56 } },
      ];
      for (const sv of smokeViews) {
        for (const trial of smokeTrials) {
          const t0 = now();
          const { dataUrl, check } = await page.evaluate(async ({ trial, sv, f }) => {
            const lights = window.vrPokerWorld.lights;
            const st = window.vrPokerCall215;
            lights.lamp.angle = st.orig.angle;
            lights.lamp.penumbra = st.orig.penumbra;
            lights.lamp.shadow.focus = st.orig.shadowFocus;
            st.cfg = trial.live ? null : trial;
            st.smokeBoost = sv.boost;
            window.vrPoker.setCamera(sv.cam);
            const dataUrl = await window.vrPoker.still("room.v1", f);
            const uSoft = st.smokeSheets?.material?.uniforms?.uSoft?.value;
            return {
              dataUrl,
              check: {
                lampAngleDeg: Number(((lights.lamp.angle * 180) / Math.PI).toFixed(2)),
                lampPenumbra: Number(lights.lamp.penumbra.toFixed(3)),
                smokeBoost: sv.boost,
                smokeCos: uSoft ? Number(uSoft.z.toFixed(4)) : null,
                smokeSoftW: uSoft ? Number(uSoft.w.toFixed(4)) : null,
              },
            };
          }, { trial, sv, f: frame });
          const file = resolve(outDir, `${sv.id}.${trial.name}.${tier}.png`);
          writeFileSync(file, pngOf(dataUrl));
          meta.tiers[tier].shots[`${sv.id}.${trial.name}`] = { file, check };
          console.log(`  ${sv.id} ${trial.name} (${tier}): ang=${check.lampAngleDeg} boost=${sv.boost}x (${seconds(t0).toFixed(1)}s)`);
        }
      }
    }

    for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-6)) console.log("  page " + l);
  } finally {
    await close();
  }

  // 2. Lamp-out session (Call 215 pt 5: overhead lamp off — room, Sal, table, props, cigar ember)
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
    await installSalAndLightHook(pageOff);
    const patchedOff = patchTake(baseTakeOff, POSES[0]);
    await pageOff.evaluate(async (txt) => {
      await window.vrPoker.loadTake(txt);
    }, patchedOff);

    const t0 = now();
    const { dataUrl, stats, check } = await pageOff.evaluate(async (f) => {
      window.vrPoker.setCamera(null);
      const dataUrl = await window.vrPoker.still("room.v1", f);
      const stats = window.vrPoker.stats();
      const l = window.vrPokerWorld.lights;
      return {
        dataUrl,
        stats,
        check: {
          lampIntensity: Number(l.lamp.intensity.toFixed(3)),
          wideIntensity: Number(l.wide.intensity.toFixed(3)),
          neonIntensity: Number(l.neon.intensity.toFixed(3)),
        },
      };
    }, frame);
    const file = resolve(outDir, `lamp_out.${tier}.png`);
    writeFileSync(file, pngOf(dataUrl));
    meta.tiers[tier].shots["lamp_out"] = { file, stats, check };
    console.log(`  lamp_out (${tier}): lamp=${check.lampIntensity} wide=${check.wideIntensity} neon=${check.neonIntensity} (${seconds(t0).toFixed(1)}s)`);
    for (const l of offLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-6)) console.log("  page(off) " + l);
  } finally {
    await openedOff.close();
  }
}

writeFileSync(resolve(outDir, "run_meta.json"), JSON.stringify(meta, null, 2) + "\n");
console.log(`\nDone in ${seconds(started).toFixed(1)}s`);
