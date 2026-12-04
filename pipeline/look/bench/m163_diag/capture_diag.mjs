#!/usr/bin/env node
// Diagnostic-only capture script for M163 Points 3(c), 3(d), and 5.
// Does NOT modify src/, pipeline/blender/, references/approved/, or config/look.json.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";

const OUT_DIR = resolve("pipeline/look/bench/m163_diag");
mkdirSync(OUT_DIR, { recursive: true });

const savePng = (name, dataUrl) => {
  const path = join(OUT_DIR, name);
  writeFileSync(path, pngOf(dataUrl));
  console.log(`  saved ${name}`);
};

const run = async () => {
  const log = { sceneInspection: {}, point3cRaycast: null, timings: {} };

  // ---- Pass A: 2720x1530 film, lamp=1 (V1, V3, ablations) ----
  console.log("[A] Opening 2720x1530 film (default lamp=1)...");
  let t0 = now();
  let opened = await openPage({
    width: 2720,
    height: 1530,
    tier: "film",
    seed: 1987,
    query: { preset: "hand.before-draw" },
    timeoutMs: 180000,
  });
  try {
    const { page } = opened;
    await page.evaluate(async () => {
      const t = await window.vrPoker.makeTake({ preset: "hand.before-draw", seed: 1987 });
      await window.vrPoker.loadTake(t.text);
    });
    log.timings.openA = seconds(t0);

    // 1. Default V1 with stand-ins
    t0 = now();
    savePng("v1_with_standins.png", await page.evaluate(() => window.vrPoker.still("room.v1", 0)));
    log.timings.v1_with_standins = seconds(t0);

    // Inspect scene graph after first draw
    log.sceneInspection = await page.evaluate(() => {
      const lights = window.vrPokerWorld?.lights;
      const scene = lights?.group?.parent;
      if (!scene) return { error: "no scene" };
      const topChildren = [];
      scene.children.forEach((c) => {
        const sub = c.children ? c.children.map((x) => `${x.name || x.type}(vis=${x.visible})`) : [];
        topChildren.push({ name: c.name || c.type, type: c.type, visible: c.visible, children: sub.slice(0, 40) });
      });
      const shadowCasters = [];
      let phoneCradleInfo = null;
      let wallsUniforms = null;
      scene.traverse((o) => {
        if (o.castShadow && o.isMesh) {
          let p = o;
          const chain = [];
          while (p && p !== scene) {
            if (p.name) chain.unshift(p.name);
            p = p.parent;
          }
          shadowCasters.push({ path: chain.join("/"), visible: o.visible });
        }
        if (o.name === "room.phone.cradle" && o.isMesh) {
          const m = o.material;
          phoneCradleInfo = {
            name: o.name,
            pos: o.position.toArray(),
            materialName: m?.name,
            defines: m?.defines ?? null,
            metalness: m?.metalness,
            roughness: m?.roughness,
            color: m?.color?.getHexString?.(),
            hasBakedDefine: Boolean(m?.defines && "W_BAKED" in m.defines),
          };
        }
        if (o.name === "room.walls" && o.isMesh && o.material?.uniforms) {
          const u = o.material.uniforms;
          wallsUniforms = {
            uCalContact: u.uCalContact?.value?.toArray?.() ?? null,
            uWallBounds: u.uWallBounds?.value?.toArray?.() ?? null,
            uGain: u.uGain?.value?.toArray?.() ?? null,
            uTops: u.uTops?.value?.toArray?.() ?? null,
            wStain: u.wStain?.value?.toArray?.() ?? null,
            wDetail: u.wDetail?.value?.toArray?.() ?? null,
            receiveShadow: o.receiveShadow,
          };
        }
      });
      return {
        topChildren,
        shadowCasterCount: shadowCasters.length,
        shadowCastersSample: shadowCasters.slice(0, 30),
        phoneCradleInfo,
        wallsUniforms,
        neonLight: lights?.neon
          ? {
              name: lights.neon.name,
              pos: lights.neon.position.toArray(),
              intensity: lights.neon.intensity,
              distance: lights.neon.distance,
              decay: lights.neon.decay,
              castShadow: lights.neon.castShadow,
              color: lights.neon.color.getHexString(),
            }
          : null,
        lampLight: lights?.lamp
          ? {
              name: lights.lamp.name,
              pos: lights.lamp.position.toArray(),
              target: lights.lamp.target.position.toArray(),
              intensity: lights.lamp.intensity,
              angleDeg: (lights.lamp.angle * 180) / Math.PI,
              castShadow: lights.lamp.castShadow,
              shadowFocus: lights.lamp.shadow.focus,
            }
          : null,
      };
    });

    // Helper inside page: hide/show non-room stand-ins (men: sal, vince, donnie, and optionally table/hands)
    // First test hiding ONLY the men stand-ins (sal, vince, donnie)
    const setMenVisible = async (vis) => {
      return await page.evaluate((visible) => {
        const scene = window.vrPokerWorld.lights.group.parent;
        const toggled = [];
        scene.traverse((o) => {
          const n = (o.name || "").toLowerCase();
          if (n === "sal" || n === "vince" || n === "donnie" || n.startsWith("sal.") || n.startsWith("vince.") || n.startsWith("donnie.")) {
            o.visible = visible;
            toggled.push(o.name);
          }
        });
        // Also check stage.root direct children that are not room.*
        const root = scene.children.find((c) => c.children && c.children.some((x) => x.name === "room.walls"));
        const otherRoots = [];
        if (root) {
          for (const ch of root.children) {
            if (!ch.name.startsWith("room.")) {
              otherRoots.push({ name: ch.name, visible: ch.visible });
            }
          }
        }
        return { toggledCount: toggled.length, toggledSample: toggled.slice(0, 20), otherRoots };
      }, vis);
    };

    const setCalAoEnabled = async (enabled) => {
      return await page.evaluate((on) => {
        const scene = window.vrPokerWorld.lights.group.parent;
        let found = false;
        scene.traverse((o) => {
          if (o.name === "room.walls" && o.isMesh && o.material?.uniforms?.uCalContact) {
            if (!o.userData._origCalContact) {
              o.userData._origCalContact = o.material.uniforms.uCalContact.value.clone();
            }
            if (on) {
              o.material.uniforms.uCalContact.value.copy(o.userData._origCalContact);
            } else {
              o.material.uniforms.uCalContact.value.set(999, 999, 0.001, 0.001);
            }
            found = true;
          }
        });
        return found;
      }, enabled);
    };

    // 2. V1 with stand-ins VISIBLE, Pass 8 calendar AO DISABLED
    await setCalAoEnabled(false);
    t0 = now();
    savePng("v1_with_standins_no_cal_ao.png", await page.evaluate(() => window.vrPoker.still("room.v1", 0)));
    log.timings.v1_with_standins_no_cal_ao = seconds(t0);
    await setCalAoEnabled(true);

    // 3. V1 WITHOUT stand-ins (hide men: sal, vince, donnie)
    // Wait: let's check what otherRoots exist and hide ALL non-room stand-ins vs just men!
    log.menToggleInfo = await setMenVisible(false);
    // Let's also check if any child under root is named differently for the men
    const hideAllNonRoom = await page.evaluate(() => {
      const scene = window.vrPokerWorld.lights.group.parent;
      const root = scene.children.find((c) => c.children && c.children.some((x) => x.name === "room.walls"));
      const hidden = [];
      if (root) {
        for (const ch of root.children) {
          if (!ch.name.startsWith("room.")) {
            // Keep table/chairs/felt visible? Or hide men only? Let's log names first!
            const n = ch.name.toLowerCase();
            if (!n.startsWith("table") && !n.startsWith("shop") && !n.startsWith("cards") && !n.startsWith("chips")) {
              ch.visible = false;
              hidden.push(ch.name);
            }
          }
        }
      }
      return { rootChildren: root ? root.children.map((c) => ({ name: c.name, vis: c.visible })) : [], hidden };
    });
    log.hideAllNonRoom = hideAllNonRoom;

    t0 = now();
    savePng("v1_no_standins.png", await page.evaluate(() => window.vrPoker.still("room.v1", 0)));
    log.timings.v1_no_standins = seconds(t0);

    // 4. V1 WITHOUT stand-ins AND WITHOUT Pass 8 calendar AO
    await setCalAoEnabled(false);
    t0 = now();
    savePng("v1_no_standins_no_cal_ao.png", await page.evaluate(() => window.vrPoker.still("room.v1", 0)));
    log.timings.v1_no_standins_no_cal_ao = seconds(t0);
    await setCalAoEnabled(true);

    // 5. Point 3(d) ablation: V1 with flat plaster (no wLayer peel/stain) to prove dark blobs behind beads are plaster wTone peel!
    await page.evaluate(() => {
      const scene = window.vrPokerWorld.lights.group.parent;
      scene.traverse((o) => {
        if (o.name === "room.walls" && o.isMesh && o.material?.uniforms?.wLayer) {
          o.userData._origWLayer = o.material.uniforms.wLayer.value;
          const orig = o.material.uniforms.wLayer.value;
          // Create a 2x2 flat RGBA DataTexture: (128, 128, 255, 0) -> flat normal, height=1, tone=0
          const data = new Uint8Array([128, 128, 255, 0, 128, 128, 255, 0, 128, 128, 255, 0, 128, 128, 255, 0]);
          const flat = orig.clone();
          flat.image = { data, width: 2, height: 2 };
          flat.needsUpdate = true;
          o.material.uniforms.wLayer.value = flat;
        }
      });
    });
    t0 = now();
    savePng("v1_no_standins_flat_plaster.png", await page.evaluate(() => window.vrPoker.still("room.v1", 0)));
    log.timings.v1_no_standins_flat_plaster = seconds(t0);

    // Restore wLayer and men
    await page.evaluate(() => {
      const scene = window.vrPokerWorld.lights.group.parent;
      scene.traverse((o) => {
        if (o.name === "room.walls" && o.isMesh && o.userData._origWLayer) {
          o.material.uniforms.wLayer.value = o.userData._origWLayer;
        }
      });
    });
  } finally {
    await opened.close();
  }

  // ---- Pass B: 2720x1530 film, lamp=0 (V1 phone rests + V2 wall blotches) ----
  console.log("[B] Opening 2720x1530 film (lamp=0)...");
  t0 = now();
  opened = await openPage({
    width: 2720,
    height: 1530,
    tier: "film",
    seed: 1987,
    query: { preset: "hand.before-draw", lamp: "0" },
    timeoutMs: 180000,
  });
  try {
    const { page } = opened;
    await page.evaluate(async () => {
      const t = await window.vrPoker.makeTake({ preset: "hand.before-draw", seed: 1987 });
      await window.vrPoker.loadTake(t.text);
    });
    log.timings.openB = seconds(t0);

    // 6. V1 lamp=0 default (shows the 30 pink pixels at x 1971..1997, y 394..471)
    t0 = now();
    savePng("v1_lamp0_film.png", await page.evaluate(() => window.vrPoker.still("room.v1", 0)));
    log.timings.v1_lamp0_film = seconds(t0);

    // 7. V1 lamp=0 with room.phone.cradle hidden
    await page.evaluate(() => {
      const scene = window.vrPokerWorld.lights.group.parent;
      scene.traverse((o) => {
        if (o.name === "room.phone.cradle") o.visible = false;
      });
    });
    t0 = now();
    savePng("v1_lamp0_no_cradle.png", await page.evaluate(() => window.vrPoker.still("room.v1", 0)));
    log.timings.v1_lamp0_no_cradle = seconds(t0);

    // Restore room.phone.cradle
    await page.evaluate(() => {
      const scene = window.vrPokerWorld.lights.group.parent;
      scene.traverse((o) => {
        if (o.name === "room.phone.cradle") o.visible = true;
      });
    });

    // 8. V2 lamp=0 default (shows pink-red blotches on walls)
    t0 = now();
    savePng("v2_lamp0_film.png", await page.evaluate(() => window.vrPoker.still("room.v2", 0)));
    log.timings.v2_lamp0_film = seconds(t0);

    // 9. V2 lamp=0 with flat plaster (no wLayer peel/stain) — proves pink-red blotches remain (from baked neon G channel!)
    await page.evaluate(() => {
      const scene = window.vrPokerWorld.lights.group.parent;
      scene.traverse((o) => {
        if (o.name === "room.walls" && o.isMesh && o.material?.uniforms?.wLayer) {
          o.userData._origWLayer = o.material.uniforms.wLayer.value;
          const orig = o.material.uniforms.wLayer.value;
          const data = new Uint8Array([128, 128, 255, 0, 128, 128, 255, 0, 128, 128, 255, 0, 128, 128, 255, 0]);
          const flat = orig.clone();
          flat.image = { data, width: 2, height: 2 };
          flat.needsUpdate = true;
          o.material.uniforms.wLayer.value = flat;
        }
      });
    });
    t0 = now();
    savePng("v2_lamp0_flat_plaster.png", await page.evaluate(() => window.vrPoker.still("room.v2", 0)));
    log.timings.v2_lamp0_flat_plaster = seconds(t0);

    // 10. V2 lamp=0 with neon=0 (uGain.y = 0) — proves pink-red blotches vanish completely when baked neon channel is zeroed!
    await page.evaluate(() => {
      const scene = window.vrPokerWorld.lights.group.parent;
      scene.traverse((o) => {
        if (o.name === "room.walls" && o.isMesh) {
          if (o.userData._origWLayer) o.material.uniforms.wLayer.value = o.userData._origWLayer;
          if (o.material?.uniforms?.uGain) o.material.uniforms.uGain.value.y = 0.0;
        }
      });
    });
    t0 = now();
    savePng("v2_lamp0_no_neon_bake.png", await page.evaluate(() => window.vrPoker.still("room.v2", 0)));
    log.timings.v2_lamp0_no_neon_bake = seconds(t0);
  } finally {
    await opened.close();
  }

  // ---- Pass C: 1920x1080 film, left-wall view without stand-ins (Point 3c / Point 5) ----
  console.log("[C] Opening 1920x1080 film (left-wall view without stand-ins)...");
  t0 = now();
  opened = await openPage({
    width: 1920,
    height: 1080,
    tier: "film",
    seed: 1987,
    query: { preset: "hand.before-draw" },
    timeoutMs: 180000,
  });
  try {
    const { page } = opened;
    await page.evaluate(async () => {
      const t = await window.vrPoker.makeTake({ preset: "hand.before-draw", seed: 1987 });
      await window.vrPoker.loadTake(t.text);
    });
    await page.evaluate(() => {
      window.vrPoker.setCamera([-0.15, 1.38, -0.42], [-1.25, 1.38, -0.42], 52);
    });
    // Hide men stand-ins
    await page.evaluate(() => {
      const scene = window.vrPokerWorld.lights.group.parent;
      const root = scene.children.find((c) => c.children && c.children.some((x) => x.name === "room.walls"));
      if (root) {
        for (const ch of root.children) {
          const n = ch.name.toLowerCase();
          if (!n.startsWith("room.") && !n.startsWith("table") && !n.startsWith("shop") && !n.startsWith("cards") && !n.startsWith("chips")) {
            ch.visible = false;
          }
        }
      }
      scene.traverse((o) => {
        const n = (o.name || "").toLowerCase();
        if (n === "sal" || n === "vince" || n === "donnie" || n.startsWith("sal.") || n.startsWith("vince.") || n.startsWith("donnie.")) {
          o.visible = false;
        }
      });
    });
    t0 = now();
    savePng("left_wall_no_standins.png", await page.evaluate(() => window.vrPoker.still("room.v1", 0)));
    log.timings.left_wall_no_standins = seconds(t0);

    // Also without Pass 8 calendar AO on left-wall view
    await page.evaluate(() => {
      const scene = window.vrPokerWorld.lights.group.parent;
      scene.traverse((o) => {
        if (o.name === "room.walls" && o.isMesh && o.material?.uniforms?.uCalContact) {
          o.material.uniforms.uCalContact.value.set(999, 999, 0.001, 0.001);
        }
      });
    });
    t0 = now();
    savePng("left_wall_no_standins_no_cal_ao.png", await page.evaluate(() => window.vrPoker.still("room.v1", 0)));
    log.timings.left_wall_no_standins_no_cal_ao = seconds(t0);
  } finally {
    await opened.close();
  }

  writeFileSync(join(OUT_DIR, "capture_log.json"), JSON.stringify(log, null, 2) + "\n");
  console.log("Done! Wrote capture_log.json");
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
