#!/usr/bin/env node
// What the page itself asks of the GPU for the rough frame (the lead's ruling B727, item 3, Dec 5, 2026), so that
// texmem.mjs's sum of the pictures met on shapes is no longer a floor. Run from the repository's root:
//   node pipeline/look/bench/table_pack/glmem.mjs [--out out/work/table_pack/glmem.json] [--all]
// Method. Before the page's first script runs, the WebGL2 context's own calls are wrapped: createTexture,
// deleteTexture, activeTexture, bindTexture, texStorage2D/3D, texImage2D/3D, compressedTexImage2D, generateMipmap,
// createRenderbuffer, deleteRenderbuffer, bindRenderbuffer, renderbufferStorage(Multisample), framebufferTexture2D
// and framebufferRenderbuffer. Every texture and renderbuffer the page makes is then known by its size, its
// internal format, its levels and whether it is a target the page draws into. The page then draws the take's
// frame from the seat (view room.v1, preset hand.before-draw, frame 33) as texmem.mjs and drawlines.mjs do.
// Each live texture is then set against three's own (`renderer.properties.get(texture).__webglTexture`) for every
// texture a shape, the scene or a light holds: those are named by their owner, the rest are "not met by the walk"
// and listed by size and format.
// Bytes: each level's width x height (x depth, x 6 faces of a cube) x the bytes a pixel of its internal format
// (RGB8 and SRGB8 counted as 4: a GPU stores them padded); the levels are those the page stored or uploaded, or
// the whole chain after generateMipmap. A multisampled renderbuffer is its size x its samples. The canvas's own
// drawing buffer is not made by a call: it is given apart (width x height x 4 colour + 4 depth-stencil, STATED).
// It is a sum of what was asked, not a reading of the GPU's own allocator.
// --all (the lead's ruling B759, item 4): before the count, every picture a shape of the scene holds, seen or
// hidden, is sent to the card (three's `renderer.initTexture`), so the count no longer depends on what the seat
// happens to see at this frame. Bone textures are named by their skeleton, morph-target textures by the shape
// whose size they match, and each texture still not met is given with the call's stack at its making. The seat's
// picture is written beside the output (<out>.seat.png).
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const { frozenSite, serveDirs } = await lib("frozen.mjs");
const { launch } = await lib("browser.mjs");
const { existsSync } = await import("node:fs");
const a = args();
const cfg = config();
const outFile = resolve(a.flag("out", "out/work/table_pack/glmem.json"));
const sendAll = a.has ? a.has("all") : process.argv.includes("--all");
// B1019 (2): another take and frame than the first hand's frame 33 (the ledger's worst frame of the whole hand).
const PRESET = a.flag("preset", "hand.before-draw");
const FRAME = Number(a.flag("frame", "33"));
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();

const hook = () => {
  const G = (window.__glmem = { textures: new Map(), buffers: new Map(), next: 1, made: 0, deleted: 0 });
  const BPP = {
    0x8058: 4, 0x8c43: 4, 0x8051: 4, 0x8c41: 4, 0x1908: 4, 0x1907: 4, 0x881a: 8, 0x8814: 16, 0x881b: 8, 0x8815: 16, 0x8229: 1, 0x822b: 2, 0x822d: 2, 0x822e: 4,
    0x822f: 4, 0x8230: 8, 0x8c3a: 4, 0x8059: 4, 0x81a5: 2, 0x81a6: 4, 0x8cac: 4, 0x88f0: 4, 0x8cad: 8, 0x1902: 4, 0x84f9: 4, 0x8d48: 1, 0x1909: 1, 0x190a: 2, 0x1906: 1, 0x1903: 1,
  };
  const P = WebGL2RenderingContext.prototype;
  const wrap = (name, fn) => { const own = P[name]; if (!own) return; P[name] = function (...x) { const out = own.apply(this, x); try { fn.call(this, out, ...x); } catch (e) { G.error = String(e); } return out; }; };
  const st = (gl) => (gl.__glmemState ??= { unit: 0, bound: {}, rb: null });
  const current = (gl, target) => {
    const s = st(gl);
    const key = target >= 0x8515 && target <= 0x851a ? 0x8513 : target;
    return s.bound[`${s.unit}:${key}`];
  };
  wrap("createTexture", function (t) { if (!t) return; t.__glmem = G.next++; G.made++; G.textures.set(t.__glmem, { id: t.__glmem, levels: {}, faces: new Set(), stored: 0, generated: false, attached: false, source: "", stack: String(new Error().stack).split("\n").slice(2, 10).map((l) => l.trim()) }); });
  wrap("deleteTexture", function (_o, t) { if (t?.__glmem) { G.textures.delete(t.__glmem); G.deleted++; } });
  wrap("activeTexture", function (_o, u) { st(this).unit = u; });
  wrap("bindTexture", function (_o, target, t) { const s = st(this); s.bound[`${s.unit}:${target}`] = t?.__glmem ?? 0; const e = G.textures.get(t?.__glmem); if (e) e.target = target; });
  const level = (gl, target, lvl, fmt, w, h, d, source) => {
    const e = G.textures.get(current(gl, target));
    if (!e) return;
    e.format = fmt;
    if (target >= 0x8515 && target <= 0x851a) e.faces.add(target);
    e.levels[lvl] = [w, h, d];
    if (source && !e.source) e.source = source;
  };
  wrap("texStorage2D", function (_o, target, levels, fmt, w, h) { const e = G.textures.get(current(this, target)); if (!e) return; e.format = fmt; e.stored = levels; for (let l = 0; l < levels; l++) e.levels[l] = [Math.max(1, w >> l), Math.max(1, h >> l), 1]; });
  wrap("texStorage3D", function (_o, target, levels, fmt, w, h, d) { const e = G.textures.get(current(this, target)); if (!e) return; e.format = fmt; e.stored = levels; for (let l = 0; l < levels; l++) e.levels[l] = [Math.max(1, w >> l), Math.max(1, h >> l), target === 0x806f ? Math.max(1, d >> l) : d]; });
  wrap("texImage2D", function (_o, target, lvl, fmt, ...r) {
    if (r.length >= 5) level(this, target, lvl, fmt, r[0], r[1], 1, r[5] ? r[5].constructor?.name : "empty");
    else { const src = r[2]; level(this, target, lvl, fmt, src?.width ?? src?.videoWidth ?? 0, src?.height ?? src?.videoHeight ?? 0, 1, src?.constructor?.name ?? ""); }
  });
  wrap("texSubImage2D", function (_o, target, _lvl, _x, _y, ...r) { const e = G.textures.get(current(this, target)); if (!e || e.source) return; const src = r.length >= 5 ? r[4] : r[2]; e.source = src?.constructor?.name ?? "empty"; });
  wrap("texImage3D", function (_o, target, lvl, fmt, w, h, d) { level(this, target, lvl, fmt, w, h, d, "3d"); });
  wrap("compressedTexImage2D", function (_o, target, lvl, fmt, w, h, _b, data) { level(this, target, lvl, fmt, w, h, 1, "compressed"); const e = G.textures.get(current(this, target)); if (e) (e.compressed ??= {})[lvl] = data?.byteLength ?? 0; });
  wrap("generateMipmap", function (_o, target) { const e = G.textures.get(current(this, target)); if (e) e.generated = true; });
  wrap("framebufferTexture2D", function (_o, _t, attachment, _tt, t) { const e = G.textures.get(t?.__glmem); if (e) { e.attached = true; e.attachment = attachment; } });
  wrap("framebufferTextureLayer", function (_o, _t, attachment, t) { const e = G.textures.get(t?.__glmem); if (e) { e.attached = true; e.attachment = attachment; } });
  wrap("createRenderbuffer", function (b) { if (!b) return; b.__glmem = G.next++; G.buffers.set(b.__glmem, { id: b.__glmem }); });
  wrap("deleteRenderbuffer", function (_o, b) { if (b?.__glmem) G.buffers.delete(b.__glmem); });
  wrap("bindRenderbuffer", function (_o, _t, b) { st(this).rb = b?.__glmem ?? 0; });
  wrap("renderbufferStorage", function (_o, _t, fmt, w, h) { const e = G.buffers.get(st(this).rb); if (e) Object.assign(e, { format: fmt, w, h, samples: 1 }); });
  wrap("renderbufferStorageMultisample", function (_o, _t, samples, fmt, w, h) { const e = G.buffers.get(st(this).rb); if (e) Object.assign(e, { format: fmt, w, h, samples: Math.max(1, samples) }); });
  G.report = () => {
    const bpp = (f) => BPP[f] ?? 4;
    const textures = [...G.textures.values()].map((e) => {
      const base = e.levels[0] ?? [0, 0, 1];
      const faces = e.target === 0x8513 ? 6 : 1;
      let levels = Object.keys(e.levels).map(Number).sort((x, y) => x - y).map((l) => e.levels[l]);
      if (e.generated && !e.stored) { levels = []; let [w, h, d] = base; for (;;) { levels.push([w, h, d]); if (w <= 1 && h <= 1) break; w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); } }
      const bytes = e.compressed ? Object.values(e.compressed).reduce((n, b) => n + b, 0) * faces : levels.reduce((n, [w, h, d]) => n + w * h * d * bpp(e.format) * faces, 0);
      return { id: e.id, w: base[0], h: base[1], d: base[2], cube: faces === 6, format: e.format, knownFormat: e.format in BPP, levels: levels.length, bytes, target: e.attached, attachment: e.attachment ?? null, source: e.source, stack: e.stack };
    });
    const buffers = [...G.buffers.values()].filter((b) => b.w).map((b) => ({ ...b, knownFormat: b.format in BPP, bytes: b.w * b.h * bpp(b.format) * b.samples }));
    return { textures, buffers, made: G.made, deleted: G.deleted, error: G.error ?? null };
  };
};

const site = await frozenSite(root);
const served = await serveDirs([site.dir, ...[site.publicDir].filter((d) => existsSync(d))]);
const { browser, page, consoleLines } = await launch({ width: 1280, height: 720 });
try {
  await page.addInitScript(hook);
  const q = new URLSearchParams({ mode: "capture", tier: "rough", w: "1280", h: "720", preset: PRESET, seed: String(cfg.seed) });
  await page.goto(`${served.address}?${q}`, { waitUntil: "load" });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  const out = await page.evaluate(async ({ seed, sendAll, PRESET, FRAME }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    v.still("room.v1", FRAME);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const game = scene.getObjectByName("the game");
    // The renderer, reached as it draws the frame once more.
    let renderer = null, hooked = null;
    game.traverse((o) => { if (!hooked && o.isMesh && o.visible) hooked = o; });
    const own = hooked.onBeforeRender;
    hooked.onBeforeRender = function (r, ...rest) { renderer = r; return own.call(this, r, ...rest); };
    v.still("room.v1", FRAME);
    hooked.onBeforeRender = own;
    // --all: every picture any shape of the game holds is sent to the card, seen or hidden (a hidden shape's
    // picture is sent the first time it is shown: the side crate, the beer, the words' cards), then the frame is
    // drawn once more. A picture not yet made by the page at this frame cannot be sent and is not in the count.
    const sent = { asked: 0, already: 0, sentNow: 0, failed: 0 };
    if (sendAll) {
      const done = new Set();
      const send = (tex) => {
        if (!tex || !tex.isTexture || done.has(tex) || tex.isRenderTargetTexture || tex.isDepthTexture) return;
        done.add(tex);
        sent.asked++;
        if (renderer.properties.get(tex).__webglTexture) { sent.already++; return; }
        try { renderer.initTexture(tex); if (renderer.properties.get(tex).__webglTexture) sent.sentNow++; else sent.failed++; } catch { sent.failed++; }
      };
      scene.traverse((o) => {
        for (const m of [o.material].flat()) {
          if (!m) continue;
          for (const k of Object.keys(m)) send(m[k]);
          if (m.uniforms) for (const u of Object.values(m.uniforms)) send(u?.value);
        }
      });
      v.still("room.v1", FRAME);
    }
    const png = v.still("room.v1", FRAME);
    const OWNER = (topName) => {
      const man = /^(sal|vince|donnie)\.built$/.exec(topName)?.[1];
      if (man) return man[0].toUpperCase() + man.slice(1);
      if (topName === "table") return "table";
      if (topName === "room.smoke-in-the-room") return "smoke";
      if (topName.startsWith("room.")) return "room";
      if (topName.startsWith("hands.")) return "hands";
      if (topName.startsWith("shop.")) return "shop";
      if (topName.startsWith("ui.")) return "the page's words";
      return `other (${topName})`;
    };
    const met = new Map(); // GL texture id -> { owner, where, drawn }
    const note = (tex, owner, where, drawn) => {
      if (!tex || !tex.isTexture) return;
      const id = renderer.properties.get(tex).__webglTexture?.__glmem;
      if (!id) return;
      const had = met.get(id);
      if (had) { had.drawn ||= drawn; return; }
      met.set(id, { owner, where, drawn, name: tex.name || tex.image?.src?.split("/").pop()?.slice(0, 60) || "" });
    };
    const walk = (o, top, path, seen) => {
      const here = seen && o.visible;
      const p = `${path}/${o.name || `(${o.type})`}`;
      if (o.isMesh || o.isPoints || o.isLine || o.isSprite) {
        for (const m of [o.material].flat()) {
          if (!m) continue;
          for (const k of Object.keys(m)) note(m[k], OWNER(top), `${p} ${m.name || m.type}.${k}`, here);
          if (m.uniforms) for (const [k, u] of Object.entries(m.uniforms)) note(u?.value, OWNER(top), `${p} ${m.name || m.type} uniform ${k}`, here);
        }
      }
      for (const c of o.children) walk(c, top, p, here);
    };
    for (const c of game.children) walk(c, c.name || `(${c.type})`, "", game.visible);
    note(scene.environment, "the frame's own", "scene.environment", true);
    note(scene.background, "the frame's own", "scene.background", true);
    scene.traverse((o) => { if (o.isLight && o.shadow?.map) note(o.shadow.map.texture, "the frame's own", `shadow map of ${o.name || o.type}`, true); if (o.isLight && o.shadow?.map?.depthTexture) note(o.shadow.map.depthTexture, "the frame's own", `shadow map's depth of ${o.name || o.type}`, true); });
    const gl = renderer.getContext();
    // Bone textures (three's own, one for each skeleton) and morph-target textures (three's own, one for each
    // geometry with morph targets: a 2D array, width = corners x the kinds of data, depth = the targets).
    const maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const morphs = [];
    for (const c of game.children) {
      const top = c.name || `(${c.type})`;
      c.traverse((o) => {
        if (o.isSkinnedMesh && o.skeleton?.boneTexture) note(o.skeleton.boneTexture, OWNER(top), `bone texture of the skeleton of ${top}/${o.name} (${o.skeleton.bones.length} bones)`, true);
        const ma = o.isMesh ? o.geometry?.morphAttributes : null;
        const first = ma && (ma.position || ma.normal || ma.color);
        if (!first || first.length === 0) return;
        const kinds = (ma.position ? 1 : 0) + (ma.normal ? 1 : 0) + (ma.color ? 1 : 0);
        let w = o.geometry.attributes.position.count * kinds, h = 1;
        if (w > maxSize) { h = Math.ceil(w / maxSize); w = maxSize; }
        morphs.push({ owner: OWNER(top), shape: `${top}/${o.name}`, w, h, d: first.length, corners: o.geometry.attributes.position.count, kinds, visible: o.visible });
      });
    }
    const r = window.__glmem.report();
    const metIds = new Set(met.keys());
    const morphSeen = new Set();
    for (const t of r.textures) {
      if (metIds.has(t.id) || t.d <= 1) continue;
      const m = morphs.find((x) => x.w === t.w && x.h === t.h && x.d === t.d && !morphSeen.has(x));
      if (!m) continue;
      morphSeen.add(m);
      met.set(t.id, { owner: m.owner, where: `morph-target texture of ${m.shape}: ${m.corners} corners x ${m.kinds} kinds of data, ${m.d} targets (matched by its size)`, drawn: m.visible, name: "" });
    }
    return {
      ...r, png, sent, morphs, met: [...met.entries()].map(([id, m]) => ({ id, ...m })),
      renderer: { memory: { ...renderer.info.memory }, render: { ...renderer.info.render }, programs: renderer.info.programs?.length ?? null },
      canvas: { w: gl.drawingBufferWidth, h: gl.drawingBufferHeight, antialias: gl.getContextAttributes().antialias, samples: gl.getParameter(gl.SAMPLES) },
    };
  }, { seed: cfg.seed, sendAll, PRESET, FRAME });
  const MB = (b) => +(b / 1048576).toFixed(2);
  // A texture's maker: the call's stack at createTexture, each line with the built script's own text at that place.
  const scripts = new Map();
  const where = (stack) => (stack ?? []).map((line) => {
    const m = /\/((?:assets\/)?[^/\s:()]+\.js):(\d+):(\d+)/.exec(line);
    if (!m) return line;
    const file = resolve(site.dir, m[1]);
    if (!scripts.has(file)) scripts.set(file, existsSync(file) ? readFileSync(file, "utf8").split("\n") : null);
    const text = scripts.get(file)?.[Number(m[2]) - 1];
    return text ? `${m[1]}:${m[2]}:${m[3]}  ${text.slice(Math.max(0, Number(m[3]) - 90), Number(m[3]) + 150)}` : line;
  });
  const metBy = new Map(out.met.map((m) => [m.id, m]));
  const hex = (f) => (f === undefined ? "none" : "0x" + f.toString(16));
  const rows = out.textures.map((t) => ({ ...t, format: hex(t.format), mb: MB(t.bytes), size: `${t.w}x${t.h}${t.d > 1 ? "x" + t.d : ""}${t.cube ? " x6" : ""}`, ...(metBy.get(t.id) ?? { owner: "not met by the walk", where: "", drawn: null, name: "" }) }));
  const owners = {};
  for (const r of rows) { const o = (owners[r.owner] ??= { textures: 0, bytes: 0 }); o.textures++; o.bytes += r.bytes; }
  const textureBytes = rows.reduce((n, r) => n + r.bytes, 0), bufferBytes = out.buffers.reduce((n, b) => n + b.bytes, 0);
  const canvasBytes = out.canvas.w * out.canvas.h * 8 * Math.max(1, out.canvas.antialias ? out.canvas.samples : 1);
  const result = {
    commit: git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : ""), budgetMb: cfg.budgets?.rough?.textureMb ?? null,
    renderer: out.renderer, texturesAlive: rows.length, texturesMade: out.made, texturesDeleted: out.deleted, hookError: out.error,
    texturesMb: MB(textureBytes), renderbuffersMb: MB(bufferBytes), canvas: { ...out.canvas, mbStated: MB(canvasBytes) }, wholeMb: MB(textureBytes + bufferBytes + canvasBytes),
    unknownFormats: [...new Set([...rows.filter((r) => !r.knownFormat).map((r) => r.format), ...out.buffers.filter((b) => !b.knownFormat).map((b) => hex(b.format))])],
    byOwner: Object.entries(owners).map(([owner, o]) => ({ owner, textures: o.textures, mb: MB(o.bytes) })).sort((x, y) => y.mb - x.mb),
    everyPictureSent: sendAll ? out.sent : null, morphShapes: out.morphs,
    notMet: rows.filter((r) => r.owner === "not met by the walk").sort((x, y) => y.bytes - x.bytes).map((r) => ({ mb: r.mb, size: r.size, format: r.format, levels: r.levels, target: r.target, attachment: r.attachment === null ? null : hex(r.attachment), source: r.source, madeAt: where(r.stack) })),
    renderbuffers: out.buffers.map((b) => ({ mb: MB(b.bytes), size: `${b.w}x${b.h}`, samples: b.samples, format: hex(b.format) })),
    list: rows.sort((x, y) => y.bytes - x.bytes).map((r) => ({ owner: r.owner, mb: r.mb, size: r.size, format: r.format, levels: r.levels, target: r.target, source: r.source, drawn: r.drawn, name: r.name, where: r.where })),
  };
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(result, null, 1) + "\n");
  writeFileSync(outFile.replace(/\.json$/, "") + ".seat.png", Buffer.from(out.png.split(",")[1], "base64"));
  if (sendAll) console.log(`every picture sent: ${JSON.stringify(out.sent)}`);
  console.log(`${result.commit}: the renderer says ${JSON.stringify(result.renderer.memory)}; the GL calls: ${result.texturesAlive} textures alive (${result.texturesMade} made, ${result.texturesDeleted} deleted), ${result.texturesMb} MB; renderbuffers ${result.renderbuffersMb} MB; the canvas ${result.canvas.w}x${result.canvas.h} ${result.canvas.mbStated} MB (stated); whole ${result.wholeMb} MB of ${result.budgetMb}; hook error ${result.hookError}; unknown formats ${result.unknownFormats.join(",") || "none"}`);
  for (const o of result.byOwner) console.log(`  ${String(o.mb).padStart(8)} MB  ${String(o.textures).padStart(3)} textures  ${o.owner}`);
  for (const n of result.notMet) console.log(`  not met: ${n.mb} MB ${n.size} ${n.format} levels ${n.levels} target ${n.target} ${n.attachment ?? ""} ${n.source}`);
  for (const b of result.renderbuffers) console.log(`  renderbuffer: ${b.mb} MB ${b.size} samples ${b.samples} ${b.format}`);
} catch (e) {
  console.error(e.message, "\n  ", consoleLines.slice(-12).join("\n  "));
  process.exitCode = 1;
} finally {
  await browser.close().catch(() => {});
  await served.close().catch(() => {});
}
