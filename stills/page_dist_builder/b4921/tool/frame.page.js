// Outside the repo. Put into the page before its own scripts. Places the seconds of ONE seated frame by part: the drawer is
// asked to finish (one px read back from a 1x1 target of the reader's own, which the drawer can answer only when all sent before it is drawn) at each change of target ("pass") or after every draw call
// ("draw"), and the time between two such asks is given to the part between them. No file of the game is touched.
(() => {
  const S = { hold: false, queue: [], rec: false, mode: "none", ctx: new Map(), agg: new Map(), seq: [], syncs: 0, t: 0, pending: 0, pendingVerts: 0, info: new Map(), pendingKey: "", draws: 0, given: 0 };
  window.__frame = S;
  const P = WebGL2RenderingContext.prototype;
  const bindFramebuffer = P.bindFramebuffer;
  const getError = P.getError, finish = P.finish, getAttached = P.getAttachedShaders, getSource = P.getShaderSource, getFbParam = P.getFramebufferAttachmentParameter, getShaderParam = P.getShaderParameter;
  const st = (gl) => { let c = S.ctx.get(gl); if (!c) { c = { n: S.ctx.size, fb: null, vp: [0, 0, 0, 0], prog: null, rfb: null, sfb: null, fbIds: new Map(), progNames: new Map(), fbDesc: new Map(), drew: false }; S.ctx.set(gl, c); } return c; };
  const px = new Uint8Array(4);
  const sync = (gl) => { const c = st(gl);
    if (!c.sfb) { const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(36161, rb); gl.renderbufferStorage(36161, 32856, 1, 1); gl.bindRenderbuffer(36161, null); c.sfb = gl.createFramebuffer(); bindFramebuffer.call(gl, 36008, c.sfb); gl.framebufferRenderbuffer(36008, 36064, 36161, rb); }
    else bindFramebuffer.call(gl, 36008, c.sfb);
    gl.readPixels(0, 0, 1, 1, 6408, 5121, px); bindFramebuffer.call(gl, 36008, c.rfb || null); S.syncs++; };
  // the frame's end: one px read back from the canvas itself (what the frame's last draw wrote, which hangs on every target before it), then finish
  const final = (gl) => { const c = st(gl); bindFramebuffer.call(gl, 36008, null); gl.readPixels(0, 0, 1, 1, 6408, 5121, px); bindFramebuffer.call(gl, 36008, c.rfb || null); finish.call(gl); };
  const close = (gl) => { if (!S.rec || !S.pending) return; sync(gl); const now = performance.now(); const ms = now - S.t; S.t = now;
    const a = S.agg.get(S.pendingKey) || { ms: 0, draws: 0, parts: 0, verts: 0, most: 0 }; a.ms += ms; a.draws += S.pending; a.parts++; a.verts += S.pendingVerts; if (ms > a.most) a.most = ms; S.pendingVerts = 0; S.agg.set(S.pendingKey, a);
    if (S.seq.length < 400) S.seq.push([S.pendingKey, S.pending, Math.round(ms * 10) / 10]); S.pending = 0; };
  S.close = () => { for (const [gl, c] of S.ctx) if (c.drew) { if (S.pending) close(gl); else { sync(gl); } } };
  const progName = (gl, c) => { const p = c.prog; if (!p) return "no program"; let n = c.progNames.get(p); if (n) return n;
    let info = null;
    try { let name = "?", skin = false, inst = false, shadow = false, morph = false;
      for (const s of getAttached.call(gl, p) || []) { const src = getSource.call(gl, s) || ""; const m = /#define SHADER_NAME (\S+)/.exec(src); if (m) name = m[1];
        if (/#define USE_SKINNING/.test(src)) skin = true; if (/#define USE_INSTANCING/.test(src)) inst = true; if (/#define USE_SHADOWMAP/.test(src)) shadow = true; if (/#define USE_MORPHTARGETS/.test(src)) morph = true; }
      info = { defines: [], fragChars: 0, vertChars: 0, samplers: 0, uniforms: 0 };
      for (const s of getAttached.call(gl, p) || []) { const src = getSource.call(gl, s) || ""; const frag = getShaderParam.call(gl, s, 35663) === 35632; if (frag) { info.fragChars = src.length; info.defines = (src.match(/^#define [^\n]{0,80}/gm) || []).map((l) => l.slice(8)).filter((l) => !/^(SHADER_NAME|SHADER_TYPE|varying|gl_|texture|PI|EPSILON|RECIPROCAL|saturate|whiteComplement|HIGH_PRECISION|LOG2|LEGACY|cubeUV|r0|v0|m0|r1|v1|m1|r4|v4|m4|r5|v5|m5|r6|v6|m6|mipmap|STANDARD|IOR|ATTENUATION|DFGLUT)/.test(l)).slice(0, 60); } else info.vertChars = src.length; }
      try { const nu = gl.getProgramParameter(p, 35718); info.uniforms = nu; for (let i = 0; i < nu; i++) { const u = gl.getActiveUniform(p, i); if (u && (u.type === 35678 || u.type === 35680 || u.type === 35682 || u.type === 36289 || u.type === 35679)) info.samplers += u.size; } } catch (e) {}
      n = name + (skin ? " skinned" : "") + (morph ? " morph" : "") + (inst ? " instanced" : "") + (shadow ? " +shadows" : "");
    } catch (e) { n = "program?"; }
    n = n + " #" + (c.progNames.size + 1); c.progNames.set(p, n); if (info) S.info.set(n, info); return n; };
  const vertsOf = (kind, a) => kind === "drawElements" ? a[1] : kind === "drawArrays" ? a[2] : kind === "drawElementsInstanced" ? a[1] * a[4] : kind === "drawArraysInstanced" ? a[2] * a[3] : a[3];
  const fbName = (gl, c) => { const key = c.fb; let d = c.fbDesc.get(key); const size = c.vp[2] + "x" + c.vp[3];
    if (!d) { if (!key) d = "the canvas"; else { let kind = "?"; try { const t = getFbParam.call(gl, 36009, 36064, 36048); kind = t === 0 ? "depth only" : t === 5890 ? "colour texture" : t === 36161 ? "colour renderbuffer" : String(t); } catch (e) {} d = "target " + (c.fbDesc.size + 1) + " (" + kind + ")"; } c.fbDesc.set(key, d); }
    return (S.ctx.size > 1 ? "ctx" + c.n + " " : "") + d + " " + size; };
  P.bindFramebuffer = function (target, fb) { const c = st(this); if (target === 36160 || target === 36009) { if (S.rec && S.mode === "pass" && fb !== c.fb) close(this); c.fb = fb; } if (target === 36160 || target === 36008) c.rfb = fb; return bindFramebuffer.call(this, target, fb); };
  const viewport = P.viewport; P.viewport = function (x, y, w, h) { const c = st(this); c.vp = [x, y, w, h]; return viewport.call(this, x, y, w, h); };
  const useProgram = P.useProgram; P.useProgram = function (p) { st(this).prog = p; return useProgram.call(this, p); };
  for (const kind of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced", "drawRangeElements"]) {
    const f = P[kind];
    P[kind] = function (...a) { const c = st(this); c.drew = true; const r = f.apply(this, a);
      if (S.rec) { S.draws++;
        if (S.mode === "pass") { const k = fbName(this, c); if (S.pending && k !== S.pendingKey) close(this); S.pendingKey = k; S.pending++; }
        else if (S.mode === "draw") { S.pendingKey = fbName(this, c) + " | " + progName(this, c); S.pending = 1; S.pendingVerts = vertsOf(kind, a) | 0; close(this); } }
      return r; };
  }
  const blit = P.blitFramebuffer;
  P.blitFramebuffer = function (...a) { const c = st(this); if (S.rec && S.mode !== "none") close(this); const r = blit.apply(this, a);
    if (S.rec && S.mode !== "none") { S.pendingKey = (S.ctx.size > 1 ? "ctx" + c.n + " " : "") + "copy of one target into another " + Math.abs(a[2] - a[0]) + "x" + Math.abs(a[3] - a[1]) + " -> " + Math.abs(a[6] - a[4]) + "x" + Math.abs(a[7] - a[5]); S.pending = 1; close(this); }
    return r; };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf((t) => { if (S.hold) { S.queue.push(cb); return; } S.given++; if (S.rec && !S.cb0) S.cb0 = performance.now(); cb(t); });
  /** Waits until the drawer has done all it was sent. */
  S.wait = () => { S.hold = true; const a = performance.now(); for (const [gl, c] of S.ctx) if (c.drew) { sync(gl); final(gl); getError.call(gl); } return (performance.now() - a) / 1000; };
  /** Gives ONE frame; resolves when the page's own callbacks of it have run and the drawer has finished it. */
  S.one = (mode) => new Promise((done) => { S.agg = new Map(); S.seq = []; S.syncs = 0; S.pending = 0; S.draws = 0; S.mode = mode; S.cb0 = 0; const t0 = performance.now(); S.t = t0; S.rec = true; S.hold = false;
    for (const cb of S.queue.splice(0)) window.requestAnimationFrame(cb);
    window.requestAnimationFrame(() => { S.hold = true; const sent = performance.now();
      for (const [gl, c] of S.ctx) if (c.drew) { if (S.pending) close(gl); else sync(gl); final(gl); }
      S.rec = false; const end = performance.now();
      const parts = [...S.agg.entries()].map(([k, v]) => ({ part: k, s: Math.round(v.ms) / 1000, draws: v.draws, parts: v.parts, verts: v.verts, mostS: Math.round(v.most) / 1000 })).sort((a, b) => b.s - a.s);
      const programs = {}; for (const q of parts.slice(0, 12)) { const n = q.part.split(" | ")[1]; if (n && S.info.has(n)) programs[n] = S.info.get(n); }
      done({ mode, frameMs: Math.round((end - (S.cb0 || t0)) * 100) / 100, pageMs: Math.round((sent - (S.cb0 || t0)) * 100) / 100, drawerMs: Math.round((end - sent) * 100) / 100, draws: S.draws, asks: S.syncs, sentAfterS: Math.round(sent - t0) / 1000, wholeS: Math.round(end - t0) / 1000, placedS: Math.round(parts.reduce((a, p) => a + p.s, 0) * 1000) / 1000, parts, programs, seq: S.seq.slice(0, 400) }); }); });
})();
