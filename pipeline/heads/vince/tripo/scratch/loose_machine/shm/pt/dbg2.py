import sys, numpy as np, io, contextlib
src = open("scratch/paint_strip.py").read()
sys.argv = ["paint_strip.py", "/dev/shm/vh/pairs/x", "/dev/shm/vh/pw/f4a", "0,1.25,0.898,-0.827,1.26,0,13.3", "/dev/shm/vh/work2/f6613f47/lit_x/paint/vince_film_cam_laugh.png", "/dev/shm/vh/lcp/x/flat/vince_film_cam_laugh.png"]
with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, "paint_strip.py", "exec"), globals())
need = np.zeros(sub.shape[:2]); mk = mask; need[mk] = lift(sub[mk])
def fore(NEWp, tag):
    TX2 = np.zeros(FL.shape); TX2[ok] = seen(NEWp); FC = FL.copy(); FC[ok] = np.clip(FL[ok] + Ff(TX2[ok]) - Ff(TX[ok]), 0, 255); ch = np.abs(FC - FL).max(-1); big = ch > 8
    o = []
    f4v = np.median(FC[rowpx(4)[1], rowpx(4)[0]], 0); f4 = share(f4v)
    for k in (-2, -1):
        xx, yy = rowpx(k); v = np.median(FC[yy, xx], 0); mine = np.isin(kind[yy, xx], [0, 1]); vm = np.median(FC[yy, xx][mine], 0); o.append("row %+d all %.3f mine %.3f lumOver %.1f" % (k, share(v) - f4, share(vm) - f4, lum(vm) - lum(f4v)))
    print("%-34s %s | L2 %3d (max %.1f) | M3 out %3d upper %d | big in edge %d" % (tag, "; ".join(o), (big & face).sum(), ch[face].max(), (big & ~edge).sum(), (big & upper).sum(), (big & edge).sum()))
for wF, wU, cap, of in ((0.2, 0.6, 60, 0.010), (0.3, 0.7, 60, 0.010), (0.4, 0.8, 60, 0.010), (0.5, 0.9, 60, 0.010), (0.2, 0.6, 6, 0.010), (0.2, 0.6, 8, 0.010), (0.0, 0.3, 6, 0.01), (0.0, 0.3, 5, 0.01), (0.3, 0.7, 8, 0.01), (0.4, 0.8, 10, 0.01), (0.4, 0.8, 14, 0.0), (0.5, 0.9, 20, 0.0)):
    t = np.clip((Wt - wF) / (wU - wF), 0, 1); m_ = np.where(mask, t * t * (3 - 2 * t), 0.0); D2 = np.minimum(need, cap) * m_ if of == 0.010 else np.minimum(need, cap) * m_
    W2 = NP.copy(); W2[by[0]:by[1], bx[0]:bx[1], 1] += D2; W2[by[0]:by[1], bx[0]:bx[1], 2] += D2; fore(np.clip(W2, 0, 255), "wFrom %.1f wFull %.1f cap %d" % (wF, wU, cap))
