# B5905 (6), a read by files, no bar: the upper teeth draw's own top and lower edge, and the seen row's, by tenths of the row, head-file mm.
# Runs t2_ends.py for its pictures (same view: level from the face's front, 0.1 mm px, the page's laugh peak).
# usage: python3 -B t2_edges.py <dir of glbio.py> <head.glb> <name=weight,...>
import sys, runpy, io, contextlib, numpy as np
with contextlib.redirect_stdout(io.StringIO()): G = runpy.run_path(__file__.replace('t2_edges.py', 't2_ends.py'))
own, seen, PX, X0, Y0 = G['own'], G['seen'], G['PX'], G['X0'], G['Y0']
def edges(M):
    cols = np.nonzero(M.any(0))[0]; top = np.array([np.nonzero(M[:, c])[0].max() for c in cols]); low = np.array([np.nonzero(M[:, c])[0].min() for c in cols])
    return cols, (Y0 + (top + 1) * PX) * 1000, (Y0 + low * PX) * 1000
for lab, M in (('OWN', own), ('SEEN', seen)):
    cols, top, low = edges(M); n = len(cols); tk = max(1, round(n / 10)); ta = (n - tk) // 2
    print('%s %s: top edge y (mm) at -x %.2f, middle %.2f, at +x %.2f; lower edge y at -x %.2f, middle %.2f, at +x %.2f; the lower edge of the middle tenth hangs %.2f and %.2f mm under the ends\'' % (
        sys.argv[2].split('/')[-1], lab, top[:tk].mean(), top[ta:ta + tk].mean(), top[-tk:].mean(), low[:tk].mean(), low[ta:ta + tk].mean(), low[-tk:].mean(), low[:tk].mean() - low[ta:ta + tk].mean(), low[-tk:].mean() - low[ta:ta + tk].mean()))
