# B3, B4: mean Lum of the variant against as it stands, on the four stills. usage: bars.py <tagA=stands> <tagB=variant>
import sys, json, numpy as np
from PIL import Image
ta, tb = sys.argv[1], sys.argv[2]
FELT_Y, R_FELT = 0.74, 0.517
def lum(a): return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
for tier in ("rough", "film"):
    for tick in (950, 1500):
        ld = lambda tag, n: np.asarray(Image.open(f"/dev/shm/edge/rim.{tag}.{tier}.{tick}.{n}.png").convert("RGB"), dtype=np.float64)
        A, V, B = ld(ta, "all"), ld(tb, "all"), ld(ta, "bare")
        NA = ld(ta, "nohaze")
        import os
        NV = ld(tb, "nohaze") if os.path.exists(f"/dev/shm/edge/rim.{tb}.{tier}.{tick}.nohaze.png") else NA
        H, W, _ = A.shape
        L = json.load(open(f"/dev/shm/edge/rim.{ta}.{tier}.{tick}.lens.json"))
        Mw = np.array(L["world"]).reshape(4, 4).T; Mu = np.array(L["unproject"]).reshape(4, 4).T
        xs, ys = np.meshgrid(np.arange(W), np.arange(H))
        ndc = np.stack([(xs + 0.5) / W * 2 - 1, 1 - (ys + 0.5) / H * 2, np.full(xs.shape, 0.5), np.ones(xs.shape)], -1)
        u = ndc @ Mu.T; u = u / u[..., 3:4]; p = u @ Mw.T; p = p[..., :3] / p[..., 3:4]
        eye = Mw[:3, 3]; d = p - eye
        with np.errstate(divide="ignore", invalid="ignore"):
            t = (FELT_Y - eye[1]) / d[..., 1]; r = np.hypot(eye[0] + d[..., 0] * t, eye[2] + d[..., 2] * t)
        felt = (d[..., 1] < 0) & (t > 0) & (r <= R_FELT) & (B[..., 1] > B[..., 0])
        far = felt & (ys >= 460) & (ys <= 612)
        la, lv = lum(A), lum(V)
        box = lambda x0, x1, y0, y1: (xs >= x0) & (xs <= x1) & (ys >= y0) & (ys <= y1)
        parts = {"far cloth": far, "left body": box(0, 330, 360, 700), "middle body": box(550, 800, 340, 450), "right body": box(1030, 1359, 350, 700)}
        same = np.abs(NA - NV).max()
        print(f"{tier} {tick}: without the sheets the two builds differ by at most {same:.0f} levels;", "; ".join(f"{k} ({m.sum()} px) stands {la[m].mean():.2f} variant {lv[m].mean():.2f} diff {lv[m].mean() - la[m].mean():+.2f} ratio {lv[m].mean() / la[m].mean():.4f}; layer stands {(la - lum(NA))[m].mean():+.2f} variant {(lv - lum(NV))[m].mean():+.2f}" for k, m in parts.items()))
