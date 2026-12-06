#!/usr/bin/env node
// Which shapes of the three men's heads the lamp's shadow pass draws at one frame from the seat, and why not
// (the lead's B527 (3), Dec 5, 2026). Nothing is changed by it.
//   node pipeline/look/bench/men_heads/shadowbox.mjs --tier rough|film [--frame 33] [--preset hand.before-draw]
// The page draws the frame (view room.v1); then, for every mesh under each man's head mount and every mesh of his
// body, the four things three's shadow pass asks of a shape are read as they stand (WebGLShadowMap.renderObject):
//   visible (itself and every parent), layers against the shadow camera's, castShadow, and
//   frustumCulled with the renderer's own test: lamp.shadow._frustum.intersectsObject(mesh), the frustum the
//   shadow pass built on that frame from the lamp's shadow camera.
// Beside them, measured from the lamp: how far off the lamp's own axis the middle of the shape's bounding ball
// stands (degrees), the ball's own half-width as the lamp sees it (degrees), and the shadow camera's half angle
// (its fov / 2; its corners reach further). "drawnInShadowPass" is the four together.
// Written to out/work/men_heads/shadowbox_<tier>.json with a record naming the commit.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { args, openPage, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const frame = Number(a.flag("frame", "33"));
const preset = a.flag("preset", "hand.before-draw");
const outDir = join(root, "out", "work", "men_heads");
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const commitAtStart = fullCommit();
const { page, close } = await openPage({ width: 320, height: 180, tier, seed: cfg.seed, query: { preset } });
let code = 0;
try {
  const take = await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
    return { sha256: t.sha256 };
  }, { preset, seed: cfg.seed });
  const started = now();
  const read = await page.evaluate(({ frame }) => {
    const v = window.vrPoker;
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    v.still("room.v1", frame);
    scene.updateMatrixWorld(true);
    const lamp = scene.getObjectByName("world.light.lamp");
    const cam = lamp.shadow.camera;
    const V3 = scene.position.constructor;
    const lampAt = new V3().setFromMatrixPosition(lamp.matrixWorld);
    const axis = new V3().setFromMatrixPosition(lamp.target.matrixWorld).sub(lampAt).normalize();
    const deg = (r) => (r * 180) / Math.PI;
    const r1 = (n) => Math.round(n * 10) / 10;
    const r3 = (n) => Math.round(n * 1000) / 1000;
    const seenUp = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
    const under = (o, top) => { for (let x = o; x; x = x.parent) if (x === top) return true; return false; };
    const row = (m) => {
      const ball = (m.boundingSphere ?? (m.geometry.boundingSphere ?? (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere))).clone();
      ball.applyMatrix4(m.matrixWorld);
      const to = ball.center.clone().sub(lampAt);
      const far = to.length();
      const inBox = lamp.shadow._frustum.intersectsObject(m);
      const layers = m.layers.test(cam.layers);
      const seen = seenUp(m);
      return {
        mesh: m.name, skinned: m.isSkinnedMesh === true, triangles: Math.round((m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3),
        visible: seen, layers, castShadow: m.castShadow, frustumCulled: m.frustumCulled, inTheShadowCamerasBox: inBox,
        drawnInShadowPass: seen && layers && m.castShadow && (!m.frustumCulled || inBox),
        ballMiddle: [r3(ball.center.x), r3(ball.center.y), r3(ball.center.z)], ballRadiusM: r3(ball.radius),
        fromLampM: r3(far), offTheLampsAxisDegrees: r1(deg(Math.acos(Math.max(-1, Math.min(1, to.dot(axis) / far))))),
        ballHalfWidthDegrees: r1(deg(Math.asin(Math.min(1, ball.radius / far)))),
      };
    };
    const men = {};
    for (const [man, top] of [["sal", "sal.built"], ["vince", "vince.built"], ["donnie", "donnie.built"]]) {
      const mount = scene.getObjectByName(`${man}_head_mount`);
      let built = scene.getObjectByName(top);
      if (!built && mount) { built = mount; while (built.parent && built.parent !== scene && !/built|sal/i.test(built.name)) built = built.parent; }
      const head = [], body = [];
      if (built) built.traverse((o) => { if (o.isMesh) (mount && under(o, mount) ? head : body).push(row(o)); });
      const count = (l) => ({ shapes: l.length, cast: l.filter((x) => x.castShadow).length, inBox: l.filter((x) => x.inTheShadowCamerasBox).length, drawnInShadowPass: l.filter((x) => x.drawnInShadowPass).length });
      men[man] = { top: built ? built.name : null, mount: mount ? mount.name : null, head: count(head), body: count(body), headShapes: head, bodyShapes: body };
    }
    return {
      lamp: {
        at: [r3(lampAt.x), r3(lampAt.y), r3(lampAt.z)], axis: [r3(axis.x), r3(axis.y), r3(axis.z)], coneDegrees: r1(deg(lamp.angle)), shadowFocus: lamp.shadow.focus,
        shadowCamera: { fovDegrees: r1(cam.fov), halfDegrees: r1(cam.fov / 2), cornerHalfDegrees: r1(deg(Math.atan(Math.SQRT2 * Math.tan((cam.fov * Math.PI) / 360)))), aspect: cam.aspect, near: cam.near, far: cam.far, layersMask: cam.layers.mask },
        castShadow: lamp.castShadow, strength: r3(lamp.intensity),
      },
      men,
    };
  }, { frame });
  const out = { tier, preset, takeSha256: take.sha256, seed: cfg.seed, frame, view: "room.v1", ...read };
  const file = join(outDir, `shadowbox_${tier}.json`);
  writeFileSync(file, JSON.stringify(out, null, 1) + "\n");
  const commitAtEnd = fullCommit();
  writeRecord(file, { tool: "pipeline/look/bench/men_heads/shadowbox.mjs", tier, preset, frame, commit: commitAtStart, commitAtEnd, seconds: seconds(started) });
  console.log(`lamp at ${read.lamp.at} cone ${read.lamp.coneDegrees} focus ${read.lamp.shadowFocus} shadow camera half ${read.lamp.shadowCamera.halfDegrees} (corner ${read.lamp.shadowCamera.cornerHalfDegrees}) far ${read.lamp.shadowCamera.far}`);
  for (const [man, m] of Object.entries(read.men)) {
    console.log(`${man}: head ${JSON.stringify(m.head)} body ${JSON.stringify(m.body)}`);
    for (const s of m.headShapes) console.log(`   ${s.mesh.padEnd(34)} cast ${s.castShadow} culled ${s.frustumCulled} inBox ${s.inTheShadowCamerasBox} off ${s.offTheLampsAxisDegrees} +- ${s.ballHalfWidthDegrees} deg, ${s.fromLampM} m`);
  }
  console.log(relative(root, file));
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await close();
}
process.exit(code);
