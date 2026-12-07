// What lies under one px of the page's own frame of Donnie's look at his cards (the frame of the page's builder's probe,
// tools/donnie-lid-probe.mjs on agent/ui-b1659-trial-e: preset hand.whole, the seat, 1280x720, the number handed to setCamera).
// For each px named it lays an 8 by 8 grid of places over the px and lists every triangle of every mesh of the scene that covers a place,
// nearest first (mesh, material, whether the mesh is seen, triangle, its points, depth), and it says the px's colour in four stills:
// as it is at 4 samples, with eyeball_L hidden, with eyeball_R hidden, at 1 sample. It counts nothing and judges nothing.
// B2072 (a): it also writes, per px, the distance in mm along the px's ray between the skin (the nearest triangle of the mesh head) and the
// nearest triangle of a ball behind it, over the places where both lie (least, middle, most), and the depth buffer the scene is drawn into:
// the camera's near and far, the bits of the sample target's depth attachment as the drawer says them, and from those the step of one
// depth value at the skin's depth (fixed-point depth: step = z*z*(far-near)/(far*near)/2^bits). It judges nothing.
//   node lid_px_hits.mjs --root CHECKOUT --px 784,474;632,476 --out X.json [--head FILE.glb] [--tier rough] [--fov 13.3] [--seed 2] [--drawer gl] [--by-triangle]
// --by-triangle (B2072 (3)): each ball triangle that covers a place of a px is taken out alone and the px read again; it says which triangles' absence changes the px.
// --drawer gl (run under xvfb-run -a): ANGLE on the machine's own GL (Mesa's llvmpipe here) instead of SwiftShader.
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
  const colours = async (hideL, hideR, one) => page.evaluate(async ({ hideL, hideR, one, eye, head, fovDeg, px }) => {
    window.vrPoker.still("eyes"); const { scene } = window.__lidProbe;
    scene.traverse((o) => { if (!o.isMesh || !o.material?.name?.includes("donnie")) return; if (/^eyeball_L/.test(o.name)) o.visible = !hideL; if (/^eyeball_R/.test(o.name)) o.visible = !hideR; });
    window.__lidProbe_overrideMsaa = one ? 0 : null; window.vrPoker.setCamera(eye, head, fovDeg);
    const img = new Image(); img.src = await window.vrPoker.still("eyes"); await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    return px.map(([x, y]) => Array.from(g.getImageData(x, y, 1, 1).data).slice(0, 3));
  }, { hideL, hideR, one, eye: state.eye, head: state.head, fovDeg: fov, px });
  const c4 = await colours(false, false, false), cL = await colours(true, false, false), cR = await colours(false, true, false), c1 = await colours(false, false, true);
  await colours(false, false, false);
  const { res: hits, depth } = await page.evaluate(({ px, W, H }) => {
    const { scene, camera } = window.__lidProbe; scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    const vp = camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse); const meshes = []; scene.traverse((o) => { if (o.isMesh && o.geometry?.attributes?.position) meshes.push(o); });
    const res = px.map(([x, y]) => ({ at: [x, y], places: {} })); const names = {}; const tanH = Math.tan(camera.fov * Math.PI / 360);
    for (const mesh of meshes) {
      const geo = mesh.geometry, pos = geo.attributes.position, n = pos.count; if (mesh.isSkinnedMesh || mesh.isInstancedMesh) continue;
      const P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { P[i * 3] = pos.getX(i); P[i * 3 + 1] = pos.getY(i); P[i * 3 + 2] = pos.getZ(i); }
      const mp = geo.morphAttributes?.position, inf = mesh.morphTargetInfluences;
      if (mp && inf) for (let m = 0; m < mp.length; m++) { const w = inf[m]; if (!w) continue; const a = mp[m]; for (let i = 0; i < n; i++) { if (geo.morphTargetsRelative) { P[i * 3] += a.getX(i) * w; P[i * 3 + 1] += a.getY(i) * w; P[i * 3 + 2] += a.getZ(i) * w; } else { P[i * 3] += (a.getX(i) - pos.getX(i)) * w; P[i * 3 + 1] += (a.getY(i) - pos.getY(i)) * w; P[i * 3 + 2] += (a.getZ(i) - pos.getZ(i)) * w; } } }
      const e = vp.clone().multiply(mesh.matrixWorld).elements; const sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n), sw = new Float32Array(n);
      for (let i = 0; i < n; i++) { const X = P[i * 3], Y = P[i * 3 + 1], Z = P[i * 3 + 2]; const cw = e[3] * X + e[7] * Y + e[11] * Z + e[15]; sw[i] = cw; sx[i] = ((e[0] * X + e[4] * Y + e[8] * Z + e[12]) / cw * 0.5 + 0.5) * W; sy[i] = (0.5 - (e[1] * X + e[5] * Y + e[9] * Z + e[13]) / cw * 0.5) * H; sz[i] = (e[2] * X + e[6] * Y + e[10] * Z + e[14]) / cw; }
      const idx = geo.index ? geo.index.array : null, nt = idx ? idx.length / 3 : n / 3; let vis = mesh.visible; for (let o = mesh.parent; o; o = o.parent) vis = vis && o.visible;
      const label = `${mesh.name}|${mesh.material?.name ?? ""}|seen ${vis}|side ${mesh.material?.side}|transparent ${!!mesh.material?.transparent}|depthTest ${mesh.material?.depthTest}`;
      for (let t = 0; t < nt; t++) {
        const a = idx ? idx[t * 3] : t * 3, b = idx ? idx[t * 3 + 1] : t * 3 + 1, c = idx ? idx[t * 3 + 2] : t * 3 + 2; if (sw[a] <= 0 || sw[b] <= 0 || sw[c] <= 0) continue;
        const x0 = sx[a], y0 = sy[a], x1 = sx[b], y1 = sy[b], x2 = sx[c], y2 = sy[c];
        for (const r of res) {
          const [x, y] = r.at; if (x + 1 < Math.min(x0, x1, x2) || x > Math.max(x0, x1, x2) || y + 1 < Math.min(y0, y1, y2) || y > Math.max(y0, y1, y2)) continue;
          const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(area) < 1e-12) continue;
          for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
            const qx = x + (i + 0.5) / 8, qy = y + (j + 0.5) / 8; const w0 = ((x1 - qx) * (y2 - qy) - (x2 - qx) * (y1 - qy)) / area, w1 = ((x2 - qx) * (y0 - qy) - (x0 - qx) * (y2 - qy)) / area, w2 = 1 - w0 - w1;
            if (w0 < 0 || w1 < 0 || w2 < 0) continue; const k = `${i},${j}`; (r.places[k] ||= []).push({ mesh: label, tri: t, points: [a, b, c], z: +(w0 * sz[a] + w1 * sz[b] + w2 * sz[c]).toFixed(7), depthM: 1 / (w0 / sw[a] + w1 / sw[b] + w2 / sw[c]), facesTheCamera: area < 0 });
          }
        }
      }
    }
    for (const r of res) { const sum = {}; let empty = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const h = (r.places[`${i},${j}`] || []).sort((p, q) => p.z - q.z); if (!h.length) { empty++; continue; } const sk = h.find((v) => v.mesh.startsWith("head|")); const bl = sk && h.find((v) => /^eyeball_/.test(v.mesh) && v.depthM > sk.depthM); if (sk && bl) { const qx = ((r.at[0] + (i + 0.5) / 8) / W * 2 - 1) * tanH * camera.aspect, qy = (1 - (r.at[1] + (j + 0.5) / 8) / H * 2) * tanH; (r.gaps ||= []).push({ mm: (bl.depthM - sk.depthM) * Math.sqrt(1 + qx * qx + qy * qy) * 1000, skinDepthM: sk.depthM, skin: sk.tri, ball: `${bl.mesh.split("|")[0]}#${bl.tri}${bl.facesTheCamera ? "" : "(back)"}` }); } const key = h.map((v) => `${v.mesh.split("|")[0]}#${v.tri}${v.facesTheCamera ? "" : "(back)"}`).join(" > "); sum[key] = (sum[key] || 0) + 1; }
      r.stacksNearestFirstAndHowManyOfThe64Places = sum; r.placesWithNothing = empty; r.every = Object.values(r.places).flat().reduce((m, v) => { m[`${v.mesh}#${v.tri}`] = { points: v.points, z: v.z }; return m; }, {}); delete r.places;
      const g = (r.gaps || []).sort((p, q) => p.mm - q.mm); delete r.gaps; const zs = g.length ? g[Math.floor(g.length / 2)].skinDepthM : null;
      r.skinToTheBallBehindItAlongTheRay = g.length ? { placesWithBothOfThe64: g.length, leastMm: +g[0].mm.toFixed(4), middleMm: +g[Math.floor(g.length / 2)].mm.toFixed(4), mostMm: +g[g.length - 1].mm.toFixed(4), atTheLeast: { skinTriangle: g[0].skin, ball: g[0].ball }, skinDepthM: +zs.toFixed(5) } : { placesWithBothOfThe64: 0 }; }
    const { renderer, sampler } = window.__lidProbe; const gl = renderer.getContext(); const target = sampler.msaaSample ?? sampler.sample; const was = renderer.getRenderTarget(); renderer.setRenderTarget(target);
    const depth = { cameraNearM: camera.near, cameraFarM: camera.far, depthBitsOfTheSampleTarget: gl.getParameter(gl.DEPTH_BITS), depthAttachmentSizeBits: gl.getFramebufferAttachmentParameter(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.FRAMEBUFFER_ATTACHMENT_DEPTH_SIZE), depthAttachmentIsFloat: gl.getFramebufferAttachmentParameter(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.FRAMEBUFFER_ATTACHMENT_COMPONENT_TYPE) === gl.FLOAT, samplesOfTheSampleTarget: target.samples, logarithmicDepthBuffer: !!renderer.capabilities.logarithmicDepthBuffer, reversedDepthBuffer: !!(renderer.capabilities.reversedDepthBuffer ?? renderer.capabilities.reverseDepthBuffer), drawerSays: (() => { const e = gl.getExtension("WEBGL_debug_renderer_info"); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); })() };
    renderer.setRenderTarget(was);
    for (const r of res) { const s = r.skinToTheBallBehindItAlongTheRay; if (s.placesWithBothOfThe64) { const step = s.skinDepthM * s.skinDepthM * (camera.far - camera.near) / (camera.far * camera.near) / 2 ** depth.depthAttachmentSizeBits * 1000; s.oneDepthStepAtTheSkinMm = +step.toFixed(6); s.leastInDepthSteps = +(s.leastMm / step).toFixed(1); } }
    res.depth = depth; return { res, depth };
  }, { px, W: width, H: height });
  hits.forEach((r, i) => { r.colour = { at4Samples: c4[i], eyeballLHidden: cL[i], eyeballRHidden: cR[i], at1Sample: c1[i] }; });
  if (process.argv.includes("--by-triangle")) {
    // B2072 (3): which ball triangle takes the sample. Every ball triangle that covers one of a px's 64 places is taken out alone (its three
    // corners set to one point, so it draws nothing), the frame is drawn again at 4 samples and the px read; then all of a px's listed ball
    // triangles are taken out together. A triangle "takes the sample" where the px without it differs from the px as it is.
    const listed = hits.map((r) => Object.keys(r.every).map((k) => { const [m, t] = [k.split("|")[0], +k.split("#")[1]]; return /^eyeball_[LR]$/.test(m) ? { mesh: m, tri: t, z: r.every[k].z } : null; }).filter(Boolean));
    const uniq = [...new Map(listed.flat().map((e) => [e.mesh + "#" + e.tri, { mesh: e.mesh, tri: e.tri }])).values()];
    const without = async (sets) => page.evaluate(async ({ sets, eye, head, fovDeg, px }) => {
      const { scene } = window.__lidProbe; const balls = {}; scene.traverse((o) => { if (o.isMesh && o.material?.name?.includes("donnie") && /^eyeball_[LR]$/.test(o.name)) { o.visible = true; balls[o.name] = o; } });
      window.__lidProbe_overrideMsaa = null; const out = [];
      for (const set of sets) {
        const kept = {}; for (const { mesh, tri } of set) { const ix = balls[mesh].geometry.index; kept[mesh] ??= ix.array.slice(); ix.array[3 * tri + 1] = ix.array[3 * tri]; ix.array[3 * tri + 2] = ix.array[3 * tri]; ix.needsUpdate = true; }
        window.vrPoker.still("eyes"); window.vrPoker.setCamera(eye, head, fovDeg); const img = new Image(); img.src = await window.vrPoker.still("eyes"); await img.decode();
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d"); g.drawImage(img, 0, 0); out.push(px.map(([x, y]) => Array.from(g.getImageData(x, y, 1, 1).data).slice(0, 3)));
        for (const m in kept) { const ix = balls[m].geometry.index; ix.array.set(kept[m]); ix.needsUpdate = true; }
      }
      return out;
    }, { sets, eye: state.eye, head: state.head, fovDeg: fov, px });
    const again = (await without([[]]))[0], one = await without(uniq.map((e) => [e])), all = await without(listed);
    const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
    hits.forEach((r, i) => {
      r.byTriangle = { asItIsDrawnAgain: again[i], ballTrianglesThatCoverAPlaceOfThePx: listed[i].length,
        takenOutAloneThePxDiffers: uniq.map((e, j) => ({ ...e, px: one[j][i] })).filter((e) => !same(e.px, again[i])).map((e) => ({ ball: e.mesh, triangle: e.tri, coversAPlaceOfThisPx: listed[i].some((l) => l.mesh === e.mesh && l.tri === e.tri), pxWithoutIt: e.px })),
        withAllItsListedBallTrianglesOut: all[i][i], thatIsThePxWithTheBallHidden: same(all[i][i], /^eyeball_L$/.test(listed[i][0]?.mesh ?? "") ? cL[i] : cR[i]) };
    });
  }
  writeFileSync(out, JSON.stringify({ tool: "pipeline/heads/donnie/tripo/lid_px_hits.mjs", headSha256: headSha, headServedTimes: served, drawerAsked: drawer, depthBuffer: depth, tier, seed, state, px: hits }, null, 1));
  console.log(JSON.stringify(depth)); for (const r of hits) console.log(JSON.stringify({ at: r.at, colour: r.colour, gap: r.skinToTheBallBehindItAlongTheRay, nothing: r.placesWithNothing, byTriangle: r.byTriangle }));
} finally { await browser.close(); await server.close(); }
