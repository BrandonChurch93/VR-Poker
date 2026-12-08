// lid_px_cause.mjs: a px of the page's own frame that changes when a ball is hidden although no ball's surface reaches it: which property
// of the ball it follows. (the frame is that of lid_px_hits.mjs:)
// What lies under one px of the page's own frame of Donnie's look at his cards (the frame of the page's builder's probe,
// tools/donnie-lid-probe.mjs on agent/ui-b1659-trial-e: preset hand.whole, the seat, 1280x720, the number handed to setCamera).
// For each px named it says the px's colour in the page's still drawn several ways, one property of the two balls changed at a time in this
// tool's copy of the page only and put back after: as it is; the balls hidden; 1 sample a px; the balls casting no shadow; taking none;
// drawn from their fronts only; without clearcoat; their colour not written (depth only); drawn before everything else; their depth not written;
// flatKinds: every draw given one flat colour by its kind with the page's own samples (the balls green, Donnie's other draws red, all else
// blue; no light on them, so a px's green share says how many of its samples the ball holds); the same with the balls hidden. It judges nothing.
//   node lid_px_cause.mjs --root CHECKOUT --px 784,474;632,476 --out X.json [--head FILE.glb] [--tier rough] [--fov 13.3] [--seed 2] [--drawer swiftshader|gl]
// --drawer gl: the browser is started with a window (run it under xvfb-run -a) and ANGLE on the machine's own GL (Mesa's llvmpipe here)
// instead of SwiftShader, so the same px can be read on a second drawer. The drawer's own name as the page's context gives it is written out.
// ballsHalfSize: each ball drawn at half its size about its own middle (its outline then lies far from the px); read only, put back after.
import { writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { createServer } from "vite";
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const root = resolve(arg("root", ".")), out = resolve(arg("out", "px_hits.json")), tier = arg("tier", "rough"), fov = +arg("fov", "13.3"), seed = +arg("seed", "2");
const px = arg("px", "784,474").split(";").map((s) => s.split(",").map(Number));
const headFile = arg("head", "") ? resolve(arg("head", "")) : null; let served = 0;
const headSha = createHash("sha256").update(readFileSync(headFile ?? resolve(root, `public/assets/men/donnie-head.${tier}.glb`))).digest("hex");
const width = 1280, height = 720;
const server = await createServer({ root, server: { port: 0, host: "127.0.0.1" }, logLevel: "silent" });
await server.listen();
const url = `http://127.0.0.1:${server.httpServer.address().port}`;
const drawer = arg("drawer", "swiftshader");
const browser = await chromium.launch(drawer === "gl" ? { headless: false, args: ["--use-gl=angle", "--use-angle=gl", "--enable-webgl", "--ignore-gpu-blocklist", "--disable-gpu-sandbox", "--no-sandbox"] } : { headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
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
  const draw = async (what) => page.evaluate(async ({ what, eye, head, fovDeg, px }) => {
    window.vrPoker.still("eyes"); const { scene } = window.__lidProbe; const balls = []; scene.traverse((o) => { if (o.isMesh && o.material?.name?.includes("donnie") && /^eyeball_[LR]/.test(o.name)) balls.push(o); });
    const keep = balls.map((o) => ({ o, visible: o.visible, cast: o.castShadow, take: o.receiveShadow, side: o.material.side, cc: o.material.clearcoat, depthWrite: o.material.depthWrite, order: o.renderOrder, colorWrite: o.material.colorWrite }));
    for (const o of balls) {
      if (what === "ballsHidden") o.visible = false;
      if (what === "ballsCastNoShadow") o.castShadow = false;
      if (what === "ballsTakeNoShadow") o.receiveShadow = false;
      if (what === "ballsFrontFacesOnly") { o.material.side = 0; o.material.needsUpdate = true; }
      if (what === "ballsNoClearcoat" && "clearcoat" in o.material) o.material.clearcoat = 0;
      if (what === "ballsColourNotWritten") o.material.colorWrite = false;
      if (what === "ballsDrawnFirst") o.renderOrder = -1000;
      if (what === "ballsDepthNotWritten") o.material.depthWrite = false;
      if (what === "ballsHalfSize") { o.userData.__scaleKept = o.scale.clone(); o.scale.multiplyScalar(0.5); o.updateMatrixWorld(true); }
    }
    const swapped = [];
    if (what === "flatKinds" || what === "flatKindsBallsHidden") {
      const flat = (col, side) => { const m = balls[0].material.clone(); m.onBeforeCompile = () => {}; m.customProgramCacheKey = () => "flat"; m.color.setRGB(0, 0, 0); m.emissive.setRGB(col[0], col[1], col[2]); m.emissiveIntensity = 1; m.emissiveMap = null; m.map = null; m.normalMap = null; m.vertexColors = false; m.roughness = 1; m.metalness = 0; m.clearcoat = 0; m.envMapIntensity = 0; m.side = side; m.needsUpdate = true; return m; };
      scene.traverse((o) => { if (!o.isMesh || Array.isArray(o.material) || !o.material) return; const isBall = balls.includes(o), don = Boolean(o.material.name?.includes("donnie")); swapped.push({ o, m: o.material, take: o.receiveShadow }); o.material = flat(isBall ? [0, 1, 0] : don ? [1, 0, 0] : [0, 0, 1], o.material.side); o.receiveShadow = false; });
      if (what === "flatKindsBallsHidden") for (const o of balls) o.visible = false;
    }
    window.__lidProbe_overrideMsaa = what === "oneSample" ? 0 : null; window.vrPoker.setCamera(eye, head, fovDeg);
    const img = new Image(); img.src = await window.vrPoker.still("eyes"); await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    const res = px.map(([x, y]) => Array.from(g.getImageData(x, y, 1, 1).data).slice(0, 3));
    for (const o of balls) if (o.userData.__scaleKept) { o.scale.copy(o.userData.__scaleKept); delete o.userData.__scaleKept; o.updateMatrixWorld(true); }
    for (const w of swapped) { w.o.material.dispose(); w.o.material = w.m; w.o.receiveShadow = w.take; }
    for (const k of keep) { k.o.visible = k.visible; k.o.castShadow = k.cast; k.o.receiveShadow = k.take; if (k.o.material.side !== k.side) { k.o.material.side = k.side; k.o.material.needsUpdate = true; } if ("clearcoat" in k.o.material) k.o.material.clearcoat = k.cc; k.o.material.colorWrite = k.colorWrite; k.o.material.depthWrite = k.depthWrite; k.o.renderOrder = k.order; }
    return { colours: res, balls: keep.map((k) => ({ name: k.o.name, material: k.o.material.name, type: k.o.material.type, castShadow: k.cast, receiveShadow: k.take, side: k.side, clearcoat: k.cc ?? null, transmission: k.o.material.transmission ?? null, transparent: k.o.material.transparent, renderOrder: k.order })) };
  }, { what, eye: state.eye, head: state.head, fovDeg: fov, px });
  const kinds = ["asItIs", "ballsHidden", "oneSample", "ballsCastNoShadow", "ballsTakeNoShadow", "ballsFrontFacesOnly", "ballsNoClearcoat", "ballsColourNotWritten", "ballsDrawnFirst", "ballsDepthNotWritten", "flatKinds", "flatKindsBallsHidden", "ballsHalfSize", "asItIs"]; const rows = {}; let balls = null;
  for (let i = 0; i < kinds.length; i++) { const r = await draw(kinds[i]); rows[i + " " + kinds[i]] = r.colours; balls = r.balls; }
  const drawerSays = await page.evaluate(() => { const gl = window.__lidProbe.renderer.getContext(); const e = gl.getExtension("WEBGL_debug_renderer_info"); return { renderer: e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), vendor: e ? gl.getParameter(e.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR), version: gl.getParameter(gl.VERSION), maxSamples: gl.getParameter(gl.MAX_SAMPLES), depthBits: gl.getParameter(gl.DEPTH_BITS) }; });
  writeFileSync(out, JSON.stringify({ tool: "pipeline/heads/donnie/tripo/lid_px_cause.mjs", drawerAsked: drawer, drawerSays, headSha256: headSha, headServedTimes: served, tier, seed, state, px, balls, coloursOfEachPxInEachDrawing: rows }, null, 1));
  console.log(JSON.stringify({ px, balls, drawerSays })); for (const [k, v] of Object.entries(rows)) console.log(k, JSON.stringify(v));
} finally { await browser.close(); await server.close(); }
