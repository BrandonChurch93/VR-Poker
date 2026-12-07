// B1716 (1): what a list of pixels of one frame lie on, and which of the heads' shapes moves them.
// A reading: nothing in the tree is opened for writing; the page is the tree's own built page.
//   node <this> --frame 2280 --size 1280x720 --px "634,347;640,350" [--ctl "552,165;675,358"] --out file.json
// 1. The frame is drawn with the heads' shapes out of the lamp's pass and in it, three times each in turn
//    (off, on, off, on, off, on): the sha256 of each, so a difference that follows the order of drawing and
//    not the switch would show.
// 2. Each casting shape under a head mount is switched out alone, the rest in: the count of pixels that then
//    differ from the picture with all in.
// 3. A ray through the middle of each pixel from the camera of the last draw: every visible mesh's triangles
//    (morphs and bones applied by the mesh's own getVertexPosition, instances by their own matrices) are met
//    with it; the three nearest hits are named with the chain of names above them.
import { resolve, join } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const [width, height] = a.flag("size", "1280x720").split("x").map(Number);
const preset = a.flag("preset", "hand.whole");
const view = a.flag("view", "room.v1");
const frame = Number(a.flag("frame", "2280"));
const only = a.flag("only", "^(head|eyeball_[LR](_\\d+)?)$");
const more = Object.fromEntries(a.flag("query", "headsCast=1").split("&").filter(Boolean).map((kv) => kv.split("=")));
const pts = (s) => s.split(";").filter(Boolean).map((p) => p.split(",").map(Number));
const px = pts(a.flag("px", ""));
const ctl = pts(a.flag("ctl", ""));
const out = a.flag("out", "");
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset, ...more } });
const pngOf = (url) => Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
const sha = (url) => createHash("sha256").update(pngOf(url)).digest("hex");
try {
  await page.evaluate(async ({ seed, PRESET }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    v.still("room.v1", 0);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    window.__pw = { scene, game: scene.getObjectByName("the game"), cams: [] };
  }, { seed: cfg.seed, PRESET: preset });
  const got = await page.evaluate(async ({ f, view, only, px, ctl, W, H }) => {
    const v = window.vrPoker;
    const S = window.__pw;
    const heads = [];
    const walk = (o, under) => {
      const u = under || /^(sal|vince|donnie)_head_mount$/.test(o.name);
      if (u && (o.isMesh || o.isPoints || o.isLine) && o.castShadow && (!only || new RegExp(only).test(o.name))) heads.push(o);
      for (const c of o.children) walk(c, u);
    };
    walk(S.game, false);
    const chain = (o) => { const n = []; for (let p = o; p; p = p.parent) n.push(p.name || p.type); return n.slice(0, 7).join(" < "); };
    v.still(view, f);
    const urls = [];
    for (let i = 0; i < 3; i++) {
      for (const o of heads) o.castShadow = false;
      urls.push(["off", v.still(view, f)]);
      for (const o of heads) o.castShadow = true;
      urls.push(["on", v.still(view, f)]);
    }
    const alone = [];
    for (const h of heads) {
      h.castShadow = false;
      alone.push([chain(h), v.still(view, f)]);
      h.castShadow = true;
    }
    // the camera of the last draw of the whole scene
    let cam = null;
    const was = S.scene.onBeforeRender;
    S.scene.onBeforeRender = (r, s, c) => { if (c && c.isPerspectiveCamera) cam = c; };
    const last = v.still(view, f);
    S.scene.onBeforeRender = was;
    if (!cam) return { err: "no camera seen at the scene's draw", urls, alone, last };
    const V3 = S.scene.position.constructor;
    const M4 = S.scene.matrixWorld.constructor;
    const rays = [...px.map((p) => ["px", p]), ...ctl.map((p) => ["ctl", p])].map(([kind, [x, y]]) => {
      const o = new V3().setFromMatrixPosition(cam.matrixWorld);
      const d = new V3((x + 0.5) / W * 2 - 1, 1 - (y + 0.5) / H * 2, 0.5).unproject(cam).sub(o).normalize();
      return { kind, x, y, o, d, hits: [] };
    });
    const seen = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    let meshes = 0, tris = 0, notRead = [];
    const A = new V3(), B = new V3(), C = new V3(), e1 = new V3(), e2 = new V3(), pv = new V3(), tv = new V3(), qv = new V3();
    const meet = (ray, name, extra) => {
      e1.subVectors(B, A); e2.subVectors(C, A);
      pv.crossVectors(ray.d, e2);
      const det = e1.dot(pv);
      if (Math.abs(det) < 1e-14) return;
      const inv = 1 / det;
      tv.subVectors(ray.o, A);
      const u = tv.dot(pv) * inv; if (u < 0 || u > 1) return;
      qv.crossVectors(tv, e1);
      const w = ray.d.dot(qv) * inv; if (w < 0 || u + w > 1) return;
      const t = e2.dot(qv) * inv; if (t <= 0) return;
      ray.hits.push({ t, front: det > 0, ...extra, name });
    };
    const each = [];
    S.scene.traverse((o) => { if (o.isMesh && seen(o) && cam.layers.test(o.layers)) each.push(o); else if ((o.isPoints || o.isLine || o.isSprite) && seen(o)) notRead.push(chain(o)); });
    for (const m of each) {
      const g = m.geometry;
      const pos = g.attributes.position;
      if (!pos) continue;
      if (m.isBatchedMesh) { notRead.push("batched: " + chain(m)); continue; }
      meshes++;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      const mat = mats[0] || {};
      const extra = { transparent: !!mat.transparent, side: mat.side, colorWrite: mat.colorWrite !== false, opacity: mat.opacity, material: mat.name || mat.type };
      const n = pos.count;
      const local = new Float32Array(n * 3);
      const p = new V3();
      for (let i = 0; i < n; i++) { m.getVertexPosition(i, p); local[i * 3] = p.x; local[i * 3 + 1] = p.y; local[i * 3 + 2] = p.z; }
      const idx = g.index;
      const dr = g.drawRange;
      const total = idx ? idx.count : n;
      const from = Math.max(0, dr.start), to = Math.min(total, dr.count === Infinity ? total : dr.start + dr.count);
      const mats4 = [];
      if (m.isInstancedMesh) { for (let k = 0; k < m.count; k++) { const im = new M4(); m.getMatrixAt(k, im); mats4.push(new M4().multiplyMatrices(m.matrixWorld, im)); } }
      else mats4.push(m.matrixWorld);
      const world = new Float32Array(n * 3);
      const name = chain(m);
      for (const mw of mats4) {
        for (let i = 0; i < n; i++) { p.set(local[i * 3], local[i * 3 + 1], local[i * 3 + 2]).applyMatrix4(mw); world[i * 3] = p.x; world[i * 3 + 1] = p.y; world[i * 3 + 2] = p.z; }
        for (let k = from; k + 2 < to; k += 3) {
          const ia = idx ? idx.getX(k) : k, ib = idx ? idx.getX(k + 1) : k + 1, ic = idx ? idx.getX(k + 2) : k + 2;
          A.set(world[ia * 3], world[ia * 3 + 1], world[ia * 3 + 2]);
          B.set(world[ib * 3], world[ib * 3 + 1], world[ib * 3 + 2]);
          C.set(world[ic * 3], world[ic * 3 + 1], world[ic * 3 + 2]);
          tris++;
          for (const ray of rays) { const was = ray.hits.length; meet(ray, name, extra); if (ray.hits.length > was && m.isSkinnedMesh && g.attributes.skinIndex) { const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const bones = [ia, ib, ic].map((v) => { let best = 0, bw = -1; for (let c = 0; c < 4; c++) { const w = sw.getComponent(v, c); if (w > bw) { bw = w; best = si.getComponent(v, c); } } return m.skeleton.bones[best].name + " " + bw.toFixed(2); }); ray.hits[ray.hits.length - 1].bones = bones.join(", "); } }
        }
      }
    }
    return {
      urls, alone, last, meshes, tris, notRead: [...new Set(notRead)].slice(0, 40), heads: heads.map(chain),
      camera: { fov: cam.fov, aspect: cam.aspect, view: cam.view ? "has a view offset" : null, at: new V3().setFromMatrixPosition(cam.matrixWorld).toArray() },
      rays: rays.map((r) => ({ kind: r.kind, x: r.x, y: r.y, hits: r.hits.sort((p, q) => p.t - q.t).slice(0, 4).map((h) => ({ ...h, t: Math.round(h.t * 10000) / 10000 })) })),
    };
  }, { f: frame, view, only, px, ctl, W: width, H: height });
  const res = { tier, width, height, preset, view, frame, ...got };
  res.urls = got.urls.map(([k, u]) => [k, sha(u)]);
  res.last = sha(got.last);
  const dir = resolve(a.flag("pngs", "out/work/b1348/where"));
  mkdirSync(dir, { recursive: true });
  got.urls.forEach(([k, u], i) => writeFileSync(join(dir, `${i}.${k}.png`), pngOf(u)));
  got.alone.forEach(([name, u], i) => writeFileSync(join(dir, `alone.${i}.png`), pngOf(u)));
  res.alone = got.alone.map(([name, u], i) => ({ shapeOutAlone: name, file: `alone.${i}.png`, sha256: sha(u) }));
  if (out) writeFileSync(resolve(out), JSON.stringify(res, null, 1));
  console.log(JSON.stringify(res, null, 1));
} finally { await close(); }
