// Scratch (B4642): the hanging smoke's share over the far cloth and over the three men's faces, before and after the fit.
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
const tier = process.argv[2] ?? "rough";
const ticks = (process.argv[3] ?? "950,1500").split(",").map(Number);
const HEIGHTS = [0, 1, 2, 3, 4, 5, 6].map((i) => 1.25 + ((2.3 - 1.25) * (i + 0.5)) / 7);
const { page, close } = await openPage({ width: 1360, height: 765, tier, seed: 1987, query: { preset: "gag.use.flare.strike" } });
const KEEP = process.argv[4] === "keep";
const out = await page.evaluate(async ({ ticks, HEIGHTS, KEEP }) => {
  globalThis.__keep = KEEP;
  const w = window, v = w.vrPoker;
  const t = await v.makeTake({ preset: "gag.use.flare.strike", seed: 1987 });
  await v.loadTake(t.text);
  let scene = w.vrPokerWorld.lights.group; while (scene.parent) scene = scene.parent;
  const was = scene.onBeforeRender;
  const pxOf = async (url) => { const img = new Image(); img.src = url; await img.decode(); const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0); return { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data }; };
  const res = [];
  for (const tick of ticks) {
    const frame = tick / 2;
    let lens = null;
    scene.onBeforeRender = function (...a) { if (!lens && a[2] && a[2].isPerspectiveCamera) lens = { world: Array.from(a[2].matrixWorld.elements), inverse: Array.from(a[2].matrixWorldInverse.elements), projection: Array.from(a[2].projectionMatrix.elements), unproject: Array.from(a[2].projectionMatrixInverse.elements) }; return was.apply(this, a); };
    const all = await v.still("eyes", frame);
    const men = {}; const st = v.state();
    for (const m of ["Sal", "Vince", "Donnie"]) { const h = st?.men?.[m]?.headDrawn; if (h) men[m] = { p: Array.from(h.p), r: h.radiusM, half: Array.from(h.halfM) }; }
    let taken = 0;
    scene.onBeforeRender = function (...a) {
      scene.traverse((o) => {
        if (o.name !== "shop.flare.pieces" || !o.isMesh) return;
        const g = o.geometry, n = g.drawRange.count / 6, p = g.attributes.position, s = g.attributes.aSize, c = g.attributes.aColor;
        let k = 0;
        for (let i = 0; i < n; i++) { const y = p.getY(i * 4) + o.position.y; if (s.getX(i * 4) >= 2.6 * 0.75 - 1e-4 && HEIGHTS.some((h) => Math.abs(h - y) < 1e-4)) { k++; for (let q = 0; q < 4; q++) c.setW(i * 4 + q, 0); } }
        c.needsUpdate = true; taken = k;
      });
      return was.apply(this, a);
    };
    const noHaze = await v.still("eyes", frame);
    scene.onBeforeRender = was;
    const hid = [];
    scene.traverse((o) => { let p = o, of = false; while (p) { if (typeof p.name === "string" && p.name.startsWith("shop.flare")) of = true; p = p.parent; } if (of && (o.isMesh || o.isSprite || o.isPoints || o.isLine)) { hid.push([o, o.layers.mask]); o.layers.mask = 0; } });
    const bare = await v.still("eyes", frame);
    // The three men's heads as they are seen: each head's shapes painted one plain colour (they hide and shade as before), the flare's shapes still left out.
    const PAINT = { sal: [1, 0, 1], vince: [0, 1, 1], donnie: [1, 1, 0] };
    let plain = null; scene.traverse((o) => { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!plain && m && m.isMeshBasicMaterial) plain = m; });
    if (!plain) throw new Error("no plain material in the scene to copy");
    const swapped = []; const mounts = {};
    for (const [man, col] of Object.entries(PAINT)) {
      const mount = scene.getObjectByName(`${man}_head_mount`); if (!mount) continue;
      const paint = plain.clone(); paint.color.setRGB(col[0], col[1], col[2]); paint.map = null; paint.alphaMap = null; paint.envMap = null; paint.lightMap = null; paint.aoMap = null; paint.toneMapped = false; paint.fog = false; paint.transparent = false; paint.opacity = 1; paint.vertexColors = false; paint.depthTest = true; paint.depthWrite = true; paint.side = 2; paint.blending = 1; paint.needsUpdate = true;
      let k = 0; mount.traverse((o) => { if (o.isMesh) { swapped.push([o, o.material]); o.material = paint; k++; } });
      mounts[man] = k;
    }
    const headsUrl = await v.still("eyes", frame);
    for (const [o, m] of swapped) o.material = m;
    for (const [o, m] of hid) o.layers.mask = m;
    const A = await pxOf(all), N = await pxOf(noHaze), B = await pxOf(bare), HD = await pxOf(headsUrl);
    const W = A.w, H = A.h, L = lens;
    const eye = [L.world[12], L.world[13], L.world[14]];
    const mul = (m, x, y, z, ww) => [m[0] * x + m[4] * y + m[8] * z + m[12] * ww, m[1] * x + m[5] * y + m[9] * z + m[13] * ww, m[2] * x + m[6] * y + m[10] * z + m[14] * ww, m[3] * x + m[7] * y + m[11] * z + m[15] * ww];
    const landZ = new Float32Array(W * H).fill(NaN);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = mul(L.unproject, ((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2, 0.5, 1);
      const p = mul(L.world, u[0] / u[3], u[1] / u[3], u[2] / u[3], 1);
      const d = [p[0] / p[3] - eye[0], p[1] / p[3] - eye[1], p[2] / p[3] - eye[2]];
      if (!(d[1] < 0)) continue; const tt = (0.74 - eye[1]) / d[1]; if (!(tt > 0)) continue;
      const hx = eye[0] + d[0] * tt, hz = eye[2] + d[2] * tt;
      if (Math.hypot(hx, hz) <= 0.517) landZ[y * W + x] = hz;
    }
    const green = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) green[i] = !Number.isNaN(landZ[i]) && B.d[i * 4 + 1] > B.d[i * 4] ? 1 : 0;
    const sum = () => ({ n: 0, share: [0, 0, 0], drawn: [0, 0, 0], without: [0, 0, 0] });
    const add = (s, i) => { s.n++; for (let c = 0; c < 3; c++) { s.share[c] += A.d[i * 4 + c] - N.d[i * 4 + c]; s.drawn[c] += A.d[i * 4 + c]; s.without[c] += N.d[i * 4 + c]; } };
    const far = sum(), near = sum();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      let ok = 1; for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) if (!green[(y + dy) * W + x + dx]) { ok = 0; break; }
      if (!ok) continue; add(landZ[y * W + x] < 0 ? far : near, y * W + x);
    }
    const proj = (p) => { const c = mul(L.inverse, p[0], p[1], p[2], 1); const n = mul(L.projection, c[0], c[1], c[2], c[3]); return [((n[0] / n[3] + 1) / 2) * W, ((1 - n[1] / n[3]) / 2) * H]; };
    const faces = {};
    for (const [man, col] of Object.entries(PAINT)) {
      const s = sum(); let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x; let ok = true; let moved = 0;
        const low = col.indexOf(0);
        for (let c = 0; c < 3; c++) { moved = Math.max(moved, Math.abs(HD.d[i * 4 + c] - B.d[i * 4 + c])); if (c !== low && !(HD.d[i * 4 + c] > HD.d[i * 4 + low] + 40)) ok = false; }
        if (!ok || !(moved > 40)) continue; add(s, i); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      faces[man] = { shapes: mounts[man] ?? 0, box: [x0, y0, x1, y1], ...s };
    }
    res.push({ tick, taken, far, near, faces, headsUrl: globalThis.__keep ? headsUrl : null });
  }
  return res;
}, { ticks, HEIGHTS, KEEP });
if (KEEP) { const { writeFileSync } = await import("node:fs"); const { pngOf } = await import("/home/user/workspace/VR-Poker/tools/lib/page.mjs"); for (const r of out) if (r.headsUrl) writeFileSync(`/dev/shm/edge/heads.${tier}.${r.tick}.png`, pngOf(r.headsUrl)); }
await close();
const f = (s, k) => s[k].map((q) => (s.n ? q / s.n : 0)).map((q) => (q >= 0 ? "+" : "") + q.toFixed(2)).join(" ");
for (const r of out) {
  console.log(`${tier} tick ${r.tick}: sheets taken out ${r.taken}`);
  console.log(`  far cloth (the felt beyond the table's middle): ${r.far.n} px, the sheets' share [${f(r.far, "share")}], as drawn [${f(r.far, "drawn")}], without the sheets [${f(r.far, "without")}]`);
  console.log(`  near cloth: ${r.near.n} px, the sheets' share [${f(r.near, "share")}], as drawn [${f(r.near, "drawn")}], without the sheets [${f(r.near, "without")}]`);
  for (const [m, s] of Object.entries(r.faces)) console.log(`  ${m}'s head as seen (${s.shapes} shapes painted plain; px ${s.box.join(" ")}): ${s.n} px, the sheets' share [${f(s, "share")}], as drawn [${f(s, "drawn")}], without the sheets [${f(s, "without")}]`);
}
