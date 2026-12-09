"""open_skin.py <glb> <page read> <name> <x0,y0,x1,y1> [cam=ex,ey,ez,ax,ay,az,fovDeg[,w,h]] [shape=weight ...]: the head's own skin standing INSIDE the mouth's
opening, as the eye of the camera has it. In each sub-px column (8 a px) of the box: the opening runs from the highest to the lowest sub-px
whose nearest surface is a mouth part of the head file (upper teeth, lower teeth, gums, tongue, lining); every sub-px between them whose
nearest surface is the head's skin is counted (cells / 64 = px in area), split by its triangle's kind (showing skin; skin behind the lips)
and by its corners' kind by weight (line_points.py's), with its unlit drawn luma (texel times COLOR_0, Rec. 709 of the sRGB value): how many
px in area read over 60. Also the greatest run of such sub-px down one column and across one row, in px. NOT drawn: the stick, the body,
the room, the light, the mouth builder's fitted piece. Reads; changes no file. The raster is line_points.py's (default camera seat1's).
"""
_old = """lip_mid_read.py <glb> <page read> <name> <x0,y0,x1,y1> [shape=weight ...]: the unlit drawn colour a px in a box of the seat's picture, with the share of each px that is fill.
From paint_sets.py: eye_shows.py with the fill behind the lips split in two: triangles whose fill corners are all "the line's own points"
(lip_shade.py's: skin behind that shares a triangle with the skin before it, places as one across a seam) and triangles with a fill
corner off that line (what lip_shade.py keeps at the lower middle, and on rough B3058 (1)'s points).
Which surface of a built head is nearest THE SEAT'S OWN EYE, px by px, as the page lays the head (reads; changes no file).
  python3 seat_shows.py <vince-head.TIER.glb> <page_weights json of the still> <name of the face> [shape=weight ...]
The camera is proofb29.mjs's seat1: from (0, 1.25, 0.898) at (-0.859, 1.23, 0), 70 degrees high, 1280 x 720 (B5066: the size
that decides); laid as rest_slit_px.py's lay(). The head's place in the room and its weights are the page's own, read by
pipeline/heads/vince/tripo/page_weights.mjs (its json's world and shapes); shape=weight on the line is laid over them.
Each px is cut in 8 x 8 cells; every triangle of the head's mesh is drawn, nearest wins; a count in px is cells / 64.
Kinds and the FLAT paint are flat_shows.py's (texel at the triangle's middle times its points' mean COLOR_0 within 3 levels
of (157, 52, 44); 'behind' = a point in the head node's extras.skinBehindTheLips). The two eyeballs ARE drawn (their own meshes of the head file). NOT drawn: the stick,
the body, the room, the light. So a cell counted here may in the page be behind the stick."""
import sys, io, json, math, numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
from PIL import Image
glb, pw, fname, box = sys.argv[1:5]; over = {a.split("=")[0]: float(a.split("=")[1]) for a in sys.argv[5:] if "=" in a and not a.startswith("cam=")}; CAMA = [a[4:] for a in sys.argv[5:] if a.startswith("cam=")]
g = M.load(glb); h = g["head"]; j = g["json"]; d = json.load(open(pw))
raw = open(glb, "rb").read(); n = int.from_bytes(raw[12:16], "little"); b = raw[20 + n + 8:]
m = j["meshes"][h["node"]["mesh"]]; pr = m["primitives"][0]; at = pr["attributes"]
tex = j["textures"][j["materials"][pr["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]
iv = j["bufferViews"][j["images"][tex["source"]]["bufferView"]]
img = np.asarray(Image.open(io.BytesIO(b[iv.get("byteOffset", 0):iv.get("byteOffset", 0) + iv["byteLength"]])).convert("RGB")).astype(float)
Hh, Ww = img.shape[:2]
UV = g["acc"](at["TEXCOORD_0"]).astype(float); C = g["acc"](at["COLOR_0"]).astype(float); part = h["part"]; T = h["T"]
if C.max() > 1.5: C = C / (65535.0 if C.max() > 255 else 255.0)
ex = h["node"]["extras"]; num = ex["partNumbers"]; behind = np.zeros(len(part), bool); behind[ex["skinBehindTheLips"]] = True
mid = UV[T].mean(1); col = img[np.clip((mid[:, 1] * Hh).astype(int), 0, Hh - 1), np.clip((mid[:, 0] * Ww).astype(int), 0, Ww - 1)] * C[T][:, :, :3].mean(1)
skinT = (part[T] == num["skin"]).all(1); flatT = skinT & (np.abs(col - np.array([157, 52, 44])) <= 3).all(1); behT = behind[T].any(1)
NAMES = ["nothing", "showing skin, its own paint", "showing skin, FLAT paint", "skin behind the lips, its own paint", "skin behind the lips, FLAT paint, the line's own points alone", "upper teeth", "lower teeth", "gums", "tongue", "lining", "another part", "an eyeball", "skin behind the lips, FLAT paint, a corner OFF the line"]
kind = np.full(len(T), 10); p0 = part[T[:, 0]]
kind[skinT & ~behT & ~flatT] = 1; kind[skinT & ~behT & flatT] = 2; kind[skinT & behT & ~flatT] = 3; kind[skinT & behT & flatT] = 4
for nm, k in (("teeth_upper", 5), ("teeth_lower", 6), ("gums", 7), ("tongue", 8), ("mouth_interior", 9)): kind[~skinT & (p0 == num[nm])] = k
key = {}
for i in np.where(part == num["skin"])[0]: key.setdefault(h["P"][i].tobytes(), []).append(i)
pid = np.full(len(part), -1)
for k_, v_ in enumerate(key.values()): pid[v_] = k_
behp = np.zeros(len(key), bool)
for tri in T[skinT]:
    b_ = behind[tri]
    if b_.any() and (~b_).any(): behp[pid[tri[b_]]] = True
line = behind & behp[pid]; Craw = g["acc"](at["COLOR_0"])[:, :3]; fillP = (part == num["skin"]) & (Craw == np.array([157, 52, 44])).all(1)
offT = (fillP & ~line)[T].any(1); kind[(kind == 4) & offT] = 12
print(f"{glb}: fill points behind the lips: the line's own {int((fillP & behind & line).sum())}, off the line {int((fillP & behind & ~line).sum())}; FLAT triangles behind the lips with every fill corner the line's own {int((kind == 4).sum())}, with a fill corner off the line {int((kind == 12).sum())}")
w = dict(d["shapes"]); w.update(over); miss = [k for k in w if k not in h["names"]]
assert not miss, miss
P = M.posed(g, w); Mw = np.array(d["world"], float).reshape(4, 4).T; Pw = P @ Mw[:3, :3].T + Mw[:3, 3]
def quat(q):
    x, y, z, ww = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * ww), 2 * (x * z + y * ww)], [2 * (x * y + z * ww), 1 - 2 * (x * x + z * z), 2 * (y * z - x * ww)], [2 * (x * z - y * ww), 2 * (y * z + x * ww), 1 - 2 * (x * x + y * y)]])
ballsBy = "the page's own places and turns of the two balls" if d.get("balls") else "the balls at the head file's own places and turns under the page's head (the look's turn NOT laid)"
for nd in j["nodes"]:
    if not str(nd.get("name", "")).startswith("eyeball_"): continue
    bp = j["meshes"][nd["mesh"]]["primitives"][0]; Pb = g["acc"](bp["attributes"]["POSITION"]).astype(float); Tb = g["acc"](bp["indices"]).reshape(-1, 3).astype(int)
    if d.get("balls"): Mb = np.array(d["balls"][nd["name"]], float).reshape(4, 4).T
    else:
        L = np.eye(4); L[:3, :3] = quat(nd.get("rotation", [0, 0, 0, 1])) * np.array(nd.get("scale", [1, 1, 1]))[None, :]; L[:3, 3] = nd.get("translation", [0, 0, 0]); Mb = Mw @ L
    T = np.vstack([T, Tb + len(Pw)]); kind = np.r_[kind, np.full(len(Tb), 11)]; Pw = np.vstack([Pw, Pb @ Mb[:3, :3].T + Mb[:3, 3]])
nHead = len(P)
S = 8; cv_ = [float(v) for v in CAMA[0].split(",")] if CAMA else [0, 1.25, 0.898, -0.859, 1.23, 0.0, 70]; eye = np.array(cv_[:3]); aim = np.array(cv_[3:6]); FOV = cv_[6]; WP, HP = (int(cv_[7]), int(cv_[8])) if len(cv_) > 8 else (1280, 720); W, H = WP * S, HP * S; f = aim - eye; f /= np.linalg.norm(f)
r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(FOV) / 2)
v = Pw - eye; Z = v @ f; X = (v @ r / Z / (t * W / H) + 1) / 2 * W; Y = (1 - v @ u / Z / t) / 2 * H
lips = Pw[:nHead][behind].mean(0); mmpx = 2 * float((lips - eye) @ f) * t / HP * 1000
x0b = int(max(np.floor(X.min()) - 1, 0)); y0b = int(max(np.floor(Y.min()) - 1, 0)); wd = int(min(np.ceil(X.max()) + 2, W)) - x0b; ht = int(min(np.ceil(Y.max()) + 2, H)) - y0b
X = X - x0b; Y = Y - y0b; depth = np.full((ht, wd), 1e9); shows = np.zeros((ht, wd), np.uint8); tid = np.full((ht, wd), -1, np.int32); tx = X[T]; ty = Y[T]
for ti in range(len(T)):
    a, bb, c = T[ti]
    xa = max(int(np.floor(tx[ti].min())), 0); xb = min(int(np.ceil(tx[ti].max())), wd - 1); ya = max(int(np.floor(ty[ti].min())), 0); yb = min(int(np.ceil(ty[ti].max())), ht - 1)
    if xa > xb or ya > yb: continue
    den = (Y[bb] - Y[c]) * (X[a] - X[c]) + (X[c] - X[bb]) * (Y[a] - Y[c])
    if abs(den) < 1e-12: continue
    px, py = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
    la = ((Y[bb] - Y[c]) * (px - X[c]) + (X[c] - X[bb]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
    z = 1.0 / (la / Z[a] + lb / Z[bb] + lc / Z[c]); sub = depth[ya:yb + 1, xa:xb + 1]; ok = (la >= 0) & (lb >= 0) & (lc >= 0) & (z < sub)
    sub[ok] = z[ok]; shows[ya:yb + 1, xa:xb + 1][ok] = kind[ti]; tid[ya:yb + 1, xa:xb + 1][ok] = ti


Cq = json.load(open("pipeline/heads/vince/tripo/tripo.json"))["fit"]["lipShade"]; tier_ = d["tier"]
Jm = M.posed(g, {"jawOpen": 1.0}) - M.posed(g, {}); P0 = h["P"]; sk_ = num["skin"]; sb_ = behind & (part == sk_)
low = sb_ & (Jm[:, 1] < Cq["goesWithTheJawUnderM"]) & (np.abs(P0[:, 0]) < Cq["keepLowerMiddleWithinM"])
if tier_ in Cq.get("keepsWhatGoesWithTheJawUnderM", {}): low |= sb_ & (Jm[:, 1] < Cq["keepsWhatGoesWithTheJawUnderM"][tier_])
shaded = sb_ & (C[:, 0] * 255 <= 20.5); T0 = h["T"]
cls = np.full(len(part), 5); cls[sb_] = 4; cls[sb_ & low] = 2; cls[line & sb_ & ~low] = 1; cls[line & sb_ & low] = 3; cls[shaded] = 0
CN = ["shaded", "the line's own (not at the lower middle)", "kept at the lower middle (not the line's own)", "both the line's own and at the lower middle", "skin behind, none of these", "skin before the lips"]
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def enc(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0
bx = [int(v) for v in box.split(",")]; X0, Y0, X1, Y1 = bx
ra = max(Y0 * S - y0b, 0); rb = min((Y1 + 1) * S - y0b, shows.shape[0]); ca = max(X0 * S - x0b, 0); cb = min((X1 + 1) * S - x0b, shows.shape[1])
sub = shows[ra:rb, ca:cb]; tsub = tid[ra:rb, ca:cb]; mouth = np.isin(sub, (5, 6, 7, 8, 9)); skinS = np.isin(sub, (1, 2, 3, 4, 12))
rows_ = np.arange(sub.shape[0])[:, None] * np.ones((1, sub.shape[1]), int); top = np.where(mouth, rows_, 10 ** 9).min(0); bot = np.where(mouth, rows_, -1).max(0)
inside = (rows_ > top[None, :]) & (rows_ < bot[None, :]) & skinS
KN = {1: "showing skin, its own paint", 2: "showing skin, FLAT paint", 3: "skin behind the lips, its own paint", 4: "skin behind the lips, FLAT paint (the line's own points alone)", 12: "skin behind the lips, FLAT paint (a fill corner off the line)"}
print(f"{glb}, {fname}: camera eye {[float(v) for v in eye]}, aim {[float(v) for v in aim]}, {FOV} degrees, {WP} x {HP}; box x {X0}..{X1}, y {Y0}..{Y1}; 1 px is {mmpx:.2f} mm at the lips")
print(f"  the opening (mouth parts nearest the eye): {mouth.sum() / 64:.2f} px in area; columns with any {int(mouth.any(0).sum()) / 8:.1f} px; rows with any {int(mouth.any(1).sum()) / 8:.1f} px")
print(f"  the head's skin inside the opening: {inside.sum() / 64:.2f} px in area; by its triangle's kind: " + "; ".join(f"{KN[k]} {((sub == k) & inside).sum() / 64:.2f}" for k in KN if ((sub == k) & inside).any()))
acc_ = np.zeros(6); over60 = 0; lums = []; fl = 0.0; pxs_ = set()
for rr, cc in zip(*np.nonzero(inside)):
    ti = tsub[rr, cc]; a_, b_, c_ = T[ti]; pxs = ca + cc + 0.5; pys = ra + rr + 0.5; pxs_.add(((ca + cc + x0b) // S, (ra + rr + y0b) // S))
    den = (Y[b_] - Y[c_]) * (X[a_] - X[c_]) + (X[c_] - X[b_]) * (Y[a_] - Y[c_])
    la = ((Y[b_] - Y[c_]) * (pxs - X[c_]) + (X[c_] - X[b_]) * (pys - Y[c_])) / den; lb = ((Y[c_] - Y[a_]) * (pxs - X[c_]) + (X[a_] - X[c_]) * (pys - Y[c_])) / den
    wq = np.array([la / Z[a_], lb / Z[b_], (1 - la - lb) / Z[c_]]); wq /= wq.sum(); uv = wq @ UV[[a_, b_, c_]]; cvx = wq @ C[[a_, b_, c_]][:, :3]
    one = enc(lin(img[min(max(int(uv[1] * Hh), 0), Hh - 1), min(max(int(uv[0] * Ww), 0), Ww - 1)]) * cvx); lu = float(one @ [0.2126, 0.7152, 0.0722]); lums.append(lu); over60 += lu > 60
    for w_, p_ in zip(wq, (a_, b_, c_)): acc_[cls[p_]] += w_ / 64; fl += w_ / 64 * bool(fillP[p_])
print("  by its corners' kind, px in area by weight: " + "; ".join(f"{CN[k]} {acc_[k]:.2f}" for k in range(6) if acc_[k] > 0.005) + f"; of all these the unshaded fill points {fl:.2f}")
if lums:
    lums = np.array(lums); print(f"  unlit drawn luma of those sub-px: over 60: {over60 / 64:.2f} px in area; over 100: {(lums > 100).sum() / 64:.2f}; least {lums.min():.0f}, middle {np.median(lums):.0f}, greatest {lums.max():.0f}; they touch {len(pxs_)} px, x {min(p[0] for p in pxs_)}..{max(p[0] for p in pxs_)}, y {min(p[1] for p in pxs_)}..{max(p[1] for p in pxs_)}")
    def run(m):
        best = 0
        for v in m:
            k = 0
            for q in v:
                k = k + 1 if q else 0; best = max(best, k)
        return best
    print(f"  the greatest run of such sub-px: down one column {run(inside.T) / 8:.2f} px, across one row {run(inside) / 8:.2f} px")
    bright = inside.copy(); bright[inside] = lums > 60
    print(f"  the same of those over luma 60 alone: down one column {run(bright.T) / 8:.2f} px, across one row {run(bright) / 8:.2f} px")
    cols_ = sorted({p[0] for p in pxs_}); print("  px in area a column, x " + str(cols_[0]) + "..: " + " ".join(f"{inside[:, max((x * S - x0b) - ca, 0):(x + 1) * S - x0b - ca].sum() / 64:.1f}" for x in range(cols_[0], cols_[-1] + 1)))
if lums is not None and len(lums) and "where" in sys.argv:
    # what stands over and under the counted skin in its columns, and where on the head that skin is (the file's own places, thousandths)
    over_, under_ = {}, {}; cols = np.nonzero(inside.any(0))[0]
    for cc in cols:
        ko = int(sub[top[cc], cc]); ku = int(sub[bot[cc], cc]); over_[NAMES[ko]] = over_.get(NAMES[ko], 0) + 1; under_[NAMES[ku]] = under_.get(NAMES[ku], 0) + 1
    print("  in the columns counted, the mouth part at the opening's top: " + "; ".join(f"{k} {v / 8:.1f} px of columns" for k, v in over_.items()) + " | at its bottom: " + "; ".join(f"{k} {v / 8:.1f}" for k, v in under_.items()))
    tis = np.unique(tsub[inside]); mid_ = h["P"][T[tis]].mean(1) * 1000; md = np.array([np.median(depth[ra:rb, ca:cb][inside & (tsub == q)]) for q in tis])
    print(f"  that skin is {len(tis)} triangles; the file's x {mid_[:, 0].min():+.1f}..{mid_[:, 0].max():+.1f}, y {mid_[:, 1].min():+.1f}..{mid_[:, 1].max():+.1f}, z {mid_[:, 2].min():+.1f}..{mid_[:, 2].max():+.1f} (thousandths); all the skin behind the lips lies in x {h['P'][behind][:, 0].min() * 1000:+.1f}..{h['P'][behind][:, 0].max() * 1000:+.1f}, y {h['P'][behind][:, 1].min() * 1000:+.1f}..{h['P'][behind][:, 1].max() * 1000:+.1f}, z {h['P'][behind][:, 2].min() * 1000:+.1f}..{h['P'][behind][:, 2].max() * 1000:+.1f}")
    dm = depth[ra:rb, ca:cb]; dtop = np.array([dm[top[cc], cc] for cc in cols]); dbot = np.array([dm[bot[cc], cc] for cc in cols]); dsk = np.array([np.median(dm[inside[:, cc], cc]) for cc in cols])
    print(f"  distance along the eye's line, middle values over those columns: the skin {np.median(dsk) * 1000:.1f}, the mouth part over it {np.median(dtop) * 1000:.1f}, the mouth part under it {np.median(dbot) * 1000:.1f} (thousandths of the room's unit)")
if lums is not None and len(lums) and "where" in sys.argv:
    lowest = np.where(inside, rows_, -1).max(0); highest = np.where(inside, rows_, 10 ** 9).min(0); und = mouth & (rows_ > lowest[None, :]) & inside.any(0)[None, :]; ovr = mouth & (rows_ < highest[None, :]) & inside.any(0)[None, :]
    def bb(m): r_, c_ = np.nonzero(m); return f"x {(c_.min() + ca + x0b) // S}..{(c_.max() + ca + x0b) // S}, y {(r_.min() + ra + y0b) // S}..{(r_.max() + ra + y0b) // S}" if len(r_) else "none"
    print(f"  mouth parts nearest the eye UNDER the counted skin in its columns: {und.sum() / 64:.2f} px in area ({bb(und)}): " + "; ".join(f"{NAMES[k]} {((sub == k) & und).sum() / 64:.2f}" for k in (5, 6, 7, 8, 9) if ((sub == k) & und).any()) + f" | OVER it: {ovr.sum() / 64:.2f} px ({bb(ovr)}): " + "; ".join(f"{NAMES[k]} {((sub == k) & ovr).sum() / 64:.2f}" for k in (5, 6, 7, 8, 9) if ((sub == k) & ovr).any()))
    print(f"  the whole opening by part, px in area: " + "; ".join(f"{NAMES[k]} {(sub == k).sum() / 64:.2f}" for k in (5, 6, 7, 8, 9)) + f"; its box {bb(mouth)}")
if "behind" in sys.argv:
    # the skin BEHIND the lips nearest the eye anywhere in the box (not only between mouth parts), by its unlit luma and its corners' kind
    bsub = np.isin(sub, (3, 4, 12)); accb = np.zeros(6); lb_ = []; cells = []; flb = 0.0
    for rr, cc in zip(*np.nonzero(bsub)):
        ti = tsub[rr, cc]; a_, b_, c_ = T[ti]; pxs = ca + cc + 0.5; pys = ra + rr + 0.5
        den = (Y[b_] - Y[c_]) * (X[a_] - X[c_]) + (X[c_] - X[b_]) * (Y[a_] - Y[c_])
        la = ((Y[b_] - Y[c_]) * (pxs - X[c_]) + (X[c_] - X[b_]) * (pys - Y[c_])) / den; lb2 = ((Y[c_] - Y[a_]) * (pxs - X[c_]) + (X[a_] - X[c_]) * (pys - Y[c_])) / den
        wq = np.array([la / Z[a_], lb2 / Z[b_], (1 - la - lb2) / Z[c_]]); wq /= wq.sum(); uv = wq @ UV[[a_, b_, c_]]; cvx = wq @ C[[a_, b_, c_]][:, :3]
        one = enc(lin(img[min(max(int(uv[1] * Hh), 0), Hh - 1), min(max(int(uv[0] * Ww), 0), Ww - 1)]) * cvx); lu = float(one @ [0.2126, 0.7152, 0.0722]); lb_.append(lu); cells.append((rr, cc))
        if lu > 60:
            for w_, p_ in zip(wq, (a_, b_, c_)): accb[cls[p_]] += w_ / 64; flb += w_ / 64 * bool(fillP[p_])
    lb_ = np.array(lb_); fwd = Mw[:3, :3] @ np.array([0, 0, 1.0]); fwd /= np.linalg.norm(fwd); te = eye - Mw[:3, 3]; yaw = math.degrees(math.atan2(fwd[0], fwd[2]) - math.atan2(te[0], te[2]))
    print(f"  the head's own front (the file's +z as the page turns it) stands {abs((yaw + 180) % 360 - 180):.1f} degrees of yaw off the line to the eye")
    print(f"  the skin behind the lips nearest the eye, anywhere in the box: {bsub.sum() / 64:.2f} px in area; of it unlit luma over 60: {(lb_ > 60).sum() / 64:.2f}; over 100: {(lb_ > 100).sum() / 64:.2f}")
    if (lb_ > 60).any():
        br = np.zeros_like(bsub); 
        for (rr, cc), lu in zip(cells, lb_): br[rr, cc] = lu > 60
        r_, c_ = np.nonzero(br); print(f"  the part over luma 60: box x {(c_.min() + ca + x0b) // S}..{(c_.max() + ca + x0b) // S}, y {(r_.min() + ra + y0b) // S}..{(r_.max() + ra + y0b) // S}; by its corners' kind, px in area by weight: " + "; ".join(f"{CN[k]} {accb[k]:.2f}" for k in range(6) if accb[k] > 0.005) + f"; of these the unshaded fill points {flb:.2f}")
        # inside the opening's box only (between the opening's first and last column and row)
        mr, mc = np.nonzero(mouth)
        if len(mr): inb = br[mr.min():mr.max() + 1, mc.min():mc.max() + 1]; print(f"  of it inside the box of the opening (x {(mc.min() + ca + x0b) // S}..{(mc.max() + ca + x0b) // S}, y {(mr.min() + ra + y0b) // S}..{(mr.max() + ra + y0b) // S}): {inb.sum() / 64:.2f} px in area")
