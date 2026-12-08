#!/usr/bin/env node
// mat30.mjs (from trace.mjs): reads the material of the served head's draw as the game runs it and draws the still again with every alpha step of that material off.
// trace.mjs: draws one still as proof.mjs does with --serve and writes beside it where every point of the served head's draw
// falls in the picture (px x, px y, depth in ndc) and the draw's index list, read from the page's own scene and camera.
// Needs a scratch tree whose src/capture/api.ts keeps the game's scene on window.__g (one line, for the measure only).
//   node /tmp/mi/trace.mjs --man Vince --tier rough --view frontNear --serve baked.glb --points N --out DIR --as name [--body f] [--from x,y,z]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "/tmp/wtg30/tools/lib/page.mjs";
const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const MAN = flag("man", "Vince"), tier = flag("tier", "rough"), VIEWS = flag("view", "frontNear").split(","), SERVE = flag("serve"), AS = flag("as", "trace");
const OUT = resolve(flag("out")), SIZE = 1080, NPTS = Number(flag("points")), BODY = flag("body");
mkdirSync(OUT, { recursive: true });
const SEAT_EYE = [0, 1.25, 0.898];
const MEN = { Sal: { mouth: [0, 1.20, -0.859], facing: [0, 0, 1] }, Vince: { mouth: [-0.859, 1.23, 0], facing: [1, 0, 0] }, Donnie: { mouth: [0.859, 1.23, 0], facing: [-1, 0, 0] } }[MAN];
const seatFov = 70;
const zoom = (times) => (2 * Math.atan(Math.tan((seatFov * Math.PI) / 360) / times) * 180) / Math.PI;
const turned = ([x, y, z], deg) => { const a = (deg * Math.PI) / 180; return [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)]; };
const along = (dir, d) => [MEN.mouth[0] + dir[0] * d, MEN.mouth[1], MEN.mouth[2] + dir[2] * d];
const dSeat = Math.hypot(SEAT_EYE[0] - MEN.mouth[0], SEAT_EYE[2] - MEN.mouth[2]);
const CAMS = {
  front: { from: along(MEN.facing, dSeat), aim: MEN.mouth, fov: zoom(6) },
  frontNear: { from: along(MEN.facing, 0.6), aim: MEN.mouth, fov: zoom((6 * 0.6) / dSeat) },
  seat: { from: SEAT_EYE, aim: MEN.mouth, fov: zoom(3) },
  seat6: { from: SEAT_EYE, aim: MEN.mouth, fov: zoom(6) },
  seatB: { from: [0.02, 1.25, 0.898], aim: MEN.mouth, fov: zoom(3) },
  seatD: { from: [-0.02, 1.25, 0.898], aim: MEN.mouth, fov: zoom(3) },
  seatC: { from: [0, 1.27, 0.898], aim: MEN.mouth, fov: zoom(3) },
  right34Near: { from: along(turned(MEN.facing, -40), 0.6), aim: MEN.mouth, fov: zoom((6 * 0.6) / dSeat) },
  left34Wide: { from: along(turned(MEN.facing, 40), 0.6), aim: MEN.mouth, fov: zoom((3 * 0.6) / dSeat) },
};
const { page, close } = await openPage({ width: SIZE, height: SIZE, tier, seed: 1987, query: { preset: "night.open" } });
try {
  const body = readFileSync(resolve(SERVE));
  await page.route(`**/${MAN.toLowerCase()}-head.${tier}.glb*`, (route) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body }));
  if (BODY) { const b = readFileSync(resolve(BODY)); await page.route(`**/${MAN.toLowerCase()}-body.${tier}.glb*`, (route) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body: b })); }
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.evaluate(() => window.vrPoker.step(60));
  for (const view of VIEWS) {
    const cam = CAMS[view];
    const got = await page.evaluate(({ man, cam, look, NPTS }) => {
      const w = window.vrPoker.state();
      w.tick = 1260; w.talk.speaking.length = 0;
      const m = w.men[man];
      m.lineId = null; m.lastLineId = null; m.lineSince = 0; m.lineUntil = 0; m.action = "idle"; m.actionSince = 0; m.actionUntil = 0; m.temper = 0; m.tells = [];
      m.lookPoint = look; m.lookFromPoint = look; m.lookFromEyes = look; m.lookFromShoulders = look; m.lookFromStand = look; m.lookSince = 1080;
      window.vrPoker.setCamera(cam.from, cam.aim, cam.fov);
      const url = window.vrPoker.still("eyes");
      const g = window.__g; if (!g) return { url, error: "no window.__g" };
      const found = [];
      g.scene.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.attributes.position && o.geometry.attributes.position.count === NPTS) found.push(o); });
      if (!found.length) return { url, error: "no mesh of " + NPTS + " points" };
      const read = (mt) => ({ name: mt.name, type: mt.type, transparent: mt.transparent, opacity: mt.opacity, alphaTest: mt.alphaTest, alphaToCoverage: mt.alphaToCoverage, alphaHash: mt.alphaHash, alphaMap: Boolean(mt.alphaMap), side: mt.side, depthWrite: mt.depthWrite, depthTest: mt.depthTest, vertexColors: mt.vertexColors, blending: mt.blending, premultipliedAlpha: mt.premultipliedAlpha, colorWrite: mt.colorWrite, polygonOffset: mt.polygonOffset, dithering: mt.dithering });
      const before = found.map((o) => read(o.material));
      let samples = null; try { const gl = g.renderer.getContext(); samples = gl.getParameter(gl.SAMPLES); } catch (e) { samples = String(e); }
      for (const o of found) { const mt = o.material; mt.transparent = false; mt.opacity = 1; mt.alphaTest = 0; mt.alphaToCoverage = false; mt.alphaHash = false; mt.alphaMap = null; mt.needsUpdate = true; }
      const url2 = window.vrPoker.still("eyes");
      return { url, url2, before, after: found.map((o) => read(o.material)), samples, meshes: found.map((o) => o.name), keys: Object.keys(g) };
    }, { man: MAN, cam, look: SEAT_EYE, NPTS });
    const base = `${OUT}/${MAN.toLowerCase()}_${tier}_${view}_${AS}`;
    writeFileSync(base + ".png", pngOf(got.url)); delete got.url;
    if (got.url2) { writeFileSync(base + "_noalpha.png", pngOf(got.url2)); delete got.url2; }
    writeFileSync(base + ".mat.json", JSON.stringify(got));
    console.log(base, got.error || JSON.stringify(got.before));
  }
} finally { await close(); }
