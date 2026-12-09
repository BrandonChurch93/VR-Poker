"""shade_sum.py <glb> <page read> <name> <x0,y0,x1,y1> [cam=ex,ey,ez,ax,ay,az,fovDeg[,w,h]] [box=name:x0,y0,x1,y1 ...] [shape=weight ...]
A SUM WITH NO BUILD (lead's B5285 (3)): what would change in a view if the places lip_shade.py keeps bright "at the lower middle" and
that are NOT the line's own (place_views.py's kind 2; rough 26, film 81) were shaded as lip_shade.py shades (COLOR_0's three colours
times tripo.json's fit.lipShade.factor, rounded to the byte). No file is written, no head is built, no page is drawn.
THE RECIPE (written before any of its numbers was read, after B5285):
  the raster and the camera argument are place_views.py's (8 x 8 cells a px, nearest wins; the stick, the body, the room and the light
  are NOT drawn, so a px counted here may in the page be behind the stick, and a px's change is of the UNLIT drawn colour);
  the set is split in two: "the middle's" = skin behind the lips, jawOpen's move under goesWithTheJawUnderM, within
  keepLowerMiddleWithinM of the middle at rest, not the line's own (lip_shade.py's first keep); "the wall's" = on a tier that
  keepsWhatGoesWithTheJawUnderM names, skin behind whose jawOpen move goes down by more than that, not the middle's, not the line's
  own (tripo.json's note names this keep as the lead's B3058 (1));
  a px "holds" the set when a cell of it shows a triangle with a corner in the set; its weight is that corner's share of the cell;
  a px's unlit colour is the mean, in linear light, over its cells that show the head's mesh, of the texel times COLOR_0, written as
  sRGB of 255 and rounded; "changed" = that rounded colour differs in any of its three numbers between the file as it is and the
  file with the set shaded; "by more than 8" as lip_shade_row.py's.
Printed for each of the two sets and for both together: places, weight, px that hold it, px changed, px changed by more than 8,
the greatest change, their box; and, where box= is given, the px changed inside each named box and outside every box named with a
leading + (lip_shade_row.py's three boxes are given so). Reads; changes no file.
"""
import sys, io, json, math, numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
from PIL import Image
glb, pw, fname, box = sys.argv[1:5]; over = {a.split("=")[0]: float(a.split("=")[1]) for a in sys.argv[5:] if "=" in a and not a.startswith(("cam=", "out=", "box="))}; CAMA = [a[4:] for a in sys.argv[5:] if a.startswith("cam=")]; BOXES = [a[4:] for a in sys.argv[5:] if a.startswith("box=")]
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
kp_ = Cq.get("keepsWhatGoesWithTheJawUnderM", {})
midS = sb_ & (Jm[:, 1] < Cq["goesWithTheJawUnderM"]) & (np.abs(P0[:, 0]) < Cq["keepLowerMiddleWithinM"]) & ~line
wallS = (sb_ & (Jm[:, 1] < kp_[tier_]) & ~midS & ~line) if tier_ in kp_ else np.zeros(len(part), bool)
assert ((midS | wallS) == (cls == 2)).all() or shaded[midS | wallS].any(), "the two sets are not place_views.py's kind 2"
Cb = np.asarray(g["acc"](at["COLOR_0"]))[:, :3].astype(float); assert Cb.max() <= 255
bx = [int(v) for v in box.split(",")]; X0, Y0, X1, Y1 = bx
ra = max(Y0 * S - y0b, 0); rb = min((Y1 + 1) * S - y0b, tid.shape[0]); ca = max(X0 * S - x0b, 0); cb = min((X1 + 1) * S - x0b, tid.shape[1])
tsub = tid[ra:rb, ca:cb]; headT = np.zeros(len(T), bool); headT[:len(T0)] = True
unit = f"1 px is {mmpx:.2f} of the file's thousandths at the lips"
print(f"{glb}, {fname}: camera {FOV} degrees, {WP} x {HP}, {unit}; read in the box x {X0}..{X1}, y {Y0}..{Y1}; factor {Cq['factor']}")
NB = [(b.split(":")[0], [int(v) for v in b.split(":")[1].split(",")]) for b in BOXES]
for nm, SET in (("the middle's (lip_shade.py's first keep, not the line's own)", midS), ("the wall's (the keep tripo.json names B3058 (1), not the line's own)", wallS), ("both together", midS | wallS)):
    npl = len(set(pid[np.nonzero(SET)[0]].tolist()))
    if not SET.any(): print(f"  {nm}: 0 points on this tier"); continue
    inT = np.zeros(len(T), bool); inT[:len(T0)] = SET[T0].any(1)
    rr, cc = np.nonzero((tsub >= 0) & inT[np.clip(tsub, 0, None)])
    if not len(rr): print(f"  {nm}: {int(SET.sum())} points, {npl} places; 0 cells of the box show it: 0 px hold it, 0 px changed"); continue
    pxid = ((ra + rr + y0b) // S) * WP + (ca + cc + x0b) // S; hold = np.unique(pxid)
    # every cell of the px that hold the set
    R, Cc = np.nonzero(tsub >= 0); allpx = ((ra + R + y0b) // S) * WP + (ca + Cc + x0b) // S; ok = np.isin(allpx, hold) & headT[tsub[R, Cc]]; R, Cc, allpx = R[ok], Cc[ok], allpx[ok]
    ti = tsub[R, Cc]; a_, b_, c_ = T[ti].T; pxs = ca + Cc + 0.5; pys = ra + R + 0.5
    den = (Y[b_] - Y[c_]) * (X[a_] - X[c_]) + (X[c_] - X[b_]) * (Y[a_] - Y[c_])
    la = ((Y[b_] - Y[c_]) * (pxs - X[c_]) + (X[c_] - X[b_]) * (pys - Y[c_])) / den; lb = ((Y[c_] - Y[a_]) * (pxs - X[c_]) + (X[a_] - X[c_]) * (pys - Y[c_])) / den
    wq = np.stack([la / Z[a_], lb / Z[b_], (1 - la - lb) / Z[c_]], 1); wq /= wq.sum(1)[:, None]
    uv = wq[:, 0:1] * UV[a_] + wq[:, 1:2] * UV[b_] + wq[:, 2:3] * UV[c_]
    tex_ = lin(img[np.clip((uv[:, 1] * Hh).astype(int), 0, Hh - 1), np.clip((uv[:, 0] * Ww).astype(int), 0, Ww - 1)])
    Ca = Cb.copy(); Ca[SET] = np.round(Ca[SET] * Cq["factor"])
    def colour(CC): return tex_ * ((wq[:, 0:1] * CC[a_] + wq[:, 1:2] * CC[b_] + wq[:, 2:3] * CC[c_]) / 255.0)
    inv = np.searchsorted(hold, allpx); cnt = np.bincount(inv, minlength=len(hold)).astype(float)
    def pxmean(v): return np.stack([np.bincount(inv, weights=v[:, k], minlength=len(hold)) for k in range(3)], 1) / cnt[:, None]
    before = np.round(enc(pxmean(colour(Cb)))); after = np.round(enc(pxmean(colour(Ca)))); dd = np.abs(before - after).max(1)
    wgt = (wq * SET[np.stack([a_, b_, c_], 1)]).sum(1).sum() / 64
    hy, hx = hold // WP, hold % WP; ch = dd > 0
    line_ = f"  {nm}: {int(SET.sum())} points, {npl} places; weight {wgt:.2f} px in area; px that hold it {len(hold)}; px CHANGED {int(ch.sum())}; by more than 8 of 255: {int((dd > 8).sum())}; the greatest change {int(dd.max())}"
    if ch.any(): line_ += f"; the changed px's box x {int(hx[ch].min())}..{int(hx[ch].max())}, y {int(hy[ch].min())}..{int(hy[ch].max())}"
    print(line_)
    if NB:
        outside = ch.copy(); parts = []
        for bn, (bx0, by0, bx1, by1) in NB:
            ins = (hx >= bx0) & (hx < bx1) & (hy >= by0) & (hy < by1); parts.append(f"{bn.lstrip('+')} [{bx0},{by0},{bx1},{by1}] {int((ch & ins).sum())}")
            if bn.startswith("+"): outside &= ~ins
        print(f"      px changed in each box: " + "; ".join(parts) + f" | px changed OUTSIDE the boxes marked + (lip_shade_row.py's first count, here of the unlit colour): {int(outside.sum())}, by more than 8: {int((outside & (dd > 8)).sum())}" + (f", their box x {int(hx[outside].min())}..{int(hx[outside].max())}, y {int(hy[outside].min())}..{int(hy[outside].max())}" if outside.any() else ""))
