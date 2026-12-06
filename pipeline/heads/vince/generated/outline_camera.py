"""The outline rule of B490 (2)(a) on the head file's own points drawn through the proof's camera (110 mm on 24 mm, 2.51 m in front, 2.0 m
at the side), with no render: quick, and equal to the rule on the proof picture within 0.01 of the share (MEASURED Dec 5).
The sheet's tiles are read from COPIES (the left halves of A.png and B.png in the folder named by VINCE_PACK, default
/tmp/vh/pack), never from references/approved. Usage: outline_camera.py <head.glb> [out.png]"""
import sys, json, numpy as np
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import mine
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
P, T, part, node = mine(sys.argv[1])
W, Hh = 1200, 896
PACK = os.environ.get("VINCE_PACK", "/tmp/vh/pack")
CUT = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cuts.json')))
FR = {"front": {"tile": PACK + "/A.png", "c": (0.0002, -0.045, -0.038666), "h": 0.548384}, "side": {"tile": PACK + "/B.png", "c": (0.0, 0.056333, -0.004), "h": 0.436211}}
def mask(im):
    m = np.abs(im.astype(int) - np.array([209, 205, 206])).max(2) > 16
    m = ndi.binary_fill_holes(ndi.binary_closing(m, iterations=2)); lab, n = ndi.label(m)
    return lab == (1 + np.argmax(ndi.sum(m, lab, range(1, n + 1))))
def outline(m): return m & ~ndi.binary_erosion(m)
def raster(view):
    f = FR[view]; mpp = f["h"] / Hh; D = f["h"] * 110 / 24; c = f["c"]
    if view == "front":
        k = D / (P[:, 1] - (c[1] - D)); px = W / 2 + (P[:, 0] - c[0]) * k / mpp; py = Hh / 2 - (P[:, 2] - c[2]) * k / mpp
    else:      # the side camera stands on his right (+x is his left): it looks along +x ... the picture's right is his back (+y)
        k = D / (P[:, 0] - (c[0] - D)); px = W / 2 + (P[:, 1] - c[1]) * k / mpp; py = Hh / 2 - (P[:, 2] - c[2]) * k / mpp
    im = Image.new('L', (W, Hh), 0); d = ImageDraw.Draw(im); Q = np.c_[px, py]
    for tr in T: d.polygon([tuple(Q[tr[0]]), tuple(Q[tr[1]]), tuple(Q[tr[2]])], fill=255)
    return np.asarray(im) > 0
rows = np.where(mask(np.asarray(Image.open(FR["front"]["tile"]).convert('RGB'))[:, :W]).any(1))[0]
tol = 0.02 * (CUT["front"]["chinRow"] - rows.min()) * (FR["front"]["h"] / Hh)
res = {}
for view in ("front", "side"):
    tile = np.asarray(Image.open(FR[view]["tile"]).convert('RGB'))[:, :W]; tm = mask(tile); rm = raster(view); mpp = FR[view]["h"] / Hh
    c = CUT[view]; keep = np.zeros_like(tm); keep[c["rowTop"]:c["rowCut"], :] = True
    for x0, y0, x1, y1 in c.get("leaveOut", []): keep[y0:y1, x0:x1] = False
    pts = np.argwhere(outline(tm) & keep)
    d = (ndi.distance_transform_edt(~outline(rm)) * mpp)[pts[:, 0], pts[:, 1]]; sd = np.where(rm[pts[:, 0], pts[:, 1]], d, -d)
    sec = (((np.degrees(np.arctan2(c["centreRow"] - pts[:, 0], pts[:, 1] - c["centreCol"])) + 360) % 360) // 30).astype(int)
    print(view, "share", round(float((d <= tol).mean()), 3), "mean", round(float(d.mean()) * 1000, 2), "p95", round(float(np.percentile(d, 95)) * 1000, 2))
    print("  ", " ".join(f"{k*30}:{sd[sec==k].mean()*1000:+.1f}/{np.percentile(d[sec==k],95)*1000:.1f}/{(d[sec==k]<=tol).mean():.2f}" for k in range(12) if (sec == k).sum() >= 8))
    if view == "front":
        for r in range(100, 250, 30):
            t, q = np.where(tm[r])[0], np.where(rm[r])[0]
            print("   row", r, "F2", round((600 - t.min()) * mpp * 1000, 1), round((t.max() - 600) * mpp * 1000, 1), "head", (round((600 - q.min()) * mpp * 1000, 1), round((q.max() - 600) * mpp * 1000, 1)) if len(q) else None)
        print("   top row F2", rows.min(), "head", np.where(rm.any(1))[0].min())
    if len(sys.argv) > 2:
        g = (tile * 0.45 + 140).astype(np.uint8); g[ndi.binary_dilation(outline(rm))] = (255, 40, 40)
        o = np.zeros((Hh, W), bool); o[pts[:, 0], pts[:, 1]] = True; g[ndi.binary_dilation(o)] = (0, 0, 0); Image.fromarray(g).save(sys.argv[2].replace('.png', f'_{view}.png'))
