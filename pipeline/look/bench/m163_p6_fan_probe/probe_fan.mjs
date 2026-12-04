#!/usr/bin/env node
// M163 Point 6 — Ceiling Fan Placement, Lightmap, Hub Shape & Pink-Point Probe.
// PROBE ONLY: touches no src/ files; manipulates the live Three.js scene in memory.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { config } from "../../../../tools/lib/paths.mjs";

const here = dirname(fileURLToPath(import.meta.url));
mkdirSync(here, { recursive: true });

const cfg = config();
const W = cfg.formats.seatStill.width; // 2720
const H = cfg.formats.seatStill.height; // 1530
const TIER = "preview";
const PRESET = "hand.before-draw";
const SEED = cfg.seed;
const FRAME = 0;

const savePng = (name, dataUrl) => {
  const out = resolve(here, name);
  writeFileSync(out, pngOf(dataUrl));
  return out;
};

const setupTake = async (page) => {
  await page.evaluate(
    async ({ preset, seed }) => {
      const t = await window.vrPoker.makeTake({ preset, seed });
      await window.vrPoker.loadTake(t.text);
    },
    { preset: PRESET, seed: SEED },
  );
};

// Inspect scene objects & lights
const inspectScene = async (page) =>
  page.evaluate(() => {
    let top = window.vrPokerWorld.lights.group;
    while (top.parent) top = top.parent;
    const find = (name) => {
      let hit = null;
      top.traverse((o) => {
        if (!hit && o.name === name) hit = o;
      });
      return hit;
    };
    const fanGroup = find("room.fan");
    const rotor = find("room.fan.rotor");
    const tassel = find("room.fan.tassel");
    const neonLight = find("world.light.neon");
    let rodMesh = null;
    if (fanGroup) {
      for (const c of fanGroup.children) {
        if (c.isMesh && c.name === "room.fan") rodMesh = c;
      }
    }
    const bboxOf = (m) => {
      if (!m || !m.geometry) return null;
      m.geometry.computeBoundingBox();
      const b = m.geometry.boundingBox;
      return { min: [b.min.x, b.min.y, b.min.z], max: [b.max.x, b.max.y, b.max.z] };
    };
    return {
      rotorPos: rotor ? [rotor.position.x, rotor.position.y, rotor.position.z] : null,
      rotorScale: rotor ? [rotor.scale.x, rotor.scale.y, rotor.scale.z] : null,
      rotorRotYDeg: rotor ? (rotor.rotation.y * 180) / Math.PI : null,
      rotorGeomBBox: bboxOf(rotor),
      rodGeomBBox: bboxOf(rodMesh),
      rodHasUV: rodMesh ? Boolean(rodMesh.geometry.getAttribute("uv")) : null,
      rodMatName: rodMesh?.material?.name ?? null,
      tasselPos: tassel ? [tassel.position.x, tassel.position.y, tassel.position.z] : null,
      neonLight: neonLight
        ? {
            type: neonLight.type,
            pos: [neonLight.position.x, neonLight.position.y, neonLight.position.z],
            color: "#" + neonLight.color.getHexString(),
            intensity: neonLight.intensity,
            distance: neonLight.distance,
            decay: neonLight.decay,
            castShadow: neonLight.castShadow,
            visible: neonLight.visible,
          }
        : null,
    };
  });

// Apply a fan candidate configuration in-memory on the live Three.js scene
const applyCandidate = async (page, spec) =>
  page.evaluate((cfg) => {
    let top = window.vrPokerWorld.lights.group;
    while (top.parent) top = top.parent;
    const find = (name) => {
      let hit = null;
      top.traverse((o) => {
        if (!hit && o.name === name) hit = o;
      });
      return hit;
    };
    const fanGroup = find("room.fan");
    const rotor = find("room.fan.rotor");
    const tassel = find("room.fan.tassel");
    const neonLight = find("world.light.neon");
    let rodMesh = null;
    for (const c of fanGroup.children) {
      if (c.isMesh && c.name === "room.fan") rodMesh = c;
    }

    // Stash originals once
    if (!window.__fanProbeOrig) {
      window.__fanProbeOrig = {
        rodPos: Float32Array.from(rodMesh.geometry.getAttribute("position").array),
        rodMat: rodMesh.material,
        rotorPos: [rotor.position.x, rotor.position.y, rotor.position.z],
        rotorScale: rotor.scale.x,
        tasselPos: [tassel.position.x, tassel.position.y, tassel.position.z],
      };
    }
    const orig = window.__fanProbeOrig;

    // Remove any previous probe housing/bowl or plain rod
    for (const name of ["probe.fan.housing", "probe.fan.plainRod"]) {
      const old = find(name);
      if (old && old.parent) {
        old.parent.remove(old);
        old.geometry.dispose();
      }
    }

    // 1. Neon light visibility
    if (neonLight) neonLight.visible = cfg.neonVisible;

    // 2. Restore original rod geometry, then shift to target hub
    // Original rod vertices are already shifted by current FAN_RENDER_SHIFT = [-0.08, -0.06, 0.14]
    // from base [-0.8, 2.1, -1.45] -> [-0.88, 2.04, -1.31], with ceiling = 2.6.
    const curHub = orig.rotorPos; // [-0.88, 2.04, -1.31]
    const ceilY = 2.6;
    const targetHub = cfg.hub; // [hx, hy, hz]
    const dx = targetHub[0] - curHub[0];
    const dz = targetHub[2] - curHub[2];
    const oldDrop = ceilY - curHub[1];
    const newDrop = ceilY - targetHub[1];
    const yScale = newDrop / oldDrop;

    const posAttr = rodMesh.geometry.getAttribute("position");
    for (let i = 0; i < posAttr.count; i++) {
      const ox = orig.rodPos[i * 3 + 0];
      const oy = orig.rodPos[i * 3 + 1];
      const oz = orig.rodPos[i * 3 + 2];
      posAttr.setXYZ(i, ox + dx, ceilY - (ceilY - oy) * yScale, oz + dz);
    }
    posAttr.needsUpdate = true;
    rodMesh.geometry.computeBoundingBox();
    rodMesh.geometry.computeBoundingSphere();

    // 3. Rod material: baked (orig.rodMat) vs plain live-lit (matching rotor bronze)
    if (cfg.plainRod) {
      // Clone rotor material for plain live-lit bronze rod (uses object-space r < 0.175 bronze!)
      // Wait: rod vertices are in room space (around x=-0.8, z=-0.9), so r = length(wAt.xz) > 0.195
      // would trigger walnut! Instead, build a centered rod mesh at targetHub in object space
      // so length(wAt.xz) < 0.08 -> aged bronze!
      rodMesh.visible = false;
      const BufferGeo = rotor.geometry.constructor;
      const FloatAttr = posAttr.constructor;
      const makeLathe = (pts, segs) => {
        const positions = [];
        const normals = [];
        const indices = [];
        const ringN = segs + 1;
        for (let j = 0; j < pts.length; j++) {
          const [r0, y0] = pts[j];
          const [rp, yp] = pts[Math.max(0, j - 1)];
          const [rn, yn] = pts[Math.min(pts.length - 1, j + 1)];
          let dr = rn - rp;
          let dy = yn - yp;
          const len = Math.hypot(dr, dy) || 1;
          // outward normal for upward-ordered profile: (dy, -dr)
          const nr = dy / len;
          const ny = -dr / len;
          for (let i = 0; i <= segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            const ca = Math.cos(a);
            const sa = Math.sin(a);
            positions.push(r0 * ca, y0, r0 * sa);
            normals.push(nr * ca, ny, nr * sa);
          }
        }
        for (let j = 0; j < pts.length - 1; j++) {
          for (let i = 0; i < segs; i++) {
            const a = j * ringN + i;
            const b = a + 1;
            const c = a + ringN;
            const d = c + 1;
            indices.push(a, c, b, b, c, d);
          }
        }
        const g = new BufferGeo();
        g.setAttribute("position", new FloatAttr(new Float32Array(positions), 3));
        g.setAttribute("normal", new FloatAttr(new Float32Array(normals), 3));
        g.setIndex(indices);
        g.computeBoundingBox();
        g.computeBoundingSphere();
        return g;
      };
      // Canopy cup at y = newDrop down to rod at y = 0.06
      const rodPts = [
        [0.012, 0.05],
        [0.012, newDrop - 0.055],
        [0.025, newDrop - 0.055],
        [0.052, newDrop - 0.045],
        [0.075, newDrop - 0.012],
        [0.072, newDrop],
      ];
      const rodGeo = makeLathe(rodPts, 20);
      const plainRodMesh = new rotor.constructor(rodGeo, rotor.material);
      plainRodMesh.name = "probe.fan.plainRod";
      plainRodMesh.position.set(targetHub[0], targetHub[1], targetHub[2]);
      fanGroup.add(plainRodMesh);
    } else {
      rodMesh.visible = true;
      rodMesh.material = orig.rodMat;
    }

    // 4. Rotor position & scale
    rotor.position.set(targetHub[0], targetHub[1], targetHub[2]);
    rotor.scale.setScalar(cfg.scale);

    // 5. Optional V1-proportioned cylindrical motor housing + lower switch bowl
    if (cfg.v1Housing) {
      const BufferGeo = rotor.geometry.constructor;
      const FloatAttr = posAttr.constructor;
      const makeLathe = (pts, segs) => {
        const positions = [];
        const normals = [];
        const indices = [];
        const ringN = segs + 1;
        for (let j = 0; j < pts.length; j++) {
          const [r0, y0] = pts[j];
          const [rp, yp] = pts[Math.max(0, j - 1)];
          const [rn, yn] = pts[Math.min(pts.length - 1, j + 1)];
          let dr = rn - rp;
          let dy = yn - yp;
          const len = Math.hypot(dr, dy) || 1;
          const nr = dy / len;
          const ny = -dr / len;
          for (let i = 0; i <= segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            const ca = Math.cos(a);
            const sa = Math.sin(a);
            positions.push(r0 * ca, y0, r0 * sa);
            normals.push(nr * ca, ny, nr * sa);
          }
        }
        for (let j = 0; j < pts.length - 1; j++) {
          for (let i = 0; i < segs; i++) {
            const a = j * ringN + i;
            const b = a + 1;
            const c = a + ringN;
            const d = c + 1;
            indices.push(a, c, b, b, c, d);
          }
        }
        const g = new BufferGeo();
        g.setAttribute("position", new FloatAttr(new Float32Array(positions), 3));
        g.setAttribute("normal", new FloatAttr(new Float32Array(normals), 3));
        g.setIndex(indices);
        g.computeBoundingBox();
        g.computeBoundingSphere();
        return g;
      };
      // World-space housing radius R_h and lower switch bowl radius R_b
      const Rh = cfg.housingRadius ?? 0.115;
      const Rb = cfg.bowlRadius ?? 0.046;
      // Profile from bottom of switch bowl (-0.112) up to neck collar (+0.088)
      const pts = [
        [0.001, -0.112],
        [Rb * 0.65, -0.108],
        [Rb * 0.96, -0.095],
        [Rb, -0.080],
        [Rb, -0.050],
        [Rh * 0.72, -0.044],
        [Rh * 0.96, -0.036],
        [Rh, -0.024],
        [Rh, 0.028],
        [Rh * 0.94, 0.044],
        [Rh * 0.65, 0.056],
        [0.032, 0.064],
        [0.024, 0.086],
        [0.012, 0.090],
      ];
      const hGeo = makeLathe(pts, 32);
      const hMesh = new rotor.constructor(hGeo, rotor.material);
      hMesh.name = "probe.fan.housing";
      hMesh.position.set(targetHub[0], targetHub[1], targetHub[2]);
      fanGroup.add(hMesh);
    }

    // 6. Tassel position
    const tasselYOff = cfg.v1Housing ? -0.106 : -0.066 * (cfg.scale / 0.8);
    tassel.position.set(targetHub[0], targetHub[1] + tasselYOff, targetHub[2]);
  }, spec);

const t0 = now();
const results = { format: { width: W, height: H }, tier: TIER, frame: FRAME, candidates: {} };

// --- PASS 1: lamp=1 ---
console.log("Opening page (lamp=1)...");
const p1 = await openPage({ width: W, height: H, tier: TIER, seed: SEED, query: { preset: PRESET } });
try {
  await setupTake(p1.page);
  results.sceneInfo = await inspectScene(p1.page);
  console.log("Scene info:", JSON.stringify(results.sceneInfo, null, 2));

  const renderShot = async (name, spec, view = "room.v1") => {
    const s = now();
    await applyCandidate(p1.page, spec);
    const url = await p1.page.evaluate(({ view, frame }) => window.vrPoker.still(view, frame), { view, frame: FRAME });
    savePng(name, url);
    console.log(`  Rendered ${name} (${view}) in ${seconds(s).toFixed(2)}s`);
  };

  // C0: Current baseline (lamp=1, neon ON)
  await renderShot("cand_C0_current_lamp1.png", {
    hub: [-0.88, 2.04, -1.31],
    scale: 0.8,
    plainRod: false,
    v1Housing: false,
    neonVisible: true,
  });

  // Pink-point fix check at current position (lamp=1, neon OFF)
  await renderShot("diag_neon_off_lamp1.png", {
    hub: [-0.88, 2.04, -1.31],
    scale: 0.8,
    plainRod: false,
    v1Housing: false,
    neonVisible: false,
  });

  // C1: DISAGREEMENTS.md base [-0.8, 2.1, -1.45], scale=1.0 (across=1.0m), light-mapped rod, neon OFF
  await renderShot("cand_C1_disagreements_lamp1.png", {
    hub: [-0.8, 2.1, -1.45],
    scale: 1.0,
    plainRod: false,
    v1Housing: false,
    neonVisible: false,
  });

  // C2_baked: Brought forward z=-0.90, across=0.90m, V1 housing+bowl, BAKED rod kept
  await renderShot("cand_C2_z090_d090_baked_rod.png", {
    hub: [-0.797, 1.916, -0.9],
    scale: 0.9,
    plainRod: false,
    v1Housing: true,
    housingRadius: 0.112,
    bowlRadius: 0.045,
    neonVisible: false,
  });

  // C2_plain: Same z=-0.90, across=0.90m, V1 housing+bowl, PLAIN live-lit rod
  await renderShot("cand_C2_z090_d090_plain_rod.png", {
    hub: [-0.797, 1.916, -0.9],
    scale: 0.9,
    plainRod: true,
    v1Housing: true,
    housingRadius: 0.112,
    bowlRadius: 0.045,
    neonVisible: false,
  });

  // C3: Brought forward z=-0.80, full across=1.00m (scale=1.0), V1 housing+bowl, plain rod
  await renderShot("cand_C3_z080_d100_plain_rod.png", {
    hub: [-0.753, 1.876, -0.8],
    scale: 1.0,
    plainRod: true,
    v1Housing: true,
    housingRadius: 0.106,
    bowlRadius: 0.043,
    neonVisible: false,
  });

  // C4: Brought forward z=-0.80, across=0.85m (scale=0.85), V1 housing+bowl, plain rod (max wall clearance + exact 294px worst-case reach)
  await renderShot("cand_C4_z080_d085_plain_rod.png", {
    hub: [-0.753, 1.876, -0.8],
    scale: 0.85,
    plainRod: true,
    v1Housing: true,
    housingRadius: 0.106,
    bowlRadius: 0.043,
    neonVisible: false,
  });

  // Also check V3 for C2_plain to verify no awkward intrusion in V3
  await renderShot(
    "cand_C2_z090_d090_v3.png",
    {
      hub: [-0.797, 1.916, -0.9],
      scale: 0.9,
      plainRod: true,
      v1Housing: true,
      housingRadius: 0.112,
      bowlRadius: 0.045,
      neonVisible: false,
    },
    "room.v3",
  );
} finally {
  await p1.close();
}

// --- PASS 2: lamp=0 ---
console.log("Opening page (lamp=0)...");
const p0 = await openPage({ width: W, height: H, tier: TIER, seed: SEED, query: { preset: PRESET, lamp: "0" } });
try {
  await setupTake(p0.page);
  const renderShot0 = async (name, spec) => {
    const s = now();
    await applyCandidate(p0.page, spec);
    const url = await p0.page.evaluate((frame) => window.vrPoker.still("room.v1", frame), FRAME);
    savePng(name, url);
    console.log(`  Rendered ${name} in ${seconds(s).toFixed(2)}s`);
  };

  await renderShot0("diag_baseline_lamp0.png", {
    hub: [-0.88, 2.04, -1.31],
    scale: 0.8,
    plainRod: false,
    v1Housing: false,
    neonVisible: true,
  });

  await renderShot0("diag_neon_off_lamp0.png", {
    hub: [-0.88, 2.04, -1.31],
    scale: 0.8,
    plainRod: false,
    v1Housing: false,
    neonVisible: false,
  });
} finally {
  await p0.close();
}

writeFileSync(resolve(here, "_scene_info.json"), JSON.stringify(results, null, 2) + "\n");
console.log(`All probe renders complete in ${seconds(t0).toFixed(1)}s.`);
