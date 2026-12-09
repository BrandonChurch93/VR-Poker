// B5404 (4): ONE draw of the frame gag.use.flare.strike, tick 950, 1360x765 from the seat, in flat part colours,
// to name the part at a px. Usage: node flat.mjs [rough,film]. No src line is changed by this tool.
// How: the still is drawn as ever (v.still("eyes", frame)); the renderer and the camera of the LAST render of the
// world's scene in it are kept; then the same scene, as that still left it, is drawn once more into an 8-bit target
// of the still's size with no samples and no tone mapping, every Mesh given a MeshBasicMaterial whose colour is its
// own number (one number for each mesh and each of its materials). Two layers are read from that one frame:
//   front: every mesh as a flat thing, the see-through ones too (a glass hides what is behind it);
//   solid: the meshes whose material is see-through (transparent, or no depth written) left out.
// Left out of both and named: sprites, points, lines, and meshes drawn by a ShaderMaterial (their corners are
// placed by their own program, which a flat material does not have). A material that moves its corners in
// onBeforeCompile is drawn where its plain corners are (UNKNOWN which do), and a material cut out by alphaTest
// is drawn whole (named beside its part); the flat layer is set against the
// still's own px by the count printed at the end (px where the still's Lum steps by 24 or more to its right
// neighbour and the front layer's part changes within 2 px).
import { appendFileSync, writeFileSync, mkdirSync } from "node:fs";
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const cfg = config();
const TAKE = "gag.use.flare.strike", TICK = 950, SIZE = { width: 1360, height: 765 };
const PER = cfg.clock.tickHz / cfg.clock.captureFps;
const OUT = "/dev/shm/gp/flat";
mkdirSync(OUT, { recursive: true });
const log = (s) => { console.log(s); appendFileSync(`${OUT}/flat.txt`, s + "\n"); };
// The places two readers named (x0, y0, x1, y1), px of 1360x765.
const PLACES = [
  ["the drop-shaped piece over the middle man's right hand", 768, 376, 790, 396],
  ["round the drop-shaped piece", 740, 350, 820, 460],
  ["the right man's collar, the upright line (film)", 1290, 329, 1310, 355],
  ["the right man's forearm, the slanting line", 1180, 550, 1359, 660],
  ["the stick's lower end and the glass", 846, 598, 888, 635],
  ["the glass and the stick, wider", 830, 560, 930, 700],
  ["the pale specks by the burning end", 793, 511, 830, 530],
  ["the burning end", 818, 535, 842, 560],
];
for (const tier of (process.argv[2] ?? "rough,film").split(",")) {
  const t0 = Date.now();
  const { page, close } = await openPage({ ...SIZE, tier, seed: cfg.seed, query: { preset: TAKE } });
  try {
    const r = await page.evaluate(async ({ frame, take, seed }) => {
      const w = window, v = w.vrPoker;
      const made = await v.makeTake({ preset: take, seed });
      await v.loadTake(made.text);
      let scene = w.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      const was = scene.onBeforeRender; let rnd = null, cam = null, renders = 0, rtSeen = null;
      scene.onBeforeRender = function (...a) { rnd = a[0]; cam = a[2]; renders++; const t = rnd.getRenderTarget(); if (t && t.isWebGLRenderTarget && !t.isWebGLCubeRenderTarget) rtSeen = t; return was.apply(this, a); };
      const url = await v.still("eyes", frame);
      scene.onBeforeRender = was;
      const im = new Image(); im.src = url; await im.decode();
      const W = im.naturalWidth, H = im.naturalHeight;
      // three's classes, taken from things the page already holds (the built page gives no module to a tool).
      let Basic = null, Target = rtSeen ? rtSeen.constructor : null;
      scene.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (!Basic && m && m.isMeshBasicMaterial) Basic = m.constructor; if (!Target && o.isLight && o.shadow && o.shadow.map && o.shadow.map.isWebGLRenderTarget) Target = o.shadow.map.constructor; });
      if (!Basic || !Target) return { err: `no class in the page: MeshBasicMaterial ${!!Basic}, WebGLRenderTarget ${!!Target}`, W, H, renders };
      const rt0 = rnd.getRenderTarget();
      const Color = new Basic().color.constructor, Vector3 = scene.position.constructor;
      const THREE = { MeshBasicMaterial: Basic, WebGLRenderTarget: Target, Color, Vector3, FrontSide: 0 };
      const names = [], rows = [], left = [], saved = [];
      const pathOf = (o) => { const p = []; for (let q = o; q && q.parent; q = q.parent) p.push(q.name || q.type); return p.reverse().join(" / "); };
      const seeThrough = (m) => !!(m && (m.transparent || m.depthWrite === false));
      const flat = (id, src) => { const m = new THREE.MeshBasicMaterial({ toneMapped: false, fog: false }); m.color.setRGB((id & 255) / 255, ((id >> 8) & 255) / 255, ((id >> 16) & 255) / 255, "srgb-linear"); m.side = src && src.side !== undefined ? src.side : THREE.FrontSide; return m; };
      scene.traverse((o) => {
        if (o.isSprite || o.isPoints || o.isLine) { saved.push({ o, mask: o.layers.mask }); if (o.visible) left.push(`${o.type} ${pathOf(o)}`); return; }
        if (!o.isMesh) return;
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        if (ms.some((m) => m && (m.isShaderMaterial || m.isRawShaderMaterial))) { saved.push({ o, mask: o.layers.mask }); left.push(`ShaderMaterial ${pathOf(o)}`); return; }
        if (ms.every((m) => !m || m.colorWrite === false || m.visible === false)) { saved.push({ o, mask: o.layers.mask }); left.push(`writes no colour ${pathOf(o)}`); return; }
        const ids = ms.map((m, i) => { names.push(`${pathOf(o)} [${o.type}${o.isSkinnedMesh ? ", skinned" : ""}${o.isInstancedMesh ? ", instanced " + o.count : ""}; material ${i} ${m ? (m.name || m.type) : "none"}${seeThrough(m) ? ", see-through" : ""}${m && m.alphaTest > 0 ? ", cut out by alphaTest (drawn whole here)" : ""}]`); return names.length; });
        rows.push({ o, ms, ids, thin: ms.every(seeThrough), mat: o.material, ic: o.instanceColor, mask: o.layers.mask });
      });
      const target = new THREE.WebGLRenderTarget(W, H, { depthBuffer: true, samples: 0, generateMipmaps: false });
      const camera = cam.clone(); camera.matrixWorld.copy(cam.matrixWorld); camera.matrixWorldInverse.copy(cam.matrixWorldInverse); camera.projectionMatrix.copy(cam.projectionMatrix); camera.projectionMatrixInverse.copy(cam.projectionMatrixInverse); camera.matrixAutoUpdate = false; camera.matrixWorldAutoUpdate = false;
      const keep = { xr: rnd.xr.enabled, shadow: rnd.shadowMap.autoUpdate, bg: scene.background, fogWas: scene.fog, clear: rnd.getClearColor(new THREE.Color()), alpha: rnd.getClearAlpha(), auto: scene.matrixWorldAutoUpdate };
      const flats = rows.map((row) => row.ms.map((m, i) => flat(row.ids[i], m)));
      const layer = (solid) => {
        for (const s of saved) s.o.layers.mask = 0;
        rows.forEach((row, k) => { row.o.material = Array.isArray(row.mat) ? flats[k] : flats[k][0]; if (row.ic) row.o.instanceColor = null; if (solid && row.thin) row.o.layers.mask = 0; });
        rnd.xr.enabled = false; rnd.shadowMap.autoUpdate = false; scene.background = null; scene.fog = null; scene.matrixWorldAutoUpdate = false;
        rnd.setRenderTarget(target); rnd.setClearColor(0x000000, 0); rnd.clear(true, true, true);
        rnd.render(scene, camera);
        const buf = new Uint8Array(W * H * 4); rnd.readRenderTargetPixels(target, 0, 0, W, H, buf);
        rnd.setRenderTarget(rt0); rnd.xr.enabled = keep.xr; rnd.shadowMap.autoUpdate = keep.shadow; scene.background = keep.bg; scene.fog = keep.fogWas; rnd.setClearColor(keep.clear, keep.alpha); scene.matrixWorldAutoUpdate = keep.auto;
        rows.forEach((row) => { row.o.material = row.mat; if (row.ic) row.o.instanceColor = row.ic; row.o.layers.mask = row.mask; });
        for (const s of saved) s.o.layers.mask = s.mask;
        // The target's rows run from the bottom; the still's from the top.
        const ids = new Uint32Array(W * H);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((H - 1 - y) * W + x) * 4; ids[y * W + x] = buf[i] | (buf[i + 1] << 8) | (buf[i + 2] << 16); }
        return ids;
      };
      const front = layer(false), solid = layer(true);
      target.dispose(); flats.forEach((f) => f.forEach((m) => m.dispose()));
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const x2 = c.getContext("2d", { willReadFrequently: true }); x2.drawImage(im, 0, 0);
      const d = x2.getImageData(0, 0, W, H).data;
      const lum = new Float32Array(W * H); for (let i = 0; i < W * H; i++) lum[i] = 0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2];
      const b64 = (u8) => { let b = ""; for (let i = 0; i < u8.length; i += 0x8000) b += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(b); };
      return { W, H, renders, names, left, url, tick: v.state()?.tick ?? null, front: b64(new Uint8Array(front.buffer)), solid: b64(new Uint8Array(solid.buffer)), lum: b64(new Uint8Array(lum.buffer)), cam: { type: cam.type, pos: cam.getWorldPosition(new THREE.Vector3()).toArray() } };
    }, { frame: TICK / PER, take: TAKE, seed: cfg.seed });
    if (r.err) { log(`FAILED [${tier}] ${r.err}`); continue; }
    const { W, H } = r, N = W * H;
    const front = new Uint32Array(Buffer.from(r.front, "base64").buffer.slice(0)), solid = new Uint32Array(Buffer.from(r.solid, "base64").buffer.slice(0));
    const lumBuf = Buffer.from(r.lum, "base64"); const lum = new Float32Array(lumBuf.buffer.slice(lumBuf.byteOffset, lumBuf.byteOffset + lumBuf.byteLength));
    writeFileSync(`${OUT}/${tier}.front.u32`, Buffer.from(front.buffer)); writeFileSync(`${OUT}/${tier}.solid.u32`, Buffer.from(solid.buffer));
    writeFileSync(`${OUT}/${tier}.names.json`, JSON.stringify(r.names)); writeFileSync(`${OUT}/${tier}.seat.png`, Buffer.from(r.url.split(",")[1], "base64"));
    const name = (id) => (id === 0 ? "nothing drawn (the clear)" : r.names[id - 1] ?? `no name for ${id}`);
    log(`DREW [${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s] ${W}x${H}, tick ${r.tick}; the still took ${r.renders} renders of the world's scene; camera ${r.cam.type} at ${r.cam.pos.map((n) => n.toFixed(3)).join(" ")}; ${r.names.length} numbered parts; left out of both layers: ${r.left.length} (${[...new Set(r.left)].slice(0, 40).join("; ")})`);
    // The flat layer against the still: px where the still's Lum steps by 24 or more to the right neighbour, and
    // whether the front layer's part changes within 2 px of it in the row.
    let steps = 0, met = 0;
    for (let y = 0; y < H; y++) for (let x = 2; x < W - 3; x++) { if (Math.abs(lum[y * W + x] - lum[y * W + x + 1]) < 24) continue; steps++; let ch = false; for (let k = -2; k <= 2 && !ch; k++) if (front[y * W + x + k] !== front[y * W + x + k + 1]) ch = true; if (ch) met++; }
    log(`SET AGAINST THE STILL [${tier}] px where the still's Lum steps by 24 or more to its right neighbour: ${steps}; of them the front layer's part changes within 2 px in the row: ${met} (${(met / steps).toFixed(3)})`);
    let nothing = 0; for (let i = 0; i < N; i++) if (front[i] === 0) nothing++;
    log(`[${tier}] px of the front layer with nothing drawn: ${nothing} of ${N}`);
    for (const [what, x0, y0, x1, y1] of PLACES) {
      for (const [label, ids] of [["front", front], ["solid", solid]]) {
        const count = new Map(), box = new Map();
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const id = ids[y * W + x]; count.set(id, (count.get(id) ?? 0) + 1); const b = box.get(id) ?? [x, y, x, y]; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); box.set(id, b); }
        const rowsOut = [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, n]) => `${n} px (x ${box.get(id)[0]}-${box.get(id)[2]}, y ${box.get(id)[1]}-${box.get(id)[3]}) #${id} ${name(id)}`);
        log(`PLACE [${tier}, ${label}] ${what}, x ${x0}-${x1}, y ${y0}-${y1}, ${(x1 - x0 + 1) * (y1 - y0 + 1)} px: ${rowsOut.join(" | ")}`);
      }
    }
  } finally {
    await close();
  }
}
log("DONE");
