// Scratch print (the lead's B5149 (1)(c)): film tick 950, the ring 25 to 55 px out from the bright end, read by
// tests/shop.flareglow.browser.test.ts's own cloth rule, term by term, and the same ring counted by part.
// The parts are found with no colour of the game's: each drawn shape gets a number, and the frame is drawn once
// per bit of that number with every shape white (bit set) or black (bit clear). Nothing of the repo is written.
import { openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { writeFileSync } from "node:fs";
const TAKE = "gag.use.flare.strike", TICK = 950, SEED = 1987, SIZE = { width: 1360, height: 765 };
const ABOUT = { left: 91, up: 91, right: 91, down: 91 }; // the test's own BOX_ABOUT_END: max(86+4, 85+6), max(55+4, 85+6), max(85+4, 85+6), 85+6
const OUT = process.argv[2] ?? "/tmp/fg/ringprint.json";

const read = async (tier, mode, end) => {
  const { page, close } = await openPage({ ...SIZE, tier, seed: SEED, query: { preset: TAKE } });
  try {
    return await page.evaluate(async ({ seed, take, frame, about, end, mode }) => {
      const w = window, v = w.vrPoker;
      const made = await v.makeTake({ preset: take, seed });
      await v.loadTake(made.text);
      let scene = w.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      let lens = null;
      const was = scene.onBeforeRender;
      scene.onBeforeRender = function (...a) { if (!lens && a[2] && a[2].isPerspectiveCamera) lens = { inverse: Array.from(a[2].matrixWorldInverse.elements), projection: Array.from(a[2].projectionMatrix.elements) }; return was.apply(this, a); };
      let url = await v.still("eyes", frame);
      scene.onBeforeRender = was;
      const drawn = w.vrPokerShop.flare();
      const tip = [drawn.tip[0], drawn.tip[1], drawn.tip[2]];
      const through = (m, p) => [0, 1, 2, 3].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r] * p[3]);
      const q = through(lens.projection, through(lens.inverse, [tip[0], tip[1], tip[2], 1]));
      const point = [((q[0] / q[3] + 1) / 2) * 1360, ((1 - q[1] / q[3]) / 2) * 765];
      const e = end ?? { x: Math.round(point[0]), y: Math.round(point[1]) };
      const box = { x0: e.x - about.left, y0: e.y - about.up, x1: e.x + about.right, y1: e.y + about.down };
      const bw = box.x1 - box.x0 + 1, bh = box.y1 - box.y0 + 1;
      const rgbOf = async (u) => { const img = new Image(); img.src = u; await img.decode(); const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0); const d = g.getImageData(box.x0, box.y0, bw, bh).data; const o = []; for (let i = 0; i < bw * bh; i++) o.push(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); return o; };
      const out = { point, end: e, box, urls: {} };
      if (mode === "film") { out.film = await rgbOf(url); out.urls.film = url; return out; }
      // The rough frame with no piece of the flare, as the row draws it.
      const isDrawn = (o) => o.isMesh || o.isSprite || o.isPoints || o.isLine;
      const flareOff = [];
      scene.traverse((o) => { let p = o, of = false; while (p) { if (typeof p.name === "string" && p.name.startsWith("shop.flare")) of = true; p = p.parent; } if (of && isDrawn(o)) { flareOff.push(o.name || o.type); o.layers.mask = 0; } });
      url = await v.still("eyes", frame);
      out.bare = await rgbOf(url); out.urls.bare = url; out.flareOff = flareOff.length;
      // The lights of the scene that carry "flare" in their name, as they stand on this frame (read, not changed).
      out.lights = [];
      scene.traverse((o) => { if (o.isLight && /flare/i.test(o.name || "")) out.lights.push({ name: o.name, type: o.type, intensity: o.intensity, visible: o.visible, colour: o.color ? o.color.getHexString() : null }); });
      // The parts: every drawn shape left in the frame gets a number from 1.
      const chain = (o) => { const n = []; let p = o; while (p) { n.push(p.name || p.type); p = p.parent; } return n.slice(0, 5).join(" < "); };
      const parts = [], skipped = [];
      scene.traverse((o) => {
        let vis = true, p = o; while (p) { if (!p.visible) vis = false; p = p.parent; }
        if (!isDrawn(o) || !vis || o.layers.mask === 0) return;
        const mats = [].concat(o.material || []);
        if (!o.isMesh || mats.some((m) => m.isRawShaderMaterial)) { skipped.push({ o, mask: o.layers.mask, name: chain(o), type: o.type }); return; }
        parts.push({ o, name: o.name || "(no name)", chain: chain(o), mats: mats.map((m) => `${m.name || "(no name)"} [${m.type}${m.transparent ? ", see-through" : ""}]`) });
      });
      for (const s of skipped) s.o.layers.mask = 0;
      const holders = parts.map(() => ({ value: 0 }));
      const olds = parts.map((p) => p.o.material);
      const patch = (orig, holder) => {
        const m = orig.clone();
        const prev = orig.onBeforeCompile;
        const alpha = orig.transparent ? "step(0.5, gl_FragColor.a)" : "1.0";
        m.onBeforeCompile = (s, r) => {
          if (prev) prev.call(orig, s, r);
          s.uniforms.uPartBit = holder;
          let f = s.fragmentShader.replace(/void\s+main\s*\(/, "uniform float uPartBit;\nvoid main(");
          const i = f.lastIndexOf("}");
          s.fragmentShader = f.slice(0, i) + `\n gl_FragColor = vec4(vec3(uPartBit), ${alpha});\n}` + f.slice(i + 1);
        };
        const key = orig.customProgramCacheKey ? orig.customProgramCacheKey() : "";
        m.customProgramCacheKey = () => `${key}|partbit|${alpha}`;
        m.fog = false; m.toneMapped = false; m.needsUpdate = true;
        return m;
      };
      parts.forEach((p, i) => { p.o.material = Array.isArray(olds[i]) ? olds[i].map((m) => patch(m, holders[i])) : patch(olds[i], holders[i]); });
      const mine = parts.map((p) => p.o.material);
      const bits = Math.ceil(Math.log2(parts.length + 1));
      out.bitFrames = [];
      for (let b = 0; b < bits; b++) {
        holders.forEach((h, i) => { h.value = ((i + 1) >> b) & 1; });
        const u = await v.still("eyes", frame);
        out.bitFrames.push(await rgbOf(u));
        if (b === 0) out.urls.bit0 = u;
      }
      // All white: what the bits can reach at all (a px no numbered shape draws stays dark here).
      holders.forEach((h) => { h.value = 1; });
      out.allWhite = await rgbOf(await v.still("eyes", frame));
      out.swapped = parts.filter((p, i) => p.o.material !== mine[i]).length;
      parts.forEach((p, i) => { p.o.material = olds[i]; });
      for (const s of skipped) s.o.layers.mask = s.mask;
      out.parts = parts.map((p) => ({ name: p.name, chain: p.chain, mats: p.mats }));
      out.skipped = skipped.map((s) => `${s.type}: ${s.name}`);
      return out;
    }, { seed: SEED, take: TAKE, frame: TICK / 2, about: ABOUT, end, mode });
  } finally { await close(); }
};

const film = await read("film", "film", null);
const rough = await read("rough", "bare", film.end);
const { box, end } = film;
writeFileSync(OUT.replace(/\.json$/, ".raw.json"), JSON.stringify({ end: film.end, point: film.point, roughPoint: rough.point, box: film.box, film: film.film, bare: rough.bare, bitFrames: rough.bitFrames, allWhite: rough.allWhite, parts: rough.parts, skipped: rough.skipped, swapped: rough.swapped, lights: rough.lights, flareOff: rough.flareOff }));
const bw = box.x1 - box.x0 + 1;
const at = (a, x, y, ch) => a[((y - box.y0) * bw + (x - box.x0)) * 3 + ch];
const green = (x, y) => at(rough.bare, x, y, 1) > at(rough.bare, x, y, 0);
const median = (l) => { if (!l.length) return null; const s = [...l].sort((a, b) => a - b); return s[Math.floor((s.length - 1) / 2)]; };
const med3 = (px, a) => px.length ? [0, 1, 2].map((ch) => median(px.map(([x, y]) => at(a, x, y, ch)))) : null;
const partOf = (x, y) => {
  let id = 0, mixed = false;
  rough.bitFrames.forEach((f, b) => { const l = (at(f, x, y, 0) + at(f, x, y, 1) + at(f, x, y, 2)) / 3; if (l > 215) id |= 1 << b; else if (l >= 40) mixed = true; });
  if (mixed) return "(an edge px: two parts in it)";
  if (id === 0) return "(no numbered part)";
  const p = rough.parts[id - 1];
  return p ? `${p.name} {${p.mats.join("; ")}}` : `(number ${id}, of no part)`;
};
const ring = [];
for (let y = end.y - 55; y <= end.y + 55; y++) for (let x = end.x - 55; x <= end.x + 55; x++) { const far = Math.hypot(x - end.x, y - end.y); if (far >= 25 && far <= 55) ring.push([x, y]); }
const term = ([x, y]) => {
  if (!green(x, y)) return "own";
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (!green(x + dx, y + dy)) return "neighbour";
  return "cloth";
};
const by = {};
const tally = { cloth: [], own: [], neighbour: [] };
for (const p of ring) {
  const t = term(p); tally[t].push(p);
  const part = partOf(p[0], p[1]);
  (by[part] ??= { cloth: [], own: [], neighbour: [] })[t].push(p);
}
const fails = [...tally.own, ...tally.neighbour];
const line = (k, v) => ({ part: k, px: v.cloth.length + v.own.length + v.neighbour.length, cloth: v.cloth.length, own: v.own.length, neighbour: v.neighbour.length, bareAll: med3([...v.cloth, ...v.own, ...v.neighbour], rough.bare), bareOwn: med3(v.own, rough.bare), filmAll: med3([...v.cloth, ...v.own, ...v.neighbour], film.film) });
const result = {
  end, point: film.point, roughPoint: rough.point, box,
  ring: ring.length, cloth: tally.cloth.length, failOwn: tally.own.length, failNeighbour: tally.neighbour.length,
  failBare: med3(fails, rough.bare), failOwnBare: med3(tally.own, rough.bare), failNeighbourBare: med3(tally.neighbour, rough.bare), clothBare: med3(tally.cloth, rough.bare),
  failFilm: med3(fails, film.film), failOwnFilm: med3(tally.own, film.film),
  ownRedOverGreen: median(tally.own.map(([x, y]) => at(rough.bare, x, y, 0) - at(rough.bare, x, y, 1))),
  ownRedOverGreenLeastMost: tally.own.length ? [Math.min(...tally.own.map(([x, y]) => at(rough.bare, x, y, 0) - at(rough.bare, x, y, 1))), Math.max(...tally.own.map(([x, y]) => at(rough.bare, x, y, 0) - at(rough.bare, x, y, 1)))] : null,
  parts: rough.parts.length, skipped: rough.skipped, swapped: rough.swapped, flareOff: rough.flareOff, lights: rough.lights,
  byPart: Object.entries(by).map(([k, v]) => line(k, v)).sort((a, b) => b.px - a.px),
};
writeFileSync(OUT, JSON.stringify(result, null, 1));
for (const [k, u] of Object.entries({ ...film.urls, ...rough.urls })) writeFileSync(OUT.replace(/\.json$/, `.${k}.png`), pngOf(u));
console.log(JSON.stringify(result, null, 1));
