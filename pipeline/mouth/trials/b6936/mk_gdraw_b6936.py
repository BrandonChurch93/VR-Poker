#!/usr/bin/env python3
# mk_gdraw_b6936.py (B6936 (3); WORDS_b6936.md step 2 pushed first): a maker. It writes gdraw_b6936.mjs and chain_b6936.sh beside itself from
# b6921's pushed drawer and chain, BY CONTENT: every line of the old tools is taken from the pushed file by an asserted marker; the new lines
# are the ones written here. It starts no page and reads no number. Pushed before it runs; what it writes is pushed before any stage.
# What the new drawer does more than hdraw_b6921.mjs: ONE more still at the cell (the gpu still), after the with still and before the still
# after. In it the head alone carries a hook after its draw. At that hook, with the head's program and point lists still current, the GPU's
# own copy is READ BACK: the buffer the attribute `position` is fed from (getBufferSubData) and each layer of the texture bound at the unit
# the uniform `morphTargetsTexture` names (a framebuffer of the read's own, readPixels as RGBA floats). After the still each is set, in the
# page, value by value against the arrays of the geometry the head was drawn with. The point buffer's bytes and the x, y, z of the shapes
# whose weight is not 0 are handed out; their sha256 is set against b6921's pushed print. Nothing is drawn by the read, no buffer and no
# texture is written, nothing of the scene is set. NOT READ: the face list on the GPU.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); OLD = os.path.join(here, "..", "b6921")
src = open(os.path.join(OLD, "hdraw_b6921.mjs"), encoding="utf-8").read(); L = src.split("\n")
def at(marker):
    hit = [i for i, l in enumerate(L) if marker in l]; assert len(hit) == 1, (marker, len(hit)); return hit[0]
GPU = r'''  // ---- B6936 (3): the GPU's own point buffer and shapes' texture, read back at the head's own draw; nothing of the scene is set ----
  const gpuread = (eye, fov) => page.evaluate(({ eye, aim, fov }) => { const k = window.__b6374, head = k.head, out = { draws: 0, more: 0, errors: [] };
    for (const o of Object.values(k.over)) { o.visible = false; o.morphTargetInfluences = head.morphTargetInfluences; }
    const own = (o, n) => Object.prototype.hasOwnProperty.call(o, n), old = { ha: own(head, "onAfterRender"), a: head.onAfterRender };
    const note = (e) => { if (out.errors.length < 12) out.errors.push(String(e && e.stack ? e.stack : e).slice(0, 300)); };
    const same = (a, b) => a === b || (a !== null && b !== null && typeof a === "object" && typeof b === "object" && a.length !== undefined && a.length === b.length && Array.prototype.every.call(a, (v, i) => v === b[i]));
    let kept = null, pointU8 = null, layers = null;
    head.onAfterRender = function (renderer, scene, camera, geometry) { if (old.a) old.a.apply(this, arguments); out.draws += 1; if (out.draws > 1) { out.more += 1; return; } kept = geometry;
      const t0 = performance.now(); let G = null; try { G = renderer.getContext(); } catch (e) { note(e); return; } const P = (n) => G.getParameter(n);
      const KEYS = [["readFramebuffer", G.READ_FRAMEBUFFER_BINDING], ["drawFramebuffer", G.DRAW_FRAMEBUFFER_BINDING], ["renderbuffer", G.RENDERBUFFER_BINDING], ["program", G.CURRENT_PROGRAM], ["vertexArray", G.VERTEX_ARRAY_BINDING], ["arrayBuffer", G.ARRAY_BUFFER_BINDING],
        ["activeTexture", G.ACTIVE_TEXTURE], ["texture2D", G.TEXTURE_BINDING_2D], ["texture2DArray", G.TEXTURE_BINDING_2D_ARRAY], ["pixelPackBuffer", G.PIXEL_PACK_BUFFER_BINDING], ["viewport", G.VIEWPORT], ["scissorBox", G.SCISSOR_BOX], ["colorMask", G.COLOR_WRITEMASK],
        ["depthMask", G.DEPTH_WRITEMASK], ["depthFunc", G.DEPTH_FUNC], ["packAlignment", G.PACK_ALIGNMENT], ["packRowLength", G.PACK_ROW_LENGTH], ["packSkipPixels", G.PACK_SKIP_PIXELS], ["packSkipRows", G.PACK_SKIP_ROWS]];
      const snap = () => { const s = {}; for (const [n, e] of KEYS) s[n] = P(e); return s; }; let S = null;
      try { S = snap(); const prog = S.program; out.aProgramIsCurrent = Boolean(prog); out.pack = { alignment: S.packAlignment, rowLength: S.packRowLength, skipPixels: S.packSkipPixels, skipRows: S.packSkipRows };
        out.extension = { name: "EXT_color_buffer_float", listed: (G.getSupportedExtensions() || []).includes("EXT_color_buffer_float"), given: Boolean(G.getExtension("EXT_color_buffer_float")) };
        // the point buffer: the buffer the attribute `position` is fed from, as the GL holds it
        const loc = G.getAttribLocation(prog, "position"), A = (n) => G.getVertexAttrib(loc, n), buf = loc >= 0 ? A(G.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING) : null;
        out.point = { location: loc, aBufferIsNamed: Boolean(buf) };
        if (loc >= 0) Object.assign(out.point, { enabled: A(G.VERTEX_ATTRIB_ARRAY_ENABLED), size: A(G.VERTEX_ATTRIB_ARRAY_SIZE), type: A(G.VERTEX_ATTRIB_ARRAY_TYPE), typeIsFLOAT: A(G.VERTEX_ATTRIB_ARRAY_TYPE) === G.FLOAT, normalized: A(G.VERTEX_ATTRIB_ARRAY_NORMALIZED),
          stride: A(G.VERTEX_ATTRIB_ARRAY_STRIDE), offset: G.getVertexAttribOffset(loc, G.VERTEX_ATTRIB_ARRAY_POINTER), divisor: A(G.VERTEX_ATTRIB_ARRAY_DIVISOR), integer: A(G.VERTEX_ATTRIB_ARRAY_INTEGER) });
        if (buf) { G.bindBuffer(G.ARRAY_BUFFER, buf); try { const size = G.getBufferParameter(G.ARRAY_BUFFER, G.BUFFER_SIZE); out.point.bufferBytes = size; out.point.usage = G.getBufferParameter(G.ARRAY_BUFFER, G.BUFFER_USAGE);
            const u8 = new Uint8Array(size); G.getBufferSubData(G.ARRAY_BUFFER, 0, u8); pointU8 = u8; } finally { G.bindBuffer(G.ARRAY_BUFFER, S.arrayBuffer); } }
        // the shapes' texture: the one bound at the unit the uniform names; each layer on a framebuffer of the read's own, read as RGBA floats
        const ul = G.getUniformLocation(prog, "morphTargetsTexture"), us = G.getUniformLocation(prog, "morphTargetsTextureSize");
        const unit = ul ? G.getUniform(prog, ul) : null, size = us ? Array.from(G.getUniform(prog, us)) : null, count = (this.morphTargetInfluences || []).length;
        out.texture = { unit, size, layersAsked: count, layersRead: 0, notComplete: [], aTextureIsBound: false };
        if (unit !== null && size && size[0] > 0 && size[1] > 0) { let tex = null; G.activeTexture(G.TEXTURE0 + unit); try { tex = P(G.TEXTURE_BINDING_2D_ARRAY); } finally { G.activeTexture(S.activeTexture); }
          out.texture.aTextureIsBound = Boolean(tex);
          if (tex) { if (S.pixelPackBuffer) G.bindBuffer(G.PIXEL_PACK_BUFFER, null); const fb = G.createFramebuffer(); G.bindFramebuffer(G.READ_FRAMEBUFFER, fb); const got = [];
            try { for (let j = 0; j < count; j += 1) { G.framebufferTextureLayer(G.READ_FRAMEBUFFER, G.COLOR_ATTACHMENT0, tex, 0, j); const st = G.checkFramebufferStatus(G.READ_FRAMEBUFFER);
                if (st !== G.FRAMEBUFFER_COMPLETE) { if (out.texture.notComplete.length < 8) out.texture.notComplete.push([j, st]); got.push(null); continue; }
                const f = new Float32Array(size[0] * size[1] * 4); G.readPixels(0, 0, size[0], size[1], G.RGBA, G.FLOAT, f); got.push(f); out.texture.layersRead += 1; } layers = got; }
            finally { G.bindFramebuffer(G.READ_FRAMEBUFFER, S.readFramebuffer); G.deleteFramebuffer(fb); if (S.pixelPackBuffer) G.bindBuffer(G.PIXEL_PACK_BUFFER, S.pixelPackBuffer); } } }
        out.errorAtTheEnd = G.getError();
      } catch (e) { note(e); }
      finally { try { if (S) { G.bindFramebuffer(G.READ_FRAMEBUFFER, S.readFramebuffer); G.bindBuffer(G.ARRAY_BUFFER, S.arrayBuffer); G.activeTexture(S.activeTexture); G.bindBuffer(G.PIXEL_PACK_BUFFER, S.pixelPackBuffer);
            const S2 = snap(), differ = Object.keys(S).filter((n) => !same(S[n], S2[n])); out.stateBack = { read: Object.keys(S).length, theSame: Object.keys(S).length - differ.length, differ }; out.errorAfterTheStateWasPutBack = G.getError(); }
        } catch (e) { note(e); } out.milliseconds = Math.round(performance.now() - t0); } };
    let url = null; try { window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); }
    finally { if (old.ha) head.onAfterRender = old.a; else delete head.onAfterRender; }
    out.theHookIsBack = own(head, "onAfterRender") === old.ha && head.onAfterRender === old.a;
    // ---- after the still: the GPU's values set, value by value (by their bits), against the arrays of the geometry the head was drawn with ----
    const arrays = {};
    const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
    const f32 = (a) => { const f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i += 1) { f[3 * i] = a.getX(i); f[3 * i + 1] = a.getY(i); f[3 * i + 2] = a.getZ(i); } return f; };
    const bits = (f) => new Uint32Array(f.buffer, f.byteOffset, f.length);
    const put = (name, typed) => { const u8 = new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength); arrays[name] = { type: typed.constructor.name, length: typed.length, bytes: u8.length, base64: b64(u8) }; };
    try { const g = kept || head.geometry; out.theGeometryIsTheOneDrawn = Boolean(kept); const pa = g.attributes.position, n = pa.count;
      out.geometry = { points: n, positionArray: pa.array ? pa.array.constructor.name : null, positionVersion: pa.version, shapes: ((g.morphAttributes && g.morphAttributes.position) || []).length, morphTargetsRelative: g.morphTargetsRelative };
      if (pointU8) { const want = f32(pa), wb = bits(want), whole = pointU8.byteLength - (pointU8.byteLength % 4), have = new Float32Array(pointU8.buffer, pointU8.byteOffset, whole / 4), hb = bits(have), m = Math.min(want.length, have.length);
        let differ = 0, first = null, greatest = 0; for (let i = 0; i < m; i += 1) if (wb[i] !== hb[i]) { differ += 1; if (first === null) first = { value: i, point: Math.floor(i / 3), theGpus: have[i], theGeometrys: want[i] }; const d = Math.abs(have[i] - want[i]); if (d > greatest) greatest = d; }
        out.pointSet = { valuesOfTheGeometry: want.length, valuesOfTheBuffer: have.length, set: m, differ, first, greatest }; put("position", pointU8); }
      const mp = (g.morphAttributes && g.morphAttributes.position) || [], names = Object.entries(head.morphTargetDictionary || {}), rows = []; let set = 0, differ = 0, wNot0 = 0, greatest = 0, first = null, handed = 0;
      if (layers) for (let j = 0; j < mp.length; j += 1) { const nm = (names.find(([, i]) => i === j) || [`#${j}`])[0], weight = head.morphTargetInfluences[j], f = layers[j]; if (!f) { rows.push({ j, name: nm, weight, read: false }); continue; }
        const want = f32(mp[j]), have = new Float32Array(3 * n); let w0 = 0; for (let v = 0; v < n; v += 1) { have[3 * v] = f[4 * v]; have[3 * v + 1] = f[4 * v + 1]; have[3 * v + 2] = f[4 * v + 2]; if (f[4 * v + 3] !== 0) w0 += 1; }
        const wb = bits(want), hb = bits(have); let d = 0, gr = 0; for (let i = 0; i < want.length; i += 1) if (wb[i] !== hb[i]) { d += 1; if (first === null) first = { layer: j, name: nm, value: i, point: Math.floor(i / 3), theGpus: have[i], theGeometrys: want[i] }; const q = Math.abs(have[i] - want[i]); if (q > gr) gr = q; }
        set += want.length; differ += d; wNot0 += w0; if (gr > greatest) greatest = gr; const keep = Math.abs(weight) > 1e-9; if (keep) { put(`shape ${nm}`, have); handed += 1; }
        rows.push({ j, name: nm, weight, read: true, values: want.length, differ: d, wNot0: w0, greatest: gr, handedOut: keep }); }
      out.shapesSet = { layersOfTheGeometry: mp.length, layersRead: layers ? layers.filter(Boolean).length : 0, set, differ, wNot0, greatest, first, handedOut: handed, rows };
    } catch (e) { note(e); }
    return { url, out, arrays }; }, { eye, aim: rec.setup.aim, fov });'''
CALL = r'''    const tg = Date.now(), gw = await gpuread(C.eye, C.fov).catch((e) => ({ url: null, out: { error: `the gpu still's ask failed: ${String(e && e.stack ? e.stack : e).slice(0, 600)}` }, arrays: {} })), gs = gw.url ? pngOf(gw.url) : Buffer.alloc(0); if (gw.url) writeFileSync(`${base}.gpu.png`, gs);
    const ga = gw.arrays || {}; writeFileSync(`${base}.gpu.arrays.json`, JSON.stringify(ga) + "\n");
    const B6921PRINT = new URL("../b6921/out/print.json", import.meta.url); let old21 = {}, old21Error = null; try { old21 = JSON.parse(readFileSync(B6921PRINT, "utf8")).w6[0].withRead.arrays; } catch (e) { old21Error = String(e).slice(0, 300); }
    const gpuRead = { seconds: (Date.now() - tg) / 1000, file: gw.url ? `${base}.gpu.png` : null, sha256: gw.url ? sha256(gs) : null, theSameBytesAsThePlain: gw.url ? sha256(gs) === ps : null, out: gw.out, arraysFile: `${base}.gpu.arrays.json`, b6921Print: B6921PRINT.pathname, b6921PrintError: old21Error,
      arrays: Object.fromEntries(Object.entries(ga).map(([n, a]) => { const s = sha256(Buffer.from(a.base64, "base64")), o = old21[n] && old21[n].sha256 ? old21[n].sha256 : null; return [n, { type: a.type, length: a.length, bytes: a.bytes, sha256: s, b6921Sha256: o, theSameAsB6921: o === null ? null : o === s }]; })) };
    { const o = gw.out || {}, p = o.point || {}, ps2 = o.pointSet || {}, t = o.texture || {}, ss = o.shapesSet || {}, A = gpuRead.arrays, sh = Object.entries(A).filter(([n]) => n.startsWith("shape "));
      console.log(`[${el()} s] the gpu still: ${gpuRead.seconds.toFixed(1)} s (${o.milliseconds} ms in the head's draw); its bytes are the plain's: ${gpuRead.theSameBytesAsThePlain}; draws of the head read ${o.draws}, more ${o.more}; the hook back ${o.theHookIsBack}; the state put back ${JSON.stringify(o.stateBack)}; GL errors ${JSON.stringify([o.errorAtTheEnd, o.errorAfterTheStateWasPutBack])}; errors ${JSON.stringify(o.errors || o.error || [])}`);
      console.log(`[${el()} s] the point buffer: location ${p.location}, size ${p.size}, FLOAT ${p.typeIsFLOAT}, normalized ${p.normalized}, stride ${p.stride}, offset ${p.offset}; ${p.bufferBytes} bytes; values other than the geometry's: ${ps2.differ} of ${ps2.set} (the geometry's ${ps2.valuesOfTheGeometry}, the buffer's ${ps2.valuesOfTheBuffer}); sha256 begins ${A.position ? A.position.sha256.slice(0, 16) : null}, b6921's the same: ${A.position ? A.position.theSameAsB6921 : null}`);
      console.log(`[${el()} s] the shapes' texture: unit ${t.unit}, size ${JSON.stringify(t.size)}, bound ${t.aTextureIsBound}; the extension given ${o.extension ? o.extension.given : null}; layers read ${t.layersRead} of ${t.layersAsked}; x, y, z other than the shapes' arrays: ${ss.differ} of ${ss.set}; w not 0: ${ss.wNot0}; shapes whose weight is not 0 handed out ${sh.length}, sha256 as b6921's print ${sh.filter(([, a]) => a.theSameAsB6921 === true).length} of ${sh.length}`); }'''
HEAD = '''// gdraw_b6936.mjs (B6936 (3); WORDS_b6936.md step 2 pushed first): hdraw_b6921.mjs, its lines as they stood, written by mk_gdraw_b6936.py, with these alone:
//   1'.  one function more, `gpuread`, and ONE more still at the cell (the gpu still), taken after the with still and before the still after.
//        In it the head alone carries a hook after its draw; at that hook the GPU's own point buffer (the buffer the attribute `position`
//        is fed from) and each layer of the shapes' texture (the unit the uniform `morphTargetsTexture` names) are READ BACK. What the read
//        sets on the GL and puts back: the read framebuffer, the array buffer binding, the active texture unit, the pixel pack buffer
//        binding; it asks for EXT_color_buffer_float by name. It draws nothing, writes no buffer and no texture, sets nothing of the scene.
//   2'.  after the still the values are set by their bits against the arrays of the geometry drawn; the point buffer's bytes and the x, y, z
//        of the shapes whose weight is not 0 are handed out, written beside the stills, and their sha256 set against b6921's pushed print.
//   3'.  the print's cell holds `gpuRead` beside `withRead`. NOT READ: the face list on the GPU. No paint, no list changed, no src line.
// The words of hdraw_b6921.mjs follow as they stood:'''
assert L[0].startswith("#!"); iP = at("  const PLAN = ["); iB = at("const back = pngOf(await still(C.eye, C.fov, 0));"); iR = at("depthRead, watchRead, withRead, outs, back:"); assert iP < iB <= iR + 1
N = list(L); N[iR] = N[iR].replace("depthRead, watchRead, withRead, outs, back:", "depthRead, watchRead, withRead, gpuRead, outs, back:")
N = N[:1] + HEAD.split("\n") + N[1:iP] + GPU.split("\n") + N[iP:iB] + CALL.split("\n") + N[iB:]
new = "\n".join(N); open(os.path.join(here, "gdraw_b6936.mjs"), "w", encoding="utf-8").write(new)
old = set(L); taken = sum(1 for l in N if l in old); print(f"mk_gdraw_b6936.py | gdraw_b6936.mjs written: {len(N)} lines ({len(L)} in hdraw_b6921.mjs); lines that stand in the old drawer as they are: {taken}; sha256 begins {hashlib.sha256(new.encode()).hexdigest()[:16]}")
# ---- the chain ----
FORECAST = 258; BOUND = 322
c = open(os.path.join(OLD, "chain_b6921.sh"), encoding="utf-8").read()
def swap(text, a, b, n=None):
    k = text.count(a); assert k >= 1 and (n is None or k == n), (a, k); return text.replace(a, b)
c = swap(c, "chain_b6921.sh, its lines as they stood, written by mk_hdraw_b6921.py, changed by content", "chain_@@OLD@@.sh, its lines as they stood, written by mk_gdraw_b6936.py, changed by content", 1)
c = swap(c, "at the head's own draw, nothing set): hdraw_b6921.mjs, 5 stills", "at the head's own draw, nothing set) and ONE still more, the gpu still (the GPU's own point buffer and shapes' texture read back at the\n#        head's own draw, nothing of the scene set): hdraw_b6921.mjs, 6 stills", 1)
c = swap(c, "B6921 (1); WORDS_b6921.md pushed first", "B6936 (3); WORDS_b6936.md step 2 pushed first", 1)
c = swap(c, "pipeline/mouth/trials/b6921 pipeline/mouth/trials/b6907", "pipeline/mouth/trials/b6936 pipeline/mouth/trials/@@OLD@@ pipeline/mouth/trials/b6907", 1)
c = swap(c, "hdraw_b6921.mjs", "gdraw_b6936.mjs"); c = swap(c, "b6921", "b6936"); c = swap(c, "B6921 (1)", "B6936 (3)"); c = swap(c, "@@OLD@@", "b6921", 2)
c = swap(c, "BOUND=320", f"BOUND={BOUND}", 1); c = swap(c, "Forecast 256 s; ended from outside at 320 s", f"Forecast {FORECAST} s; ended from outside at {BOUND} s", 1)
open(os.path.join(here, "chain_b6936.sh"), "w", encoding="utf-8").write(c)
print(f"mk_gdraw_b6936.py | chain_b6936.sh written: {c.count(chr(10))} lines; forecast {FORECAST} s, bound {BOUND} s; sha256 begins {hashlib.sha256(c.encode()).hexdigest()[:16]}")
