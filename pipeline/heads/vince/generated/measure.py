"""One measuring step (B490): a generated shape of Vince's head placed in my head's frame by marked points, then
(a) each head's outline against the sheet (F2 from the front, P2 from the side) by one rule, (b) my head against the
generated surface by region. Changes nothing in the head.
BOTH HEADS ARE DRAWN FLAT HERE (no camera). The proof's camera shows what lies behind the face 4 to 7 % narrower, so the
front rows of this table over-read the head's width: for a pair beside F2 use outline_picture.py or outline_camera.py.
 Usage: measure.py <generated.glb> <my head.glb> <out dir>"""
import sys, json, numpy as np
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import mine, gen
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
GEN, MINE, OUT = sys.argv[1:4]
P, T, part, node = mine(MINE)
G0, GT = gen(GEN)

def profile(V, w, n=300):
    zs = np.linspace(V[:, 2].min(), V[:, 2].max(), n + 1); m = abs(V[:, 0]) < w
    Vm = V[m]; k = np.clip(np.digitize(Vm[:, 2], zs) - 1, 0, n - 1)
    y = np.full(n, np.nan)
    for i in range(n):
        s = Vm[k == i, 1]
        if len(s): y[i] = s.min()
    zc = 0.5 * (zs[:-1] + zs[1:]); ok = ~np.isnan(y)
    return zc[ok], y[ok]

def marks(V, w, unit):
    """midline marks read off the profile (the most forward point at each height near the middle), and the ears' outermost points"""
    z, y = profile(V, w)
    ys = ndi.uniform_filter1d(y, 5)
    # the chin's break: going down from the nose tip, the first height where the profile falls back by more than 0.12 of the head's face length within one step region
    face = (z > z.min() + 0.25 * (z.max() - z.min()))
    it = np.argmin(np.where(face, ys, 9))                        # nose tip: the most forward point of the head
    tip = np.array([0, y[it], z[it]])
    dz = float(np.median(np.diff(z))); k = max(2, int(round(8 * unit / dz)))
    fall = np.full(len(z), -9.0); fall[:-k] = ys[:-k] - ys[k:]            # how far the profile falls back over 8 mm going down
    lowpart = z < z[it] - 60 * unit
    i = int(np.argmax(np.where(lowpart, fall, -9.0)))                    # the chin's break: the largest fall well under the nose
    chin = np.array([0, y[i + k], z[i + k]])
    near = (z < z[it]) & (z > z[it] - 40 * unit)
    i2 = int(np.argmax(np.where(near, fall, -9.0)))                      # subnasale: the largest fall just under the tip
    sub = np.array([0, y[i2], z[i2]])
    hb = (V[:, 2] > chin[2]) & (V[:, 2] < tip[2] + 1.2 * (tip[2] - chin[2]))     # the head's own heights (no shoulders)
    H = V[hb]
    eL, eR = H[np.argmax(H[:, 0])], H[np.argmin(H[:, 0])]
    return {"noseTip": tip, "subnasale": sub, "chinBreak": chin, "earOuterLeft": eL, "earOuterRight": eR}

def umeyama(A, B):
    """scale, turn and shift taking points A on to B (least squares, no mirror)"""
    ma, mb = A.mean(0), B.mean(0); Ac, Bc = A - ma, B - mb
    U, S, Vt = np.linalg.svd(Bc.T @ Ac / len(A)); D = np.eye(3)
    if np.linalg.det(U) * np.linalg.det(Vt) < 0: D[2, 2] = -1
    R = U @ D @ Vt; s = np.trace(np.diag(S) @ D) / (Ac ** 2).sum() * len(A)
    return s, R, mb - s * R @ ma

skinhair = (node == 'head')
def spread(V, Tr, n, seed):
    r = np.random.default_rng(seed); a, b, c = V[Tr[:, 0]], V[Tr[:, 1]], V[Tr[:, 2]]
    ar = np.linalg.norm(np.cross(b - a, c - a), axis=1); pk = r.choice(len(Tr), n, p=ar / ar.sum()); r1, r2 = np.sqrt(r.random(n)), r.random(n)
    return (1 - r1)[:, None] * a[pk] + (r1 * (1 - r2))[:, None] * b[pk] + (r1 * r2)[:, None] * c[pk]
headT = T[skinhair[T[:, 0]]]
Mm = marks(spread(P, headT, 1500000, 2), 0.004, 0.001)
size0 = (G0[:, 2].max() - G0[:, 2].min()) / 1.87 * 0.374          # a first guess of the unit only for the mark rules: mm in its own units
u = (G0[:, 2].max() - G0[:, 2].min()) / 480.0                      # about a millimetre of my head in the generated shape's units
Mg = marks(spread(G0, GT, 3000000, 3), 4 * u, u)
names = list(Mm)
A = np.array([Mg[k] for k in names]); B = np.array([Mm[k] for k in names])
s, R, t = umeyama(A, B)
G = (s * (R @ G0.T)).T + t
res = np.linalg.norm((s * (R @ A.T)).T + t - B, axis=1)
REC = {"generated": GEN.split('/')[-1], "mine": MINE.split('/')[-1],
       "placement": {"how": "five marked points read by one rule off both heads (nose tip, the point under the nose where the profile has fallen back to the lip, the chin's under edge where the profile breaks back to the neck, all on the middle profile; the two ears' outermost points); least-squares scale, turn and shift, no mirror",
                     "scale": float(s), "turnDegrees": float(np.degrees(np.arccos(np.clip((np.trace(R) - 1) / 2, -1, 1)))), "restMm": {k: round(float(r) * 1000, 2) for k, r in zip(names, res)},
                     "marksMineMm": {k: [round(float(x) * 1000, 1) for x in Mm[k]] for k in names}, "marksGeneratedOwnUnits": {k: [round(float(x), 4) for x in Mg[k]] for k in names}}}

# ---------------------------------------------------------------- outlines in the sheet's own pictures
FR = {"front": {"tile": "/tmp/vh/pack/A.png", "c": (0.0002, -0.038666), "h": 0.548384}, "side": {"tile": "/tmp/vh/pack/B.png", "c": (0.056433, -0.004), "h": 0.436211}}
W, Hh = 1200, 896
def raster(V, Tr, view):
    f = FR[view]; mpp = f["h"] / Hh
    a = V[:, 0] if view == "front" else V[:, 1]
    px = W / 2 + (a - f["c"][0]) / mpp; py = Hh / 2 - (V[:, 2] - f["c"][1]) / mpp
    im = Image.new('L', (W, Hh), 0); d = ImageDraw.Draw(im)
    Q = np.c_[px, py]
    for tr in Tr: d.polygon([tuple(Q[tr[0]]), tuple(Q[tr[1]]), tuple(Q[tr[2]])], fill=255)
    return np.asarray(im) > 0
def outline(m): return m & ~ndi.binary_erosion(m)
def tile_mask(path):
    im = np.asarray(Image.open(path).convert('RGB'))[:, :W].astype(int)
    m = np.abs(im - np.array([209, 205, 206])).max(2) > 16
    m = ndi.binary_fill_holes(ndi.binary_closing(m, iterations=2)); lab, n = ndi.label(m)
    return lab == (1 + np.argmax(ndi.sum(m, lab, range(1, n + 1))))
CUT = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cuts.json')))
masks = {}
for view in ("front", "side"):
    f = FR[view]; mpp = f["h"] / Hh
    tm = tile_mask(f["tile"]); to = outline(tm)
    c = CUT[view]; keep = np.zeros_like(to)
    keep[c["rowTop"]:c["rowCut"], :] = True
    for x0, y0, x1, y1 in c.get("leaveOut", []): keep[y0:y1, x0:x1] = False
    pts = np.argwhere(to & keep)
    masks[view] = {"tile": tm, "pts": pts, "mpp": mpp}
    for nm, (V, Tr) in {"mine": (P, T), "generated": (G, GT)}.items():
        mm = raster(V, Tr, view); masks[view][nm] = mm
rows = np.where(masks["front"]["tile"].any(1))[0]
headH = (CUT["front"]["chinRow"] - rows.min()) * masks["front"]["mpp"]
tol = 0.02 * headH
REC["outline"] = {"rule": "points: every outline pixel of the sheet's own silhouette (the tile less its ground) between the head's top and a cut row above the collar, the pick left out; for each, the distance to the nearest outline pixel of the head's silhouette in the same picture frame; the share within 2 % of the head's height",
                  "headHeightMm": round(headH * 1000, 1), "within2PercentMm": round(tol * 1000, 2), "cuts": CUT}
def sector(view, pt, ctr):
    ang = (np.degrees(np.arctan2(ctr[0] - pt[0], pt[1] - ctr[1])) + 360) % 360       # 0 = picture right, 90 = up
    return int(ang // 30)
for view in ("front", "side"):
    mv = masks[view]; pts = mv["pts"]; ctr = (CUT[view]["centreRow"], CUT[view]["centreCol"])
    sec = np.array([sector(view, p, ctr) for p in pts])
    for nm in ("mine", "generated"):
        mo = outline(mv[nm]); dt = ndi.distance_transform_edt(~mo) * mv["mpp"]
        d = dt[pts[:, 0], pts[:, 1]]; inside = mv[nm][pts[:, 0], pts[:, 1]]
        sd = np.where(inside, d, -d)                       # + the head's silhouette reaches past the sheet's outline here, - it falls short
        per = []
        for k in range(12):
            m = sec == k
            if m.sum() < 8: continue
            per.append({"sector": k, "fromDeg": k * 30, "points": int(m.sum()), "meanSignedMm": round(float(sd[m].mean()) * 1000, 1), "p95Mm": round(float(np.percentile(d[m], 95)) * 1000, 1), "shareWithin": round(float((d[m] <= tol).mean()), 3)})
        per.sort(key=lambda r: -r["p95Mm"])
        REC["outline"][view + ":" + nm] = {"points": int(len(pts)), "shareWithin2Percent": round(float((d <= tol).mean()), 3), "meanMm": round(float(d.mean()) * 1000, 2), "p95Mm": round(float(np.percentile(d, 95)) * 1000, 2), "sectorsWorstFirst": per}
    # the picture: sheet's tile, with the two outlines over it
    im = np.asarray(Image.open(FR[view]["tile"]).convert('RGB'))[:, :W].copy()
    g = (im * 0.45 + 140).astype(np.uint8)
    for nm, col in (("generated", (0, 90, 255)), ("mine", (255, 40, 40))):
        o = ndi.binary_dilation(outline(mv[nm])); g[o] = col
    o = np.zeros((Hh, W), bool); o[pts[:, 0], pts[:, 1]] = True; g[ndi.binary_dilation(o)] = (0, 0, 0)
    Image.fromarray(g).save(f"{OUT}/outline_{view}.png")

# ---------------------------------------------------------------- my head against the generated surface, by region
rng = np.random.default_rng(1)
a, b, c = G[GT[:, 0]], G[GT[:, 1]], G[GT[:, 2]]
nrm = np.cross(b - a, c - a); area = np.linalg.norm(nrm, axis=1); nrm /= np.maximum(area[:, None], 1e-12)
pick = rng.choice(len(GT), 900000, p=area / area.sum()); r1, r2 = np.sqrt(rng.random(900000)), rng.random(900000)
S = (1 - r1)[:, None] * a[pick] + (r1 * (1 - r2))[:, None] * b[pick] + (r1 * r2)[:, None] * c[pick]
tree = cKDTree(S)
x, y, z = P[:, 0], P[:, 1], P[:, 2]
hair = (part == 6) & skinhair; skin = (part == 0) & skinhair; brow = (part == 7) & skinhair
def on_outline(view):
    mv = masks[view]; f = FR[view]; mpp = mv["mpp"]
    a_ = x if view == "front" else y
    px = np.clip(np.round(W / 2 + (a_ - f["c"][0]) / mpp).astype(int), 0, W - 1); py = np.clip(np.round(Hh / 2 - (z - f["c"][1]) / mpp).astype(int), 0, Hh - 1)
    dt = ndi.distance_transform_edt(~outline(mv["mine"]))
    return dt[py, px] <= 2.0
REG = {
 "skull (hair and forehead skin above the brows, z > 45 mm, ears out)": (hair | skin) & (z > 0.045) & (abs(x) < 0.118),
 "hair's outline (hair points on my silhouette from the front or the side)": hair & (on_outline("front") | on_outline("side")),
 "ears (skin with |x| > 118 mm)": skin & (abs(x) > 0.118),
 "nape (hair and skin behind y 120 mm, z -220 to -90 mm)": (hair | skin) & (y > 0.12) & (z > -0.22) & (z < -0.09),
 "jaw (skin, z -200 to -130 mm, in front of y 50 mm)": skin & (z > -0.20) & (z < -0.13) & (y < 0.05),
 "brow ridge (skin and brows, z 15 to 50 mm, |x| < 100 mm, in front of y -20 mm)": (skin | brow) & (z > 0.015) & (z < 0.05) & (abs(x) < 0.10) & (y < -0.02),
}
REC["againstGenerated"] = {"how": "from each point of my head in the region to the nearest of 900,000 points spread evenly over the generated surface (so no distance is over-read by more than about a millimetre); signed + where my point lies outside the generated surface, - inside", "regions": {}}
for k, m in REG.items():
    d, i = tree.query(P[m]); sg = np.sign(((P[m] - S[i]) * nrm[pick[i]]).sum(1))
    REC["againstGenerated"]["regions"][k] = {"points": int(m.sum()), "meanMm": round(float(d.mean()) * 1000, 1), "p95Mm": round(float(np.percentile(d, 95)) * 1000, 1), "meanSignedMm": round(float((d * sg).mean()) * 1000, 1), "shareOutside": round(float((sg > 0).mean()), 2)}
# ---------------------------------------------------------------- how much of it is the scale: the same placement shrunk about the nose tip
tipM = Mm["noseTip"]
def shares(Gk):
    o = {}
    for view in ("front", "side"):
        mv = masks[view]; pts = mv["pts"]; mk = raster(Gk, GT, view)
        d = (ndi.distance_transform_edt(~outline(mk)) * mv["mpp"])[pts[:, 0], pts[:, 1]]
        o[view] = {"shareWithin2Percent": round(float((d <= tol).mean()), 3), "meanMm": round(float(d.mean()) * 1000, 2), "p95Mm": round(float(np.percentile(d, 95)) * 1000, 2)}
    return o
sweep = {}
for kk in (0.88, 0.90, 0.92, 0.94, 0.96, 0.98):
    sweep[kk] = shares(tipM + kk * (G - tipM))
best = max(sweep, key=lambda q: sweep[q]["front"]["shareWithin2Percent"])
Gb = tipM + best * (G - tipM)
REC["shrunkAboutTheNoseTip"] = {"note": "the generated shape as placed by the marks, then made smaller about the nose tip by a factor; the factor with the highest front share is taken and (b) is read again there", "sweep": {str(q): v for q, v in sweep.items()}, "taken": best, "regions": {}}
a, b, c = Gb[GT[:, 0]], Gb[GT[:, 1]], Gb[GT[:, 2]]
S = (1 - r1)[:, None] * a[pick] + (r1 * (1 - r2))[:, None] * b[pick] + (r1 * r2)[:, None] * c[pick]
tree = cKDTree(S)
for k, m in REG.items():
    d, i = tree.query(P[m]); sg = np.sign(((P[m] - S[i]) * nrm[pick[i]]).sum(1))
    REC["shrunkAboutTheNoseTip"]["regions"][k] = {"points": int(m.sum()), "meanMm": round(float(d.mean()) * 1000, 1), "p95Mm": round(float(np.percentile(d, 95)) * 1000, 1), "meanSignedMm": round(float((d * sg).mean()) * 1000, 1), "shareOutside": round(float((sg > 0).mean()), 2)}
for view in ("front", "side"):
    mv = masks[view]; pts = mv["pts"]
    im = np.asarray(Image.open(FR[view]["tile"]).convert('RGB'))[:, :W].copy(); g = (im * 0.45 + 140).astype(np.uint8)
    for mk, col in ((raster(Gb, GT, view), (0, 90, 255)), (mv["mine"], (255, 40, 40))):
        g[ndi.binary_dilation(outline(mk))] = col
    o = np.zeros((Hh, W), bool); o[pts[:, 0], pts[:, 1]] = True; g[ndi.binary_dilation(o)] = (0, 0, 0)
    Image.fromarray(g).save(f"{OUT}/outline_{view}_shrunk.png")
    # the sectors again for the shrunk placement
    ctr = (CUT[view]["centreRow"], CUT[view]["centreCol"]); sec = np.array([sector(view, p, ctr) for p in pts])
    mk = raster(Gb, GT, view); d = (ndi.distance_transform_edt(~outline(mk)) * mv["mpp"])[pts[:, 0], pts[:, 1]]; sd = np.where(mk[pts[:, 0], pts[:, 1]], d, -d)
    per = [{"sector": q, "fromDeg": q * 30, "points": int((sec == q).sum()), "meanSignedMm": round(float(sd[sec == q].mean()) * 1000, 1), "p95Mm": round(float(np.percentile(d[sec == q], 95)) * 1000, 1)} for q in range(12) if (sec == q).sum() >= 8]
    REC["shrunkAboutTheNoseTip"][view + ":sectorsWorstFirst"] = sorted(per, key=lambda r: -r["p95Mm"])
json.dump(REC, open(f"{OUT}/table.json", "w"), indent=1)
print(json.dumps(REC["placement"], indent=0)); print(json.dumps({k: (v if not isinstance(v, dict) else {a_: b_ for a_, b_ in v.items() if a_ != "sectorsWorstFirst"}) for k, v in REC["outline"].items()})); print(json.dumps(REC["againstGenerated"]["regions"], indent=0))
