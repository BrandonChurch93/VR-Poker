// B6359 (2): a5.mjs and: the programs linked again after the press by name; every drawer call of 50 ms or over with its program; the profile from seated to turn 1.
// B6340 (3): a4.mjs with hooks of the 2D canvas work, a font's load, the kept-card map's caption keys, big typed arrays, and the
// browser's own CPU profile (CDP, 200 us a sample) from seated to the read's end. The page's files are unchanged.
// B6317 (3) (a): the reader g.mjs again with more told of the program first built after the press: its first draw (indices, the
// place of its mesh by the modelMatrix uniform, the size and source of the texture its map holds), the words the page drew on
// canvases (fillText) after the press, and the world's state and last events on the turn after. Film, 60 turns.
// B6301 (4), beside row G (the B4561 row of tests/page.b3635-reload.test.ts): a reader OUTSIDE the repo. The row's own
// launch, server, address, init script (ported to plain JS, types dropped) and steps; the one change: it watches 96 turns
// after the press where the row watches 6, and prints the turn on which each program is first built. No file of the repo is changed.
import { launch } from "/home/user/workspace/VR-Poker/tools/lib/browser.mjs";
import { serve, stampLine } from "./common.mjs";
const tier = process.argv[2]; const WATCH = Number(process.argv[3] || 96);
const out = (s) => console.log(s);
const MODE = process.argv[5] || "plain"; // B6381 (4): "site" = a timed finish + getError before the page's first ACTIVE_UNIFORMS ask of each program after the press; "turns" = that, and at each bindFramebuffer and each end of the page's callbacks on turns 0 to 3
const { server, baseUrl } = await serve();
const init = () => {
  const state = { cb0: {}, cb1: {}, frames: 0, press: -1, framesAtPress: 0, links: [], ticks: [], work: {}, world: {}, glms: {}, big: {}, plate: null, bigTex: null, bigTurn: null };
  const raf0 = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf0((ts) => { const t0 = performance.now(); if (state.cb0[state.frames] === undefined) state.cb0[state.frames] = t0; try { return cb(ts); } finally { const t1 = performance.now(); state.cb1[state.frames] = t1; state.work[state.frames] = (state.work[state.frames] || 0) + (t1 - t0); try { if (state.snap13) state.snap13("turn-end"); } catch (e) { state.err13 = "snap: " + String(e).slice(0, 200); } try { if (window.__a7mode === "turns" && state.press >= 0 && state.frames - state.framesAtPress <= 3 && state.gl && state.syncAt) state.syncAt(state.gl, "turn-end", null); } catch (e) { state.hookError = "turn-end sync: " + String(e).slice(0, 150); } } });
  window.__b4561 = state;
  // --- B6619 (4), read only: three's own program objects are caught as they are put into three's maps (an object with a string cacheKey and a number
  // usedTimes), each scene as three keys its render state by it; nothing of the page is changed, no value is written into any of its objects.
  state.progs13 = []; state.scenes13 = []; state.snaps13 = {};
  try {
    const seenP = new WeakSet(), seenS = new WeakSet();
    const ms13 = Map.prototype.set; Map.prototype.set = function (k, v) { try { if (v !== null && typeof v === "object" && typeof v.cacheKey === "string" && typeof v.usedTimes === "number" && !seenP.has(v)) { seenP.add(v); state.progs13.push({ p: v, at: performance.now(), frame: state.frames }); } } catch {} return ms13.call(this, k, v); };
    const ws13 = WeakMap.prototype.set; WeakMap.prototype.set = function (k, v) { try { if (k !== null && typeof k === "object" && k.isScene === true && !seenS.has(k)) { seenS.add(k); if (state.scenes13.length < 12) state.scenes13.push(k); } } catch {} return ws13.call(this, k, v); };
    const walk = (o, c, vis) => { if (!o) return; const v = vis && o.visible !== false; if (o.isLight === true) { const k = o.isSpotLight ? "spot" : o.isPointLight ? "point" : o.isDirectionalLight ? "dir" : o.isHemisphereLight ? "hemi" : o.isRectAreaLight ? "rect" : o.isAmbientLight ? "ambient" : "other"; if (!v) c.hidden++; else { c[k] = (c[k] || 0) + 1; c.all++; if (o.castShadow === true) { c[k + "Cast"] = (c[k + "Cast"] || 0) + 1; c.cast++; } if (o.intensity > 0) c.lit++; } if (c.list.length < 40) c.list.push([k, String(o.name || "").slice(0, 24), Number(o.intensity), o.castShadow === true, v]); } const ch = o.children; if (ch) for (let i = 0; i < ch.length; i++) walk(ch[i], c, v); };
    state.snap13 = (at) => { const turn = state.frames - state.framesAtPress; if (at === "turn-end" && (state.press < 0 || turn > 6)) return;
      const progs = state.progs13.map((e) => { const p = e.p; const rec = p.program && state.recOf ? state.recOf.get(p.program) : null; return { id: p.id, name: p.name, used: p.usedTimes, alive: p.program !== undefined, textKey: rec ? rec.key : null, marks: rec ? rec.marks : null }; });
      const lights = state.scenes13.map((sc) => { const c = { all: 0, cast: 0, lit: 0, hidden: 0, list: [], children: sc.children ? sc.children.length : -1 }; walk(sc, c, true); return c; });
      state.snaps13[at === "turn-end" ? "turn" + turn : at] = { t: performance.now(), frame: state.frames, turn, progs, lights }; };
  } catch (e) { state.err13 = "hooks: " + String(e).slice(0, 200); }
  const hash = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return `${t.length}.${(h >>> 0).toString(16)}`; };
  const sourceOf = new WeakMap(); const isVertex = new WeakMap(); const pairOf = new WeakMap(); const recOf = new WeakMap();
  for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
    if (!C) continue;
    const p = C.prototype;
    const createShader = p.createShader;
    p.createShader = function (...a) { const sh = createShader.apply(this, a); if (sh) isVertex.set(sh, a[0] === 0x8b31); return sh; };
    const shaderSource = p.shaderSource;
    p.shaderSource = function (...a) { if (a[0]) sourceOf.set(a[0], String(a[1])); return shaderSource.apply(this, a); };
    const attachShader = p.attachShader;
    p.attachShader = function (...a) {
      if (a[0] && a[1]) { const pair = pairOf.get(a[0]) ?? { v: "", f: "" }; if (isVertex.get(a[1])) pair.v = sourceOf.get(a[1]) ?? ""; else pair.f = sourceOf.get(a[1]) ?? ""; pairOf.set(a[0], pair); }
      return attachShader.apply(this, a);
    };
    const linkProgram = p.linkProgram;
    p.linkProgram = function (...a) {
      const o = linkProgram.apply(this, a);
      if (a[0]) {
        const pair = pairOf.get(a[0]) ?? { v: "", f: "" };
        const def = (k) => (new RegExp(`#define ${k} (\\S+)`).exec(pair.f) ?? new RegExp(`#define ${k} (\\S+)`).exec(pair.v) ?? [])[1] ?? "(none)";
        const marks = ["USE_MAP", "USE_COLOR", "USE_COLOR_ALPHA", "USE_ALPHATEST", "USE_SKINNING", "USE_INSTANCING", "USE_SHADOWMAP", "OPAQUE", "DOUBLE_SIDED", "FLIP_SIDED"]
          .filter((k) => new RegExp(`^\\s*#define ${k}\\b`, "m").test(pair.f) || new RegExp(`^\\s*#define ${k}\\b`, "m").test(pair.v)).join(" ");
        const rec = { name: def("SHADER_NAME"), kind: def("SHADER_TYPE"), marks, key: `${hash(pair.v)}/${hash(pair.f)}`, at: performance.now(), frame: state.frames, after: state.press >= 0, stood: 0 };
        state.links.push(rec); recOf.set(a[0], rec); state.recOf = recOf;
      }
      return o;
    };
  }
  // --- B6317 (3) (a) additions ---
  state.texts = []; state.draws = []; state.snaps = []; state.pending = false;
  const texId = new WeakMap(); let nextTex = 1; const texInfo = new WeakMap();
  const glState = new WeakMap();
  const gs = (gl) => { let g = glState.get(gl); if (!g) { g = { unit: 0, units: {}, prog: null }; glState.set(gl, g); } return g; };
  const ft = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (...a) {
    try { if (state.press >= 0 && state.texts.length < 400) state.texts.push({ turn: state.frames - state.framesAtPress, s: (performance.now() - state.press) / 1000, text: String(a[0]).slice(0, 70), w: this.canvas.width, h: this.canvas.height }); } catch {}
    return ft.apply(this, a);
  };
  const watched = new WeakSet(); const told = new WeakSet();
  for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
    if (!C) continue;
    const p = C.prototype;
    const wrap = (name, fn) => { const o = p[name]; if (typeof o !== "function") return; p[name] = function (...a) { try { fn(this, a); } catch (e) { state.hookError = String(e).slice(0, 200); } return o.apply(this, a); }; };
    wrap("activeTexture", (gl, a) => { gs(gl).unit = a[0] - 0x84c0; });
    wrap("bindTexture", (gl, a) => { if (a[0] === 0x0de1) { gs(gl).units[gs(gl).unit] = a[1]; if (a[1] && !texId.has(a[1])) texId.set(a[1], nextTex++); } });
    const srcKind = (x) => (x == null ? "none" : x instanceof HTMLCanvasElement ? `canvas ${x.width}x${x.height}` : x instanceof HTMLImageElement ? `image ${String(x.src).split("/").pop().slice(0, 50)}` : (typeof ImageBitmap !== "undefined" && x instanceof ImageBitmap) ? `bitmap ${x.width}x${x.height}` : ArrayBuffer.isView(x) ? `array ${x.byteLength} B` : typeof x);
    const note = (gl, w, h, src, how) => { const t = gs(gl).units[gs(gl).unit]; if (t) texInfo.set(t, { w, h, src, how, turn: state.frames - state.framesAtPress, afterPress: state.press >= 0 }); };
    wrap("texStorage2D", (gl, a) => { if (a[0] === 0x0de1) note(gl, a[3], a[4], "storage", "texStorage2D"); });
    wrap("texImage2D", (gl, a) => { if (a[0] !== 0x0de1) return; if (a.length >= 9) note(gl, a[3], a[4], srcKind(a[8]), "texImage2D"); else note(gl, a[5] && a[5].width, a[5] && a[5].height, srcKind(a[5]), "texImage2D"); });
    wrap("texSubImage2D", (gl, a) => { if (a[0] !== 0x0de1) return; const t = gs(gl).units[gs(gl).unit]; if (t && state.press >= 0 && !state.bigTex && a.length >= 9 && ArrayBuffer.isView(a[8]) && a[8].byteLength === 5622032) { state.bigTex = t; state.bigTurn = state.frames - state.framesAtPress; } const was = t && texInfo.get(t); const src = a.length >= 9 ? srcKind(a[8]) : srcKind(a[6]); if (t) texInfo.set(t, { w: was ? was.w : a[4], h: was ? was.h : a[5], src, how: "texSubImage2D", turn: state.frames - state.framesAtPress, afterPress: state.press >= 0 }); });
    wrap("useProgram", (gl, a) => { gs(gl).prog = a[0]; });
    const onDraw = (gl, mode, count) => {
      const prog = gs(gl).prog; if (prog && state.bigTex && !state.plate && count === 6 && Object.values(gs(gl).units).includes(state.bigTex)) { const pr = { turn: state.frames - state.framesAtPress, s: (performance.now() - state.press) / 1000, firstBuilt: watched.has(prog), texTurn: state.bigTurn }; try { const loc = gl.getUniformLocation(prog, "modelMatrix"); const m = loc && gl.getUniform(prog, loc); if (m) { pr.place = [m[12], m[13], m[14]].map((v) => Math.round(v * 1000) / 1000); pr.scale = [Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6])].map((v) => Math.round(v * 1000) / 1000); } } catch (e) { pr.err = String(e).slice(0, 80); } state.plate = pr; }
      if (!prog || !watched.has(prog) || told.has(prog)) return;
      told.add(prog);
      const rec = { turn: state.frames - state.framesAtPress, s: (performance.now() - state.press) / 1000, mode, count };
      try { const loc = gl.getUniformLocation(prog, "modelMatrix"); const m = loc && gl.getUniform(prog, loc); if (m) rec.place = [m[12], m[13], m[14]].map((v) => Math.round(v * 1000) / 1000); if (m) rec.scale = [Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6]), Math.hypot(m[8], m[9], m[10])].map((v) => Math.round(v * 1000) / 1000); } catch (e) { rec.placeError = String(e).slice(0, 100); }
      try { const loc = gl.getUniformLocation(prog, "map"); const unit = loc && gl.getUniform(prog, loc); const t = unit != null ? gs(gl).units[unit] : null; rec.mapUnit = unit; if (t) { rec.mapTex = texId.get(t); rec.map = texInfo.get(t) || null; } } catch (e) { rec.mapError = String(e).slice(0, 100); }
      try { const loc = gl.getUniformLocation(prog, "opacity"); rec.opacity = loc ? gl.getUniform(prog, loc) : null; } catch {}
      state.draws.push(rec); state.pending = true;
    };
    wrap("drawElements", (gl, a) => onDraw(gl, a[0], a[1]));
    wrap("drawArrays", (gl, a) => onDraw(gl, a[0], a[2]));
    wrap("drawElementsInstanced", (gl, a) => onDraw(gl, a[0], a[1]));
    wrap("drawArraysInstanced", (gl, a) => onDraw(gl, a[0], a[2]));
    wrap("drawRangeElements", (gl, a) => onDraw(gl, a[0], a[3]));
    const link2 = p.linkProgram;
    p.linkProgram = function (...a) { const o = link2.apply(this, a); try { const r = state.links[state.links.length - 1]; if (a[0] && r && r.after && !state.links.slice(0, -1).some((l) => l.key === r.key)) { watched.add(a[0]); const pair = pairOf.get(a[0]) || { v: "", f: "" }; r.defines = [...new Set((pair.f.match(/^\s*#define (\w+)/gm) || []).map((d) => d.trim().slice(8)))].filter((d) => /^USE_|^[A-Z_]*MAP|SHADOWMAP|TRANSMISSION|CLEARCOAT|SHEEN|IRIDESCENCE|ALPHA|EMISSIVE|TONE|DOUBLE|FLIP|OPAQUE|NUM_/.test(d)).slice(0, 60).join(" "); state.pending = true; } } catch (e) { state.hookError = String(e).slice(0, 200); } return o; };
    for (const name of ["texImage2D", "texSubImage2D", "texStorage2D", "generateMipmap", "linkProgram", "compileShader", "bufferData", "bufferSubData", "getProgramParameter", "getUniformLocation", "readPixels", "fenceSync", "flush"]) {
      const o2 = p[name]; if (typeof o2 !== "function") continue;
      p[name] = function (...a) { const t0 = performance.now(); try { return o2.apply(this, a); } finally { try { if (state.press >= 0) { const d = performance.now() - t0; const k = state.frames; const g = (state.glms[k] = state.glms[k] || {}); g[name] = (g[name] || 0) + d; g[name + "#"] = (g[name + "#"] || 0) + 1; if ((name === "texSubImage2D" || name === "generateMipmap" || name === "texStorage2D" || name === "texImage2D") && state.bigTex && gs(this).units[gs(this).unit] === state.bigTex) { const b = (state.big[k] = state.big[k] || {}); b[name] = (b[name] || 0) + d; b[name + "#"] = (b[name + "#"] || 0) + 1; } } } catch (e) { state.hookError = String(e).slice(0, 200); } } };
    }
  }
  // --- B6340 (3) additions: the 2D canvas work, a font's load, the kept-card map's caption keys, big typed arrays ---
  state.c2d = {}; state.cap = []; state.capHits = {}; state.bigArr = []; state.fontCalls = []; state.fontOpen = 0; state.fontStatus = {}; state.capOpen = false;
  const turnNow = () => state.frames - state.framesAtPress;
  const c2 = (name, d) => { if (state.press < 0) return; const k = state.frames; const g = (state.c2d[k] = state.c2d[k] || {}); g[name] = (g[name] || 0) + d; g[name + "#"] = (g[name + "#"] || 0) + 1; };
  const timeWrap = (obj, name, label) => { const o = obj && obj[name]; if (typeof o !== "function") return; obj[name] = function (...a) { const t0 = performance.now(); try { return o.apply(this, a); } finally { try { c2(label || name, performance.now() - t0); } catch {} } }; };
  try {
    for (const P of [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D]) { if (!P) continue; for (const n of ["fillText", "strokeText", "measureText", "drawImage", "getImageData", "putImageData", "createImageData", "fillRect", "clearRect", "fill", "stroke"]) timeWrap(P.prototype, n); }
    for (const C of [window.HTMLCanvasElement, window.OffscreenCanvas]) { if (!C) continue; const o = C.prototype.getContext; C.prototype.getContext = function (...a) { const t0 = performance.now(); try { return o.apply(this, a); } finally { try { c2(`getContext(${a[0]})`, performance.now() - t0); } catch {} } }; for (const n of ["toDataURL", "toBlob", "transferToImageBitmap", "convertToBlob"]) timeWrap(C.prototype, n); }
    const ce = Document.prototype.createElement; Document.prototype.createElement = function (...a) { const t0 = performance.now(); try { return ce.apply(this, a); } finally { try { if (String(a[0]).toLowerCase() === "canvas") c2("createElement(canvas)", performance.now() - t0); } catch {} } };
    if (window.OffscreenCanvas) { const OC = window.OffscreenCanvas; const px = new Proxy(OC, { construct(t, args, nt) { try { c2("new OffscreenCanvas", 0); } catch {} return Reflect.construct(t, args, nt === px ? t : nt); } }); window.OffscreenCanvas = px; }
    timeWrap(window, "createImageBitmap");
    const fontWrap = (proto, label) => { const o = proto && proto.load; if (typeof o !== "function") return; proto.load = function (...a) { const rec = { what: label, arg: String(a[0] ?? (this && this.family) ?? "").slice(0, 60), turn: turnNow(), afterPress: state.press >= 0, t0: performance.now(), t1: null }; if (state.fontCalls.length < 200) state.fontCalls.push(rec); state.fontOpen++; const r = o.apply(this, a); const done = () => { rec.t1 = performance.now(); state.fontOpen--; }; try { Promise.resolve(r).then(done, done); } catch { done(); } return r; }; };
    fontWrap(window.FontFaceSet && window.FontFaceSet.prototype, "document.fonts.load"); fontWrap(window.FontFace && window.FontFace.prototype, "FontFace.load");
  } catch (e) { state.hookError = "2d hooks: " + String(e).slice(0, 200); }
  try {
    const mg = Map.prototype.get, ms = Map.prototype.set;
    Map.prototype.get = function (k) { const v = mg.call(this, k); if (typeof k === "string" && state.press >= 0 && k.charCodeAt(0) === 99 && k.startsWith("caption|")) { if (v === undefined) { state.capOpen = true; if (state.cap.length < 200) state.cap.push({ op: "get-miss", t: performance.now(), frame: state.frames, key: k.slice(0, 110) }); } else { state.capHits[state.frames] = (state.capHits[state.frames] || 0) + 1; if (state.capFirstHit === undefined) state.capFirstHit = { t: performance.now(), frame: state.frames }; } } return v; };
    Map.prototype.set = function (k, v) { if (typeof k === "string" && state.press >= 0 && k.charCodeAt(0) === 99 && k.startsWith("caption|") && state.cap.length < 200) state.cap.push({ op: "set", t: performance.now(), frame: state.frames, key: k.slice(0, 110), hasTexture: !!(v && v.texture), w: v && v.card && v.card.pixels && v.card.pixels.width, h: v && v.card && v.card.pixels && v.card.pixels.height }); return ms.call(this, k, v); };
    const BIG = 1000000;
    for (const name of ["Uint8ClampedArray"]) { const C0 = window[name]; const px = new Proxy(C0, { construct(t, args, nt) { if (!state.capOpen) return Reflect.construct(t, args, nt === px ? t : nt); const t0 = performance.now(); const r = Reflect.construct(t, args, nt === px ? t : nt); try { if (r.byteLength >= BIG && state.bigArr.length < 200) state.bigArr.push({ op: "new " + name, from: typeof args[0] === "number" ? "a length" : ArrayBuffer.isView(args[0]) ? "another array (a copy)" : args[0] instanceof ArrayBuffer ? "a buffer (a view)" : typeof args[0], bytes: r.byteLength, t0, t1: performance.now(), frame: state.frames }); } catch {} return r; } }); window[name] = px; }
    const TA = Object.getPrototypeOf(Uint8Array.prototype); const tset = TA.set;
    TA.set = function (...a) { if (!state.capOpen || this.byteLength < BIG) return tset.apply(this, a); const t0 = performance.now(); const r = tset.apply(this, a); try { if (state.bigArr.length < 200) state.bigArr.push({ op: "set() into " + (this.constructor && this.constructor.name), bytes: this.byteLength, srcLen: a[0] && a[0].length, t0, t1: performance.now(), frame: state.frames }); } catch {} return r; };
    for (const n of ["slice", "fill", "copyWithin"]) { const o = TA[n]; TA[n] = function (...a) { if (!state.capOpen || this.byteLength < BIG) return o.apply(this, a); const t0 = performance.now(); const r = o.apply(this, a); try { if (state.bigArr.length < 200) state.bigArr.push({ op: n + "() on " + (this.constructor && this.constructor.name), bytes: this.byteLength, t0, t1: performance.now(), frame: state.frames }); } catch {} return r; }; }
  } catch (e) { state.hookError = "map hooks: " + String(e).slice(0, 200); }
  // --- B6359 (2) additions: every drawer call of 50 ms or over, with the program it was asked of ---
  state.slow = []; state.sync = []; state.orig = new Map(); state.asked = new WeakSet(); state.askedAny = new WeakSet(); state.firstAsks = []; state.fbIds = new Map(); state.fb = 0; state.drawsSince = 0;
  state.syncAt = (gl, why, prog) => { const og = state.orig.get(Object.getPrototypeOf(gl)); if (!og || state.sync.length >= 600) return null; const t0 = performance.now(); og.finish.call(gl); const t1 = performance.now(); const e = og.getError.call(gl); const t2 = performance.now(); let pr = null; try { const r = prog ? recOf.get(prog) : null; pr = r ? `${r.kind} ${r.name} [${r.marks}] linked on turn ${r.frame - state.framesAtPress}` : (prog ? "(program not in the reader's record)" : null); } catch {} const rec = { why, turn: state.frames - state.framesAtPress, s: (t0 - state.press) / 1000, finishMs: t1 - t0, getErrorMs: t2 - t1, err: e, draws: state.drawsSince, fb: state.fb, prog: pr, callMs: null }; state.sync.push(rec); state.drawsSince = 0; return rec; };
  try {
    for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
      if (!C) continue; const p = C.prototype;
      state.orig.set(p, { finish: p.finish, getError: p.getError });
      for (const name of ["bindFramebuffer", "getProgramParameter", "getProgramInfoLog", "getActiveUniform", "getActiveAttrib", "getAttribLocation", "getUniformLocation", "linkProgram", "useProgram", "drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced", "drawRangeElements", "finish", "clientWaitSync", "getSyncParameter", "readPixels", "getError", "checkFramebufferStatus", "clear"]) {
        const o = p[name]; if (typeof o !== "function") continue;
        p[name] = function (...a) { let rec = null; try { state.gl = this; if (name.startsWith("draw")) state.drawsSince++; const turn = state.frames - state.framesAtPress;
          if (name === "bindFramebuffer") { if (window.__a7mode === "turns" && state.press >= 0 && turn <= 3) state.syncAt(this, "pass-end", null); const f = a[1]; if (!f) state.fb = 0; else { if (!state.fbIds.has(f)) state.fbIds.set(f, state.fbIds.size + 1); state.fb = state.fbIds.get(f); } }
          if (name === "getProgramParameter" && a[1] === 0x8b86 && a[0] && !state.askedAny.has(a[0])) { state.askedAny.add(a[0]); const r0 = recOf.get(a[0]); state.firstAsks.push({ turn, after: state.press >= 0, s: state.press >= 0 ? (performance.now() - state.press) / 1000 : null, pageTurn: state.frames, kind: r0 ? r0.kind : null, name: r0 ? r0.name : null, marks: r0 ? r0.marks : null, linkedTurn: r0 ? r0.frame - state.framesAtPress : null }); }
          if (window.__a7mode !== "plain" && name === "getProgramParameter" && state.press >= 0 && a[1] === 0x8b86 && a[0] && !state.asked.has(a[0])) { state.asked.add(a[0]); rec = state.syncAt(this, "first-ask", a[0]); }
        } catch (e) { state.hookError = "sync hook: " + String(e).slice(0, 150); }
        const t0 = performance.now(); try { return o.apply(this, a); } finally { try { const d = performance.now() - t0; if (rec) rec.callMs = d; if (d >= 50 && state.slow.length < 60) { const isProgCall = name.startsWith("get") && name !== "getError" && name !== "getSyncParameter" || name === "linkProgram" || name === "useProgram"; const prog = isProgCall ? a[0] : gs(this).prog; const r = prog ? recOf.get(prog) : null; const pair = prog ? pairOf.get(prog) : null; state.slow.push({ name, arg: typeof a[1] === "number" ? a[1] : null, ms: d, frame: state.frames, afterPress: state.press >= 0, sAfterPress: state.press >= 0 ? (t0 - state.press) / 1000 : null, prog: r ? { name: r.name, kind: r.kind, marks: r.marks, key: r.key, linkedFrame: r.frame, linkedAfter: r.after } : null, defines: pair ? [...new Set((pair.f.match(/^\s*#define (\w+)/gm) || []).map((x) => x.replace(/^\s*#define /, "")))].join(" ").slice(0, 700) : null }); } } catch (e) { state.hookError = "slow hook: " + String(e).slice(0, 150); } } };
      }
    }
  } catch (e) { state.hookError = "slow hooks: " + String(e).slice(0, 200); }
  const snap = () => { const o = { turn: state.frames - state.framesAtPress }; try { const st = window.vrPoker.state(); o.state = JSON.stringify(st, (k, v) => (Array.isArray(v) && v.length > 6 ? `[${v.length} items]` : typeof v === "number" ? Math.round(v * 1000) / 1000 : v)).slice(0, 900); } catch (e) { o.stateError = String(e).slice(0, 100); } try { const st2 = window.vrPoker.state(); const r3 = (k, v) => (typeof v === "number" ? Math.round(v * 1000) / 1000 : v); o.tick = st2.tick; o.speaking = JSON.stringify(st2.talk && st2.talk.speaking, r3).slice(0, 900); o.captions = JSON.stringify(((st2.ui && st2.ui.captions) || []).map((c) => ({ lineId: c.lineId, speaker: c.speaker, text: c.text, fromTick: c.fromTick, toTick: c.toTick, place: c.place })), r3).slice(0, 1200); o.refusal = JSON.stringify((st2.ui && st2.ui.refusalLine) ?? null); o.captionsOn = st2.ui && st2.ui.captionsOn; } catch (e) { o.talkError = String(e).slice(0, 160); } try { const ev = window.vrPoker.events(); o.events = JSON.stringify((ev || []).slice(-6)).slice(0, 700); o.eventsN = (ev || []).length; } catch (e) { o.eventsError = String(e).slice(0, 100); } return o; };
  const tick = () => { state.frames++; state.ticks.push(performance.now()); state.capOpen = false; if (state.press >= 0) { try { state.fontStatus[state.frames] = document.fonts.status + "/" + state.fontOpen; } catch {} } if (state.press >= 0) { try { const w = window.vrPoker.state(); state.world[state.frames] = [w.tick, (w.ui && w.ui.captions && w.ui.captions.length) || 0]; } catch (e) { state.world[state.frames] = ["err", String(e).slice(0, 60)]; } } if (state.pending && state.snaps.length < 6) { state.pending = false; state.snaps.push(snap()); } if (state.press >= 0 && state.frames - state.framesAtPress === 2 && !state.snap0) state.snap0 = snap(); raf0(tick); };
  raf0(tick);
};
// B6519 (3): a8.mjs as it ran, and these added lines alone: a second init script (init2) that keeps each AudioContext the page makes and, at the start ("a")
// and the end ("b") of every animation callback after the press, writes down the time, the turn, each sound context's state and clock, the page's own
// marks of what it shows (body data-page, data-picture, #still and #view hidden or not) and a8's own running count of draw calls. One more read at the end.
const init2 = () => {
  const st = { acs: [], samp: [], err: null }; window.__b6519 = st;
  try { for (const k of ["AudioContext", "webkitAudioContext"]) { const A0 = window[k]; if (!A0) continue; window[k] = class extends A0 { constructor(...a) { super(...a); st.acs.push(this); } }; } } catch (e) { st.err = "ac: " + String(e).slice(0, 120); }
  const hid = (id) => { const e = document.getElementById(id); return e ? (e.hidden || e.style.display === "none" ? "hidden" : "not hidden") : "none"; };
  const samp = (at) => { try { const s = window.__b4561; if (!s || s.press < 0 || st.samp.length >= 600) return; st.samp.push({ at, t: performance.now() - s.press, turn: s.frames - s.framesAtPress, ac: st.acs.map((c) => [c.state, c.currentTime]), page: document.body.dataset.page || null, picture: document.body.dataset.picture || null, still: hid("still"), view: hid("view"), draws: s.drawsSince }); } catch (e) { st.err = "samp: " + String(e).slice(0, 120); } };
  const raf1 = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf1((ts) => { samp("a"); try { return cb(ts); } finally { samp("b"); } });
};
const launched = await launch({ width: 1280, height: 720, frameLimit: true });
const browser = launched.browser; await launched.page.close();
let rc = 0; const T = {};
try {
  out(stampLine());
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await context.addInitScript(`window.__a7mode = ${JSON.stringify(MODE)};`);
  await context.addInitScript(init);
  await context.addInitScript(init2); // B6519 (3)
  const page = await context.newPage();
  T.addr = Date.now();
  await page.goto(`${baseUrl}/?tier=${tier}&seed=7&sw=0`, { waitUntil: "commit", timeout: 120_000 });
  await page.waitForFunction(() => { const b = document.querySelector("#sit"); return !!b && !b.disabled && b.getAttribute("aria-busy") !== "true"; }, null, { timeout: 180_000, polling: 100 });
  T.sit = Date.now();
  await page.evaluate(() => { const s = window.__b4561; try { s.snap13("press"); } catch (e) { s.err13 = "press snap: " + String(e).slice(0, 200); } s.framesAtPress = s.frames; s.press = performance.now(); document.querySelector("#sit").click(); });
  await page.waitForFunction(() => window.vrPoker.seated(), null, { timeout: 60_000 });
  T.seated = Date.now();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Performance.enable"); // B6593 (2)(a): a9's own CPU profiler (Profiler.enable, setSamplingInterval 200, Profiler.start) is left out here
  T.prof = Date.now();
  await page.waitForFunction((n) => { const s = window.__b4561; return s.frames - s.framesAtPress >= n; }, WATCH, { timeout: 900_000, polling: 250 });
  T.end = Date.now();
  { // B6619 (4): three's own programs (cacheKey, usedTimes, living or not) and the lights of each scene, as kept by the page hooks below; to /dev/shm, not to root
    const k13 = await page.evaluate(() => { const s = window.__b4561; return { keys: s.progs13.map((e) => e.p.cacheKey), made: s.progs13.map((e) => ({ at: e.at, frame: e.frame })), snaps: s.snaps13, scenes: s.scenes13.length, err: s.err13 || null, press: s.press, framesAtPress: s.framesAtPress }; });
    const { writeFileSync } = await import("node:fs"); writeFileSync(`/dev/shm/b6547/a13_${process.argv[4] || "K"}.keys.json`, JSON.stringify(k13));
    out(`K-PRINT ${tier}: three programs caught ${k13.keys.length}; scenes caught ${k13.scenes}; snapshots ${Object.keys(k13.snaps).join(" ")}; hook error ${k13.err}`);
  }
  let profile = null; let clock = null;
  try {
    const m1 = await cdp.send("Performance.getMetrics"); const pn = await page.evaluate(() => performance.now()); const m2 = await cdp.send("Performance.getMetrics");
    const val = (m, n) => (m.metrics.find((x) => x.name === n) || {}).value;
    clock = { nav: val(m1, "NavigationStart"), ts1: val(m1, "Timestamp"), ts2: val(m2, "Timestamp"), pn };
    // B6593 (2)(a): no Profiler.stop: no profiler was started
  } catch (e) { out(`PROFILE ERROR: ${String(e).slice(0, 300)}`); }
  const got = await page.evaluate(() => {
    const s = window.__b4561;
    const before = new Set(s.links.filter((l) => !l.after).map((l) => l.key));
    const after = s.links.filter((l) => l.after);
    const tell = (l) => ({ name: l.name, kind: l.kind, marks: l.marks, turn: l.frame - s.framesAtPress, s: (l.at - s.press) / 1000 });
    const seen = new Set(before); const first = []; const again = [];
    for (const l of after) { if (seen.has(l.key)) again.push(tell(l)); else { first.push(tell(l)); seen.add(l.key); } }
    const tk = s.ticks.slice(s.framesAtPress).map((t) => (t - s.press) / 1000);
    const firstDefs = after.filter((l) => l.defines !== undefined).map((l) => ({ turn: l.frame - s.framesAtPress, defines: l.defines }));
    const f0 = s.framesAtPress; const turns = []; for (let n = 1; n <= s.frames - f0; n++) { const a = s.ticks[f0 + n - 1], b = s.ticks[f0 + n]; turns.push({ n, gl: s.glms[f0 + n] || null, big: s.big[f0 + n] || null, work: Math.round((s.work[f0 + n] || 0) * 10) / 10, wall: b === undefined ? null : Math.round((b - a) * 10) / 10, world: s.world[f0 + n] || null }); }
    return { firstAsks: s.firstAsks, pressFrames: s.framesAtPress, sync: s.sync, slow: s.slow, linkCount: s.links.reduce((m, l) => { m[l.key] = (m[l.key] || 0) + 1; return m; }, {}), againKeys: after.map((l) => ({ name: l.name, kind: l.kind, marks: l.marks, key: l.key, turn: l.frame - s.framesAtPress, s: (l.at - s.press) / 1000 })), b6340: { cb0: s.cb0, cb1: s.cb1, f0, c2d: s.c2d, cap: s.cap, capHits: s.capHits, capFirstHit: s.capFirstHit || null, bigArr: s.bigArr, fontCalls: s.fontCalls, fontOpen: s.fontOpen, fontStatus: s.fontStatus, press: s.press }, turns, plate: s.plate, firstDefs, texts: s.texts, draws: s.draws, snaps: s.snaps, snap0: s.snap0 || null, hookError: s.hookError || null, before: s.links.length - after.length, framesBefore: s.framesAtPress, framesAfter: s.frames - s.framesAtPress, first, again, ticks: tk, renderer: String(window.vrPoker.info().renderer ?? "unknown") };
  });
  try { globalThis.__b6519got = await page.evaluate(() => { const st = window.__b6519; return st ? { samp: st.samp, acs: st.acs.length, err: st.err || null } : null; }); } catch (e) { globalThis.__b6519got = { readError: String(e).slice(0, 200) }; } // B6519 (3)
  const sec = (a, b) => ((b - a) / 1000).toFixed(2);
  out(`G-PRINT ${tier}: Sit offered ${sec(T.addr, T.sit)} s after the address; press to seated ${sec(T.sit, T.seated)} s; ${WATCH} turns after the press took ${sec(T.sit, T.end)} s; drawn by: ${got.renderer}`);
  out(`G-PRINT ${tier}: ${got.before} programs linked before the press (${got.framesBefore} turns given), ${got.framesAfter} turns given after it when read; first built after the press (two sources no link before had): ${got.first.length}; linked again from sources linked before: ${got.again.length}`);
  for (const l of got.first) out(`   FIRST BUILT on turn ${l.turn} after the press, ${l.s.toFixed(2)} s after it: ${l.name} ${l.kind}${l.marks ? " [" + l.marks + "]" : ""}`);
  for (const d of got.firstDefs) out(`   its marks in full (turn ${d.turn}): ${d.defines}`);
  for (const d of got.draws) out(`   ITS FIRST DRAW: turn ${d.turn}, ${d.s.toFixed(2)} s after the press: mode ${d.mode}, ${d.count} indices or vertices; the mesh's place (modelMatrix) ${JSON.stringify(d.place)} m, scale ${JSON.stringify(d.scale)}; map on unit ${d.mapUnit}, texture #${d.mapTex}: ${JSON.stringify(d.map)}; opacity ${d.opacity}${d.placeError ? "; place error " + d.placeError : ""}${d.mapError ? "; map error " + d.mapError : ""}`);
  out(`   THE PLATE (the first draw of 6 indices with the 5,622,032 B pixel map bound; its map laid on turn ${got.plate ? got.plate.texTurn : "none"}): ${got.plate ? `first drawn on turn ${got.plate.turn}, ${got.plate.s.toFixed(2)} s after the press; place ${JSON.stringify(got.plate.place)} m, scale ${JSON.stringify(got.plate.scale)}; drawn with a program first built after the press: ${got.plate.firstBuilt}` : "NOT SEEN"}`);
  { const P = got.plate ? got.plate.turn : 48; out(`   TURNS ${P - 2} to ${P + 2} (turn: page-thread ms in the page's own callbacks | ms to the next turn's start | world tick | captions): ${got.turns.filter((t) => t.n >= P - 2 && t.n <= P + 2).map((t) => `${t.n}: ${t.work} | ${t.wall} | ${t.world ? t.world[0] : "?"} | ${t.world ? t.world[1] : "?"}`).join("; ")}`);
    const t6 = got.turns.find((t) => t.world && typeof t.world[0] === "number" && t.world[0] >= 6); const c1 = got.turns.find((t) => t.world && t.world[1] >= 1);
    out(`   the world first read at tick 6 or over on turn ${t6 ? t6.n + " (tick " + t6.world[0] + ")" : "none"}; ui.captions first holds a caption on turn ${c1 ? c1.n + " (tick " + c1.world[0] + ")" : "none"}`);
    const r1 = (o) => (o ? Object.entries(o).map(([k, v]) => `${k} ${k.endsWith("#") ? v : v.toFixed(1)}`).join(", ") : "none");
    for (const t of got.turns.filter((t) => t.work > 5 && t.n >= P - 9 && t.n <= P + 6)) out(`   TURN ${t.n}${t.n === P ? " (THE PLATE'S)" : ""}: page-thread ${t.work} ms; inside the drawer's calls, ms (name ms, name# calls): ${r1(t.gl)}; of that on the 5,622,032 B map's own texture: ${r1(t.big)}`);
    out(`   ALL TURNS (turn:thread ms|ms to next|tick|captions): ${got.turns.map((t) => `${t.n}:${t.work}|${t.wall}|${t.world ? t.world[0] : "?"}|${t.world ? t.world[1] : "?"}`).join(" ")}`); }
  out(`   words the page drew on canvases after the press (fillText), ${got.texts.length} calls; by turn: ${[...new Set(got.texts.map((t) => t.turn))].join(" ")}`);
  const seen = new Set();
  for (const t of got.texts) { const k = `${t.turn}|${t.text}|${t.w}x${t.h}`; if (seen.has(k)) continue; seen.add(k); if (seen.size > 60) break; out(`      turn ${t.turn}, ${t.s.toFixed(2)} s: "${t.text}" on a ${t.w}x${t.h} canvas`); }
  if (got.snap0) out(`   THE WORLD on turn ${got.snap0.turn}: events ${got.snap0.eventsN}; last ${got.snap0.events}; state ${got.snap0.state || got.snap0.stateError}`);
  for (const sn of got.snaps) out(`   THE WORLD on turn ${sn.turn} (the turn after a first build or its first draw): events ${sn.eventsN}; last ${sn.events || sn.eventsError}; state ${sn.state || sn.stateError}`); for (const sn of [got.snap0, ...got.snaps].filter(Boolean)) out(`   THE TALK on turn ${sn.turn}: tick ${sn.tick}; captions on ${sn.captionsOn}; speaking ${sn.speaking}; captions ${sn.captions}; refusal ${sn.refusal}${sn.talkError ? "; error " + sn.talkError : ""}`);
  if (got.hookError) out(`   a hook's own error: ${got.hookError}`);
  out(`B6381 (4) THE WAITS (mode ${MODE}): ${got.sync.length} points; finish + getError, then the page's own call where there is one`);
  for (const y of got.sync) out(`   turn ${y.turn}, ${y.s.toFixed(2)} s, ${y.why}: finish ${y.finishMs.toFixed(1)} ms, getError ${y.getErrorMs.toFixed(1)} ms (gave ${y.err}), the page's call after ${y.callMs == null ? "-" : y.callMs.toFixed(1) + " ms"}; draws since the last point ${y.draws}; framebuffer ${y.fb}${y.prog ? "; program " + y.prog : ""}`);
  const byTurn = {}; for (const l of got.again) byTurn[l.turn] = (byTurn[l.turn] || 0) + 1;
  out(`   linked again, by turn after the press (turn:count): ${Object.entries(byTurn).map(([k, v]) => `${k}:${v}`).join(" ") || "none"}`);
  out(`   the turns' own times, s after the press (turn 1, 6, 16, 17, 32, 48, 64, 80, 96): ${[1, 6, 16, 17, 32, 48, 64, 80, 96].map((n) => (got.ticks[n - 1] ?? NaN).toFixed(2)).join(", ")}`);
  try { const { writeFileSync } = await import("node:fs"); const tag = process.argv[4] || `${tier}_${Date.now()}`; writeFileSync(`/tmp/b6301/a9_${tag}.got.json`, JSON.stringify({ got, clock, T, b6519: globalThis.__b6519got || null })); if (profile) writeFileSync(`/tmp/b6301/a8_${tag}.profile.json`, JSON.stringify(profile)); const { report } = await import("./p6.mjs"); for (const l of report(got, clock, profile)) out(l); } catch (e) { out(`B6340 PRINT ERROR: ${String(e && e.stack || e).slice(0, 800)}`); }
  await Promise.race([context.close(), new Promise((r) => setTimeout(r, 20000))]);
} catch (e) { rc = 1; out(`READER ERROR: ${String(e && e.stack || e).slice(0, 1500)}`); out(`times so far: ${JSON.stringify(T)}`); }
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 8000))]);
await new Promise((r) => server.close(() => r()));
process.exit(rc);
