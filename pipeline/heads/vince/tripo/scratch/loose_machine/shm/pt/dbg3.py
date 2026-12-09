import sys, numpy as np, io, contextlib
src = open("scratch/paint_strip.py").read()
sys.argv = ["paint_strip.py", "/dev/shm/vh/pairs/x", "/dev/shm/vh/pw/f4a", "0,1.25,0.898,-0.827,1.26,0,13.3", "/dev/shm/vh/work2/f6613f47/lit_x/paint/vince_film_cam_laugh.png", "/dev/shm/vh/lcp/x/flat/vince_film_cam_laugh.png"]
with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, "paint_strip.py", "exec"), globals())
need = np.zeros(sub.shape[:2]); need[mask] = lift(sub[mask]); Nfull = np.zeros((H, Wd)); Nfull[by[0]:by[1], bx[0]:bx[1]] = need
npx = np.zeros(FL.shape[:2]); npx[ok] = tex(Nfull[..., None], O[ok])[..., 0]
mid = np.zeros(FL.shape[:2], bool); mid[:, xs] = True
for nm, colsel in (("middle six tenths", mid), ("outer fifths", ~mid & op.any(0)[None, :])):
    print(nm)
    for k in range(-5, 5):
        m = (rowof == k) & (TC == 1) & colsel
        if m.sum() > 2: w_ = WL[m]; print("  row %+d strip px %3d: w pct 5/25/50/75/95: %s | kind: %s | need at px mean %.1f p90 %.1f max %.1f | flat share now %.3f" % (k, m.sum(), np.percentile(w_, [5, 25, 50, 75, 95]).round(2), {NAMES[i]: int((kind[m] == i).sum()) for i in np.unique(kind[m])}, npx[m].mean(), np.percentile(npx[m], 90), npx[m].max(), share(FL[m].mean(0))))
# the flat still's red share by w for strip px (all), and by row for face px
print("flat still share by w (strip px in rows -6..+6):")
for a in np.arange(0, 1, 0.1):
    m = (TC == 1) & (WL >= a) & (WL < a + 0.1) & (np.abs(rowof) <= 6)
    if m.sum() > 2: print("  w %.1f: %3d px, flat (%3.0f,%3.0f,%3.0f) share %.3f; file colour share %.3f; rows %s" % (a, m.sum(), *FL[m].mean(0), share(FL[m].mean(0)), share(TX[m].mean(0)), dict(zip(*np.unique(rowof[m], return_counts=True)))))
for k in range(0, 8):
    m = (rowof == k) & (TC == 0) & mid; print("  face row %+d: %3d px flat share %.3f" % (k, m.sum(), share(FL[m].mean(0))))
