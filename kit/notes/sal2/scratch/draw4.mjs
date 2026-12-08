// B3387 (3) SCRATCH: three forms at tick 124 of the collar row's take, each drawn the same way (the page's own
// renderer, one plain render of the scene after the change): as it stands; the shoulders taking SHARE of the head's
// yaw; the collar's rim lowered LOWER_MM. Views: the row's camera ("close") and the seat's.
//   node draw3.mjs <out dir> [tiers]
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { launch } from "/home/user/workspace/vr/tools/lib/browser.mjs";
const ROOT = "/home/user/workspace/vr";
const out = process.argv[2];
const tiers = (process.argv[3] ?? "rough,film").split(",");
const port = 4197;
const vite = spawn("./node_modules/.bin/vite", ["--port", String(port), "--strictPort", "--host", "127.0.0.1"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone */ } };
process.on("exit", stop);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const base = `http://127.0.0.1:${port}/`;
let up = false;
for (let i = 0; i < 240 && !up; i++) { try { up = (await fetch(base)).ok; } catch { /* not yet */ } if (!up) await wait(250); }
if (!up) { console.error("vite did not come up"); process.exit(1); }
const W = +(process.env.W ?? 1024), H = +(process.env.H ?? 768);
const EYE = [0, 1.25, 0.90], AIM = [0.04, 1.01, -0.58], FOV = 18;
const SHARE = +(process.env.SHARE ?? 0.25), RAISE_MM = +(process.env.RAISE_MM ?? 60), KEEP = +(process.env.KEEP ?? 0.25), RMAX = +(process.env.RMAX ?? 0.13), TICK = +(process.env.TICK ?? 124);
fs.mkdirSync(out, { recursive: true });
const save = (name, url) => fs.writeFileSync(path.join(out, name), Buffer.from(url.split(",")[1], "base64"));
for (const tier of tiers) {
  const { browser, page, consoleLines } = await launch({ width: W, height: H });
  let patched = 0;
  await page.route("**/src/capture/api.ts*", async (route) => {
    const got = await route.fetch();
    let text = await got.text();
    const a = "gameScene = now.scene;";
    if (text.includes(a)) { text = text.replace(a, a + " window.__gs = now.scene; window.__gm = now.men; window.__THREE = THREE; window.__rr = renderer;"); patched++; }
    await route.fulfill({ response: got, body: text });
  });
  const t0 = Date.now();
  await page.goto(`${base}?mode=capture&tier=${tier}&w=${W}&h=${H}&seed=1987&preset=night.later&line=D2.10&captions=0`);
  await page.waitForFunction(() => window.vrPoker, null, { timeout: 300000 });
  await page.evaluate(async (tier) => { await window.vrPoker.ready; window.__tier = tier; }, tier);
  console.log(`${tier} ready ${((Date.now() - t0) / 1000).toFixed(1)} s; patched ${patched}`);
  // rest first: the head's turn at tick 0, to read its yaw at the tick
  const said = await page.evaluate(({ tick, tier }) => {
    const v = window.vrPoker, T = window.__THREE;
    let root = null; window.__gs.scene.traverse((o) => { if (!root && (o.name === "sal.built" || o.name === "sal_skeleton")) root = o; });
    const bone = (nm) => { let b = null; root.traverse((o) => { if (!b && o.isBone && o.name.toLowerCase() === nm) b = o; }); return b; };
    const S = (window.__s3 = { root, chest: bone("chest"), neck: bone("neck"), head: bone("head") });
    v.still("eyes");
    S.rest = S.head.getWorldQuaternion(new T.Quaternion()).invert();
    v.step(tick);
    v.still("eyes");
    let cloth = null; root.traverse((o) => { if (!cloth && o.isMesh && o.name === (tier === "rough" ? "sal_body" : "sal_shirt")) cloth = o; });
    S.cloth = cloth; S.stood = new Float32Array(cloth.geometry.getAttribute("position").array);
    const yaw = new T.Euler().setFromQuaternion(S.head.getWorldQuaternion(new T.Quaternion()).multiply(S.rest), "YXZ").y;
    S.yaw = yaw;
    return `tick ${v.state().tick}; head yaw from tick 0 ${(yaw * 180 / Math.PI).toFixed(1)} deg; bones ${!!S.chest},${!!S.neck},${!!S.head}; cloth ${cloth && cloth.name} ${cloth && cloth.geometry.getAttribute("position").count} points; Sal ${JSON.stringify(v.state().men.Sal).slice(0, 160)}`;
  }, { tick: TICK, tier });
  console.log(`${tier}: ${said}`);
  for (const view of ["seat", "close"]) {
    const got = await page.evaluate(({ view, eye, aim, fov, share, mm, tier, keep, rmax }) => {
      const v = window.vrPoker, T = window.__THREE, S = window.__s3, renderer = window.__rr, s = window.__gs;
      if (view === "close") v.setCamera(eye, aim, fov);
      const page = v.still("eyes");
      const plain = () => { renderer.setRenderTarget(null); renderer.autoClear = true; renderer.render(s.scene, s.camera); return renderer.domElement.toDataURL("image/png"); };
      const stands = plain();
      // the stand-up form: the rim raised and drawn in to its inner edge
      const pos = S.cloth.geometry.getAttribute("position"), col = S.cloth.geometry.getAttribute("color");
      const c01 = (u) => Math.max(0, Math.min(1, u));
      const cream = (i) => tier === "film" || (col && col.getX(i) > 0.55 && col.getY(i) > 0.4);
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < pos.count; i++) { const y = S.stood[i * 3 + 1]; if (!cream(i) || y < 1.05 || y > 1.075) continue; const z = S.stood[i * 3 + 2]; lo = Math.min(lo, z); hi = Math.max(hi, z); }
      const z0 = (lo + hi) / 2, BINS = 48, inner = new Float32Array(BINS).fill(Infinity);
      const binOf = (x, z) => Math.min(BINS - 1, Math.floor(((Math.atan2(x, z - z0) + Math.PI) / (2 * Math.PI)) * BINS));
      for (let i = 0; i < pos.count; i++) { const x = S.stood[i * 3], y = S.stood[i * 3 + 1], z = S.stood[i * 3 + 2]; if (!cream(i) || y < 1.05 || y > 1.075) continue; const k = binOf(x, z); inner[k] = Math.min(inner[k], Math.hypot(x, z - z0)); }
      let moved = 0;
      const form = (on) => {
        moved = 0;
        for (let i = 0; i < pos.count; i++) {
          const x = S.stood[i * 3], y = S.stood[i * 3 + 1], z = S.stood[i * 3 + 2];
          const w = on && cream(i) ? c01((y - 1.03) / 0.02) * c01((Math.abs(x) - 0.02) / 0.03) * c01((rmax - Math.hypot(x, z - z0)) / 0.02) : 0;
          let nx = x, nz = z;
          if (w > 0 && keep < 1) { const r = Math.hypot(x, z - z0), rin = inner[binOf(x, z)]; if (Number.isFinite(rin) && r > rin) { const nr = rin + (r - rin) * (1 - (1 - keep) * w); nx = (x * nr) / r; nz = z0 + ((z - z0) * nr) / r; } }
          pos.setXYZ(i, nx, y + (mm / 1000) * w, nz); if (w > 0) moved++;
        }
        pos.needsUpdate = true;
      };
      form(true);
      const lowered = plain();
      const movedN = moved;
      form(false);
      // (a) the shoulders take a share of the head's yaw; the neck and head keep their world turn
      const q0 = S.chest.quaternion.clone(), n0 = S.neck.quaternion.clone();
      const R = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), S.yaw * share);
      const neckWorld = S.neck.getWorldQuaternion(new T.Quaternion());
      const chestWorld = S.chest.getWorldQuaternion(new T.Quaternion());
      const parentWorld = S.chest.parent.getWorldQuaternion(new T.Quaternion());
      S.chest.quaternion.copy(parentWorld.clone().invert().multiply(R.clone().multiply(chestWorld)));
      S.root.updateMatrixWorld(true);
      S.neck.quaternion.copy(S.neck.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(neckWorld));
      S.root.updateMatrixWorld(true);
      const e = (b) => (new T.Euler().setFromQuaternion(b.getWorldQuaternion(new T.Quaternion()), "YXZ").y * 180 / Math.PI).toFixed(1);
      const turns = `world yaw chest ${e(S.chest)} neck ${e(S.neck)} head ${e(S.head)}`;
      form(true);
      const shoulders = plain();
      form(false);
      S.chest.quaternion.copy(q0); S.neck.quaternion.copy(n0); S.root.updateMatrixWorld(true);
      const again = plain();
      return { page, stands, lowered, shoulders, again, moved: movedN, turns, z0 };
    }, { view, eye: EYE, aim: AIM, fov: FOV, share: SHARE, mm: RAISE_MM, tier, keep: KEEP, rmax: RMAX });
    save(`${tier}.${view}.page.png`, got.page);
    save(`${tier}.${view}.stands.png`, got.stands);
    save(`${tier}.${view}.raised.png`, got.lowered);
    save(`${tier}.${view}.both.png`, got.shoulders);
    save(`${tier}.${view}.again.png`, got.again);
    console.log(`${tier} ${view}: raised ${RAISE_MM} mm keep ${KEEP} reach ${RMAX} z0 ${got.z0.toFixed(3)} moves ${got.moved} points; shoulders share ${SHARE}: ${got.turns}`);
  }
  for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
  await browser.close();
}
stop();
process.exit(0);
