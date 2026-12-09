// THE ELEVENTH'S READER (B4938): tenth.page.js with two changes: the count (a) is left out when window.__elevenOn is set, and the block
// "the eleventh" at the end is added. The reads of the maps (kit, E.maps) are the tenth's, unchanged.
// Outside the repo (B4869 (1), (2)). Put into a page before any script of its own. No change in src.
// (a) the page's own count of what it holds on the drawer, each context apart, ESTIMATED from the calls that
//     make room (textures, renderbuffers, buffers), not asked of the drawer;
// (b) a plain set of depth pictures (plain WebGL2 calls, no library), made the ways seven.html made them, each
//     cleared to far, half drawn at depth 0.5, read through its texture, as a shadow is asked, and by a copy;
//     in a context that is someone else's the drawer's state is read first and put back after;
// (c) the game's own three top shadow maps read through their textures and by a copy.
(() => {
  const E = (window.__eight = { ctxs: [], seen: { scenes: [], renderers: [] }, second: null });
  const t = new EventTarget();
  t.addEventListener("observe", (e) => { const d = e.detail; if (d && d.isScene) E.seen.scenes.push(d); else if (d && d.isWebGLRenderer) E.seen.renderers.push(d); });
  window.__THREE_DEVTOOLS__ = t;

  // ---------- (a) the count
  const BPP = { 0x8058: 4, 0x8c43: 4, 0x8051: 3, 0x8c41: 3, 0x8229: 1, 0x822b: 2, 0x881a: 8, 0x8814: 16, 0x881b: 6, 0x8815: 12, 0x822d: 2, 0x822e: 4, 0x822f: 4, 0x8230: 8, 0x8c3a: 4, 0x8059: 4,
    0x81a5: 2, 0x81a6: 4, 0x8cac: 4, 0x88f0: 4, 0x8cad: 8, 0x1908: 4, 0x1907: 3, 0x1909: 1, 0x190a: 2, 0x1906: 1, 0x1902: 4, 0x84f9: 4, 0x8d48: 1, 0x8056: 2, 0x8057: 2, 0x8d62: 2,
    0x8e8c: 1, 0x8e8d: 1, 0x93b0: 1, 0x93d0: 1, 0x9278: 1, 0x9279: 1, 0x9274: 0.5, 0x9275: 0.5, 0x83f0: 0.5, 0x83f1: 0.5, 0x83f2: 1, 0x83f3: 1, 0x8c4c: 0.5, 0x8c4d: 0.5, 0x8c4e: 1, 0x8c4f: 1 };
  const ctxOf = new WeakMap();
  const C = (gl) => { let c = ctxOf.get(gl); if (!c) { c = { gl, tex: new Map(), rb: new Map(), buf: new Map(), unit: 0x84c0, btex: new Map(), brb: null, bbuf: new Map(), unknown: {} }; ctxOf.set(gl, c); E.ctxs.push(c); } return c; };
  const bpp = (c, f) => { const b = BPP[f]; if (b === undefined) { c.unknown[f] = (c.unknown[f] || 0) + 1; return 4; } return b; };
  const P = WebGL2RenderingContext.prototype;
  const wrap = (name, fn) => { if (window.__elevenOn) return; /* the eleventh: the count is left out, so that no call of a timed frame passes through the reader */ const f = P[name]; if (typeof f !== "function") return; P[name] = function (...a) { try { fn(C(this), a); } catch (e) { E.countFault = String(e && e.message).slice(0, 200); } return f.apply(this, a); }; };
  const CUBE = 0x8513; const face = (target) => target >= 0x8515 && target <= 0x851a;
  const texOf = (c, target) => c.btex.get(c.unit + "/" + (face(target) ? CUBE : target));
  const part = (c, target, key, bytes, w, h, f) => { const o = texOf(c, target); if (!o) return; let r = c.tex.get(o); if (!r) c.tex.set(o, (r = { parts: {}, mip: false })); r.parts[key] = bytes; if (w) { r.w = w; r.h = h; r.f = f; } };
  wrap("activeTexture", (c, a) => { c.unit = a[0]; });
  wrap("bindTexture", (c, a) => { c.btex.set(c.unit + "/" + a[0], a[1]); });
  wrap("bindRenderbuffer", (c, a) => { c.brb = a[1]; });
  wrap("bindBuffer", (c, a) => { c.bbuf.set(a[0], a[1]); });
  wrap("texStorage2D", (c, a) => part(c, a[0], "storage", a[3] * a[4] * bpp(c, a[2]) * (a[1] > 1 ? 4 / 3 : 1) * (a[0] === CUBE ? 6 : 1), a[3], a[4], a[2]));
  wrap("texStorage3D", (c, a) => part(c, a[0], "storage", a[3] * a[4] * a[5] * bpp(c, a[2]) * (a[1] > 1 ? 4 / 3 : 1), a[3], a[4], a[2]));
  wrap("texImage2D", (c, a) => { if (a[1] !== 0) return; let w, h; if (a.length >= 9) { w = a[3]; h = a[4]; } else { const s = a[5] || {}; w = s.videoWidth || s.naturalWidth || s.width || 0; h = s.videoHeight || s.naturalHeight || s.height || 0; } part(c, a[0], "image" + a[0], w * h * bpp(c, a[2]), w, h, a[2]); });
  wrap("texImage3D", (c, a) => { if (a[1] !== 0) return; part(c, a[0], "image", a[3] * a[4] * a[5] * bpp(c, a[2]), a[3], a[4], a[2]); });
  wrap("compressedTexImage2D", (c, a) => { const d = a[6]; part(c, a[0], "packed" + a[0] + "/" + a[1], d && d.byteLength ? d.byteLength : 0, a[1] === 0 ? a[3] : 0, a[4], a[2]); });
  wrap("generateMipmap", (c, a) => { const o = texOf(c, a[0]); const r = o && c.tex.get(o); if (r && !r.parts.storage) r.mip = true; });
  wrap("deleteTexture", (c, a) => { c.tex.delete(a[0]); });
  wrap("renderbufferStorage", (c, a) => { if (c.brb) c.rb.set(c.brb, { bytes: a[2] * a[3] * bpp(c, a[1]), w: a[2], h: a[3], f: a[1], samples: 0 }); });
  wrap("renderbufferStorageMultisample", (c, a) => { if (c.brb) c.rb.set(c.brb, { bytes: a[3] * a[4] * bpp(c, a[2]) * Math.max(1, a[1]), w: a[3], h: a[4], f: a[2], samples: a[1] }); });
  wrap("deleteRenderbuffer", (c, a) => { c.rb.delete(a[0]); });
  wrap("bufferData", (c, a) => { const o = c.bbuf.get(a[0]); if (!o) return; const d = a[1]; c.buf.set(o, typeof d === "number" ? d : d && d.byteLength ? (a.length >= 5 && a[4] ? a[4] * (d.BYTES_PER_ELEMENT || 1) : d.byteLength) : 0); });
  wrap("deleteBuffer", (c, a) => { c.buf.delete(a[0]); });
  const MB = (b) => Number((b / 1048576).toFixed(1));
  E.held = () => E.ctxs.map((c, i) => {
    const texBytes = (r) => Object.values(r.parts).reduce((x, y) => x + y, 0) * (r.mip ? 4 / 3 : 1);
    const ts = [...c.tex.values()].map((r) => ({ b: texBytes(r), w: r.w, h: r.h, f: r.f }));
    const rs = [...c.rb.values()];
    return { context: i, lost: c.gl.isContextLost(), canvas: [c.gl.drawingBufferWidth, c.gl.drawingBufferHeight], textures: ts.length, texturesMB: MB(ts.reduce((x, r) => x + r.b, 0)), renderbuffers: rs.length, renderbuffersMB: MB(rs.reduce((x, r) => x + r.bytes, 0)),
      buffers: c.buf.size, buffersMB: MB([...c.buf.values()].reduce((x, y) => x + y, 0)), formatsNotKnownToTheCount: c.unknown,
      largestTextures: ts.sort((x, y) => y.b - x.b).slice(0, 6).map((r) => [MB(r.b), r.w, r.h, "0x" + Number(r.f).toString(16)]), largestRenderbuffers: rs.sort((x, y) => y.bytes - x.bytes).slice(0, 4).map((r) => [MB(r.bytes), r.w, r.h, "0x" + r.f.toString(16), r.samples]) };
  });

  // ---------- the drawer's state, read and put back (only what the plain set touches; texture unit 3 alone is used)
  const EN = (gl) => [gl.DEPTH_TEST, gl.BLEND, gl.SCISSOR_TEST, gl.CULL_FACE, gl.STENCIL_TEST, gl.RASTERIZER_DISCARD, gl.SAMPLE_ALPHA_TO_COVERAGE, gl.SAMPLE_COVERAGE, gl.POLYGON_OFFSET_FILL];
  const save = (gl) => { const g = (k) => gl.getParameter(k);
    const s = { dfb: g(gl.DRAW_FRAMEBUFFER_BINDING), rfb: g(gl.READ_FRAMEBUFFER_BINDING), prog: g(gl.CURRENT_PROGRAM), act: g(gl.ACTIVE_TEXTURE), vao: g(gl.VERTEX_ARRAY_BINDING), ab: g(gl.ARRAY_BUFFER_BINDING), pack: g(gl.PIXEL_PACK_BUFFER_BINDING),
      vp: g(gl.VIEWPORT), en: EN(gl).map((c) => gl.isEnabled(c)), cm: g(gl.COLOR_WRITEMASK), dm: g(gl.DEPTH_WRITEMASK), df: g(gl.DEPTH_FUNC), cc: g(gl.COLOR_CLEAR_VALUE), cd: g(gl.DEPTH_CLEAR_VALUE), cs: g(gl.STENCIL_CLEAR_VALUE), smf: g(gl.STENCIL_WRITEMASK), smb: g(gl.STENCIL_BACK_WRITEMASK) };
    gl.activeTexture(gl.TEXTURE3); s.t3 = g(gl.TEXTURE_BINDING_2D); s.s3 = g(gl.SAMPLER_BINDING); return s; };
  const restore = (gl, s) => {
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, s.t3); gl.bindSampler(3, s.s3); gl.activeTexture(s.act);
    gl.useProgram(s.prog); gl.bindVertexArray(s.vao); gl.bindBuffer(gl.ARRAY_BUFFER, s.ab); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, s.pack);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, s.dfb); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, s.rfb); gl.viewport(s.vp[0], s.vp[1], s.vp[2], s.vp[3]);
    EN(gl).forEach((c, i) => (s.en[i] ? gl.enable(c) : gl.disable(c))); gl.colorMask(s.cm[0], s.cm[1], s.cm[2], s.cm[3]); gl.depthMask(s.dm); gl.depthFunc(s.df);
    gl.clearColor(s.cc[0], s.cc[1], s.cc[2], s.cc[3]); gl.clearDepth(s.cd); gl.clearStencil(s.cs); gl.stencilMaskSeparate(gl.FRONT, s.smf); gl.stencilMaskSeparate(gl.BACK, s.smb); };

  // ---------- (b) the tools of the plain set, in one context
  const kit = (gl) => {
    const own = { shaders: [], progs: [], vaos: [], bufs: [], readers: new Map() };
    const drain = () => { const e = []; for (let i = 0; i < 8; i++) { const x = gl.getError(); if (!x) break; e.push(x); } return e; };
    const sh = (ty, src) => { const x = gl.createShader(ty); own.shaders.push(x); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error("shader: " + gl.getShaderInfoLog(x)); return x; };
    const prog = (vs, fs) => { const p = gl.createProgram(); own.progs.push(p); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link: " + gl.getProgramInfoLog(p)); return p; };
    const VS = "#version 300 es\nin vec2 p; uniform float z; void main(){ gl_Position = vec4(p, z, 1.0); }";
    const pTri = prog(VS, "#version 300 es\nprecision highp float; out vec4 o; void main(){ o = vec4(0.25, 0.5, 0.75, 1.0); }");
    const pRead = prog(VS, "#version 300 es\nprecision highp float; precision highp int; uniform highp sampler2D d; out vec4 o;\nvoid main(){ float v = texelFetch(d, ivec2(gl_FragCoord.xy), 0).r; highp uint u = min(uint(clamp(v, 0.0, 1.0) * 16777215.0 + 0.5), 16777215u); o = vec4(float((u >> 16u) & 255u), float((u >> 8u) & 255u), float(u & 255u), 255.0) / 255.0; }");
    const pShadow = prog(VS, "#version 300 es\nprecision highp float; uniform highp sampler2DShadow s; uniform float size; uniform float ref; out vec4 o;\nvoid main(){ float lit = texture(s, vec3(gl_FragCoord.xy / size, ref)); o = vec4(lit, lit, lit, 1.0); }");
    const vao = (pts) => { const v = gl.createVertexArray(); own.vaos.push(v); gl.bindVertexArray(v); const b = gl.createBuffer(); own.bufs.push(b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); return v; };
    const half = vao([-1, -1, 1, -1, -1, 1]); const whole = vao([-1, -1, 3, -1, -1, 3]);
    const readSampler = gl.createSampler(); gl.samplerParameteri(readSampler, gl.TEXTURE_COMPARE_MODE, gl.NONE); gl.samplerParameteri(readSampler, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.samplerParameteri(readSampler, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const litSampler = gl.createSampler(); gl.samplerParameteri(litSampler, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.samplerParameteri(litSampler, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); gl.samplerParameteri(litSampler, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.samplerParameteri(litSampler, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.activeTexture(gl.TEXTURE3);
    const KINDS = {
      three: { internal: gl.DEPTH_COMPONENT24, colour: true, compare: true, linear: true },
      noColour: { internal: gl.DEPTH_COMPONENT24, colour: false, compare: true, linear: true },
      d16: { internal: gl.DEPTH_COMPONENT16, colour: true, compare: true, linear: true },
      d32f: { internal: gl.DEPTH_COMPONENT32F, colour: true, compare: true, linear: true },
      d24s8: { internal: gl.DEPTH24_STENCIL8, colour: true, compare: true, linear: true, stencil: true },
      noCompare: { internal: gl.DEPTH_COMPONENT24, colour: true, compare: false, linear: false },
      mutable: { internal: gl.DEPTH_COMPONENT24, colour: true, compare: true, linear: true, mutable: [gl.DEPTH_COMPONENT, gl.UNSIGNED_INT] },
      depthClear: { internal: gl.DEPTH_COMPONENT24, colour: true, compare: true, linear: true, depthOnlyClear: true },
    };
    let made = 0;
    const make = (kind, size) => {
      const k = typeof kind === "string" ? KINDS[kind] : kind; if (typeof kind !== "string") kind = "copy"; const m = { n: ++made, kind, size, k, fb: gl.createFramebuffer(), depth: gl.createTexture(), colour: null };
      gl.bindFramebuffer(gl.FRAMEBUFFER, m.fb);
      if (k.colour) { m.colour = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, m.colour); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, size, size);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, m.colour, 0); }
      gl.bindTexture(gl.TEXTURE_2D, m.depth);
      if (k.mutable) gl.texImage2D(gl.TEXTURE_2D, 0, k.internal, size, size, 0, k.mutable[0], k.mutable[1], null); else gl.texStorage2D(gl.TEXTURE_2D, 1, k.internal, size, size);
      const f = k.linear ? gl.LINEAR : gl.NEAREST;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (k.compare) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); }
      gl.framebufferTexture2D(gl.FRAMEBUFFER, k.stencil ? gl.DEPTH_STENCIL_ATTACHMENT : gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, m.depth, 0);
      if (!k.colour) { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
      m.status = gl.checkFramebufferStatus(gl.FRAMEBUFFER); gl.bindTexture(gl.TEXTURE_2D, null);
      return m;
    };
    const drop = (m) => { gl.deleteFramebuffer(m.fb); gl.deleteTexture(m.depth); if (m.colour) gl.deleteTexture(m.colour); };
    const plainState = () => { gl.disable(gl.SCISSOR_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.disable(gl.RASTERIZER_DISCARD); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.disable(gl.SAMPLE_COVERAGE); gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); gl.stencilMask(0xff); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); };
    const clear = (m) => { gl.bindFramebuffer(gl.FRAMEBUFFER, m.fb); gl.viewport(0, 0, m.size, m.size); plainState(); gl.depthMask(true);
      gl.clearColor(1, 1, 1, 1); gl.clearDepth(1); gl.clearStencil(0); gl.clear(m.k.depthOnlyClear ? gl.DEPTH_BUFFER_BIT : gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); };
    const draw = (m) => { gl.bindFramebuffer(gl.FRAMEBUFFER, m.fb); gl.viewport(0, 0, m.size, m.size); plainState(); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
      gl.useProgram(pTri); gl.uniform1f(gl.getUniformLocation(pTri, "z"), 0.0); gl.bindVertexArray(half); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); };
    const reader = (w, h) => { const key = w + "x" + h; let r = own.readers.get(key); if (!r) { r = { t: gl.createTexture(), fb: gl.createFramebuffer() }; gl.bindTexture(gl.TEXTURE_2D, r.t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, r.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, r.t, 0); gl.bindTexture(gl.TEXTURE_2D, null); own.readers.set(key, r); } return r; };
    const quad = (p, w, h, tex, sampler) => { const r = reader(w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, r.fb); gl.viewport(0, 0, w, h); plainState(); gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
      gl.useProgram(p); gl.bindTexture(gl.TEXTURE_2D, tex); gl.bindSampler(3, sampler); gl.uniform1i(gl.getUniformLocation(p, p === pRead ? "d" : "s"), 3); gl.uniform1f(gl.getUniformLocation(p, "z"), 0.0);
      if (p === pShadow) { gl.uniform1f(gl.getUniformLocation(p, "size"), w); gl.uniform1f(gl.getUniformLocation(p, "ref"), 0.75); }
      gl.bindVertexArray(whole); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
      const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.bindSampler(3, null); gl.bindTexture(gl.TEXTURE_2D, null); gl.depthMask(true); return px; };
    // through its texture: [px that read 0, px that read far, px between, the least and the most of those between]
    const readTex = (tex, w, h = w) => { const px = quad(pRead, w, h, tex, readSampler); let zero = 0, far = 0, mid = 0, lo = 16777215, hi = 0;
      for (let i = 0; i < px.length; i += 4) { const u = (px[i] << 16) | (px[i + 1] << 8) | px[i + 2]; if (u === 0) zero++; else if (u === 16777215) far++; else { mid++; if (u < lo) lo = u; if (u > hi) hi = u; } }
      return mid ? [zero, far, mid, lo, hi] : [zero, far, mid]; };
    // as a light's shadow is asked (compare on, linear, the place asked at depth 0.75): [px lit, px in part]
    const readLit = (tex, w, h = w, sampler = null) => { const px = quad(pShadow, w, h, tex, sampler); let lit = 0, partly = 0; for (let i = 0; i < px.length; i += 4) { if (px[i] === 255) lit++; else if (px[i] !== 0) partly++; } return [lit, partly]; };
    // by a copy of a target's depth into a depth picture of the reader's own, of the same kind of depth
    const readCopyOf = (fb, internal, stencil, w, h = w) => { if (w !== h) return { skipped: "not square" }; const c = make({ internal, colour: true, compare: false, linear: false, stencil }, w); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, c.fb); plainState(); gl.depthMask(true);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      const e = drain(); const r = readTex(c.depth, w, h); drop(c); return e.length || c.status !== gl.FRAMEBUFFER_COMPLETE ? { r, errors: e, status: c.status } : r; };
    const row = (m, how) => { const r = { n: m.n, kind: m.kind, size: m.size, status: m.status };
      if (m.afterClear) r.afterClear = m.afterClear;
      r.tex = readTex(m.depth, m.size); if (m.k.compare) r.lit = readLit(m.depth, m.size); if (how && how.copy) r.copy = readCopyOf(m.fb, m.k.internal, m.k.stencil, m.size);
      const e = drain(); if (e.length) r.errors = e; return r; };
    const dispose = () => { for (const r of own.readers.values()) { gl.deleteFramebuffer(r.fb); gl.deleteTexture(r.t); } gl.deleteSampler(readSampler); gl.deleteSampler(litSampler); for (const v of own.vaos) gl.deleteVertexArray(v); for (const b of own.bufs) gl.deleteBuffer(b); for (const p of own.progs) gl.deleteProgram(p); for (const s of own.shaders) gl.deleteShader(s); };
    return { gl, KINDS, make, drop, clear, draw, readTex, readLit, readCopyOf, row, drain, dispose, litSampler, madeCount: () => made };
  };

  /** The plain set in one context: 24 pictures. `guard`: the context is someone else's. */
  E.plain = (gl, opt) => {
    const o = Object.assign({ guard: false }, opt || {}); const out = { rows: [] }; const t0 = performance.now();
    if (!gl || gl.isContextLost()) return { error: "no context, or lost" };
    const errorsBefore = []; for (let i = 0; i < 8; i++) { const x = gl.getError(); if (!x) break; errorsBefore.push(x); }
    const s = o.guard ? save(gl) : null; let k = null;
    try {
      k = kit(gl);
      for (const kind of Object.keys(k.KINDS)) { const m = k.make(kind, 512); k.clear(m); k.draw(m); const r = k.row(m, { copy: true }); r.set = "alone"; out.rows.push(r); k.drop(m); }
      { const m = k.make("three", 512); k.clear(m); m.afterClear = k.readTex(m.depth, 512); k.draw(m); const r = k.row(m, { copy: true }); r.set = "alone, read also between its clear and its draw"; out.rows.push(r); k.drop(m); }
      for (const n of [3, 8]) { const ms = []; for (let i = 0; i < n; i++) ms.push(k.make("three", 512)); for (const m of ms) { k.clear(m); k.draw(m); } for (const m of ms) { const r = k.row(m, {}); r.set = n + " alive at once"; out.rows.push(r); } for (const m of ms) k.drop(m); }
      { const ms = []; for (let pass = 0; pass < 16; pass++) for (let i = 0; i < 3; i++) { if (!ms[i]) ms[i] = k.make("three", 512); k.clear(ms[i]); k.draw(ms[i]); } for (const m of ms) { const r = k.row(m, { copy: true }); r.set = "three, each made at its first pass, sixteen passes"; out.rows.push(r); } for (const m of ms) k.drop(m); }
      { const m = k.make("three", 2048); k.clear(m); k.draw(m); const r = k.row(m, { copy: true }); r.set = "2048 alone"; out.rows.push(r); k.drop(m); }
    } catch (e) { out.error = String(e && e.message).slice(0, 300); }
    try { if (k) { out.made = k.madeCount(); k.dispose(); } } catch (e) { out.disposeFault = String(e && e.message).slice(0, 200); }
    const errorsAfter = []; for (let i = 0; i < 8; i++) { const x = gl.getError(); if (!x) break; errorsAfter.push(x); }
    if (s) restore(gl, s);
    // the count: empty (0 at every px), right (no px 0, the drawn half between, the rest far), other
    let empty = 0, right = 0, other = 0, copies = 0, copiesSame = 0, copiesEmpty = 0, notComplete = 0, rowErrors = 0, litRight = 0, litAsked = 0;
    for (const r of out.rows) { const all = r.size * r.size, far = (r.size * (r.size + 1)) / 2; if (r.status !== 36053) notComplete++; if (r.errors) rowErrors++;
      if (r.tex[0] === all) empty++; else if (r.tex[0] === 0 && r.tex[1] === far && r.tex[2] === all - far) right++; else other++;
      if (r.lit) { litAsked++; if (r.lit[0] === far && r.lit[1] === 0) litRight++; }
      if (r.copy) { copies++; const c = Array.isArray(r.copy) ? r.copy : r.copy.r || []; if (JSON.stringify(c) === JSON.stringify(r.tex)) copiesSame++; if (c[0] === all) copiesEmpty++; } }
    out.count = { pictures: out.rows.length, empty, right, other, litAsked, litRight, copies, copiesSame, copiesEmpty, notComplete, rowErrors, errorsBefore, errorsAfter, lost: gl.isContextLost(), ms: Math.round(performance.now() - t0), guard: !!o.guard };
    return out;
  };

  // ---------- (c) the game's own three top shadow maps
  const INTERNAL = (gl, type) => (type === 1012 ? [gl.DEPTH_COMPONENT16, false] : type === 1015 ? [gl.DEPTH_COMPONENT32F, false] : type === 1020 ? [gl.DEPTH24_STENCIL8, true] : [gl.DEPTH_COMPONENT24, false]);
  E.maps = () => {
    const r = E.seen.renderers[0]; if (!r) return { error: "no renderer announced" }; const gl = r.getContext(); const tops = [];
    for (const sc of E.seen.scenes) sc.traverse((o) => { if (o.isLight && /^world\.light\.man-top-/.test(o.name)) tops.push(o); });
    if (!tops.length) return { tops: [], note: "no top light in a scene yet" };
    const props = (o) => (o && r.properties.has(o) ? r.properties.get(o) : null);
    const out = { tops: [] }; const errorsBefore = []; for (let i = 0; i < 8; i++) { const x = gl.getError(); if (!x) break; errorsBefore.push(x); }
    const s = save(gl); let k = null;
    try {
      k = kit(gl);
      for (const l of tops) {
        const who = l.name.replace("world.light.man-top-", ""); const m = l.shadow && l.shadow.map; const row = { who, cast: l.castShadow, visible: l.visible };
        if (!m) { row.map = "not made yet"; out.tops.push(row); continue; }
        const dt = m.depthTexture; const pd = props(dt), pm = props(m); const tex = pd && pd.__webglTexture; const fb = pm && pm.__webglFramebuffer;
        row.size = [m.width, m.height]; row.depthType = dt ? dt.type : null; row.compare = dt ? dt.compareFunction : null;
        if (!tex) { row.map = "made by the library, no texture of the drawer's yet"; out.tops.push(row); continue; }
        row.tex = k.readTex(tex, m.width, m.height); row.lit = k.readLit(tex, m.width, m.height, k.litSampler);
        if (fb && !Array.isArray(fb)) { const [internal, stencil] = INTERNAL(gl, dt.type); row.copy = k.readCopyOf(fb, internal, stencil, m.width, m.height); }
        const e = k.drain(); if (e.length) row.errors = e;
        row.is = row.tex[0] === m.width * m.height ? "empty (0 at every px)" : row.tex[0] === 0 ? "no px 0" : "some px 0";
        out.tops.push(row);
      }
    } catch (e) { out.error = String(e && e.message).slice(0, 300); }
    try { if (k) k.dispose(); } catch (e) { out.disposeFault = String(e && e.message).slice(0, 200); }
    restore(gl, s); if (errorsBefore.length) out.errorsBefore = errorsBefore;
    return out;
  };

  /** One moment in the game's page: the count, the game's own top maps, the plain set in the game's context and in a second one. */
  E.moment = (label, o) => {
    const row = { label, atMs: Math.round(performance.now()) };
    const r = E.seen.renderers[0]; const gl = r ? r.getContext() : null;
    if (r) row.libraryCounts = { geometries: r.info.memory.geometries, textures: r.info.memory.textures, programs: r.info.programs ? r.info.programs.length : null };
    row.heldBefore = E.held();
    if (o.maps) row.maps = E.maps();
    if (o.own) row.plainInTheGamesContext = gl ? E.plain(gl, { guard: true }) : { error: "no context of the game's yet" };
    if (o.second) {
      if (!E.second) { const c = document.createElement("canvas"); c.width = 64; c.height = 64; E.second = c.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }); }
      row.plainInASecondContext = E.plain(E.second, { guard: false });
    }
    if (o.maps && (o.own || o.second)) row.mapsAfterThePlainSets = E.maps();
    return row;
  };

  // ---------- (iii) an empty page: large textures that fill the card, each given its whole room by a clear on the card
  E.fill = { gl: null, texs: [], fb: null, mib: 0 };
  E.fillStep = (count, size) => {
    const F = E.fill;
    if (!F.gl) { const c = document.createElement("canvas"); c.width = 64; c.height = 64; F.gl = c.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }); F.fb = F.gl.createFramebuffer();
      const dbg = F.gl.getExtension("WEBGL_debug_renderer_info"); F.drawer = dbg ? String(F.gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "unknown"; }
    const gl = F.gl; const errors = []; let done = 0;
    for (let i = 0; i < count && !gl.isContextLost(); i++) {
      const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, size, size);
      gl.bindFramebuffer(gl.FRAMEBUFFER, F.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
      gl.clearColor(((F.texs.length * 37) % 255) / 255, 0.5, 0.25, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, null);
      const e = gl.getError(); if (e) { errors.push(e); gl.deleteTexture(tx); break; }
      F.texs.push(tx); F.mib += (size * size * 4) / 1048576; done++;
    }
    // wait for the drawer, and read one px of the last texture back
    let last = null; if (F.texs.length && !gl.isContextLost()) { gl.bindFramebuffer(gl.FRAMEBUFFER, F.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, F.texs[F.texs.length - 1], 0); const px = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); last = [...px]; gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    const e2 = gl.getError(); if (e2) errors.push(e2);
    return { asked: count, done, textures: F.texs.length, heldMiB: F.mib, errors, lost: gl.isContextLost(), lastPx: last, drawer: F.drawer };
  };
  E.fillPlain = () => E.plain(E.fill.gl, { guard: false });
  // ---------- the ninth job (B4897 (2)); everything above is the eighth job's reader, unchanged
  /** (a) the same picture (kind "three") at five sizes: of each size `alone` made alone (made, drawn, read, let go) and `alive` alive at once; the sizes upward, then downward. */
  E.sized = (gl, opt) => {
    const o = Object.assign({ guard: false, sizes: [256, 512, 1024, 2048, 4096], alone: 4, alive: 4 }, opt || {}); const out = { rows: [] }; const t0 = performance.now();
    if (!gl || gl.isContextLost()) return { error: "no context, or lost" };
    const errorsBefore = []; for (let i = 0; i < 8; i++) { const x = gl.getError(); if (!x) break; errorsBefore.push(x); }
    const s = o.guard ? save(gl) : null; let k = null;
    try {
      k = kit(gl);
      const pass = (sizes, dir) => { for (const size of sizes) {
        for (let i = 0; i < o.alone; i++) { const m = k.make("three", size); k.clear(m); k.draw(m); const r = k.row(m, { copy: i === 0 }); r.set = "alone"; r.pass = dir; out.rows.push(r); k.drop(m); }
        const ms = []; for (let i = 0; i < o.alive; i++) ms.push(k.make("three", size)); for (const m of ms) { k.clear(m); k.draw(m); }
        for (const m of ms) { const r = k.row(m, {}); r.set = o.alive + " alive at once"; r.pass = dir; out.rows.push(r); } for (const m of ms) k.drop(m);
      } };
      pass(o.sizes, "up"); pass([...o.sizes].reverse(), "down");
    } catch (e) { out.error = String(e && e.message).slice(0, 300); }
    try { if (k) { out.made = k.madeCount(); k.dispose(); } } catch (e) { out.disposeFault = String(e && e.message).slice(0, 200); }
    const errorsAfter = []; for (let i = 0; i < 8; i++) { const x = gl.getError(); if (!x) break; errorsAfter.push(x); }
    if (s) restore(gl, s);
    const bySize = {};
    for (const r of out.rows) { const b = (bySize[r.size] = bySize[r.size] || { pictures: 0, right: 0, empty: 0, other: 0, copies: 0, copiesEmpty: 0, copiesSame: 0, notComplete: 0, pattern: "" }); const all = r.size * r.size, far = (r.size * (r.size + 1)) / 2;
      b.pictures++; if (r.status !== 36053) b.notComplete++;
      const is = r.tex[0] === all ? "E" : r.tex[0] === 0 && r.tex[1] === far && r.tex[2] === all - far ? "R" : "o"; if (is === "E") b.empty++; else if (is === "R") b.right++; else b.other++; b.pattern += is;
      if (r.copy) { b.copies++; const c = Array.isArray(r.copy) ? r.copy : r.copy.r || []; if (c[0] === all) b.copiesEmpty++; if (JSON.stringify(c) === JSON.stringify(r.tex)) b.copiesSame++; } }
    out.bySize = bySize; out.count = { errorsBefore, errorsAfter, lost: gl.isContextLost(), ms: Math.round(performance.now() - t0), guard: !!o.guard, sizes: o.sizes, alone: o.alone, alive: o.alive };
    return out;
  };
  /** (c) in the reader only: the three top lights' shadow map size set, before the library makes the maps. No file of the game is touched. */
  E.topSize = (n) => {
    const rows = [];
    for (const sc of E.seen.scenes) sc.traverse((o) => { if (o.isLight && /^world\.light\.man-top-/.test(o.name)) {
      const row = { who: o.name.replace("world.light.man-top-", ""), before: o.shadow ? [o.shadow.mapSize.x, o.shadow.mapSize.y] : null, hadMap: !!(o.shadow && o.shadow.map) };
      if (o.shadow) { o.shadow.mapSize.set(n, n); if (o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } row.after = [o.shadow.mapSize.x, o.shadow.mapSize.y]; }
      rows.push(row); } });
    return rows;
  };
  /** A fresh context of the page's own, kept. */
  E.fresh = () => { if (!E.second) { const c = document.createElement("canvas"); c.width = 64; c.height = 64; E.second = c.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }); } return E.second; };
  /** The ninth's moment: what the eighth's moment reads, and the sized set in the game's context and in the second. */
  E.moment9 = (label, o) => {
    const row = E.moment(label, o);
    if (o.sized) { const r = E.seen.renderers[0]; const gl = r ? r.getContext() : null;
      row.sizedInTheGamesContext = gl ? E.sized(gl, { guard: true }) : { error: "no context of the game's yet" };
      row.sizedInASecondContext = E.sized(E.fresh(), { guard: false });
      row.mapsAfterTheSizedSets = E.maps(); }
    return row;
  };

  // ---------- the eleventh (B4938): a seated page's frames counted and timed with nothing asked of the drawer; the top lights' size
  // set before a map of theirs is made; the maps' settings printed. Nothing below runs unless window.__elevenOn is set.
  /** (2) the three top lights' settings, the library's and the drawer's, one flat row a light. */
  E.settings = () => {
    const r = E.seen.renderers[0]; if (!r) return { error: "no renderer announced" }; const gl = r.getContext();
    const num = (x) => (typeof x === "number" ? Math.round(x * 1e5) / 1e5 : x); const arr = (a) => (a ? Array.from(a, num).join(" ") : null);
    const v3 = (m) => (m ? [num(m.elements[12]), num(m.elements[13]), num(m.elements[14])].join(" ") : null);
    const props = (o) => (o && r.properties.has(o) ? r.properties.get(o) : null);
    const out = { renderer: { shadowEnabled: r.shadowMap.enabled, shadowType: r.shadowMap.type, shadowAutoUpdate: r.shadowMap.autoUpdate, shadowNeedsUpdate: r.shadowMap.needsUpdate, maxTextureSize: r.capabilities.maxTextureSize,
      reversedDepth: r.capabilities.reversedDepthBuffer, logDepth: r.capabilities.logarithmicDepthBuffer, pixelRatio: r.getPixelRatio() }, lights: [], lightsInOrder: [] };
    let i = 0; const tops = [];
    for (const sc of E.seen.scenes) sc.traverse((o) => { if (o.isLight) { out.lightsInOrder.push([i, o.name || "(no name)", o.type, !!o.castShadow, !!o.visible, o.shadow && o.shadow.mapSize ? o.shadow.mapSize.x : null, !!(o.shadow && o.shadow.map)]); if (/^world\.light\.man-top-/.test(o.name)) tops.push([i, o]); i++; } });
    const s = save(gl); const drain = () => { const e = []; for (let k = 0; k < 8; k++) { const x = gl.getError(); if (!x) break; e.push(x); } return e; }; drain();
    try {
      for (const [idx, l] of tops) {
        const row = { who: l.name.replace("world.light.man-top-", ""), orderAmongLights: idx, type: l.type, visible: l.visible, castShadow: l.castShadow, intensity: num(l.intensity), color: l.color ? l.color.getHexString() : null,
          distance: num(l.distance), angle: num(l.angle), penumbra: num(l.penumbra), decay: num(l.decay), layers: l.layers ? l.layers.mask : null, parent: l.parent ? l.parent.name || l.parent.type : null,
          position: v3(l.matrixWorld), target: l.target ? v3(l.target.matrixWorld) : null, targetHasParent: l.target ? !!l.target.parent : null, matrixAutoUpdate: l.matrixAutoUpdate };
        const sh = l.shadow;
        if (sh) { const c = sh.camera; const m = sh.map;
          Object.assign(row, { shadowKind: sh.isSpotLightShadow ? "spot" : sh.isDirectionalLightShadow ? "directional" : sh.isPointLightShadow ? "point" : "other", mapSize: [sh.mapSize.x, sh.mapSize.y].join("x"), bias: num(sh.bias), normalBias: num(sh.normalBias),
            radius: num(sh.radius), blurSamples: sh.blurSamples, shadowIntensity: num(sh.intensity), autoUpdate: sh.autoUpdate, needsUpdate: sh.needsUpdate, focus: num(sh.focus), frameExtents: sh._frameExtents ? [sh._frameExtents.x, sh._frameExtents.y].join("x") : null,
            viewportCount: sh._viewportCount, viewport0: sh._viewports && sh._viewports[0] ? arr(sh._viewports[0].toArray()) : null, mapPass: !!sh.mapPass, shadowMatrix: arr(sh.matrix && sh.matrix.elements) });
          if (c) Object.assign(row, { camType: c.type, camNear: num(c.near), camFar: num(c.far), camFov: num(c.fov), camAspect: num(c.aspect), camZoom: num(c.zoom), camLeft: num(c.left), camRight: num(c.right), camTop: num(c.top), camBottom: num(c.bottom),
            camLayers: c.layers ? c.layers.mask : null, camPosition: v3(c.matrixWorld), camProjection: arr(c.projectionMatrix && c.projectionMatrix.elements), camWorldInverse: arr(c.matrixWorldInverse && c.matrixWorldInverse.elements) });
          if (!m) row.map = "not made yet";
          else { const dt = m.depthTexture; const t = m.texture;
            Object.assign(row, { map: "made", mapWidth: m.width, mapHeight: m.height, mapSamples: m.samples, mapDepthBuffer: m.depthBuffer, mapStencilBuffer: m.stencilBuffer, mapScissorTest: m.scissorTest, mapViewport: m.viewport ? arr(m.viewport.toArray()) : null,
              colourFormat: t ? t.format : null, colourType: t ? t.type : null, colourMin: t ? t.minFilter : null, colourMag: t ? t.magFilter : null, colourMipmaps: t ? t.generateMipmaps : null,
              depthTexture: !!dt, depthFormat: dt ? dt.format : null, depthType: dt ? dt.type : null, depthCompare: dt ? dt.compareFunction : null, depthMin: dt ? dt.minFilter : null, depthMag: dt ? dt.magFilter : null, depthImage: dt && dt.image ? dt.image.width + "x" + dt.image.height : null });
            const pm = props(m), pd = props(dt); const fb = pm && pm.__webglFramebuffer; const tex = pd && pd.__webglTexture;
            row.drawerFramebuffer = fb ? (Array.isArray(fb) ? "several" : "one") : "none"; row.drawerDepthTexture = !!tex;
            if (fb && !Array.isArray(fb)) { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); row.fbStatus = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
              const at = (point, what) => { try { const v = gl.getFramebufferAttachmentParameter(gl.FRAMEBUFFER, point, what); return typeof v === "object" && v ? "an object" : v; } catch (e) { return "fault"; } };
              row.fbDepthObject = at(gl.DEPTH_ATTACHMENT, 0x8cd0); if (row.fbDepthObject && row.fbDepthObject !== 0) { row.fbDepthBits = at(gl.DEPTH_ATTACHMENT, 0x8216); row.fbDepthComponent = at(gl.DEPTH_ATTACHMENT, 0x8211); row.fbDepthLevel = row.fbDepthObject === 0x1702 ? at(gl.DEPTH_ATTACHMENT, 0x8cd2) : null; row.fbDepthIsTheTexture = tex ? gl.getFramebufferAttachmentParameter(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, 0x8cd1) === tex : null; }
              row.fbStencilObject = at(gl.STENCIL_ATTACHMENT, 0x8cd0);
              row.fbColourObject = at(gl.COLOR_ATTACHMENT0, 0x8cd0); if (row.fbColourObject && row.fbColourObject !== 0) { row.fbColourRedBits = at(gl.COLOR_ATTACHMENT0, 0x8212); row.fbColourComponent = at(gl.COLOR_ATTACHMENT0, 0x8211); }
              const e1 = drain(); if (e1.length) row.fbErrors = e1.join(" "); }
            if (tex) { gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tex); const tp = (k) => gl.getTexParameter(gl.TEXTURE_2D, k);
              Object.assign(row, { texCompareMode: tp(0x884c), texCompareFunc: tp(0x884d), texMin: tp(0x2801), texMag: tp(0x2800), texWrapS: tp(0x2802), texWrapT: tp(0x2803), texImmutable: tp(0x912f), texImmutableLevels: tp(0x82df), texBaseLevel: tp(0x813c), texMaxLevel: tp(0x813d) });
              const e2 = drain(); if (e2.length) row.texErrors = e2.join(" "); } } }
        out.lights.push(row);
      }
    } catch (e) { out.error = String(e && e.message).slice(0, 300); }
    restore(gl, s);
    return out;
  };
  if (window.__elevenOn) {
    const V = (E.eleven = { want: Number(window.__elevenWant || 0), hold: false, queue: [], lastT: -1, given: 0, seated: false, n: 0, ts: [], own: [], stops: (window.__elevenStops || [21, 120]).slice(), stopTs: {}, stoppedAt: 0, sets: [], looks: 0, timer: null });
    const done = new WeakSet();
    const look = (where) => { V.looks++; let L = [];
      try { for (const sc of E.seen.scenes) sc.traverse((o) => { if (o.isLight && /^world\.light\.man-top-/.test(o.name)) L.push(o); }); } catch (e) { V.lookFault = String(e && e.message).slice(0, 160); return; }
      for (const o of L) { if (done.has(o)) continue; done.add(o);
        const row = { who: o.name.replace("world.light.man-top-", ""), where, atMs: Math.round(performance.now()), framesGivenBefore: V.given, framesAtTheSeatBefore: V.n, before: o.shadow ? [o.shadow.mapSize.x, o.shadow.mapSize.y] : null, hadMap: !!(o.shadow && o.shadow.map) };
        if (V.want && o.shadow) { o.shadow.mapSize.set(V.want, V.want); if (o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; row.mapDropped = true; } }
        row.after = o.shadow ? [o.shadow.mapSize.x, o.shadow.mapSize.y] : null; V.sets.push(row); } };
    V.timer = setInterval(() => look("a timer between frames"), 10);
    const isSeated = () => { try { return !!(window.vrPoker && typeof window.vrPoker.seated === "function" && window.vrPoker.seated()); } catch (e) { return false; } };
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => raf((t) => {
      if (V.hold) { V.queue.push(cb); return; }
      if (t !== V.lastT) { const now = performance.now();
        if (!V.seated && isSeated()) { V.seated = true; V.seatedAtMs = Math.round(now); V.givenBeforeTheSeat = V.given; }
        if (V.seated && V.stops.length && V.n === V.stops[0]) { V.stopTs[V.stops.shift()] = now; V.stoppedAt = V.n; V.hold = true; V.queue.push(cb); return; }
        V.lastT = t; V.given++;
        if (V.timer !== null) { look("before a frame's first callback"); if (V.seated && V.sets.length >= 3) { clearInterval(V.timer); V.timer = null; } }
        if (V.seated) { V.n++; V.ts.push(now); V.own.push(0); }
      }
      if (V.seated) { const a = performance.now(); cb(t); V.own[V.own.length - 1] += performance.now() - a; } else cb(t);
    });
    /** Lets the frames go on after a stop. */
    V.resume = () => { V.stoppedAt = 0; V.hold = false; for (const cb of V.queue.splice(0)) window.requestAnimationFrame(cb); return V.n; };
    V.report = () => ({ want: V.want, sets: V.sets, looks: V.looks, lookFault: V.lookFault, timerStill: V.timer !== null, givenBeforeTheSeat: V.givenBeforeTheSeat, seatedAtMs: V.seatedAtMs, framesAtTheSeat: V.n, stoppedAt: V.stoppedAt,
      ts: V.ts.map((x) => Math.round(x * 100) / 100), own: V.own.map((x) => Math.round(x * 100) / 100), stopTs: Object.fromEntries(Object.entries(V.stopTs).map(([k, x]) => [k, Math.round(x * 100) / 100])) });
  }
})();
