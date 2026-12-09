import sys, numpy as np, io, contextlib
src = open("scratch/paint_strip.py").read()
sys.argv = ["paint_strip.py", "/dev/shm/vh/pairs/x", "/dev/shm/vh/pw/f4a", "0,1.25,0.898,-0.827,1.26,0,13.3", "/dev/shm/vh/work2/f6613f47/lit_x/paint/vince_film_cam_laugh.png", "/dev/shm/vh/lcp/x/flat/vince_film_cam_laugh.png"]
with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, "paint_strip.py", "exec"), globals())
def liftg(px, goal_):
    lo_ = np.zeros(len(px)); hi_ = np.full(len(px), 60.0); sh = lambda d: (lambda v: (v[:, 0] - v[:, 1]) / np.maximum(v[:, 0], 1.0))(Ff(np.clip(px + np.stack([np.zeros_like(d), d, d], 1), 0, 255)))
    nd = sh(lo_) > goal_
    for _ in range(12): mid_ = (lo_ + hi_) / 2; over = sh(mid_) > goal_; lo_ = np.where(over, mid_, lo_); hi_ = np.where(over, hi_, mid_)
    return np.where(nd, hi_, 0.0)
def fore(NEWp, tag):
    TX2 = np.zeros(FL.shape); TX2[ok] = seen(NEWp); FC = FL.copy(); FC[ok] = np.clip(FL[ok] + Ff(TX2[ok]) - Ff(TX[ok]), 0, 255); ch = np.abs(FC - FL).max(-1); big = ch > 8
    o = []; f4v = np.median(FC[rowpx(4)[1], rowpx(4)[0]], 0); f4 = share(f4v)
    for k in (-2, -1):
        xx, yy = rowpx(k); v = np.median(FC[yy, xx], 0); mine = np.isin(kind[yy, xx], [0, 1]); vm = np.median(FC[yy, xx][mine], 0); o.append("%+d all %.3f mine %+.3f lum %+.1f" % (k, share(v) - f4, share(vm) - f4, lum(vm) - lum(f4v)))
    l2 = big & face; print("%-32s %s | L2 %3d (max %.1f; blend %d, lip %d) | M3 out %3d up %d" % (tag, "; ".join(o), l2.sum(), ch[face].max(), (kind[l2] == 6).sum(), (kind[l2] == 0).sum(), (big & ~edge).sum(), (big & upper).sum()))
for wF, wU, cap, of in ((0.2, 0.6, 60, 0.010), (0.1, 0.5, 60, 0.010), (0.0, 0.4, 60, 0.01), (0.0, 0.0001, 60, 0.01), (0.2, 0.6, 60, 0.0), (0.3, 0.7, 60, 0.0), (0.3, 0.7, 60, -0.01), (0.4, 0.8, 60, -0.01), (0.4, 0.8, 60, -0.02), (0.5, 0.9, 60, -0.02), (0.3, 0.6, 60, -0.01), (0.35, 0.55, 60, -0.01), (0.0, 0.0001, 60, -0.03)):
    need = np.zeros(sub.shape[:2]); need[mask] = liftg(sub[mask], goal - 0.010 + of)
    t = np.clip((Wt - wF) / (wU - wF), 0, 1); m_ = np.where(mask, t * t * (3 - 2 * t), 0.0); D2 = np.minimum(need, cap) * m_
    W2 = NP.copy(); W2[by[0]:by[1], bx[0]:bx[1], 1] += D2; W2[by[0]:by[1], bx[0]:bx[1], 2] += D2; fore(np.clip(W2, 0, 255), "w %.2f-%.2f cap %d over %+.2f" % (wF, wU, cap, of))
