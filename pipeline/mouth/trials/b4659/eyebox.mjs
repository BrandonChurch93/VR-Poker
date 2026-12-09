#!/usr/bin/env node
// eyebox.mjs --out <dir> --heads name=file.glb,name=file.glb : the lead's B4659: the view of tests/scene.sal.eyewhite-film.browser.test.ts (Sal, film, preset
// night.first, dart 0, tick 0, the eye at [0, 1.25, 0.898] aimed at the middle of his two eyeballs, 13.3 degrees, 960 by 540, the middle 480 by 270 read) drawn
// by the mouth's own draw tool (tools/lib/page.mjs: the built site, not the test's dev server) with each head file named served in the place of Sal's film head.
// For each head: the crop with the lamp on, a parts picture of the same crop, the crop with the lamp out (room.lamp.on false, level 0, as the test), and the
// test's own numbers reckoned by the test's own lines. The parts picture paints, flat and unlit: the head's draw by its _PART (0 the skin blue; 1 the upper row
// red; 2 the lower row green; 3 the tongue yellow; 4 the gum magenta; 5 the lining white), the two eyeballs cyan, every other mesh of the page black.
// It needs the scratch head.ts of the mouth's scratch tree (the page's head meshes in globalThis.__hm). Run from the scratch tree's pipeline/mouth/.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage } from "../../tools/lib/page.mjs";
const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const OUT = resolve(flag("out")); mkdirSync(OUT, { recursive: true });
const HEADS = flag("heads").split(",").map((x) => x.split("="));
const pngOf = (dataUrl) => Buffer.from(dataUrl.split(",")[1], "base64");
const W = 960, H = 540, CROP_W = 480, CROP_H = 270;
const { page, close } = await openPage({ width: W, height: H, tier: "film", query: { preset: "night.first", dart: "0" } });
try {
  for (const [name, file] of HEADS) {
    const body = readFileSync(resolve(file));
    await page.unroute("**/sal-head.film.glb*").catch(() => {});
    await page.route("**/sal-head.film.glb*", (route) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body }));
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
    await page.evaluate(() => window.vrPoker.ready);
    const res = await page.evaluate(({ w, h, cropW, cropH }) => {
      const v = window.vrPoker;
      v.setFormat(w, h); v.still("room.v1", 0); const T = globalThis.__THREE;
      let root = [...globalThis.__hm][0]; while (root.parent) root = root.parent;
      const mount = root.getObjectByName("sal_head_mount"); root.updateMatrixWorld(true);
      const ballL = mount.getObjectByName("eyeball_L"), ballR = mount.getObjectByName("eyeball_R");
      const posL = ballL.getWorldPosition(new T.Vector3()), posR = ballR.getWorldPosition(new T.Vector3());
      const mid = posL.clone().add(posR).multiplyScalar(0.5);
      v.setCamera([0, 1.25, 0.898], [mid.x, mid.y, mid.z], 13.3); v.still("room.v1", 0);
      const crop = () => {
        const canvas = document.querySelector("canvas"); const c2 = document.createElement("canvas"); c2.width = cropW; c2.height = cropH; const g2 = c2.getContext("2d");
        const sx = Math.max(0, Math.min(w - cropW, Math.round(w / 2 - cropW / 2))), sy = Math.max(0, Math.min(h - cropH, Math.round(h / 2 - cropH / 2)));
        g2.drawImage(canvas, sx, sy, cropW, cropH, 0, 0, cropW, cropH); return { px: g2.getImageData(0, 0, cropW, cropH).data, url: c2.toDataURL("image/png") };
      };
      const boxes = [{ x0: 94, x1: 178, y0: 136, y1: 166 }, { x0: 305, x1: 382, y0: 135, y1: 165 }];
      const lit = crop(); const px = lit.px; const rs = [], gs = [], bs = [], lums = [], sats = []; let over235 = 0;
      for (const b of boxes) for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) {
        const i = (y * cropW + x) * 4; const r = px[i], g = px[i + 1], bl = px[i + 2]; const lum = 0.2126 * r + 0.7152 * g + 0.0722 * bl;
        const mx = Math.max(r, g, bl), mn = Math.min(r, g, bl); const sat = mx > 0 ? (mx - mn) / mx : 0;
        if (lum > 110 && sat < 0.40 && lum < 235) { rs.push(r); gs.push(g); bs.push(bl); lums.push(lum); sats.push(sat); }
        if (r > 235 && sat < 0.40 && lum > 150) over235++;
      }
      const mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0); const n = rs.length; const lumMean = mean(lums);
      lums.sort((a, b) => a - b); const lumP99 = lums.length ? lums[Math.min(lums.length - 1, Math.floor(lums.length * 0.99))] : 0;
      // the parts picture
      const PAL = [[0, 0, 1], [1, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 1], [1, 1, 1]]; const was = []; const names = {};
      root.traverse((o) => {
        if (!o.isMesh) return; let under = false; for (let q = o; q; q = q.parent) if (q === mount) under = true;
        const part = o.geometry.getAttribute("_part"); let m;
        if (under && part) {
          const col = new Float32Array(part.count * 3); for (let i = 0; i < part.count; i++) col.set(PAL[Math.round(part.getX(i))] || [0, 0, 0], i * 3);
          was.push([o, o.material, o.geometry.getAttribute("color"), true]); o.geometry.setAttribute("color", new T.BufferAttribute(col, 3));
          m = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false, side: Array.isArray(o.material) ? o.material[0].side : o.material.side });
        } else {
          let ball = false; for (let q = o; q; q = q.parent) if (q === ballL || q === ballR) ball = true;
          was.push([o, o.material, null, false]);
          m = new T.MeshBasicMaterial({ color: ball ? 0x00ffff : 0x000000, toneMapped: false, fog: false, side: Array.isArray(o.material) ? o.material[0].side : o.material.side });
          if (under) names[o.name || o.parent?.name || "?"] = ball ? "eyeball" : "black";
        }
        o.material = m;
      });
      v.still("room.v1", 0); const parts = crop();
      for (const [o, m, c, own] of was) { o.material.dispose(); o.material = m; if (own) { if (c) o.geometry.setAttribute("color", c); else o.geometry.deleteAttribute("color"); } }
      v.still("room.v1", 0); const again = crop(); let back = 0; for (let i = 0; i < px.length; i++) if (px[i] !== again.px[i]) back++;
      const st = v.state(); st.room.lamp.on = false; st.room.lamp.level = 0; v.still("room.v1", 0);
      const dark = crop(); let lampOutMax = 0, at = null;
      for (const b of boxes) for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) {
        const i = (y * cropW + x) * 4; const lum = 0.2126 * dark.px[i] + 0.7152 * dark.px[i + 1] + 0.0722 * dark.px[i + 2]; if (lum > lampOutMax) { lampOutMax = lum; at = [x, y]; }
      }
      return { numbers: { n, r: Number(mean(rs).toFixed(1)), g: Number(mean(gs).toFixed(1)), b: Number(mean(bs).toFixed(1)), lum: Number(lumMean.toFixed(1)), lumP99: Number(lumP99.toFixed(1)), sat: Number(mean(sats).toFixed(3)), specOver235: over235, lampOutMax: Number(lampOutMax.toFixed(1)) },
        lampOutMaxAt: at, eyesMiddle: [mid.x, mid.y, mid.z], meshesPainted: was.length, underTheMount: names, bytesOfTheLitCropThatDifferAfterTheMaterialsWerePutBack: back, lit: lit.url, parts: parts.url, dark: dark.url };
    }, { w: W, h: H, cropW: CROP_W, cropH: CROP_H });
    for (const k of ["lit", "parts", "dark"]) { writeFileSync(`${OUT}/${name}.${k}.png`, pngOf(res[k])); delete res[k]; }
    writeFileSync(`${OUT}/${name}.json`, JSON.stringify(res, null, 1)); console.log(name, JSON.stringify(res));
  }
} finally { await close(); }
