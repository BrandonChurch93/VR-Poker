// The stills behind lid_edge_page.py: the page's own frame of Donnie's look at his cards, as the page's builder's probe draws it
// (tools/donnie-lid-probe.mjs on agent/ui-b1659-trial-e: preset hand.whole, the seat, 1280x720, the number handed to setCamera, the same cut),
// drawn five ways and written as png cuts, nothing counted here:
//   a4.png      the tier as it is, 4 samples a px
//   noL4.png    eyeball_L hidden, 4 samples        noR4.png   eyeball_R hidden, 4 samples
//   a1.png      1 sample a px (the px's middle)    none1.png  both balls hidden, 1 sample a px
// --head: the page's own request for the tier's head file is answered with that file's bytes; no file of the checkout changes.
// The first four are the probe's own four; none1 is added so that a px whose middle lies on a ball can be told (a1 differs from none1).
//   node lid_edge_stills.mjs --root CHECKOUT --out DIR [--head FILE.glb] [--tier rough|film] [--fov 13.3] [--seed 2] [--frame cards|first]
// --frame first: the preset's own first frames (40 ticks in, before he looks at his cards), the same camera rule (the seat's eye to his head);
// the cut is then laid about the two balls' middles and the eye shapes the page itself had set are written into stills.json.
// --tier film: the film tier has no hardware samples; "4" then means the tier's own samples (jittered in the px, the lens and the shutter)
// and "1" means one sample of them, so a film px "whose middle lies on a ball" is one whose first sample does.
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { createServer } from "vite";
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const root = resolve(arg("root", ".")), out = resolve(arg("out", ".")), tier = arg("tier", "rough"), fov = +arg("fov", "13.3"), seed = +arg("seed", "2"), frame = arg("frame", "cards");
const headFile = arg("head", "") ? resolve(arg("head", "")) : null; let served = 0;
const headSha = createHash("sha256").update(readFileSync(headFile ?? resolve(root, `public/assets/men/donnie-head.${tier}.glb`))).digest("hex");
const width = 1280, height = 720, crop = { x: 520, y: 380, w: 340, h: 140 };
mkdirSync(out, { recursive: true });
const server = await createServer({ root, server: { port: 0, host: "127.0.0.1" }, logLevel: "silent" });
await server.listen();
const url = `http://127.0.0.1:${server.httpServer.address().port}`;
// --drawer gl: a second drawer (run under xvfb-run -a): ANGLE on the machine's own GL (Mesa's llvmpipe here) instead of SwiftShader
const drawer = arg("drawer", "swiftshader");
const browser = await chromium.launch(drawer === "gl" ? { headless: false, args: ["--use-gl=angle", "--use-angle=gl", "--enable-webgl", "--ignore-gpu-blocklist", "--disable-gpu-sandbox", "--no-sandbox"] } : { headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
try {
  const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
  await page.route("**/src/capture/api.ts*", async (route) => {
    const resp = await route.fetch(); let body = await resp.text(); const t = "sampler.render({";
    if (body.includes(t)) { body = body.replace(t, "(window.__lidProbe = { scene: g.scene, camera: g.camera, sampler, renderer }), sampler.render({"); body = body.replace("msaaSamples,\n", "msaaSamples: window.__lidProbe_overrideMsaa ?? msaaSamples,\n"); body = body.replace("      samples,\n", "      samples: window.__lidProbe_overrideSamples ?? samples,\n"); }
    await route.fulfill({ response: resp, body });
  });
  if (headFile) await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: readFileSync(headFile) }); });
  await page.goto(`${url}/?capture=1&tier=${encodeURIComponent(tier)}&preset=hand.whole&seed=${seed}`, { waitUntil: "load" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 60000 });
  await page.evaluate(() => window.vrPoker.ready);
  const state = await page.evaluate(({ fovDeg, frame }) => {
    const vp = window.vrPoker; let w = vp.state();
    if (frame === "cards") { for (let i = 0; i < 600 && w.men.Donnie.action !== "look at his cards"; i++) { vp.step(10); w = vp.state(); } vp.step(40); }
    else vp.step(40);   // --frame first: the preset's own first frames, 40 ticks in, before he looks at his cards
    w = vp.state(); const eye = w.hands.head.p, head = w.men.Donnie.head; vp.setCamera(eye, head, fovDeg);
    return { frame, tick: w.tick, action: w.men.Donnie.action, eye, head, fov: fovDeg };
  }, { fovDeg: fov, frame });
  if (frame !== "cards") {   // the cut is laid about the two balls' middles as the camera sees them; the eye shapes the page had set are written down
    const at = await page.evaluate(async ({ eye, head, fovDeg, width, height }) => {
      window.vrPoker.setCamera(eye, head, fovDeg); await window.vrPoker.still("eyes"); const { scene, camera } = window.__lidProbe; const mids = []; let shapes = null;
      scene.traverse((o) => { if (!o.isMesh || !o.material?.name?.includes("donnie")) return;
        if (/^eyeball_[LR]/.test(o.name)) { const v = o.getWorldPosition(o.position.clone()).project(camera); mids.push([(v.x + 1) / 2 * width, (1 - v.y) / 2 * height]); }
        else if (!shapes && o.morphTargetDictionary && "eyeBlinkLeft" in o.morphTargetDictionary) { shapes = {}; for (const [k, i] of Object.entries(o.morphTargetDictionary)) if (k.startsWith("eye") && Math.abs(o.morphTargetInfluences[i]) > 1e-4) shapes[k] = +o.morphTargetInfluences[i].toFixed(4); } });
      return { mids, shapes };
    }, { eye: state.eye, head: state.head, fovDeg: fov, width, height });
    const cx = (at.mids[0][0] + at.mids[1][0]) / 2, cy = (at.mids[0][1] + at.mids[1][1]) / 2; crop.x = Math.round(cx - crop.w / 2); crop.y = Math.round(cy - crop.h / 2); state.eyeShapesThePageHadSet = at.shapes; state.ballsMiddlesPx = at.mids;
  }
  const grab = async (name, hideL, hideR, one) => {
    const data = await page.evaluate(async ({ hideL, hideR, one, eye, head, fovDeg, crop }) => {
      window.vrPoker.still("eyes");
      const { scene } = window.__lidProbe;
      scene.traverse((o) => { if (!o.isMesh || !o.material?.name?.includes("donnie")) return; if (/^eyeball_L/.test(o.name)) o.visible = !hideL; if (/^eyeball_R/.test(o.name)) o.visible = !hideR; });
      window.__lidProbe_overrideMsaa = one ? 0 : null; window.__lidProbe_overrideSamples = one ? 1 : null; window.vrPoker.setCamera(eye, head, fovDeg);
      const img = new Image(); img.src = await window.vrPoker.still("eyes"); await img.decode();
      const c = document.createElement("canvas"); c.width = crop.w; c.height = crop.h; c.getContext("2d").drawImage(img, -crop.x, -crop.y); return c.toDataURL("image/png");
    }, { hideL, hideR, one, eye: state.eye, head: state.head, fovDeg: fov, crop });
    writeFileSync(resolve(out, name + ".png"), Buffer.from(data.split(",")[1], "base64"));
  };
  await grab("a4", false, false, false); await grab("noL4", true, false, false); await grab("noR4", false, true, false); await grab("a1", false, false, true); await grab("none1", true, true, true);
  const drawerSays = await page.evaluate(() => { const gl = window.__lidProbe.renderer.getContext(); const e = gl.getExtension("WEBGL_debug_renderer_info"); return { renderer: e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), version: gl.getParameter(gl.VERSION), maxSamples: gl.getParameter(gl.MAX_SAMPLES) }; });
  writeFileSync(resolve(out, "stills.json"), JSON.stringify({ tool: "pipeline/heads/donnie/tripo/lid_edge_stills.mjs", drawerAsked: drawer, drawerSays, headSha256: headSha, headServedTimes: served, tier, seed, state, crop, size: [width, height] }, null, 1));
  console.log(JSON.stringify({ out, tick: state.tick, action: state.action }));
} finally { await browser.close(); await server.close(); }
