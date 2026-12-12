#!/usr/bin/env python3
# mk_hdraw_b6921.py (B6921 (1)): a maker. It writes hdraw_b6921.mjs and chain_b6921.sh beside itself from b6907's pushed drawer and chain,
# BY CONTENT: every line of the old tools is taken from the pushed file by an asserted marker; the new lines are the ones written here.
# It starts no page and reads no number. Pushed before it runs; what it writes is pushed before any stage.
# What the new drawer does more than wdraw_b6907.mjs: ONE more still at the cell (the with still). In it the head alone carries a hook before
# and after its draw. At the hook after, what the page draws the head with is READ and nothing is set: the head's matrices, the camera's
# matrices, the shape weights by name, the bones if any, the counts of the geometry and of the faces the renderer counted for that draw, the
# program's uniforms as the GL holds them, the vertex shader's text, and some GL state by getParameter. After the still the geometry's arrays
# (points, faces, the shapes whose weight is not 0) are handed out. Nothing of the scene is changed.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); OLD = os.path.join(here, "..", "b6907")
src = open(os.path.join(OLD, "wdraw_b6907.mjs"), encoding="utf-8").read(); L = src.split("\n")
def at(marker):
    hit = [i for i, l in enumerate(L) if marker in l]; assert len(hit) == 1, (marker, len(hit)); return hit[0]
WITH = r'''  // ---- B6921 (1): what the page draws the head with, read at the head's own draw; nothing is set ----
  const withwhat = (eye, fov) => page.evaluate(async ({ eye, aim, fov }) => { const k = window.__b6374, head = k.head, out = { draws: [], more: 0, errors: [] };
    for (const o of Object.values(k.over)) { o.visible = false; o.morphTargetInfluences = head.morphTargetInfluences; }
    const own = (o, n) => Object.prototype.hasOwnProperty.call(o, n), old = { hb: own(head, "onBeforeRender"), b: head.onBeforeRender, ha: own(head, "onAfterRender"), a: head.onAfterRender };
    const arr = (m) => Array.from(m.elements), note = (e) => { if (out.errors.length < 12) out.errors.push(String(e && e.stack ? e.stack : e).slice(0, 300)); };
    const path = (o) => { const p = []; for (let q = o; q; q = q.parent) p.push(q.name || `(${q.type})`); return p.reverse().join(" / "); };
    const fin = (v) => (Number.isFinite(v) ? v : String(v));
    let before = null, kept = null;
    head.onBeforeRender = function (renderer) { if (old.b) old.b.apply(this, arguments);
      try { const i = renderer.info.render; before = { triangles: i.triangles, calls: i.calls, points: i.points, lines: i.lines }; } catch (e) { note(e); } };
    head.onAfterRender = function (renderer, scene, camera, geometry, material, group) { if (old.a) old.a.apply(this, arguments);
      if (out.draws.length >= 4) { out.more += 1; return; } const d = {}; out.draws.push(d); kept = geometry;
      let G = null, P = null; try { G = renderer.getContext(); P = (n) => G.getParameter(n); } catch (e) { note(e); }
      try { const i = renderer.info.render; d.counted = { before, after: { triangles: i.triangles, calls: i.calls, points: i.points, lines: i.lines } }; } catch (e) { note(e); }
      try { const w = {}; for (const [n, j] of Object.entries(this.morphTargetDictionary || {})) w[n] = this.morphTargetInfluences[j];
        d.head = { path: path(this), type: this.type, isSkinnedMesh: Boolean(this.isSkinnedMesh), matrixWorld: arr(this.matrixWorld), matrix: arr(this.matrix), modelViewMatrix: arr(this.modelViewMatrix), normalMatrix: Array.from(this.normalMatrix.elements),
          frustumCulled: this.frustumCulled, renderOrder: this.renderOrder, weights: w, weightsCount: (this.morphTargetInfluences || []).length }; } catch (e) { note(e); }
      try { d.camera = { type: camera.type, isArrayCamera: Boolean(camera.isArrayCamera), projectionMatrix: arr(camera.projectionMatrix), projectionMatrixInverse: arr(camera.projectionMatrixInverse), matrixWorld: arr(camera.matrixWorld), matrixWorldInverse: arr(camera.matrixWorldInverse),
          near: camera.near, far: camera.far, fov: camera.fov, aspect: camera.aspect, zoom: camera.zoom, view: camera.view ? JSON.parse(JSON.stringify(camera.view)) : null }; } catch (e) { note(e); }
      try { const at = {}; for (const [n, a] of Object.entries(geometry.attributes)) at[n] = { count: a.count, itemSize: a.itemSize, normalized: Boolean(a.normalized), array: a.array ? a.array.constructor.name : null, interleaved: Boolean(a.isInterleavedBufferAttribute) };
        const ma = {}; for (const [n, list] of Object.entries(geometry.morphAttributes || {})) ma[n] = list.length;
        d.geometry = { isTheHeads: geometry === this.geometry, uuid: geometry.uuid, name: geometry.name, attributes: at, index: geometry.index ? { count: geometry.index.count, array: geometry.index.array.constructor.name } : null,
          drawRange: { start: geometry.drawRange.start, count: fin(geometry.drawRange.count) }, groups: geometry.groups.length, group: group ? { start: group.start, count: fin(group.count), materialIndex: group.materialIndex } : null,
          morphTargetsRelative: geometry.morphTargetsRelative, morphAttributes: ma }; } catch (e) { note(e); }
      try { d.material = { type: material.type, name: material.name, isTheHeads: material === this.material, side: material.side, ownOnBeforeCompile: own(material, "onBeforeCompile"), onBeforeCompileLength: String(material.onBeforeCompile).length,
          defines: material.defines ? Object.keys(material.defines) : null, displacementMap: Boolean(material.displacementMap), displacementScale: material.displacementScale, displacementBias: material.displacementBias,
          polygonOffset: material.polygonOffset, polygonOffsetFactor: material.polygonOffsetFactor, polygonOffsetUnits: material.polygonOffsetUnits, wireframe: material.wireframe, flatShading: material.flatShading, depthFunc: material.depthFunc }; } catch (e) { note(e); }
      try { d.skeleton = this.skeleton ? { bones: this.skeleton.bones.map((b) => ({ name: b.name, matrixWorld: arr(b.matrixWorld) })), boneInverses: this.skeleton.boneInverses.map(arr), bindMatrix: arr(this.bindMatrix), bindMatrixInverse: arr(this.bindMatrixInverse), bindMode: this.bindMode } : null; } catch (e) { note(e); }
      try { d.gl = { viewport: Array.from(P(G.VIEWPORT)), scissorTest: G.isEnabled(G.SCISSOR_TEST), scissorBox: Array.from(P(G.SCISSOR_BOX)), depthRange: Array.from(P(G.DEPTH_RANGE)), depthFunc: P(G.DEPTH_FUNC), depthMask: P(G.DEPTH_WRITEMASK), depthTest: G.isEnabled(G.DEPTH_TEST),
          polygonOffsetFill: G.isEnabled(G.POLYGON_OFFSET_FILL), polygonOffsetFactor: P(G.POLYGON_OFFSET_FACTOR), polygonOffsetUnits: P(G.POLYGON_OFFSET_UNITS), cullFace: G.isEnabled(G.CULL_FACE), cullFaceMode: P(G.CULL_FACE_MODE), frontFace: P(G.FRONT_FACE),
          aBufferIsBound: Boolean(P(G.DRAW_FRAMEBUFFER_BINDING)) }; } catch (e) { note(e); }
      try { const prog = P(G.CURRENT_PROGRAM), u = []; d.aProgramIsCurrent = Boolean(prog);
        if (prog) { for (const s of G.getAttachedShaders(prog) || []) if (G.getShaderParameter(s, G.SHADER_TYPE) === G.VERTEX_SHADER) { const text = G.getShaderSource(s) || ""; d.vertexShader = { length: text.length, source: text }; }
          const n = G.getProgramParameter(prog, G.ACTIVE_UNIFORMS); d.uniformsActive = n;
          for (let j = 0; j < n && u.length < 900; j += 1) { const a = G.getActiveUniform(prog, j); if (!a) continue; const many = /\[0\]$/.test(a.name), stem = a.name.replace(/\[0\]$/, "");
            for (let e = 0; e < Math.min(a.size, 128); e += 1) { const nm = many ? `${stem}[${e}]` : a.name, loc = G.getUniformLocation(prog, nm); if (!loc) continue; const v = G.getUniform(prog, loc);
              u.push({ name: nm, type: a.type, value: v !== null && typeof v === "object" && v.length !== undefined ? Array.from(v) : (typeof v === "number" || typeof v === "boolean" ? v : String(v)) }); } }
          d.uniforms = u; } } catch (e) { note(e); } };
    let url = null; try { window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); }
    finally { if (old.hb) head.onBeforeRender = old.b; else delete head.onBeforeRender; if (old.ha) head.onAfterRender = old.a; else delete head.onAfterRender; }
    out.theHooksAreBack = own(head, "onBeforeRender") === old.hb && head.onBeforeRender === old.b && own(head, "onAfterRender") === old.ha && head.onAfterRender === old.a;
    // ---- after the still: the arrays of the geometry the head was drawn with (read through the attributes' own getters) ----
    const arrays = {}; let bytes = 0;
    const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
    const f32 = (a) => { const f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i += 1) { f[3 * i] = a.getX(i); f[3 * i + 1] = a.getY(i); f[3 * i + 2] = a.getZ(i); } return f; };
    const put = (name, typed, keep) => { const u8 = new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength), r = { type: typed.constructor.name, length: typed.length, bytes: u8.length };
      if (keep && bytes + u8.length <= 7000000) { r.base64 = b64(u8); bytes += u8.length; } arrays[name] = r; };
    try { const g = kept || head.geometry; out.arraysAreOfTheGeometryDrawn = Boolean(kept); put("position", f32(g.attributes.position), true); if (g.index) put("index", g.index.array, true);
      const mp = (g.morphAttributes && g.morphAttributes.position) || [], names = Object.entries(head.morphTargetDictionary || {});
      for (let j = 0; j < mp.length; j += 1) { const nm = (names.find(([, i]) => i === j) || [`#${j}`])[0]; put(`shape ${nm}`, f32(mp[j]), Math.abs(head.morphTargetInfluences[j]) > 1e-9); }
    } catch (e) { note(e); }
    return { url, out, arrays }; }, { eye, aim: rec.setup.aim, fov });'''
CALL = r'''    const th = Date.now(), hw = await withwhat(C.eye, C.fov).catch((e) => ({ url: null, out: { error: `the with still's ask failed: ${String(e && e.stack ? e.stack : e).slice(0, 600)}` }, arrays: {} })), hs = hw.url ? pngOf(hw.url) : Buffer.alloc(0); if (hw.url) writeFileSync(`${base}.with.png`, hs);
    (hw.out.draws || []).forEach((d, j) => { if (d.vertexShader && typeof d.vertexShader.source === "string") { const file = `${base}.with.draw${j}.vert.glsl`, text = d.vertexShader.source; writeFileSync(file, text); d.vertexShader = { length: text.length, sha256: sha256(Buffer.from(text, "utf8")), file }; } });
    const ha = hw.arrays || {}; writeFileSync(`${base}.with.arrays.json`, JSON.stringify(ha) + "\n");
    const withRead = { seconds: (Date.now() - th) / 1000, file: hw.url ? `${base}.with.png` : null, sha256: hw.url ? sha256(hs) : null, theSameBytesAsThePlain: hw.url ? sha256(hs) === ps : null, out: hw.out, arraysFile: `${base}.with.arrays.json`,
      arrays: Object.fromEntries(Object.entries(ha).map(([n, a]) => [n, { type: a.type, length: a.length, bytes: a.bytes, kept: typeof a.base64 === "string", sha256: typeof a.base64 === "string" ? sha256(Buffer.from(a.base64, "base64")) : null }])) };
    console.log(`[${el()} s] the with still: ${withRead.seconds.toFixed(1)} s; its bytes are the plain's: ${withRead.theSameBytesAsThePlain}; draws of the head read ${(hw.out.draws || []).length}, more ${hw.out.more}; counted ${JSON.stringify((hw.out.draws || []).map((d) => d.counted))}; arrays ${Object.keys(ha).length}, kept ${Object.values(withRead.arrays).filter((a) => a.kept).length}; the hooks back ${hw.out.theHooksAreBack}; errors ${JSON.stringify(hw.out.errors || hw.out.error || [])}`);'''
HEAD = '''// hdraw_b6921.mjs (B6921 (1); WORDS_b6921.md pushed first): wdraw_b6907.mjs, its lines as they stood, written by mk_hdraw_b6921.py, with these alone:
//   A.   one function more, `withwhat`, and ONE more still at the cell (the with still), taken after the watch still and before the still after.
//        In it the head alone carries a hook before and after its draw; at the hook after, what the page draws the head with is read and
//        nothing is set. After the still the arrays of the geometry drawn are handed out and written beside the stills.
//   B.   the print's cell holds `withRead` beside `watchRead`. No paint, no list changed, no src line, no file of the head.
// The words of wdraw_b6907.mjs follow as they stood:'''
assert L[0].startswith("#!"); iP = at("  const PLAN = ["); iB = at("const back = pngOf(await still(C.eye, C.fov, 0));"); iR = at("depthRead, watchRead, outs, back:"); assert iP < iB <= iR + 1
N = list(L); N[iR] = N[iR].replace("depthRead, watchRead, outs, back:", "depthRead, watchRead, withRead, outs, back:")
N = N[:1] + HEAD.split("\n") + N[1:iP] + WITH.split("\n") + N[iP:iB] + CALL.split("\n") + N[iB:]
new = "\n".join(N); open(os.path.join(here, "hdraw_b6921.mjs"), "w", encoding="utf-8").write(new)
old = set(L); taken = sum(1 for l in N if l in old); print(f"mk_hdraw_b6921.py | hdraw_b6921.mjs written: {len(N)} lines ({len(L)} in wdraw_b6907.mjs); lines that stand in the old drawer as they are: {taken}; sha256 begins {hashlib.sha256(new.encode()).hexdigest()[:16]}")
# ---- the chain ----
FORECAST = 256; BOUND = 320
c = open(os.path.join(OLD, "chain_b6907.sh"), encoding="utf-8").read()
def swap(text, a, b, n=None):
    k = text.count(a); assert k >= 1 and (n is None or k == n), (a, k); return text.replace(a, b)
c = swap(c, "chain_b6889.sh, its lines as they stood, written by mk_wdraw_b6907.py, changed by content", "chain_b6907.sh, its lines as they stood, written by mk_hdraw_b6921.py, changed by content", 1)
c = swap(c, "draw of a thing under the head's root): wdraw_b6907.mjs, 4 stills", "draw of a thing under the head's root) and ONE still more, the with still (what the page draws the head with, read\n#        at the head's own draw, nothing set): wdraw_b6907.mjs, 5 stills", 1)
c = swap(c, "B6907 (2); WORDS_b6907.md step 3 pushed first", "B6921 (1); WORDS_b6921.md pushed first", 1)
c = swap(c, "wdraw_b6907.mjs", "hdraw_b6921.mjs"); c = swap(c, "b6907", "b6921"); c = swap(c, "B6907 (2)", "B6921 (1)")
c = swap(c, "BOUND=327", f"BOUND={BOUND}", 1); c = swap(c, "Forecast 262 s; ended from outside at 327 s", f"Forecast {FORECAST} s; ended from outside at {BOUND} s", 1)
c = swap(c, "pipeline/mouth/trials/b6921 pipeline/mouth/trials/b6889", "pipeline/mouth/trials/b6921 pipeline/mouth/trials/b6907 pipeline/mouth/trials/b6889", 1)
open(os.path.join(here, "chain_b6921.sh"), "w", encoding="utf-8").write(c)
print(f"mk_hdraw_b6921.py | chain_b6921.sh written: {c.count(chr(10))} lines; forecast {FORECAST} s, bound {BOUND} s; sha256 begins {hashlib.sha256(c.encode()).hexdigest()[:16]}")
