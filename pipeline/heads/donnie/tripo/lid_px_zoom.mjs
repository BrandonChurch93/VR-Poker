// lid_px_zoom.mjs: one px of the page's own frame of Donnie's look at his cards (the probe's frame: preset hand.whole, the seat, 1280x720,
// the number handed to setCamera), drawn again from the same place with the camera aimed down that px's own ray and the upright angle
// divided by --times (16), 1 sample a px: each px of the frame becomes --times by --times px, so what the page's own draw holds inside
// the px is seen. Two stills a px, written as png: as the page draws it, and with every draw in one flat colour by its kind (the balls
// green, Donnie's other draws red, all else blue; no light on them). It also says how many of the px's --times by --times places are
// green in the flat still. It counts nothing else and judges nothing. The place is the same, so nothing is seen from another side; the
// frame's edge px are stretched a little because the aim turns (the px lies off the frame's middle).
//   node lid_px_zoom.mjs --root CHECKOUT --px "784,474;632,476" --out DIR [--head FILE.glb] [--tier rough] [--fov 13.3] [--seed 2] [--times 16]
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { createServer } from "vite";
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const root = resolve(arg("root", ".")), out = resolve(arg("out", "px_zoom")), times = +arg("times", "16"), tier = arg("tier", "rough"), fov = +arg("fov", "13.3"), seed = +arg("seed", "2");
const px = arg("px", "784,474").split(";").map((s) => s.split(",").map(Number));
const headFile = arg("head", "") ? resolve(arg("head", "")) : null; let served = 0;
const headSha = createHash("sha256").update(readFileSync(headFile ?? resolve(root, `public/assets/men/donnie-head.${tier}.glb`))).digest("hex");
const width = 1280, height = 720;
const server = await createServer({ root, server: { port: 0, host: "127.0.0.1" }, logLevel: "silent" });
await server.listen();
const url = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch({ headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
try {
  const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
  await page.route("**/src/capture/api.ts*", async (route) => {
    const resp = await route.fetch(); let body = await resp.text(); const t = "sampler.render({";
    if (body.includes(t)) { body = body.replace(t, "(window.__lidProbe = { scene: g.scene, camera: g.camera, sampler, renderer }), sampler.render({"); body = body.replace("msaaSamples,\n", "msaaSamples: window.__lidProbe_overrideMsaa ?? msaaSamples,\n"); }
    await route.fulfill({ response: resp, body });
  });
  if (headFile) await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: readFileSync(headFile) }); });
  await page.goto(`${url}/?capture=1&tier=${encodeURIComponent(tier)}&preset=hand.whole&seed=${seed}`, { waitUntil: "load" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 60000 });
  await page.evaluate(() => window.vrPoker.ready);
  const state = await page.evaluate(({ fovDeg }) => {
    const vp = window.vrPoker; let w = vp.state();
    for (let i = 0; i < 600 && w.men.Donnie.action !== "look at his cards"; i++) { vp.step(10); w = vp.state(); }
    vp.step(40); w = vp.state(); const eye = w.hands.head.p, head = w.men.Donnie.head; vp.setCamera(eye, head, fovDeg);
    return { tick: w.tick, action: w.men.Donnie.action, eye, head, fov: fovDeg };
  }, { fovDeg: fov });
  mkdirSync(out, { recursive: true });
  const draw = async (at, flat) => page.evaluate(async ({ at, flat, eye, head, fovDeg, times, width, height }) => {
    window.vrPoker.setCamera(eye, head, fovDeg); await window.vrPoker.still("eyes"); const { scene, camera } = window.__lidProbe; camera.updateMatrixWorld(true);
    const V = camera.position.constructor; const ndc = new V(((at[0] + 0.5) / width) * 2 - 1, 1 - ((at[1] + 0.5) / height) * 2, 0.5).unproject(camera); const from = camera.getWorldPosition(new V()); const dir = ndc.sub(from).normalize(); const dist = from.distanceTo(new V(head[0], head[1], head[2])); const aim = from.clone().addScaledVector(dir, dist);
    const balls = []; scene.traverse((o) => { if (o.isMesh && o.material?.name?.includes("donnie") && /^eyeball_[LR]/.test(o.name)) balls.push(o); }); const swapped = [];
    if (flat) {
      const mk = (col, side) => { const m = balls[0].material.clone(); m.onBeforeCompile = () => {}; m.customProgramCacheKey = () => "flat"; m.color.setRGB(0, 0, 0); m.emissive.setRGB(col[0], col[1], col[2]); m.emissiveIntensity = 1; m.emissiveMap = null; m.map = null; m.normalMap = null; m.vertexColors = false; m.roughness = 1; m.metalness = 0; m.clearcoat = 0; m.envMapIntensity = 0; m.side = side; m.needsUpdate = true; return m; };
      scene.traverse((o) => { if (!o.isMesh || Array.isArray(o.material) || !o.material) return; const isBall = balls.includes(o), don = Boolean(o.material.name?.includes("donnie")); swapped.push({ o, m: o.material, take: o.receiveShadow }); o.material = mk(isBall ? [0, 1, 0] : don ? [1, 0, 0] : [0, 0, 1], o.material.side); o.receiveShadow = false; });
    }
    window.__lidProbe_overrideMsaa = 0; window.vrPoker.setCamera([from.x, from.y, from.z], [aim.x, aim.y, aim.z], fovDeg / times);
    const url = await window.vrPoker.still("eyes"); const img = new Image(); img.src = url; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    const x0 = Math.round(width / 2 - times / 2), y0 = Math.round(height / 2 - times / 2); const d = g.getImageData(x0, y0, times, times).data; let green = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 1] > 128 && d[i] < 128) green++;
    for (const w of swapped) { w.o.material.dispose(); w.o.material = w.m; w.o.receiveShadow = w.take; }
    window.__lidProbe_overrideMsaa = null; window.vrPoker.setCamera(eye, head, fovDeg);
    return { url, aim: [aim.x, aim.y, aim.z], from: [from.x, from.y, from.z], greenPlacesOfThePx: flat ? green : null, pxsOwnBox: [x0, y0, x0 + times, y0 + times] };
  }, { at, flat, eye: state.eye, head: state.head, fovDeg: fov, times, width, height });
  const rows = [];
  for (const at of px) {
    const a = await draw(at, false), f = await draw(at, true); const name = `px_${at[0]}_${at[1]}`;
    writeFileSync(resolve(out, name + ".as_it_is.png"), Buffer.from(a.url.split(",")[1], "base64")); writeFileSync(resolve(out, name + ".flat_kinds.png"), Buffer.from(f.url.split(",")[1], "base64"));
    rows.push({ px: at, aimM: f.aim, placeM: f.from, fovDeg: fov / times, thePxsOwnBoxInTheStills: f.pxsOwnBox, placesOfThePx: times * times, placesOfThePxOnABall: f.greenPlacesOfThePx }); console.log(JSON.stringify(rows[rows.length - 1]));
  }
  writeFileSync(resolve(out, "zoom.json"), JSON.stringify({ tool: "pipeline/heads/donnie/tripo/lid_px_zoom.mjs", headSha256: headSha, headServedTimes: served, tier, seed, state, times, px: rows }, null, 1));
} finally { await browser.close(); await server.close(); }
