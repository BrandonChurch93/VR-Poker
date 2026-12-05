// Renders Phase 4 table unit Pass 3 (Pass 1 table + Pass 3 loose props) in the real Three.js
// scene under live L3 light (film and rough tiers), at rest and at exact lamp.knock far point
// (+0.153983 rad), plus full-size 1280x720 close-ups of:
//   - glasses, translucent amber whiskey, bottle, ashtray & Zippo lighter
//   - cards (V1 plum-lattice backs + readable 13x4 atlas faces in 1 instanced draw call)
//   - side table (for full-size side-by-side with V2)
//   - crate (for full-size side-by-side with V3)
//
// Run from repo root:
//   node pipeline/look/bench/table_pass3/render_pass3.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { root, at } from "../../../../tools/lib/paths.mjs";

const OUT_WORK = at("out", "work", "table_pass3");
mkdirSync(OUT_WORK, { recursive: true });

// Read-only copies of approved V1, V2, V3, and T into out/work/table_pass3/
copyFileSync(
  at("references", "approved", "VR Poker - R4 V1 - 2720x1530.png"),
  resolve(OUT_WORK, "ref_V1.png"),
);
copyFileSync(
  at("references", "approved", "VR Poker - R4 V2 - 2720x1530.png"),
  resolve(OUT_WORK, "ref_V2.png"),
);
copyFileSync(
  at("references", "approved", "VR Poker - R4 V3 - 2720x1530.png"),
  resolve(OUT_WORK, "ref_V3.png"),
);
copyFileSync(
  at("references", "approved", "VR Poker - R4 T - 2720x1530.png"),
  resolve(OUT_WORK, "ref_T.png"),
);

const KNOCK_PEAK_RAD = 0.153983;
const WIDTH = 1280;
const HEIGHT = 720;
const FRAME = 33;
const TABLE_STANDINS = new Set(["table.table", "table.felt", "table.rail", "table.the-line"]);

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

async function captureTier(tier, tableGlbRel, propsGlbRel, shots) {
  const t0 = now();
  const tableB64 = readFileSync(resolve(root, tableGlbRel)).toString("base64");
  const propsB64 = readFileSync(resolve(root, propsGlbRel)).toString("base64");

  const opened = await openPage({
    width: WIDTH,
    height: HEIGHT,
    tier,
    seed: 1987,
    query: { preset: "hand.before-draw", bench: "men", lamp: "1" },
  });

  try {
    const { page } = opened;
    await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPokerWorld && window.vrPokerWorld.bench), {
      timeout: 120000,
    });

    const baseTakeText = await page.evaluate(async () => {
      const t = await window.vrPoker.makeTake({ preset: "hand.before-draw", seed: 1987 });
      await window.vrPoker.loadTake(t.text);
      return t.text;
    });
    const baseTakeObj = JSON.parse(baseTakeText);

    await page.evaluate((frame) => window.vrPoker.still("room.v1", frame), FRAME);

    // 1. Hide Pass 1 table structure stand-ins & load Pass 1 table GLB
    await page.evaluate(async ({ names, encodedTable }) => {
      const target = new Set(names);
      let top = window.vrPokerWorld.bench.group;
      while (top.parent) top = top.parent;
      top.traverse((o) => {
        const sid = o.userData?.standIn;
        if (sid && target.has(sid)) o.visible = false;
      });

      const raw = atob(encodedTable);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      await window.vrPokerWorld.bench.addHead(bytes.buffer, [0, 0, 0], 0);
      const added = window.vrPokerWorld.bench.group.children.at(-1);
      if (added) {
        added.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
          }
        });
      }
    }, { names: [...TABLE_STANDINS], encodedTable: tableB64 });

    // 2. Load Pass 3 loose props GLB and wire single-draw InstancedMesh replacements
    const swapReport = await page.evaluate(async ({ encodedProps, kindMap }) => {
      const raw = atob(encodedProps);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      await window.vrPokerWorld.bench.addHead(bytes.buffer, [0, 0, 0], 0);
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

      let scene = window.vrPokerWorld.bench.group;
      while (scene.parent) scene = scene.parent;

      const pairs = [];
      const standIns = [];
      scene.traverse((o) => {
        if (o.isInstancedMesh && typeof o.name === "string" && o.name.startsWith("every ")) {
          standIns.push(o);
        }
      });

      window.__pass3FlipSomeCards = false;

      const swapped = [];
      for (const si of standIns) {
        const kind = si.name.slice("every ".length);
        const glbName = kindMap[kind];
        const tmpl = templates.get(`kind:${kind}`) || (glbName ? templates.get(glbName) : null);
        if (!tmpl) continue;

        const cap = Math.max(1, si.instanceMatrix.count);
        const geom = tmpl.geometry.clone();
        const mat = tmpl.material.clone();

        // Card 13x4 atlas per-instance UV offset (single instanced draw call for all 52 faces!)
        let cardOffsetAttr = null;
        if (kind === "card") {
          const siOffset = si.geometry.getAttribute("cardUvOffset");
          if (siOffset) {
            cardOffsetAttr = siOffset.clone();
            geom.setAttribute("cardUvOffset", cardOffsetAttr);
          }
          mat.onBeforeCompile = (shader) => {
            shader.vertexShader = shader.vertexShader
              .replace(
                "#include <common>",
                "#include <common>\nattribute vec2 cardUvOffset;\nvarying vec2 vCardUvOffset;",
              )
              .replace(
                "#include <begin_vertex>",
                "#include <begin_vertex>\nvCardUvOffset = cardUvOffset;",
              );
            shader.fragmentShader = shader.fragmentShader
              .replace("#include <common>", "#include <common>\nvarying vec2 vCardUvOffset;")
              .replace(
                "#include <map_fragment>",
                `#ifdef USE_MAP
                  vec2 cardUv = vMapUv;
                  if (cardUv.y > 0.33) {
                    cardUv.x += vCardUvOffset.x;
                    cardUv.y -= vCardUvOffset.y * 0.66;
                  }
                  vec4 sampledDiffuseColor = texture2D( map, cardUv );
                  diffuseColor *= sampledDiffuseColor;
                #endif`,
              );
          };
          mat.customProgramCacheKey = () => "pass3-card-atlas-v1";
          mat.needsUpdate = true;
        }

        // Physical transmission & nested whiskey-in-glass handling for Three.js r185:
        // All 4 glass/liquid materials export KHR_materials_transmission in the GLBs.
        // In Three.js r185's single-pass transmissionRenderTarget, only opaque meshes are captured
        // for refraction behind transmissive glass. Keeping outer glass/bottle/ashtray in the real
        // physical transmission pass (with per-texel transmissionMap keeping the bottle's paper label
        // 100% opaque!) while rendering liquid into the refraction buffer gives crystal-clear glass
        // with sharp glints refracting deep V1 amber whiskey (#6e2505 / #733107) cleanly inside!
        if (kind === "glass" || kind === "whiskey_bottle" || kind === "ashtray") {
          mat.transparent = false;
          mat.depthWrite = true;
          mat.transmission = kind === "ashtray" ? 0.94 : 0.96;
          mat.thickness = kind === "whiskey_bottle" ? 0.014 : kind === "ashtray" ? 0.018 : 0.016;
          mat.ior = 1.52;
          mat.roughness = 0.03;
          mat.clearcoat = 1.0;
          mat.clearcoatRoughness = 0.03;
          mat.envMapIntensity = 1.6;
        } else if (kind === "liquid") {
          mat.transmission = 0.0;
          mat.transparent = false;
          mat.depthWrite = true;
          mat.roughness = 0.04;
          mat.metalness = 0.0;
          mat.ior = 1.36;
          mat.clearcoat = 1.0;
          mat.clearcoatRoughness = 0.03;
          if (mat.color) mat.color.setHex(0xffffff);
          if (mat.emissive) {
            mat.emissive.setHex(0x3a1102);
            mat.emissiveIntensity = 0.45;
          }
        }

        const inst = new si.constructor(geom, mat, cap);
        inst.name = `pass3 ${kind}`;
        inst.frustumCulled = false;
        inst.castShadow = kind !== "glass" && kind !== "whiskey_bottle" && kind !== "liquid";
        inst.receiveShadow = true;
        if (kind === "liquid") inst.renderOrder = 1;
        if (kind === "glass" || kind === "whiskey_bottle") inst.renderOrder = 3;

        si.visible = false;
        if (si.parent) si.parent.add(inst);

        pairs.push({ si, inst, kind, cardOffsetAttr });
        swapped.push({
          kind,
          glbName: tmpl.name,
          count: si.count,
          trisPerInstance: geom.index ? geom.index.count / 3 : geom.attributes.position.count / 3,
        });
      }

      const syncAll = () => {
        for (const { si, inst, kind, cardOffsetAttr } of pairs) {
          si.visible = false;
          inst.count = si.count;
          const n = Math.min(si.count * 16, inst.instanceMatrix.array.length);
          for (let i = 0; i < n; i++) inst.instanceMatrix.array[i] = si.instanceMatrix.array[i];

          if (kind === "card" && cardOffsetAttr) {
            const src = si.geometry.getAttribute("cardUvOffset");
            if (src) {
              cardOffsetAttr.array.set(src.array);
              cardOffsetAttr.needsUpdate = true;
            }
            // For the dedicated cards close-up shot, flip 3 tabletop cards face-up right next to
            // face-down cards so both V1 plum-lattice backs AND readable 13x4 atlas faces are shown!
            if (window.__pass3FlipSomeCards) {
              const arr = inst.instanceMatrix.array;
              const feltY = 0.741;
              let flipped = 0;
              for (let k = 0; k < si.count && flipped < 3; k++) {
                const off = k * 16;
                const y = arr[off + 13];
                const z = arr[off + 14];
                const x = arr[off + 12];
                // Pick 3 cards on the player's side of the felt
                if (y > 0.735 && y < 0.76 && z > 0.25 && x > -0.18 && x < 0.18) {
                  // Flip 180 deg around local Z so +Y (face) points UP (+Y world) instead of DOWN
                  // Multiply basis columns 0 and 1 by -1
                  for (let r = 0; r < 3; r++) {
                    arr[off + r] = -arr[off + r];
                    arr[off + 4 + r] = -arr[off + 4 + r];
                  }
                  arr[off + 13] = Math.max(y, feltY + 0.0005);
                  flipped++;
                }
              }
            }
          }

          // Bench preview: whiskey bottle liquid in lower third (~0.088 m)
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
      syncAll();
      const prevBefore = scene.onBeforeRender;
      scene.onBeforeRender = function (...args) {
        syncAll();
        if (typeof prevBefore === "function") prevBefore.apply(this, args);
      };

      return { templateCount: templates.size, swappedCount: swapped.length, swapped };
    }, { encodedProps: propsB64, kindMap: KIND_TO_GLB_NAME });

    const results = [];
    for (const shot of shots) {
      const takeObj = structuredClone(baseTakeObj);
      if (takeObj.slices?.room) {
        for (const entry of takeObj.slices.room) {
          const r = entry[1];
          if (r?.lamp) {
            r.lamp.swing = shot.swing ?? 0;
            r.lamp.swingZ = 0;
            r.lamp.swingSpeed = 0;
            r.lamp.swingZSpeed = 0;
          }
        }
      }
      await page.evaluate(async (obj) => {
        await window.vrPoker.loadTake(obj);
      }, takeObj);

      const dataUrl = await page.evaluate(({ view, frame, camera, hideHands, flipSomeCards }) => {
        window.__pass3FlipSomeCards = Boolean(flipSomeCards);
        const hiddenHands = [];
        if (hideHands) {
          let scene = window.vrPokerWorld.bench.group;
          while (scene.parent) scene = scene.parent;
          scene.traverse((o) => {
            const sid = o.userData?.standIn;
            if (typeof sid === "string" && sid.startsWith("hands.") && o.visible) {
              o.visible = false;
              hiddenHands.push(o);
            }
          });
        }
        try {
          if (camera) {
            window.vrPoker.setCamera(camera.from, camera.aim, camera.fov);
            const out = window.vrPoker.still("eyes", frame);
            window.vrPoker.setCamera(null);
            return out;
          }
          window.vrPoker.setCamera(null);
          return window.vrPoker.still(view, frame);
        } finally {
          window.__pass3FlipSomeCards = false;
          for (const h of hiddenHands) h.visible = true;
        }
      }, {
        view: shot.view ?? "room.v1",
        frame: FRAME,
        camera: shot.camera ?? null,
        hideHands: Boolean(shot.hideHands),
        flipSomeCards: Boolean(shot.flipSomeCards),
      });

      const outPath = resolve(OUT_WORK, shot.file);
      writeFileSync(outPath, pngOf(dataUrl));
      results.push({ ...shot, outPath });
      console.log(`[${tier}] wrote ${shot.file}`);
    }

    console.log(`[${tier}] done in ${seconds(t0).toFixed(1)}s | swapped=${swapReport.swappedCount} instanced props`);
    return { tier, swapReport, results };
  } finally {
    await opened.close();
  }
}

const SIDE_CAMERA = { from: [0.22, 1.04, 0.50], aim: [0.68, 0.78, 0.80], fov: 42 };
const CRATE_CAMERA = { from: [-0.24, 0.96, 0.42], aim: [-0.68, 0.59, 0.81], fov: 42 };

const filmReport = await captureTier(
  "film",
  "public/models/table/table.film.glb",
  "public/models/table/table_props.film.glb",
  [
    { file: "film_v1_rest.png", view: "room.v1", swing: 0 },
    { file: "film_v1_knock.png", view: "room.v1", swing: KNOCK_PEAK_RAD },
    { file: "film_top_rest.png", view: "table.top", swing: 0 },
    { file: "film_player_rest.png", view: "table.player", swing: 0 },
    { file: "film_side_rest.png", view: "table.side", swing: 0, camera: SIDE_CAMERA },
    { file: "film_crate_rest.png", view: "table.crate", swing: 0, camera: CRATE_CAMERA },
    // Full-size 1280x720 close-ups
    {
      file: "close_glasses.png",
      swing: 0,
      hideHands: true,
      camera: { from: [0.02, 0.96, 0.66], aim: [0.28, 0.81, 0.22], fov: 35 },
    },
    {
      file: "close_cards.png",
      swing: 0,
      hideHands: true,
      flipSomeCards: true,
      camera: { from: [0.0, 0.96, 0.72], aim: [0.0, 0.742, 0.36], fov: 30 },
    },
    {
      file: "close_lighter_ashtray.png",
      swing: 0,
      hideHands: true,
      camera: { from: [0.18, 0.86, 0.46], aim: [0.43, 0.775, 0.21], fov: 26 },
    },
  ],
);

const roughReport = await captureTier(
  "rough",
  "public/models/table/table.rough.glb",
  "public/models/table/table_props.rough.glb",
  [
    { file: "rough_v1_rest.png", view: "room.v1", swing: 0 },
    { file: "rough_player_rest.png", view: "table.player", swing: 0 },
  ],
);

writeFileSync(
  resolve(OUT_WORK, "capture_report.json"),
  JSON.stringify({ width: WIDTH, height: HEIGHT, frame: FRAME, knockPeakRad: KNOCK_PEAK_RAD, filmReport, roughReport }, null, 2) + "\n",
);
console.log("Pass 3 capture complete.");
