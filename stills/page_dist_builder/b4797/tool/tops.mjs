// Outside the repo. After B4653 (3): ONE fresh film page, the seat still (the steps of tools/still.mjs: view room.v1, preset
// hand.before-draw, seed 1987, frame 33), then, from outside and with no change in src:
//  (b) the still again while every draw into a man's top light's shadow map is written down (the renderer's own
//      renderBufferDirect is wrapped; the draw itself is passed on untouched), by the page's own names;
//  (a) each top light's shadow map read back after that still (its depth texture drawn into a small picture of our own, 24 bits);
//  (c) asked for by CAST=1: the still again with one group of shapes left out of ONE man's top map (env MAP, default vince), each
//      group in turn, then a last still with nothing left out. Nothing of the page's objects is changed; the wrap is taken off at the end.
// node tops.mjs <outDir>     env ROW ROOT W H CAST MAP MAXGROUPS
import fs from "node:fs"; import crypto from "node:crypto";
const [outDir] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
const ROW = process.env.ROW || "/home/user/workspace/wt-e9c"; const ROOT = process.env.ROOT; const W = Number(process.env.W || 2720), H = Number(process.env.H || 1530);
const MAP = process.env.MAP || "vince"; const MAXG = Number(process.env.MAXGROUPS || 60);
const out = { tier: "film", folder: ROOT, w: W, h: H, started: new Date().toISOString() };
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const BUDGET = Number(process.env.BUDGET_S || 240); const put = () => fs.writeFileSync(`${outDir}/tops.json`, JSON.stringify(out));
let closeAll = async () => {};
try {
  const { serveDirs } = await import(`${ROW}/tools/lib/frozen.mjs`); const { launch } = await import(`${ROW}/tools/lib/browser.mjs`);
  const served = await serveDirs([ROOT]); const t0 = Date.now();
  const { browser, page, consoleLines } = await launch({ width: Math.min(W, 1920), height: Math.min(H, 1080) });
  closeAll = async () => { await browser.close().catch(() => {}); await served.close().catch(() => {}); };
  await page.addInitScript(() => {
    const seen = { scenes: [], renderers: [], other: 0 }; const t = new EventTarget();
    t.addEventListener("observe", (e) => { const d = e.detail; if (d && d.isScene) seen.scenes.push(d); else if (d && d.isWebGLRenderer) seen.renderers.push(d); else seen.other++; });
    window.__seen = seen; window.__THREE_DEVTOOLS__ = t;
  });
  const q = new URLSearchParams({ mode: "capture", tier: "film", w: String(W), h: String(H), preset: "hand.before-draw", seed: "1987" });
  await page.goto(`${served.address}?${q}`, { waitUntil: "load" });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  out.readyS = Number(((Date.now() - t0) / 1000).toFixed(2));
  await page.evaluate(async ({ preset, seed }) => { const t = await window.vrPoker.makeTake({ preset, seed }); await window.vrPoker.loadTake(t.text); }, { preset: "hand.before-draw", seed: 1987 });
  const still = async (name) => {
    const t = Date.now(); const url = await page.evaluate(() => window.vrPoker.still("room.v1", 33));
    const png = Buffer.from(url.split(",")[1], "base64"); const file = `${outDir}/${name}.png`; fs.writeFileSync(file, png);
    return { name, sha256: sha(png), bytes: png.length, drawS: Number(((Date.now() - t) / 1000).toFixed(2)) };
  };
  out.first = await still("first");
  // the wrap
  out.install = await page.evaluate(() => {
    const S = window.__seen; const T = (window.__tops = { cams: new Map(), lights: new Map(), rec: new Map(), skip: null, orig: [] });
    for (const sc of S.scenes) sc.traverse((o) => { if (o.isLight && /^world\.light\.man-top-/.test(o.name)) { const who = o.name.replace("world.light.man-top-", ""); T.cams.set(o.shadow.camera, who); T.lights.set(who, o); } });
    const pathOf = (o) => { const p = []; for (let c = o; c; c = c.parent) p.unshift(c.name || `(${c.type})`); return p; };
    const keyOf = (p) => {
      const b = p.findIndex((s) => /^(sal|vince|donnie)\.built$/.test(s)); if (b >= 0) return p[b] + "/" + p[p.length - 1];
      const e = p.findIndex((s, i) => s.startsWith("every ") && p[i - 1] === "table"); if (e >= 0) return "table/" + p[e];
      return p.slice(0, 3).join("/");
    };
    const bad = (arr, n) => { let c = 0; for (let i = 0; i < n; i++) if (!Number.isFinite(arr[i])) c++; return c; };
    for (const r of S.renderers) {
      const orig = r.renderBufferDirect; T.orig.push([r, orig]);
      r.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
        const who = T.cams.get(camera);
        if (who !== undefined) {
          const k = who + "|" + object.uuid + "|" + (group ? group.materialIndex : "");
          let e = T.rec.get(k);
          if (!e) {
            const p = pathOf(object); const m = object.matrixWorld.elements;
            e = { map: who, key: keyOf(p), path: p.slice(-7).join("/"), type: object.type, calls: 0, drawn: 0, n: geometry.index ? geometry.index.count : geometry.attributes.position.count,
              at: [m[12], m[13], m[14]].map((v) => Number(v.toFixed(3))), radius: geometry.boundingSphere ? Number(geometry.boundingSphere.radius.toFixed(3)) : null, culled: object.frustumCulled,
              depth: material && material.type, custom: Boolean(object.customDepthMaterial) };
            if (object.isInstancedMesh) { e.instances = object.count; e.instanceNotFinite = bad(object.instanceMatrix.array, object.count * 16); }
            if (object.isSkinnedMesh && object.skeleton) { e.bones = object.skeleton.bones.length; e.boneNotFinite = bad(object.skeleton.boneMatrices, object.skeleton.boneMatrices.length); }
            T.rec.set(k, e);
          }
          e.calls++;
          const dr = geometry.drawRange; const live = dr.start < e.n && dr.count > 0;
          if (live) { e.drawn++; if (T.skip && T.skip(who, e)) { e.leftOut = (e.leftOut || 0) + 1; return; } }
        }
        return orig.call(this, camera, scene, geometry, material, object, group);
      };
    }
    return { tops: [...T.lights.keys()], renderers: S.renderers.length, scenes: S.scenes.length };
  });
  const NOLIST = process.env.NOLIST === "1";
  if (!NOLIST) out.listed = await still("listed");
  out.list = await page.evaluate(() => [...window.__tops.rec.values()]);
  // the maps
  out.maps = [];
  for (const who of NOLIST ? [] : out.install.tops) {
    const m = await page.evaluate((who) => {
      const S = window.__seen; const T = window.__tops; const l = T.lights.get(who); const info = { who };
      const dt = l.shadow.map && l.shadow.map.depthTexture; if (!dt) return { ...info, error: "no depth texture" };
      info.size = [dt.image.width, dt.image.height]; info.type = dt.type; info.format = dt.format; info.compare = dt.compareFunction;
      let r = null, tex = null; for (const x of S.renderers) { const p = x.properties.get(dt); if (p && p.__webglTexture) { r = x; tex = p.__webglTexture; } }
      if (!tex) return { ...info, error: "no texture of the renderer's" };
      info.reversed = Boolean(r.capabilities.reversedDepthBuffer);
      const gl = r.getContext(); const w = info.size[0], h = info.size[1];
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const vs = sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }");
      const fs = sh(gl.FRAGMENT_SHADER, "#version 300 es\nprecision highp float; precision highp int; uniform highp sampler2D d; out vec4 o;\nvoid main(){ float z = texelFetch(d, ivec2(gl_FragCoord.xy), 0).r; highp uint u = min(uint(clamp(z, 0.0, 1.0) * 16777215.0 + 0.5), 16777215u); o = vec4(float((u >> 16) & 255u), float((u >> 8) & 255u), float(u & 255u), 255.0) / 255.0; }");
      const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      const ct = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ct); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
      const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ct, 0);
      info.fb = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      const sm = gl.createSampler(); gl.samplerParameteri(sm, gl.TEXTURE_COMPARE_MODE, gl.NONE); gl.samplerParameteri(sm, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.samplerParameteri(sm, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.bindSampler(0, sm);
      gl.useProgram(pr); gl.uniform1i(gl.getUniformLocation(pr, "d"), 0); gl.bindVertexArray(null);
      gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.STENCIL_TEST); gl.colorMask(true, true, true, true); gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); info.glError = gl.getError();
      gl.bindSampler(0, null); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(null);
      gl.deleteSampler(sm); gl.deleteFramebuffer(fb); gl.deleteTexture(ct); gl.deleteProgram(pr); gl.deleteShader(vs); gl.deleteShader(fs);
      r.resetState();
      const rgb = new Uint8Array(w * h * 3); for (let i = 0, j = 0; i < px.length; i += 4) { rgb[j++] = px[i]; rgb[j++] = px[i + 1]; rgb[j++] = px[i + 2]; }
      let s = ""; for (let i = 0; i < rgb.length; i += 32768) s += String.fromCharCode.apply(null, rgb.subarray(i, i + 32768));
      return { ...info, b64: btoa(s) };
    }, who).catch((e) => ({ who, error: String(e && e.message).split("\n")[0].slice(0, 200) }));
    if (m.b64) { const raw = Buffer.from(m.b64, "base64"); delete m.b64; m.file = `${outDir}/map.${who}.rgb24`; fs.writeFileSync(m.file, raw); m.sha256 = sha(raw); m.bytes = raw.length; }
    out.maps.push(m);
  }
  // the still after the read-back must still be the first one
  if (!NOLIST) out.afterMaps = await still("after-maps");
  put();
  if (process.env.CAST === "1") {
    const groups = [...new Set(out.list.filter((e) => e.map === MAP && e.drawn > 0).map((e) => e.key))].sort((x, y) => Number(x.startsWith("table/")) - Number(y.startsWith("table/"))).slice(0, MAXG);
    out.cast = { map: MAP, groups: [], named: groups };
    const NOG = process.env.NOGROUPS === "1";
    for (let i = 0; i < groups.length && !NOG; i++) {
      await page.evaluate(({ map, key }) => { window.__tops.skip = (who, e) => who === map && e.key === key; }, { map: MAP, key: groups[i] });
      const s = await still(`cast.${String(i).padStart(2, "0")}`); s.leftOut = groups[i]; out.cast.groups.push(s); put();
      if ((Date.now() - t0) / 1000 > BUDGET) { out.cast.stoppedAfter = i + 1; out.cast.of = groups.length; break; }
    }
    if (!NOG) { await page.evaluate(({ map }) => { window.__tops.skip = (who) => who === map; }, { map: MAP });
      const s = await still("cast.everything"); s.leftOut = "(every shape)"; out.cast.groups.push(s); }
    await page.evaluate(() => { window.__tops.skip = null; });
    // two more outside trials on that one light: its shadow's own two offsets made larger for one still each, then put back
    for (const [name, field, times] of NOG ? [] : [["bias-times-5", "bias", 5], ["normal-bias-times-3", "normalBias", 3]]) {
      const was = await page.evaluate(({ map, field, times }) => { const l = window.__tops.lights.get(map); const w = l.shadow[field]; l.shadow[field] = w * times; return w; }, { map: MAP, field, times });
      const s = await still(`cast.${name}`); s.leftOut = `(nothing; ${field} of ${was} times ${times})`; out.cast.groups.push(s);
      await page.evaluate(({ map, field, was }) => { window.__tops.lights.get(map).shadow[field] = was; }, { map: MAP, field, was });
    }
    // and three with whole lights kept from casting (the lights' own castShadow read as false for one still, then put back)
    for (const [name, re] of [["no-light-casts", "."], ["only-" + MAP + "-top-casts", "^(?!world\\.light\\.man-top-" + MAP + "$)"], ["only-the-three-tops-cast", "^(?!world\\.light\\.man-top-)"]]) {
      const held = await page.evaluate(({ re }) => { const S = window.__seen; const T = window.__tops; const R = new RegExp(re); T.held = [];
        for (const sc of S.scenes) sc.traverse((o) => { if (o.isLight && o.castShadow && R.test(o.name)) { T.held.push(o); Object.defineProperty(o, "castShadow", { get: () => false, set: () => {}, configurable: true, enumerable: true }); } });
        return T.held.map((l) => l.name); }, { re });
      let s; try { s = await still(`hold.${name}`); } finally { await page.evaluate(() => { for (const l of window.__tops.held) Object.defineProperty(l, "castShadow", { value: true, writable: true, configurable: true, enumerable: true }); }); }
      s.leftOut = `(nothing; lights kept from casting: ${held.join(", ")})`; s.held = held; out.cast.groups.push(s); put();
    }
    out.cast.last = await still("cast.last");
  }
  out.removed = await page.evaluate(() => { const T = window.__tops; for (const [r, f] of T.orig) r.renderBufferDirect = f; return T.orig.length; });
  out.pageLines = consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-6).map((l) => l.slice(0, 200));
  await Promise.race([closeAll(), new Promise((r) => setTimeout(r, 8000))]);
} catch (e) { out.error = String(e && e.message).split("\n").slice(0, 3).join(" | ").slice(0, 500); await Promise.race([closeAll(), new Promise((r) => setTimeout(r, 5000))]); }
out.ended = new Date().toISOString();
fs.writeFileSync(`${outDir}/tops.json`, JSON.stringify(out));
console.log("TOPS " + JSON.stringify({ first: out.first && out.first.sha256.slice(0, 12), listed: out.listed && out.listed.sha256.slice(0, 12), afterMaps: out.afterMaps && out.afterMaps.sha256.slice(0, 12), shapes: out.list && out.list.length, maps: out.maps && out.maps.map((m) => [m.who, m.sha256 ? m.sha256.slice(0, 12) : m.error]), error: out.error || null }));
process.exit(0);
