#!/usr/bin/env python3
# mk_edraw_b6984.py (B6984 (1); WORDS_C5_b6984.md pushed first): a maker. It writes edraw_b6984.mjs and chain_b6984.sh beside itself from
# b6956's pushed drawer and chain, BY CONTENT: every old line is taken from the pushed file; the new lines are the ones written here, set
# in at asserted markers. It starts no page and reads no number. Pushed before it runs; what it writes is pushed before any stage.
# What the new drawer does more than cdraw_b6956.mjs: ONE block more in the depth read's hook, after the halving, the depth mask false:
# counts of samples shown by a rect at one depth (whole px, halves, quarters), the quarter where each halved depth falls, and one copy of
# the depth to a one-sample texture of the reader's own, read through a float buffer of the reader's own. No still more.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); OLD = os.path.join(here, "..", "b6956")
src = open(os.path.join(OLD, "cdraw_b6956.mjs"), encoding="utf-8").read(); L = src.split("\n")
def at(lines, marker):
    hit = [i for i, l in enumerate(lines) if marker in l]; assert len(hit) == 1, (marker, len(hit)); return hit[0]
C5 = r'''        // ---- B6984 (1), C5: the stored depth at the nine px a second way, by counts; the depth mask stays false; the reader's own colour buffer alone ----
        try { const c5 = { z: 0.9562, px: list.slice(0, 9), regionsAreX0X1Y0Y1InThePxYUp: null, counts: [], falls: [] }; out.c5 = c5; use(fbM, W, H); G.depthFunc(G.LESS); G.depthMask(false);
          const REG = { whole: [0, 1, 0, 1], left: [0, 0.5, 0, 1], right: [0.5, 1, 0, 1], lower: [0, 1, 0, 0.5], upper: [0, 1, 0.5, 1], lowerLeft: [0, 0.5, 0, 0.5], lowerRight: [0.5, 1, 0, 0.5], upperLeft: [0, 0.5, 0.5, 1], upperRight: [0.5, 1, 0.5, 1] }; c5.regionsAreX0X1Y0Y1InThePxYUp = REG;
          const cnt = (X, Y, r, z, test) => { const b = [X, Y, 1, 1]; if (test) G.enable(G.DEPTH_TEST); else G.disable(G.DEPTH_TEST); wipe(b); draw(poly([[X + r[0], Y + r[2]], [X + r[1], Y + r[2]], [X + r[1], Y + r[3]], [X + r[0], Y + r[3]]], z), 1); const v = read(fbMR, b)[0]; return [Math.round((v * N) / 255), v]; };
          // (a), (b): each region at the one depth, with no test (the cover) and with the test LESS (the samples shown)
          c5.px.forEach((p) => { const row = { px: p, cover: {}, shown: {}, raw: {} }; for (const [name, r] of Object.entries(REG)) { const a = cnt(p[0], p[1], r, c5.z, false), s = cnt(p[0], p[1], r, c5.z, true); row.cover[name] = a[0]; row.shown[name] = s[0]; row.raw[name] = [a[1], s[1]]; } c5.counts.push(row); });
          c5.theMaskWasFalseAfterTheCounts = P(G.DEPTH_WRITEMASK) === false; c5.errorAfterTheCounts = G.getError();
          // (c): for each sample the halving read, each quarter at the halving's lo and at its hi; the quarter that falls by one holds that depth
          const Q = ["lowerLeft", "lowerRight", "upperLeft", "upperRight"];
          c5.px.forEach((p, n) => { by.forEach((s, k) => { const atLo = Q.map((q) => cnt(p[0], p[1], REG[q], s.lo[n], true)[0]), atHi = Q.map((q) => cnt(p[0], p[1], REG[q], s.hi[n], true)[0]); c5.falls.push({ px: p, sample: k, x: s.x, yUp: s.yUp, lo: s.lo[n], hi: s.hi[n], quarters: Q, atLo, atHi }); }); });
          c5.theMaskWasFalseAfterTheFalls = P(G.DEPTH_WRITEMASK) === false; c5.errorAfterTheFalls = G.getError();
          // (d): the depth copied to a one-sample depth texture of the reader's own (a box of 5 by 5 px), read through a float buffer of the reader's own
          try { const B = [X0 - 2, Y0 - 2, 5, 5], tex = G.createTexture(); G.bindTexture(G.TEXTURE_2D, tex); G.texStorage2D(G.TEXTURE_2D, 1, dI.format, W, H);
            G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.NEAREST); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MAG_FILTER, G.NEAREST); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_COMPARE_MODE, G.NONE);
            const fbD = G.createFramebuffer(); G.bindFramebuffer(G.FRAMEBUFFER, fbD); G.framebufferTexture2D(G.FRAMEBUFFER, G.DEPTH_ATTACHMENT, G.TEXTURE_2D, tex, 0); const stD = G.checkFramebufferStatus(G.FRAMEBUFFER);
            c5.copy = { box: B, rowsAreWindowRowsFromTheFoot: true, format: dI.formatName, depthBufferComplete: stD === G.FRAMEBUFFER_COMPLETE }; if (stD !== G.FRAMEBUFFER_COMPLETE) throw new Error(`the copy's depth buffer is not complete: ${stD}`);
            G.bindFramebuffer(G.READ_FRAMEBUFFER, fbM); G.bindFramebuffer(G.DRAW_FRAMEBUFFER, fbD); G.scissor(B[0], B[1], B[2], B[3]);
            G.blitFramebuffer(B[0], B[1], B[0] + B[2], B[1] + B[3], B[0], B[1], B[0] + B[2], B[1] + B[3], G.DEPTH_BUFFER_BIT, G.NEAREST); c5.copy.errorAfterTheCopy = G.getError(); c5.copy.theMaskWasFalseAtTheCopy = P(G.DEPTH_WRITEMASK) === false;
            c5.copy.floatBufferGiven = Boolean(G.getExtension("EXT_color_buffer_float"));
            const rbF = G.createRenderbuffer(); G.bindRenderbuffer(G.RENDERBUFFER, rbF); G.renderbufferStorage(G.RENDERBUFFER, G.RGBA32F, B[2], B[3]); const fbF = G.createFramebuffer(); G.bindFramebuffer(G.FRAMEBUFFER, fbF); G.framebufferRenderbuffer(G.FRAMEBUFFER, G.COLOR_ATTACHMENT0, G.RENDERBUFFER, rbF);
            if (G.checkFramebufferStatus(G.FRAMEBUFFER) !== G.FRAMEBUFFER_COMPLETE) throw new Error("the copy's float buffer is not complete");
            const p2 = G.createProgram(); G.attachShader(p2, sh(G.VERTEX_SHADER, "#version 300 es\nin vec3 p; uniform vec2 s; void main() { gl_Position = vec4(p.x * s.x - 1.0, p.y * s.y - 1.0, 0.0, 1.0); }"));
            G.attachShader(p2, sh(G.FRAGMENT_SHADER, "#version 300 es\nprecision highp float; precision highp sampler2D; uniform sampler2D d; uniform ivec2 at; out vec4 o; void main() { o = vec4(texelFetch(d, ivec2(gl_FragCoord.xy) + at, 0).r, 0.0, 0.0, 1.0); }")); G.bindAttribLocation(p2, 0, "p"); G.linkProgram(p2);
            if (!G.getProgramParameter(p2, G.LINK_STATUS)) throw new Error(`the copy's program: ${G.getProgramInfoLog(p2)}`);
            G.useProgram(p2); G.uniform2f(G.getUniformLocation(p2, "s"), 2 / B[2], 2 / B[3]); G.uniform2i(G.getUniformLocation(p2, "at"), B[0], B[1]); G.uniform1i(G.getUniformLocation(p2, "d"), S.activeTexture - G.TEXTURE0);
            G.viewport(0, 0, B[2], B[3]); G.disable(G.SCISSOR_TEST); G.disable(G.DEPTH_TEST);
            G.bufferData(G.ARRAY_BUFFER, new Float32Array([0, 0, 0, B[2], 0, 0, B[2], B[3], 0, 0, 0, 0, B[2], B[3], 0, 0, B[3], 0]), G.DYNAMIC_DRAW); G.drawArrays(G.TRIANGLES, 0, 6);
            const f = new Float32Array(4 * B[2] * B[3]); G.readPixels(0, 0, B[2], B[3], G.RGBA, G.FLOAT, f); c5.copy.errorAfterTheRead = G.getError();
            c5.copy.values = Array.from({ length: B[2] * B[3] }, (_, i) => f[4 * i]); c5.copy.metresBeforeTheEye = c5.copy.values.map((v) => (v > 0 && v < 1 ? metres(v) : null));
            G.useProgram(prog); G.enable(G.SCISSOR_TEST); G.deleteProgram(p2); G.bindFramebuffer(G.FRAMEBUFFER, null); G.deleteFramebuffer(fbF); G.deleteFramebuffer(fbD); G.deleteRenderbuffer(rbF); G.bindTexture(G.TEXTURE_2D, S.texture2D); G.deleteTexture(tex);
          } catch (e) { c5.copy = Object.assign(c5.copy || {}, { error: String(e && e.stack ? e.stack : e).slice(0, 400), glErrorAtTheCatch: G.getError() }); }
        } catch (e) { out.c5 = Object.assign(out.c5 || {}, { error: String(e && e.stack ? e.stack : e).slice(0, 400) }); }'''
HEAD = '''// edraw_b6984.mjs (B6984 (1); WORDS_C5_b6984.md pushed first): cdraw_b6956.mjs, its lines as they stood, written by mk_edraw_b6984.py, with this alone:
//   1'''.  ONE block more in the depth read's hook (`depthread`), after the halving has ended, at the head's draw: C5. With the depth mask false
//        and the reader's own colour buffer alone: (a) a rect over the whole px at depth 0.9562, counted with no test (the cover) and with
//        the test LESS (the samples shown), at window px (472, 544) and the eight about it; (b) the same over each half and each quarter;
//        (c) each quarter at each halved sample's lo and hi; (d) the depth copied (blitFramebuffer, DEPTH, NEAREST, 5 by 5 px) to a one-sample
//        depth texture of the reader's own and read through a float buffer of the reader's own. It makes and deletes one texture, two
//        buffers, one renderbuffer, one program. The print holds it under `depthRead.out.c5`. No still more; no paint; no list changed.
// The words of cdraw_b6956.mjs follow as they stood:'''
i = at(L, "out.depth = { px: list, pxAreWindowPlacesYUp: true"); assert "out.errorAtTheEnd = G.getError();" in L[i + 1]
assert L[0].startswith("#!") and L[1].startswith("// cdraw_b6956.mjs")
new = [L[0]] + HEAD.split("\n") + L[1:i + 1] + C5.split("\n") + L[i + 1:]
out = "\n".join(new); open(os.path.join(here, "edraw_b6984.mjs"), "w", encoding="utf-8").write(out)
# the chain: by content, the names, the folders, the bound, the words
ch = open(os.path.join(OLD, "chain_b6956.sh"), encoding="utf-8").read(); n0 = ch.count("\n")
def rep(s, a, b, k):
    assert s.count(a) == k, (a, s.count(a), k); return s.replace(a, b)
ch = rep(ch, "BOUND=326", "BOUND=328", 1)
ch = rep(ch, "pipeline/mouth/trials/b6956 pipeline/mouth/trials/b6936", "pipeline/mouth/trials/b6984 pipeline/mouth/trials/b6956 pipeline/mouth/trials/b6936", 1)
ch = rep(ch, "Forecast 261 s; ended from outside at 326 s by the wall (1.25", "Forecast 262 s; ended from outside at 328 s by the wall (1.25", 1)
ch = rep(ch, "# chain_b6956.sh <ps|check|draw> (B6956 (3); WORDS_b6956.md pushed first). chain_b6936.sh, its lines as they stood, written by mk_cdraw_b6956.py,", "# chain_b6984.sh <ps|check|draw> (B6984 (1); WORDS_C5_b6984.md pushed first). chain_b6956.sh, its lines as they stood, written by mk_edraw_b6984.py,", 1)
ch = ch.replace("cdraw_b6956.mjs", "edraw_b6984.mjs").replace("chain_b6956.sh", "chain_b6984.sh").replace("/dev/shm/mi/b6956", "/dev/shm/mi/b6984").replace("$W/pipeline/mouth/trials/b6956", "$W/pipeline/mouth/trials/b6984").replace("B6956 (3)", "B6984 (1)")
ch = rep(ch, "the stored depth at (472, 535), frame 20, c1, and the sample places:", "the stored depth at (472, 535), frame 20, c1, the sample places, and C5's counts in the depth read's hook:", 1)
assert ch.count("\n") == n0 and "b6956" in ch and ch.count("S=/dev/shm/mi/b6984;") == 1 and ch.count("T=$W/pipeline/mouth/trials/b6984;") == 1 and ch.count("D=$T/edraw_b6984.mjs") == 1
open(os.path.join(here, "chain_b6984.sh"), "w", encoding="utf-8").write(ch)
sha = lambda s: hashlib.sha256(s.encode("utf-8")).hexdigest()[:16]
print(f"edraw_b6984.mjs: {len(new)} lines ({len(L)} of cdraw_b6956.mjs, sha256 {sha(src)}, and {len(new) - len(L)} more), sha256 {sha(out)}")
print(f"chain_b6984.sh: {n0} lines, sha256 {sha(ch)}; the places where b6956 is still named: {ch.count('b6956')}")
