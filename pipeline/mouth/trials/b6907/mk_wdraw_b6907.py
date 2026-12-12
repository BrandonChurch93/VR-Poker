#!/usr/bin/env python3
# mk_wdraw_b6907.py (B6907 (2)): a maker. It writes wdraw_b6907.mjs and chain_b6907.sh beside itself from b6889's pushed drawer and chain,
# BY CONTENT: every line of the old tools is taken from the pushed file by an asserted marker; the new lines are the ones written here.
# It starts no page and reads no number. Pushed before it runs; what it writes is pushed before any stage.
# What the new drawer does more than ddraw_b6889.mjs: ONE more still at the cell (the watch), in which every thing under the head's root that
# can be drawn (mesh, line, points, sprite) carries a hook before and after its draw. At each hook, where the bound buffer's depth is a
# renderbuffer, the stored depth at the px's samples is read with the old drawer's own lines (cover table, halving; depth mask false; the
# page's state put back and read again). Nothing of the scene is changed: no paint, no list, no visibility beyond what the old drawer sets.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); OLD = os.path.join(here, "..", "b6889")
src = open(os.path.join(OLD, "ddraw_b6889.mjs"), encoding="utf-8").read(); L = src.split("\n")
def at(marker):
    hit = [i for i, l in enumerate(L) if marker in l]; assert len(hit) == 1, (marker, len(hit)); return hit[0]
def block(first, last, indent): a, b = at(first), at(last); assert a <= b; return "\n".join(indent + l.strip() for l in L[a:b + 1])
I8 = " " * 8; I10 = " " * 10
CAPS = block('const CAPS = ["DEPTH_TEST"', "const same = (a, b) =>", I8)
r0 = at("finally { try { G.bindFramebuffer(G.DRAW_FRAMEBUFFER, S.drawFramebuffer);"); r2 = at("G.depthMask(S.depthMask); G.depthFunc(S.depthFunc);"); assert r2 == r0 + 2
first = L[r0].strip(); PRE = "finally { try { "; assert first.startswith(PRE)
RESTORE = "\n".join(I10 + l for l in [first[len(PRE):], L[r0 + 1].strip(), L[r2].strip()])
MK = block("const mkRb = (fmt, w, h, n) =>", "const st = G.checkFramebufferStatus(G.FRAMEBUFFER);", I10)
PROG = block("const sh = (type, src) =>", "G.useProgram(prog); G.bindVertexArray(vao); G.bindBuffer(G.ARRAY_BUFFER, buf); G.enableVertexAttribArray(0);", I10)
STATE = block("for (const c of CAPS) G.disable(G[c]); G.enable(G.SCISSOR_TEST);", "G.colorMask(true, true, true, true); G.depthMask(false); G.depthRange(0, 1);", " " * 12)
USE = block("const use = (fb, w, h) =>", "const use = (fb, w, h) =>", I10)
DRAW = block("const E = 1 / 64, poly =", "G.bindFramebuffer(G.READ_FRAMEBUFFER, res); const px = new Uint8Array", I10)
TABLE = block("const table = (res, X, Y) =>", "const count1 = (res, X, Y, list) =>", I10)
BISECT = block("const bisect = (res, list, q) =>", "return { steps, lo, hi }; };", I10)
WATCH = r'''  // ---- B6907 (2): the stored depth at the px's samples before and after EVERY draw of a thing under the head's root, each by the names the scene carries ----
  const watch = (eye, fov, pxs) => page.evaluate(({ eye, aim, fov, pxs }) => { const k = window.__b6374, head = k.head, out = { draws: [], buffers: [], calls: 0, reads: 0, stateNotBack: 0, glErrors: 0, errors: [] };
    for (const o of Object.values(k.over)) { o.visible = false; o.morphTargetInfluences = head.morphTargetInfluences; }
    let root = head; while (root.parent) root = root.parent;
    const objs = []; root.traverse((o) => { if (o.isMesh || o.isLine || o.isPoints || o.isSprite) objs.push(o); });
    const own = (o, n) => Object.prototype.hasOwnProperty.call(o, n), olds = objs.map((o) => ({ hb: own(o, "onBeforeRender"), b: o.onBeforeRender, ha: own(o, "onAfterRender"), a: o.onAfterRender }));
    const path = (o) => { const p = []; for (let q = o; q; q = q.parent) p.push(q.name || `(${q.type})`); return p.reverse().join(" / "); };
    out.root = { type: root.type, name: root.name, children: root.children.length }; out.headIs = objs.indexOf(head);
    out.objects = objs.map((o) => { const m = Array.isArray(o.material) ? o.material[0] : o.material, e = o.matrixWorld.elements;
      return { path: path(o), type: o.type, visible: o.visible, renderOrder: o.renderOrder, at: [e[12], e[13], e[14]], points: o.geometry && o.geometry.attributes && o.geometry.attributes.position ? o.geometry.attributes.position.count : null, instances: o.isInstancedMesh ? o.count : null,
        material: m ? { type: m.type, name: m.name, transparent: m.transparent, depthWrite: m.depthWrite, depthTest: m.depthTest, side: m.side, alphaTest: m.alphaTest, opacity: m.opacity } : null }; });
    const ctxs = new Map();
    const make = (renderer) => { const G = renderer.getContext(), P = (n) => G.getParameter(n);
@@CAPS@@
        const restore = (S) => {
@@RESTORE@@
        };
        const build = (dO, sO) => { G.bindRenderbuffer(G.RENDERBUFFER, dO); const g = (e) => G.getRenderbufferParameter(G.RENDERBUFFER, e);
          const info = { index: ctxs.size, format: g(G.RENDERBUFFER_INTERNAL_FORMAT), samples: g(G.RENDERBUFFER_SAMPLES), width: g(G.RENDERBUFFER_WIDTH), height: g(G.RENDERBUFFER_HEIGHT), depthAndStencilAreOneObject: Boolean(dO) && dO === sO }, c = { info, ok: false };
          const W = info.width, H = info.height, N = info.samples, X0 = pxs[0][0], Y0 = H - 1 - pxs[0][1];
          if (!(N > 0 && N <= 8) || !(X0 >= 8 && X0 < W - 9 && Y0 >= 8 && Y0 < H - 9)) { info.note = "not read: its samples or its size"; return c; }
@@MK@@
          const fbM = mkFb([[G.COLOR_ATTACHMENT0, mkRb(G.RGBA8, W, H, N)], [dO === sO ? G.DEPTH_STENCIL_ATTACHMENT : G.DEPTH_ATTACHMENT, dO]]), fbMR = mkFb([[G.COLOR_ATTACHMENT0, mkRb(G.RGBA8, W, H, 0)]]);
@@PROG@@
@@USE@@
@@DRAW@@
@@TABLE@@
@@BISECT@@
          const enter = () => { G.useProgram(prog); G.bindVertexArray(vao); G.bindBuffer(G.ARRAY_BUFFER, buf);
@@STATE@@
            use(fbM, W, H); };
          enter(); const tM = table(fbMR, X0, Y0), pl = places(tM); info.px = [X0, Y0]; info.places = pl; info.eachRectAlone = pl.map((q) => count1(fbMR, X0, Y0, [q]));
          if (pl.length !== N || pl.some((q) => q.samples !== 1) || info.eachRectAlone.some((n) => n !== 1)) { info.note = "not read: the sample places did not come as one place a sample, each alone in its rect"; return c; }
          const lo = pl.map(() => 0), hi = pl.map(() => 1); let first = true;
          const probe = (q, z) => { wipe([X0, Y0, 1, 1]); draw(rect(q, X0, Y0, z), 1); return read(fbMR, [X0, Y0, 1, 1])[0] >= 32; };
          // the stored depth lies above lo and at or under hi. It is unchanged where a rect at lo still shows (lo < stored) and a rect at hi does not; else it is halved again from 0 and 1.
          c.read = () => { enter(); G.enable(G.DEPTH_TEST); G.depthFunc(G.LESS); G.depthMask(false); const changed = [];
            pl.forEach((q, s) => { if (!first && probe(q, lo[s]) && !probe(q, hi[s])) return; const r = bisect(fbMR, [[X0, Y0]], q); if (first || r.lo[0] !== lo[s] || r.hi[0] !== hi[s]) changed.push(s); lo[s] = r.lo[0]; hi[s] = r.hi[0]; });
            first = false; return { changed, lo: lo.slice(), hi: hi.slice() }; };
          c.ok = true; return c; };
        return { G, P, snap, same, restore, build }; };
    let kit = null;
    const visit = (when, i, renderer, camera) => { out.calls += 1; if (out.calls > 6000) return; if (!kit) kit = make(renderer); const { G, P, snap, same, restore, build } = kit;
      const rec = { when, o: i }; out.draws.push(rec);
      if (i === out.headIs && when === "after") { out.cameraProjection = Array.from(camera.projectionMatrix.elements); out.cameraWorld = Array.from(camera.matrixWorld.elements); }
      const F = P(G.DRAW_FRAMEBUFFER_BINDING); if (!F) { rec.buffer = "none bound"; return; }
      const att = (pt, what) => G.getFramebufferAttachmentParameter(G.DRAW_FRAMEBUFFER, pt, what), dT = att(G.DEPTH_ATTACHMENT, G.FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE);
      if (dT !== G.RENDERBUFFER) { rec.buffer = dT === G.TEXTURE ? "its depth is a texture" : "no depth"; return; }
      const dO = att(G.DEPTH_ATTACHMENT, G.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME), sT = att(G.STENCIL_ATTACHMENT, G.FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE), sO = sT !== G.NONE ? att(G.STENCIL_ATTACHMENT, G.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME) : null;
      if (!ctxs.has(dO) && ctxs.size >= 3) { rec.buffer = "a fourth depth renderbuffer; not read"; return; }
      const S = snap();
      try { let c = ctxs.get(dO);
        if (!c) { const index = ctxs.size; try { c = build(dO, sO); } catch (e) { c = { info: { index, note: `not read: ${String(e && e.stack ? e.stack : e).slice(0, 300)}` }, ok: false }; } ctxs.set(dO, c); out.buffers.push(c.info); }
        rec.buffer = c.info.index;
        if (c.ok) { const r = c.read(); out.reads += 1; rec.changed = r.changed; if (r.changed.length) { rec.lo = r.lo; rec.hi = r.hi; } const e = G.getError(); if (e) { out.glErrors += 1; rec.glError = e; } }
      } catch (e) { rec.error = String(e && e.stack ? e.stack : e).slice(0, 300); if (out.errors.length < 5) out.errors.push(rec.error); }
      finally { try { restore(S); const S2 = snap(), differ = Object.keys(S).filter((n) => !same(S[n], S2[n])); if (differ.length) { out.stateNotBack += 1; rec.differ = differ; } }
        catch (e) { rec.restoreError = String(e).slice(0, 200); if (out.errors.length < 5) out.errors.push(rec.restoreError); } } };
    objs.forEach((o, i) => { const b0 = o.onBeforeRender, a0 = o.onAfterRender;
      o.onBeforeRender = function (renderer, scene, camera) { if (b0) b0.apply(this, arguments); visit("before", i, renderer, camera); };
      o.onAfterRender = function (renderer, scene, camera) { if (a0) a0.apply(this, arguments); visit("after", i, renderer, camera); }; });
    let url = null; try { window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); }
    finally { objs.forEach((o, i) => { if (olds[i].hb) o.onBeforeRender = olds[i].b; else delete o.onBeforeRender; if (olds[i].ha) o.onAfterRender = olds[i].a; else delete o.onAfterRender; }); }
    out.theHooksAreBack = objs.every((o, i) => own(o, "onBeforeRender") === olds[i].hb && o.onBeforeRender === olds[i].b && own(o, "onAfterRender") === olds[i].ha && o.onAfterRender === olds[i].a);
    return { url, out }; }, { eye, aim: rec.setup.aim, fov, pxs });'''
for name, text in (("CAPS", CAPS), ("RESTORE", RESTORE), ("MK", MK), ("PROG", PROG), ("USE", USE), ("DRAW", DRAW), ("TABLE", TABLE), ("BISECT", BISECT), ("STATE", STATE)):
    key = "@@" + name + "@@"; assert WATCH.count(key) == 1, name; WATCH = WATCH.replace(key, text)
assert "@@" not in WATCH
CALL = r'''    const tw = Date.now(), wr = await watch(C.eye, C.fov, P.px).catch((e) => ({ url: null, out: { error: `the watch still's ask failed: ${String(e && e.stack ? e.stack : e).slice(0, 600)}` } })), ws = wr.url ? pngOf(wr.url) : Buffer.alloc(0); if (wr.url) writeFileSync(`${base}.watch.png`, ws);
    const watchRead = { seconds: (Date.now() - tw) / 1000, file: wr.url ? `${base}.watch.png` : null, sha256: wr.url ? sha256(ws) : null, theSameBytesAsThePlain: wr.url ? sha256(ws) === ps : null, out: wr.out };
    console.log(`[${el()} s] the watch still: ${watchRead.seconds.toFixed(1)} s; its bytes are the plain's: ${watchRead.theSameBytesAsThePlain}; things hooked ${(wr.out.objects || []).length}; calls ${wr.out.calls}; reads ${wr.out.reads}; buffers ${JSON.stringify((wr.out.buffers || []).map((b) => [b.index, b.samples, b.width, b.height, b.note || "read"]))}; the hooks back ${wr.out.theHooksAreBack}; state not put back ${wr.out.stateNotBack}; GL errors ${wr.out.glErrors}; errors ${JSON.stringify(wr.out.errors || wr.out.error || [])}`);'''
HEAD = '''// wdraw_b6907.mjs (B6907 (2); WORDS_b6907.md step 3 pushed first): ddraw_b6889.mjs, its lines as they stood, written by mk_wdraw_b6907.py, with these alone:
//   I.   one function more, `watch`, and ONE more still at the cell, taken after the read still and before the still after. In it every thing
//        under the head's root that can be drawn carries a hook before and after its draw; at each, where the bound buffer's depth is a
//        renderbuffer, the stored depth at the px's samples is read with the old lines (cover table, halving, mask false, state put back).
//   II.  the print's cell holds `watchRead` beside `depthRead`. No paint, no list changed, no src line, no file of the head.
// The words of ddraw_b6889.mjs follow as they stood:'''
assert L[0].startswith("#!"); iP = at("  const PLAN = ["); iB = at("const back = pngOf(await still(C.eye, C.fov, 0));"); iR = at("depthRead, outs, back:"); assert iP < iB <= iR + 1
N = list(L); N[iR] = N[iR].replace("depthRead, outs, back:", "depthRead, watchRead, outs, back:")
N = N[:1] + HEAD.split("\n") + N[1:iP] + WATCH.split("\n") + N[iP:iB] + CALL.split("\n") + N[iB:]
new = "\n".join(N); open(os.path.join(here, "wdraw_b6907.mjs"), "w", encoding="utf-8").write(new)
taken = sum(1 for l in N if l in set(L)); print(f"mk_wdraw_b6907.py | wdraw_b6907.mjs written: {len(N)} lines ({len(L)} in ddraw_b6889.mjs); lines that stand in the old drawer as they are: {taken}; sha256 begins {hashlib.sha256(new.encode()).hexdigest()[:16]}")
# ---- the chain ----
FORECAST = 262; BOUND = 327
c = open(os.path.join(OLD, "chain_b6889.sh"), encoding="utf-8").read()
def swap(text, a, b, n=None):
    k = text.count(a); assert k >= 1 and (n is None or k == n), (a, k); return text.replace(a, b)
c = swap(c, "ddraw_b6889.mjs", "wdraw_b6907.mjs"); c = swap(c, "B6889 (2); WORDS_b6889.md pushed first", "B6907 (2); WORDS_b6907.md step 3 pushed first", 1); c = swap(c, "b6889", "b6907"); c = swap(c, "B6889 (2)", "B6907 (2)")
c = swap(c, "chain_b6837.sh, copied whole (cp), then changed by content", "chain_b6889.sh, its lines as they stood, written by mk_wdraw_b6907.py, changed by content", 1)
c = swap(c, "BOUND=319", f"BOUND={BOUND}", 1); c = swap(c, "Forecast 255 s; ended from outside at 319 s", f"Forecast {FORECAST} s; ended from outside at {BOUND} s", 1)
c = swap(c, "still after: wdraw_b6907.mjs, 3 stills", "still after; before it ONE still more, the watch (the stored depth at the px's samples before and after every\n#        draw of a thing under the head's root): wdraw_b6907.mjs, 4 stills", 1)
c = swap(c, "pipeline/mouth/trials/b6907 pipeline/mouth/trials/b6832", "pipeline/mouth/trials/b6907 pipeline/mouth/trials/b6889 pipeline/mouth/trials/b6832", 1)
open(os.path.join(here, "chain_b6907.sh"), "w", encoding="utf-8").write(c)
print(f"mk_wdraw_b6907.py | chain_b6907.sh written: {c.count(chr(10))} lines; forecast {FORECAST} s, bound {BOUND} s; sha256 begins {hashlib.sha256(c.encode()).hexdigest()[:16]}")
