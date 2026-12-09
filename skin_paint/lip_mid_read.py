"""lip_mid_read.py <glb> <page read> <name> <x0,y0,x1,y1> [shape=weight ...]: the unlit drawn colour a px in a box of the seat's picture, with the share of each px that is fill.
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
glb, pw, fname, box = sys.argv[1:5]; over = {a.split("=")[0]: float(a.split("=")[1]) for a in sys.argv[5:]}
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
S = 8; W, H = 1280 * S, 720 * S; eye = np.array([0, 1.25, 0.898]); aim = np.array([-0.859, 1.23, 0.0]); f = aim - eye; f /= np.linalg.norm(f)
r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(70) / 2)
v = Pw - eye; Z = v @ f; X = (v @ r / Z / (t * W / H) + 1) / 2 * W; Y = (1 - v @ u / Z / t) / 2 * H
lips = Pw[:nHead][behind].mean(0); mmpx = 2 * float((lips - eye) @ f) * t / 720 * 1000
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

# the unlit drawn colour of each sub-px of the head's own mesh: the texel (sRGB to linear) times COLOR_0 (linear), barycentric
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def enc(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0
TABLE = not box.startswith("n"); bx = [int(v) for v in box.lstrip("n").split(",")]; X0, Y0, X1, Y1 = bx
out = []; lum = np.zeros((Y1 - Y0 + 1, X1 - X0 + 1)); rgb = np.zeros((Y1 - Y0 + 1, X1 - X0 + 1, 3)); share = np.zeros((Y1 - Y0 + 1, X1 - X0 + 1, len(NAMES)))
for yy in range(Y0, Y1 + 1):
    for xx in range(X0, X1 + 1):
        r0 = yy * S - y0b; c0 = xx * S - x0b; tt = tid[r0:r0 + S, c0:c0 + S]; kk = shows[r0:r0 + S, c0:c0 + S]; acc_ = np.zeros(3); nn = 0
        for sy in range(S):
            for sx in range(S):
                if r0 < 0 or c0 < 0 or sy >= tt.shape[0] or sx >= tt.shape[1]: continue
                ti = tt[sy, sx]
                if ti < 0 or T[ti].max() >= nHead: continue
                a_, b_, c_ = T[ti]; pxs = c0 + sx + 0.5; pys = r0 + sy + 0.5
                den = (Y[b_] - Y[c_]) * (X[a_] - X[c_]) + (X[c_] - X[b_]) * (Y[a_] - Y[c_])
                la = ((Y[b_] - Y[c_]) * (pxs - X[c_]) + (X[c_] - X[b_]) * (pys - Y[c_])) / den; lb = ((Y[c_] - Y[a_]) * (pxs - X[c_]) + (X[a_] - X[c_]) * (pys - Y[c_])) / den; lc = 1 - la - lb
                wq = np.array([la / Z[a_], lb / Z[b_], lc / Z[c_]]); wq /= wq.sum(); uv = wq @ UV[[a_, b_, c_]]; cv = wq @ C[[a_, b_, c_]][:, :3]
                one_ = lin(img[min(max(int(uv[1] * Hh), 0), Hh - 1), min(max(int(uv[0] * Ww), 0), Ww - 1)]) * cv; acc_ += one_; nn += 1
                if kk[sy, sx] in (3, 4, 12): e1 = enc(one_); out.append((int(kk[sy, sx]), 0.2126 * e1[0] + 0.7152 * e1[1] + 0.0722 * e1[2], int((C[[a_, b_, c_]][:, 0] * 255 <= 20.5).sum()), xx, yy))
                share[yy - Y0, xx - X0, kk[sy, sx]] += 1
        if nn: e = enc(acc_ / nn); rgb[yy - Y0, xx - X0] = e; lum[yy - Y0, xx - X0] = 0.2126 * e[0] + 0.7152 * e[1] + 0.0722 * e[2]
o = np.array(out)
if len(o):
    print(f"{glb}, {fname}: skin behind the lips nearest the seat's eye inside the box x {X0}..{X1}, y {Y0}..{Y1}: {len(o) / 64:.2f} px in area. By its triangle's corners that lip_shade shaded (COLOR_0 red byte 20 or under):")
    for nsh, nm in ((3, "all three shaded"), (2, "two shaded"), (1, "one shaded"), (0, "none shaded")):
        q_ = o[o[:, 2] == nsh]
        if len(q_): print(f"    {nm}: {len(q_) / 64:.2f} px in area (FLAT fill triangles {(q_[:, 0] != 3).sum() / 64:.2f}); unlit luma least {q_[:, 1].min():.0f}, middle {np.median(q_[:, 1]):.0f}, greatest {q_[:, 1].max():.0f}; x {int(q_[:, 3].min())}..{int(q_[:, 3].max())}, y {int(q_[:, 4].min())}..{int(q_[:, 4].max())}")
        else: print(f"    {nm}: 0 px")
import os
if os.environ.get("LMR_DUMP"): np.savez(os.environ["LMR_DUMP"], rgb=rgb, share=share, box=np.array(bx))  # the box's unlit R, G, B and shares, for a reader of redness (Report 47)
if not TABLE: sys.exit(0)
print(f"{glb}, {fname}: the unlit drawn colour (texel times COLOR_0, mean of 64 sub-px in linear light, written as sRGB of 255), px x {X0}..{X1}, y {Y0}..{Y1}; Rec. 709 luma a px:")
print("      x " + " ".join(f"{x:3d}" for x in range(X0, X1 + 1)))
for yy in range(Y0, Y1 + 1): print(f"  y {yy} " + " ".join(f"{lum[yy - Y0, xx - X0]:3.0f}" for xx in range(X0, X1 + 1)))
print("  the share of each px that is FLAT fill behind the lips (kinds 4 and 12), in hundredths:")
for yy in range(Y0, Y1 + 1): print(f"  y {yy} " + " ".join(f"{(share[yy - Y0, xx - X0, 4] + share[yy - Y0, xx - X0, 12]) / 64 * 100:3.0f}" for xx in range(X0, X1 + 1)))
print("  the share of each px that is skin behind the lips in its own (shaded) paint (kind 3), in hundredths:")
for yy in range(Y0, Y1 + 1): print(f"  y {yy} " + " ".join(f"{share[yy - Y0, xx - X0, 3] / 64 * 100:3.0f}" for xx in range(X0, X1 + 1)))
print("  R, G, B of the px with any FLAT fill:")
for yy in range(Y0, Y1 + 1):
    for xx in range(X0, X1 + 1):
        fs = (share[yy - Y0, xx - X0, 4] + share[yy - Y0, xx - X0, 12]) / 64
        if fs > 0: print(f"    ({xx},{yy}) fill {fs:.2f}, behind in its own paint {share[yy - Y0, xx - X0, 3] / 64:.2f}: ({rgb[yy - Y0, xx - X0, 0]:.0f},{rgb[yy - Y0, xx - X0, 1]:.0f},{rgb[yy - Y0, xx - X0, 2]:.0f}) luma {lum[yy - Y0, xx - X0]:.0f}")
if (X1 - X0 + 1) * (Y1 - Y0 + 1) <= 80:
    print("  every px of the box by what is nearest the eye (shares of the px):")
    for yy in range(Y0, Y1 + 1):
        for xx in range(X0, X1 + 1):
            sh = share[yy - Y0, xx - X0] / 64
            print(f"    ({xx},{yy}) luma {lum[yy - Y0, xx - X0]:.0f} ({rgb[yy - Y0, xx - X0, 0]:.0f},{rgb[yy - Y0, xx - X0, 1]:.0f},{rgb[yy - Y0, xx - X0, 2]:.0f}): " + "; ".join(f"{NAMES[k]} {sh[k]:.2f}" for k in range(len(NAMES)) if sh[k] > 0))
ov = []
for xx in range(X0, X1 + 1):
    col_ = share[:, xx - X0] / 64; tt_ = np.nonzero(col_[:, 5] >= 0.3)[0]
    if not len(tt_): continue
    for yi in range(0, tt_[0]):
        if col_[yi, 9] >= 0.5: ov.append((xx, Y0 + yi, lum[yi, xx - X0], col_[yi, 9]))
print(f"  px of the box that are half or more the lining and stand ABOVE their column's highest px holding 0.3 or more of the upper teeth: {len(ov)}" + ("" if not ov else ": " + "; ".join(f"({x},{y}) luma {l:.0f}, lining {q_:.2f}" for x, y, l, q_ in ov)))
xm = (X0 + X1) / 2.0
for nm_, sel in (("the picture's left half of the box", lambda x: x < xm), ("the picture's right half", lambda x: x >= xm)):
    dk = [(xx, yy) for yy in range(Y0, Y1 + 1) for xx in range(X0, X1 + 1) if sel(xx) and 0 < lum[yy - Y0, xx - X0] < 70 and share[yy - Y0, xx - X0].sum() >= 32]
    if not dk: print(f"  px under luma 70 (half or more on the head's mesh), {nm_}: 0"); continue
    sh = np.sum([share[y - Y0, x - X0] for x, y in dk], 0) / 64
    print(f"  px under luma 70 (half or more on the head's mesh), {nm_}: {len(dk)} (x {min(x for x, y in dk)}..{max(x for x, y in dk)}, y {min(y for x, y in dk)}..{max(y for x, y in dk)}; under luma 35: {sum(1 for x, y in dk if lum[y - Y0, x - X0] < 35)}); what is nearest the eye in them, px in area: " + "; ".join(f"{NAMES[k]} {sh[k]:.2f}" for k in range(len(NAMES)) if sh[k] > 0))
