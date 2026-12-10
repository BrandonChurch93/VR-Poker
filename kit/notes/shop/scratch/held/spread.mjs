// SCRATCH READ, NO BAR, NO ROW, NO BUILD (the lead's B5643 (3) (d); the shop's LENS-SPREAD-WORDS.md, bar 3).
// The lens's draw of the snap's frame made in PARTS over the frames after it, and the px of the whole target
// that differ from today's one-frame draw of the snap's tick. No src line is changed; everything is done from the
// page, in the scene's own after-draw hook, as the drawer's own lens's draw is.
// The night: night.later, the seed of config, the camera bought on tick 30 and shot on tick 600; the stills are
// frames (T + 2) / PER on, one after another (2 ticks a frame on this page).
// On the snap's frame: the one-frame draw (the frame's own shadows, the print's fields hidden) is the picture to
// meet; each shown shape is drawn alone once for its own draws and triangles; the world is KEPT (every thing's
// place in the room, bones among them; shown or not; a skinned shape's bind places; shape weights; an instanced
// shape's instances and its other numbers an instance; the lights' levels and colours; the casting lights' maps
// and their places; the background).
// A part is whole shapes: solid ones by triangles, largest first, each taken if the frame's sum stays within
// budgets.rough less what the eye drew in THAT frame; the see-through ones all together in the last part.
// Four targets:
//   C  every part on the snap's frame itself (does cutting alone change a px?)
//   A  a part a frame, the kept world, the kept shadow maps          (the lead's road, the map of tick T)
//   B  a part a frame, the kept world, the shadow maps of that frame (the map of later ticks)
//   D  a part a frame, nothing kept                                  (mixed ticks; the road the lead closed)
// SPREAD_DRAWER=1: only the shapes the drawer's own lens's draw holds on the snap's frame are drawn (what its
//   leaving-out leaves in), read from the scene at the end of the drawer's own draw.
// BAR 5 (the eye's picture untouched): every still drawn here, with its part drawn after it, is laid against the
//   same still of a second page on which nothing is drawn in parts.
// A2 (the fifth target): as A, and besides the numbers of each drawn shape's MATERIAL are kept: the material's own
//   plain numbers, yes/no's, colours and vectors, and every number, colour, vector, matrix or run of numbers the
//   renderer holds for its shader. The ones that are not as they stood on the snap's tick are named with their bytes.
// Usage: node /tmp/fg/lv/spread.mjs [rough]
import { readFileSync } from "node:fs";
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const cfg = config();
const tier = process.argv[2] ?? "rough";
const SIZE = { width: 320, height: 180 };
const PER = cfg.clock.tickHz / cfg.clock.captureFps;
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
// SPREAD_TAKE: a file of { T, rows } (the held night's is /dev/shm/gp/held/rows.heldsnap.json: the right hand holds the camera).
const take = process.env.SPREAD_TAKE ? JSON.parse(readFileSync(process.env.SPREAD_TAKE, "utf8")) : null;
const T = take ? take.T : 600;
const PRESET = "night.later";
const script = take ? take.rows : [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: T, presses: [SNAP] }];
const B = cfg.budgets[tier] ?? cfg.budgets.rough;
const t0 = Date.now();
const { page, close } = await openPage({ ...SIZE, tier, seed: cfg.seed, query: { preset: PRESET } });
try {
  const r = await page.evaluate(async ({ script, ticks, first, lensAt, seed, preset, bars, drawerOnly }) => {
    const w = window, v = w.vrPoker, out = { notes: [], frames: [], shapes: [], stills: [] };
    let drawerShown = null, passive = false, R = null, eyeSeen = null;
    const made = await v.makeTake({ preset, seed, script, ticks });
    await v.loadTake(made.text);
    let scene = w.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const wasAfter = scene.onAfterRender;
    const N = 512;
    let busy = false, still = -1, handled = -1, S = null;
    const differ = (p, q) => { let n = 0, most = 0, n4 = 0, n16 = 0, n64 = 0; for (let i = 0; i < p.length; i += 4) { const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])); if (d) { n++; if (d > most) most = d; if (d > 4) n4++; if (d > 16) n16++; if (d > 64) n64++; } } return { n, most, n4, n16, n64 }; };
    const path = (o) => { const names = []; for (let p = o; p && names.length < 3; p = p.parent) if (p.name) names.push(p.name); return names.join(" < ") || `(no name, ${o.type})`; };
    const drawable = (o) => o.isMesh || o.isPoints || o.isLine || o.isSprite;
    const seeThrough = (o) => (Array.isArray(o.material) ? o.material : [o.material]).some((m) => m && m.transparent);
    const noDepth = (o) => (Array.isArray(o.material) ? o.material : [o.material]).some((m) => m && (!m.depthWrite || !m.depthTest || m.polygonOffset));

    const start = (r, sc, eye, bound, eyeCount) => {
      const world = v.state();
      const cam = (world?.things?.list ?? []).find((x) => x && x.kind === "camera" && x.where !== "away");
      if (!cam || !(world?.shop?.prints ?? []).length) { out.notes.push("no camera thing or no print row on the first still"); return null; }
      const [x, y, z, ww] = cam.q, [ax, ay, az] = lensAt;
      const tx = 2 * (y * az - z * ay), ty = 2 * (z * ax - x * az), tz = 2 * (x * ay - y * ax);
      const at = [cam.p[0] + ax + ww * tx + (y * tz - z * ty), cam.p[1] + ay + ww * ty + (z * tx - x * tz), cam.p[2] + az + ww * tz + (x * ty - y * tx)];
      const lens = new eye.constructor(45, 1, 0.05, eye.far);
      lens.position.set(at[0], at[1], at[2]);
      lens.quaternion.set(-z, ww, x, -y);
      lens.layers.mask = eye.layers.mask;
      lens.updateProjectionMatrix();
      lens.updateMatrixWorld(true);
      const mk = () => new bound.constructor(N, N, { colorSpace: "srgb" });
      const s = { lens, tg: { whole: mk(), tmp: mk(), A: mk(), A2: mk(), A3: mk(), A4: mk(), B: mk(), C: mk(), D: mk() }, tick0: world.tick };
      // The shapes: shown, on the lens's layers; the print's fields are hidden in every lens's draw.
      s.fields = [];
      sc.traverse((o) => { if (typeof o.name === "string" && o.name.startsWith("shop.print.field.") && o.isMesh) s.fields.push(o); });
      s.cands = [];
      sc.traverse((o) => {
        if (!drawable(o) || s.fields.includes(o)) return;
        for (let p = o; p; p = p.parent) if (!p.visible) return;
        if (!o.layers.test(lens.layers)) return;
        if (drawerOnly && drawerShown && !drawerShown.has(o)) return;
        s.cands.push(o);
      });
      if (drawerOnly && !drawerShown) out.notes.push("the drawer's own lens's draw was not seen: every shape is drawn");
      s.masks = s.cands.map((o) => o.layers.mask);
      return s;
    };
    const read = (r, target) => { const px = new Uint8Array(N * N * 4); r.readRenderTargetPixels(target, 0, 0, N, N, px); return px; };
    /** One lens's draw of the shapes of `only` (null: all) into `target`; `fresh` clears it as today's draw does. */
    const lensDraw = (r, sc, s, target, only, fresh) => {
      const info = r.info;
      const shown = s.fields.map((f) => f.visible);
      for (const f of s.fields) f.visible = false;
      // Every drawable thing now in the scene that is not of the part gets no layer (a parent hidden would hide its children).
      const touched = [];
      if (only) sc.traverse((o) => { if (drawable(o) && !only.has(o) && o.layers.mask !== 0) { touched.push([o, o.layers.mask]); o.layers.mask = 0; } });
      const keepAuto = r.autoClear, keepBack = sc.background;
      try {
        r.setRenderTarget(target);
        if (fresh) r.clear();
        else { r.autoClear = false; sc.background = null; }
        r.render(sc, s.lens);
        return { calls: info.render.calls, triangles: info.render.triangles };
      } finally {
        r.autoClear = keepAuto; sc.background = keepBack;
        for (const [o, m] of touched) o.layers.mask = m;
        for (const [i, f] of s.fields.entries()) f.visible = shown[i];
      }
    };
    const SKIP = new Set(["version", "id"]);
    const sizeOf = (val) => (typeof val === "number" || typeof val === "boolean" ? 4 : val && val.isColor ? 12 : val && val.isVector2 ? 8 : val && val.isVector3 ? 12 : val && val.isVector4 ? 16 : val && val.isMatrix3 ? 36 : val && val.isMatrix4 ? 64 : val && typeof val.length === "number" ? 4 * val.length : 0);
    const plain = (val) => {
      if (typeof val === "number" || typeof val === "boolean") return val;
      if (val && (val.isColor || val.isVector2 || val.isVector3 || val.isVector4 || val.isMatrix3 || val.isMatrix4)) return val.clone();
      if (val && !val.isTexture && typeof val.length === "number" && val.length > 0 && typeof val[0] === "number") return Array.from(val);
      return undefined;
    };
    const same = (a, b) => {
      if (typeof a === "number" || typeof a === "boolean") return a === b;
      if (Array.isArray(a)) { if (!b || a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
      return a.equals(b);
    };
    /** Writes `kept` into the place `holder[key]` holds: a plain number is set, anything else is written into in place. */
    const setIn = (holder, key, kept) => {
      const now = holder[key];
      if (typeof kept === "number" || typeof kept === "boolean") holder[key] = kept;
      else if (Array.isArray(kept)) { if (now && now.length === kept.length) for (let i = 0; i < kept.length; i++) now[i] = kept[i]; }
      else if (now && typeof now.copy === "function") now.copy(kept);
    };
    const snapMats = (sc, r) => {
      const map = new Map();
      sc.traverse((o) => {
        if (!drawable(o)) return;
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          if (!m || map.has(m)) continue;
          const props = {}, uni = {};
          for (const key of Object.keys(m)) { if (SKIP.has(key)) continue; const val = plain(m[key]); if (val !== undefined) props[key] = val; }
          const held = r.properties.get(m).uniforms;
          if (held) for (const [name, slot] of Object.entries(held)) { const val = plain(slot && slot.value); if (val !== undefined) uni[name] = val; }
          map.set(m, { shape: path(o), props, uni, held });
        }
      });
      return map;
    };
    const putMats = (map) => {
      for (const [m, k] of map) {
        for (const [key, val] of Object.entries(k.props)) setIn(m, key, val);
        if (k.held) for (const [name, val] of Object.entries(k.uni)) if (k.held[name]) setIn(k.held[name], "value", val);
      }
    };
    const movedMats = (kept, live, into) => {
      for (const [m, k] of kept) {
        const l = live.get(m);
        if (!l) continue;
        for (const [key, val] of Object.entries(k.props)) if (key in l.props && !same(val, l.props[key])) into.set(`${k.shape.split(" < ")[0]} | the material's ${key}`, sizeOf(val));
        for (const [name, val] of Object.entries(k.uni)) if (name in l.uni && !same(val, l.uni[name])) into.set(`${k.shape.split(" < ")[0]} | the shader's ${name}`, sizeOf(val));
      }
    };
    const moved = new Map();
    const movedI = new Map();
    const movedL = new Map();
    const lightNums = (sc) => {
      const map = new Map();
      sc.traverse((o) => {
        if (!o.isLight) return;
        const own = {}, sh = {};
        for (const key of Object.keys(o)) if (typeof o[key] === "number" && key !== "id") own[key] = o[key];
        if (o.shadow) for (const key of Object.keys(o.shadow)) if (typeof o.shadow[key] === "number") sh[key] = o.shadow[key];
        map.set(o, { own, sh });
      });
      return map;
    };
    const putLightNums = (map) => { for (const [o, k] of map) { for (const [key, val] of Object.entries(k.own)) o[key] = val; if (o.shadow) for (const [key, val] of Object.entries(k.sh)) o.shadow[key] = val; } };
    const movedLights = (kept, live) => { for (const [o, k] of kept) { const l = live.get(o); if (!l) continue; for (const [key, val] of Object.entries(k.own)) if (l.own[key] !== val) movedL.set(`${path(o).split(" < ")[0]} | ${key}`, 4); for (const [key, val] of Object.entries(k.sh)) if (l.sh[key] !== val) movedL.set(`${path(o).split(" < ")[0]} | its shadow's ${key}`, 4); } };
    const diffArr = (a, b, n) => { for (let i = 0; i < n; i++) if (a[i] !== b[i]) return true; return false; };
    /** What of the instanced shapes and of the shapes' own points is not as it stood on the snap's tick. */
    const movedInst = (kept, live) => {
      const at = new Map(live.inst.map((row) => [row[0], row]));
      for (const [o, count, im, ic, others] of kept.inst) {
        const l = at.get(o); if (!l) continue;
        const name = path(o).split(" < ")[0];
        if (l[1] !== count) movedI.set(`${name} | how many are drawn`, [4, "numbers differ"]);
        const n = Math.min(count, l[1]);
        if (diffArr(im, l[2], n * 16)) movedI.set(`${name} | the instances' places`, [count * 64, "numbers differ"]);
        if (ic && l[3] && diffArr(ic, l[3], n * (ic.length / (im.length / 16)))) movedI.set(`${name} | the instances' colours`, [count * (ic.length / (im.length / 16)) * ic.BYTES_PER_ELEMENT, "numbers differ"]);
        for (const [i, [an, a, arr]] of others.entries()) { const la = l[4][i]; if (la && diffArr(arr, la[2], Math.min(arr.length, la[2].length))) movedI.set(`${name} | the instances' ${an}`, [count * a.itemSize * arr.BYTES_PER_ELEMENT, "numbers differ"]); }
      }
      const ver = new Map(live.geo.map((row) => [row[2], row[3]]));
      for (const [o, an, a, version, bytes, copy] of kept.geo) {
        if (!ver.has(a)) continue;
        const differs = copy.length !== a.array.length || diffArr(copy, a.array, copy.length);
        const key = `${path(o).split(" < ")[0]} | the shape's own ${an}`;
        if (differs) movedI.set(key, [bytes, "numbers differ"]);
        else if (ver.get(a) !== version && !movedI.has(key)) movedI.set(key, [bytes, "written anew with the same numbers"]);
      }
    };
    const snapshot = (sc, s) => {
      const k = { objs: [], mw: [], vis: [], skinned: [], morph: [], inst: [], lights: [], shadows: [], geo: [], odd: [], back: sc.background && sc.background.isColor ? sc.background.clone() : sc.background };
      const seen = new Set();
      const add = (o) => { if (!o || seen.has(o)) return; seen.add(o); k.objs.push(o); k.mw.push(Float64Array.from(o.matrixWorld.elements)); k.vis.push(o.visible); };
      sc.traverse(add);
      sc.traverse((o) => {
        if (o.isSkinnedMesh && o.skeleton) { for (const b of o.skeleton.bones) add(b); k.skinned.push([o, o.bindMatrix.clone(), o.bindMatrixInverse.clone()]); }
        if (o.morphTargetInfluences) k.morph.push([o, o.morphTargetInfluences.slice()]);
        if (o.isInstancedMesh) {
          const others = [];
          for (const [name, a] of Object.entries(o.geometry.attributes)) if (a.isInstancedBufferAttribute) others.push([name, a, a.array.slice()]);
          k.inst.push([o, o.count, o.instanceMatrix.array.slice(), o.instanceColor ? o.instanceColor.array.slice() : null, others]);
        }
        if (drawable(o) && o.geometry) {
          for (const [name, a] of Object.entries(o.geometry.attributes)) if ((!a.isInstancedBufferAttribute || !o.isInstancedMesh) && !a.isInterleavedBufferAttribute) k.geo.push([o, name, a, a.version, a.array.byteLength]);
          if (o.geometry.isInstancedBufferGeometry && !o.isInstancedMesh) k.odd.push(o);
        }
        if (o.isLight) {
          if (o.target) add(o.target);
          k.lights.push([o, o.intensity, o.color.clone(), o.groundColor ? o.groundColor.clone() : null]);
          if (o.castShadow && o.shadow && o.shadow.map) k.shadows.push([o, o.shadow.map, o.shadow.matrix.clone()]);
        }
      });
      return k;
    };
    /** Writes a snapshot's numbers into the scene (not the shadow maps). */
    const put = (k) => {
      for (const [i, o] of k.objs.entries()) { o.matrixWorld.fromArray(k.mw[i]); o.visible = k.vis[i]; }
      for (const [o, bind, inv] of k.skinned) { o.bindMatrix.copy(bind); o.bindMatrixInverse.copy(inv); }
      for (const [o, list] of k.morph) for (let i = 0; i < list.length; i++) o.morphTargetInfluences[i] = list[i];
      for (const [o, count, im, ic, others] of k.inst) {
        o.count = count;
        if (o.instanceMatrix.array.length === im.length) { o.instanceMatrix.array.set(im); o.instanceMatrix.needsUpdate = true; } else out.notes.push(`instances of ${path(o)} changed their room`);
        if (ic && o.instanceColor && o.instanceColor.array.length === ic.length) { o.instanceColor.array.set(ic); o.instanceColor.needsUpdate = true; }
        for (const [, a, arr] of others) if (a.array.length === arr.length) { a.array.set(arr); a.needsUpdate = true; }
      }
      for (const [o, level, colour, ground] of k.lights) { o.intensity = level; o.color.copy(colour); if (ground) o.groundColor.copy(ground); }
    };
    /** Chooses the next part from what is left, by the frame's own room under the bars. */
    const choose = (s, roomCalls, roomTris) => {
      const solids = s.left.filter((p) => !p.see).sort((a, b) => b.triangles - a.triangles);
      const sees = s.left.filter((p) => p.see);
      const part = []; let c = 0, t = 0;
      for (const p of solids) if (c + p.calls <= roomCalls && t + p.triangles <= roomTris) { part.push(p); c += p.calls; t += p.triangles; }
      if (part.length === solids.length && sees.length) {
        const sc2 = sees.reduce((a, p) => a + p.calls, 0), st = sees.reduce((a, p) => a + p.triangles, 0);
        if (c + sc2 <= roomCalls && t + st <= roomTris) { for (const p of sees) part.push(p); c += sc2; t += st; }
      }
      return part;
    };

    const step = (r, sc, eye, bound, eyeCount) => {
      const info = r.info;
      const keep = { xr: r.xr.enabled, shadows: r.shadowMap.autoUpdate, reset: info.autoReset, calls: info.render.calls, triangles: info.render.triangles, points: info.render.points, lines: info.render.lines, auto: sc.matrixWorldAutoUpdate };
      r.xr.enabled = false; r.shadowMap.autoUpdate = false; info.autoReset = true;
      try {
        const world = v.state();
        const roomCalls = bars.drawCalls - eyeCount.calls, roomTris = bars.triangles - eyeCount.triangles;
        if (!S) {
          S = start(r, sc, eye, bound, eyeCount);
          if (!S) return;
          const s = S;
          const candSet = drawerOnly ? new Set(s.cands) : null;
          const whole = lensDraw(r, sc, s, s.tg.whole, candSet, true);
          s.px0 = read(r, s.tg.whole);
          lensDraw(r, sc, s, s.tg.tmp, candSet, true);
          out.whole = { calls: whole.calls, triangles: whole.triangles, again: differ(s.px0, read(r, s.tg.tmp)).n, shapes: s.cands.length };
          if (drawerOnly) { const full = lensDraw(r, sc, s, s.tg.tmp, null, true); out.full = { calls: full.calls, triangles: full.triangles, px: differ(s.px0, read(r, s.tg.tmp)).n }; }
          // Each shape alone: its own draws and triangles.
          s.left = [];
          for (const o of s.cands) {
            const one = lensDraw(r, sc, s, s.tg.tmp, new Set([o]), true);
            if (one.calls === 0 && one.triangles === 0) continue;
            s.left.push({ o, name: path(o), calls: one.calls, triangles: one.triangles, see: seeThrough(o), odd: noDepth(o) });
          }
          out.shapes = s.left.map((p) => ({ name: p.name, calls: p.calls, triangles: p.triangles, see: p.see, odd: p.odd }));
          out.sum = s.left.reduce((a, p) => [a[0] + p.calls, a[1] + p.triangles], [0, 0]);
          s.kept = snapshot(sc, s);
          for (const row of s.kept.geo) row.push(row[2].array.slice());
          s.keptM = snapMats(sc, r);
          s.keptL = lightNums(sc);
          out.kept = { things: s.kept.objs.length, skinned: s.kept.skinned.length, morph: s.kept.morph.length, inst: s.kept.inst.length, lights: s.kept.lights.length, maps: s.kept.shadows.length };
          // C: every part on the snap's frame itself, by this frame's room.
          const all = [...s.left];
          let firstC = true; out.cParts = [];
          for (let guard = 0; s.left.length && guard < 60; guard++) {
            const part = choose(s, roomCalls, roomTris);
            if (!part.length) { out.notes.push("C: a shape fits no part of the snap's frame's room"); break; }
            const got = lensDraw(r, sc, s, s.tg.C, new Set(part.map((p) => p.o)), firstC);
            firstC = false; out.cParts.push([part.length, got.calls, got.triangles]);
            s.left = s.left.filter((p) => !part.includes(p));
          }
          out.C = differ(s.px0, read(r, s.tg.C));
          s.left = all; s.all = all; s.first = true;
        }
        const s = S;
        if (s.done) return;
        const part = choose(s, roomCalls, roomTris);
        const row = { tick: world.tick, eye: [eyeCount.calls, eyeCount.triangles], shapes: part.length, part: [0, 0], names: part.map((p) => `${p.name.split(" < ")[0]} ${p.triangles}${p.see ? "*" : ""}`) };
        if (part.length) {
          const only = new Set(part.map((p) => p.o));
          // D: nothing kept.
          lensDraw(r, sc, s, s.tg.D, only, s.first);
          // B: the kept world, this frame's maps.
          const live = snapshot(sc, s);
          movedInst(s.kept, live);
          sc.matrixWorldAutoUpdate = false;
          put(s.kept);
          if (s.kept.back && s.kept.back.isColor && sc.background && sc.background.isColor) sc.background.copy(s.kept.back);
          try {
            lensDraw(r, sc, s, s.tg.B, only, s.first);
            if (!s.first && !out.E) {
              // E: on the first frame after the snap's, ONE whole draw of the kept world: with this frame's map, then with the kept map.
              const all = new Set(s.all.map((p) => p.o));
              lensDraw(r, sc, s, s.tg.tmp, all, true);
              const later = differ(s.px0, read(r, s.tg.tmp));
              const now2 = s.kept.shadows.map(([o]) => [o, o.shadow.map, o.shadow.matrix.clone()]);
              for (const [o, map, matrix] of s.kept.shadows) { o.shadow.map = map; o.shadow.matrix.copy(matrix); }
              try { lensDraw(r, sc, s, s.tg.tmp, all, true); } finally { for (const [o, map, matrix] of now2) { o.shadow.map = map; o.shadow.matrix.copy(matrix); } }
              out.E = { tick: world.tick, later, kept: differ(s.px0, read(r, s.tg.tmp)) };
            }
            // A: the kept maps too.
            const now = s.kept.shadows.map(([o]) => [o, o.shadow.map, o.shadow.matrix.clone()]);
            for (const [o, map, matrix] of s.kept.shadows) { o.shadow.map = map; o.shadow.matrix.copy(matrix); }
            try {
              const got = lensDraw(r, sc, s, s.tg.A, only, s.first);
              row.part = [got.calls, got.triangles];
              // A2: the materials' numbers too.
              const liveM = snapMats(sc, r);
              movedMats(s.keptM, liveM, moved);
              putMats(s.keptM);
              try {
                lensDraw(r, sc, s, s.tg.A2, only, s.first);
                // A3: and the lists of points and the like whose numbers are not the snap's tick's.
                const liveG = [];
                for (const [, , a, , , copy] of s.kept.geo) if (copy.length === a.array.length && diffArr(copy, a.array, copy.length)) { liveG.push([a, a.array.slice()]); a.array.set(copy); a.needsUpdate = true; }
                try {
                  lensDraw(r, sc, s, s.tg.A3, only, s.first);
                  // A4: and every plain number of each light and of its shadow.
                  const liveL = lightNums(sc);
                  movedLights(s.keptL, liveL);
                  putLightNums(s.keptL);
                  try { lensDraw(r, sc, s, s.tg.A4, only, s.first); } finally { putLightNums(liveL); }
                } finally { for (const [a, arr] of liveG) { a.array.set(arr); a.needsUpdate = true; } }
              } finally { putMats(liveM); }
            } finally {
              for (const [o, map, matrix] of now) { o.shadow.map = map; o.shadow.matrix.copy(matrix); }
            }
          } finally {
            put(live);
            if (live.back && live.back.isColor && sc.background && sc.background.isColor) sc.background.copy(live.back);
            sc.matrixWorldAutoUpdate = keep.auto;
          }
          if (s.first) {
            // From here the casting lights make maps of their own for the frames after; the kept ones are the lens's.
            for (const [o] of s.kept.shadows) o.shadow.map = null;
            s.nulled = true;
          }
          s.first = false;
          s.left = s.left.filter((p) => !part.includes(p));
        }
        row.sum = [row.eye[0] + row.part[0], row.eye[1] + row.part[1]];
        row.leftAfter = s.left.length;
        out.frames.push(row);
        if (!s.left.length) {
          s.done = true;
          out.A = differ(s.px0, read(r, s.tg.A));
          out.A2 = differ(s.px0, read(r, s.tg.A2));
          out.A3 = differ(s.px0, read(r, s.tg.A3));
          out.A4 = differ(s.px0, read(r, s.tg.A4));
          out.movedL = [...movedL.entries()];
          out.moved = [...moved.entries()];
          out.movedI = [...movedI.entries()];
          {
            const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
            const rows = [];
            let places = 0, colours = 0, nColours = 0; const byName = new Map();
            for (const [o, count, im, ic, others] of s.kept.inst) {
              if (!shown(o)) continue;
              rows.push(o); places += count * 64;
              if (ic) { nColours++; colours += count * (ic.length / (im.length / 16)) * ic.BYTES_PER_ELEMENT; }
              for (const [an, a, arr] of others) { const b = byName.get(an) ?? [0, 0]; b[0]++; b[1] += count * a.itemSize * arr.BYTES_PER_ELEMENT; byName.set(an, b); }
            }
            out.instKept = { shapes: rows.length, drawn: s.kept.inst.filter(([o]) => shown(o)).reduce((a, [, c]) => a + c, 0), places, nColours, colours, others: [...byName.entries()], odd: s.kept.odd.map((o) => path(o).split(" < ")[0]), geo: s.kept.geo.length };
          }
          { let n = 0, bytes = 0; for (const k of s.keptM.values()) { for (const v of Object.values(k.props)) { n++; bytes += sizeOf(v); } for (const v of Object.values(k.uni)) { n++; bytes += sizeOf(v); } } out.keptM = [s.keptM.size, n, bytes]; }
          out.B = differ(s.px0, read(r, s.tg.B));
          out.D = differ(s.px0, read(r, s.tg.D));
        }
      } catch (err) {
        out.notes.push(`threw: ${String(err && err.stack ? err.stack : err)}`);
      } finally {
        r.xr.enabled = keep.xr; r.shadowMap.autoUpdate = keep.shadows; r.setRenderTarget(bound); info.autoReset = keep.reset;
        info.render.calls = keep.calls; info.render.triangles = keep.triangles; info.render.points = keep.points; info.render.lines = keep.lines;
      }
    };
    scene.onAfterRender = function (...a) {
      const r = a[0], sc = a[1], eye = a[2];
      const bound = r.getRenderTarget();
      const lensDrawOfTheDrawer = String(bound?.texture?.name ?? "").startsWith("shop.print.picture.");
      // The eye's own count, read before the drawer's hook draws anything of its own.
      const eyeCount = { calls: r.info.render.calls, triangles: r.info.render.triangles };
      if (lensDrawOfTheDrawer && !busy && !drawerShown) {
        // The drawer's own draw has just ended and what it left out is still hidden: what is shown now is what it drew.
        drawerShown = new Set();
        sc.traverse((o) => { if (!drawable(o)) return; for (let p = o; p; p = p.parent) if (!p.visible) return; drawerShown.add(o); });
      }
      if (!busy && !lensDrawOfTheDrawer && bound && !sc.overrideMaterial) { R = r; eyeSeen = [eyeCount.calls, eyeCount.triangles]; }
      const ret = wasAfter.apply(this, a);
      if (passive || busy || lensDrawOfTheDrawer || sc.overrideMaterial || !bound || handled === still) return ret;
      handled = still; busy = true;
      try { step(r, sc, eye, bound, eyeCount); } finally { busy = false; }
      return ret;
    };
    try {
      if (drawerOnly) {
        // The snap's frame is drawn once first with nothing done here, so that the drawer's own lens's draw is seen whole; the parts start at its second draw.
        passive = true; still = -2;
        await v.still("eyes", first);
        passive = false;
      }
      for (let f = first; f < first + 16; f++) {
        still = f;
        out.stills.push([f, await v.still("eyes", f)]);
        if (!S || S.done) break;
      }
      if (S && S.done) {
        // One still more with nothing done here: the eye's draw of the scene against the count that stands when the still is back.
        passive = true; const f = out.stills.at(-1)[0] + 1; still = -3; eyeSeen = null;
        await v.still("eyes", f);
        passive = false;
        out.after = { tick: f, eye: eyeSeen, whole: R ? [R.info.render.calls, R.info.render.triangles] : null };
      }
    } finally { scene.onAfterRender = wasAfter; }
    out.done = Boolean(S && S.done);
    out.tool = w.vrPokerShop && typeof w.vrPokerShop.printPictures === "function" ? w.vrPokerShop.printPictures() : null;
    return out;
  }, { script, ticks: take ? Math.max(take.ticks, T + 60) : T + 200, first: (T + 2) / PER, lensAt: cfg.shop.cameraLensM, seed: cfg.seed, preset: PRESET, bars: B, drawerOnly: process.env.SPREAD_DRAWER === "1" });
  // BAR 5: the same stills on a second page with nothing drawn in parts.
  await close();
  const second = await openPage({ ...SIZE, tier, seed: cfg.seed, query: { preset: PRESET } });
  try {
    r.bar5 = await second.page.evaluate(async ({ script, ticks, stills, seed, preset }) => {
      const v = window.vrPoker;
      const made = await v.makeTake({ preset, seed, script, ticks });
      await v.loadTake(made.text);
      const px = async (url) => { const img = new Image(); img.src = url; await img.decode(); const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
      const rows = [];
      for (const [f, url] of stills) {
        const a = await px(url), b = await px(await v.still("eyes", f));
        let n = 0;
        if (a.length !== b.length) n = -1; else for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++;
        rows.push([f, n, a.length / 4]);
      }
      return rows;
    }, { script, ticks: take ? Math.max(take.ticks, T + 60) : T + 200, stills: r.stills, seed: cfg.seed, preset: PRESET });
  } finally { await second.close(); }
  const log = (s) => console.log(s);
  log(`MEASURED [${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s] ${PRESET} seed ${cfg.seed}, ${take ? `the held night (${process.env.SPREAD_TAKE}; the right hand holds ${take.thing})` : "the test's night"}, the snap on tick ${T}; budgets ${B.drawCalls} draws and ${B.triangles} triangles; notes: ${r.notes.length ? r.notes.join(" | ") : "none"}`);
  if (r.whole) {
    log(`MEASURED [${tier}] the one-frame draw: ${r.whole.calls} draws and ${r.whole.triangles} triangles, ${r.whole.shapes} shapes shown; drawn again ${r.whole.again} px of 262144 differ; shapes that draw: ${r.shapes.length}, by sum ${r.sum[0]} draws and ${r.sum[1]} triangles; see-through ${r.shapes.filter((p) => p.see).length}; solid with no depth written, no depth test or an offset ${r.shapes.filter((p) => !p.see && p.odd).length} (${r.shapes.filter((p) => !p.see && p.odd).map((p) => p.name.split(" < ")[0]).join(", ") || "none"})`);
    if (r.full) log(`MEASURED [${tier}] SPREAD_DRAWER: only the drawer's own shapes are drawn; a draw of every shape is ${r.full.calls} draws and ${r.full.triangles} triangles and differs from the one-frame draw of the drawer's shapes by ${r.full.px} px`);
    log(`MEASURED [${tier}] kept on the snap's frame: ${r.kept.things} things' places, ${r.kept.skinned} skinned shapes, ${r.kept.morph} shapes with weights, ${r.kept.inst} instanced shapes, ${r.kept.lights} lights, ${r.kept.maps} shadow maps`);
    log(`MEASURED [${tier}] C, every part on the snap's frame: ${r.cParts.length} parts (${r.cParts.map((p) => `${p[0]} shapes ${p[1]} draws ${p[2]}`).join("; ")}); ${r.C.n} px of 262144 differ from the one-frame draw, the most a channel is apart ${r.C.most}`);
    for (const f of r.frames) log(`FRAME [${tier}] tick ${f.tick}: the eye ${f.eye[0]} draws and ${f.eye[1]} triangles; the part ${f.shapes} shapes, ${f.part[0]} draws and ${f.part[1]} triangles; together ${f.sum[0]} and ${f.sum[1]}${f.sum[0] > B.drawCalls || f.sum[1] > B.triangles ? " OVER" : ""}; left after ${f.leftAfter} | ${f.names.join(", ")}`);
    if (r.done) {
      const worst = r.frames.reduce((a, f) => [Math.max(a[0], f.sum[0]), Math.max(a[1], f.sum[1])], [0, 0]);
      log(`MEASURED [${tier}] whole after ${r.frames.length} frames (ticks ${r.frames[0].tick} to ${r.frames.at(-1).tick}); the largest frame ${worst[0]} draws and ${worst[1]} triangles`);
      const H = (d) => `${d.n} px (over 4 levels apart ${d.n4}, over 16 ${d.n16}, over 64 ${d.n64}; the most ${d.most})`;
      log(`MEASURED [${tier}] px of 262144 that differ from the one-frame draw of the snap's tick: A (kept world, kept maps) ${H(r.A)}; B (kept world, later maps) ${H(r.B)}; D (nothing kept) ${H(r.D)}`);
      log(`MEASURED [${tier}] A2 (as A, and the materials' numbers kept): ${H(r.A2)}`);
      log(`MEASURED [${tier}] A3 (as A2, and the lists of points and the like whose numbers differ kept): ${H(r.A3)}`);
      log(`MEASURED [${tier}] A4 (as A3, and every plain number of each light and of its shadow kept): ${H(r.A4)}; lights' numbers not as on the snap's tick: ${r.movedL.length ? r.movedL.map(([k]) => k).join(", ") : "none"}`);
      const names = new Map();
      for (const [key, bytes] of r.moved) { const name = key.split(" | ")[1]; const at = names.get(name) ?? [0, 0, []]; at[0]++; at[1] += bytes; at[2].push(key.split(" | ")[0]); names.set(name, at); }
      log(`MEASURED [${tier}] kept for A2: ${r.keptM[0]} materials of the scene's meshes, points and lines (shown or not), ${r.keptM[1]} numbers, colours, vectors and arrays, ${r.keptM[2]} B in all`);
      log(`MEASURED [${tier}] numbers of materials not as they stood on the snap's tick, in any frame that held a part: ${r.moved.length} on ${new Set(r.moved.map(([k]) => k.split(" | ")[0])).size} shapes' materials, ${r.moved.reduce((a, [, b]) => a + b, 0)} B in all`);
      for (const [name, [count, bytes, shapes]] of names) log(`MOVED [${tier}] ${name}: ${count} materials, ${bytes} B (${shapes.slice(0, 8).join(", ")}${shapes.length > 8 ? ", ..." : ""})`);
      const ik = r.instKept;
      log(`MEASURED [${tier}] the instanced shapes shown on the snap's tick: ${ik.shapes} with ${ik.drawn} instances drawn; places ${ik.places} B; colours of their own on ${ik.nColours} shapes, ${ik.colours} B; other numbers of their own: ${ik.others.length ? ik.others.map(([n, [c, b]]) => `${n} on ${c} shapes ${b} B`).join(", ") : "none"}; shapes with instanced numbers that are not instanced meshes: ${ik.odd.length ? ik.odd.join(", ") : "none"}`);
      log(`MEASURED [${tier}] of the instanced shapes and of the shapes' own points (${ik.geo} lists of points and the like, by their version), not as on the snap's tick in any frame that held a part: ${r.movedI.length}, ${r.movedI.reduce((a, [, b]) => a + b[0], 0)} B in all; of them with numbers that differ ${r.movedI.filter(([, b]) => b[1] === "numbers differ").length}, ${r.movedI.filter(([, b]) => b[1] === "numbers differ").reduce((a, [, b]) => a + b[0], 0)} B`);
      for (const [key, [bytes, how]] of r.movedI) log(`MOVED [${tier}] ${key}: ${bytes} B, ${how}`);
      if (r.after && r.after.eye && r.after.whole) log(`MEASURED [${tier}] one still more, nothing drawn in parts (frame ${r.after.tick}): the eye's draw of the scene ${r.after.eye[0]} draws and ${r.after.eye[1]} triangles; the count that stands when the still is back ${r.after.whole[0]} and ${r.after.whole[1]}; so the still draws ${r.after.whole[0] - r.after.eye[0]} draws and ${r.after.whole[1] - r.after.eye[1]} triangles besides the scene`);
      if (r.E) log(`MEASURED [${tier}] E, ONE whole draw of the kept world on the frame after the snap's (tick ${r.E.tick}): with that frame's map ${H(r.E.later)}; with the kept map ${H(r.E.kept)}`);
    } else log(`NOT WHOLE [${tier}] after ${r.frames.length} frames`);
    if (r.bar5) log(`MEASURED [${tier}] BAR 5: each still with its part drawn after it against the same still on a second page with no parts: ${r.bar5.map(([f, n, of]) => `tick ${f * PER} ${n} px of ${of}`).join("; ")}`);
  }
} finally { await close().catch(() => undefined); }
console.log("DONE");
