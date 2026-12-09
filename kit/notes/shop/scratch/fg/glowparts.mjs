// SCRATCH PRINT, NO BAR, NO ROW (the lead's B5226 (3)(a)): row (c) of tests/shop.flareglow.browser.test.ts by parts.
// The same take, tick, size, view, end, ring and cloth as the row; the film still drawn again with one part
// changed at a time IN THE PAGE (a light or a shape given no layer of the camera's, as the row's own bare frame
// does; the grade's gain and curve set at the last pass's uniforms). No src line is changed. Writes /dev/shm/gp.
import { writeFileSync, appendFileSync } from "node:fs";
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const cfg = config();
const TAKE = "gag.use.flare.strike", TICK = 950, SIZE = { width: 1360, height: 765 };
const FRAME = TICK / (cfg.clock.tickHz / cfg.clock.captureFps);
const RING = { from: 25, to: 55 }, BRIGHT_R = 240, ABOUT = { left: 91, up: 91, right: 91, down: 91 }, CLOTH_ABOUT_PX = 2;
const OUT = "/dev/shm/gp";
const log = (s) => { console.log(s); appendFileSync(`${OUT}/glowparts.txt`, s + "\n"); };
const t0 = Date.now();
const secs = () => ((Date.now() - t0) / 1000).toFixed(1);

const setup = async (page, { end }) => page.evaluate(async ({ seed, take, frame, tick, about, end }) => {
  const w = window, v = w.vrPoker;
  const made = await v.makeTake({ preset: take, seed });
  await v.loadTake(made.text);
  let scene = w.vrPokerWorld.lights.group;
  while (scene.parent) scene = scene.parent;
  let lens = null, rend = null;
  const was = scene.onBeforeRender;
  scene.onBeforeRender = function (...a) {
    if (!rend && a[0] && typeof a[0].render === "function") rend = a[0];
    if (!lens && a[2] && a[2].isPerspectiveCamera) lens = { inverse: Array.from(a[2].matrixWorldInverse.elements), projection: Array.from(a[2].projectionMatrix.elements) };
    return was.apply(this, a);
  };
  const url = await v.still("eyes", frame);
  scene.onBeforeRender = was;
  const drawn = w.vrPokerShop && typeof w.vrPokerShop.flare === "function" ? w.vrPokerShop.flare() : null;
  const tip = drawn && Array.isArray(drawn.tip) ? [drawn.tip[0], drawn.tip[1], drawn.tip[2]] : null;
  const row = v.state()?.shop?.flare ?? null;
  const burn = { light: drawn && Number.isFinite(drawn.light) ? Number(drawn.light) : 0, since: row?.since ?? null, until: row?.until ?? null };
  const g = { scene, rend, gradeMode: "as is", gradeSeen: 0, saved: new Map(), scale: null };
  w.__gp = g;
  if (rend) {
    const real = rend.render;
    rend.render = function (sc, cam) {
      sc.traverse((o) => {
        const u = o.material && o.material.uniforms;
        if (u && u.gain && u.curve && u.tSum && u.lift) {
          g.gradeSeen++;
          g.gradeWas = { gain: [u.gain.value.x, u.gain.value.y, u.gain.value.z], lift: [u.lift.value.x, u.lift.value.y, u.lift.value.z], curve: u.curve.value, exposure: u.exposure.value, saturation: u.saturation.value };
          if (g.gradeMode === "gain" || g.gradeMode === "both") u.gain.value.set(1, 1, 1);
          if (g.gradeMode === "curve" || g.gradeMode === "both") u.curve.value = 0;
        }
      });
      return real.call(this, sc, cam);
    };
  }
  const ofFlare = (o) => { let p = o; while (p) { if (typeof p.name === "string" && p.name.startsWith("shop.flare")) return true; p = p.parent; } return false; };
  g.kinds = {
    flareShapes: (o) => ofFlare(o) && (o.isMesh || o.isSprite || o.isPoints || o.isLine),
    flareLights: (o) => o.isLight && typeof o.name === "string" && /flare/i.test(o.name),
    roomLights: (o) => o.isLight && !(typeof o.name === "string" && /flare/i.test(o.name)),
  };
  const through = (m, p) => [0, 1, 2, 3].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r] * p[3]);
  const img = new Image(); img.src = url; await img.decode();
  const pxOf = (at) => { if (!at || !lens) return null; const q = through(lens.projection, through(lens.inverse, [at[0], at[1], at[2], 1])); return q[3] > 0 ? [((q[0] / q[3] + 1) / 2) * img.naturalWidth, ((1 - q[1] / q[3]) / 2) * img.naturalHeight] : null; };
  const point = pxOf(tip);
  const about_ = end ?? (point ? { x: Math.round(point[0]), y: Math.round(point[1]) } : null);
  g.box = about_ ? { x0: about_.x - about.left, y0: about_.y - about.up, x1: about_.x + about.right, y1: about_.y + about.down } : null;
  g.read = async (u) => {
    const im = new Image(); im.src = u; await im.decode();
    const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
    const bw = g.box.x1 - g.box.x0 + 1, bh = g.box.y1 - g.box.y0 + 1;
    const d = x.getImageData(g.box.x0, g.box.y0, bw, bh).data; const rgb = [];
    for (let i = 0; i < bw * bh; i++) rgb.push(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
    return rgb;
  };
  const lights = []; const shapes = [];
  scene.traverse((o) => {
    if (o.isLight) lights.push({ name: o.name || "(no name)", type: o.type, intensity: o.intensity, colour: o.color ? o.color.getHexString() : null, visible: o.visible, mask: o.layers.mask });
    if (g.kinds.flareShapes(o)) shapes.push(`${o.name || o.type}${o.visible ? "" : " (not visible)"}`);
  });
  return { w: img.naturalWidth, h: img.naturalHeight, tip, point, burn, box: g.box, lights, shapes, hasRend: !!rend, rgb: g.box ? await g.read(url) : [] };
}, { seed: cfg.seed, take: TAKE, frame: FRAME, tick: TICK, about: ABOUT, end });

const draw = async (page, spec) => page.evaluate(async ({ frame, spec }) => {
  const g = window.__gp, v = window.vrPoker;
  const out = { shapes: 0, lights: [] };
  g.scene.traverse((o) => {
    for (const k of spec.hide) if (g.kinds[k](o)) { if (!g.saved.has(o)) g.saved.set(o, o.layers.mask); o.layers.mask = 0; if (o.isLight) out.lights.push(o.name || o.type); else out.shapes++; }
  });
  let flare = null; g.scene.traverse((o) => { if (o.isLight && o.name === "world.light.flare") flare = o; });
  let scaled = null;
  if (spec.scale !== null && flare) {
    let held = flare.intensity;
    Object.defineProperty(flare, "intensity", { configurable: true, enumerable: true, get() { return held; }, set(x) { held = x * spec.scale; } });
  }
  g.gradeMode = spec.grade; g.gradeSeen = 0;
  const url = await v.still("eyes", frame);
  const gradeSeen = g.gradeSeen; const gradeWas = g.gradeWas;
  g.gradeMode = "as is";
  if (spec.scale !== null && flare) { scaled = flare.intensity; delete flare.intensity; flare.intensity = scaled / spec.scale; }
  const flareNow = flare ? flare.intensity : null;
  for (const [o, m] of g.saved) o.layers.mask = m;
  g.saved.clear();
  return { out, gradeSeen, gradeWas, scaled, flareNow, rgb: await g.read(url) };
}, { frame: FRAME, spec });

const DRAWS = [
  { name: "0 AS THE ROW DRAWS IT", hide: [], grade: "as is", scale: null },
  { name: "1 THE FLARE'S OWN LIGHT ALONE (every light not named for the flare given no layer; the flare's shapes drawn)", hide: ["roomLights"], grade: "as is", scale: null },
  { name: "2 THE ROOM'S LIGHTS ALONE (the light named for the flare given no layer; the flare's shapes drawn)", hide: ["flareLights"], grade: "as is", scale: null },
  { name: "3 THE GRADE OFF (gain 1 1 1 and no tone curve at the last pass; every light and shape)", hide: [], grade: "both", scale: null },
  { name: "4 the grade's gain alone off (gain 1 1 1, the curve kept)", hide: [], grade: "gain", scale: null },
  { name: "5 the grade's tone curve alone off (the gain kept)", hide: [], grade: "curve", scale: null },
  { name: "6 the shop's flare shapes not drawn (every light)", hide: ["flareShapes"], grade: "as is", scale: null },
  { name: "7 the flare's light alone and the shop's flare shapes not drawn", hide: ["roomLights", "flareShapes"], grade: "as is", scale: null },
  { name: "8 neither the flare's light nor the shop's flare shapes (the room alone)", hide: ["flareLights", "flareShapes"], grade: "as is", scale: null },
  { name: "9 no light at all, the flare's shapes drawn", hide: ["roomLights", "flareLights"], grade: "as is", scale: null },
  { name: "10 the flare's light at 0.5 of its strength (print only; the knob is the light's)", hide: [], grade: "as is", scale: 0.5 },
  { name: "11 the flare's light at 0.25 of its strength (print only; the knob is the light's)", hide: [], grade: "as is", scale: 0.25 },
];

const film = await openPage({ ...SIZE, tier: "film", seed: cfg.seed, query: { preset: TAKE } });
let first, reads = [];
try {
  first = await setup(film.page, { end: null });
  log(`MEASURED [${secs()} s] film still ${first.w}x${first.h}, ${TAKE}, tick ${TICK}, frame ${FRAME}: the drawer's light ${first.burn.light}, the world's flare row since ${first.burn.since} until ${first.burn.until}; the tip ${JSON.stringify(first.tip)}, its point ${JSON.stringify(first.point)}; the part read ${JSON.stringify(first.box)}; the renderer reached ${first.hasRend}`);
  log(`MEASURED the lights in the scene at that draw (${first.lights.length}): ${first.lights.map((l) => `${l.name} ${l.type} ${Number(l.intensity).toFixed(3)} #${l.colour}${l.visible ? "" : " not visible"}`).join("; ")}`);
  log(`MEASURED the shop's flare shapes in the scene (${first.shapes.length}): ${[...new Set(first.shapes)].join(", ")}`);
  writeFileSync(`${OUT}/first.json`, JSON.stringify({ ...first, rgb: undefined }));
  for (const spec of DRAWS) {
    const t = Date.now();
    const r = await draw(film.page, spec);
    reads.push({ spec, r });
    log(`DREW [${secs()} s, ${((Date.now() - t) / 1000).toFixed(1)} s the draw] ${spec.name}: left out ${r.out.shapes} shapes and ${r.out.lights.length} lights${r.out.lights.length ? ` (${r.out.lights.join(", ")})` : ""}; the grade's pass met ${r.gradeSeen} times, its numbers as the game set them ${JSON.stringify(r.gradeWas)}${spec.scale !== null ? `; the flare's light drawn at ${r.scaled}, set back to ${r.flareNow}` : ""}`);
    writeFileSync(`${OUT}/reads.json`, JSON.stringify(reads));
  }
} finally { await film.close(); }

const END = { x: Math.round(first.point[0]), y: Math.round(first.point[1]) };
const BOX = first.box;
const rough = await openPage({ ...SIZE, tier: "rough", seed: cfg.seed, query: { preset: TAKE } });
let bare;
try {
  const s = await setup(rough.page, { end: END });
  const r = await draw(rough.page, { hide: ["flareShapes", "flareLights"], grade: "as is", scale: null });
  bare = r.rgb;
  log(`MEASURED [${secs()} s] rough still with no piece of the flare: left out ${r.out.shapes} shapes and ${r.out.lights.length} lights (${r.out.lights.join(", ")}); its part read ${JSON.stringify(s.box)}; its tip's point ${JSON.stringify(s.point)}`);
} finally { await rough.close(); }
writeFileSync(`${OUT}/bare.json`, JSON.stringify(bare));

const bw = BOX.x1 - BOX.x0 + 1;
const at = (rgb, x, y, ch) => rgb[((y - BOX.y0) * bw + (x - BOX.x0)) * 3 + ch];
const green = (x, y) => at(bare, x, y, 1) > at(bare, x, y, 0);
const cloth = (x, y) => { for (let dy = -CLOTH_ABOUT_PX; dy <= CLOTH_ABOUT_PX; dy++) for (let dx = -CLOTH_ABOUT_PX; dx <= CLOTH_ABOUT_PX; dx++) if (!green(x + dx, y + dy)) return false; return true; };
const ringPx = [];
for (let y = END.y - RING.to; y <= END.y + RING.to; y++) for (let x = END.x - RING.to; x <= END.x + RING.to; x++) { const far = Math.hypot(x - END.x, y - END.y); if (far < RING.from || far > RING.to || !cloth(x, y)) continue; ringPx.push([x, y]); }
log(`MEASURED the end x ${END.x}, y ${END.y}; the ring ${RING.from} to ${RING.to} px, its cloth px ${ringPx.length} (above the end ${ringPx.filter((p) => p[1] < END.y).length}, at or below it ${ringPx.filter((p) => p[1] >= END.y).length})`);
const part = (rgb, px) => {
  const n = px.length; let over = 0, full = 0, sr = 0, sg = 0, sb = 0; const rs = [];
  for (const [x, y] of px) { const r = at(rgb, x, y, 0); rs.push(r); if (r > BRIGHT_R) over++; if (r === 255) full++; sr += r; sg += at(rgb, x, y, 1); sb += at(rgb, x, y, 2); }
  rs.sort((a, b) => a - b);
  return `${over} of ${n}, ${(over / Math.max(1, n)).toFixed(3)} (R 255 on ${full}; mean R ${(sr / n).toFixed(1)} G ${(sg / n).toFixed(1)} B ${(sb / n).toFixed(1)}; R least ${rs[0]}, middle ${rs[n >> 1]}, most ${rs[n - 1]})`;
};
const up = ringPx.filter((p) => p[1] < END.y), down = ringPx.filter((p) => p[1] >= END.y);
log(`PRINT the first still of the page (as the row draws it): R over ${BRIGHT_R}: the ring ${part(first.rgb, ringPx)}`);
for (const { spec, r } of reads) log(`PRINT ${spec.name}: R over ${BRIGHT_R}: THE RING ${part(r.rgb, ringPx)}; ABOVE THE END ${part(r.rgb, up)}; BELOW IT ${part(r.rgb, down)}`);
log(`DONE [${secs()} s]`);
