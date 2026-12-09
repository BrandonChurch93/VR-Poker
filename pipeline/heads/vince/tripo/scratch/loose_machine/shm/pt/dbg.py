import sys, numpy as np
src = open("scratch/paint_strip.py").read()
sys.argv = ["paint_strip.py", "/dev/shm/vh/pairs/x", "/dev/shm/vh/pw/f4a", "0,1.25,0.898,-0.827,1.26,0,13.3", "/dev/shm/vh/work2/f6613f47/lit_x/paint/vince_film_cam_laugh.png", "/dev/shm/vh/lcp/x/flat/vince_film_cam_laugh.png"]
import io, contextlib
buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, "paint_strip.py", "exec"), globals())
# diagnostics
Dfull = np.zeros((H, Wd)); Dfull[by[0]:by[1], bx[0]:bx[1]] = D
Mfull = np.zeros((H, Wd)); Mfull[by[0]:by[1], bx[0]:bx[1]] = mw
uvpx = np.full(FL.shape[:2] + (2,), np.nan); uvpx[ok] = O[ok]
def tx(I2, uvs):
    return tex(I2[..., None], uvs)[..., 0]
dpx = np.zeros(FL.shape[:2]); dpx[ok] = tx(Dfull, O[ok]); cpx = np.zeros(FL.shape[:2]); cpx[ok] = np.abs(tex(NEW, O[ok]) - tex(NP, O[ok])).max(-1)
wantpx = np.zeros(FL.shape[:2]); wantpx[ok] = np.abs(tex(WANT, O[ok]) - tex(NP, O[ok])).max(-1)
for nm, sel in (("L2: big & face", big & face), ("M3: big & ~edge", big & ~edge), ("big & upper", big & upper)):
    ys, xs_ = np.nonzero(sel); print(nm, len(ys))
    for cl in (1, 0, 2, -1):
        m = TC[ys, xs_] == cl
        if m.any(): print("   ", TN[cl], int(m.sum()), "rows", np.unique(rowof[ys, xs_][m], return_counts=True), "w mean %.2f min %.2f max %.2f" % (np.nanmean(WL[ys, xs_][m]), np.nanmin(WL[ys, xs_][m]), np.nanmax(WL[ys, xs_][m])), "asked-at-px (WANT-NP) mean %.1f max %.1f; texel change mean %.1f max %.1f; still change mean %.1f max %.1f" % (wantpx[ys, xs_][m].mean(), wantpx[ys, xs_][m].max(), cpx[ys, xs_][m].mean(), cpx[ys, xs_][m].max(), ch[ys, xs_][m].mean(), ch[ys, xs_][m].max()))
# rows by class: mean w and mean d
for k in range(-4, 4):
    xx, yy = rowpx(k); 
    for cl in (1, 0, 2):
        m = TC[yy, xx] == cl
        if m.sum() > 2: print("row %+d %-16s %3d px w %.2f  asked %.1f  texel change %.1f  still change mean %.1f max %.1f  over8 %d" % (k, TN[cl], m.sum(), np.nanmean(WL[yy, xx][m]), wantpx[yy, xx][m].mean(), cpx[yy, xx][m].mean(), ch[yy, xx][m].mean(), ch[yy, xx][m].max(), (ch[yy, xx][m] > 8).sum()))
# the texture: strip texel d by w
print("d by w decile in strip texels:"); 
for a in np.arange(0, 1, 0.1):
    m = instrip & (WT >= a) & (WT < a + 0.1)
    if m.any(): print("  w %.1f-%.1f: %d texels, need (before m) %.1f, laid %.1f, share before %.3f" % (a, a + 0.1, m.sum(), np.mean(lift(sub[m])), D[m].mean(), share(sub[m].mean(0))))
np.savez("/dev/shm/vh/pt/dbg.npz", ch=ch, TC=TC, rowof=rowof, WL=np.nan_to_num(WL), wantpx=wantpx, cpx=cpx)
