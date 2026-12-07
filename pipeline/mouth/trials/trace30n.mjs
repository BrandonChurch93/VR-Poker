#!/usr/bin/env node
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
  left34: { from: along(turned(MEN.facing, 40), dSeat), aim: MEN.mouth, fov: zoom(6) },
  right34: { from: along(turned(MEN.facing, -40), dSeat), aim: MEN.mouth, fov: zoom(6) },
  right34Near: { from: along(turned(MEN.facing, -40), 0.6), aim: MEN.mouth, fov: zoom((6 * 0.6) / dSeat) },
  left34Wide: { from: along(turned(MEN.facing, 40), 0.6), aim: MEN.mouth, fov: zoom((3 * 0.6) / dSeat) },
};
// faceFront, faceLeft34, faceRight34 (B2139 (4)): the 13.3 degree views laid by the man's own face and not by his seat's facing, for a man whose head stands turned
// on his seat (Vince over merge 31: the view named front stands 35.8 degrees to his left, left34 78.5, right34 9.2 to his right; viewang.py). --faceTurn <deg> is how
// far his face stands turned from MEN.facing, --faceAim x,y,z the middle of his upper teeth in the room; the eye stands dSeat from the aim, level with it.
const FACE_TURN = Number(flag("faceTurn", "0")), FACE_AIM = flag("faceAim") ? flag("faceAim").split(",").map(Number) : MEN.mouth;
const fromFace = (deg) => { const d = turned(MEN.facing, FACE_TURN + deg); return [FACE_AIM[0] + d[0] * dSeat, FACE_AIM[1], FACE_AIM[2] + d[2] * dSeat]; };
Object.assign(CAMS, { faceFront: { from: fromFace(0), aim: FACE_AIM, fov: zoom(6) }, faceLeft34: { from: fromFace(40), aim: FACE_AIM, fov: zoom(6) }, faceRight34: { from: fromFace(-40), aim: FACE_AIM, fov: zoom(6) } });
// faceLeft34Near, faceRight34Near: the same two three-quarter views from 0.6 m, the same size in the picture, for a man with a neighbour's head in the far views' line
// whose mouth does not stand at MEN.mouth (Sal: his upper teeth's middle stands 0.214 m toward the table from it, so left34Near and right34Near cut his mouth at the
// picture's edge and stand 54 degrees to the side). Not 6x: the eye is 0.6 m from the aim.
const fromFaceNear = (deg) => { const d = turned(MEN.facing, FACE_TURN + deg); return [FACE_AIM[0] + d[0] * 0.6, FACE_AIM[1], FACE_AIM[2] + d[2] * 0.6]; };
Object.assign(CAMS, { faceLeft34Near: { from: fromFaceNear(40), aim: FACE_AIM, fov: zoom((6 * 0.6) / dSeat) }, faceRight34Near: { from: fromFaceNear(-40), aim: FACE_AIM, fov: zoom((6 * 0.6) / dSeat) } });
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
    const got = await page.evaluate(({ man, cam, look, NPTS, SIZE }) => {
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
      const mesh = found[0]; const cam3 = g.camera; cam3.updateMatrixWorld(true); mesh.updateWorldMatrix(true, false);
      const V = mesh.position.clone(); const xy = [];
      for (let i = 0; i < NPTS; i++) { mesh.getVertexPosition(i, V); V.applyMatrix4(mesh.matrixWorld); const wx = V.x, wy = V.y, wz = V.z; V.project(cam3); xy.push((V.x + 1) / 2 * SIZE, (1 - V.y) / 2 * SIZE, V.z, wx, wy, wz); }
      const other = {};
      g.scene.traverse((o) => { if (o.isMesh && (o.name === "mouth_probe" || (o.parent && o.parent.name === "mouth_probe"))) { o.updateWorldMatrix(true, false); const n = o.geometry.attributes.position.count; const a = []; for (let i = 0; i < n; i++) { o.getVertexPosition(i, V); V.applyMatrix4(o.matrixWorld).project(cam3); a.push((V.x + 1) / 2 * SIZE, (1 - V.y) / 2 * SIZE, V.z); } other.probe = { xy: a, index: Array.from(o.geometry.index.array), side: o.material.side, depthTest: o.material.depthTest, name: o.name, near: cam3.near, far: cam3.far }; } });
      return { url, xy, other, index: Array.from(mesh.geometry.index.array), meshes: found.map((o) => o.name), skinned: Boolean(mesh.isSkinnedMesh), side: mesh.material.side, camPos: cam3.getWorldPosition(V.clone()).toArray() };
    }, { man: MAN, cam, look: SEAT_EYE, NPTS, SIZE });
    const base = `${OUT}/${MAN.toLowerCase()}_${tier}_${view}_${AS}`;
    writeFileSync(base + ".png", pngOf(got.url)); delete got.url;
    writeFileSync(base + ".json", JSON.stringify(got));
    console.log(base, got.error || `${got.xy.length / 6} points, meshes ${got.meshes}, skinned ${got.skinned}, side ${got.side}`);
  }
} finally { await close(); }
