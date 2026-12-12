// Cells of Sal on the bench page (the first builder's y7 recipe), with the body files swapped on the way.
//   node cells.mjs <out dir> <label>=<body dir> [<label>=<body dir> ...] [--tiers film,rough] [--clip]
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { launch } from "/home/user/workspace/vr/tools/lib/browser.mjs";
const ROOT = "/home/user/workspace/vr";
const out = process.argv[2];
const sets = process.argv.slice(3).filter((a) => !a.startsWith("--") && a.includes("=")).map((a) => a.split("="));
const flag = (n) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? null : process.argv[i + 1] ?? "1"; };
const tiers = (flag("tiers") ?? "film,rough").split(",");
const clip = process.argv.includes("--clip");
const nolook = process.argv.includes("--nolook");
const port = 4199;
const vite = spawn("./node_modules/.bin/vite", ["--port", String(port), "--strictPort", "--host", "127.0.0.1"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone */ } };
process.on("exit", stop);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const base = `http://127.0.0.1:${port}/src/scenes/sal/built/bench.html`;
let up = false;
for (let i = 0; i < 240 && !up; i++) { try { up = (await fetch(base)).ok; } catch { /* not yet */ } if (!up) await wait(250); }
if (!up) { console.error("vite did not come up"); process.exit(1); }
const { browser, page } = await launch({ width: 640, height: 480 });
let dir = "";
const served = [];
await page.route("**/sal-body.*.glb*", async (route) => {
  const m = /sal-body\.(rough|film)\.glb/.exec(route.request().url());
  const file = path.join(dir, `sal-body.${m[1]}.glb`);
  served.push(file);
  await route.fulfill({ status: 200, contentType: "model/gltf-binary", body: fs.readFileSync(file) });
});
// The page's own scene, camera and renderer are handed out for a second, unlit pass: each px says which mesh it is.
await page.route("**/bench.page.ts*", async (route) => {
  const got = await route.fetch();
  const text = await got.text();
  await route.fulfill({ response: got, body: text + "\n;window.__in = { scene, camera, renderer, THREE, get man() { return man; } };\n" });
});
const ID_PASS = () => {
  const { scene, camera, renderer, THREE } = window.__in;
  const cls = { head: [1, 0, 0], headOther: [1, 1, 0], shirt: [0, 1, 0], tie: [0, 0, 1], vest: [1, 0, 1], jacket: [0, 1, 1], other: [1, 1, 1] };
  const saved = [];
  const flat = (c, side) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0], c[1], c[2]), toneMapped: false, side, fog: false });
  scene.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    const side = (Array.isArray(o.material) ? o.material[0] : o.material).side;
    const rec = { o, material: o.material, color: null };
    let under = false;
    for (let p = o; p; p = p.parent) if (p.name === "sal_head_mount") under = true;
    if (o.name === "head") o.material = flat(cls.head, side);
    else if (under) o.material = flat(cls.headOther, side);
    else if (o.name === "sal_shirt") o.material = flat(cls.shirt, side);
    else if (o.name === "sal_tie") o.material = flat(cls.tie, side);
    else if (o.name === "sal_waistcoat") o.material = flat(cls.vest, side);
    else if (o.name === "sal_jacket") o.material = flat(cls.jacket, side);
    else if (o.name === "sal_body" && window.bench.tier === "rough" && o.geometry.getAttribute("color")) {
      // The rough tier's one body: each point's kind by the file's own colour (b13717c7's palette).
      const col = o.geometry.getAttribute("color");
      const id = new Float32Array(col.count * 3);
      for (let i = 0; i < col.count; i++) {
        const r = col.getX(i), g = col.getY(i), b = col.getZ(i);
        const k = r > 0.6 && g > 0.4 && b < 0.5 ? cls.shirt : r < 0.2 && b > r && b > 0.1 ? cls.vest : r > 0.2 && r < 0.4 && b > g + 0.06 ? cls.tie : cls.other;
        id[i * 3] = k[0]; id[i * 3 + 1] = k[1]; id[i * 3 + 2] = k[2];
      }
      rec.color = col;
      o.geometry.setAttribute("color", new THREE.BufferAttribute(id, 3));
      o.material = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side, fog: false });
    } else o.material = flat(cls.other, side);
    saved.push(rec);
  });
  const bg = scene.background;
  scene.background = new THREE.Color(0, 0, 0);
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL("image/png");
  scene.background = bg;
  for (const r of saved) { r.o.material = r.material; if (r.color) r.o.geometry.setAttribute("color", r.color); }
  return url;
};
const numbers = {};
const save = (label, name, url) => { fs.mkdirSync(path.join(out, label), { recursive: true }); fs.writeFileSync(path.join(out, label, `${name}.png`), Buffer.from(url.split(",")[1], "base64")); };
for (const tier of tiers) {
  for (const [label, bodyDir] of sets) {
    dir = bodyDir;
    const t0 = Date.now();
    await page.goto(`${base}?still=1&grade=aces&tier=${tier}`);
    await page.waitForFunction(() => window.bench && window.bench.ready, null, { timeout: 180000 });
    await page.evaluate(() => window.bench.ready);
    const shot = async (pose, step, fov, w = 1) => page.evaluate(({ pose, step, fov, nolook, w }) => {
      const b = window.bench;
      if (pose === "rest") b.rest(); else { if (!b.performance("sal.action.look-at-his-cards.2", step)) throw new Error("no such performance"); if (!nolook) { const e = b.eye, c = [0, 0.74, -0.30]; b.lookAt(e[0] + (c[0] - e[0]) * w, e[1] + (c[1] - e[1]) * w, e[2] + (c[2] - e[2]) * w); } }
      b.view("head", fov);
      const picture = b.picture();
      return { picture, numbers: b.numbers(), steps: b.steps("sal.action.look-at-his-cards.2") };
    }, { pose, step, fov, nolook, w });
    const ids = () => page.evaluate(ID_PASS);
    if (!clip) {
      for (const [pose, step] of [["cards", 20], ["rest", 0]]) for (const fov of [26.3, 70]) {
        const got = await shot(pose, step, fov);
        save(label, `${tier}.${pose}.${fov === 70 ? "seat" : "close"}`, got.picture);
        save(label, `${tier}.${pose}.${fov === 70 ? "seat" : "close"}.id`, await ids());
        numbers[`${label}.${tier}.${pose}.${fov}`] = { ...got.numbers, steps: got.steps };
      }
    } else {
      const first = await shot("rest", 0, 26.3);
      save(label, `${tier}.clip.000`, first.picture);
      const n = first.steps;
      for (let s = 0; s < n; s++) { const q = Math.max(0, Math.min(1, Math.min(s / 12, (n - 1 - s) / 12))); const got = await shot("cards", s, 26.3, process.argv.includes("--ease") ? q * q * (3 - 2 * q) : 1); save(label, `${tier}.clip.${String(s + 1).padStart(3, "0")}`, got.picture); numbers[`${label}.${tier}.clip.${s}`] = { head: got.numbers.head, jawOpen: got.numbers.jawOpen }; }
      const last = await shot("rest", 0, 26.3);
      save(label, `${tier}.clip.${String(n + 1).padStart(3, "0")}`, last.picture);
    }
    console.log(`${label} ${tier}: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
}
fs.writeFileSync(path.join(out, "numbers.json"), JSON.stringify({ served: [...new Set(served)], numbers }, null, 1));
await browser.close();
stop();
process.exit(0);
