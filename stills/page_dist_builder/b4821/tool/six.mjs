// Outside the repo, no change in src. After B4821 (2): ONE fresh film page, the seat still (the steps of tools/still.mjs: view
// room.v1, preset hand.before-draw, seed 1987, frame 33), then from outside, each with the still drawn again:
//  watched     nothing changed; in the first sample's pass of each man's top light: (iv) the framebuffer's status before the first
//              draw and after the last and the drawer's error flag drained after the pass (these on every pass of the still),
//              (v) the drawer's own state at the first draw, (vi) the shadow camera's matrices, (ii) the map read after its clear
//              and after its last draw;
//  anew.vince  (i) Vince's top map disposed, three.js makes a new one;  anew.all  all three disposed;
//  places      (iii) the three top lights' places exchanged (each sample, after the page has set them): vince's light stands at
//              sal's place, sal's at donnie's, donnie's at vince's; each map takes the shapes of the man it now stands over;
//  shadows     (iii) the lights stay, their shadow objects (camera, target, map) exchanged the other way round;
//  last        everything put back.
// node six.mjs <outDir>     env ROW ROOT W H ONLY (comma list of phases)
import fs from "node:fs"; import crypto from "node:crypto";
const [outDir] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
const ROW = process.env.ROW || "/home/user/workspace/wt-e9c"; const ROOT = process.env.ROOT; const W = Number(process.env.W || 2720), H = Number(process.env.H || 1530);
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;
const out = { tier: "film", folder: ROOT, w: W, h: H, started: new Date().toISOString(), phases: [] };
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const put = () => fs.writeFileSync(`${outDir}/six.json`, JSON.stringify(out));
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

  // the reader's own things; nothing of the page's is wrapped until on()
  out.made = await page.evaluate(() => {
    const S = window.__seen; const T = (window.__six = { lights: new Map(), cams: new Map(), shadow0: new Map(), snaps: [], recs: {}, tally: {}, range: new WeakMap(), own: new WeakMap(), cur: null, pending: null, watch: false, heavy: false, place: null, movePlaces: false, kept: [], wraps: null });
    let scene = null;
    for (const sc of S.scenes) sc.traverse((o) => { if (o.isLight && /^world\.light\.man-top-/.test(o.name)) { const who = o.name.replace("world.light.man-top-", ""); T.lights.set(who, o); T.cams.set(o.shadow.camera, who); T.shadow0.set(who, o.shadow); scene = sc; } });
    T.scene = scene; const r = (T.r = S.renderers[0]); const gl = (T.gl = r.getContext());
    const ids = new WeakMap(); let next = 1; const id = (T.id = (o) => { if (o === null || o === undefined) return null; if (!ids.has(o)) ids.set(o, next++); return ids.get(o); });
    const props = (o) => (o && r.properties.has(o) ? r.properties.get(o) : null);
    const n9 = (v) => (Number.isFinite(v) ? Number(v.toPrecision(9)) : String(v));
    const drain = () => { const e = []; for (let i = 0; i < 16; i++) { const c = gl.getError(); if (c === gl.NO_ERROR) break; e.push(c); } return e; };
    T.snap = (label) => {
      const row = { label, tops: {} };
      for (const [who, l] of T.lights) {
        const sh = l.shadow; const m = sh.map; const dt = m && m.depthTexture; const pm = props(m), pd = props(dt), pc = props(m && m.texture);
        row.tops[who] = { shadowOf: T.cams.get(sh.camera), shadowObj: id(sh), cast: l.castShadow, autoUpdate: sh.autoUpdate, asks: [sh.mapSize.x, sh.mapSize.y], target: m ? { obj: id(m), size: [m.width, m.height], viewport: m.viewport.toArray(), scissorTest: m.scissorTest, samples: m.samples, depthBuffer: m.depthBuffer, stencilBuffer: m.stencilBuffer,
            keys: pm ? Object.keys(pm).sort().map((k) => k + ":" + (pm[k] === null ? "null" : typeof pm[k] === "object" ? "obj" + id(pm[k]) : String(pm[k]))) : null, glFramebuffer: pm ? id(pm.__webglFramebuffer) : null } : null,
          depth: dt ? { obj: id(dt), image: [dt.image.width, dt.image.height], type: dt.type, format: dt.format, compare: dt.compareFunction, min: dt.minFilter, mag: dt.magFilter, version: dt.version, glTexture: pd ? id(pd.__webglTexture) : null, glVersion: pd ? pd.__version : null } : null,
          colour: m && m.texture ? { obj: id(m.texture), glTexture: pc ? id(pc.__webglTexture) : null } : null };
      }
      T.snaps.push(row); return row;
    };
    // the small picture a depth map is drawn into to be read, and the state put back as it was
    const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const R = (T.reader = { fbs: new Map() }); const drawArrays = gl.drawArrays;
    const st0 = { prog: gl.getParameter(gl.CURRENT_PROGRAM) };
    R.vs = mk(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }");
    R.fs = mk(gl.FRAGMENT_SHADER, "#version 300 es\nprecision highp float; precision highp int; uniform highp sampler2D d; out vec4 o;\nvoid main(){ float z = texelFetch(d, ivec2(gl_FragCoord.xy), 0).r; highp uint u = min(uint(clamp(z, 0.0, 1.0) * 16777215.0 + 0.5), 16777215u); o = vec4(float((u >> 16) & 255u), float((u >> 8) & 255u), float(u & 255u), 255.0) / 255.0; }");
    R.pr = gl.createProgram(); gl.attachShader(R.pr, R.vs); gl.attachShader(R.pr, R.fs); gl.linkProgram(R.pr); if (!gl.getProgramParameter(R.pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(R.pr));
    gl.useProgram(R.pr); gl.uniform1i(gl.getUniformLocation(R.pr, "d"), 0); gl.useProgram(st0.prog);
    R.sm = gl.createSampler(); gl.samplerParameteri(R.sm, gl.TEXTURE_COMPARE_MODE, gl.NONE); gl.samplerParameteri(R.sm, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.samplerParameteri(R.sm, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const EN = [gl.DEPTH_TEST, gl.BLEND, gl.SCISSOR_TEST, gl.CULL_FACE, gl.STENCIL_TEST, gl.RASTERIZER_DISCARD, gl.SAMPLE_ALPHA_TO_COVERAGE, gl.SAMPLE_COVERAGE];
    T.readDepth = (tex, w, h, own = false) => {
      const s = { dfb: gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING), rfb: gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), prog: gl.getParameter(gl.CURRENT_PROGRAM), act: gl.getParameter(gl.ACTIVE_TEXTURE), vao: gl.getParameter(gl.VERTEX_ARRAY_BINDING),
        vp: gl.getParameter(gl.VIEWPORT), en: EN.map((c) => gl.isEnabled(c)), cm: gl.getParameter(gl.COLOR_WRITEMASK), pack: gl.getParameter(gl.PIXEL_PACK_BUFFER_BINDING) };
      gl.activeTexture(gl.TEXTURE0); s.t0 = gl.getParameter(gl.TEXTURE_BINDING_2D); s.s0 = gl.getParameter(gl.SAMPLER_BINDING);
      const key = w + "x" + h; let f = R.fbs.get(key);
      if (!f) { const ct = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, ct); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ct, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
        f = { ct, fb, ok: gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE }; R.fbs.set(key, f); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, f.fb); gl.bindTexture(gl.TEXTURE_2D, tex); gl.bindSampler(0, R.sm); gl.useProgram(R.pr); gl.bindVertexArray(null); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      const tp = (k) => gl.getTexParameter(gl.TEXTURE_2D, k);
      const params = own ? null : { compareMode: tp(gl.TEXTURE_COMPARE_MODE), compareFunc: tp(gl.TEXTURE_COMPARE_FUNC), min: tp(gl.TEXTURE_MIN_FILTER), mag: tp(gl.TEXTURE_MAG_FILTER), baseLevel: tp(gl.TEXTURE_BASE_LEVEL), maxLevel: tp(gl.TEXTURE_MAX_LEVEL), immutable: tp(gl.TEXTURE_IMMUTABLE_FORMAT), levels: tp(gl.TEXTURE_IMMUTABLE_LEVELS), wrapS: tp(gl.TEXTURE_WRAP_S) };
      gl.viewport(0, 0, w, h); for (const c of EN) gl.disable(c); gl.colorMask(true, true, true, true);
      drawArrays.call(gl, gl.TRIANGLES, 0, 3);
      const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.bindSampler(0, s.s0); gl.bindTexture(gl.TEXTURE_2D, s.t0); gl.activeTexture(s.act); gl.useProgram(s.prog); gl.bindVertexArray(s.vao); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, s.pack);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, s.dfb); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, s.rfb); gl.viewport(s.vp[0], s.vp[1], s.vp[2], s.vp[3]); EN.forEach((c, i) => (s.en[i] ? gl.enable(c) : gl.disable(c))); gl.colorMask(s.cm[0], s.cm[1], s.cm[2], s.cm[3]);
      const rgb = new Uint8Array(w * h * 3); let zero = 0, far = 0, lo = 16777215, hi = 0, fnv = 2166136261 | 0;
      for (let i = 0, j = 0; i < px.length; i += 4) { const u = (px[i] << 16) | (px[i + 1] << 8) | px[i + 2]; rgb[j++] = px[i]; rgb[j++] = px[i + 1]; rgb[j++] = px[i + 2]; fnv = Math.imul(Math.imul(Math.imul(fnv ^ px[i], 16777619) ^ px[i + 1], 16777619) ^ px[i + 2], 16777619); if (u === 0) zero++; else if (u === 16777215) far++; if (u < lo) lo = u; if (u > hi) hi = u; }
      const k = T.kept.push(rgb) - 1;
      const o = { px: w * h, zero, far, between: w * h - zero - far, nearest: n9(lo / 16777215), farthest: n9(hi / 16777215), readerTargetComplete: f.ok, fnv: (fnv >>> 0).toString(16).padStart(8, "0"), kept: k }; if (params) o.textureAsTheDrawerHoldsIt = params; return o;
    };
    // the same map read the other way: the target's depth copied (a blit) into a depth picture of the reader's own, and that one read
    T.readByCopy = (fbo, w, h) => {
      const s = { dfb: gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING), rfb: gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), act: gl.getParameter(gl.ACTIVE_TEXTURE), sc: gl.isEnabled(gl.SCISSOR_TEST), dm: gl.getParameter(gl.DEPTH_WRITEMASK) };
      gl.activeTexture(gl.TEXTURE0); s.t0 = gl.getParameter(gl.TEXTURE_BINDING_2D);
      const key = "copy" + w + "x" + h; let f = R.fbs.get(key);
      if (!f) { const ct = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, ct); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, ct, 0);
        f = { ct, fb, ok: gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE }; R.fbs.set(key, f); }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, f.fb); gl.disable(gl.SCISSOR_TEST); gl.depthMask(true);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      gl.bindTexture(gl.TEXTURE_2D, s.t0); gl.activeTexture(s.act); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, s.dfb); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, s.rfb); if (s.sc) gl.enable(gl.SCISSOR_TEST); gl.depthMask(s.dm);
      const e = drain(); const o = T.readDepth(f.ct, w, h, true); o.copyTargetComplete = f.ok; o.errorsOfTheCopy = e; return o;
    };
    const texOf = (sh) => { const dt = sh.map && sh.map.depthTexture; const p = props(dt); return p && p.__webglTexture ? [p.__webglTexture, dt.image.width, dt.image.height] : null; };
    T.readOutside = (who) => { const x = texOf(T.shadow0.get(who)); if (!x) return { who, error: "no texture of the drawer's" }; const before = drain(); const o = T.readDepth(x[0], x[1], x[2]); o.who = who; o.errorsBefore = before; o.errorsOfTheRead = drain();
      const pm = props(T.shadow0.get(who).map); if (pm && pm.__webglFramebuffer) { const c = T.readByCopy(pm.__webglFramebuffer, x[1], x[2]); T.kept[c.kept] = null; delete c.kept; c.errorsAfter = drain(); o.byCopy = c; }
      return o; };
    T.take = async (k) => { const rgb = T.kept[k]; T.kept[k] = null; let s = ""; for (let i = 0; i < rgb.length; i += 32768) s += String.fromCharCode.apply(null, rgb.subarray(i, i + 32768)); return btoa(s); };
    T.digest = async (k) => { const rgb = T.kept[k]; T.kept[k] = null; const d = await crypto.subtle.digest("SHA-256", rgb); return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join(""); };

    const ownOf = (o) => { if (T.own.has(o)) return T.own.get(o); let own = "other"; for (let c = o; c; c = c.parent) { if (c.name.startsWith("every ") && c.parent && c.parent.name === "table") { own = "table"; break; } const m = /^(sal|vince|donnie)\.built$/.exec(c.name); if (m) { own = m[1]; break; } } T.own.set(o, own); return own; };
    const recOf = (who) => (T.recs[who] ||= { who, passes: 0, noDraw: 0, statusBeforeFirstDraw: {}, statusAfterLastDraw: {}, errorsBeforeFirstDraw: {}, errorsAfterPass: {}, heldBy: {}, heavy: null });
    const bump = (o, k) => { o[k] = (o[k] || 0) + 1; };
    const SAMPLERS = new Set([0x8b5e, 0x8b5f, 0x8b60, 0x8b62, 0x8dc1, 0x8dc4, 0x8dc5, 0x8dca, 0x8dcb, 0x8dcc, 0x8dcf, 0x8dd2, 0x8dd3, 0x8dd4, 0x8dd7]);
    const firstDraw = (c, call, args) => {
      const rec = c.rec; const eb = drain(); for (const e of eb) bump(rec.errorsBeforeFirstDraw, e);
      bump(rec.statusBeforeFirstDraw, gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER));
      if (!c.heavy) return;
      const sh = c.shadow, m = sh.map, dt = m.depthTexture, cam = sh.camera; const pm = props(m), pd = props(dt); const glTex = pd && pd.__webglTexture; const light = c.light;
      const h = (rec.heavy = { call, args: args.map((a) => (typeof a === "number" ? a : "(object)")) });
      const dfb = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
      const att = (a) => { const t = gl.getFramebufferAttachmentParameter(gl.DRAW_FRAMEBUFFER, a, gl.FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE); if (t === gl.NONE) return { type: "none" }; const o = gl.getFramebufferAttachmentParameter(gl.DRAW_FRAMEBUFFER, a, gl.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME);
        return { type: t === gl.TEXTURE ? "texture" : t === gl.RENDERBUFFER ? "renderbuffer" : String(t), obj: id(o), level: t === gl.TEXTURE ? gl.getFramebufferAttachmentParameter(gl.DRAW_FRAMEBUFFER, a, gl.FRAMEBUFFER_ATTACHMENT_TEXTURE_LEVEL) : null, isTheMapsTexture: o === glTex,
          componentType: gl.getFramebufferAttachmentParameter(gl.DRAW_FRAMEBUFFER, a, gl.FRAMEBUFFER_ATTACHMENT_COMPONENT_TYPE), bits: a === gl.DEPTH_ATTACHMENT ? gl.getFramebufferAttachmentParameter(gl.DRAW_FRAMEBUFFER, a, gl.FRAMEBUFFER_ATTACHMENT_DEPTH_SIZE) : null }; };
      h.state = { depthMask: gl.getParameter(gl.DEPTH_WRITEMASK), depthTest: gl.isEnabled(gl.DEPTH_TEST), depthFunc: gl.getParameter(gl.DEPTH_FUNC), colourMask: Array.from(gl.getParameter(gl.COLOR_WRITEMASK)), scissorTest: gl.isEnabled(gl.SCISSOR_TEST), scissorBox: Array.from(gl.getParameter(gl.SCISSOR_BOX)), viewport: Array.from(gl.getParameter(gl.VIEWPORT)),
        depthRange: Array.from(gl.getParameter(gl.DEPTH_RANGE)), depthClear: gl.getParameter(gl.DEPTH_CLEAR_VALUE), rasterizerDiscard: gl.isEnabled(gl.RASTERIZER_DISCARD), cull: gl.isEnabled(gl.CULL_FACE), cullMode: gl.getParameter(gl.CULL_FACE_MODE), frontFace: gl.getParameter(gl.FRONT_FACE),
        polygonOffset: gl.isEnabled(gl.POLYGON_OFFSET_FILL), polygonOffsetFactor: gl.getParameter(gl.POLYGON_OFFSET_FACTOR), polygonOffsetUnits: gl.getParameter(gl.POLYGON_OFFSET_UNITS), stencilTest: gl.isEnabled(gl.STENCIL_TEST), blend: gl.isEnabled(gl.BLEND),
        sampleCoverage: gl.isEnabled(gl.SAMPLE_COVERAGE), alphaToCoverage: gl.isEnabled(gl.SAMPLE_ALPHA_TO_COVERAGE), drawBuffer0: gl.getParameter(gl.DRAW_BUFFER0),
        boundFramebuffer: id(dfb), readFramebuffer: id(gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)), boundIsTheTargets: Boolean(pm) && dfb === pm.__webglFramebuffer, targetsFramebuffer: pm ? id(pm.__webglFramebuffer) : null,
        depthAttached: att(gl.DEPTH_ATTACHMENT), stencilAttached: att(gl.STENCIL_ATTACHMENT), colourAttached: att(gl.COLOR_ATTACHMENT0), mapsTexture: id(glTex), isTexture: glTex ? gl.isTexture(glTex) : null };
      const act = gl.getParameter(gl.ACTIVE_TEXTURE); const units = gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS); const boundOn = [];
      for (let u = 0; u < units; u++) { gl.activeTexture(gl.TEXTURE0 + u); if (glTex && gl.getParameter(gl.TEXTURE_BINDING_2D) === glTex) boundOn.push(u); }
      gl.activeTexture(act);
      const prog = gl.getParameter(gl.CURRENT_PROGRAM); const samplers = []; const uni = {};
      if (prog) { const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
        for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(prog, i); if (!info) continue; const base = info.name.replace(/\[0\]$/, "");
          if (SAMPLERS.has(info.type)) for (let k = 0; k < info.size; k++) { const nm = info.size > 1 ? `${base}[${k}]` : info.name; const loc = gl.getUniformLocation(prog, nm); if (loc) samplers.push([nm, info.type, gl.getUniform(prog, loc)]); }
          else if (/^(projectionMatrix|modelViewMatrix|modelMatrix|viewMatrix)$/.test(info.name)) { const loc = gl.getUniformLocation(prog, info.name); if (loc) uni[info.name] = Array.from(gl.getUniform(prog, loc)).map(n9); } } }
      h.state.program = id(prog); h.state.unitsOfTheDrawer = units; h.state.mapsTextureBoundOnUnits = boundOn; h.state.programSamplers = samplers; h.state.mapsTextureOnAUnitOfTheProgram = samplers.some((s) => boundOn.includes(s[2]));
      h.uniformsAsTheDrawerHoldsThem = uni;
      const els = [...cam.projectionMatrix.elements, ...cam.matrixWorldInverse.elements, ...cam.matrixWorld.elements, ...sh.matrix.elements];
      const lp = light.matrixWorld.elements, tp = light.target.matrixWorld.elements;
      h.camera = { projection: cam.projectionMatrix.elements.map(n9), worldInverse: cam.matrixWorldInverse.elements.map(n9), shadowMatrix: sh.matrix.elements.map(n9), near: n9(cam.near), far: n9(cam.far), fov: n9(cam.fov), aspect: n9(cam.aspect), reversedDepth: Boolean(cam.reversedDepth),
        termsNotFinite: els.filter((v) => !Number.isFinite(v)).length, detProjection: n9(cam.projectionMatrix.determinant()), detWorldInverse: n9(cam.matrixWorldInverse.determinant()),
        asks: [sh.mapSize.x, sh.mapSize.y], targetHolds: [m.width, m.height], depthImage: [dt.image.width, dt.image.height], viewportOfTheShadow: sh.getViewport(0).toArray(), frameExtents: sh.getFrameExtents().toArray(),
        bias: sh.bias, normalBias: sh.normalBias, radius: sh.radius, light: light.name, lightAt: [lp[12], lp[13], lp[14]].map(n9), aimsAt: [tp[12], tp[13], tp[14]].map(n9), angle: n9(light.angle), distance: light.distance, intensity: n9(light.intensity), shadowObj: id(sh), targetObj: id(m), depthObj: id(dt) };
      h.errorsOfTheStateRead = drain();
      if (glTex) { h.afterClear = T.readDepth(glTex, dt.image.width, dt.image.height); h.errorsOfTheReadAfterClear = drain();
        if (pm && pm.__webglFramebuffer) { const c = T.readByCopy(pm.__webglFramebuffer, dt.image.width, dt.image.height); T.kept[c.kept] = null; delete c.kept; c.errorsAfter = drain(); h.afterClearByCopy = c; } }
    };
    const endPass = () => {
      const c = T.cur; T.cur = null; T.pending = null; const rec = c.rec; if (!c.drew) rec.noDraw++;
      bump(rec.statusAfterLastDraw, gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER)); for (const e of drain()) bump(rec.errorsAfterPass, e);
      if (c.heavy && rec.heavy) { const dt = c.shadow.map.depthTexture; const pd = props(dt); if (pd && pd.__webglTexture) { rec.heavy.afterLastDraw = T.readDepth(pd.__webglTexture, dt.image.width, dt.image.height); rec.heavy.errorsOfTheReadAfterLastDraw = drain();
          const pm = props(c.shadow.map); if (pm && pm.__webglFramebuffer) { const y = T.readByCopy(pm.__webglFramebuffer, dt.image.width, dt.image.height); T.kept[y.kept] = null; delete y.kept; y.errorsAfter = drain(); rec.heavy.afterLastDrawByCopy = y; } }
        rec.heavy.boundAtEndIsTheTargets = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING) === (props(c.shadow.map) || {}).__webglFramebuffer; }
    };
    T.on = () => {
      if (T.wraps) return; const w = (T.wraps = { rbd: r.renderBufferDirect, srt: r.setRenderTarget, before: T.scene.onBeforeRender, gl: [] });
      r.setRenderTarget = function (t, ...rest) {
        if (T.cur) { const c = T.cur; try { endPass(); } catch (e) { T.cur = null; T.pending = null; c.rec.readerFault = String(e && e.message).slice(0, 200); } }
        const o = w.srt.call(this, t, ...rest);
        if (t && T.watch) for (const [, l] of T.lights) if (l.shadow.map === t) { const who = T.cams.get(l.shadow.camera); const rec = recOf(who); T.cur = { who, rec, shadow: l.shadow, light: l, drew: false, heavy: T.heavy && rec.passes === 0 }; rec.passes++; bump(rec.heldBy, l.name.replace("world.light.man-top-", "")); break; }
        return o;
      };
      r.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
        const who = T.cams.get(camera);
        if (who === undefined) return w.rbd.call(this, camera, scene, geometry, material, object, group);
        const n = geometry.index ? geometry.index.count : geometry.attributes.position.count; const dr = geometry.drawRange; const live = dr.start < n && dr.count > 0; const own = ownOf(object);
        let draw = live, force = false;
        if (T.place && own !== "table" && own !== "other") { if (own === T.place[who]) { draw = true; force = !live; } else draw = false; }
        else if (live && !T.range.has(geometry)) T.range.set(geometry, [dr.start, dr.count]);
        if (T.watch) { const t = (T.tally[who] ||= {}); if (draw) bump(t, own); }
        if (!draw) { if (live) return; return w.rbd.call(this, camera, scene, geometry, material, object, group); }
        if (T.cur && T.cur.who === who && !T.cur.drew) T.pending = T.cur;
        const was = [dr.start, dr.count];
        if (force) { const u = T.range.get(geometry) || [0, Infinity]; geometry.setDrawRange(u[0], u[1]); }
        try { return w.rbd.call(this, camera, scene, geometry, material, object, group); } finally { if (force) geometry.setDrawRange(was[0], was[1]); T.pending = null; }
      };
      for (const name of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced", "drawRangeElements"]) {
        const o = gl[name]; w.gl.push(name);
        gl[name] = function (...a) { if (T.pending) { const c = T.pending; T.pending = null; c.drew = true; try { firstDraw(c, name, a); } catch (e) { c.rec.readerFault = String(e && e.message).slice(0, 200); } } return o.apply(this, a); };
      }
      T.scene.onBeforeRender = function (...a) {
        if (T.movePlaces && T.place) { const P = {}; for (const [who, l] of T.lights) P[who] = [l.position.clone(), l.target.position.clone()];
          for (const [who, l] of T.lights) { const from = T.place[who]; l.position.copy(P[from][0]); l.target.position.copy(P[from][1]); l.updateMatrixWorld(true); l.target.updateMatrixWorld(true); } }
        return w.before.apply(this, a);
      };
    };
    T.off = () => { const w = T.wraps; if (!w) return 0; r.renderBufferDirect = w.rbd; r.setRenderTarget = w.srt; T.scene.onBeforeRender = w.before; for (const name of w.gl) delete gl[name]; T.wraps = null;
      gl.deleteSampler(R.sm); for (const f of R.fbs.values()) { gl.deleteFramebuffer(f.fb); gl.deleteTexture(f.ct); } gl.deleteProgram(R.pr); gl.deleteShader(R.vs); gl.deleteShader(R.fs); return 1; };
    T.begin = (heavy) => { T.recs = {}; T.tally = {}; T.watch = true; T.heavy = heavy; };
    T.end = async () => { T.watch = false; T.heavy = false; const recs = Object.values(T.recs);
      for (const rec of recs) if (rec.heavy) for (const k of ["afterClear", "afterLastDraw"]) if (rec.heavy[k] && rec.heavy[k].kept !== undefined) { rec.heavy[k].sha256 = await T.digest(rec.heavy[k].kept); delete rec.heavy[k].kept; }
      return { passes: recs, drawnByOwner: T.tally }; };
    return { tops: [...T.lights.keys()], scenes: S.scenes.length, renderers: S.renderers.length, drawer: gl.getParameter(gl.VERSION), units: gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS), errorsAtMaking: drain() };
  });
  const snap = (label) => page.evaluate((label) => window.__six.snap(label), label);
  out.snaps = [await snap("after ready")];
  await page.evaluate(async ({ preset, seed }) => { const t = await window.vrPoker.makeTake({ preset, seed }); await window.vrPoker.loadTake(t.text); }, { preset: "hand.before-draw", seed: 1987 });
  out.snaps.push(await snap("after the take"));
  const still = async (name) => {
    const t = Date.now(); const url = await page.evaluate(() => window.vrPoker.still("room.v1", 33));
    const png = Buffer.from(url.split(",")[1], "base64"); fs.writeFileSync(`${outDir}/${name}.png`, png);
    return { name, sha256: sha(png), bytes: png.length, drawS: Number(((Date.now() - t) / 1000).toFixed(2)) };
  };
  out.first = await still("first"); out.snaps.push(await snap("after the first still")); put();
  await page.evaluate(() => window.__six.on());
  const seenMaps = new Set();
  const phase = async (name, set, unset) => {
    if (ONLY && !ONLY.includes(name)) return;
    const row = { phase: name };
    try {
      if (set) row.set = await page.evaluate(set);
      await page.evaluate(() => window.__six.begin(true));
      try { row.still = await still(name); } finally { row.read = await page.evaluate(() => window.__six.end()); if (unset) row.unset = await page.evaluate(unset); }
      row.maps = [];
      for (const who of out.made.tops) {
        const m = await page.evaluate((who) => window.__six.readOutside(who), who);
        if (m.kept !== undefined) { const raw = Buffer.from(await page.evaluate((k) => window.__six.take(k), m.kept), "base64"); delete m.kept; m.sha256 = sha(raw); if (!seenMaps.has(m.sha256)) { seenMaps.add(m.sha256); m.file = `map.${name}.${who}.rgb24`; fs.writeFileSync(`${outDir}/${m.file}`, raw); } }
        row.maps.push(m);
      }
      out.snaps.push(await snap(`after ${name}`));
    } catch (e) { row.error = String(e && e.message).split("\n")[0].slice(0, 300); }
    out.phases.push(row); put();
  };
  await phase("watched");
  const disposeTops = (names) => { const T = window.__six; const done = []; for (const who of names) { const s = T.shadow0.get(who); if (s.map) { if (s.map.depthTexture) s.map.depthTexture.dispose(); s.map.dispose(); s.map = null; done.push(who); } } return done; };
  await phase("anew.vince", `(${disposeTops})(["vince"])`);
  await phase("anew.all", `(${disposeTops})(["sal", "vince", "donnie"])`);
  await phase("places", () => { const T = window.__six; T.place = { vince: "sal", sal: "donnie", donnie: "vince" }; T.movePlaces = true; return T.place; }, () => { const T = window.__six; T.place = null; T.movePlaces = false; return "put back"; });
  await phase("shadows", () => { const T = window.__six; const L = T.lights, S = T.shadow0; L.get("vince").shadow = S.get("sal"); L.get("sal").shadow = S.get("donnie"); L.get("donnie").shadow = S.get("vince"); T.place = { sal: "vince", donnie: "sal", vince: "donnie" }; T.movePlaces = false; return T.place; },
    () => { const T = window.__six; for (const [who, l] of T.lights) l.shadow = T.shadow0.get(who); T.place = null; return "put back"; });
  await phase("last");
  out.removed = await page.evaluate(() => window.__six.off());
  out.after = await still("after"); 
  out.pageLines = consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8).map((l) => l.slice(0, 240));
  await Promise.race([closeAll(), new Promise((r) => setTimeout(r, 8000))]);
} catch (e) { out.error = String(e && e.message).split("\n").slice(0, 3).join(" | ").slice(0, 500); await Promise.race([closeAll(), new Promise((r) => setTimeout(r, 5000))]); }
out.ended = new Date().toISOString(); put();
console.log("SIX " + JSON.stringify({ first: out.first && out.first.sha256.slice(0, 12), phases: out.phases.map((p) => [p.phase, p.still ? p.still.sha256.slice(0, 12) : p.error, (p.maps || []).map((m) => `${m.who}:${m.zero}/${m.far}/${m.between}`).join(" ")]), after: out.after && out.after.sha256.slice(0, 12), error: out.error || null }));
process.exit(0);
