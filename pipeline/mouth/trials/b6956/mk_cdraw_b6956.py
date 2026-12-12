#!/usr/bin/env python3
# mk_cdraw_b6956.py (B6956 (3); WORDS_b6956.md pushed first): a maker. It writes cdraw_b6956.mjs and chain_b6956.sh beside itself from
# b6936's pushed drawer and chain, BY CONTENT: every line of the old tools is taken from the pushed file by an asserted marker; the new lines
# are the ones written here. It starts no page and reads no number. Pushed before it runs; what it writes is pushed before any stage.
# What the new drawer does more than gdraw_b6936.mjs: ONE more still at the cell (the corner still), after the gpu still and before the still
# after. In it the head alone carries a hook after its draw. At that hook, with the head's program and point lists still current: the GPU's
# own face list is READ BACK (the element buffer of the current point lists, getBufferSubData), and gl_Position of every point is TAKEN with
# the head's own vertex text: a program of the read's own (the head's vertex text as the GL holds it, a fragment text that colours nothing,
# the attributes at the head's program's places, the uniforms copied from the head's program), ONE draw of the points by point number with
# RASTERIZER_DISCARD on, the results taken into a buffer of the read's own. No px of any buffer is filled, no buffer and no texture of the
# page is written, nothing of the scene is set. NOT READ: gl_VertexID in the page's own draw by the face list.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); OLD = os.path.join(here, "..", "b6936")
src = open(os.path.join(OLD, "gdraw_b6936.mjs"), encoding="utf-8").read(); L = src.split("\n")
def at(marker):
    hit = [i for i, l in enumerate(L) if marker in l]; assert len(hit) == 1, (marker, len(hit)); return hit[0]
COR = r'''  // ---- B6956 (3): the GPU's own face list read back, and gl_Position of every point taken with the head's own vertex text; nothing of the scene is set ----
  const cornerread = (eye, fov) => page.evaluate(({ eye, aim, fov }) => { const k = window.__b6374, head = k.head, out = { draws: 0, more: 0, errors: [] };
    for (const o of Object.values(k.over)) { o.visible = false; o.morphTargetInfluences = head.morphTargetInfluences; }
    const own = (o, n) => Object.prototype.hasOwnProperty.call(o, n), old = { ha: own(head, "onAfterRender"), a: head.onAfterRender };
    const note = (e) => { if (out.errors.length < 12) out.errors.push(String(e && e.stack ? e.stack : e).slice(0, 300)); };
    const same = (a, b) => a === b || (a !== null && b !== null && typeof a === "object" && typeof b === "object" && a.length !== undefined && a.length === b.length && Array.prototype.every.call(a, (v, i) => v === b[i]));
    let kept = null, faceU8 = null, corners = null;
    head.onAfterRender = function (renderer, scene, camera, geometry) { if (old.a) old.a.apply(this, arguments); out.draws += 1; if (out.draws > 1) { out.more += 1; return; } kept = geometry;
      const t0 = performance.now(); let G = null; try { G = renderer.getContext(); } catch (e) { note(e); return; } const P = (n) => G.getParameter(n);
      const KEYS = [["readFramebuffer", G.READ_FRAMEBUFFER_BINDING], ["drawFramebuffer", G.DRAW_FRAMEBUFFER_BINDING], ["renderbuffer", G.RENDERBUFFER_BINDING], ["program", G.CURRENT_PROGRAM], ["vertexArray", G.VERTEX_ARRAY_BINDING], ["arrayBuffer", G.ARRAY_BUFFER_BINDING],
        ["elementBuffer", G.ELEMENT_ARRAY_BUFFER_BINDING], ["takeBuffer", G.TRANSFORM_FEEDBACK_BUFFER_BINDING], ["takeObject", G.TRANSFORM_FEEDBACK_BINDING], ["takeActive", G.TRANSFORM_FEEDBACK_ACTIVE], ["activeTexture", G.ACTIVE_TEXTURE], ["texture2D", G.TEXTURE_BINDING_2D],
        ["texture2DArray", G.TEXTURE_BINDING_2D_ARRAY], ["pixelPackBuffer", G.PIXEL_PACK_BUFFER_BINDING], ["viewport", G.VIEWPORT], ["scissorBox", G.SCISSOR_BOX], ["colorMask", G.COLOR_WRITEMASK], ["depthMask", G.DEPTH_WRITEMASK], ["depthFunc", G.DEPTH_FUNC]];
      const CAPS = ["RASTERIZER_DISCARD", "DEPTH_TEST", "CULL_FACE", "BLEND", "SCISSOR_TEST"];
      const snap = () => { const s = {}; for (const [n, e] of KEYS) s[n] = P(e); for (const c of CAPS) s[c] = G.isEnabled(G[c]); return s; }; let S = null, p2 = null, vs = null, fs = null, tfb = null;
      try { S = snap(); const prog = S.program; out.aProgramIsCurrent = Boolean(prog); const n = geometry.attributes.position.count;
        // the face list: the element buffer the current point lists name, as the GL holds it; no binding is changed
        out.face = { aBufferIsNamed: Boolean(S.elementBuffer) };
        if (S.elementBuffer) { const size = G.getBufferParameter(G.ELEMENT_ARRAY_BUFFER, G.BUFFER_SIZE); out.face.bufferBytes = size; out.face.usage = G.getBufferParameter(G.ELEMENT_ARRAY_BUFFER, G.BUFFER_USAGE);
          const u8 = new Uint8Array(size); G.getBufferSubData(G.ELEMENT_ARRAY_BUFFER, 0, u8); faceU8 = u8; }
        out.errorAfterTheFaceList = G.getError();
        // the corners: a program of the read's own from the head's own vertex text
        let text = null; for (const s of G.getAttachedShaders(prog) || []) if (G.getShaderParameter(s, G.SHADER_TYPE) === G.VERTEX_SHADER) text = G.getShaderSource(s);
        const T = out.take = { points: n, vertexTextLength: text ? text.length : null, takeObjectWasNone: S.takeObject === null, takeWasActive: S.takeActive };
        if (text && S.takeObject === null && !S.takeActive) {
          vs = G.createShader(G.VERTEX_SHADER); G.shaderSource(vs, text); G.compileShader(vs); T.vertexCompiles = G.getShaderParameter(vs, G.COMPILE_STATUS); if (!T.vertexCompiles) T.vertexLog = String(G.getShaderInfoLog(vs)).slice(0, 400);
          fs = G.createShader(G.FRAGMENT_SHADER); G.shaderSource(fs, "#version 300 es\nprecision highp float;\nout highp vec4 nothing;\nvoid main() { nothing = vec4( 0.0 ); }\n"); G.compileShader(fs); T.fragmentCompiles = G.getShaderParameter(fs, G.COMPILE_STATUS); if (!T.fragmentCompiles) T.fragmentLog = String(G.getShaderInfoLog(fs)).slice(0, 400);
          p2 = G.createProgram(); G.attachShader(p2, vs); G.attachShader(p2, fs); const places = [];
          for (let j = 0, m = G.getProgramParameter(prog, G.ACTIVE_ATTRIBUTES); j < m; j += 1) { const a = G.getActiveAttrib(prog, j); if (!a || a.name.startsWith("gl_")) continue; const loc = G.getAttribLocation(prog, a.name); if (loc >= 0) { G.bindAttribLocation(p2, loc, a.name); places.push([a.name, loc]); } }
          G.transformFeedbackVaryings(p2, ["gl_Position"], G.SEPARATE_ATTRIBS); G.linkProgram(p2); T.links = G.getProgramParameter(p2, G.LINK_STATUS); if (!T.links) T.linkLog = String(G.getProgramInfoLog(p2)).slice(0, 400);
          if (T.links) { T.attributes = places.map(([nm, loc]) => [nm, loc, G.getAttribLocation(p2, nm)]); T.attributesAtOtherPlaces = T.attributes.filter((a) => a[2] >= 0 && a[2] !== a[1]).length;
            const tv = G.getTransformFeedbackVarying(p2, 0); T.taken = tv ? { name: tv.name, type: tv.type, size: tv.size, isVec4: tv.type === G.FLOAT_VEC4 } : null;
            G.useProgram(p2); const nu = G.getProgramParameter(p2, G.ACTIVE_UNIFORMS), notCopied = []; let copied = 0, names = 0;
            for (let j = 0; j < nu; j += 1) { const a = G.getActiveUniform(p2, j); if (!a) continue; names += 1; const many = /\[0\]$/.test(a.name), stem = a.name.replace(/\[0\]$/, "");
              for (let e = 0; e < a.size; e += 1) { const nm = many ? `${stem}[${e}]` : a.name, l2 = G.getUniformLocation(p2, nm), l1 = G.getUniformLocation(prog, nm);
                if (!l2) continue; if (!l1) { if (notCopied.length < 40) notCopied.push([nm, "not in the head's program"]); continue; }
                try { const v = G.getUniform(prog, l1), num = (x) => Array.from(x, Number);
                  switch (a.type) {
                    case G.FLOAT: G.uniform1f(l2, v); break; case G.FLOAT_VEC2: G.uniform2fv(l2, v); break; case G.FLOAT_VEC3: G.uniform3fv(l2, v); break; case G.FLOAT_VEC4: G.uniform4fv(l2, v); break;
                    case G.INT: case G.BOOL: G.uniform1i(l2, Number(v)); break; case G.INT_VEC2: case G.BOOL_VEC2: G.uniform2iv(l2, num(v)); break; case G.INT_VEC3: case G.BOOL_VEC3: G.uniform3iv(l2, num(v)); break; case G.INT_VEC4: case G.BOOL_VEC4: G.uniform4iv(l2, num(v)); break;
                    case G.UNSIGNED_INT: G.uniform1ui(l2, v); break; case G.UNSIGNED_INT_VEC2: G.uniform2uiv(l2, v); break; case G.UNSIGNED_INT_VEC3: G.uniform3uiv(l2, v); break; case G.UNSIGNED_INT_VEC4: G.uniform4uiv(l2, v); break;
                    case G.FLOAT_MAT2: G.uniformMatrix2fv(l2, false, v); break; case G.FLOAT_MAT3: G.uniformMatrix3fv(l2, false, v); break; case G.FLOAT_MAT4: G.uniformMatrix4fv(l2, false, v); break;
                    default: if (typeof v === "number") G.uniform1i(l2, v); else throw new Error(`a type the copy does not know: ${a.type}`); }
                  copied += 1; } catch (e) { if (notCopied.length < 40) notCopied.push([nm, String(e).slice(0, 120)]); } } }
            T.uniforms = { names, copied, notCopied }; T.errorAfterTheCopy = G.getError();
            // the six of the path, read back from the read's own program against the head's
            const path = ["modelViewMatrix", "projectionMatrix", "morphTargetBaseInfluence", "morphTargetsTexture", "morphTargetsTextureSize"]; for (let e = 0; e < (this.morphTargetInfluences || []).length; e += 1) path.push(`morphTargetInfluences[${e}]`);
            const flat = (v) => (v !== null && typeof v === "object" && v.length !== undefined ? Array.from(v) : [v]); let pathSame = 0; const pathOther = [];
            for (const nm of path) { const l2 = G.getUniformLocation(p2, nm), l1 = G.getUniformLocation(prog, nm); if (!l1 || !l2) { if (pathOther.length < 20) pathOther.push([nm, Boolean(l1), Boolean(l2)]); continue; }
              const a = flat(G.getUniform(prog, l1)), b = flat(G.getUniform(p2, l2)); if (a.length === b.length && a.every((v, i) => v === b[i])) pathSame += 1; else if (pathOther.length < 20) pathOther.push([nm, a.slice(0, 4), b.slice(0, 4)]); }
            T.path = { names: path.length, theSame: pathSame, other: pathOther };
            // ONE draw of the points by point number, the filling of faces turned off; gl_Position taken into a buffer of the read's own
            tfb = G.createBuffer(); G.bindBuffer(G.TRANSFORM_FEEDBACK_BUFFER, tfb); G.bufferData(G.TRANSFORM_FEEDBACK_BUFFER, n * 16, G.STATIC_READ); G.bindBufferBase(G.TRANSFORM_FEEDBACK_BUFFER, 0, tfb);
            G.enable(G.RASTERIZER_DISCARD); let began = false;
            try { G.beginTransformFeedback(G.POINTS); began = true; G.drawArrays(G.POINTS, 0, n); } finally { if (began) G.endTransformFeedback(); if (!S.RASTERIZER_DISCARD) G.disable(G.RASTERIZER_DISCARD); }
            T.errorAfterTheDraw = G.getError();
            const f = new Float32Array(n * 4); G.getBufferSubData(G.TRANSFORM_FEEDBACK_BUFFER, 0, f); corners = f; T.errorAfterTheTake = G.getError(); } }
        out.errorAtTheEnd = G.getError();
      } catch (e) { note(e); }
      finally { try { if (S) { if (P(G.TRANSFORM_FEEDBACK_ACTIVE)) G.endTransformFeedback(); if (!S.RASTERIZER_DISCARD) G.disable(G.RASTERIZER_DISCARD);
            G.bindBufferBase(G.TRANSFORM_FEEDBACK_BUFFER, 0, null); G.bindBuffer(G.TRANSFORM_FEEDBACK_BUFFER, S.takeBuffer); G.useProgram(S.program);
            if (tfb) G.deleteBuffer(tfb); if (p2) G.deleteProgram(p2); if (vs) G.deleteShader(vs); if (fs) G.deleteShader(fs);
            const S2 = snap(), differ = Object.keys(S).filter((n) => !same(S[n], S2[n])); out.stateBack = { read: Object.keys(S).length, theSame: Object.keys(S).length - differ.length, differ }; out.errorAfterTheStateWasPutBack = G.getError(); }
        } catch (e) { note(e); } out.milliseconds = Math.round(performance.now() - t0); } };
    let url = null; try { window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); }
    finally { if (old.ha) head.onAfterRender = old.a; else delete head.onAfterRender; }
    out.theHookIsBack = own(head, "onAfterRender") === old.ha && head.onAfterRender === old.a;
    // ---- after the still: the face list against the page's own index array; the corners counted; both handed out ----
    const arrays = {};
    const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
    const put = (name, typed) => { const u8 = new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength); arrays[name] = { type: typed.constructor.name, length: typed.length, bytes: u8.length, base64: b64(u8) }; };
    try { const g = kept || head.geometry; out.theGeometryIsTheOneDrawn = Boolean(kept); const ix = g.index;
      out.geometry = { points: g.attributes.position.count, index: ix ? { count: ix.count, array: ix.array.constructor.name, bytesAnEntry: ix.array.BYTES_PER_ELEMENT, version: ix.version } : null, drawRange: { start: g.drawRange.start, count: Number.isFinite(g.drawRange.count) ? g.drawRange.count : String(g.drawRange.count) }, groups: g.groups.length };
      if (faceU8 && ix) { const w = ix.array, wb = new Uint8Array(w.buffer, w.byteOffset, w.byteLength), per = w.BYTES_PER_ELEMENT, m = Math.min(Math.floor(faceU8.length / per), w.length); let differ = 0, first = null;
        for (let i = 0; i < m; i += 1) { let d = false; for (let b = 0; b < per; b += 1) if (faceU8[i * per + b] !== wb[i * per + b]) d = true; if (d) { differ += 1; if (first === null) first = { entry: i, face: Math.floor(i / 3) }; } }
        out.faceSet = { entriesOfThePage: w.length, entriesOfTheBuffer: faceU8.length / per, set: m, differ, first }; put("index", faceU8); }
      if (corners) { let finite = 0, wOver0 = 0; for (let v = 0; v < corners.length / 4; v += 1) { const a = corners[4 * v], b = corners[4 * v + 1], c = corners[4 * v + 2], d = corners[4 * v + 3]; if (Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c) && Number.isFinite(d)) finite += 1; if (d > 0) wOver0 += 1; }
        out.cornerSet = { taken: corners.length / 4, finite, wOver0, allZero: corners.every((x) => x === 0) }; put("corners", corners); }
    } catch (e) { note(e); }
    return { url, out, arrays }; }, { eye, aim: rec.setup.aim, fov });'''
CALL = r'''    const tc = Date.now(), cw = await cornerread(C.eye, C.fov).catch((e) => ({ url: null, out: { error: `the corner still's ask failed: ${String(e && e.stack ? e.stack : e).slice(0, 600)}` }, arrays: {} })), cs = cw.url ? pngOf(cw.url) : Buffer.alloc(0); if (cw.url) writeFileSync(`${base}.corner.png`, cs);
    const ca = cw.arrays || {}; writeFileSync(`${base}.corner.arrays.json`, JSON.stringify(ca) + "\n");
    const cornerRead = { seconds: (Date.now() - tc) / 1000, file: cw.url ? `${base}.corner.png` : null, sha256: cw.url ? sha256(cs) : null, theSameBytesAsThePlain: cw.url ? sha256(cs) === ps : null, out: cw.out, arraysFile: `${base}.corner.arrays.json`, b6921Print: B6921PRINT.pathname, b6921PrintError: old21Error,
      arrays: Object.fromEntries(Object.entries(ca).map(([n, a]) => { const s = sha256(Buffer.from(a.base64, "base64")), o = old21[n] && old21[n].sha256 ? old21[n].sha256 : null; return [n, { type: a.type, length: a.length, bytes: a.bytes, sha256: s, b6921Sha256: o, theSameAsB6921: o === null ? null : o === s }]; })) };
    { const o = cw.out || {}, fc = o.face || {}, fset = o.faceSet || {}, t = o.take || {}, u = t.uniforms || {}, pt = t.path || {}, cset = o.cornerSet || {}, A = cornerRead.arrays;
      console.log(`[${el()} s] the corner still: ${cornerRead.seconds.toFixed(1)} s (${o.milliseconds} ms in the head's draw); its bytes are the plain's: ${cornerRead.theSameBytesAsThePlain}; draws of the head read ${o.draws}, more ${o.more}; the hook back ${o.theHookIsBack}; the state put back ${JSON.stringify(o.stateBack)}; GL errors ${JSON.stringify([o.errorAfterTheFaceList, t.errorAfterTheCopy, t.errorAfterTheDraw, t.errorAfterTheTake, o.errorAtTheEnd, o.errorAfterTheStateWasPutBack])}; errors ${JSON.stringify(o.errors || o.error || [])}`);
      console.log(`[${el()} s] the face list: ${fc.bufferBytes} bytes; entries other than the page's index array: ${fset.differ} of ${fset.set} (the page's ${fset.entriesOfThePage}, the buffer's ${fset.entriesOfTheBuffer}); sha256 begins ${A.index ? A.index.sha256.slice(0, 16) : null}, b6921's the same: ${A.index ? A.index.theSameAsB6921 : null}`);
      console.log(`[${el()} s] the corners: the read's own program: vertex text compiles ${t.vertexCompiles}, fragment text compiles ${t.fragmentCompiles}, links ${t.links}${t.vertexLog || t.fragmentLog || t.linkLog ? ` (${JSON.stringify([t.vertexLog, t.fragmentLog, t.linkLog])})` : ""}; attributes at other places ${t.attributesAtOtherPlaces}; taken ${JSON.stringify(t.taken)}; uniforms ${u.names} names, copied ${u.copied}, not copied ${JSON.stringify(u.notCopied)}; the path's read back the same ${pt.theSame} of ${pt.names}, other ${JSON.stringify(pt.other)}; corners taken ${cset.taken} of ${t.points}, finite ${cset.finite}, w over 0 ${cset.wOver0}, all zero ${cset.allZero}; sha256 begins ${A.corners ? A.corners.sha256.slice(0, 16) : null}`); }'''
HEAD = '''// cdraw_b6956.mjs (B6956 (3); WORDS_b6956.md pushed first): gdraw_b6936.mjs, its lines as they stood, written by mk_cdraw_b6956.py, with these alone:
//   1".  one function more, `cornerread`, and ONE more still at the cell (the corner still), taken after the gpu still and before the still
//        after. In it the head alone carries a hook after its draw; at that hook the GPU's own face list is READ BACK and gl_Position of
//        every point is TAKEN with the head's own vertex text in a program of the read's own, by ONE draw of the points by point number with
//        RASTERIZER_DISCARD on. What the read sets on the GL and puts back: the current program, RASTERIZER_DISCARD, the buffer bound for
//        the take. It makes and deletes one program, two shaders, one buffer. No px is filled; no buffer, no texture of the page is written.
//   2".  after the still the face list is set against the page's own index array; the face list and the corners are handed out, written
//        beside the stills, and the face list's sha256 set against b6921's pushed print.
//   3".  the print's cell holds `cornerRead` beside `gpuRead`. NOT READ: gl_VertexID in the page's own draw. No paint, no list changed.
// The words of gdraw_b6936.mjs follow as they stood:'''
assert L[0].startswith("#!"); iP = at("  const PLAN = ["); iB = at("const back = pngOf(await still(C.eye, C.fov, 0));"); iR = at("depthRead, watchRead, withRead, gpuRead, outs, back:"); assert iP < iB <= iR + 1
N = list(L); N[iR] = N[iR].replace("depthRead, watchRead, withRead, gpuRead, outs, back:", "depthRead, watchRead, withRead, gpuRead, cornerRead, outs, back:")
N = N[:1] + HEAD.split("\n") + N[1:iP] + COR.split("\n") + N[iP:iB] + CALL.split("\n") + N[iB:]
new = "\n".join(N); open(os.path.join(here, "cdraw_b6956.mjs"), "w", encoding="utf-8").write(new)
old = set(L); taken = sum(1 for l in N if l in old); print(f"mk_cdraw_b6956.py | cdraw_b6956.mjs written: {len(N)} lines ({len(L)} in gdraw_b6936.mjs); lines that stand in the old drawer as they are: {taken}; sha256 begins {hashlib.sha256(new.encode()).hexdigest()[:16]}")
# ---- the chain ----
FORECAST = 261; BOUND = 326
c = open(os.path.join(OLD, "chain_b6936.sh"), encoding="utf-8").read()
def swap(text, a, b, n=None):
    k = text.count(a); assert k >= 1 and (n is None or k == n), (a, k); return text.replace(a, b)
c = swap(c, "chain_b6921.sh, its lines as they stood, written by mk_gdraw_b6936.py, changed by content", "chain_@@OLD@@.sh, its lines as they stood, written by mk_cdraw_b6956.py, changed by content", 1)
c = swap(c, "head's own draw, nothing of the scene set): gdraw_b6936.mjs, 6 stills", "head's own draw, nothing of the scene set) and ONE still more, the corner still (the GPU's own face list read back and gl_Position of\n#        every point taken with the head's own vertex text, no px filled, nothing of the scene set): gdraw_b6936.mjs, 7 stills", 1)
c = swap(c, "B6936 (3); WORDS_b6936.md step 2 pushed first", "B6956 (3); WORDS_b6956.md pushed first", 1)
c = swap(c, "pipeline/mouth/trials/b6936 pipeline/mouth/trials/b6921", "pipeline/mouth/trials/b6956 pipeline/mouth/trials/@@OLD@@ pipeline/mouth/trials/b6921", 1)
c = swap(c, "gdraw_b6936.mjs", "cdraw_b6956.mjs"); c = swap(c, "b6936", "b6956"); c = swap(c, "B6936 (3)", "B6956 (3)"); c = swap(c, "@@OLD@@", "b6936", 2)
c = swap(c, "BOUND=322", f"BOUND={BOUND}", 1); c = swap(c, "Forecast 258 s; ended from outside at 322 s", f"Forecast {FORECAST} s; ended from outside at {BOUND} s", 1)
open(os.path.join(here, "chain_b6956.sh"), "w", encoding="utf-8").write(c)
print(f"mk_cdraw_b6956.py | chain_b6956.sh written: {c.count(chr(10))} lines; forecast {FORECAST} s, bound {BOUND} s; sha256 begins {hashlib.sha256(c.encode()).hexdigest()[:16]}")
