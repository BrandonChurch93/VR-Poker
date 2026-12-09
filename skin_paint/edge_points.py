"""edge_points.py <glb> <page read> <name> <x0,y0,x1,y1> <D json> [make] [shape=weight ...]: the SHOWING lips' own points (head's skin NOT named behind the lips).
With make: under the px of the box, the showing skin's share split by ring: ring 1 = a showing point that shares a triangle with a point
behind the lips (places as one across a seam), ring 2 = shares a triangle with ring 1, further = the rest; how many of those places are
ALSO the place of a point behind the lips (a seam's twin); their COLOR_0 as the file has it; and D (the ring 1 and ring 2 places under the
box) is written to <D json>. Without make: D is read, and the weight D's points carry in px in area over the box of this pose is summed,
with the px they touch. Reads; changes no head file. The raster and the kinds are line_points.py's.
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
glb, pw, fname, box = sys.argv[1:5]; over = {a.split("=")[0]: float(a.split("=")[1]) for a in sys.argv[5:] if "=" in a}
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


Cq = json.load(open("pipeline/heads/vince/tripo/tripo.json"))["fit"]["lipShade"]; tier_ = d["tier"]
Jm = M.posed(g, {"jawOpen": 1.0}) - M.posed(g, {}); P0 = h["P"]; sk_ = num["skin"]; sb_ = behind & (part == sk_)
low = sb_ & (Jm[:, 1] < Cq["goesWithTheJawUnderM"]) & (np.abs(P0[:, 0]) < Cq["keepLowerMiddleWithinM"])
if tier_ in Cq.get("keepsWhatGoesWithTheJawUnderM", {}): low |= sb_ & (Jm[:, 1] < Cq["keepsWhatGoesWithTheJawUnderM"][tier_])
shaded = sb_ & (C[:, 0] * 255 <= 20.5); T0 = h["T"]
cls = np.full(len(part), 5); cls[sb_] = 4; cls[sb_ & low] = 2; cls[line & sb_ & ~low] = 1; cls[line & sb_ & low] = 3; cls[shaded] = 0
CN = ["shaded", "the line's own (not at the lower middle)", "kept at the lower middle (not the line's own)", "both the line's own and at the lower middle", "skin behind, none of these", "skin before the lips"]
args = sys.argv[5:]; Dp = args[0]; MAKE = "make" in args
skin = part == sk_; show = skin & ~behind; behPl = np.zeros(len(key), bool); behPl[pid[sb_]] = True
r1pl = np.zeros(len(key), bool); Ts = T0[(part[T0] == sk_).all(1)]
for tri in Ts:
    pb = behPl[pid[tri]] | behind[tri]
    if pb.any() and (~behind[tri]).any(): r1pl[pid[tri[~behind[tri]]]] = True
r2pl = np.zeros(len(key), bool)
for tri in Ts:
    q = r1pl[pid[tri]] & ~behind[tri]
    if q.any(): r2pl[pid[tri[~behind[tri]]]] = True
r2pl &= ~r1pl
ring = np.full(len(part), 0); ring[show] = 3; ring[show & r2pl[pid]] = 2; ring[show & r1pl[pid]] = 1
RN = ["", "ring 1", "ring 2", "further"]
bx = [int(v) for v in box.split(",")]; X0, Y0, X1, Y1 = bx
D = set(json.load(open(Dp))) if not MAKE else set(); found = {1: set(), 2: set(), 3: set()}; dsum = 0.0; dpx = 0; dmax = 0.0; dhalf = 0
print(f"{glb}, {fname}: px x {X0}..{X1}, y {Y0}..{Y1}")
for yy in range(Y0, Y1 + 1):
    for xx in range(X0, X1 + 1):
        r0 = yy * S - y0b; c0 = xx * S - x0b; acc_ = np.zeros(4); dw = 0.0
        for sy in range(S):
            for sx in range(S):
                if r0 < 0 or c0 < 0 or r0 + sy >= tid.shape[0] or c0 + sx >= tid.shape[1]: continue
                ti = tid[r0 + sy, c0 + sx]
                if ti < 0 or T[ti].max() >= nHead or not (part[T[ti]] == sk_).all(): continue
                a_, b_, c_ = T[ti]; pxs = c0 + sx + 0.5; pys = r0 + sy + 0.5
                den = (Y[b_] - Y[c_]) * (X[a_] - X[c_]) + (X[c_] - X[b_]) * (Y[a_] - Y[c_])
                la = ((Y[b_] - Y[c_]) * (pxs - X[c_]) + (X[c_] - X[b_]) * (pys - Y[c_])) / den; lb = ((Y[c_] - Y[a_]) * (pxs - X[c_]) + (X[a_] - X[c_]) * (pys - Y[c_])) / den
                wq = np.array([la / Z[a_], lb / Z[b_], (1 - la - lb) / Z[c_]]); wq /= wq.sum()
                for w_, p_ in zip(wq, (a_, b_, c_)):
                    acc_[ring[p_]] += w_ / 64
                    if ring[p_]: found[int(ring[p_])].add(int(pid[p_]))
                    if ring[p_] and int(pid[p_]) in D: dw += w_ / 64
        dsum += dw; dpx += dw > 0.005; dmax = max(dmax, dw); dhalf += dw > 0.5
        if MAKE: print(f"  ({xx},{yy}) the showing lips' points: " + "; ".join(f"{RN[k]} {acc_[k] * 100:.0f}" for k in (1, 2, 3)) + f" | behind the lips {acc_[0] * 100:.0f}")
if MAKE:
    for k in (1, 2, 3):
        pl = sorted(found[k]); twin = sum(bool(behPl[p]) for p in pl); cols = sorted({tuple(int(v) for v in Craw[i]) for i in np.where(show & np.isin(pid, pl))[0]}) if pl else []
        print(f"  {RN[k]}: {len(pl)} places under the box, {twin} of them also the place of a point behind the lips; COLOR_0 as the file has it on them: {len(cols)} values, first {cols[:4]}")
    for p in sorted(found[1] | found[2]):
        i = int(np.where(show & (pid == p))[0][0]); print(f"    place {p}: point {i} (of {int((show & (pid == p)).sum())} at the place), the file's x {P0[i, 0] * 1000:+.2f} mm, y {P0[i, 1] * 1000:+.2f} mm, z {P0[i, 2] * 1000:+.2f} mm; its move at jawOpen 1: down {-Jm[i, 1] * 1000:.2f} mm")
    json.dump(sorted(found[1] | found[2]), open(Dp, "w")); print(f"  D = ring 1 and ring 2 places under the box: {len(found[1] | found[2])}, written to {Dp}")
else:
    print(f"  D ({len(D)} places): weight {dsum:.2f} px in area, on {dpx} px, {dhalf} px more than half, the fullest px {dmax:.2f}")
if not MAKE and "crest" in args:
    # where D's points stand on lip_crest_lit.json's own still (the same eye, aimed at -0.827, 1.26, 0, 13.3 degrees upright, 1280 x 720)
    f2 = np.array([-0.827, 1.26, 0.0]) - eye; f2 /= np.linalg.norm(f2); r2 = np.cross(f2, [0, 1, 0]); r2 /= np.linalg.norm(r2); u2 = np.cross(r2, f2); t2 = math.tan(math.radians(13.3) / 2)
    K = json.load(open("pipeline/heads/vince/tripo/lip_crest_lit.json"))
    print("  D's points on lip_crest_lit.json's still (same eye, its own aim and 13.3 degrees): boxes " + "; ".join(f"{k} {K[k]['boxPx']}" for k in ("underTheLowerRow", "theLeftCornersFold", "theRightCornersFold", "overTheUpperRow")))
    for p in sorted(D):
        i = int(np.where(show & (pid == p))[0][0]); v2 = Pw[i] - eye; z2 = v2 @ f2; x2 = (v2 @ r2 / z2 / (t2 * 1280 / 720) + 1) / 2 * 1280; y2 = (1 - v2 @ u2 / z2 / t2) / 2 * 720
        print(f"    place {p}: px ({x2:.1f}, {y2:.1f})")
