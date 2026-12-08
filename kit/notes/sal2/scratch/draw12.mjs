// SCRATCH for B3714 (4): the collar's place 2 (its upper side beside the jaw) and the wing's standing faces, Lum from the page's still at ticks 0, 58, 124 from the collar file's camera.
//   node draw12.mjs <out dir> [tiers]
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { launch } from "/home/user/workspace/vr/tools/lib/browser.mjs";
const ROOT = "/home/user/workspace/vr";
const out = process.argv[2];
const tiers = (process.argv[3] ?? "rough,film").split(",");
const port = 4196;
const vite = spawn("./node_modules/.bin/vite", ["--port", String(port), "--strictPort", "--host", "127.0.0.1"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone */ } };
process.on("exit", stop);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const base = `http://127.0.0.1:${port}/`;
let up = false;
for (let i = 0; i < 240 && !up; i++) { try { up = (await fetch(base)).ok; } catch { /* not yet */ } if (!up) await wait(250); }
if (!up) { console.error("vite did not come up"); process.exit(1); }
const W = 1024, H = 768;
const EYE = [0, 1.25, 0.90], AIM = [0.04, 1.01, -0.58], FOV = 18;
const TICKS = (process.env.TICKS ?? "0,58,124").split(",").map(Number);
fs.mkdirSync(out, { recursive: true });
const save = (name, url) => fs.writeFileSync(path.join(out, name), Buffer.from(url.split(",")[1], "base64"));
for (const tier of tiers) {
  const { browser, page, consoleLines } = await launch({ width: W, height: H });
  let patched = 0;
  await page.route("**/src/capture/api.ts*", async (route) => {
    const got = await route.fetch();
    let text = await got.text();
    const a = "gameScene = now.scene;";
    if (text.includes(a)) { text = text.replace(a, a + " window.__gs = now.scene; window.__THREE = THREE; window.__rr = renderer;"); patched++; }
    await route.fulfill({ response: got, body: text });
  });
  const t0 = Date.now();
  await page.goto(`${base}?mode=capture&tier=${tier}&w=${W}&h=${H}&seed=1987&preset=night.later&line=D2.10&captions=0`);
  await page.waitForFunction(() => window.vrPoker, null, { timeout: 300000 });
  await page.evaluate(async () => { await window.vrPoker.ready; });
  console.log(`${tier} ready ${((Date.now() - t0) / 1000).toFixed(1)} s; patched ${patched}`);
  await page.evaluate(() => { window.vrPoker.still("eyes"); });
  let at = 0;
  for (const tick of TICKS) {
    const got = await page.evaluate(({ by, eye, aim, fov, tier }) => {
      const v = window.vrPoker, T = window.__THREE, renderer = window.__rr, s = window.__gs;
      if (by > 0) v.step(by);
      v.setCamera(eye, aim, fov);
      const shots = {};
      shots.still = v.still("eyes");
      const name = tier === "film" ? "sal_shirt" : "sal_body";
      const all = []; s.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) all.push(o); });
      const basic = (mat, extra) => new T.MeshBasicMaterial({ side: mat.side, transparent: false, depthWrite: true, toneMapped: false, fog: false, ...extra });
      const kept = all.map((m) => m.material);
      let found = 0;
      for (const m of all) {
        const one = (mat) => {
          if (m.isMesh && m.name === name) {
            found++;
            const hasCol = !!m.geometry.getAttribute("color");
            const x = basic(mat, { vertexColors: hasCol, color: 0xffffff });
            x.onBeforeCompile = (sh) => {
              sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vBind;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvBind = position;");
              sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vBind;").replace("#include <dithering_fragment>", `#include <dithering_fragment>
                vec3 nb = normalize(cross(dFdx(vBind), dFdy(vBind)));
                bool level = abs(nb.y) >= 0.70710678;
                bool cream = true;
                #ifdef USE_COLOR
                  cream = vColor.r > 0.55 && vColor.g > 0.4;
                #endif
                bool wing = vBind.y >= 0.94 && vBind.y <= 1.078 && vBind.z >= 0.078 && abs(vBind.x) <= 0.115;
                vec3 oc = vec3(0.3);
                if (cream) oc = level ? (vBind.y >= 1.05 ? vec3(1.0, 0.0, 0.0) : vec3(1.0, 1.0, 0.0)) : (wing ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 1.0));
                gl_FragColor = vec4(oc, 1.0);`);
            };
            x.customProgramCacheKey = () => "place2" + hasCol;
            return x;
          }
          const x = basic(mat, { color: 0x000000 }); if (!m.isMesh || (mat.transparent && mat.opacity < 0.5)) x.visible = false; return x;
        };
        m.material = Array.isArray(m.material) ? m.material.map(one) : one(m.material);
      }
      const bg = s.scene.background, fogWas = s.scene.fog; s.scene.background = new T.Color(0, 0, 0); s.scene.fog = null;
      renderer.setRenderTarget(null); renderer.autoClear = true; renderer.render(s.scene, s.camera);
      shots.id = renderer.domElement.toDataURL("image/png");
      s.scene.background = bg; s.scene.fog = fogWas;
      all.forEach((m, j) => { m.material = kept[j]; });
      return { shots, found, tick: v.state().tick };
    }, { by: tick - at, eye: EYE, aim: AIM, fov: FOV, tier });
    at = tick;
    for (const [k, url] of Object.entries(got.shots)) save(`${tier}.t${tick}.${k}.png`, url);
    console.log(`${tier}: tick ${got.tick} (asked ${tick}); cream mesh slots ${got.found}`);
  }
  for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
  await browser.close();
  await wait(10000);
}
stop();
process.exit(0);
