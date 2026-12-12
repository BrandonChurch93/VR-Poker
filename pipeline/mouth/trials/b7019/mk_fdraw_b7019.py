#!/usr/bin/env python3
# mk_fdraw_b7019.py (B7019 (2); WORDS_b7019.md pushed first): a maker. It writes fdraw_b7019.mjs and chain_b7019.sh beside itself from
# b6984's pushed drawer and chain, BY CONTENT: every old line is taken from the pushed file; the new lines are the ones written here, set
# in at asserted markers. It starts no page and reads no number. Pushed before it runs; what it writes is pushed before any stage.
# What the new drawer does more than edraw_b6984.mjs: ONE block more in the depth read's hook, after C5's block: C7. In the reader's small
# buffer alone, four triangles of a known slope of depth; after each the cover and each sample's stored depth by the halving. No still more.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); OLD = os.path.join(here, "..", "b6984")
src = open(os.path.join(OLD, "edraw_b6984.mjs"), encoding="utf-8").read(); L = src.split("\n")
def at(lines, marker):
    hit = [i for i, l in enumerate(lines) if marker in l]; assert len(hit) == 1, (marker, len(hit)); return hit[0]
C7 = r"""        // ---- B7019 (2), C7: where the GL takes a sample's depth; the reader's small buffer alone (its own depth); the page's depth is not written ----
        try { const c7 = { px: [16, 16], z0: 0.25, zIs: "z0 + gx (x - 16) + gy (y - 16), corners in px, y up", draws: [] }; out.c7 = c7; const b7 = [16, 16, 1, 1], A = [[15, 15], [20, 15], [15, 20]], B = [[16.5, 15], [21.5, 15], [16.5, 20]];
          for (const [name, tri, gx, gy] of [["x", A, 0.125, 0], ["y", A, 0, 0.125], ["both", A, 0.125, 0.03125], ["edge", B, 0.125, 0]]) {
            use(fbP, T, T); G.enable(G.DEPTH_TEST); G.depthFunc(G.ALWAYS); G.depthMask(true); wipe(b7); G.clearBufferfv(G.DEPTH, 0, new Float32Array([1]));
            const v = tri.flatMap((p) => [p[0], p[1], c7.z0 + gx * (p[0] - 16) + gy * (p[1] - 16)]); draw(v, 1); G.depthMask(false); G.depthFunc(G.LESS);
            const raw = read(fbPR, b7)[0], row = { name, corners: tri, gx, gy, vertices: v, coverRaw: raw, cover: Math.round((raw * N) / 255), theMaskWasFalseAtTheRead: P(G.DEPTH_WRITEMASK) === false };
            row.read = plP.map((q) => { const r = bisect(fbPR, [b7.slice(0, 2)], q); return { node: q.node, x: q.x, yUp: q.yUp, lo: r.lo[0], hi: r.hi[0], steps: r.steps }; }); row.errorAfter = G.getError(); c7.draws.push(row); }
          G.depthMask(false); G.depthFunc(G.LESS); c7.theMaskWasFalseAtTheEnd = P(G.DEPTH_WRITEMASK) === false; c7.errorAtTheEnd = G.getError();
        } catch (e) { out.c7 = Object.assign(out.c7 || {}, { error: String(e && e.stack ? e.stack : e).slice(0, 400), glErrorAtTheCatch: G.getError() }); try { G.depthMask(false); G.depthFunc(G.LESS); } catch (e2) { /* the hook's own end puts the state back */ } }"""
HEAD = """// fdraw_b7019.mjs (B7019 (2); WORDS_b7019.md pushed first): edraw_b6984.mjs, its lines as they stood, written by mk_fdraw_b7019.py, with this alone:
//   1f.  ONE block more in the depth read's hook (`depthread`), after C5's block: C7. In the reader's SMALL buffer alone (32 by 32 px, its own
//        depth, the page's format and samples): four triangles of the reader's own over px (16, 16), each with a known slope of depth, written
//        with the mask true and the func ALWAYS (as the control 4a does), the px's depth cleared to 1 before each; after each the cover and each
//        sample's stored depth by the halving (mask false, LESS). The page's depth is not written. The print holds it under `depthRead.out.c7`.
//        No still more; no paint; no list changed.
// The words of edraw_b6984.mjs follow as they stood:"""
i = at(L, "} catch (e) { out.c5 = Object.assign(out.c5 || {}, { error:"); assert L[i + 1].strip() == "out.errorAtTheEnd = G.getError();", L[i + 1]
assert L[0].startswith("#!") and L[1].startswith("// edraw_b6984.mjs")
for need in ("const use = (fb, w, h)", "const wipe = (b)", "const read = (res, b)", "const bisect = (res, list, q)", "plP = places(tP)", "P = (n) => G.getParameter(n)"): assert any(need in l for l in L[:i]), need
new = [L[0]] + HEAD.split("\n") + L[1:i + 1] + C7.split("\n") + L[i + 1:]
out = "\n".join(new); open(os.path.join(here, "fdraw_b7019.mjs"), "w", encoding="utf-8").write(out)
# the chain: by content, the names, the folders, the bound, the words
ch = open(os.path.join(OLD, "chain_b6984.sh"), encoding="utf-8").read(); n0 = ch.count("\n")
def rep(s, a, b, k):
    assert s.count(a) == k, (a, s.count(a), k); return s.replace(a, b)
ch = rep(ch, "BOUND=328", "BOUND=330", 1)
ch = rep(ch, "pipeline/mouth/trials/b6984 pipeline/mouth/trials/b6956", "pipeline/mouth/trials/b7019 pipeline/mouth/trials/b6984 pipeline/mouth/trials/b6956", 1)
ch = rep(ch, "Forecast 262 s; ended from outside at 328 s by the wall (1.25", "Forecast 272 s; ended from outside at 330 s by the wall (1.21", 1)
ch = rep(ch, "# chain_b6984.sh <ps|check|draw> (B6984 (1); WORDS_C5_b6984.md pushed first). chain_b6984.sh, its lines as they stood, written by mk_edraw_b6984.py,", "# chain_b7019.sh <ps|check|draw> (B7019 (2); WORDS_b7019.md pushed first). chain_b6984.sh, its lines as they stood, written by mk_fdraw_b7019.py,", 1)
ch = rep(ch, "and C5's counts in the depth read's hook:", "C5's counts and C7's slopes in the depth read's hook:", 1)
ch = rep(ch, "times the forecast, B6984 (1));", "times the forecast, B7019 (2));", 1)
ch = ch.replace("edraw_b6984.mjs", "fdraw_b7019.mjs").replace("chain_b6984.sh <", "chain_b7019.sh <").replace("$T/chain_b6984.sh", "$T/chain_b7019.sh").replace("/dev/shm/mi/b6984", "/dev/shm/mi/b7019").replace("$W/pipeline/mouth/trials/b6984", "$W/pipeline/mouth/trials/b7019").replace("B6984 (1)", "B7019 (2)")
assert ch.count("\n") == n0 and ch.count("S=/dev/shm/mi/b7019;") == 1 and ch.count("T=$W/pipeline/mouth/trials/b7019;") == 1 and ch.count("D=$T/fdraw_b7019.mjs") == 1 and "edraw_b6984" not in ch and "/dev/shm/mi/b6984" not in ch
open(os.path.join(here, "chain_b7019.sh"), "w", encoding="utf-8").write(ch)
sha = lambda s: hashlib.sha256(s.encode("utf-8")).hexdigest()[:16]
print(f"fdraw_b7019.mjs: {len(new)} lines ({len(L)} of edraw_b6984.mjs, sha256 {sha(src)}, and {len(new) - len(L)} more), sha256 {sha(out)}")
print(f"chain_b7019.sh: {n0} lines, sha256 {sha(ch)}; the places where b6984 is still named: {ch.count('b6984')}")
