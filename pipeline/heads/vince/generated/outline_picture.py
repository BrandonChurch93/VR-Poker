"""The outline rule of B490 (2)(a) on a rendered proof picture's own silhouette. This is the judge of a front pair (B501 (3)): measure.py draws
both heads FLAT, which shows what lies behind the face 4 to 7 % wider than the proof's camera does.
The sheet's tiles are read from COPIES (the left halves of A.png and B.png in the folder named by VINCE_PACK, default
/tmp/vh/pack), never from references/approved. Usage: outline_picture.py <front|side> <picture, the render in its right 1200 columns> [out.png]"""
import os, sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
view, pic = sys.argv[1], sys.argv[2]
W, Hh = 1200, 896
PACK = os.environ.get("VINCE_PACK", "/tmp/vh/pack")
FR = {"front": {"tile": PACK + "/A.png", "h": 0.548384}, "side": {"tile": PACK + "/B.png", "h": 0.436211}}
CUT = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cuts.json')))
def mask(im):
    m = np.abs(im.astype(int) - np.array([209, 205, 206])).max(2) > 16
    m = ndi.binary_fill_holes(ndi.binary_closing(m, iterations=2)); lab, n = ndi.label(m)
    return lab == (1 + np.argmax(ndi.sum(m, lab, range(1, n + 1))))
def outline(m): return m & ~ndi.binary_erosion(m)
tile = np.asarray(Image.open(FR[view]["tile"]).convert('RGB'))[:, :W]
ren = np.asarray(Image.open(pic).convert('RGB'))[:, -W:]
tm, rm = mask(tile), mask(ren); mpp = FR[view]["h"] / Hh
c = CUT[view]; keep = np.zeros_like(tm); keep[c["rowTop"]:c["rowCut"], :] = True
for x0, y0, x1, y1 in c.get("leaveOut", []): keep[y0:y1, x0:x1] = False
pts = np.argwhere(outline(tm) & keep)
rows = np.where(np.asarray(mask(np.asarray(Image.open(FR["front"]["tile"]).convert('RGB'))[:, :W])).any(1))[0]
tol = 0.02 * (CUT["front"]["chinRow"] - rows.min()) * (FR["front"]["h"] / Hh)
d = (ndi.distance_transform_edt(~outline(rm)) * mpp)[pts[:, 0], pts[:, 1]]; sd = np.where(rm[pts[:, 0], pts[:, 1]], d, -d)
ang = (np.degrees(np.arctan2(c["centreRow"] - pts[:, 0], pts[:, 1] - c["centreCol"])) + 360) % 360; sec = (ang // 30).astype(int)
out = {"points": len(pts), "shareWithin2Percent": round(float((d <= tol).mean()), 3), "meanMm": round(float(d.mean()) * 1000, 2), "p95Mm": round(float(np.percentile(d, 95)) * 1000, 2), "tolMm": round(tol * 1000, 2),
       "sectors": [{"fromDeg": int(k * 30), "points": int((sec == k).sum()), "meanSignedMm": round(float(sd[sec == k].mean()) * 1000, 1), "p95Mm": round(float(np.percentile(d[sec == k], 95)) * 1000, 1), "share": round(float((d[sec == k] <= tol).mean()), 3)} for k in range(12) if (sec == k).sum() >= 8]}
if view == "front":   # the half widths row by row, mm from the tile's own middle column
    hw = {}
    for r in range(100, 640, 30):
        t, q = np.where(tm[r])[0], np.where(rm[r])[0]
        hw[r] = [round((600 - t.min()) * mpp * 1000, 1), round((t.max() - 600) * mpp * 1000, 1), round((600 - q.min()) * mpp * 1000, 1), round((q.max() - 600) * mpp * 1000, 1)]
    out["rowsTileRightLeftRenderRightLeftMm"] = hw
print(json.dumps(out))
if len(sys.argv) > 3:
    g = (tile * 0.45 + 140).astype(np.uint8); g[ndi.binary_dilation(outline(rm))] = (255, 40, 40)
    o = np.zeros((Hh, W), bool); o[pts[:, 0], pts[:, 1]] = True; g[ndi.binary_dilation(o)] = (0, 0, 0); Image.fromarray(g).save(sys.argv[3])
