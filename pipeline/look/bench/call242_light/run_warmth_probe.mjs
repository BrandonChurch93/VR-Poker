#!/usr/bin/env node
// Call 242 (M151 pt 4) — Warmth / a* bench probe (nothing locked in config/look.json)
//
// Sweeps the lamp group's colour (main spot, overhead bounce sky, and all 6 men spots)
// with luminance compensation so the M144 pt 2 table lock (L* of felt_mid, felt_near_R,
// rail_R, prop_stack_bills within +-2 of V1) is held while bracketing a* of prop_stack_bills
// and shirt_front to within +-2 of V1 (+7.4 and +7.5).
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { args, formatOf, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { openSite } from "../../../../tools/lib/frozen.mjs";
import { config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tiers = a.flag("tiers", "rough").split(",").filter(Boolean);
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "0"));
const siteDir = resolve(a.flag("from", "/tmp/wt-site"));
const tableDir = resolve(a.flag("tableDir", "out/work/call242_table"));
const outDir = resolve(a.flag("out", "pipeline/look/bench/call242_light/raw"));
const metaOut = resolve(a.flag("metaOut", "pipeline/look/bench/call242_light/warmth_meta.json"));
const seatFmt = formatOf(a.flag("seat", "2720x1530"), cfg);

// Luminance-compensated warm tungsten bracket moving the lamp group colour toward red-amber (+a*):
// Y(sRGB) = 0.2126*R_lin + 0.7152*G_lin + 0.0722*B_lin; scale = Y(W0) / Y(Wk)
const STEPS = [
  { id: "W0", label: "Base (#ffe6c2)", hex: "#ffe6c2", scale: 1.00 },
  { id: "W1", label: "Warm 1 (#ffd8b0)", hex: "#ffd8b0", scale: 1.12 },
  { id: "W2", label: "Warm 2 (#ffcaa0)", hex: "#ffcaa0", scale: 1.26 },
  { id: "W3", label: "Warm 3 (#ffbc92)", hex: "#ffbc92", scale: 1.42 },
  { id: "W4", label: "Warm 4 (#ffae84)", hex: "#ffae84", scale: 1.59 },
];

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

function patchTakeRest(takeText) {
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
    r.lamp.swing = 0;
    r.lamp.swingZ = 0;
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
      top.traverse((o) => {
        if (target.has(o.userData?.standIn)) o.visible = false;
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
    },
    { encodedTable: tableB64, encodedProps: propsB64, standins: TABLE_STANDINS, kindMap: KIND_TO_GLB_NAME }
  );
}

async function installWarmthHook(page) {
  await page.evaluate(({ restFace }) => {
    let top = window.vrPokerWorld.bench.group;
    while (top.parent) top = top.parent;
    const sal = top.getObjectByName("sal.built");
    let headMesh = null;
    let cigarObj = null;
    sal.traverse((o) => {
      if (o.name === "cigar") cigarObj = o;
      if (o.isMesh && o.morphTargetDictionary && o.morphTargetInfluences) headMesh = o;
    });
    const cigarRest = cigarObj ? [cigarObj.position.x, cigarObj.position.y, cigarObj.position.z] : null;
    const rideM = cigarObj?.userData?.rideM ?? null;

    window.vrPokerWarmth = { step: null, restFace, headMesh, cigarObj, cigarRest, rideM };
    const before = top.onBeforeRender;
    top.onBeforeRender = function (...given) {
      const st = window.vrPokerWarmth;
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
      if (st.step) {
        const l = window.vrPokerWorld.lights;
        const hex = st.step.hex;
        const sc = st.step.scale;
        l.lamp.color.set(hex);
        l.lamp.intensity *= sc;
        const b = l.group.getObjectByName("world.light.lamp-bounce");
        if (b) {
          b.color.set(hex);
          b.intensity *= sc;
        }
        for (const seat of ["sal", "vince", "donnie"]) {
          l.men[seat].top.color.set(hex);
          l.men[seat].top.intensity *= sc;
          l.men[seat].fill.color.set(hex);
          l.men[seat].fill.intensity *= sc;
        }
      }
      return before ? before.apply(this, given) : undefined;
    };
  }, { restFace: FACES_REST });
}

mkdirSync(outDir, { recursive: true });
const started = now();
let meta = existsSync(metaOut)
  ? JSON.parse(readFileSync(metaOut, "utf8"))
  : { call: "Call 242 (M151 pt 4) — Warmth / a* Bench Probe", seed, steps: STEPS, tiers: {} };

const openBuiltPage = (opts) =>
  openSite(resolve(siteDir, "dist"), { ...opts, beside: [resolve(siteDir, "public")] });

for (const tier of tiers) {
  console.log(`\n=== WARMTH PROBE TIER: ${tier} ===`);
  meta.tiers[tier] = { shots: {} };
  const tableB64 = readFileSync(resolve(tableDir, `table.${tier}.glb`)).toString("base64");
  const propsB64 = readFileSync(resolve(tableDir, `table_props.${tier}.glb`)).toString("base64");

  const { page, close } = await openBuiltPage({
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
    await mountTableAndProps(page, tableB64, propsB64);
    await installWarmthHook(page);
    await page.evaluate(async (txt) => { await window.vrPoker.loadTake(txt); }, patchTakeRest(baseTakeText));

    for (const step of STEPS) {
      await page.evaluate((s) => { window.vrPokerWarmth.step = s; }, step);
      const t0 = now();
      const { dataUrl, stats } = await page.evaluate(async (f) => {
        window.vrPoker.setCamera(null);
        const dataUrl = await window.vrPoker.still("room.v1", f);
        return { dataUrl, stats: window.vrPoker.stats() };
      }, frame);
      const elapsed = Number(seconds(t0).toFixed(2));
      const relFile = `raw/warmth.${step.id}.${tier}.png`;
      writeFileSync(resolve(outDir, `warmth.${step.id}.${tier}.png`), pngOf(dataUrl));
      meta.tiers[tier].shots[step.id] = { ...step, file: relFile, elapsedS: elapsed, drawCalls: stats.perSample.calls };
      console.log(`  ${step.id} ${step.hex} (scale ${step.scale}) [${tier}]: ${elapsed.toFixed(2)}s`);
    }
  } finally {
    await close();
  }
}

writeFileSync(metaOut, JSON.stringify(meta, null, 2) + "\n");
console.log(`\nWarmth probe done in ${seconds(started).toFixed(1)}s`);
