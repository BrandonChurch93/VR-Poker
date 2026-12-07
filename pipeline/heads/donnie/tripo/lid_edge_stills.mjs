// The stills behind lid_edge_page.py: the page's own frame of Donnie's look at his cards, as the page's builder's probe draws it
// (tools/donnie-lid-probe.mjs on agent/ui-b1659-trial-e: preset hand.whole, the seat, 1280x720, the number handed to setCamera, the same cut),
// drawn five ways and written as png cuts, nothing counted here:
//   a4.png      the tier as it is, 4 samples a px
//   noL4.png    eyeball_L hidden, 4 samples        noR4.png   eyeball_R hidden, 4 samples
//   a1.png      1 sample a px (the px's middle)    none1.png  both balls hidden, 1 sample a px
// --head: the page's own request for the tier's head file is answered with that file's bytes; no file of the checkout changes.
// The first four are the probe's own four; none1 is added so that a px whose middle lies on a ball can be told (a1 differs from none1).
//   node lid_edge_stills.mjs --root CHECKOUT --out DIR [--head FILE.glb] [--tier rough] [--fov 13.3] [--seed 2]
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { createServer } from "vite";
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const root = resolve(arg("root", ".")), out = resolve(arg("out", ".")), tier = arg("tier", "rough"), fov = +arg("fov", "13.3"), seed = +arg("seed", "2");
const headFile = arg("head", "") ? resolve(arg("head", "")) : null; let served = 0;
const headSha = createHash("sha256").update(readFileSync(headFile ?? resolve(root, `public/assets/men/donnie-head.${tier}.glb`))).digest("hex");
const width = 1280, height = 720, crop = { x: 520, y: 380, w: 340, h: 140 };
mkdirSync(out, { recursive: true });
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
  const grab = async (name, hideL, hideR, one) => {
    const data = await page.evaluate(async ({ hideL, hideR, one, eye, head, fovDeg, crop }) => {
      window.vrPoker.still("eyes");
      const { scene } = window.__lidProbe;
      scene.traverse((o) => { if (!o.isMesh || !o.material?.name?.includes("donnie")) return; if (/^eyeball_L/.test(o.name)) o.visible = !hideL; if (/^eyeball_R/.test(o.name)) o.visible = !hideR; });
      window.__lidProbe_overrideMsaa = one ? 0 : null; window.vrPoker.setCamera(eye, head, fovDeg);
      const img = new Image(); img.src = await window.vrPoker.still("eyes"); await img.decode();
      const c = document.createElement("canvas"); c.width = crop.w; c.height = crop.h; c.getContext("2d").drawImage(img, -crop.x, -crop.y); return c.toDataURL("image/png");
    }, { hideL, hideR, one, eye: state.eye, head: state.head, fovDeg: fov, crop });
    writeFileSync(resolve(out, name + ".png"), Buffer.from(data.split(",")[1], "base64"));
  };
  await grab("a4", false, false, false); await grab("noL4", true, false, false); await grab("noR4", false, true, false); await grab("a1", false, false, true); await grab("none1", true, true, true);
  writeFileSync(resolve(out, "stills.json"), JSON.stringify({ tool: "pipeline/heads/donnie/tripo/lid_edge_stills.mjs", headSha256: headSha, headServedTimes: served, tier, seed, state, crop, size: [width, height] }, null, 1));
  console.log(JSON.stringify({ out, tick: state.tick, action: state.action }));
} finally { await browser.close(); await server.close(); }
