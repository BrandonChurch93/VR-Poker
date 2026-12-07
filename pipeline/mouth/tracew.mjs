#!/usr/bin/env node
// tracew.mjs: one still drawn as proof.mjs draws it with --serve (preset night.open, seed 1987, step 60, tick 1260, the man idle and
// looking at the seat), and beside it the world place of every point of every draw that has a point within --near metres (0.3) of the
// man's mouth, with its index list, its material's name and side, and the names above it; and the man's state in the world at that still. The scene's root is read by a hook laid on
// src/world/lights.ts as the page loads (for the measure only; nothing of the game is changed on disk).
//   node pipeline/mouth/tracew.mjs --man Sal --tier rough --view seatB --serve baked.glb --out DIR --as name
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "node:child_process";
import { pngOf } from "../../tools/lib/page.mjs";
import { launch } from "../../tools/lib/browser.mjs";
import { root } from "../../tools/lib/paths.mjs";
const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const MAN = flag("man", "Sal"), tier = flag("tier", "rough"), VIEWS = flag("view", "seatB").split(","), SERVE = flag("serve"), AS = flag("as", "trace"), NEAR = Number(flag("near", "0.3"));
const OUT = resolve(flag("out")), SIZE = 1080;
mkdirSync(OUT, { recursive: true });
const SEAT_EYE = [0, 1.25, 0.898];
const MEN = { Sal: { mouth: [0, 1.20, -0.859], facing: [0, 0, 1] }, Vince: { mouth: [-0.859, 1.23, 0], facing: [1, 0, 0] }, Donnie: { mouth: [0.859, 1.23, 0], facing: [-1, 0, 0] } }[MAN];
const seatFov = 70;
const zoom = (times) => (2 * Math.atan(Math.tan((seatFov * Math.PI) / 360) / times) * 180) / Math.PI;
const along = (dir, d) => [MEN.mouth[0] + dir[0] * d, MEN.mouth[1], MEN.mouth[2] + dir[2] * d];
const dSeat = Math.hypot(SEAT_EYE[0] - MEN.mouth[0], SEAT_EYE[2] - MEN.mouth[2]);
const CAMS = {
  front: { from: along(MEN.facing, dSeat), aim: MEN.mouth, fov: zoom(6) },
  seat: { from: SEAT_EYE, aim: MEN.mouth, fov: zoom(3) },
  seatB: { from: [0.02, 1.25, 0.898], aim: MEN.mouth, fov: zoom(3) },
  seatD: { from: [-0.02, 1.25, 0.898], aim: MEN.mouth, fov: zoom(3) },
  seatC: { from: [0, 1.27, 0.898], aim: MEN.mouth, fov: zoom(3) },
};
const PORT = Number(flag("port", "4397"));
const srv = spawn("npx", ["vite", "--port", String(PORT), "--strictPort", "--bypass-lock"], { cwd: root, stdio: "ignore", detached: true });
for (let i = 0; i < 120; i++) { try { await fetch(`http://127.0.0.1:${PORT}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
const { browser, page } = await launch({ width: SIZE, height: SIZE });
const close = async () => { await browser.close().catch(() => {}); try { process.kill(-srv.pid); } catch { /* gone */ } };
try {
  await page.route("**/src/world/lights.ts*", async (route) => {
    const resp = await route.fetch();
    const body = (await resp.text()).replace("while (rootObj.parent) rootObj = rootObj.parent;", "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;");
    if (!body.includes("__WORLD_ROOT")) throw new Error("src/world/lights.ts has no place for the hook");
    await route.fulfill({ response: resp, body });
  });
  const body = readFileSync(resolve(SERVE));
  await page.route(`**/${MAN.toLowerCase()}-head.${tier}.glb*`, (route) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body }));
  await page.goto(`http://127.0.0.1:${PORT}/?${new URLSearchParams({ mode: "capture", tier, w: String(SIZE), h: String(SIZE), preset: "night.open", seed: "1987" })}`, { waitUntil: "load" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.evaluate(() => window.vrPoker.step(60));
  for (const view of VIEWS) {
    const cam = CAMS[view];
    const got = await page.evaluate(({ man, cam, look, mouth, NEAR }) => {
      const w = window.vrPoker.state();
      w.tick = 1260; w.talk.speaking.length = 0;
      const m = w.men[man];
      m.lineId = null; m.lastLineId = null; m.lineSince = 0; m.lineUntil = 0; m.action = "idle"; m.actionSince = 0; m.actionUntil = 0; m.temper = 0; m.tells = [];
      m.lookPoint = look; m.lookFromPoint = look; m.lookFromEyes = look; m.lookFromShoulders = look; m.lookFromStand = look; m.lookSince = 1080;
      window.vrPoker.setCamera(cam.from, cam.aim, cam.fov);
      const url = window.vrPoker.still("eyes");
      const root = window.__WORLD_ROOT, T = window.__THREE_REF; if (!root) return { url, error: "no hook" };
      const V = new T.Vector3(); const draws = [];
      root.traverse((o) => {
        if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
        let vis = true; const above = []; for (let p = o; p; p = p.parent) { if (!p.visible) vis = false; if (p.name) above.push(p.name); }
        if (!vis) return;
        o.updateWorldMatrix(true, false);
        const n = o.geometry.attributes.position.count; const pts = new Array(n * 3); let near = false;
        for (let i = 0; i < n; i++) { o.getVertexPosition(i, V); V.applyMatrix4(o.matrixWorld); pts[i * 3] = V.x; pts[i * 3 + 1] = V.y; pts[i * 3 + 2] = V.z; if (!near && Math.hypot(V.x - mouth[0], V.y - mouth[1], V.z - mouth[2]) < NEAR) near = true; }
        if (!near) return;
        const mat = Array.isArray(o.material) ? o.material[0] : o.material;
        draws.push({ name: o.name, above, points: n, world: pts, index: o.geometry.index ? Array.from(o.geometry.index.array) : null, material: mat.name, side: mat.side, transparent: Boolean(mat.transparent), skinned: Boolean(o.isSkinnedMesh), order: o.renderOrder });
      });
      return { url, draws, tick: w.tick, man: JSON.parse(JSON.stringify(w.men[man])) };
    }, { man: MAN, cam, look: SEAT_EYE, mouth: MEN.mouth, NEAR });
    const base = `${OUT}/${MAN.toLowerCase()}_${tier}_${view}_${AS}`;
    writeFileSync(base + ".png", pngOf(got.url)); delete got.url;
    got.cam = cam; got.size = SIZE;
    writeFileSync(base + ".json", JSON.stringify(got));
    console.log(base, got.error || got.draws.map((d) => `${d.name}:${d.points}`).join(" "));
  }
} finally { await close(); }
