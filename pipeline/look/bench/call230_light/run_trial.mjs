#!/usr/bin/env node
// Call 230 (M137) — Trial L5: Table locked to L4g (38 deg / 0.22 spot, wide=0, bounce=0.35x)
// + 3 tight non-shadow men spotlights from the bulb's place aimed at Sal, Vince, and Donnie
// so the men's light stays 100% off the felt and rail while bracketing V1 on both sides.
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
const tiers = a.flag("tiers", "film,rough").split(",");
const trialFilter = a.flag("trials", "L4g,L5a,L5b,L5c,L5d").split(",");
const poseFilter = a.flag("poses", "rest,knock_sal,max_donnie").split(",");
const skipLampOut = a.flag("skipLampOut", "0") === "1";
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "0"));
const siteDir = resolve(a.flag("from", "/tmp/wt-site"));
const tableDir = resolve(a.flag("tableDir", "out/work/call230_table"));
const outDir = resolve(a.flag("out", "out/work/call230_light"));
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
const ALL_POSES = [
  { id: "rest", label: "At rest", swing: 0, swingZ: 0 },
  { id: "knock_sal", label: "lamp.knock far toward Sal (-8.82 deg)", swing: 0, swingZ: -K.peak },
  { id: "max_donnie", label: "maxSwing toward Donnie (+34.38 deg)", swing: K.maxSwing, swingZ: 0 },
];
const POSES = ALL_POSES.filter((p) => poseFilter.includes(p.id));

// Fixed men-spot targets (from bulb at lamp.position -> each man's face/upper-chest)
// 25 deg half-angle, 0.20 penumbra, decay=0, castShadow=false:
//   Sal   (0.00, 1.18, -0.86): axis 63.4 deg from -Y -> bottom edge 38.4 deg (clears felt <=34.6 deg & rail)
//   Vince (-0.86, 1.22, 0.00): axis 65.6 deg from -Y -> bottom edge 40.6 deg (clears felt & rail)
//   Donnie (0.86, 1.18, 0.00): axis 63.4 deg from -Y -> bottom edge 38.4 deg (clears felt & rail)
const MEN_TARGETS = {
  sal: [0.00, 1.18, -0.86],
  vince: [-0.86, 1.22, 0.00],
  donnie: [0.86, 1.18, 0.00],
};

const ALL_TRIALS = [
  {
    name: "L4g",
    label: "L4g (baseline: grp 0.35x, spot 3.34 cd, wide 0.98, bnc 0.49)",
    lamp: { angleDegrees: 38, softness: 0.22, shadowFocus: 0.95, scale: 0.35, wideScale: 0.35, bounceScale: 0.35 },
    men: null,
  },
  {
    name: "L5a",
    label: "L5a (low bracket: spot 4.11 cd, wide 0, bnc 0.49, 3x men 1.8)",
    lamp: { angleDegrees: 38, softness: 0.22, shadowFocus: 0.95, scale: 0.43, wideScale: 0.0, bounceScale: 0.35 },
    men: { angleDeg: 25, penumbra: 0.20, strength: 1.8 },
  },
  {
    name: "L5b",
    label: "L5b (low-mid: spot 4.11 cd, wide 0, bnc 0.49, 3x men 3.0)",
    lamp: { angleDegrees: 38, softness: 0.22, shadowFocus: 0.95, scale: 0.43, wideScale: 0.0, bounceScale: 0.35 },
    men: { angleDeg: 25, penumbra: 0.20, strength: 3.0 },
  },
  {
    name: "L5c",
    label: "L5c (center: spot 4.11 cd, wide 0, bnc 0.49, 3x men 4.4)",
    lamp: { angleDegrees: 38, softness: 0.22, shadowFocus: 0.95, scale: 0.43, wideScale: 0.0, bounceScale: 0.35 },
    men: { angleDeg: 25, penumbra: 0.20, strength: 4.4 },
  },
  {
    name: "L5d",
    label: "L5d (high bracket: spot 4.11 cd, wide 0, bnc 0.49, 3x men 6.0)",
    lamp: { angleDegrees: 38, softness: 0.22, shadowFocus: 0.95, scale: 0.43, wideScale: 0.0, bounceScale: 0.35 },
    men: { angleDeg: 25, penumbra: 0.20, strength: 6.0 },
  },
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

      const rawT = atob(encodedTable);
      const bytesT = new Uint8Array(rawT.length);
      for (let i = 0; i < rawT.length; i++) bytesT[i] = rawT.charCodeAt(i);
      await window.vrPokerWorld.bench.addHead(bytesT.buffer, [0, 0, 0], 0);
      const addedTable = window.vrPokerWorld.bench.group.children.at(-1);
      if (addedTable) {
        addedTable.traverse((o) => {
          if (!o.isMesh) return;
          o.castShadow = true;
          o.receiveShadow = true;
        });
      }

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

      return { hidden, swappedCount: swapped.length, swapped };
    },
    { encodedTable: tableB64, encodedProps: propsB64, standins: TABLE_STANDINS, kindMap: KIND_TO_GLB_NAME }
  );
}

async function installSalAndL5Hook(page) {
  return await page.evaluate(({ restFace, lampFull, menTargets }) => {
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
    const makeManSpot = (name, targetPos) => {
      const s = new SpotCtor(lights.wide.color.clone(), 0, 0, (25 * Math.PI) / 180, 0.20, 0);
      s.name = name;
      s.castShadow = false;
      s.target.position.set(targetPos[0], targetPos[1], targetPos[2]);
      lights.group.add(s, s.target);
      return s;
    };
    const manSpots = {
      sal: makeManSpot("world.light.man-sal", menTargets.sal),
      vince: makeManSpot("world.light.man-vince", menTargets.vince),
      donnie: makeManSpot("world.light.man-donnie", menTargets.donnie),
    };

    window.vrPokerCall230 = {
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
      manSpots,
    };

    const before = top.onBeforeRender;
    top.onBeforeRender = function (...given) {
      const st = window.vrPokerCall230;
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
        for (const key of ["sal", "vince", "donnie"]) {
          const ms = st.manSpots[key];
          ms.position.copy(lampL.position);
          if (st.cfg.men) {
            ms.angle = (st.cfg.men.angleDeg * Math.PI) / 180;
            ms.penumbra = st.cfg.men.penumbra;
            ms.intensity = st.cfg.men.strength * lampLevel;
          } else {
            ms.intensity = 0;
          }
        }
      }
      return before ? before.apply(this, given) : undefined;
    };

    // Count SpotLights & shadow-casting lights in scene for exact cost reporting
    let spotCount = 0;
    let shadowCount = 0;
    top.traverse((o) => {
      if (o.isSpotLight) spotCount++;
      if (o.isLight && o.castShadow) shadowCount++;
    });
    return { spotCount, shadowCount };
  }, { restFace: FACES_REST, lampFull, menTargets: MEN_TARGETS });
}

mkdirSync(outDir, { recursive: true });
const started = now();
const meta = {
  knockPeak: K,
  lampFull,
  salSiteCommit: "cfda21a54de01ffef58aa96456a00fd0834be852 (479fa27c D3 body + b1867823 E1 head)",
  tableCommit: "36e13bb40543f4373c61be29458dccde1ccfecf0",
  menTargets: MEN_TARGETS,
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

  // 1. Lamp-on session (rest, knock_sal, max_donnie across L4g, L5a..L5d)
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
    const hookInfo = await installSalAndL5Hook(page);
    meta.tiers[tier].mountInfo = mountInfo;
    meta.tiers[tier].hookInfo = hookInfo;
    console.log(`Mounted table.${tier}.glb (${mountInfo.hidden} stand-ins hidden) + table_props.${tier}.glb (${mountInfo.swappedCount} prop kinds) | spots=${hookInfo.spotCount} shadows=${hookInfo.shadowCount}`);

    for (const pose of POSES) {
      const patched = patchTake(baseTakeText, pose);
      await page.evaluate(async (txt) => {
        await window.vrPoker.loadTake(txt);
      }, patched);

      for (const trial of TRIALS) {
        await page.evaluate((trial) => {
          const lights = window.vrPokerWorld.lights;
          const st = window.vrPokerCall230;
          lights.lamp.angle = st.orig.angle;
          lights.lamp.penumbra = st.orig.penumbra;
          lights.lamp.shadow.focus = st.orig.shadowFocus;
          st.cfg = trial;
        }, trial);

        const t0 = now();
        const { dataUrl, stats, check } = await page.evaluate(async (f) => {
          window.vrPoker.setCamera(null);
          const dataUrl = await window.vrPoker.still("room.v1", f);
          const stats = window.vrPoker.stats();
          const l = window.vrPokerWorld.lights;
          const st = window.vrPokerCall230;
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
              manSalIntensity: Number(st.manSpots.sal.intensity.toFixed(3)),
              manVinceIntensity: Number(st.manSpots.vince.intensity.toFixed(3)),
              manDonnieIntensity: Number(st.manSpots.donnie.intensity.toFixed(3)),
            },
          };
        }, frame);

        const elapsed = Number(seconds(t0).toFixed(2));
        const file = resolve(outDir, `${pose.id}.${trial.name}.${tier}.png`);
        writeFileSync(file, pngOf(dataUrl));
        meta.tiers[tier].shots[`${pose.id}.${trial.name}`] = { file, elapsedS: elapsed, stats, check };
        console.log(
          `  ${pose.id} ${trial.name} (${tier}): spot=${check.lampIntensity} wide=${check.wideIntensity} men=${check.manSalIntensity} calls=${stats.perSample.calls} (${elapsed.toFixed(1)}s)`
        );
      }
    }

    for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-6)) console.log("  page " + l);
  } finally {
    await close();
  }

  // 2. Lamp-out session (verify all 3 men spots + main spot + bounce go out with the lamp)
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
    await installSalAndL5Hook(pageOff);
    const patchedOff = patchTake(baseTakeOff, POSES[0]);
    await pageOff.evaluate(async (txt) => {
      await window.vrPoker.loadTake(txt);
    }, patchedOff);

    // Apply L5c config while lamp=0 to prove all 3 men spots turn off cleanly with lampLevel=0
    const l5cTrial = ALL_TRIALS.find((t) => t.name === "L5c");
    await pageOff.evaluate((tr) => { window.vrPokerCall230.cfg = tr; }, l5cTrial);

    const t0 = now();
    const { dataUrl, stats, check } = await pageOff.evaluate(async (f) => {
      window.vrPoker.setCamera(null);
      const dataUrl = await window.vrPoker.still("room.v1", f);
      const stats = window.vrPoker.stats();
      const l = window.vrPokerWorld.lights;
      const st = window.vrPokerCall230;
      return {
        dataUrl,
        stats,
        check: {
          lampIntensity: Number(l.lamp.intensity.toFixed(3)),
          wideIntensity: Number(l.wide.intensity.toFixed(3)),
          manSalIntensity: Number(st.manSpots.sal.intensity.toFixed(3)),
          manVinceIntensity: Number(st.manSpots.vince.intensity.toFixed(3)),
          manDonnieIntensity: Number(st.manSpots.donnie.intensity.toFixed(3)),
          neonIntensity: Number(l.neon.intensity.toFixed(3)),
        },
      };
    }, frame);
    const elapsed = Number(seconds(t0).toFixed(2));
    const file = resolve(outDir, `lamp_out.L5c.${tier}.png`);
    writeFileSync(file, pngOf(dataUrl));
    meta.tiers[tier].shots["lamp_out.L5c"] = { file, elapsedS: elapsed, stats, check };
    console.log(
      `  lamp_out.L5c (${tier}): lamp=${check.lampIntensity} wide=${check.wideIntensity} men=${check.manSalIntensity}/${check.manVinceIntensity}/${check.manDonnieIntensity} neon=${check.neonIntensity} (${elapsed.toFixed(1)}s)`
    );
    for (const l of offLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-6)) console.log("  page(off) " + l);
  } finally {
    await openedOff.close();
  }
}

writeFileSync(resolve(outDir, "run_meta.json"), JSON.stringify(meta, null, 2) + "\n");
console.log(`\nDone in ${seconds(started).toFixed(1)}s`);
