// B2336 (2): what a man's eyeballs (and the thing in his mouth) change on a still when they cast. One page, one
// frame, five stills of the same view: (A) as it is, (B) the man's two eyeballs set to cast, (C) the eyeballs and
// the mouth's thing set to cast, (D) a control, his head set to cast nothing, (A again) as it was. The pictures are compared in the page and thrown away: only
// numbers leave it (the pixels that differ and the largest step of 255 on a channel, in each eye's box, in the
// rest of the head's box and in the rest of the picture; the draws; how often each shape went into which light's
// shadow map). `castShadow` is the one thing set, and it is put back.
//   node <this> [--man vince] [--thing toothpick] [--tier film] [--preset hand.whole] [--frame 960] [--size 1280x720] [--view room.v1] --out file.json
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const [width, height] = a.flag("size", "1280x720").split("x").map(Number);
const preset = a.flag("preset", "hand.whole");
const view = a.flag("view", "room.v1");
const frame = Number(a.flag("frame", "960"));
const man = a.flag("man", "vince");
const thing = a.flag("thing", "toothpick");
const out = resolve(a.flag("out", "out/work/cast_states.json"));
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset } });
try {
  const t0 = Date.now();
  const got = await page.evaluate(async ({ seed, PRESET, view, frame, man, thing }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const path = (o) => { const p = []; for (let q = o; q && q !== scene; q = q.parent) p.unshift(q.name || q.type); return p.join("/"); };
    const his = (o) => path(o).includes(`${man}.built`);
    const eyes = [], things = [], heads = [];
    scene.traverse((o) => {
      if (!o.isMesh || !his(o)) return;
      if (/^eyeball_[LR](_\d+)?$/.test(o.name)) eyes.push(o);
      else if (o.name === thing || o.name.startsWith(`${thing}_`)) things.push(o);
      else if (o.name === "head") heads.push(o);
    });
    if (eyes.length < 2 || heads.length !== 1) return { error: `found ${eyes.length} eyeballs and ${heads.length} heads of ${man}` };
    const watched = [...eyes, ...things, ...heads];
    const was = new Map(watched.map((o) => [o, o.castShadow]));
    // The view's camera, from the scene's own hook; the shadow draws of the watched shapes, by light.
    let camera = null;
    const sceneBefore = scene.onBeforeRender;
    scene.onBeforeRender = function (...given) { camera = given[2]; return sceneBefore.apply(this, given); };
    let tally = {};
    const lightOf = (cam) => { let name = "a shadow camera of no light found"; scene.traverse((o) => { if (o.isLight && o.shadow && o.shadow.camera === cam) name = o.name || o.type; }); return name; };
    const lightNames = new Map();
    const undo = [];
    for (const o of watched) {
      const had = Object.prototype.hasOwnProperty.call(o, "onBeforeShadow"), s0 = o.onBeforeShadow;
      o.onBeforeShadow = function (...given) {
        if (!lightNames.has(given[3])) lightNames.set(given[3], lightOf(given[3]));
        const k = `${lightNames.get(given[3])} | ${o.name}`; tally[k] = (tally[k] ?? 0) + 1; return s0.apply(this, given);
      };
      undo.push(() => { if (had) o.onBeforeShadow = s0; else delete o.onBeforeShadow; });
    }
    const pixels = async (url) => {
      const bmp = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
      const c = new OffscreenCanvas(bmp.width, bmp.height);
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(bmp, 0, 0);
      return { w: bmp.width, h: bmp.height, d: g.getImageData(0, 0, bmp.width, bmp.height).data };
    };
    const draw = async (name, set, off = []) => {
      for (const [o, c] of was) o.castShadow = c;
      for (const o of set) o.castShadow = true;
      for (const o of off) o.castShadow = false;
      tally = {};
      const t1 = performance.now();
      const url = v.still(view, frame);
      const stats = v.stats();
      return { name, url, px: await pixels(url), calls: stats.calls, triangles: stats.triangles, samples: stats.samples, shadowDraws: tally, ms: Math.round(performance.now() - t1) };
    };
    const A = await draw("A as it is", []);
    // The boxes, from the view's camera as the first still left it.
    const W = A.px.w, H = A.px.h;
    const toPx = (p) => { const q = p.clone().project(camera); return [(q.x * 0.5 + 0.5) * W, (1 - (q.y * 0.5 + 0.5)) * H, q.z]; };
    const right = heads[0].position.clone().setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    const clip = (b) => [Math.max(0, Math.floor(b[0])), Math.max(0, Math.floor(b[1])), Math.min(W, Math.ceil(b[2])), Math.min(H, Math.ceil(b[3]))];
    const eyeBox = (o) => {
      const s = o.geometry.boundingSphere; const c = s.center.clone().applyMatrix4(o.matrixWorld); const r = s.radius * o.matrixWorld.getMaxScaleOnAxis();
      const [x, y, z] = toPx(c); const [x2] = toPx(c.clone().addScaledVector(right, r)); const rp = Math.abs(x2 - x);
      return { name: o.name, box: clip([x - rp, y - rp, x + rp, y + rp]), centrePx: [Math.round(x * 10) / 10, Math.round(y * 10) / 10], radiusPx: Math.round(rp * 10) / 10, behindOrOff: z > 1 || z < -1 };
    };
    const headBox = (() => {
      const pos = heads[0].geometry.attributes.position; const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < pos.count; i++) { const p = [pos.getX(i), pos.getY(i), pos.getZ(i)]; for (let k = 0; k < 3; k++) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k]; } }
      let b = [Infinity, Infinity, -Infinity, -Infinity];
      for (let i = 0; i < 8; i++) { const c = right.clone().set(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]).applyMatrix4(heads[0].matrixWorld); const [x, y] = toPx(c); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }
      return clip(b);
    })();
    const eyeBoxes = eyes.map(eyeBox);
    const inBox = (b, x, y) => x >= b[0] && x < b[2] && y >= b[1] && y < b[3];
    const compare = (P, Q) => {
      const zones = {}; const zone = (k) => (zones[k] ??= { px: 0, largestStep: 0, sumStep: 0 });
      for (const e of eyeBoxes) zone(`${e.name}'s box`);
      zone("the rest of the head's box"); zone("the rest of the picture");
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4; const d = Math.max(Math.abs(P.d[i] - Q.d[i]), Math.abs(P.d[i + 1] - Q.d[i + 1]), Math.abs(P.d[i + 2] - Q.d[i + 2]), Math.abs(P.d[i + 3] - Q.d[i + 3]));
        if (!d) continue;
        const hit = eyeBoxes.filter((e) => inBox(e.box, x, y));
        const ks = hit.length ? hit.map((e) => `${e.name}'s box`) : [inBox(headBox, x, y) ? "the rest of the head's box" : "the rest of the picture"];
        for (const k of ks) { const z = zone(k); z.px++; z.sumStep += d; if (d > z.largestStep) z.largestStep = d; }
      }
      let all = 0, largest = 0;
      for (let i = 0; i < P.d.length; i += 4) { const d = Math.max(Math.abs(P.d[i] - Q.d[i]), Math.abs(P.d[i + 1] - Q.d[i + 1]), Math.abs(P.d[i + 2] - Q.d[i + 2]), Math.abs(P.d[i + 3] - Q.d[i + 3])); if (d) { all++; if (d > largest) largest = d; } }
      for (const z of Object.values(zones)) { z.meanStep = z.px ? Math.round((z.sumStep / z.px) * 100) / 100 : 0; delete z.sumStep; }
      return { wholePicture: { px: all, largestStep: largest, of: W * H }, zones };
    };
    const B = await draw("B the two eyeballs cast", eyes);
    const C = await draw("C the two eyeballs and the mouth's thing cast", [...eyes, ...things]);
    // A control, so that a count of 0 above is not the tool's blindness: his head, which casts, set to cast nothing.
    const D = await draw("D control: his head casts nothing", [], heads);
    const A2 = await draw("A again", []);
    scene.onBeforeRender = sceneBefore;
    for (const u of undo) u();
    for (const [o, c] of was) o.castShadow = c;
    const area = (b) => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
    const state = (s) => ({ name: s.name, calls: s.calls, triangles: s.triangles, samples: s.samples, shadowDraws: s.shadowDraws, ms: s.ms });
    return {
      frames: v.info().take.frames, size: [W, H],
      shapes: watched.map((o) => ({ path: path(o), castShadowAsItIs: was.get(o), userDataCastShadow: o.userData.castShadow ?? "not set" })),
      boxes: { eyes: eyeBoxes.map((e) => ({ ...e, areaPx: area(e.box) })), head: { box: headBox, areaPx: area(headBox) } },
      states: [state(A), state(B), state(C), state(D), state(A2)],
      compare: { "B against A": compare(A.px, B.px), "C against A": compare(A.px, C.px), "C against B": compare(B.px, C.px), "D (control) against A": compare(A.px, D.px), "A again against A": compare(A.px, A2.px) },
      sameBytesAagain: A.url === A2.url,
      urls: [A.url, B.url, C.url, D.url, A2.url],
    };
  }, { seed: cfg.seed, PRESET: preset, view, frame, man, thing });
  if (got.error) throw new Error(got.error);
  // The pictures are only summed here, never written.
  got.sha256 = got.urls.map((u) => createHash("sha256").update(Buffer.from(u.slice(u.indexOf(",") + 1), "base64")).digest("hex"));
  delete got.urls;
  got.ms = Date.now() - t0;
  got.what = { tier, width, height, preset, view, frame, man, thing };
  writeFileSync(out, JSON.stringify(got, null, 1));
  console.log(JSON.stringify(got, null, 1));
} finally { await close(); }
