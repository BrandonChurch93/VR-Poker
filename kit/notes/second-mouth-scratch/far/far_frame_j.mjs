// far_frame_j.mjs: the first mouth's far_frame_man.mjs (agent/mouth-inside-trials 52bbe26a6, pipeline/mouth/trials/scratch/) with two additions for the
// lead's B3744: (1) --heads name=file,name=file draws each head file in turn in ONE process (one built copy of the site; the page is loaded again for each
// head and stepped from its start to the tick by the engine's own step); (2) after each still the page's own counts are read and written to
// <out>/<name>/<tier>.draws.json: window.vrPoker.stats() (the last frame's draws and triangles) and window.vrPoker.measure.draws() (draws by part).
// (3) --captions 0 adds the address's own capture switch captions=0 (config captions.captureSwitch): on the join's tree the speaker's caption card stands
// over his mouth at this lens. Nothing of the men's state is set by hand. A tool of the print, never shipped.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../tools/lib/page.mjs";
const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const nums = (t) => t.split(",").map(Number);
const MAN = flag("man", "Donnie"); const man = MAN.toLowerCase(); const tier = flag("tier", "rough"); const seed = Number(flag("seed")); const tick = Number(flag("tick")); const OUT = resolve(flag("out"));
const HEADS = flag("heads").split(",").map((k) => k.split("="));
const W = Number(flag("w", "1280")); const H = Number(flag("h", "720")); const from = nums(flag("from")); const at = nums(flag("at")); const fov = Number(flag("fovs", "13.3"));
const sub = (a, b) => a.map((v, i) => v - b[i]); const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0); const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const px = (p, aim, fov) => { const f = norm(sub(aim, from)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const d = sub(p, from); const t = Math.tan((fov * Math.PI) / 360); return [W / 2 + (dot(d, r) / dot(d, f) / t) * (H / 2), H / 2 - (dot(d, u) / dot(d, f) / t) * (H / 2)]; };
const aimFor = (p, want, fov) => { let aim = p.slice(); for (let i = 0; i < 40; i++) { const f = norm(sub(aim, from)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const got = px(p, aim, fov); const D = Math.hypot(...sub(p, from)); const k = (Math.tan((fov * Math.PI) / 360) * D) / (H / 2); aim = aim.map((v, j) => v + r[j] * (got[0] - want[0]) * k - u[j] * (got[1] - want[1]) * k); } return aim; };
const { page, close } = await openPage({ width: W, height: H, tier, seed, query: { preset: flag("preset", "night.open"), ...(flag("captions") !== null ? { captions: flag("captions") } : {}) } });
const errors = []; page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
const S0 = argv.includes("--samples0"); const THINGS = argv.includes("--things"); const POSE = argv.includes("--pose");
try {
  // B3766 (2)(a), (3): --samples0 gives GL 0 samples where the page asks for its tier's (the first mouth's far_why.mjs switch, word for word); --things and --pose
  // read the page's own scene through three's 'observe' events. None of the three is on unless named: without them the page is opened as before.
  if (S0 || THINGS || POSE) await page.addInitScript((s0) => { window.__seen = []; const t = new EventTarget(); t.addEventListener("observe", (e) => window.__seen.push(e.detail)); window.__THREE_DEVTOOLS__ = t;
    window.__rbs = []; const o = WebGL2RenderingContext.prototype.renderbufferStorageMultisample; WebGL2RenderingContext.prototype.renderbufferStorageMultisample = function (tg, n, f, w, h) { window.__rbs.push([n, f, w, h]); return o.call(this, tg, s0 ? 0 : n, f, w, h); }; }, S0);
  const pat = `**/${man}-head.${tier === "rough" ? "rough" : "film"}.glb*`;
  for (const [name, file] of HEADS) {
    const dir = `${OUT}/${name}`; mkdirSync(dir, { recursive: true }); const body = readFileSync(resolve(file)); let served = 0;
    await page.unroute(pat).catch(() => {});
    await page.route(pat, (route) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body }); });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
    await page.evaluate(() => window.vrPoker.ready);
    const back = await page.evaluate(({ tick, MAN }) => {
      const start = window.vrPoker.state().tick; window.vrPoker.step(tick - start);
      const w = window.vrPoker.state(); const m = w.men[MAN];
      return { startedAtTick: start, tick: w.tick, seed: w.seed, lineId: m.lineId, lastLineId: m.lastLineId ?? null, lineSince: m.lineSince, lineUntil: m.lineUntil, action: m.action, lookAt: m.lookAt, mouth: m.mouth, head: m.head, speaking: w.talk.speaking.map((l) => ({ lineId: l.lineId, speaker: l.speaker, what: l.what, startTick: l.startTick, endTick: l.endTick })) };
    }, { tick, MAN });
    const aim = aimFor(back.mouth, at, fov).map((v) => Math.round(v * 1e5) / 1e5);
    Object.assign(back, { eye: from, aim, headFile: file, headFileServedTimes: served, mouthPointFallsAtPx: { [String(fov)]: px(back.mouth, aim, fov).map((v) => Math.round(v * 10) / 10) } });
    const url = await page.evaluate((c) => { window.vrPoker.setCamera(c.from, c.aim, c.fov); return window.vrPoker.still("eyes"); }, { from, aim, fov });
    writeFileSync(`${dir}/${man}_${tier}_cam${fov}.png`, pngOf(url));
    const counts = await page.evaluate(() => { const stats = window.vrPoker.stats(); let rows = null; try { rows = window.vrPoker.measure.draws(); } catch (e) { rows = String(e); } return { stats: { calls: stats.calls, triangles: stats.triangles, samples: stats.samples, perSample: stats.perSample }, rows }; });
    if (S0 || THINGS || POSE) back.multisampleStoresAskedOfGL = await page.evaluate(() => window.__rbs);
    if (THINGS || POSE) {
      const got = await page.evaluate(({ rootName, THINGS, POSE }) => {
        const rend = window.__seen.find((x) => x && x.isWebGLRenderer); const gl = rend ? rend.getContext() : null; let root = null;
        for (const sc of window.__seen.filter((x) => x && x.isScene)) sc.traverse((o) => { if (o.name === rootName) root = o; });
        if (!root) return { error: "no " + rootName };
        let vis = true; for (let p = root.parent; p; p = p.parent) vis = vis && p.visible;
        const shapes = []; const walk = (o, seen) => { const here = seen && o.visible; if (here && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) shapes.push(o); for (const c of o.children) walk(c, here); }; walk(root, vis);
        const masks = shapes.map((s) => s.layers.mask); const out = { root: rootName, shapes: [], sources: {}, pose: [] };
        const val = (v) => { if (v === null || v === undefined) return v ?? null; if (typeof v === "number" || typeof v === "boolean" || typeof v === "string") return v; if (v.isColor) return "#" + v.getHexString(); if (v.isTexture) return { texture: v.name || "", w: v.image && v.image.width, h: v.image && v.image.height, colorSpace: v.colorSpace, format: v.format }; if (v.isVector2) return [v.x, v.y]; if (typeof v === "function") return "function of " + String(v).length + " chars"; return undefined; };
        const b64 = (arr) => { const u = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength); let t = ""; for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(t); };
        shapes.forEach((s, i) => {
          const names = []; for (let p = s; p && p !== root.parent; p = p.parent) names.push(p.name || p.type);
          const g = s.geometry; const row = { name: s.name, path: names.join(" < "), type: s.type, skinned: !!s.isSkinnedMesh, attributes: g ? Object.keys(g.attributes).join(",") : "", morphs: g && g.morphAttributes && g.morphAttributes.position ? g.morphAttributes.position.length : 0, points: g && g.attributes.position ? g.attributes.position.count : 0, indexCount: g && g.index ? g.index.count : null, groups: g ? g.groups.length : 0, drawRange: g ? [g.drawRange.start, g.drawRange.count] : null, castShadow: s.castShadow, receiveShadow: s.receiveShadow, renderOrder: s.renderOrder, frustumCulled: s.frustumCulled, layersMask: masks[i], materials: [] };
          if (THINGS) { shapes.forEach((t, j) => { t.layers.mask = j === i ? masks[j] : 0; }); const rows = window.vrPoker.measure.draws().filter((r) => r.part === rootName); row.byThePagesCounter = { draws: rows.reduce((a, r) => a + r.draws, 0), triangles: rows.reduce((a, r) => a + r.triangles, 0) }; }
          for (const mat of Array.isArray(s.material) ? s.material : [s.material]) { const m = { fields: {} }; for (const k of Object.keys(mat)) { const v = val(mat[k]); if (v !== undefined) m.fields[k] = v; }
            try { m.programKey = String(mat.customProgramCacheKey()).slice(0, 400); } catch (e) { m.programKey = "threw"; }
            const pp = rend ? rend.properties.get(mat) : null; const prog = pp && pp.currentProgram ? pp.currentProgram : null;
            if (prog && gl) { const f = gl.getShaderSource(prog.fragmentShader) || ""; const v = gl.getShaderSource(prog.vertexShader) || ""; const id = "program" + prog.id; m.program = id; m.programsOfThisMaterial = pp.programs ? pp.programs.size : null; if (!out.sources[id]) out.sources[id] = { fragment: f, vertex: v }; }
            row.materials.push(m); }
          out.shapes.push(row);
          if (POSE && g && g.attributes.position && typeof s.getVertexPosition === "function") { s.updateWorldMatrix(true, false); const V = s.position.constructor; const v = new V(); const n = g.attributes.position.count; const P = new Float32Array(n * 3);
            for (let k = 0; k < n; k++) { s.getVertexPosition(k, v); v.applyMatrix4(s.matrixWorld); P[k * 3] = v.x; P[k * 3 + 1] = v.y; P[k * 3 + 2] = v.z; }
            const pk = Object.keys(g.attributes).find((k) => k.toLowerCase() === "_part"); const part = pk ? Float32Array.from(g.attributes[pk].array) : null; const R = Float32Array.from(g.attributes.position.array);
            out.pose.push({ name: s.name, points: n, world: b64(P), rest: b64(R), index: g.index ? b64(Uint32Array.from(g.index.array)) : null, part: part ? b64(part) : null, influences: s.morphTargetInfluences ? Array.from(s.morphTargetInfluences) : null, influencesByName: s.morphTargetDictionary ? Object.fromEntries(Object.entries(s.morphTargetDictionary).map(([k, i]) => [k, s.morphTargetInfluences[i]]).filter(([, w]) => w !== 0)) : null }); }
        });
        shapes.forEach((t, j) => { t.layers.mask = masks[j]; });
        return out; }, { rootName: `${man}.built`, THINGS, POSE });
      if (got.pose) { writeFileSync(`${dir}/${tier}.pose.json`, JSON.stringify({ eye: from, aim, fov, W, H, pose: got.pose })); delete got.pose; }
      if (got.sources) { for (const [id, t] of Object.entries(got.sources)) { writeFileSync(`${dir}/${tier}.${id}.frag.glsl`, t.fragment); writeFileSync(`${dir}/${tier}.${id}.vert.glsl`, t.vertex); } delete got.sources; }
      writeFileSync(`${dir}/${tier}.things.json`, JSON.stringify(got, null, 1)); console.log(`${name}: things ${got.error ?? got.shapes.length + " shapes: " + got.shapes.map((x) => x.name + " " + (x.byThePagesCounter ? x.byThePagesCounter.draws + "/" + x.byThePagesCounter.triangles : "")).join("; ")}`);
    }
    back.pageErrors = errors.slice(); writeFileSync(`${dir}/${tier}.back.json`, JSON.stringify(back, null, 1)); writeFileSync(`${dir}/${tier}.draws.json`, JSON.stringify(counts, null, 1));
    console.log(`${name}: served ${served}, tick ${back.tick}, line ${back.lineId}, speaking ${back.speaking.map((l) => l.speaker + " " + l.lineId).join("; ")}, frame calls ${counts.stats.calls}, triangles ${counts.stats.triangles}, samples ${counts.stats.samples}`);
  }
} finally { await close(); }
