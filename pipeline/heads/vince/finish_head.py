"""Vince's head, second half: from the warped template (build_geometry.py) to the finished head as numbers.
Hooded rest lids, eyeballs, the clay sculpt, tongue, brows, hair, toothpick, the missing shapes, colours, and the
measurements (surface stretch per shape, eyeball through lid). System Python (numpy); no Blender, no sheet is read.

  python3 pipeline/heads/vince/finish_head.py <folder with warped.npz>

Writes <folder>/head.npz, <folder>/geometry.json and the three pictures of maps.py.
"""
import json, math, os, sys, time
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import maps  # noqa: E402
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
OUT = sys.argv[1]
CFG = json.load(open(os.path.join(ROOT, "config", "showcase.json")))
LOOK = json.load(open(os.path.join(ROOT, "pipeline", "blender", "look", "look.json")))
SPEECH = json.load(open(os.path.join(ROOT, "pipeline", "blender", "look", "speech_from_units.json")))
SC = json.load(open(os.path.join(HERE, "sculpt.json")))
FIT = json.load(open(os.path.join(OUT, "fit.json")))
_s = CFG["faces"]["shapes"]
NAMES = list(_s["arkit"]) + list(_s["visemes"]) + list(_s["extras"]["Vince"])
REC = {"notes": []}
T0 = time.time()


def lap(s):
    print(f"[{time.time() - T0:6.1f}s] {s}", flush=True)


def smooth(a, b, x):
    t = np.clip((np.asarray(x, dtype=float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def tris_of(polys):
    out = []
    for p in polys:
        for k in range(1, len(p) - 1):
            out.append((p[0], p[k], p[k + 1]))
    return np.array(out, dtype=np.int64)


def first_hit_y(xz, V, tris):
    """for each (x, z): the frontmost (least y) place where a line along y meets the triangles: y, triangle, weights."""
    A, B, C = V[tris[:, 0]], V[tris[:, 1]], V[tris[:, 2]]
    lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
    Y = np.full(len(xz), np.nan); TI = -np.ones(len(xz), dtype=np.int64); BW = np.zeros((len(xz), 3))
    for i, (x, z) in enumerate(xz):
        m = np.where((lo[:, 0] <= x) & (hi[:, 0] >= x) & (lo[:, 2] <= z) & (hi[:, 2] >= z))[0]
        if not len(m):
            continue
        a, b, c = A[m], B[m], C[m]
        d = (b[:, 2] - c[:, 2]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 2] - c[:, 2])
        ok = np.abs(d) > 1e-14
        d = np.where(ok, d, 1)
        w0 = ((b[:, 2] - c[:, 2]) * (x - c[:, 0]) + (c[:, 0] - b[:, 0]) * (z - c[:, 2])) / d
        w1 = ((c[:, 2] - a[:, 2]) * (x - c[:, 0]) + (a[:, 0] - c[:, 0]) * (z - c[:, 2])) / d
        w2 = 1 - w0 - w1
        inside = ok & (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9)
        if not inside.any():
            continue
        y = w0 * a[:, 1] + w1 * b[:, 1] + w2 * c[:, 1]
        y[~inside] = np.inf
        k = int(np.argmin(y))
        Y[i], TI[i], BW[i] = y[k], m[k], (w0[k], w1[k], w2[k])
    return Y, TI, BW


def eye_showing(P, tris, e, n=41):
    """the share of the eyeball's front (as seen from straight ahead, within 0.85 of its radius) that no skin covers, and the tallest open column."""
    g = np.linspace(-0.85, 0.85, n) * e["r"]
    gx, gz = np.meshgrid(g, g)
    m = gx ** 2 + gz ** 2 < (0.85 * e["r"]) ** 2
    pts = np.c_[e["c"][0] + gx[m], e["c"][2] + gz[m]]
    yb = e["c"][1] - np.sqrt(e["r"] ** 2 - gx[m] ** 2 - gz[m] ** 2)
    sel = (np.abs(P[tris][:, :, 0] - e["c"][0]).min(1) < e["r"]) & (np.abs(P[tris][:, :, 2] - e["c"][2]).min(1) < e["r"])
    y, _, _ = first_hit_y(pts, P, tris[sel])
    show = np.isnan(y) | (y > yb)
    grid = np.zeros(m.shape, dtype=bool); grid[m] = show
    return float(show.mean()), float(grid.sum(0).max() * (g[1] - g[0]))


def opening_box(P, tris, e, step=0.0004, columns=False):
    """the eye's opening seen from straight ahead: how far it runs from the ball's middle outward, inward, up and down, and its tallest column (metres)."""
    gx = np.arange(-0.98 * e["r"], 0.98 * e["r"], step); gz = np.arange(-0.6 * e["r"], 0.6 * e["r"], step)
    X, Z = np.meshgrid(gx, gz)
    m = X ** 2 + Z ** 2 < (0.98 * e["r"]) ** 2
    yb = e["c"][1] - np.sqrt(e["r"] ** 2 - X[m] ** 2 - Z[m] ** 2)
    sel = (np.abs(P[tris][:, :, 0] - e["c"][0]).min(1) < e["r"]) & (np.abs(P[tris][:, :, 2] - e["c"][2]).min(1) < e["r"])
    y, _, _ = first_hit_y(np.c_[e["c"][0] + X[m], e["c"][2] + Z[m]], P, tris[sel])
    grid = np.zeros(m.shape, dtype=bool); grid[m] = np.isnan(y) | (y > yb)
    xs, zs = X[grid], Z[grid]
    out_sign = 1.0 if e["c"][0] > 0 else -1.0
    box = {"outerM": float((xs * out_sign).max()), "innerM": float(-(xs * out_sign).min()), "upM": float(zs.max()), "downM": float(-zs.min()),
           "wideM": float(xs.max() - xs.min() + step), "tallestColumnM": float(grid.sum(0).max() * step)}
    if not columns:
        return box
    has = grid.any(0)
    top = np.where(grid, Z, -np.inf).max(0)[has] + 0.5 * step; low = np.where(grid, Z, np.inf).min(0)[has] - 0.5 * step
    return box, gx[has], low, top                      # per open column: x from the ball's middle, the opening's lower and upper edge (z from it)


def vnormals(V, tris):
    n = np.zeros_like(V)
    fn = np.cross(V[tris[:, 1]] - V[tris[:, 0]], V[tris[:, 2]] - V[tris[:, 0]])
    for k in range(3):
        np.add.at(n, tris[:, k], fn)
    return n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]


def lin(rgb):
    c = np.array(rgb, dtype=float) / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


COL = {k: lin(v) for k, v in SC["colours"].items() if not isinstance(v, str)}       # the notes are words

# ------------------------------------------------------------------ the warped template
D = np.load(os.path.join(OUT, "warped.npz"))
V = D["verts"].copy(); part = D["part"].astype(object)
polys = [tuple(int(i) for i in p if i >= 0) for p in D["polys"]]
# how a shape is carried onto his head: 0 = the template's own move at his size, 1 = the move pushed through the warp's slope
CARRY = SC["carryThroughWarp"]["share"]
shapes = {k[6:]: CARRY * D[k].astype(float) + (1 - CARRY) * D["plain_" + k[6:]].astype(float) for k in D.files if k.startswith("shape_")}
S_xz = D["S_xz"]
s0, ez = FIT["prescale"]["scale"], FIT["prescale"]["templateEyeLineZ"]
common = D["template"] / s0; common[:, 2] += ez           # the template's own frame, for boxes stated in it
lap(f"read {len(V)} points, {len(shapes)} shapes")

# ------------------------------------------------------------------ eyeballs: the template's balls are dropped, his own are spheres
E = SC["eyes"]
eyes = {}
for side, name in (("L", "eye_L"), ("R", "eye_R")):
    P = V[part == name]
    cx = float((P[:, 0].min() + P[:, 0].max()) / 2)
    # the ball's middle stands eyes.towardNoseM nearer the nose than the template's, and the ball is built turned out by
    # the angle that leaves the iris where it was from the front (export_head.py ball): the outer corner then lies
    # farther round the ball's side, so deeper, which shows from the side only
    cx -= math.copysign(E.get("towardNoseM", 0.0), cx)
    front = float(P[:, 1].min())
    # the ball is set so that the lids lie on it: for the skin in front of the eye, the depth at which a ball of this
    # radius would just touch each point; the ball takes the depth that E["lidShare"] of them are inside of
    S = V[part == "skin"]
    rho2 = (S[:, 0] - cx) ** 2 + (S[:, 2] - E["centreZM"]) ** 2
    lid = (rho2 < (0.015) ** 2) & (S[:, 1] < front + 0.02)
    touch = S[lid, 1] + np.sqrt(E["radiusM"] ** 2 - rho2[lid])
    cy = float(np.quantile(touch, 1.0 - E["lidShare"]))
    eyes[side] = {"c": np.array([cx, cy, E["centreZM"]]), "r": E["radiusM"], "lidPoints": int(lid.sum()), "templateFrontM": front}
half = (abs(eyes["L"]["c"][0]) + abs(eyes["R"]["c"][0])) / 2
eyes["L"]["c"][0], eyes["R"]["c"][0] = half, -half
gone = np.isin(part, ("eye_L", "eye_R"))
keep = np.where(~gone)[0]
keep_first = keep
remap = -np.ones(len(V), dtype=np.int64); remap[keep] = np.arange(len(keep))
polys = [tuple(int(remap[i]) for i in p) for p in polys if not gone[p[0]]]
V, part, common = V[keep], part[keep], common[keep]
shapes = {k: d[keep] for k, d in shapes.items()}
skin = part == "skin"
REC["eyes"] = {s: {"centreM": [round(float(x), 5) for x in e["c"]], "radiusM": e["r"], "lidPoints": e["lidPoints"], "templateFrontM": e["templateFrontM"]} for s, e in eyes.items()}

# ------------------------------------------------------------------ finer skin where the clay is creased
# The template's skin has an edge every 3 mm or so; a crease 4 mm wide cannot be cut in it. The faces that lie within
# bandM of a groove or of a dome's rim are each split in four (a point on every edge, one in the middle); a face beside
# them that got a point on an edge is fanned from its middle, so the skin stays one closed sheet. A new point is the mean
# of the points it lies between, in the rest and in every shape, so no shape changes.
def _seg_dist(P2, pts):
    best = np.full(len(P2), np.inf)
    for a, b in zip(pts[:-1], pts[1:]):
        ab = b - a
        t = np.clip(((P2 - a) @ ab) / (ab @ ab), 0, 1)
        best = np.minimum(best, np.linalg.norm(P2 - (a + t[:, None] * ab), axis=1))
    return best


def dome_rho2(xz, dm, sgn):
    """a dome's gauge at front-view points xz (metres): the square of the share of the way from its middle to its rim, and
    the rim's distance from the middle on each point's ray (metres). A dome is an ellipse (c, halfWide, halfHigh;
    mirrored), or, with 'rim', an outline drawn for each eye by itself: points [x, z] mm round its middle 'mid', corners
    cut round, the rim's distance read by the angle round the middle."""
    if "rim" in dm:
        side = "L" if sgn > 0 else "R"
        m = np.array(dm["mid"][side], dtype=float) * 1e-3
        q = np.array(dm["rim"][side], dtype=float) * 1e-3
        for _ in range(2):
            q = np.array([w_ for a_, b_ in zip(q, np.roll(q, -1, axis=0)) for w_ in (0.75 * a_ + 0.25 * b_, 0.25 * a_ + 0.75 * b_)])
        ang = np.arctan2(q[:, 1] - m[1], q[:, 0] - m[0]); rad = np.hypot(q[:, 0] - m[0], q[:, 1] - m[1])
        o = np.argsort(ang); ang, rad = ang[o], rad[o]
        th = np.arctan2(xz[:, 1] - m[1], xz[:, 0] - m[0])
        R = np.interp(th, np.r_[ang[-1] - 2 * np.pi, ang, ang[0] + 2 * np.pi], np.r_[rad[-1], rad, rad[0]])
        return (np.hypot(xz[:, 0] - m[0], xz[:, 1] - m[1]) / R) ** 2, R
    c = np.array(dm["c"]) * 1e-3 * np.array([sgn, 1])
    return ((xz[:, 0] - c[0]) / (dm["halfWide"] * 1e-3)) ** 2 + ((xz[:, 1] - c[1]) / (dm["halfHigh"] * 1e-3)) ** 2, np.full(len(xz), dm["halfHigh"] * 1e-3)


RF = SC["finer"]
near = np.full(len(V), np.inf)
xz_all = V[:, [0, 2]]
for g in SC["grooves"]["lines"]:
    if g["name"] in RF["notFor"]:
        continue
    for sgn in ((1, -1) if g["both"] else (1,)):
        # a groove with finerMm has a band of its own: its distances are counted as shares of that band
        near = np.minimum(near, _seg_dist(xz_all, np.array(g["pts"], dtype=float) * 1e-3 * np.array([sgn, 1])) * (RF["bandM"] / (g["finerMm"] * 1e-3) if "finerMm" in g else 1.0))
for dm in SC["domes"]["spots"] + SC["lobes"]["spots"]:
    if not dm.get("finer", True):                    # a soft rim needs no finer skin
        continue
    for sgn in (1, -1):
        rho2_, R_ = dome_rho2(xz_all, dm, sgn)
        near = np.minimum(near, np.abs(np.sqrt(rho2_) - 1) * R_)
want = skin & (near < RF["bandM"]) & (V[:, 1] < RF["frontOfYM"])
n0 = len(V)
edge_pt, new_par = {}, []


def _mid(a, b):
    key = (a, b) if a < b else (b, a)
    if key not in edge_pt:
        edge_pt[key] = n0 + len(new_par); new_par.append(key)
    return edge_pt[key]


split = [len(p) in (3, 4) and all(want[i] for i in p) for p in polys]
out_polys = []
for p, sp_ in zip(polys, split):
    if not sp_:
        continue
    n = len(p)
    m = [_mid(p[k], p[(k + 1) % n]) for k in range(n)]
    if n == 4:
        c = n0 + len(new_par); new_par.append(tuple(p))
        out_polys += [(p[k], m[k], c, m[k - 1]) for k in range(4)]
    else:
        out_polys += [(p[0], m[0], m[2]), (m[0], p[1], m[1]), (m[2], m[1], p[2]), (m[0], m[1], m[2])]
fanned = 0
for p, sp_ in zip(polys, split):
    if sp_:
        continue
    n = len(p)
    loop = []
    for k in range(n):
        loop.append(p[k])
        a, b = p[k], p[(k + 1) % n]
        key = (a, b) if a < b else (b, a)
        if key in edge_pt:
            loop.append(edge_pt[key])
    if len(loop) == n:
        out_polys.append(p)
    else:
        c = n0 + len(new_par); new_par.append(tuple(p)); fanned += 1
        out_polys += [(c, loop[k], loop[(k + 1) % len(loop)]) for k in range(len(loop))]


def _grown(A):
    return np.concatenate([A, np.array([A[list(par)].mean(0) for par in new_par]).reshape((len(new_par),) + A.shape[1:])]) if new_par else A


V, common = _grown(V), _grown(common)
shapes = {k: _grown(d) for k, d in shapes.items()}
part = np.concatenate([part, np.array(["skin"] * len(new_par), dtype=object)])
polys = out_polys
skin = part == "skin"
REC["finer"] = {"facesSplit": int(sum(split)), "facesFanned": fanned, "pointsAdded": len(new_par), "skinPointsBefore": int((part[:n0] == "skin").sum()), "bandM": RF["bandM"]}
lap(f"finer skin: {len(new_par)} points added")

# ------------------------------------------------------------------ the tongue: the template's lies inside its one-piece gums
tb = SPEECH["tongue"]["box"]
tng = (part == "gums") & (np.abs(common[:, 0]) < tb["xHalf"]) & (common[:, 1] > tb["yFront"]) & (common[:, 1] < tb["yBack"]) & \
      (common[:, 2] > tb["zLow"]) & (common[:, 2] < tb["zTop"])
part[tng] = "tongue"
ty = common[tng, 1]
fwd = 1.0 - smooth(tb["yFront"], tb["yFront"] + SC["tongue"]["outTaperM"], ty)          # 1 at the tip, 0 at the root
back = smooth(tb["yFront"] + 0.012, tb["yBack"] - 0.01, ty) * (1.0 - smooth(tb["yBack"] - 0.008, tb["yBack"], ty))
own = {}
for nm, vec, w in (("tongueOut", SPEECH["tongue"]["outM"], 0.25 + 0.75 * fwd), ("tongueTip", SPEECH["tongue"]["tipLiftM"], fwd),
                   ("tongueBack", SPEECH["tongue"]["backLiftM"], back)):
    d = np.zeros_like(V)
    d[tng] = np.array(vec)[None] * s0 * w[:, None]
    own[nm] = d
shapes["tongueOut"] = own["tongueOut"]
REC["tongue"] = {"points": int(tng.sum()), "note": "the template's tongue, taken out of its one-piece gums by the box of speech_from_units.json"}

# ------------------------------------------------------------------ hooded rest: part of the blink is the rest
sk_i = np.where(skin)[0]
stris = tris_of([p for p in polys if skin[p[0]]])


LID_T = np.zeros(len(sk_i))                          # how far a skin point is held off the ball beyond the gap (set after the sculpt)


AHEAD = np.array([0.0, -1.0, 0.0])
TURN = LOOK["eyeTurnDegrees"]


# the ball is built turned out by the angle that leaves the iris where it was when its middle went towardNoseM nearer
# the nose, less eyes.restOutLessDeg (read off the front pair)
REST_OUT_DEG = math.degrees(math.asin(E.get("towardNoseM", 0.0) / E["radiusM"])) - E.get("restOutLessDeg", 0.0)


def gaze_of(k):
    """the way each eye looks when shape k is at 1: an eyeLook shape turns its own eye as the page does (src/faces). The
    ball is built looking restUpDeg up (export_head.py ball), and the page's turn comes on top of that."""
    up = math.radians(E.get("restUpDeg", 0.0))

    def way_of(pitch, yaw):
        return np.array([math.cos(pitch) * math.sin(yaw), -math.cos(pitch) * math.cos(yaw), -math.sin(pitch)])

    out = math.radians(REST_OUT_DEG)
    rest = {"L": out, "R": -out}
    g = {"L": way_of(-up, rest["L"]), "R": way_of(-up, rest["R"])}
    if k and k.startswith("eyeLook"):
        side = "L" if k.endswith("Left") else "R"
        way = k[len("eyeLook"):-len("Left" if side == "L" else "Right")]
        pitch = math.radians({"Down": TURN["down"], "Up": -TURN["up"]}.get(way, 0.0))
        yaw = math.radians((1.0 if side == "L" else -1.0) * {"Out": TURN["out"], "In": -TURN["in"]}.get(way, 0.0))
        g[side] = way_of(pitch - up, yaw + rest[side])
    return g


def cornea(dh, g):
    """how far the ball's clear dome over the iris stands off the ball along the unit rays dh, when the eye looks along g."""
    ang = np.arccos(np.clip(dh @ g, -1.0, 1.0))
    lim = math.radians(E["irisHalfAngleDeg"] + E["corneaPastIrisDeg"])
    return np.where(ang < lim, E["corneaBulgeM"] * np.cos(0.5 * math.pi * np.minimum(ang, lim) / lim) ** E.get("corneaPower", 2.0), 0.0)


def clear_balls(P, k=None):
    P = P.copy()
    n = 0
    gz = gaze_of(k)
    for s_, e in eyes.items():
        d = P[sk_i] - e["c"]
        r = np.linalg.norm(d, axis=1)
        least = e["r"] + E["lidGapM"] + LID_T + cornea(d / np.maximum(r, 1e-9)[:, None], gz[s_])
        inside = r < least
        P[sk_i[inside]] = e["c"] + d[inside] / np.maximum(r[inside], 1e-9)[:, None] * least[inside, None]
        n += int(inside.sum())
    return P, n


blink0 = {k: shapes[k].copy() for k in ("eyeBlinkLeft", "eyeBlinkRight")}
aim_h = FIT["front"]["eyeOpeningHighM"] * SC["restMix"]["openShareOfSheet"]
tried = []
for w in np.arange(0.0, 0.62, 0.01):
    P, _ = clear_balls(V + w * (shapes["eyeBlinkLeft"] + shapes["eyeBlinkRight"]))
    tried.append((float(w), eye_showing(P, stris, eyes["L"], 61)[1]))
w_rest = min(tried, key=lambda t: abs(t[1] - aim_h))[0]
REC["restMix"] = {"aimOpenHeightM": aim_h, "sheetOpenHeightM": FIT["front"]["eyeOpeningHighM"], "blinkAtRest": w_rest, "tried": [[round(a, 2), round(b, 5)] for a, b in tried]}
for k in ("eyeBlinkLeft", "eyeBlinkRight"):
    V = V + w_rest * shapes[k]
    shapes[k] = shapes[k] * (1.0 - w_rest)
blink_left = {k: np.full((len(V), 1), 1.0 - w_rest) for k in ("eyeBlinkLeft", "eyeBlinkRight")}      # what is left of the blink at each point

for k, w in SC["restMix"].get("shapes", {}).items():
    V = V + w * shapes[k]

# ------------------------------------------------------------------ the nostrils are closed over, as a clay nose has none
# The template's nostrils are pockets 30 to 40 mm deep. A skin point of the nose is in a pocket when most lines from it
# towards the front and below meet skin again within rayReachM. Those points are drawn on to the sheet that spans the
# pocket's rim (each the mean of its neighbours, the rim held), so the nose's under-side is whole. Shapes keep their moves.
NS = SC["nostrils"]
stris = tris_of([p for p in polys if skin[p[0]]])
nb = NS["box"]
in_nose = skin & (np.abs(V[:, 0]) < nb["xHalfM"]) & (V[:, 2] > nb["zM"][0]) & (V[:, 2] < nb["zM"][1]) & (V[:, 1] < nb["frontOfYM"])
ni = np.where(in_nose)[0]
ntr = stris[in_nose[stris].any(1)]
ax_ = np.array(NS["towards"], dtype=float); ax_ /= np.linalg.norm(ax_)
u_ = np.cross(ax_, [1.0, 0.0, 0.0]); u_ /= np.linalg.norm(u_); v_ = np.cross(ax_, u_)
rays = [ax_] + [math.cos(math.radians(t)) * ax_ + math.sin(math.radians(t)) * (math.cos(f) * u_ + math.sin(f) * v_)
                for t, nf in ((25, 6), (50, 10)) for f in np.arange(nf) * 2 * math.pi / nf]
tA = V[ntr[:, 0]]; tE1 = V[ntr[:, 1]] - tA; tE2 = V[ntr[:, 2]] - tA
blocked = np.zeros(len(ni))
for dr in rays:
    O = V[ni] + dr * 3e-4
    pv = np.cross(dr, tE2)                                    # one ray direction against every triangle
    det = (tE1 * pv).sum(1)
    ok = np.abs(det) > 1e-14
    det = np.where(ok, det, 1.0)
    tv = O[:, None, :] - tA[None]
    uu = (tv * pv[None]).sum(2) / det
    qv = np.cross(tv, tE1[None])
    vv = (qv * dr).sum(2) / det
    tt = (qv * tE2[None]).sum(2) / det
    hit = ok[None] & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0) & (tt < NS["rayReachM"])
    blocked += hit.any(1)
pocket = np.zeros(len(V), dtype=bool); pocket[ni[blocked / len(rays) >= NS["blockedShare"]]] = True
if pocket.any():                                              # and the rim round each pocket, so no slit is left where it closed
    near = np.linalg.norm(V[ni][:, None, :] - V[pocket][None], axis=2).min(1) < NS["rimM"]
    pocket[ni[near]] = True
nbrs = {int(i): set() for i in np.where(pocket)[0]}
for t in ntr:
    for a_ in t:
        if pocket[a_]:
            nbrs[int(a_)].update(int(b_) for b_ in t if b_ != a_)
before_n = V[pocket].copy()
for _ in range(NS["rounds"]):
    for i, nn in nbrs.items():
        V[i] = V[list(nn)].mean(0)
# the sheet is then filled out towards the open side, most in its middle (counted in steps from the held rim), so the
# under-side of the nose is one round form and not a flat sheet between the tip and the wing
steps = {i: 0 for i in nbrs}
edge = [i for i, nn in nbrs.items() if any(not pocket[j] for j in nn)]
for i in edge:
    steps[i] = 1
todo = list(edge)
while todo:
    nxt = []
    for i in todo:
        for j in nbrs[i]:
            if pocket[j] and steps[j] == 0:
                steps[j] = steps[i] + 1; nxt.append(j)
    todo = nxt
deepest = max(steps.values()) if steps else 1
for i, st in steps.items():
    V[i] += ax_ * NS["fillM"] * math.sin(0.5 * math.pi * st / deepest)
REC["nostrils"] = {"stepsFromRimDeepest": int(deepest), "pointsInPockets": int(pocket.sum()), "ofNosePoints": int(len(ni)), "farthestMoveM": float(np.linalg.norm(V[pocket] - before_n, axis=1).max()) if pocket.any() else 0.0}
lap(f"nostrils closed: {int(pocket.sum())} points")

# ------------------------------------------------------------------ the clay sculpt, on the rest only (marks stay as the face moves)
face = sk_i[V[sk_i, 1] < 0.07]
disp = np.zeros(len(V))
disp_sw = np.zeros(len(V))                           # the swells' share: broad, so it dies out toward the lid edges over a wider band


def seg_dist(P2, pts):
    best = np.full(len(P2), np.inf)
    for a, b in zip(pts[:-1], pts[1:]):
        ab = b - a
        t = np.clip(((P2 - a) @ ab) / (ab @ ab), 0, 1)
        best = np.minimum(best, np.linalg.norm(P2 - (a + t[:, None] * ab), axis=1))
    return best


xz = V[face][:, [0, 2]]
# where each point lies on the skin's pictures (maps.py): the front view as the sculpt sees it, kept through every later move
UV_XZ = V[:, [0, 2]].copy()
UV_BEHIND = np.ones(len(V), dtype=bool); UV_BEHIND[sk_i] = V[sk_i, 1] >= SC["maps"]["behindYM"]
bed = np.zeros(len(V))                               # how deep in a groove's bed, for the colour


# a fold: where one skin lies over another (the hood over the upper lid). A Gaussian groove is a soft V, lit to its bed
# from the front; F2's crease is a dark line with the hood's skin coming flat to it and the lid coming out from under it.
# 1 (fold_row). A lip needs an edge to stand on, and the skin's edges do not run along the drawn line (MEASURED Dec 5:
#   the points nearest the line gathered to it gave a scalloped lip). Every skin edge that crosses the line in the front
#   view has its nearer end slid along the edge on to the line; a four-sided face left with the line as its diagonal is
#   cut in two along it. After that a row of points and edges lies on the line and no face crosses it.
# 2 (fold_move). s is a point's distance from the line in the front view, positive on the far side from 'mid' (the hood),
#   negative on the near side (the lid). The row on the line is the fold's foot: it goes back deepMm, and the lid comes
#   forward again from it over riseMm. The hood's skin stays level and is drawn up to the line: its points within
#   gatherMm of the line are gathered to a strip lipMm (from, to) off it, which is the hood's lip, so the wall from the
#   lip down to the foot is steep and of one width all along; the hood's skin behind the strip is stretched evenly out to
#   outMm. (Tried first, Dec 5, and dropped: the foot tucked back under the lip. Seen at 4 times the size as a row of
#   teeth along the fold, the skin's points under the lip lying now near it and now far.) All of it dies out over
#   endFadeMm at the line's two ends (a pair: the first end and the last by themselves).
def fold_ends(F, Al, total):
    """1 along the fold, falling to 0 over endFadeMm at its ends (one number for both, or one for the first end and one for the last)"""
    e = F["endFadeMm"]; e0, e1 = (e if isinstance(e, list) else (e, e))
    return smooth(0.0, e0 * 1e-3, Al) * smooth(0.0, e1 * 1e-3, total - Al)


def fold_field(xz, pts, mid):
    """signed distance from the line (metres; + on the far side from mid), the unit way of growing s, the place along the line"""
    best = np.full(len(xz), np.inf); S = np.zeros(len(xz)); Dir = np.zeros((len(xz), 2)); Al = np.zeros(len(xz))
    run = np.r_[0.0, np.cumsum(np.linalg.norm(pts[1:] - pts[:-1], axis=1))]
    for i, (a, b) in enumerate(zip(pts[:-1], pts[1:])):
        ab = b - a
        t = np.clip(((xz - a) @ ab) / (ab @ ab), 0, 1)
        r = xz - (a + t[:, None] * ab); d = np.linalg.norm(r, axis=1)
        nrm = np.array([-ab[1], ab[0]]) / np.linalg.norm(ab)
        if (0.5 * (a + b) - mid) @ nrm < 0:
            nrm = -nrm
        sg = np.where(r @ nrm >= 0, 1.0, -1.0)
        e = np.where((d > 1e-6)[:, None], r / np.maximum(d, 1e-6)[:, None] * sg[:, None], nrm[None])
        k = d < best
        best[k] = d[k]; S[k] = (sg * d)[k]; Dir[k] = e[k]; Al[k] = (run[i] + t * (run[i + 1] - run[i]))[k]
    return S, Dir, Al, run[-1]


def _cross(p0, p1, pts):
    """where the front-view stretch p0..p1 meets the line: the share of the way from p0, or None"""
    for a, b in zip(pts[:-1], pts[1:]):
        r, q = p1 - p0, b - a
        den = r[0] * q[1] - r[1] * q[0]
        if abs(den) < 1e-18:
            continue
        t = ((a[0] - p0[0]) * q[1] - (a[1] - p0[1]) * q[0]) / den
        u = ((a[0] - p0[0]) * r[1] - (a[1] - p0[1]) * r[0]) / den
        if 0.0 <= t <= 1.0 and 0.0 <= u <= 1.0:
            return t
    return None


def fold_row(pts, mid, ok):
    """lay a row of the skin's points on the line. ok: the points that may be slid. Returns the points now on the line."""
    global polys
    idx = np.where(ok)[0]
    S, _, Al, total = fold_field(V[idx][:, [0, 2]], pts, mid)
    Sd = dict(zip(idx.tolist(), S.tolist())); inner = dict(zip(idx.tolist(), ((Al > 1e-6) & (Al < total - 1e-6)).tolist()))
    edges = set()
    for p in polys:
        if all(i in Sd for i in p):
            for k in range(len(p)):
                a, b = p[k], p[(k + 1) % len(p)]
                edges.add((a, b) if a < b else (b, a))
    cand = sorted((min(abs(Sd[a]), abs(Sd[b])), a, b) for a, b in edges if Sd[a] * Sd[b] < 0 and inner[a] and inner[b] and max(abs(Sd[a]), abs(Sd[b])) < 0.006)
    on = set(); most = 0.0
    for _, a, b in cand:
        if Sd[a] * Sd[b] >= 0:
            continue
        t = _cross(V[a][[0, 2]], V[b][[0, 2]], pts)
        if t is None:
            continue
        v = a if abs(Sd[a]) <= abs(Sd[b]) else b
        new = V[a] + t * (V[b] - V[a])
        most = max(most, float(np.linalg.norm(new - V[v])))
        V[v] = new; UV_XZ[v] = new[[0, 2]]; Sd[v] = 0.0; on.add(v)
    cut = 0; out = []
    for p in polys:
        if len(p) == 4 and all(i in Sd for i in p):
            for k in (0, 1):
                if p[k] in on and p[k + 2] in on and Sd[p[k + 1]] * Sd[p[(k + 3) % 4]] < 0:
                    out += [(p[k], p[k + 1], p[k + 2]), (p[k + 2], p[(k + 3) % 4], p[k])]; cut += 1
                    break
            else:
                out.append(p)
        else:
            out.append(p)
    polys = out
    return np.array(sorted(on), dtype=np.int64), cut, most


def fold_move(xz, pts, F, lip):
    """lip: True for the points on the line. Returns the move in the front view (metres, x and z), the move back, s,
    the place along the line and the line's length."""
    m = np.array(F["mid"], dtype=float) * 1e-3
    S, Dir, Al, total = fold_field(xz, pts, m)
    S = np.where(lip, 0.0, S)
    so, ga = F["outMm"] * 1e-3, F["gatherMm"] * 1e-3
    l0, l1 = F["lipMm"][0] * 1e-3, F["lipMm"][1] * 1e-3
    back = np.where(S <= 0, np.exp(-(S / (F["riseMm"] * 1e-3)) ** 2), 0.0)       # 1 on the line, the fold's foot; 0 on the hood
    s2 = np.where(S <= 0, S, np.where(S < ga, l0 + (l1 - l0) * S / ga, np.interp(S, [ga, so], [l1, so])))
    s2 = np.where(S > so, S, s2)
    ends = fold_ends(F, Al, total)
    return Dir * ((s2 - S) * ends)[:, None], F["deepMm"] * 1e-3 * back * ends, S, Al, total


fold_xz = np.zeros((len(V), 2)); fold_y = np.zeros(len(V)); FOLDS = []
tint = np.zeros((len(V), 3))                         # how much of each colour a groove or a fold takes from the clay in its bed (0..1)
for g in SC["grooves"]["lines"]:
    for sgn in ((1, -1) if g["both"] else (1,)):
        pts = maps.rounded(g["pts"]) * 1e-3 * np.array([sgn, 1])
        d = seg_dist(xz, pts)
        w = g["w"] * 1e-3
        if "fold" in g:
            FOLDS.append((g, pts))
            continue
        if "tint" in g:                              # a groove with a colour of its own in its bed
            tint[face] = np.maximum(tint[face], (np.exp(-(d / (0.8 * w)) ** 2))[:, None] * np.array(g["tint"])[None])
        disp[face] += g["depth"] * 1e-3 * np.exp(-(d / w) ** 2) - g.get("ridge", SC["grooves"]["ridge"]) * g["depth"] * 1e-3 * np.exp(-((d - 2.2 * w) / (1.3 * w)) ** 2)
        bed[face] = np.maximum(bed[face], np.exp(-(d / (0.8 * w)) ** 2) * min(1.0, g["depth"] / 3.0))
for sp in SC["swells"]["spots"]:
    for sgn in (1, -1):
        c = np.array(sp["c"]) * 1e-3 * np.array([sgn, 1])
        disp_sw[face] -= sp["h"] * 1e-3 * np.exp(-(np.linalg.norm(xz - c, axis=1) / (sp["r"] * 1e-3)) ** 2)
        if sp["c"][0] == 0:
            break
# domes: whole mounds with a steep rim (the ball of the eye under its lids and bag). They move the lids too, and the eyeball
# goes forward with the mound's middle, so the lids still lie on it and still shut.
for dm in SC["domes"]["spots"]:
    for sgn in (1, -1):
        rho2 = dome_rho2(xz, dm, sgn)[0]
        V[face, 1] -= dm["h"] * 1e-3 * np.maximum(1 - rho2, 0.0) ** dm["steep"]
        if dm.get("carriesEye"):
            e = eyes["L" if sgn > 0 else "R"]
            r2e = float(dome_rho2(np.array([[e["c"][0], e["c"][2]]]), dm, sgn)[0][0])
            e["c"][1] -= dm["h"] * 1e-3 * max(1 - r2e, 0.0) ** dm["steep"]
# the brows' band set back: P2 shows the brow lying well behind the nose's root, on skin about as deep as the eye, where the
# template has a ridge running out from the root over the eye. The skin is moved back by a table over |x| in a band that
# follows the brow (its middle line by |x|), fading out above and below; nothing moves on the middle line, so the profile
# stays, and nothing moves in x or z, so the front outline stays.
SBK = SC["browSetBack"]
if SBK.get("on", True):
    _t = np.array(SBK["backByX"], dtype=float); _c = np.array(SBK["middleByX"], dtype=float)
    _g = np.arange(0.0, 140.0, 0.5); _a = np.interp(_g, _t[:, 0], _t[:, 1]); _m = np.interp(_g, _c[:, 0], _c[:, 1])
    for _ in range(int(SBK["smoothPasses"])):
        _a[1:-1] = (_a[:-2] + 2 * _a[1:-1] + _a[2:]) / 4; _m[1:-1] = (_m[:-2] + 2 * _m[1:-1] + _m[2:]) / 4
    _a[_g <= SBK["noneWithinMm"]] = 0.0
    ax = np.abs(xz[:, 0]) * 1e3
    dz = (xz[:, 1] - E["centreZM"]) * 1e3 - np.interp(ax, _g, _m)
    wz = np.where(dz > 0, 1 - smooth(SBK["halfBandMm"], SBK["halfBandMm"] + SBK["fadeUpMm"], dz), 1 - smooth(SBK["halfBandMm"], SBK["halfBandMm"] + SBK["fadeDownMm"], -dz))
    set_back = np.interp(ax, _g, _a) * wz * 1e-3
    V[face, 1] += set_back
    REC["browSetBack"] = {"mostMm": round(float(set_back.max()) * 1e3, 2), "pointsMoved1mmOrMore": int((set_back > 1e-3).sum()),
                          "onTheMiddleLineMm": round(float(set_back[ax < 3.0].max()) * 1e3, 3)}
# nothing is sculpted on the lid edges or the lips' meeting line (they must still shut)
lip_z = float(S_xz[[13, 14], 1].mean())
guard = np.ones(len(V))
for s, e in eyes.items():
    guard *= smooth(0.85, 1.3, np.hypot((V[:, 0] - e["c"][0]) / E["noSculptHalfWideM"], (V[:, 2] - e["c"][2]) / E["noSculptHalfHighM"]))
lip_guard = np.maximum(smooth(0.003, 0.008, np.abs(V[:, 2] - lip_z)), smooth(0.046, 0.052, np.abs(V[:, 0])))
guard *= lip_guard
# a swell is broad: cut off over the grooves' narrow band it left a step round the eye, seen as a fold across the lid's dome
# and a roll under the lower lid (MEASURED Dec 5 on a still at 4 times the size). It dies out over swells.eyeGuard instead
# (shares of the no-sculpt ellipse: none inside the first, whole outside the second).
guard_sw = np.ones(len(V))
_gs = SC["swells"].get("eyeGuard", [0.85, 1.3])
for s, e in eyes.items():
    guard_sw *= smooth(_gs[0], _gs[1], np.hypot((V[:, 0] - e["c"][0]) / E["noSculptHalfWideM"], (V[:, 2] - e["c"][2]) / E["noSculptHalfHighM"]))
guard_sw *= lip_guard
# the folds: only the skin's outer face takes one (a lid's lining lies behind the crease in the front view)
if FOLDS:
    _vn = vnormals(V, tris_of([p for p in polys if skin[p[0]]]))
    _ok = np.zeros(len(V), dtype=bool); _ok[face] = True
    _ok &= (_vn[:, 1] < -0.2) & (guard > 0.02)
    for g, pts in FOLDS:
        F_ = g["fold"]
        row, cut, most = fold_row(pts, np.array(F_["mid"], dtype=float) * 1e-3, _ok)
        lipm = np.zeros(len(V), dtype=bool); lipm[row] = True
        fi = np.where(_ok)[0]
        mv, bk, S_, Al_, tot_ = fold_move(V[fi][:, [0, 2]], pts, F_, lipm[fi])
        fold_xz[fi] += mv; fold_y[fi] += bk
        # the clay is darkest on the fold's floor, which lies on the lid's side of the line
        _b = bk / (F_["deepMm"] * 1e-3)                                  # 1 on the foot, falling as the lid comes forward and toward the fold's ends
        # and a share of it on the hood's lip, which the fold's own shadow reaches (F2: the hood is darker just over the crease)
        _ends = fold_ends(F_, Al_, tot_)
        _b = np.maximum(_b, F_.get("lipTint", 0.0) * _ends * np.where(S_ > 0, np.exp(-(S_ / (F_["gatherMm"] * 1e-3)) ** 2), 0.0))
        bed[fi] = np.maximum(bed[fi], _b * min(1.0, g["depth"] / 3.0))
        if "tint" in g:
            tint[fi] = np.maximum(tint[fi], _b[:, None] * np.array(g["tint"])[None])
        REC.setdefault("folds", {})[g["name"]] = {"pointsLaidOnTheLine": int(len(row)), "slidAtMostMm": round(most * 1e3, 2), "fourSidedFacesCutAlongIt": cut,
                                                 "pointsSetBack": int((bk > 1e-5).sum())}
V[:, 1] += disp * guard + disp_sw * guard_sw + fold_y * guard
V[:, 0] += fold_xz[:, 0] * guard; V[:, 2] += fold_xz[:, 1] * guard
bed *= guard; tint *= guard[:, None]
for sp in SC["pushes"]["spots"]:
    for sgn in (1, -1):
        c = np.array(sp["c"]) * 1e-3 * np.array([sgn, 1])
        wgt = np.exp(-(np.linalg.norm(V[face][:, [0, 2]] - c, axis=1) / (sp["r"] * 1e-3)) ** 2) * guard[face]
        V[face] += wgt[:, None] * np.array(sp["move"]) * 1e-3 * np.array([sgn, 1, 1])
        if sp["c"][0] == 0:
            break
# lobes: a ball of clay stuck on (the wing of the nose). Each is half an ellipsoid seen from the front; a skin point that
# the front view shows and that lies behind the ball's face is brought forward on to it, so the ball meets the nose and
# the cheek in a crease, as a ball pressed on does. Points the front view does not show (the closed nostril) stay behind.
lobed = 0
for lb in SC["lobes"]["spots"]:
    for sgn in (1, -1):
        c = np.array(lb["c"]) * 1e-3 * np.array([sgn, 1])
        rho2 = ((V[face, 0] - c[0]) / (lb["halfWide"] * 1e-3)) ** 2 + ((V[face, 2] - c[1]) / (lb["halfHigh"] * 1e-3)) ** 2
        cand = face[rho2 < 1.0]
        y_ball = lb["middleYM"] - lb["deepMm"] * 1e-3 * np.sqrt(1.0 - rho2[rho2 < 1.0])
        tA = V[ntr[:, 0]]; tE1 = V[ntr[:, 1]] - tA; tE2 = V[ntr[:, 2]] - tA
        dr = np.array([0.0, -1.0, 0.0])
        O = V[cand] + dr * 3e-4
        pv = np.cross(dr, tE2); det = (tE1 * pv).sum(1); ok = np.abs(det) > 1e-14; det = np.where(ok, det, 1.0)
        tv = O[:, None, :] - tA[None]
        uu = (tv * pv[None]).sum(2) / det
        qv = np.cross(tv, tE1[None])
        vv = (qv * dr).sum(2) / det
        tt = (qv * tE2[None]).sum(2) / det
        shown = ~(ok[None] & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0)).any(1)
        move = shown & (V[cand, 1] > y_ball) & (guard[cand] > 0.5)
        V[cand[move], 1] = y_ball[move]
        lobed += int(move.sum())
REC["lobes"] = {"pointsBroughtForward": lobed}
# the nose: the template's is long, humped, narrow at the tip and points down; his is a straight bridge to a wide blunt
# ball with a round wing either side (sculpt.json nose). 1 the bridge's middle line is drawn straight from the root to the
# join. 2 the tip: every skin point of the nose inside the ball goes out on to it along the line from the ball's middle,
# and the old tip in front of it comes in on to it. 3 the wings the same way, outward only.
NZ = SC["nose"]
nbx = NZ["box"]
nose_i = sk_i[(np.abs(V[sk_i, 0]) < nbx["xHalf"] * 1e-3) & (V[sk_i, 2] > nbx["z"][0] * 1e-3) & (V[sk_i, 2] < nbx["z"][1] * 1e-3) & (V[sk_i, 1] < nbx["frontOfY"])]
bz = np.arange(nbx["z"][0], nbx["z"][1] + 0.1, 3.0) * 1e-3
mid = nose_i[np.abs(V[nose_i, 0]) < 0.0035]
by = np.array([V[mid[np.abs(V[mid, 2] - z) < 0.0025], 1].min() if (np.abs(V[mid, 2] - z) < 0.0025).any() else np.nan for z in bz])
okb = ~np.isnan(by)
by = np.interp(bz, bz[okb], by[okb])
BR = NZ["bridge"]
in_root = (bz > BR["rootZ"][0] * 1e-3) & (bz < BR["rootZ"][1] * 1e-3)
root_z = float(bz[in_root][by[in_root].argmax()]); root_y = float(by[in_root].max())
tip_before = float(by.min())
ln = np.array(BR["line"]) * 1e-3
join_z = root_z - float(ln[-1, 0])
line = root_y - np.interp(root_z - bz, ln[:, 0], ln[:, 1])
dy = np.where((bz < root_z) & (bz > join_z), line - by, 0.0)
dy *= smooth(join_z, join_z + BR["fadeMm"] * 1e-3, bz)        # the tip's ball takes over under the join
V[nose_i, 1] += np.interp(V[nose_i, 2], bz, dy) * np.exp(-(V[nose_i, 0] / (BR["halfWideMm"] * 1e-3)) ** 2)


def place(c, sgn=1):
    return np.array([sgn * c[0] * 1e-3, root_y - c[1] * 1e-3, root_z - c[2] * 1e-3])


def back_gate(idx):
    """1 in front, falling to 0 over box.backFadeMm before the box's back edge, where the cheek takes over."""
    return smooth(nbx["frontOfY"], nbx["frontOfY"] - nbx["backFadeMm"] * 1e-3, V[idx, 1])


TP = NZ["tip"]; WG = NZ["wing"]
before_balls = V[nose_i].copy()
tc = place(TP["c"]); th = np.array(TP["half"]) * 1e-3
wh = np.array(WG["half"]) * 1e-3
# 2a. the template's wing has a deep groove behind it and a nostril under it. Pushed out along lines from the ball's
# middle, both walls of the groove land on the same place of the ball (MEASURED Dec 5: 119 and 133 triangles of the wing
# facing inward, seen as light triangles in the hollow behind it). So the groove is first evened flat, the points
# round it standing still, and only then does the ball take it.
UF = WG["unfold"]
is_nose_pt = np.zeros(len(V), dtype=bool); is_nose_pt[nose_i] = True
unf = np.zeros(len(V), dtype=bool)
for sgn in (1, -1):
    wc = place(WG["c"], sgn)
    unf[nose_i[(((V[nose_i] - wc) / (wh[:3] * UF["reach"])) ** 2).sum(1) < 1.0]] = True
unf &= (np.abs(V[:, 0]) > UF["fromMidMm"] * 1e-3)
# and the template's nostril rims under the tip's sides, which the tip's ball folds over in the same way (MEASURED Dec 5: a
# small flap either side of the tip from the front, a cut in front of the wing in profile)
Dt = (V[nose_i] - tc) / (th[:3] * UF["tipReach"])
unf[nose_i[((Dt ** 2).sum(1) < 1.0) & (V[nose_i, 2] < tc[2] - UF["tipUnderMm"] * 1e-3) & (np.abs(V[nose_i, 0]) > UF["tipFromMidMm"] * 1e-3)]] = True
u_i = np.where(unf)[0]
u_slot = np.full(len(V), -1); u_slot[u_i] = np.arange(len(u_i))
u_tr = stris[unf[stris].any(1)]
u_e = np.concatenate([u_tr[:, [0, 1]], u_tr[:, [1, 2]], u_tr[:, [2, 0]], u_tr[:, [1, 0]], u_tr[:, [2, 1]], u_tr[:, [0, 2]]])
u_e = np.unique(u_e[unf[u_e[:, 0]]], axis=0)
u_n = np.bincount(u_slot[u_e[:, 0]], minlength=len(u_i)).astype(float)
for _ in range(UF["rounds"]):
    acc = np.zeros((len(u_i), 3))
    np.add.at(acc, u_slot[u_e[:, 0]], V[u_e[:, 1]])
    V[u_i] += UF["share"] * (acc / np.maximum(u_n, 1)[:, None] - V[u_i])
# 2b. the three balls are one body: where a wing meets the tip the two are joined by a rounded bed, not a V (MEASURED
# Dec 5 with three separate balls: a dark slit either side of the tip from the front, and one in front of the wing in
# profile). gauge of a ball: 1 on it, under 1 inside it; the body is where g0 - log(sum exp(-k (g - g0))) / k = 1 with g0
# the smallest gauge (k: nose.joinSharp; the larger, the tighter the bed).
BALLS = [(tc, th, TP["roundXY"], TP["roundYZ"], TP["halfBehindMm"] * 1e-3, TP["narrowsAbove"])] + [(place(WG["c"], sgn), wh, 2.0, 2.0, WG["halfBehindMm"] * 1e-3, 0.0) for sgn in (1, -1)]
KJ = NZ["joinSharp"]


def gauges(P):
    """balls x points. A ball's half depth behind its middle is its own (halfBehindMm): a wing round at the back as in
    front leaves a pocket between itself and the cheek (MEASURED Dec 5: its back at x 33 mm, 15 mm behind the root, the
    cheek at x 37 standing 12 mm behind it), and a tip round at the back has an under side that climbs to the lip."""
    G = []
    for c, half, m, n, behind, narrows in BALLS:
        D = P - c
        hz = np.where(D[:, 2] > 0, half[2], half[3]); hy = np.where(D[:, 1] > 0, behind, half[1])
        # the tip is no ball on a stalk: above its middle it narrows and draws back into the bridge (narrowsAbove: the share
        # of its half width and half depth lost at its top, growing as the square of the height, so no edge at its middle)
        f = 1.0 - narrows * np.clip(D[:, 2] / half[2], 0.0, 1.0) ** 2
        G.append(((np.abs(D[:, 0]) / (half[0] * f)) ** m + (np.abs(D[:, 1]) / (hy * f)) ** n + (np.abs(D[:, 2]) / hz) ** n) ** (1.0 / n))
    return np.array(G)


def body(P):
    G = gauges(P); g0 = G.min(0)
    return g0 - np.log(np.exp(-KJ * (G - g0)).sum(0)) / KJ


def body_grad(P, eps=1e-4):
    return np.c_[body(P + [eps, 0, 0]) - body(P - [eps, 0, 0]), body(P + [0, eps, 0]) - body(P - [0, eps, 0]), body(P + [0, 0, eps]) - body(P - [0, 0, eps])] / (2 * eps)


def onto_body(idx, pull):
    """idx: points. A point inside the body goes out on to it (by its back_gate: the cheek takes over at the box's back
    edge, which without it cut the wing off square); a point outside comes in by its share pull (0..1). Each moves the
    way the body's gauge climbs fastest, step by step. (Moved along a line from the balls' middles instead, the points
    at a seam crossed each other: MEASURED Dec 5, a flap either side of the tip.) Returns how many went out, how many in."""
    P0 = V[idx].copy(); P = P0.copy()
    h0 = body(P0)
    for _ in range(NZ["bodySteps"]):
        g = body_grad(P)
        step = (1.0 - body(P))[:, None] * g / np.maximum((g * g).sum(1), 1e-12)[:, None]
        ln = np.linalg.norm(step, axis=1)
        P += step * np.minimum(1.0, 0.004 / np.maximum(ln, 1e-12))[:, None]      # no step longer than 4 mm
    V[idx] = P0 + (P - P0) * np.where(h0 < 1.0, back_gate(idx), pull)[:, None]
    return int((h0 < 1.0).sum()), int(((h0 > 1.0) & (pull > 0.5)).sum())


# what is drawn in on to the body: the template's wing wall, which stands 2 to 4 mm outside the ball from the cheek
# forward (left there it is a flange round the wing: MEASURED Dec 5, light slivers behind the wing in profile), and the
# template's long tip in front of and under the ball
Pn = V[nose_i]
pull = (smooth(root_z - TP["pullAboveMm"][1] * 1e-3, root_z - TP["pullAboveMm"][0] * 1e-3, Pn[:, 2]) * smooth(tc[2] - th[3] - TP["pullBelowMm"] * 1e-3, tc[2] - th[3] - 0.4 * TP["pullBelowMm"] * 1e-3, Pn[:, 2])
        * smooth(1.15 * th[0], 0.9 * th[0], np.abs(Pn[:, 0])) * smooth(tc[1] + 0.003, tc[1], Pn[:, 1]))
for sgn in (1, -1):
    wc = place(WG["c"], sgn)
    side = sgn * (Pn[:, 0] - wc[0])                             # outward of the wing's middle is plus
    pull = np.maximum(pull, np.where(side > 0, smooth(WG["pullOutward"][1] * wh[0], WG["pullOutward"][0] * wh[0], side), smooth(1.15 * wh[0], 0.95 * wh[0], -side))
                      * smooth(wc[2] - 1.1 * wh[3], wc[2] - 0.8 * wh[3], Pn[:, 2]) * smooth(wc[2] + 1.1 * wh[2], wc[2] + 0.8 * wh[2], Pn[:, 2])
                      * smooth(wc[1] + WG["pullBehind"][1] * wh[1], wc[1] + WG["pullBehind"][0] * wh[1], Pn[:, 1]))
# 2c. The template's nostril is a pocket and its wing groove a fold. Laid on to the body point by point, a pocket's walls
# land on top of each other whichever way each point is moved (MEASURED Dec 5: 251 triangles facing into the body with
# lines from the balls' middles, 555 along the gauge's climb; the pocket's far points went to the BACK of the body, inside
# the head, and the sheet diving in after them was the dark cut beside the tip). So every point that the body takes is
# first laid on one smooth sheet stretched between the points that stay (each at the mean of its neighbours: a soap film,
# which has no pocket and no fold), and from the sheet goes forward on to the body's front along a line from ONE place
# behind the face (nose.seenFrom), to the furthest place on that line that is still in the body. Seen from one place a
# sheet without folds lands without folds.
S_m = (body(Pn) < 1.0) | (pull > 0.02)
s_i = nose_i[S_m]; s_pull = pull[S_m]; s_orig = V[s_i].copy(); s_was_in = body(s_orig) < 1.0; s_n = len(s_i)
s_slot = np.full(len(V), -1); s_slot[s_i] = np.arange(s_n)
s_tr = stris[(s_slot[stris] >= 0).any(1)]
s_e = np.concatenate([s_tr[:, [0, 1]], s_tr[:, [1, 2]], s_tr[:, [2, 0]], s_tr[:, [1, 0]], s_tr[:, [2, 1]], s_tr[:, [0, 2]]])
s_e = np.unique(s_e[s_slot[s_e[:, 0]] >= 0], axis=0)
s_A = np.zeros((s_n, s_n)); s_B = np.zeros((s_n, 3))
s_A[np.arange(s_n), np.arange(s_n)] = np.maximum(np.bincount(s_slot[s_e[:, 0]], minlength=s_n), 1)
s_inner = s_slot[s_e[:, 1]] >= 0
np.add.at(s_A, (s_slot[s_e[s_inner, 0]], s_slot[s_e[s_inner, 1]]), -1.0)
np.add.at(s_B, s_slot[s_e[~s_inner, 0]], V[s_e[~s_inner, 1]])
sheet = np.linalg.solve(s_A, s_B)
seen_from = place(NZ["seenFrom"])
ray = sheet - seen_from; ray /= np.linalg.norm(ray, axis=1)[:, None]
t_in = np.full(s_n, np.nan)
for t in np.arange(0.0, 0.18, 0.0005):
    t_in[body(seen_from + ray * t) < 1.0] = t
s_hit = ~np.isnan(t_in)
lo = np.where(s_hit, t_in, 0.0); hi = lo + 0.0005
for _ in range(14):
    md = 0.5 * (lo + hi); ins = body(seen_from + ray * md[:, None]) < 1.0
    lo = np.where(ins, md, lo); hi = np.where(ins, hi, md)
V[s_i[s_hit]] = s_orig[s_hit] + (seen_from + ray[s_hit] * lo[s_hit, None] - s_orig[s_hit]) * np.where(s_was_in[s_hit], back_gate(s_i[s_hit]), s_pull[s_hit])[:, None]
onto_body(s_i[~s_hit], s_pull[~s_hit])                         # a point whose line misses the body lies beside it: the short way in
body_out, body_in = int(s_was_in.sum()), int((~s_was_in).sum())
sheet_missed = int((~s_hit).sum())
RX = NZ["relax"]
in_set = np.zeros(len(V), dtype=bool); in_set[nose_i[np.linalg.norm(V[nose_i] - before_balls, axis=1) > 2e-4]] = True
is_nose = np.zeros(len(V), dtype=bool); is_nose[nose_i] = True
ntr2 = stris[is_nose[stris].all(1)]
for _ in range(RX["rings"]):
    in_set[ntr2[in_set[ntr2].any(1)].ravel()] = True
rel = np.where(in_set)[0]
slot = np.full(len(V), -1); slot[rel] = np.arange(len(rel))
tr_r = stris[in_set[stris].any(1)]
ea = np.concatenate([tr_r[:, [0, 1]], tr_r[:, [1, 2]], tr_r[:, [2, 0]], tr_r[:, [1, 0]], tr_r[:, [2, 1]], tr_r[:, [0, 2]]])
ea = np.unique(ea[in_set[ea[:, 0]]], axis=0)
cnt = np.bincount(slot[ea[:, 0]], minlength=len(rel)).astype(float)
for _ in range(RX["rounds"]):
    acc = np.zeros((len(rel), 3))
    np.add.at(acc, slot[ea[:, 0]], V[ea[:, 1]])
    V[rel] += RX["share"] * (acc / np.maximum(cnt, 1)[:, None] - V[rel])
    onto_body(rel, np.zeros(len(rel)))
# the nose's points have gone a long way sideways (a cheek point 45 mm out now lies on the wing at 36): each takes its
# place on the pictures, and its share of a groove's dark bed, from where it lies NOW. Kept from before, the nasolabial
# groove's bed came with the cheek on to the wing's wall, where the front view sees it edge-on (MEASURED Dec 5: light flat
# triangles in the hollow behind the wing).
UV_XZ[nose_i] = V[nose_i][:, [0, 2]]
nbed = np.zeros(len(nose_i))
for g in SC["grooves"]["lines"]:
    for sgn in ((1, -1) if g["both"] else (1,)):
        d = seg_dist(V[nose_i][:, [0, 2]], maps.rounded(g["pts"]) * 1e-3 * np.array([sgn, 1]))
        nbed = np.maximum(nbed, np.exp(-(d / (0.8 * g["w"] * 1e-3)) ** 2) * min(1.0, g["depth"] / 3.0))
# and no bed on a wing itself: the groove's line runs beside it, and its wall is seen edge-on from the front
nbed *= smooth(WG["noBedWithin"][0], WG["noBedWithin"][1], gauges(V[nose_i])[1:].min(0))
bed[nose_i] = nbed * guard[nose_i]
# a fold shows as triangles of the body's surface that face into it
on_b = np.zeros(len(V), dtype=bool); on_b[nose_i[np.abs(body(V[nose_i]) - 1.0) < 0.03]] = True
tb = stris[on_b[stris].all(1)]
cb = V[tb].mean(1); eps = 1e-4
grad = np.c_[body(cb + [eps, 0, 0]) - body(cb - [eps, 0, 0]), body(cb + [0, eps, 0]) - body(cb - [0, eps, 0]), body(cb + [0, 0, eps]) - body(cb - [0, 0, eps])]
nb = np.cross(V[tb[:, 1]] - V[tb[:, 0]], V[tb[:, 2]] - V[tb[:, 0]])
facing = (nb * grad).sum(1) / (np.linalg.norm(nb, axis=1) * np.linalg.norm(grad, axis=1) + 1e-20)
facing *= np.sign(np.median(facing))
by2 = np.array([V[mid[np.abs(V[mid, 2] - z) < 0.0025], 1].min() if (np.abs(V[mid, 2] - z) < 0.0025).any() else np.nan for z in bz])
REC["nose"] = {"rootM": [root_y, root_z], "tipOutBeforeM": root_y - tip_before, "tipOutAfterM": root_y - float(np.nanmin(by2)), "bridgeMostMoveM": float(np.abs(dy).max()),
               "wingPointsUnfolded": int(len(u_i)), "trianglesOnTheBody": int(len(tb)), "ofThemFacingIn": int((facing < 0).sum()), "pointsOutOnToTheBody": body_out, "pointsDrawnIn": body_in, "pointsWhoseLineMissed": sheet_missed, "pointsEvenedOut": int(len(rel)),
               "lowestM": float(V[nose_i[(np.abs(V[nose_i, 0]) < 0.012) & (V[nose_i, 1] < tc[1] + 0.01)], 2].min()), "widestM": float(np.abs(V[nose_i[V[nose_i, 1] < root_y + 0.01], 0]).max())}
lap("the nose " + json.dumps(REC["nose"]))
# thumb marks: shallow dents pressed along the surface's own direction
stris = tris_of([p for p in polys if skin[p[0]]])
N = vnormals(V, stris)
rng = np.random.default_rng(SC["thumbMarks"]["seed"])
tm = SC["thumbMarks"]
cand = sk_i[(V[sk_i, 1] < 0.12)]
for c in rng.choice(cand, tm["count"], replace=False):
    r = rng.uniform(*tm["radiusM"]); dp = rng.uniform(*tm["depthM"])
    d = np.linalg.norm(V[sk_i] - V[c], axis=1)
    V[sk_i] -= N[sk_i] * (dp * np.exp(-(d / r) ** 2) * guard[sk_i])[:, None]
# the ears: the template's are small and lie flat; his are long and stand off. Each is stretched from its lobe and its back
# edge and stood out, by how far a point already stands off the skull.
EA = SC["ears"]
bx = EA["box"]
in_box = skin & (V[:, 1] > bx["y"][0]) & (V[:, 1] < bx["y"][1]) & (V[:, 2] > bx["z"][0]) & (V[:, 2] < bx["z"][1])
we = np.where(in_box, smooth(EA["fromXM"][0], EA["fromXM"][1], np.abs(V[:, 0])), 0.0)
ear_before = {"yM": [float(V[we > 0.6, 1].min()), float(V[we > 0.6, 1].max())], "zM": [float(V[we > 0.6, 2].min()), float(V[we > 0.6, 2].max())], "outM": float(np.abs(V[we > 0.6, 0]).max())}
V[:, 2] = EA["lobeZM"] + (V[:, 2] - EA["lobeZM"]) * (1 + (EA["tall"] - 1) * we)
V[:, 1] = EA["backYM"] + (V[:, 1] - EA["backYM"]) * (1 + (EA["wide"] - 1) * we)
V[:, 0] += np.sign(V[:, 0]) * EA["standOffM"] * smooth(EA["fromXM"][0], ear_before["outM"], np.abs(V[:, 0])) * (we > 0)
# the ear's lower half and lobe stand out a little further still (lowOutM, full under lowZM[1], none over lowZM[0])
V[:, 0] += np.sign(V[:, 0]) * EA["lowOutM"] * we * smooth(EA["lowZM"][0], EA["lowZM"][1], V[:, 2])
REC["ears"] = {"before": ear_before, "after": {"yM": [float(V[we > 0.6, 1].min()), float(V[we > 0.6, 1].max())], "zM": [float(V[we > 0.6, 2].min()), float(V[we > 0.6, 2].max())], "outM": float(np.abs(V[we > 0.6, 0]).max())},
               "sheet": EA["sheet"]}
# the lid's dome and the bag made even. Between each fold and the eye's opening a line ran across the upper lid and a second
# line under the lower lid's edge (SEEN Dec 5 at 4 times the size; MEASURED on the points at x -52 mm: the lid's skin 1 mm
# farther back at 15 to 16.5 mm over the eye's middle than at 14 and at 19.5). The skin's outer points inside the mound's
# rim, clear of the rim (the folds) by lidEven.clearOfRimMm and outside the no-sculpt ellipse, take the mean depth of the
# points they share an edge with, lidEven.rounds times; depth only, so the front view's layout stays.
LE = SC["eyes"].get("lidEven")
if LE:
    def _inside(xz, poly):
        x, z = xz[:, 0], xz[:, 1]; ins = np.zeros(len(xz), dtype=bool)
        for (x0, z0), (x1, z1) in zip(poly, np.roll(poly, -1, axis=0)):
            if z0 == z1:
                continue
            cr = ((z0 > z) != (z1 > z)) & (x < x0 + (z - z0) * (x1 - x0) / (z1 - z0))
            ins ^= cr
        return ins
    _vn = vnormals(V, tris_of([p for p in polys if skin[p[0]]]))
    _mound = [d for d in SC["domes"]["spots"] if d["name"] == "eyeMound"][0]
    _w = np.zeros(len(V)); _xz = V[:, [0, 2]]
    _cand = np.zeros(len(V), dtype=bool); _cand[face] = True
    _cand &= _vn[:, 1] < -0.2
    for _side in ("L", "R"):
        _rim = np.array(_mound["rim"][_side], dtype=float) * 1e-3
        _ci = np.where(_cand)[0]
        _in = _inside(_xz[_ci], _rim)
        _dr = _seg_dist(_xz[_ci], np.vstack([_rim, _rim[:1]]))
        _w[_ci] = np.maximum(_w[_ci], np.where(_in, smooth(LE["clearOfRimMm"] * 1e-3, (LE["clearOfRimMm"] + LE["easeMm"]) * 1e-3, _dr), 0.0) * smooth(0.9, 1.0, guard[_ci]))
    _nb = [[] for _ in range(len(V))]
    for p in polys:
        if skin[p[0]]:
            for i, j in zip(p, p[1:] + p[:1]):
                _nb[i].append(j); _nb[j].append(i)
    _zi = np.where(_w > 0)[0]; _y0 = V[_zi, 1].copy()
    for _ in range(LE["rounds"]):
        _m = np.array([V[_nb[i], 1].mean() for i in _zi])
        V[_zi, 1] += _w[_zi] * (_m - V[_zi, 1])
    REC["lidEven"] = {"points": int(len(_zi)), "movedAtMostMm": round(float(np.abs(V[_zi, 1] - _y0).max()) * 1e3, 2), "movedMeanMm": round(float(np.abs(V[_zi, 1] - _y0).mean()) * 1e3, 2)}
lap("sculpt")

# ------------------------------------------------------------------ the corners of the eye
# F2's opening is shorter from corner to corner than the template's on his large ball. Three steps, both eyes alike:
# 0. Each corner and the skin about it are drawn along the eye line.
# 1. The template's lid skin by the outer corner lies inside his ball, and clearing it straight out from the ball's middle
#    lands it on the ball's flank, so the corner stood at the ball's side. Skin inside the ball is first brought straight
#    forward on to the ball's front, where it covers the ball as a lid does; toward the ball's rim seen from the front
#    (wrapShare of its radius, from and to) that gives way to the clearing straight out from the middle, and so it does
#    toward the opening's middle (wrapFromM outward of the ball's middle, from and to), where the lids stay as they were set.
# 2. From a little before each new corner to the old one the two lid edges are brought together on the line midway
#    between them, as a seam of clay pressed shut: each edge goes half the way, and the skin over and under it follows
#    less the farther it lies from the edge. Where the lids are shut at rest the blink has nothing left to do, so it is
#    taken off there by the same share.
# a lid has a front and a lining. Pressed on to one ball they would lie in each other; the front (a point whose own
# direction faces away from the ball's middle) is held lidThickM farther off than the lining, so the lid keeps its thickness.
# Read before the corners are worked, while front and lining still lie apart.
N0 = vnormals(V, stris)
for e in eyes.values():
    dh = V[sk_i] - e["c"]
    rr = np.linalg.norm(dh, axis=1)
    facing = (N0[sk_i] * dh).sum(1) / np.maximum(rr, 1e-9)
    LID_T = np.maximum(LID_T, np.where(rr < e["r"] + 0.02, E["lidThickM"] * smooth(0.0, 0.7, facing), 0.0))
CN = E["corners"]
SHUT = np.zeros(len(sk_i))                           # how far each skin point is part of a seam pressed shut
REC["eyes"]["corners"] = {}
Pc, _ = clear_balls(V)
for side, k in (("L", "eyeBlinkLeft"), ("R", "eyeBlinkRight")):
    e = eyes[side]; sg = 1.0 if e["c"][0] > 0 else -1.0
    box, cx_, low, top = opening_box(Pc, stris, e, columns=True)
    rec = {"before": {a: round(b, 5) for a, b in box.items()}}
    u = (V[sk_i, 0] - e["c"][0]) * sg                          # outward from the ball's middle
    zr = V[sk_i, 2] - e["c"][2]
    front = V[sk_i, 1] < e["c"][1]                             # the front of the head only
    ends = {"outer": (1.0, box["outerM"]), "inner": (-1.0, box["innerM"])}
    zc = float(0.5 * (low + top)[np.argmax(cx_ * sg)])         # the outer corner's height
    zi = float(0.5 * (low + top)[np.argmin(cx_ * sg)])         # the inner corner's height
    # 0: each corner and the skin about it are drawn along the eye line toward the nose, the lids stretching after it
    I, O = CN["inner"], CN["outer"]
    wn = smooth(-box["innerM"] - I["noseSideM"], -box["innerM"], u) * (1.0 - smooth(-box["innerM"], -box["innerM"] + I["eyeSideM"], u)) \
        * (1.0 - smooth(I["highM"][0], I["highM"][1], np.abs(zr - zi))) * front
    wo = smooth(box["outerM"] - O["eyeSideM"], box["outerM"], u) * (1.0 - smooth(box["outerM"], box["outerM"] + O["templeSideM"], u)) \
        * (1.0 - smooth(O["highM"][0], O["highM"][1], np.abs(zr - zc))) * front
    V[sk_i, 0] -= sg * (I["towardNoseM"] * wn + O["towardNoseM"] * wo)
    u = (V[sk_i, 0] - e["c"][0]) * sg
    rec["drawnAlong"] = {"pointsMovedInner": int((wn > 1e-3).sum()), "pointsMovedOuter": int((wo > 1e-3).sum())}
    # 1
    rho2 = u ** 2 + zr ** 2
    wrap = (1.0 - smooth(CN["wrapShare"][0], CN["wrapShare"][1], np.sqrt(rho2) / e["r"])) * smooth(CN["wrapFromM"][0], CN["wrapFromM"][1], u) * front
    on_ball = e["c"][1] - np.sqrt(np.maximum((e["r"] + E["lidGapM"] + LID_T) ** 2 - rho2, 0.0))
    inside = (V[sk_i, 1] > on_ball) & (rho2 < e["r"] ** 2)
    fwd = np.where(inside, wrap * (on_ball - V[sk_i, 1]), 0.0)
    V[sk_i, 1] += fwd
    rec["wrap"] = {"pointsMoved": int((np.abs(fwd) > 1e-5).sum()), "farthestMoveM": round(float(np.abs(fwd).max()), 5)}
    # 2
    Pc, _ = clear_balls(V)
    box2, cx_, low, top = opening_box(Pc, stris, e, columns=True)
    rec["wrapped"] = {a: round(b, 5) for a, b in box2.items()}
    cu = cx_ * sg; o = np.argsort(cu)
    ker = np.ones(CN["evenColumns"]) / CN["evenColumns"]       # the two edges read evenly, so the seam is a line and not a row of steps
    even = lambda a: np.convolve(np.pad(a, len(ker) // 2, mode="edge"), ker, mode="valid")[:len(a)]
    lo_at, up_at = np.interp(u, cu[o], even(low[o])), np.interp(u, cu[o], even(top[o]))
    mid = 0.5 * (lo_at + up_at)
    shut = np.zeros(len(sk_i))
    for name, (sgn_c, old) in ends.items():
        if CN[name]["inM"] <= 0:
            continue
        new = old - CN[name]["inM"]
        shut = np.maximum(shut, smooth(new - CN["easeM"], new, sgn_c * u) * (1.0 - smooth(old, old + CN["pastM"], sgn_c * u)))
    shut *= front
    over = zr >= mid
    edge = np.where(over, up_at, lo_at)
    far = np.maximum(np.where(over, zr - up_at, lo_at - zr), 0.0)
    move = shut * (mid - edge + np.where(over, -1.0, 1.0) * CN["overlapM"]) * np.exp(-(far / CN["followM"]) ** 2)
    V[sk_i, 2] += move
    shapes[k][sk_i] *= (1.0 - shut)[:, None]
    blink_left[k][sk_i] *= (1.0 - shut)[:, None]
    SHUT = np.maximum(SHUT, shut)
    rec["press"] = {"pointsMoved": int((np.abs(move) > 1e-5).sum()), "farthestMoveM": round(float(np.abs(move).max()), 5)}
    REC["eyes"]["corners"][side] = rec

# ------------------------------------------------------------------ lids clear of the eyeballs, at rest and in every shape
V0 = V.copy()
# a seam pressed shut is one layer of clay: every point of it is held the lid's whole thickness off the ball, front and
# lining alike, so the seam is a smooth strip and not a crumple of the two
LID_T = np.maximum(LID_T, SHUT * E["lidThickM"])
V, n_rest = clear_balls(V)
moved_rest = np.linalg.norm(V - V0, axis=1)
REC["eyes"]["lidPointsMovedOutAtRest"] = n_rest
REC["eyes"]["farthestLidMoveAtRestM"] = float(moved_rest.max())
REC["eyes"]["openingAtRest"] = {s_: {k: round(v, 5) for k, v in opening_box(V, stris, e).items()} for s_, e in eyes.items()}
lap(f"the opening at rest {REC['eyes']['openingAtRest']}")
# ------------------------------------------------------------------ the faces, as forms in the points
# faces.json: what each shape does to the clay beyond the template's own move, given on F2's front view ([x, z] in mm from
# the middle of the eye line; x is his left). A weight stays 0..1, so the size of a face is built into its shape here.
FA = json.load(open(os.path.join(HERE, "faces.json")))
soft_i = np.where(skin | (part == "mouth_interior"))[0]
front_i = sk_i[V0[sk_i, 1] < 0.03]


def front_point(x, z):
    """the front skin's point at a place on the sheet (rest form)"""
    d = np.hypot(V0[front_i, 0] - x, V0[front_i, 2] - z)
    near = front_i[d < d.min() + 0.003]
    return V0[near[V0[near, 1].argmin()]]


def near_w(c, r):
    return 1.0 - smooth(0.0, r, np.linalg.norm(V0[soft_i] - c, axis=1))


REC["faces"] = {}
for nm, spec in FA["shapes"].items():
    for key, sx in (((nm + "Left", 1.0), (nm + "Right", -1.0)) if spec.get("pair") else ((nm, 1.0),)):
        d = shapes[key].copy()
        before = float(np.linalg.norm(d, axis=1).max())
        for op in spec["ops"]:
            kind = op["do"]
            if kind == "groove":
                pts = [front_point(sx * p[0] / 1000, p[1] / 1000) for p in op["pts"]]
                dist = np.full(len(soft_i), 9.0)
                for a, b in zip(pts[:-1], pts[1:]):
                    ab = b - a
                    t = np.clip(((V0[soft_i] - a) @ ab) / (ab @ ab), 0, 1)
                    dist = np.minimum(dist, np.linalg.norm(V0[soft_i] - (a + t[:, None] * ab), axis=1))
                w = np.exp(-(dist / (op["w"] / 1000)) ** 2)
                d[soft_i] -= N0[soft_i] * (w * op["depth"] / 1000)[:, None]
                continue
            if "pts" in op:                                 # round a line instead of round a point
                pts = [front_point(sx * p[0] / 1000, p[1] / 1000) for p in op["pts"]]
                dist = np.full(len(soft_i), 9.0)
                for a, b in zip(pts[:-1], pts[1:]):
                    ab = b - a
                    t = np.clip(((V0[soft_i] - a) @ ab) / (ab @ ab), 0, 1)
                    dist = np.minimum(dist, np.linalg.norm(V0[soft_i] - (a + t[:, None] * ab), axis=1))
                w = 1.0 - smooth(0.0, op["r"] / 1000, dist)
            else:
                c = front_point(sx * op["c"][0] / 1000, op["c"][1] / 1000)
                w = near_w(c, op["r"] / 1000)
            if op.get("side"):                              # only this shape's own half of the face (the two halves meet evenly)
                w = w * smooth(-0.008, 0.008, sx * V0[soft_i, 0])
            if kind == "amplify":
                d[soft_i] *= (1.0 + op["by"] * w)[:, None]
            elif kind == "push":
                d[soft_i] += w[:, None] * (np.array(op["move"]) * [sx, 1, 1] / 1000)
            elif kind == "swell":
                d[soft_i] += N0[soft_i] * (w * op["h"] / 1000)[:, None]
            else:
                raise SystemExit("faces.json: unknown op " + kind)
        shapes[key] = d
        REC["faces"][key] = {"ops": len(spec["ops"]), "farthestBeforeMm": round(before * 1000, 2), "farthestAfterMm": round(float(np.linalg.norm(d, axis=1).max()) * 1000, 2)}
lap("faces " + json.dumps(REC["faces"]))
for k in list(shapes):
    d = shapes[k]
    if not np.abs(d[sk_i]).any():
        continue
    P, n = clear_balls(V0 + d, k)
    shapes[k] = P - V
    shapes[k][np.linalg.norm(shapes[k], axis=1) < LOOK["deltaFloorM"]] = 0.0
# the blink is lengthened until no eyeball shows at 1 (his lids hang over a larger ball than the template's)
REC["blink"] = {}
for side, k in (("L", "eyeBlinkLeft"), ("R", "eyeBlinkRight")):
    d0 = blink0[k] * blink_left[k]
    for f in np.arange(1.0, 1.61, 0.05):
        P, _ = clear_balls(V0 + f * d0)
        share, hgt = eye_showing(P, stris, eyes[side])
        if share <= 0.0:
            break
    shapes[k] = P - V
    shapes[k][np.linalg.norm(shapes[k], axis=1) < LOOK["deltaFloorM"]] = 0.0
    REC["blink"][k] = {"lengthenedBy": round(float(f), 2), "showingAt1": share, "openHeightAt1M": hgt}
lap("lids clear of the balls")


# ------------------------------------------------------------------ lids clear of the balls in mixes of shapes too
# Each shape alone was cleared above. Shapes add in straight lines while the eye turns in an arc and the dome over the
# iris goes with it, so a lid can stand in the ball in a mix that no shape alone shows: a look up with a look aside,
# a look at half, a look under a half blink, the faces of presets.json. Each such mix is cleared as a whole and what
# it takes is shared out over the shapes of the mix that move the point (by their weights), round after round.
def gaze_mix(w):
    g = {}
    for side, nm in (("L", "Left"), ("R", "Right")):
        pitch = math.radians(TURN["down"] * w.get("eyeLookDown" + nm, 0.0) - TURN["up"] * w.get("eyeLookUp" + nm, 0.0))
        yaw = math.radians((1.0 if side == "L" else -1.0) * (TURN["out"] * w.get("eyeLookOut" + nm, 0.0) - TURN["in"] * w.get("eyeLookIn" + nm, 0.0)))
        g[side] = np.array([math.cos(pitch) * math.sin(yaw), -math.cos(pitch) * math.cos(yaw), -math.sin(pitch)])
    return g


def mix_list():
    out = []
    for nm, other in (("Left", {"In": "In", "Out": "Out"}), ("Right", {"In": "In", "Out": "Out"})):
        looks = []
        for a in ("Up", "Down", None):
            for b in ("In", "Out", None):
                if a or b:
                    looks.append({("eyeLook%s%s" % (x, nm)): 1.0 for x in (a, b) if x})
        with_ = [{}, {"eyeSquint" + nm: 1.0}, {"eyeBlink" + nm: 0.5}, {"eyeWide" + nm: 1.0}, {"browDown" + nm: 1.0}, {"cheekSquint" + nm: 1.0}]
        for lk in looks:
            for share in (1.0, 0.75, 0.5, 0.25):
                for more in with_:
                    w = {k: share * x for k, x in lk.items()}
                    w.update(more)
                    out.append(w)
        for more in with_[1:]:
            for more2 in with_[1:]:
                if more is not more2:
                    w = dict(more); w.update(more2); out.append(w)
    _pr = json.load(open(os.path.join(HERE, "presets.json")))
    for grp in ("faces", "more"):
        for nm, w in _pr.get(grp, {}).items():
            w = {k: float(x) for k, x in w.items() if k in shapes}
            out.append(w)
            out.append({k: 0.5 * x for k, x in w.items()})
    return out


def mix_through(w):
    """skin points of the mix that stand inside a ball (its dome counted, turned as the mix turns it), and how deep."""
    P = V.copy()
    for k, x in w.items():
        P += x * shapes[k]
    gz, n, deep = gaze_mix(w), 0, 0.0
    for s_, e in eyes.items():
        d = P[sk_i] - e["c"]
        r = np.linalg.norm(d, axis=1)
        rb = e["r"] + cornea(d / np.maximum(r, 1e-9)[:, None], gz[s_])
        n += int((r < rb - 1e-6).sum()); deep = max(deep, float((rb - r).max()))
    return n, max(deep, 0.0)


MIXES = mix_list()
alone0 = {k: shapes[k].copy() for k in shapes}
first = [mix_through(w) for w in MIXES]
REC["eyeballThroughLidMixes"] = {
    "mixes": len(MIXES),
    "note": "looks up, down, in, out and their pairs at 1, 0.75, 0.5 and 0.25, each alone and with a squint, a half blink, a wide eye, a low brow or a raised cheek; those five in pairs; every face of presets.json at 1 and at 0.5",
    "before": {"mixesWithPoints": int(sum(1 for n, _ in first if n)), "mostPoints": int(max(n for n, _ in first)), "deepestMm": round(max(dp for _, dp in first) * 1000, 3)},
}
MIX_CLEAR = os.environ.get("VINCE_NO_MIX_CLEAR") != "1"        # switched off only to make the "before" still of a pair
REC["eyeballThroughLidMixes"]["cleared"] = MIX_CLEAR
for rnd in range(12 if MIX_CLEAR else 0):
    hit = 0
    for w in MIXES:
        P = V.copy()
        for k, x in w.items():
            P += x * shapes[k]
        gz, c = gaze_mix(w), np.zeros((len(sk_i), 3))
        for s_, e in eyes.items():
            d = P[sk_i] - e["c"]
            r = np.linalg.norm(d, axis=1)
            least = e["r"] + E["lidGapM"] + LID_T + cornea(d / np.maximum(r, 1e-9)[:, None], gz[s_])
            ins = r < least - 1e-7
            c[ins] = d[ins] / np.maximum(r[ins], 1e-9)[:, None] * (least[ins] - r[ins])[:, None]
        if not c.any():
            continue
        hit += 1
        ks = [k for k, x in w.items() if x > 0]
        mv = np.array([(np.abs(shapes[k][sk_i]).max(1) > 1e-5) * w[k] for k in ks])         # the share of each shape at each point
        none = mv.sum(0) <= 0
        mv[:, none] = np.array([w[k] for k in ks])[:, None]
        den = (mv * np.array([w[k] for k in ks])[:, None]).sum(0)
        for i, k in enumerate(ks):
            shapes[k][sk_i] += c * (mv[i] / den)[:, None]
    if not hit:
        break
last = [mix_through(w) for w in MIXES]
grown = {k: round(float(np.linalg.norm(shapes[k] - alone0[k], axis=1).max()) * 1000, 3) for k in shapes}
REC["eyeballThroughLidMixes"].update({
    "rounds": (rnd + 1) if MIX_CLEAR else 0,
    "after": {"mixesWithPoints": int(sum(1 for n, _ in last if n)), "mostPoints": int(max(n for n, _ in last)), "deepestMm": round(max(dp for _, dp in last) * 1000, 3)},
    "shapesMovedMm": {k: v for k, v in sorted(grown.items(), key=lambda kv: -kv[1]) if v > 0},
    "shapesMovedNote": "the farthest any lid point of the shape was moved off the ball to clear the mixes: at that shape alone the lid stands that much farther off the ball than the shape alone needs",
})
del alone0
lap("lids clear in mixes " + json.dumps({k: REC["eyeballThroughLidMixes"][k] for k in ("mixes", "before", "rounds", "after")}))
# the trough under the lower lid's edge filled, on the rest alone and after every shape is made (a shape is a move, so it
# rides on the filled skin as it did on the trough, and no shape's stored moves change). The lid lies on the ball and
# follows it back, and the bag's crown stands forward again under it: between the two the skin lay behind both (MEASURED
# Dec 5 on the points at x 48 mm: 3 mm behind, 7 mm under the lid's edge), seen as a second line where F2's bag is one
# dome. For each point of lidEven's set (none on the lids' edges, none on the folds) the skin's outer points inside the
# mound's rim within lidEven.fill.halfColumnMm of it across the face, under the opening, are taken as one
# profile up the face; where the point lies behind the straight line between two points of that profile that stand
# farther forward above and below it, it comes forward to the line (at most lidEven.fill.mostMm). Forward only: a dome
# keeps its crown.
if LE and LE.get("fill"):
    _FI = LE["fill"]; _fy = np.zeros(len(V)); _inzi = np.zeros(len(V), dtype=bool); _inzi[_zi] = True
    for _side in ("L", "R"):
        _rim = np.array(_mound["rim"][_side], dtype=float) * 1e-3
        _ci = np.where(_cand)[0]; _ci = _ci[_inside(V[_ci][:, [0, 2]], _rim)]
        _cz = eyes[_side]["c"][2] + _FI["splitOverEyeMm"] * 1e-3
        for _half in (-1.0,):                               # under the opening only: over it the lid's dome has no such trough
            _hi = _ci[(V[_ci, 2] - _cz) * _half > 0]
            for i in _hi[_inzi[_hi]]:
                _m = _hi[np.abs(V[_hi, 0] - V[i, 0]) < _FI["halfColumnMm"] * 1e-3]
                _o = _m[np.argsort(V[_m, 2])]; _hull = []
                for _z, _y in zip(V[_o, 2], V[_o, 1]):
                    while len(_hull) >= 2 and (_hull[-1][1] - _hull[-2][1]) * (_z - _hull[-2][0]) >= (_y - _hull[-2][1]) * (_hull[-1][0] - _hull[-2][0]):
                        _hull.pop()
                    _hull.append((_z, _y))
                _hz = np.array(_hull)
                # none toward the corners, where the profile up the face is the nose's flank or the temple and not lid and bag
                _fy[i] = min(float(np.interp(V[i, 2], _hz[:, 0], _hz[:, 1])) - V[i, 1], 0.0) * (1 - smooth(_FI["acrossMm"][0] * 1e-3, _FI["acrossMm"][1] * 1e-3, abs(V[i, 0] - eyes[_side]["c"][0])))
    for _ in range(int(_FI["smoothRounds"])):
        _fy[_zi] = 0.5 * _fy[_zi] + 0.5 * np.array([_fy[_nb[i]].mean() for i in _zi])
    _fy = np.maximum(_fy * _w * _FI.get("share", 1.0), -_FI["mostMm"] * 1e-3)
    V[:, 1] += _fy
    REC["lidFill"] = {"points": int((_fy < -5e-5).sum()), "broughtForwardAtMostMm": round(float(-_fy.min()) * 1e3, 2), "points1mmOrMore": int((_fy < -1e-3).sum())}

# ------------------------------------------------------------------ teeth: one even row
# MEASURED Dec 5 (d7af04f9) from the seat at the laugh's peak, both tiers alike: the template's upper teeth are 16 closed
# lumps, the two middle ones 15.8 mm wide, each bulging on its own with a notch to its neighbour; the reader calls them
# crooked lumps and counts two large middle teeth with the side teeth shrinking fast. Here the row is laid out again
# along its own arch: the front teeth narrower and nearly alike, the back teeth taking up the rest of the arch's length,
# every tooth as wide as its place so no gap is left, the outer faces pressed toward one arch, the crown ends on one
# line and the cusps pressed flat. Point count, order and triangles stay; only places move.
def _islands(ii):
    at = {int(v): k for k, v in enumerate(ii)}
    par = list(range(len(ii)))

    def find(a):
        while par[a] != a:
            par[a] = par[par[a]]; a = par[a]
        return a
    for p in polys:
        if p[0] in at:
            q = [at[v] for v in p if v in at]
            for a in q[1:]:
                par[find(a)] = find(q[0])
    root = np.array([find(a) for a in range(len(ii))])
    return [ii[root == r] for r in sorted(set(root))]


def even_row(nm, sgn, RW):
    ii = np.where(part == nm)[0]
    teeth = _islands(ii)
    cen = np.array([V[t][:, :2].mean(0) for t in teeth])
    mid_y = cen[:, 1].max()
    order = np.argsort(np.arctan2(cen[:, 0], -(cen[:, 1] - mid_y)))          # round the arch from one back end to the other
    teeth = [teeth[k] for k in order]; cen = cen[order]
    n = len(teeth); half = n // 2
    if n % 2 or not (cen[half - 1, 0] * cen[half, 0] < 0):
        raise SystemExit(f"{nm}: {n} teeth, not a row with a middle")
    # the arch through the teeth's middles, by its own length from the middle of the row
    seg = np.linalg.norm(np.diff(cen, axis=0), axis=1)
    s_old = np.concatenate([[0.0], np.cumsum(seg)]); s_old -= 0.5 * (s_old[half - 1] + s_old[half])
    A = lambda s, odd: np.stack([s ** k for k in ((1, 3, 5, 7) if odd else (0, 2, 4, 6, 8))], axis=1)
    cx = np.linalg.lstsq(A(s_old, True), cen[:, 0], rcond=None)[0]; cy = np.linalg.lstsq(A(s_old, False), cen[:, 1], rcond=None)[0]
    C = lambda s: np.stack([A(s, True) @ cx, A(s, False) @ cy], axis=1)

    def frame(s):
        s = np.atleast_1d(np.asarray(s, float)); d = (C(s + 1e-4) - C(s - 1e-4)); t = d / np.linalg.norm(d, axis=1)[:, None]
        nrm = np.stack([t[:, 1], -t[:, 0]], axis=1)
        out = C(s) - np.array([0.0, mid_y]); nrm *= np.sign((nrm * out).sum(1))[:, None]
        return t, nrm
    miss = float(np.linalg.norm(C(s_old) - cen, axis=1).max())
    t_old, n_old = frame(s_old)
    # each tooth in its own frame: a along the arch, d in from its outermost point, z
    FL, CU, CR = RW["face"], RW["cusps"], RW["crown"]
    loc = []
    for k, t in enumerate(teeth):
        q = V[t][:, :2] - cen[k]
        a = q @ t_old[k]; o = q @ n_old[k]
        z_end = V[t, 2].min() if sgn > 0 else V[t, 2].max()
        h = (V[t, 2] - z_end) * sgn                              # height above the crown's end
        # a crown that lies turned in its place (longer one way than the other, and that way not the arch's) is turned to the arch
        cr = h < CR["blockToMm"][0] / 1000
        turned = 0.0
        if cr.sum() >= 8:
            m2 = np.stack([a[cr] - a[cr].mean(), o[cr] - o[cr].mean()], axis=1)
            ev, evec = np.linalg.eigh(m2.T @ m2)
            ang = math.atan2(evec[1, 1], evec[0, 1]); ang = (ang + math.pi / 2) % math.pi - math.pi / 2
            if math.sqrt(ev[1] / max(ev[0], 1e-18)) > CR["turnIfLongerBy"] and abs(ang) < math.radians(CR["turnAtMostDeg"]):
                ca, sa = math.cos(-ang), math.sin(-ang); a0, o0 = a[cr].mean(), o[cr].mean()
                a, o = a0 + ca * (a - a0) - sa * (o - o0), o0 + sa * (a - a0) + ca * (o - o0)
                turned = math.degrees(ang)
        d = o.max() - o; deep = float(d.max())
        # the outer part of the crown's depth is pressed toward its outermost point (the neck and the root keep theirs: they sit in the gum)
        d0 = FL["outerShare"] * deep
        d_flat = np.where(d < d0, d * FL["keep"], d0 * FL["keep"] + (d - d0) * (deep - d0 * FL["keep"]) / max(deep - d0, 1e-9))
        d = d + (1 - smooth(FL["crownMm"][0] / 1000, FL["crownMm"][1] / 1000, h)) * (d_flat - d)
        # the crown as a block: at each height its middle and half width along the arch and through its depth. A template
        # tooth leans, narrows to its end and is a wedge seen from below (wide outside, narrow inside), so its crown fills
        # less than its place and a dark gap stands beside it.
        top = CR["blockToMm"][1] / 1000; half_win = 0.5 * CR["sliceMm"] / 1000
        hm, am, ah, dm, dh = [], [], [], [], []
        for hc in np.arange(0.0, top + 1e-9, CR["sliceStepMm"] / 1000):
            m = np.abs(h - hc) <= half_win
            if m.sum() >= 6:
                hm.append(hc); am.append(0.5 * (a[m].min() + a[m].max())); ah.append(0.5 * (a[m].max() - a[m].min())); dm.append(0.5 * (d[m].min() + d[m].max())); dh.append(0.5 * (d[m].max() - d[m].min()))
        whole = 0.5 * (a.min() + a.max())
        loc.append({"a": a - whole, "aMid": np.interp(h, hm, am) - whole, "aHalf": np.interp(h, hm, ah), "dMid": np.interp(h, hm, dm), "dHalf": np.interp(h, hm, dh), "h": h, "crownWide": float(2 * np.median(ah)),
                    "wide": float(a.max() - a.min()), "d": d, "out": float(o.max()), "deep": deep, "zEnd": float(z_end), "turned": turned})
    # the arch's half length: to the outer end of the last tooth on each side
    L = 0.5 * ((s_old[-1] + 0.5 * loc[-1]["wide"]) - (s_old[0] - 0.5 * loc[0]["wide"]))
    front = [w / 1000 for w in RW["frontWidthsMm"]]
    back_old = [0.5 * (loc[half + k]["wide"] + loc[half - 1 - k]["wide"]) for k in range(len(front), half)]
    rest = L - sum(front)
    wide = front + [w * rest / sum(back_old) for w in back_old]
    s_new = np.zeros(n); edge = 0.0
    for k in range(half):
        s_new[half + k] = edge + 0.5 * wide[k]; s_new[half - 1 - k] = -(edge + 0.5 * wide[k]); edge += wide[k]
    # the outer faces on one arch, the crown ends on one line: both smooth along the arch's length
    Q = lambda s: np.stack([np.ones(len(s)), np.abs(s), s * s], axis=1)
    c_out = np.linalg.lstsq(Q(s_old), np.array([l["out"] for l in loc]), rcond=None)[0]
    c_end = np.linalg.lstsq(Q(s_old), np.array([l["zEnd"] for l in loc]), rcond=None)[0]
    t_new, n_new = frame(s_new); c_new = C(s_new)
    out_new = Q(s_new) @ c_out; end_new = Q(s_new) @ c_end
    moved = 0.0
    for k, t in enumerate(teeth):
        l = loc[k]; w = wide[k - half] if k >= half else wide[half - 1 - k]
        block = 1 - smooth(CR["blockToMm"][0] / 1000, CR["blockToMm"][1] / 1000, l["h"])
        # seen from below the crown's outline is drawn out to its own box (a round goes to a square), so it meets its neighbours along its whole depth
        u = (l["a"] - l["aMid"]) / np.maximum(l["aHalf"], CR["leastHalfShare"] * 0.5 * w)
        v = (l["d"] - l["dMid"]) / np.maximum(l["dHalf"], 1e-4)
        mx = np.maximum(np.maximum(np.abs(u), np.abs(v)), 1e-6)
        f = np.minimum((np.hypot(u, v) / mx) ** CR["square"], 1.0 / mx)
        f = np.where(mx < 1e-5, 1.0, f)
        # behind its outer face a crown is wider than its place, so it runs into its neighbours: between two crowns a
        # shallow groove is left at the front and nothing is seen through to the mouth behind them
        over = RW["overlap"] + (CR["innerOverlap"] - RW["overlap"]) * smooth(CR["innerFromShare"][0], CR["innerFromShare"][1], l["d"] / max(l["deep"], 1e-9))
        a = block * (u * f * 0.5 * w * over) + (1 - block) * l["a"] * (w * RW["overlap"] / l["wide"])
        d = block * (l["dMid"] + v * np.where(v > 0, f, 1.0) * l["dHalf"]) + (1 - block) * l["d"]     # the outer face is not drawn out: a corner there would stand in the lip
        z = V[t, 2] + (end_new[k] - l["zEnd"])
        h = (z - end_new[k]) * sgn                              # height above the crown's end
        xy = c_new[k] + a[:, None] * t_new[k] + (out_new[k] - d)[:, None] * n_new[k]
        h0, h1 = CU["withinMm"] / 1000, CU["blendToMm"] / 1000
        hh = np.where(h < h0, h * CU["keep"], np.where(h < h1, h0 * CU["keep"] + (h - h0) * (h1 - h0 * CU["keep"]) / (h1 - h0), h))
        P = np.column_stack([xy, end_new[k] + sgn * hh])
        moved = max(moved, float(np.linalg.norm(P - V[t], axis=1).max()))
        for sh in shapes.values():                             # a shape that carries the row (the jaw's) carries each point from its new place
            if np.abs(sh[t]).max() > 1e-9:
                G = np.linalg.lstsq(np.column_stack([V[t], np.ones(len(t))]), sh[t], rcond=None)[0]
                sh[t] = sh[t] + (P - V[t]) @ G[:3]
        V[t] = P
    return {"teeth": n, "archHalfLengthMm": round(L * 1000, 1), "archFitWorstMissMm": round(miss * 1000, 2), "widthsBeforeMm": [round(0.5 * (loc[half + k]["wide"] + loc[half - 1 - k]["wide"]) * 1000, 1) for k in range(half)],
            "crownWidthsBeforeMm": [round(0.5 * (loc[half + k]["crownWide"] + loc[half - 1 - k]["crownWide"]) * 1000, 1) for k in range(half)],
            "widthsNowMm": [round(w * 1000, 1) for w in wide], "crownEndsBeforeMm": [round(loc[half + k]["zEnd"] * 1000, 1) for k in range(half)], "crownEndsNowMm": [round(float(e) * 1000, 1) for e in end_new[half:]],
            "crownsTurnedToTheArchDeg": [round(l["turned"], 1) for l in loc], "farthestAPointMovedMm": round(moved * 1000, 1)}


REC["teethRow"] = {}
for nm, sgn in (("teeth_upper", 1.0), ("teeth_lower", -1.0)):
    if nm in SC["teeth"]["row"]["rows"]:
        REC["teethRow"][nm] = even_row(nm, sgn, SC["teeth"]["row"])
lap("teeth, one even row " + json.dumps(REC["teethRow"]))

# ------------------------------------------------------------------ teeth: no root stands through the mouth's lining at rest
def crossings(P, soft_tr):
    """for each point: how many times a line from it straight to the front crosses the soft surface (skin and mouth lining)."""
    A, B, C = V[soft_tr[:, 0]], V[soft_tr[:, 1]], V[soft_tr[:, 2]]
    lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
    box = (hi[:, 0] >= P[:, 0].min()) & (lo[:, 0] <= P[:, 0].max()) & (hi[:, 2] >= P[:, 2].min()) & (lo[:, 2] <= P[:, 2].max()) & (lo[:, 1] <= P[:, 1].max())
    A, B, C = A[box], B[box], C[box]
    n = np.zeros(len(P), dtype=int)
    d = (B[:, 2] - C[:, 2]) * (A[:, 0] - C[:, 0]) + (C[:, 0] - B[:, 0]) * (A[:, 2] - C[:, 2])
    ok = np.abs(d) > 1e-16; dd = np.where(ok, d, 1)
    for s in range(0, len(P), 400):
        Q = P[s:s + 400]; x = Q[:, 0][:, None]; z = Q[:, 2][:, None]
        w0 = ((B[:, 2] - C[:, 2]) * (x - C[:, 0]) + (C[:, 0] - B[:, 0]) * (z - C[:, 2])) / dd
        w1 = ((C[:, 2] - A[:, 2]) * (x - C[:, 0]) + (A[:, 0] - C[:, 0]) * (z - C[:, 2])) / dd
        y = w0 * A[:, 1] + w1 * B[:, 1] + (1 - w0 - w1) * C[:, 1]
        n[s:s + 400] = (ok & (w0 >= 0) & (w1 >= 0) & (w0 + w1 <= 1) & (y < Q[:, 1][:, None])).sum(1)
    return n


soft_tr = tris_of([p for p in polys if part[p[0]] in ("skin", "mouth_interior")])
REC["teethRoots"] = {}
for nm, sgn in (("teeth_upper", 1.0), ("teeth_lower", -1.0)):
    ii = np.where(part == nm)[0]
    first = None
    for _ in range(6):
        odd = crossings(V[ii], soft_tr) % 2 == 1
        if first is None:
            first = int(odd.sum())
        root_end = V[ii, 2].max() if sgn > 0 else V[ii, 2].min()
        odd &= np.abs(V[ii, 2] - root_end) < 0.012          # only the roots are pressed; a crown inside a lip is counted, not hidden
        if not odd.any():
            break
        # the roots that stand through are pressed flat, to 1 mm short of the nearest of them to the crown
        lim = (V[ii[odd], 2].min() - 0.001) if sgn > 0 else (V[ii[odd], 2].max() + 0.001)
        far = (V[ii, 2] > lim) if sgn > 0 else (V[ii, 2] < lim)
        V[ii[far], 2] = lim
    # a crown that stands in a lip at rest: the row of teeth is set back until none does
    back, on_edge, lift = 0.0, 0, SC["teeth"]["offAnEdgeM"]
    for _round in range(4):
        moved = 0.0
        while (crossings(V[ii], soft_tr) % 2 == 1).any() and back < 0.008:
            V[ii, 1] += 0.0005; back += 0.0005; moved += 0.0005
        if moved > 0:                                       # and a step more, so the exporter's own test (another method) agrees
            V[ii, 1] += 0.0005; back += 0.0005
        # a point level with an edge of the soft surface (the line where the lips meet): a line to the front crosses a
        # different number of times a tenth of a millimetre higher and lower. Such a point is moved into its own row by a hair.
        for _ in range(3):
            up, dn = V[ii] + [0, 0, 1e-4], V[ii] - [0, 0, 1e-4]
            edge = crossings(up, soft_tr) != crossings(dn, soft_tr)
            if not edge.any():
                break
            V[ii[edge], 2] += sgn * lift; on_edge += int(edge.sum())
        if not (crossings(V[ii], soft_tr) % 2 == 1).any():
            break
    # the gums go back with their row of teeth: left where they were they stand in front of the crowns, and show as a
    # pink notch between the front teeth when the lips part. The lower jaw's gums are those the open jaw carries.
    g_all = np.where(part == "gums")[0]
    g_low = np.linalg.norm(shapes["jawOpen"][g_all], axis=1) > 1e-3
    g_row = g_all[g_low] if sgn < 0 else g_all[~g_low]
    V[g_row, 1] += back
    # and beside the crowns (the 12 mm of each tooth that the parted lips show) no gum stands nearer the outside of the
    # arch than 3 mm inside the crowns' own faces: the tongue of gum between the two front teeth was the pink notch
    T = V[ii]
    crown_end = T[:, 2].min() if sgn > 0 else T[:, 2].max()
    mid = np.array([0.0, 0.5 * (T[:, 1].min() + T[:, 1].max())])
    gi = g_row[np.abs(V[g_row, 2] - crown_end) < 0.012]
    tucked_g = 0
    if len(gi):
        dist = np.linalg.norm(V[gi][:, None, :] - T[None, :, :], axis=2)
        r_t = np.linalg.norm(T[:, :2] - mid, axis=1)
        r_near = np.where(dist < 0.005, r_t[None, :], -1.0).max(axis=1)      # the outermost crown point within 5 mm
        off = V[gi, :2] - mid
        r_g = np.linalg.norm(off, axis=1)
        want = r_near - 0.003
        hit = (r_near > 0) & (r_g > want)
        V[gi[hit], :2] = mid + off[hit] * (want[hit] / np.maximum(r_g[hit], 1e-9))[:, None]
        tucked_g = int(hit.sum())
    # between the two front teeth: the tongue of gum that hung down the gap is lifted to the gum line (under the lip in
    # every face), and the gap between the two crowns above their touching point is closed
    FG, lifted_g, closed_t = SC["teeth"]["frontGap"], 0, 0
    if sgn > 0:
        z_line = crown_end + FG["gumLineAboveCrownEndMm"] / 1000
        gm = g_row[(np.abs(V[g_row, 0]) < FG["halfWideMm"] / 1000) & (V[g_row, 1] < T[:, 1].min() + FG["frontDeepMm"] / 1000) & (V[g_row, 2] < z_line) & (V[g_row, 2] > crown_end - 0.002)]
        V[gm, 2] = z_line; lifted_g = int(len(gm))
        tm = ii[(np.abs(V[ii, 0]) < FG["closeHalfWideMm"] / 1000) & (V[ii, 1] < T[:, 1].min() + FG["frontDeepMm"] / 1000) & (V[ii, 2] > crown_end + FG["closeAboveCrownEndMm"] / 1000)]
        V[tm, 0] *= FG["closeTo"]; closed_t = int(len(tm))
    REC["teethRoots"][nm] = {"gumPointsSetBackWithThem": int(len(g_row)), "gumPointsDrawnInBesideTheCrowns": tucked_g, "gumPointsLiftedFromTheFrontGap": lifted_g, "toothPointsClosingTheFrontGap": closed_t, "pointsMovedOffAnEdge": on_edge, "setBackM": round(back, 4), "throughBefore": first, "throughAfter": int((crossings(V[ii], soft_tr) % 2 == 1).sum()), "pressedFlatAtZM": float(lim) if first else None}
lap("teeth roots " + json.dumps(REC["teethRoots"]))

# ------------------------------------------------------------------ the shapes the template lacks
# the tongue comes out between parted lips: tongueOut carries this much of the shapes that part them
for k, w in SC["tongue"]["outOpens"].items():
    shapes["tongueOut"] = shapes["tongueOut"] + w * shapes[k]
for nm, mix in SPEECH["mixes"].items():
    d = np.zeros_like(V)
    for k, w in mix.items():
        d += w * (own[k] if k in own and k not in shapes else shapes[k])
    shapes[nm] = d
bite = np.zeros_like(V)
for k, w in SC["toothpick"]["bite"].items():
    bite += w * shapes[k]
shapes["vince_toothpickBite"] = bite
missing = [n for n in NAMES if n not in shapes]
REC["shapes"] = {"wanted": len(NAMES), "found": len(NAMES) - len(missing), "missing": missing}
shapes = {n: shapes[n] for n in NAMES if n in shapes}

colour = np.zeros((len(V), 3))
for p in set(part):
    colour[part == p] = COL.get(p, COL.get("teeth" if str(p).startswith("teeth") else "skin"))
colour[skin] *= (1.0 - SC["grooves"]["dark"] * bed[skin])[:, None]
colour[skin] *= 1.0 - tint[skin]

# ------------------------------------------------------------------ helpers to add a part bound to the skin
stris = tris_of([p for p in polys if skin[p[0]]])
ADD_V, ADD_P, ADD_PART, ADD_COL, ADD_BIND, ADD_UV = [], [], [], [], [], []       # bind: (triangle, weights) or None


def add_part(Vn, Pn, name, rgb, bind=None, uv=None):
    ADD_UV.append(np.asarray(uv) if uv is not None else np.full((len(Vn), 2), 0.004))
    off = len(V) + sum(len(a) for a in ADD_V)
    ADD_V.append(np.asarray(Vn)); ADD_P.extend(tuple(int(i) + off for i in p) for p in Pn)
    ADD_PART.extend([name] * len(Vn)); ADD_COL.append(np.asarray(rgb) if np.ndim(rgb) == 2 else np.repeat(np.asarray(rgb)[None], len(Vn), axis=0))
    ADD_BIND.append(bind)


# ------------------------------------------------------------------ brows: a roll of dark clay stood on the skin, bound to it
# Each brow's edges are F2's own (sculpt.json brows.sheet). A point of the roll stands a height h off the skin along the
# skin's normal; h is a wall straight off the skin at the edge and half an ellipse over it (domeMm high at the brow's
# middle line), by the point's distance from the brow's outline; rimRadiusMm only places the points near the edge.
# The foot of each point is found so that the STANDING point, with the rest face's shapes
# on, lies where the proof's front camera shows it on F2.
B = SC["brows"]
Nb = vnormals(V, stris)
mid_b = (eyes["L"]["c"] + eyes["R"]["c"]) / 2
bc = np.array(B["frontFrame"]["centreM"]); bD = B["frontFrame"]["distanceM"]
rest_face = json.load(open(os.path.join(HERE, "presets.json")))["faces"]["rest"]
rest_d = np.zeros_like(V)
for k, w in rest_face.items():
    rest_d += w * shapes[k]
bx = np.abs(V[stris][:, :, 0]).max(1); bz0 = V[stris][:, :, 2].min(1); bz1 = V[stris][:, :, 2].max(1)
bsel = np.where((bx > 0.008) & (bz1 > mid_b[2] + 0.010) & (bz0 < mid_b[2] + 0.080) & (V[stris][:, :, 1].min(1) < 0.07))[0]
btris = stris[bsel]
bvert = np.unique(btris)
REC["brows"] = {}
for side in ("left", "right"):
    st = np.array(B["sheet"][side], dtype=float)
    sa = np.abs(st[:, 0] - st[0, 0]); Lb = float(sa[-1]); sg = 1.0 if side == "left" else -1.0
    na, nal = B["across"], B["along"]
    al = np.r_[0.0, 0.0, 0.35, 0.9, 1.7, 2.7, 4.0, np.linspace(5.4, Lb - 4.2, nal - 13), Lb - 2.8, Lb - 1.6, Lb - 0.8, Lb - 0.3, Lb, Lb]
    lo, hi = np.interp(al, sa, st[:, 1]), np.interp(al, sa, st[:, 2])
    wide = np.maximum(hi - lo, 0.05)
    wide_f = np.where(al <= B["noseEndFullMm"], np.interp(B["noseEndFullMm"], sa, st[:, 2] - st[:, 1]), wide)
    f = np.clip(wide_f / B["fullAtWideMm"], 0.0, 1.0)
    dense = np.linspace(0, Lb, 240)
    ring = np.r_[np.c_[dense, np.interp(dense, sa, st[:, 1])], np.c_[dense, np.interp(dense, sa, st[:, 2])][::-1]]
    ring = np.vstack([ring, ring[:1]])
    rim = np.minimum(B["rimRadiusMm"] * f, 0.3 * wide)
    pic, hh, under, buv = [], [], [], []
    tile_b = SC["maps"]["brow"]["strands"] * SC["maps"]["brow"]["pitchMm"]
    for i in range(len(al)):
        e = np.r_[0.0, 0.0, 0.12 * rim[i], 0.45 * rim[i], rim[i]]
        zs = np.r_[lo[i] + e, lo[i] + wide[i] * np.array([0.35, 0.5, 0.65]), (hi[i] - e)[::-1]]
        dd = seg_dist(np.c_[np.full(na, al[i]), zs], ring)
        dd[[0, 1, na - 2, na - 1]] = 0.0
        # the section is half an ellipse on the wall: upright at the edge, level at the middle, no line between a rim and a crown
        h = f[i] * B["wallMm"] + f[i] * B["domeMm"] * np.sqrt(np.maximum(1.0 - (1.0 - np.minimum(dd / (wide[i] / 2), 1.0)) ** 2, 0.0))
        up = np.clip((dd - rim[i]) / max(wide[i] / 2 - rim[i], 1e-6), 0.0, 1.0)
        # combed hairs: grooves across the crown that lean outward as they climb
        run = al[i] * 1e-3 - B["hairsLean"] * (zs - (lo[i] + hi[i]) / 2) * 1e-3
        h -= f[i] * B["hairsDepthM"] * 1e3 * (0.5 - 0.5 * np.cos(2 * math.pi * run / B["hairsPitchM"])) * up
        skirt = np.zeros(na, dtype=bool); skirt[[0, na - 1]] = True
        if i in (0, len(al) - 1):
            skirt[:] = True
        pic.extend(np.c_[st[0, 0] + sg * al[i] + np.zeros(na), zs]); hh.extend(np.where(skirt, 0.0, h)); under.extend(skirt)
        # where the point lies on the brow's own picture (maps.py brow_normal.png): u along the brow, leaning outward as it climbs
        buv.extend(np.c_[(al[i] - SC["maps"]["brow"]["lean"] * (zs - (lo[i] + hi[i]) / 2)) / tile_b + (0.37 if side == "left" else 0.0), (zs - lo[i]) / tile_b])
    pic = np.array(pic) * 1e-3; hh = np.array(hh) * 1e-3; under = np.array(under)
    foot = pic + mid_b[[0, 2]]
    for rnd in range(6):
        y, ti, bw = first_hit_y(foot, V, btris)
        ok = ~np.isnan(y)
        if not ok.all():
            j_ok = np.where(ok)[0]
            for i in np.where(~ok)[0]:
                j = j_ok[np.argmin(np.linalg.norm(foot[j_ok] - foot[i], axis=1))]
                y[i], ti[i], bw[i] = y[j], ti[j], bw[j]
        base = (V[btris[ti]] * bw[:, :, None]).sum(1)
        # the roll stands along the skin's normal as a pressed-on roll does: the mean normal of the skin round its foot
        # (normalSmoothMm), not the normal of each crease and tool mark under it
        nrm = np.exp(-(np.linalg.norm(base[:, None, :] - V[bvert][None], axis=2) / (B["normalSmoothMm"] * 1e-3)) ** 2) @ Nb[bvert]
        nrm /= np.maximum(np.linalg.norm(nrm, axis=1), 1e-9)[:, None]
        top = base + nrm * hh[:, None]
        if rnd == 5:
            break
        shown = top + (rest_d[btris[ti]] * bw[:, :, None]).sum(1) - mid_b
        kk = bD / (shown[:, 1] - bc[1] + bD)
        want = bc[[0, 2]] + (pic - bc[[0, 2]]) / kk[:, None]
        foot = foot + (want - shown[:, [0, 2]])
    miss = float(np.abs(want - shown[:, [0, 2]]).max())
    if not ok.all():
        REC["notes"].append(f"brow {side}: {int((~ok).sum())} points found no skin and sit on the nearest that did")
    Pb = top - nrm * (B["underSkinMm"] * 1e-3 * under)[:, None]
    fs = []
    for i in range(len(al) - 1):
        for j in range(na - 1):
            a = i * na + j
            fs.append((a, a + na, a + na + 1, a + 1))
    # wound to face the front. One face at the roll's middle was asked before and answered wrongly: both brows went out
    # inside out (MEASURED Dec 5 on the files of 6459e728: film 945 and 935 of each brow's 1,080 triangles faced the back of
    # the head, rough 114 of 146 and 114 of 142), which a two-sided material hides and a one-sided one does not draw. Now
    # every face is asked: the sum of their normals, each as long as its face is large, must point to the front.
    _fa = np.array(fs)
    if np.cross(Pb[_fa[:, 1]] - Pb[_fa[:, 0]], Pb[_fa[:, 2]] - Pb[_fa[:, 0]])[:, 1].sum() > 0:
        fs = [f_[::-1] for f_ in fs]
    _fa = np.array(fs)
    REC.setdefault("browsWinding", {})[side] = {"faces": len(fs), "facingTheFront": int((np.cross(Pb[_fa[:, 1]] - Pb[_fa[:, 0]], Pb[_fa[:, 2]] - Pb[_fa[:, 0]])[:, 1] < 0).sum())}
    add_part(Pb, fs, "brow", COL["brow"], (bsel[ti], bw), uv=np.array(buv))
    # how far the roll stands off the skin 1.0 mm in from its edge, station by station (both edges)
    g = hh.reshape(len(al), na) * 1e3; e1 = []
    for i in range(2, len(al) - 2):
        e = np.r_[0.0, 0.12 * rim[i], 0.45 * rim[i], rim[i]]
        for hrow in (g[i, 1:5], g[i, -2:-6:-1]):
            e1.append(float(np.interp(1.0, e, hrow)) if rim[i] >= 1.0 else float(hrow[-1]))
    e1 = np.array(e1).reshape(-1, 2); seg = np.gradient(al[2:-2])
    REC["brows"][side] = {"points": int(len(Pb)), "longMm": round(Lb, 1), "widestMm": round(float(wide.max()), 1), "highestOffSkinMm": round(float(g.max()), 2),
                          "offSkin1mmInFromTheEdgeMm": {"least": round(float(e1.min()), 2), "median": round(float(np.median(e1)), 2),
                                                        "shareOfLengthWith2mmOrMore": round(float(seg[(e1.min(1) >= 2.0)].sum() / seg.sum()), 3),
                                                        "with2mmOrMoreUpToMmFromTheNoseEnd": round(float(al[2:-2][e1.min(1) >= 2.0].max()), 1)},
                          "wallAtTheEdgeMm": round(float(B["wallMm"]), 2), "rimRadiusMm": round(float(B["rimRadiusMm"]), 2),
                          "frontCameraMissMm": round(miss * 1e3, 3)}
lap("brows")

# ------------------------------------------------------------------ under the jaw and the neck
# the template's neck and shoulders are drawn in to a column under the ear; what lies under the jaw's edge goes with it,
# so the jaw has an under-side and an angle. Faces wholly under the cut are dropped (they sit inside the collar).
J = SC["jaw"]
jl = np.array(J["edge"], dtype=float) * 1e-3                       # [y, z] of the jaw's under-edge in profile, chin to ear
ncy, nr = J["neckMiddleYM"], J["neckRadiusM"]
below = np.interp(V[:, 1], jl[:, 0], jl[:, 1]) - V[:, 2]            # how far under the jaw's edge
tj = smooth(0.0, J["blendM"], below) * smooth(jl[0, 0] - 0.004, jl[0, 0] + 0.03, V[:, 1]) * skin
dxy = V[:, :2] - np.array([0.0, ncy])
nry = J.get("neckHalfDeepM", nr)                                    # the column is an oval: nr wide to a side, nry deep front to back
out_by = np.maximum(np.hypot(dxy[:, 0] / nr, dxy[:, 1] / nry), 1.0)
V[:, 0] = dxy[:, 0] * ((1 - tj) + tj / out_by)
V[:, 1] = ncy + dxy[:, 1] * ((1 - tj) + tj / out_by)
cut = J["cutBelowEyeLineM"]
gone_low = skin & (V[:, 2] < -cut)
polys = [p for p in polys if not (skin[p[0]] and all(gone_low[i] for i in p))]
REC["neck"] = {"cutBelowEyeLineM": cut, "radiusM": nr, "halfDeepM": nry, "middleYM": ncy}
# ------------------------------------------------------------------ the back of the skull under the ears, and the nape
# P2's back edge: the hair's lower back leans in to the neck and the neck stands well in front of it. The skin behind a
# pivot is drawn toward it by the share that brings the middle line's own back edge to the sheet's (sculpt.json "nape").
NP = SC["nape"]
meN = (eyes["L"]["c"] + eyes["R"]["c"]) / 2                       # sculpt.json "nape" is written from the eye middle, as the proofs measure
nb = np.array(NP["back"], dtype=float)[::-1] * 1e-3                 # rising z
y0n = NP["pivotYM"]
yy, zz = V[:, 1] - meN[1], V[:, 2] - meN[2]
zb = np.arange(NP["fadeOutZM"][1] - 0.008, NP["fadeInZM"][0] + 0.0081, 0.004)
mid = skin & (np.abs(V[:, 0]) < 0.015) & (yy > y0n)


def back_now(y_):
    yc = np.array([y_[mid & (np.abs(zz - z_) < 0.004)].max() if (mid & (np.abs(zz - z_) < 0.004)).any() else np.nan for z_ in zb])
    return np.interp(zb, zb[~np.isnan(yc)], yc[~np.isnan(yc)])


yc = back_now(yy)
for _ in range(2):
    yc[1:-1] = (yc[:-2] + 2 * yc[1:-1] + yc[2:]) / 4
REC["nape"] = {"backEdgeBeforeMm": [[round(float(z_) * 1000), round(float(y_) * 1000, 1)] for z_, y_ in zip(zb[::3], yc[::3])]}
share = (np.interp(zz, nb[:, 0], nb[:, 1]) - y0n) / np.maximum(np.interp(zz, zb, yc) - y0n, 1e-3)
wz = smooth(NP["fadeInZM"][0], NP["fadeInZM"][1], zz) * smooth(NP["fadeOutZM"][1], NP["fadeOutZM"][0], zz)
wx = np.where(zz > NP["earsBelowZM"], smooth(NP["earsXM"][1], NP["earsXM"][0], np.abs(V[:, 0])), 1.0)
fN = 1 + wz * wx * (np.minimum(share, 1.0) - 1)
moveN = skin & (yy > y0n)
yN = V[:, 1].copy()
V[moveN, 1] = meN[1] + y0n + (yy[moveN] - y0n) * fN[moveN]
REC["nape"].update({"pointsMoved": int((np.abs(V[:, 1] - yN) > 5e-5).sum()), "largestMoveMm": round(float(np.abs(V[:, 1] - yN).max()) * 1000, 1)})
REC["nape"]["backEdgeAfterMm"] = [[round(float(z_) * 1000), round(float(y_) * 1000, 1)] for z_, y_ in zip(zb[::3], back_now(V[:, 1] - meN[1])[::3])]
lap("the nape " + json.dumps(REC["nape"]))
# ------------------------------------------------------------------ the jaw's under edge from the chin back
# P2: under the chin the outline rises toward the neck; here the floor under the jaw lay level from the chin to the neck's
# front. The floor is raised to P2's line; what hangs between the floor and liftSpanM above it is drawn up with it, and
# the neck's front under it is stretched down to where the ring begins, which does not move.
JU = J["underEdge"]
ue = np.array(JU["line"], dtype=float) * 1e-3                        # [y, z] from the eye middle
CB = J["chinBottom"]                                                 # F2 and P2: the chin ends lower than it was built
yy, zz = V[:, 1] - meN[1], V[:, 2] - meN[2]
dzc = -CB["dropM"] * smooth(CB["startZM"], CB["bottomZM"], zz) * smooth(CB["fadeYM"][1], CB["fadeYM"][0], yy) * smooth(CB["halfWidthM"], 0.0, np.abs(V[:, 0])) * skin
V[:, 2] += dzc
REC["chinBottom"] = {"pointsMoved": int((dzc < -5e-5).sum()), "largestDropMm": round(float(-dzc.min()) * 1000, 1)}
lap("the chin's bottom " + json.dumps(REC["chinBottom"]))
yy, zz = V[:, 1] - meN[1], V[:, 2] - meN[2]
yb = np.arange(-0.020, JU["floorUntilYM"] + 1e-6, 0.004)
midj = skin & (np.abs(V[:, 0]) < 0.008) & (zz < -0.150)
fl = np.array([zz[midj & (np.abs(yy - y_) < 0.003)].min() if (midj & (np.abs(yy - y_) < 0.003)).any() else np.nan for y_ in yb])
fl = np.interp(yb, yb[~np.isnan(fl)], fl[~np.isnan(fl)])
for _ in range(2):
    fl[1:-1] = (fl[:-2] + 2 * fl[1:-1] + fl[2:]) / 4
floor_y = np.interp(yy, yb, fl)                                      # behind floorUntilYM: the floor's last height
lift = np.maximum(np.interp(yy, ue[:, 0], ue[:, 1]) - floor_y, 0.0) * smooth(JU["fadeYM"][1], JU["fadeYM"][0], yy)
gj = np.where(zz >= floor_y, smooth(floor_y + JU["liftSpanM"], floor_y, zz), smooth(JU["stillBelowZM"], floor_y, zz))
dz = skin * lift * gj
V[:, 2] += dz
REC["jawUnderEdge"] = {"floorBeforeMm": [[round(float(y_) * 1000), round(float(z_) * 1000, 1)] for y_, z_ in zip(yb[::2], fl[::2])], "pointsMoved": int((dz > 5e-5).sum()), "largestLiftMm": round(float(dz.max()) * 1000, 1)}
lap("the jaw's under edge " + json.dumps(REC["jawUnderEdge"]))
# ------------------------------------------------------------------ hair: combed strands, a grid that runs along them
Hh = SC["hair"]
HL = np.array(Hh["hairline"], dtype=float) * 1e-3
eb = Hh["earBox"]                                  # the ears carry no hair


def signed_inside(P2, poly):
    """distance to the polygon's edge, positive inside."""
    x, y = P2[:, 0], P2[:, 1]
    ins = np.zeros(len(P2), dtype=bool)
    for a, b in zip(poly, np.roll(poly, -1, axis=0)):
        cond = ((a[1] > y) != (b[1] > y))
        xi = a[0] + (y - a[1]) * (b[0] - a[0]) / np.where(b[1] - a[1] == 0, 1e-12, b[1] - a[1])
        ins ^= cond & (x < xi)
    d = seg_dist(P2, np.vstack([poly, poly[:1]]))
    return np.where(ins, d, -d)


HLF = np.array(Hh["hairlineFront"], dtype=float) * 1e-3
for _ in range(int(Hh.get("hairlineFrontRounds", 0))):          # the hairline's corners cut round; the loop's closing points stay
    line, cut = HLF[1:-3], [HLF[1]]
    for a_, b_ in zip(line[:-1], line[1:]):
        cut += [0.75 * a_ + 0.25 * b_, 0.25 * a_ + 0.75 * b_]
    HLF = np.vstack([HLF[:1], cut, line[-1:], HLF[-3:]])


def hair_sd(Q):
    wb = smooth(Hh["frontUntilYM"][0], Hh["frontUntilYM"][1], Q[:, 1])
    sdv = wb * signed_inside(Q[:, [1, 2]], HL) + (1 - wb) * signed_inside(np.c_[Q[:, 0], Q[:, 2]], HLF)
    on_ear = (np.abs(Q[:, 0]) > eb["xOver"]) & (Q[:, 1] > eb["y"][0]) & (Q[:, 1] < eb["y"][1]) & (Q[:, 2] > eb["z"][0]) & (Q[:, 2] < eb["z"][1])
    sdv[on_ear | np.isnan(sdv)] = -1.0
    return sdv


def far_hits(C, Dn, P, tr, chunk=96):
    """for rays from C along each row of Dn: how far the farthest crossing of the triangles is (nan: none)."""
    v0 = P[tr[:, 0]]; e1 = P[tr[:, 1]] - v0; e2 = P[tr[:, 2]] - v0
    tv = C - v0
    q = np.cross(tv, e1)
    tq = (e2 * q).sum(1)
    out = np.full(len(Dn), np.nan)
    for a in range(0, len(Dn), chunk):
        d = Dn[a:a + chunk]
        pv = np.cross(d[:, None, :], e2[None])
        det = (e1[None] * pv).sum(2)
        ok = np.abs(det) > 1e-14
        det = np.where(ok, det, 1.0)
        u = (tv[None] * pv).sum(2) / det
        v = (d[:, None, :] * q[None]).sum(2) / det
        t = tq[None] / det
        hit = ok & (u >= -1e-9) & (v >= -1e-9) & (u + v <= 1 + 1e-9) & (t > 0)
        t = np.where(hit, t, -1.0)
        best = t.max(1)
        out[a:a + chunk] = np.where(best > 0, best, np.nan)
    return out


sd = np.full(len(V), -1.0)
sd[sk_i] = hair_sd(V[sk_i])
Ch = np.array([0.0, Hh["axisYZM"][0], Hh["axisYZM"][1]])        # the strands turn about a line through the ears
# the sheet's own outlines: the profile's by the angle about that line, the front's as width by height
OP = D["hair_profile_yz"].astype(float)
th_o = np.degrees(np.arctan2(OP[:, 1] - Ch[2], -(OP[:, 0] - Ch[1])))
th_o = np.where(th_o < -90, th_o + 360, th_o)
r_o = np.hypot(OP[:, 1] - Ch[2], OP[:, 0] - Ch[1])
o = np.argsort(th_o); th_o, r_o = th_o[o], r_o[o]
# the top, lifted (sculpt.json hair.topLift): the profile's radius grows by a share where the ray points up
TL = Hh["topLift"]
r_o = r_o * (1 + TL["share"] * smooth(TL["fromSin"], TL["fullSin"], np.sin(np.radians(th_o))))
FZ = D["hair_front_zw"].astype(float)
fz, fw = FZ[::-1, 0], FZ[::-1, 1] * Hh["frontWiden"]                              # rising height
crown_f = float(fz.max())
z_e = Hh["sideFromZM"]
w_side = float(np.interp(z_e, fz, fw))
zs = np.linspace(Ch[2] + 0.012, crown_f, 240)
xs = np.where(zs >= z_e, np.interp(zs, fz, fw), w_side)
for _ in range(6):
    xs[1:-1] = (xs[:-2] + 2 * xs[1:-1] + xs[2:]) / 4
xs[-1] = 0.0
ss = (zs - Ch[2]) / (crown_f - Ch[2])                           # the share of the way from the axis to the crown
CW = Hh["crownWiden"]                                           # the crown, widened between two shares of that way
xs = xs * (1 + CW["share"] * smooth(CW["fromShare"][0], CW["fromShare"][1], ss) * smooth(CW["untilShare"][1], CW["untilShare"][0], ss))
arc = np.r_[0, np.cumsum(np.hypot(np.diff(xs), np.diff(zs)))]
n_half = int(round(arc[-1] / Hh["strandPitchM"])) * Hh["columnsAStrand"]
arc_c = np.linspace(arc[-1], 0, n_half + 1)                      # from the crown out to the side
psi_half = np.arctan2(np.interp(arc_c, arc, xs), np.interp(arc_c, arc, zs) - Ch[2])
psi_cols = np.r_[-psi_half[:0:-1], psi_half]                    # his right ... crown ... his left
Mc = len(psi_cols)
th_t = np.arange(-90.0, 270.01, 2.0)
tv_ = V[stris]
on_ear_t = ((np.abs(tv_[:, :, 0]) > eb["xOver"] - 0.004) & (tv_[:, :, 1] > eb["y"][0]) & (tv_[:, :, 1] < eb["y"][1]) & (tv_[:, :, 2] > eb["z"][0]) & (tv_[:, :, 2] < eb["z"][1])).any(1)
htr = stris[(tv_[:, :, 2].max(1) > -0.16) & ~on_ear_t]
TT, PP = np.meshgrid(np.radians(th_t), np.maximum(psi_half, 2e-3), indexing="ij")      # never exactly down the middle, where the template's own edges lie
dirs = np.stack([np.sin(PP), -np.cos(PP) * np.cos(TT), np.cos(PP) * np.sin(TT)], axis=-1).reshape(-1, 3)
Rs_half = far_hits(Ch, dirs, V, htr).reshape(len(th_t), -1)
Rs_tab = np.c_[Rs_half[:, :0:-1], Rs_half]
sd_half = hair_sd(Ch + dirs * np.nan_to_num(Rs_half.reshape(-1), nan=0.0)[:, None]); sd_half[np.isnan(Rs_half.reshape(-1))] = -1.0
sd_tab = np.c_[sd_half.reshape(len(th_t), -1)[:, :0:-1], sd_half.reshape(len(th_t), -1)]
# the sheet's outer surface along each ray: the front outline's width kept, its height scaled to the profile's radius at that angle
Ro_tab = np.zeros((len(th_t), Mc))
for i, th in enumerate(th_t):
    rp = np.interp(th, th_o, r_o)
    ang = np.arctan2(xs, ss * rp); rr = np.hypot(xs, ss * rp)
    oo = np.argsort(ang)
    Ro_tab[i] = np.interp(np.abs(psi_cols), ang[oo], rr[oo])
for j in range(Mc):                                              # holes in the table take the nearest value along the strand
    col = Rs_tab[:, j]; bad = np.isnan(col)
    if bad.all():
        Rs_tab[:, j] = 0.1
    elif bad.any():
        Rs_tab[bad, j] = np.interp(th_t[bad], th_t[~bad], col[~bad])
# one grid for all the hair: rows are steps of the turn about the ear line, columns run across the strands. A point is hair
# where it lies inside the hairline; a point just outside is slid along the grid to the hairline itself and tucked under the
# skin there, so the hair's edge is the hairline and no strand ends in the open.
th_r = np.arange(-90.0, 270.01, Hh["rowStepDeg"])
fr = Hh["frontRollDeg"]                                          # the roll over the forehead turns tightly: finer steps there
th_r = np.unique(np.round(np.r_[th_r[(th_r < fr[0]) | (th_r > fr[1])], np.arange(fr[0], fr[1] + 1e-6, Hh["rowStepFrontDeg"])], 4))
nrow = len(th_r)
tt = (th_r + 90.0) / 360.0
rng_h = np.random.default_rng(Hh["seed"])
depth_j = Hh["grooveDepthM"] * rng_h.uniform(0.55, 1.5, Mc)
phase = np.cumsum(rng_h.normal(0, 0.35, Mc))


def table(tab, th, jj):
    fi = np.clip((th - th_t[0]) / 2.0, 0, len(th_t) - 1.001); i0 = fi.astype(int); fa = fi - i0
    j0 = np.clip(jj.astype(int), 0, Mc - 2); fb = np.clip(jj - j0, 0, 1)
    return (tab[i0, j0] * (1 - fa) + tab[i0 + 1, j0] * fa) * (1 - fb) + (tab[i0, j0 + 1] * (1 - fa) + tab[i0 + 1, j0 + 1] * fa) * fb


def scalp_at(th, jj):
    """the scalp under the grid's place (th degrees, column jj, both may be fractions): point, ray, distance."""
    psi = np.interp(jj, np.arange(Mc), psi_cols)
    tr_ = np.radians(th)
    dv = np.stack([np.sin(psi), -np.cos(psi) * np.cos(tr_), np.cos(psi) * np.sin(tr_)], axis=1)
    Rs = table(Rs_tab, th, jj)
    return Ch + dv * Rs[:, None], dv, Rs


TH, JJ = np.meshgrid(th_r, np.arange(Mc, dtype=float), indexing="ij")
JJ = JJ + Hh["wander"] * np.sin(2 * math.pi * (3.0 * tt[:, None] + phase[None, :]))      # a strand wanders a little as it runs
JJ = np.clip(JJ, 0, Mc - 1)
gth, gjj = TH.reshape(-1).copy(), JJ.reshape(-1).copy()
Q, dv, Rs = scalp_at(gth, gjj)
gsd = hair_sd(Q)
inside = (gsd > 0).reshape(nrow, Mc)
quad_on = inside[:-1, :-1] | inside[1:, :-1] | inside[:-1, 1:] | inside[1:, 1:]
used = np.zeros((nrow, Mc), dtype=bool)
used[:-1, :-1] |= quad_on; used[1:, :-1] |= quad_on; used[:-1, 1:] |= quad_on; used[1:, 1:] |= quad_on
gid = np.arange(nrow * Mc).reshape(nrow, Mc)
slid, lipped = 0, set()
for i, j in zip(*np.where(used & ~inside)):
    best = None
    for ring in (((1, 0), (-1, 0), (0, 1), (0, -1)), ((1, 1), (1, -1), (-1, 1), (-1, -1))):       # along a row or a column before a diagonal
        for di, dj in ring:
            a_, b_ = i + di, j + dj
            if 0 <= a_ < nrow and 0 <= b_ < Mc and inside[a_, b_] and (best is None or gsd[gid[a_, b_]] > gsd[best]):
                best = gid[a_, b_]
        if best is not None:
            break
    if best is None:
        continue
    k = gid[i, j]
    lo, hi = 0.0, 1.0                                       # 0 = this point (outside), 1 = the neighbour (inside)
    for _ in range(7):
        mid = (lo + hi) / 2
        q_, _, _ = scalp_at(np.array([gth[k] + mid * (gth[best] - gth[k])]), np.array([gjj[k] + mid * (gjj[best] - gjj[k])]))
        if hair_sd(q_)[0] > 0:
            hi = mid
        else:
            lo = mid
    gth[k], gjj[k] = gth[k] + lo * (gth[best] - gth[k]), gjj[k] + lo * (gjj[best] - gjj[k])
    slid += 1
    # the hair's lip: the point inside is drawn up to lipM from the hairline, so the hair rises steeply from its edge
    if best not in lipped and gsd[best] > Hh["lipM"]:
        lo2, hi2 = 0.0, 1.0                                 # 0 = the inside point where it stands, 1 = the point on the hairline
        for _ in range(7):
            mid = (lo2 + hi2) / 2
            q_, _, _ = scalp_at(np.array([gth[best] + mid * (gth[k] - gth[best])]), np.array([gjj[best] + mid * (gjj[k] - gjj[best])]))
            if hair_sd(q_)[0] > Hh["lipM"]:
                lo2 = mid
            else:
                hi2 = mid
        gth[best], gjj[best] = gth[best] + lo2 * (gth[k] - gth[best]), gjj[best] + lo2 * (gjj[k] - gjj[best])
        lipped.add(best)
Q, dv, Rs = scalp_at(gth, gjj)
sdq = np.maximum(hair_sd(Q), 0.0)
sdq[~inside.reshape(-1)] = 0.0
low = smooth(0.075, 0.03, Q[:, 2]) * smooth(0.04, 0.085, np.abs(Q[:, 0]))
tmax = Hh["thickMostM"] - (Hh["thickMostM"] - Hh["thickSideM"]) * np.maximum(low, 0.8 * smooth(170, 215, gth))
T = np.clip(table(Ro_tab, gth, gjj) - Rs, Hh["thickLeastM"], tmax)
# at the nape the hair's end rolls in under over a longer run than the lip elsewhere (P2: a round end, not a cut one)
at_nape = smooth(Hh["napeBelowZM"][0], Hh["napeBelowZM"][1], Q[:, 2]) * smooth(Hh["napeBehindYM"][0], Hh["napeBehindYM"][1], Q[:, 1])
e = smooth(0.0, Hh["edgeM"] + (Hh["napeEdgeM"] - Hh["edgeM"]) * at_nape, sdq) ** (0.6 - 0.1 * at_nape)
col_of = np.tile(np.arange(Mc), nrow)
g = np.where(col_of % Hh["columnsAStrand"] == 0, depth_j[col_of] * e, 0.0)
off = e * T - (1 - e) * Hh["tuckM"] - g
# the hair's under edge behind the ear: P2 draws it level from under the ear's back to the nape, where the strands, which
# stand off the scalp along lines from the ears' axis, hung down in a wedge. No point of the hair lies under that edge.
meH = (eyes["L"]["c"] + eyes["R"]["c"]) / 2
NF = np.array(Hh["napeUnderEdge"], dtype=float) * 1e-3              # [y, z] from the eye middle
# and under the ears no hair stands out beside the jaw from the front (F2 shows none there): the hair is no wider than
# the jaw in front of it less besideJawInsideM, from underJawZM[1] down; above underJawZM[0] the ears cover it.
zj = np.arange(-0.135, -0.0599, 0.006)
jw = np.array([np.abs(V[skin & (V[:, 1] - meH[1] < Hh["jawInFrontYM"]) & (np.abs(V[:, 2] - meH[2] - z_) < 0.003), 0]).max() for z_ in zj])
jw[1:-1] = (jw[:-2] + 2 * jw[1:-1] + jw[2:]) / 4
REC["hairBesideJaw"] = {"jawHalfWideMm": [[round(float(z_) * 1000), round(float(w_) * 1000, 1)] for z_, w_ in zip(zj, jw)]}


def hair_kept(Pm):
    y_, z_ = Pm[:, 1] - meH[1], Pm[:, 2] - meH[2]
    over = (y_ < NF[0, 0]) | (z_ >= np.interp(y_, NF[:, 0], NF[:, 1]))
    cap = np.interp(z_, zj, jw) - Hh["besideJawInsideM"] + 0.03 * smooth(Hh["underJawZM"][1], Hh["underJawZM"][0], z_)
    return over & ((np.abs(Pm[:, 0]) <= cap) | (z_ > Hh["underJawZM"][0]))


lo_t, hi_t = np.zeros(len(off)), np.ones(len(off))
for _ in range(14):
    mid_t = (lo_t + hi_t) / 2
    ok_t = hair_kept(Ch + dv * (Rs + mid_t * off)[:, None])
    lo_t, hi_t = np.where(ok_t, mid_t, lo_t), np.where(ok_t, hi_t, mid_t)
whole = hair_kept(Ch + dv * (Rs + off)[:, None])
held = ~whole & (off > 0)
off = np.where(held, lo_t * off, off)
HPall = Ch + dv * (Rs + off)[:, None]
new_i = -np.ones(nrow * Mc, dtype=np.int64); new_i[used.reshape(-1)] = np.arange(int(used.sum()))
hv = HPall[used.reshape(-1)]
hf = [(new_i[gid[i, j]], new_i[gid[i + 1, j]], new_i[gid[i + 1, j + 1]], new_i[gid[i, j + 1]]) for i, j in zip(*np.where(quad_on))]
okc = used.any(0)
q = hf[len(hf) // 2]
if np.cross(hv[q[1]] - hv[q[0]], hv[q[2]] - hv[q[0]]) @ (hv[q[0]] - Ch) < 0:
    hf = [f[::-1] for f in hf]
# a comb mark's bed is darker and its crest lighter, as clay pressed with a tool is
shade = np.where(col_of % Hh["columnsAStrand"] == 0, 1 - Hh["grooveDark"] * e * depth_j[col_of] / Hh["grooveDepthM"] / 1.5, 1 + Hh["crestLight"] * e)
hair_uv = np.c_[gjj / (Hh["columnsAStrand"] * SC["maps"]["hair"]["tileStrands"]), gth / 40.0][used.reshape(-1)]      # across the strands, along them
add_part(hv, hf, "hair", np.clip(np.asarray(COL["hair"])[None] * shade[used.reshape(-1), None], 0, 1), None, hair_uv)
REC["hair"] = {"heldToTheNapeUnderEdge": int((held & used.reshape(-1)).sum()), "points": int(len(hv)), "faces": len(hf), "strands": int(okc.sum() // Hh["columnsAStrand"]), "rowsRoundTheTurn": nrow, "edgePointsSlidToTheHairline": slid, "pointsDrawnUpToTheLip": len(lipped),
               "widestM": float(np.abs(hv[:, 0]).max()), "topM": float(hv[:, 2].max()), "pointsHeldByThickMost": int(((table(Ro_tab, gth, gjj) - Rs) > tmax)[used.reshape(-1)].sum()), "backM": float(hv[:, 1].max()), "sheetTopM": crown_f, "sheetSideHalfWidthM": w_side}
# the scalp wholly under the hair is taken out of the skin (it is never seen and costs points)
under = np.zeros(len(V), dtype=bool); under[sk_i] = sd[sk_i] > 0.012
polys = [p for p in polys if not all(under[i] for i in p)]
lap(f"hair {len(hv)} points")

# ------------------------------------------------------------------ all parts into one head
nV0 = len(V)
allV = np.vstack([V] + ADD_V)
allpart = np.array(list(part) + ADD_PART, dtype=object)
allcol = np.vstack([colour] + ADD_COL)
allcol[allpart != "hair"] *= SC["maps"]["colour"].get("headroom", 1.0)    # the skin's colour picture holds its colour over this (maps.py)
alluv = np.vstack([maps.uv_skin(UV_XZ, UV_BEHIND, SC["maps"]["box"])] + ADD_UV)
allpolys = polys + ADD_P
allshapes = {}
for k, d in shapes.items():
    blocks = [d]
    for Vn, bind in zip(ADD_V, ADD_BIND):
        if bind is None:
            blocks.append(np.zeros_like(Vn))
        else:
            ti, bw = bind
            dd = (d[stris[ti]] * bw[:, :, None]).sum(1)
            dd[np.linalg.norm(dd, axis=1) < LOOK["deltaFloorM"]] = 0.0
            blocks.append(dd)
    allshapes[k] = np.vstack(blocks)
# points no face uses are dropped
usedp = np.zeros(len(allV), dtype=bool)
for p in allpolys:
    usedp[list(p)] = True
keep = np.where(usedp)[0]; remap = -np.ones(len(allV), dtype=np.int64); remap[keep] = np.arange(len(keep))
allV, allpart, allcol, alluv = allV[keep], allpart[keep], allcol[keep], alluv[keep]
allpolys = [tuple(int(remap[i]) for i in p) for p in allpolys]
allshapes = {k: d[keep] for k, d in allshapes.items()}
# the floor once more, on the whole file: the moves made after the floor above (the lids' follow, the seams pressed shut, the
# rest's share taken out of a shape) had escaped it, and each was stored as a move. MEASURED Dec 5 on the film file of d66f88f4:
# 24,130 of 582,414 stored moves lay under 0.02 mm, about 16 bytes each.
_under = 0
for _k, _d in allshapes.items():
    _small = (np.linalg.norm(_d, axis=1) < LOOK["deltaFloorM"]) & (np.abs(_d).max(1) > 0)
    _d[_small] = 0.0; _under += int(_small.sum())
REC["shapes"]["movesUnderTheFloorStoredAsNone"] = _under
REC["shapes"]["floorM"] = LOOK["deltaFloorM"]

# ------------------------------------------------------------------ the toothpick: its own node, riding the lower lip
TP = SC["toothpick"]
axis = np.array(TP["dir"], dtype=float); axis /= np.linalg.norm(axis)
sk2 = np.where(allpart == "skin")[0]
stris2 = tris_of([p for p in allpolys if allpart[p[0]] == "skin"])
y, ti, bw = first_hit_y(np.array([[TP["atX"], lip_z]]), allV, stris2)
a0 = np.array([TP["atX"], float(y[0]) + 0.0005, lip_z])
near = sk2[(np.linalg.norm(allV[sk2] - a0, axis=1) < 0.012) & (allV[sk2, 2] < lip_z - 0.0005) & (allV[sk2, 1] < a0[1] + 0.006)]
if len(near) < 4:
    near = sk2[np.argsort(np.linalg.norm(allV[sk2] - (a0 + np.array([0, 0, -0.004])), axis=1))[:8]]
ride = {k: allshapes[k][near].mean(0) for k in allshapes}
REC["toothpick"] = {"heldAtM": [round(float(x), 5) for x in a0], "axis": [round(float(x), 4) for x in axis], "ridePoints": int(len(near)),
                    "farthestRideM": {k: round(float(np.linalg.norm(v)), 5) for k, v in sorted(ride.items(), key=lambda kv: -np.linalg.norm(kv[1]))[:5]}}

# ------------------------------------------------------------------ the origin goes to the middle of the eyeballs
mid_eye = (eyes["L"]["c"] + eyes["R"]["c"]) / 2
allV = allV - mid_eye
for e in eyes.values():
    e["c"] = e["c"] - mid_eye
a0 = a0 - mid_eye
REC["originShiftM"] = [round(float(x), 5) for x in mid_eye]

# ------------------------------------------------------------------ measurements
skin2 = allpart == "skin"
tris = tris_of([p for p in allpolys if skin2[p[0]]])


def stretch_table():
    lim = LOOK["stretch"]

    def metric(P):
        a, b = P[tris[:, 1]] - P[tris[:, 0]], P[tris[:, 2]] - P[tris[:, 0]]
        return (a * a).sum(1), (a * b).sum(1), (b * b).sum(1)
    e0, f0, g0 = metric(allV)
    area = 0.5 * np.sqrt(np.maximum(e0 * g0 - f0 * f0, 1e-30))
    ok = area > 1e-12
    rows = []
    for k in NAMES:
        d = allshapes[k]
        mv = (d[tris] != 0).any(2).any(1) & ok
        if not mv.any():
            rows.append(dict(shape=k, triangles_moved=0)); continue
        e1, f1, g1 = metric(allV + d)
        A = e0 * g0 - f0 * f0
        Bq = -(e0 * g1 + g0 * e1 - 2 * f0 * f1)
        Cq = e1 * g1 - f1 * f1
        disc = np.sqrt(np.maximum(Bq * Bq - 4 * A * Cq, 0))
        smax = np.sqrt(np.maximum((-Bq + disc) / (2 * A), 0))[mv]
        smin = np.sqrt(np.maximum((-Bq - disc) / (2 * A), 0))[mv]
        ar = area[mv]
        rows.append(dict(shape=k, farthest_mm=round(float(np.linalg.norm(d[skin2], axis=1).max()) * 1000, 1), triangles_moved=int(mv.sum()),
                         stretch_max=round(float(smax.max()), 3), stretch_p99=round(float(np.percentile(smax, 99)), 3),
                         squeeze_min=round(float(smin.min()), 3), squeeze_p01=round(float(np.percentile(smin, 1)), 3),
                         area_stretched_cm2=round(float(ar[smax > lim["stretchedOver"]].sum()) * 1e4, 2),
                         area_squeezed_cm2=round(float(ar[smin < lim["squeezedUnder"]].sum()) * 1e4, 2)))
    return rows


REC["stretch"] = stretch_table()


def balls_through(P, k=None):
    """skin points inside an eyeball (its clear dome over the iris counted, turned as shape k turns the eye)."""
    n, deep = 0, 0.0
    gz = gaze_of(k)
    for s_, e in eyes.items():
        d = P[skin2] - e["c"]
        r = np.linalg.norm(d, axis=1)
        rb = e["r"] + cornea(d / np.maximum(r, 1e-9)[:, None], gz[s_])
        n += int((r < rb - 1e-6).sum()); deep = max(deep, float((rb - r).max()))
    return n, max(deep, 0.0)


lids = {}
for side, e in eyes.items():
    k = "eyeBlink" + ("Left" if side == "L" else "Right")
    rest_share, rest_h = eye_showing(allV, tris, e)
    shut_share, shut_h = eye_showing(allV + allshapes[k], tris, e)
    lids[side] = {"shape": k, "showingAtRest": round(rest_share, 4), "openHeightAtRestM": round(rest_h, 5), "showingAtBlink1": round(shut_share, 4), "openHeightAtBlink1M": round(shut_h, 5)}
    shut_at = None
    for w in np.arange(0.5, 1.001, 0.05):
        if eye_showing(allV + w * allshapes[k], tris, e)[0] <= 0.0:
            shut_at = round(float(w), 2); break
    lids[side]["shut_at"] = shut_at
REC["lids"] = lids
bt = [dict(shape="(rest)", points=balls_through(allV)[0], deepest_mm=round(balls_through(allV)[1] * 1000, 3))]
for k in NAMES:
    n, dp = balls_through(allV + allshapes[k], k)
    if n:
        bt.append(dict(shape=k, points=n, deepest_mm=round(dp * 1000, 3)))
REC["eyeballThroughLid"] = bt
low = allV[skin2][allV[skin2][:, 2] < allV[skin2][:, 2].min() + 0.02]
REC["neckMiddleM"] = [round(float(x), 5) for x in (low.min(0) + low.max(0)) / 2]
REC["mountStepM"] = [0.0, round(-(REC["neckMiddleM"][1] - SC["mount"]["neckBehindMountM"]), 5), 0.0]
REC["mountStepNote"] = "the head file's root node sits this far from the body's head mount (builder frame, -y is forward): the head's neck middle less the body's stated neck place"
REC["neckNote"] = "the middle of the lowest 20 mm of the neck, from the point between the eyeballs"
REC["points"] = {p: int((allpart == p).sum()) for p in sorted(set(allpart))}
REC["points"]["all"] = int(len(allV))

REC["maps"] = maps.write(OUT, SC, lip_z)
lap("maps")
np.savez_compressed(os.path.join(OUT, "head.npz"), verts=allV, part=allpart.astype(str), colour=allcol, uv=alluv.astype(np.float32),
                    polys=np.array([tuple(p) + (-1,) * (4 - len(p)) for p in allpolys]),
                    **{"shape_" + k: v.astype(np.float32) for k, v in allshapes.items()})
GEO = {"names": NAMES, "eyes": {s: {"c": [float(x) for x in e["c"]], "r": e["r"]} for s, e in eyes.items()},
       "eye": {k: E[k] for k in ("irisHalfAngleDeg", "pupilHalfAngleDeg", "corneaBulgeM", "corneaPastIrisDeg", "restUpDeg", "wet")} | {"restOutDeg": REST_OUT_DEG, "corneaPower": E.get("corneaPower", 2.0)},
       "colours": {k: [float(x) for x in v] for k, v in COL.items()},
       "toothpick": {"a0": [float(x) for x in a0], "axis": [float(x) for x in axis], "lengthM": TP["lengthM"], "insideM": TP["insideM"], "radiusM": TP["radiusM"], "sides": TP["sides"],
                     "ride": {k: [float(x) for x in v] for k, v in ride.items() if np.linalg.norm(v) > 1e-5}},
       "lids": lids, "record": REC}
json.dump(GEO, open(os.path.join(OUT, "geometry.json"), "w"), indent=1)
lap("written")
worst = sorted([r for r in REC["stretch"] if r.get("triangles_moved")], key=lambda r: -r["stretch_p99"])[:5]
print(json.dumps({k: REC[k] for k in ("eyes", "restMix", "blink", "shapes", "hair", "toothpick", "lids", "eyeballThroughLid", "points", "neckMiddleM", "notes")}, indent=1)[:5000])
print("worst stretch:", json.dumps(worst)[:1500])
