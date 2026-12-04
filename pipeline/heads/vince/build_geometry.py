"""Vince's head as numbers: the template warped to both sheets at once, the shapes carried through, the clay
sculpt, the mouth parts, eyes, brows, hair and toothpick. System Python (numpy, scipy); no Blender, no sheet is read.

  python3 pipeline/heads/vince/build_geometry.py <out folder> [--debug=<copy of F2>,<copy of P2>]

Reads vince.json and fit_points.json beside this file, the template through pipeline/blender/look/templates.py.
Writes <out>/head.npz (points, faces, parts, colours, every shape) and <out>/geometry.json (what was measured).
"""
import json, math, os, sys, time
import numpy as np
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "pipeline", "blender", "look"))
import templates  # noqa: E402

OUT = sys.argv[1]
DEBUG = next((a.split("=", 1)[1].split(",") for a in sys.argv[2:] if a.startswith("--debug=")), None)
os.makedirs(OUT, exist_ok=True)
CFG = json.load(open(os.path.join(ROOT, "config", "showcase.json")))
LOOK = json.load(open(os.path.join(ROOT, "pipeline", "blender", "look", "look.json")))
VJ = json.load(open(os.path.join(HERE, "vince.json")))
FP = json.load(open(os.path.join(HERE, "fit_points.json")))
SPEECH = json.load(open(os.path.join(ROOT, "pipeline", "blender", "look", "speech_from_units.json")))
NAMES = templates.shape_names(CFG, "Vince")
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
    """for each (x, z): the frontmost (least y) place where a line along y meets the triangles. Returns y, triangle, weights."""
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


# ------------------------------------------------------------------ the template
T = templates.load(VJ["template"], os.path.join(ROOT, ".tools", "templates"), NAMES, LOOK)
V, polys, part = T["verts"].copy(), list(T["polys"]), T["part"].copy()
shapes = {k: v.copy() for k, v in T["shapes"].items()}
REC["template"] = {"points": int(len(V)), "shapes_brought": len(shapes), "missing": T["missing"]}
lap(f"template: {len(V)} points, {len(shapes)} shapes")
skin = part == "skin"
skin_tris = tris_of([p for p in polys if part[p[0]] == "skin"])

F = VJ["fit"]
tv = FP["front"]["templateView"]
tp = np.array(FP["front"]["template"]); sp = np.array(FP["front"]["sheet"])
k = tv["spanM"] / tv["size"]
t_xz = np.c_[(tp[:, 0] - tv["size"] / 2) * k, tv["centreZ"] - (tp[:, 1] - tv["size"] / 2) * k]
ty, tti, tbw = first_hit_y(t_xz, V, skin_tris)
on_skin = ~np.isnan(ty)
P_t = np.c_[t_xz[:, 0], ty, t_xz[:, 1]]
EC = F["eyeCorners"]
eye_z_t = t_xz[EC, 1].mean(); eye_x_t = t_xz[EC, 0].mean()
s0 = VJ["chinBelowEyeLineM"] / (eye_z_t - t_xz[152, 1])
REC["prescale"] = {"templateEyeLineToMentonM": float(eye_z_t - t_xz[152, 1]), "scale": float(s0), "templateEyeLineZ": float(eye_z_t)}


def to_fit_frame(a):          # the template brought to Vince's size, its eye line (the line of the eye corners) at z = 0
    b = np.array(a, dtype=float) * s0
    b[..., 2] -= eye_z_t * s0
    return b


V = to_fit_frame(V); P_t = to_fit_frame(P_t)
for kname in shapes:
    shapes[kname] = shapes[kname] * s0

# the sheet's front points in the same frame: metres, eye line level, the middle of the four eye corners at x = 0
mm_f = VJ["chinBelowEyeLineM"] / (sp[152, 1] - sp[EC, 1].mean())
rc, lc = sp[[33, 133]].mean(0), sp[[362, 263]].mean(0)
roll = math.atan2(lc[1] - rc[1], lc[0] - rc[0])
mid = sp[EC].mean(0)
cr, sr = math.cos(-roll), math.sin(-roll)


def sheet_front(px):
    d = np.asarray(px, dtype=float) - mid
    x = (cr * d[..., 0] - sr * d[..., 1]) * mm_f
    y = (sr * d[..., 0] + cr * d[..., 1]) * mm_f
    return np.stack([x, -y], axis=-1)


S_xz = sheet_front(sp)
REC["front"] = {"metresPerPixel": float(mm_f), "rollDegrees": math.degrees(roll), "eyeCentresApartM": float(np.linalg.norm(S_xz[473] - S_xz[468])),
                "eyeOpeningWideM": float(abs(S_xz[133, 0] - S_xz[33, 0])), "eyeOpeningHighM": float(S_xz[159, 1] - S_xz[145, 1])}

# the profile in the same frame
PR = F["profile"]
mm_p = VJ["chinBelowEyeLineM"] / (PR["mentonRow"] - PR["eyeRow"])
rows = np.array(FP["profile"]["rows"])
front_col = dict(zip(rows[:, 0].tolist(), rows[:, 1].tolist())); back_col = dict(zip(rows[:, 0].tolist(), rows[:, 2].tolist()))


def prof(row, col):
    return np.array([(col - PR["yZeroCol"]) * mm_p, -(row - PR["eyeRow"]) * mm_p])     # y (back is +), z


REC["profile"] = {"metresPerPixel": float(mm_p)}

# ------------------------------------------------------------------ the middle line of the template, as two chains
mid_idx = np.where(skin & (np.abs(V[:, 0]) < 1e-6))[0]
mset = set(mid_idx.tolist())
adj = {i: set() for i in mset}
for p in polys:
    n = len(p)
    for a in range(n):
        i, j = p[a], p[(a + 1) % n]
        if i in mset and j in mset:
            adj[i].add(j); adj[j].add(i)


def walk(start):
    chain, prev, cur = [start], None, start
    while True:
        nx = [j for j in adj[cur] if j != prev]
        if not nx:
            break
        prev, cur = cur, nx[0]
        chain.append(cur)
        if len(chain) > len(mset):
            break
    return chain


ends = [i for i in mset if len(adj[i]) == 1]
chains = []
seen = set()
for e in ends:
    if e in seen:
        continue
    c = walk(e); seen.update(c); chains.append(c)
# the upper chain holds the nose; the lower one the chin. Each is turned to start at the lips.
lipz = P_t[13, 2]
upper = max(chains, key=lambda c: V[c][:, 2].max())
lower = min((c for c in chains if c is not upper), key=lambda c: abs(V[c[0]][2] - lipz) + abs(V[c[-1]][2] - lipz) - 10 * (len(c) > 8))
if abs(V[upper[0]][2] - lipz) > abs(V[upper[-1]][2] - lipz):
    upper = upper[::-1]
lo_front = [i for i in (lower[0], lower[-1])]
if V[lower[0]][1] > V[lower[-1]][1]:
    lower = lower[::-1]
U, Lw = V[upper][:, 1:], V[lower][:, 1:]          # (y, z) along each chain
REC["chains"] = {"upper": len(upper), "lower": len(lower), "all": [len(c) for c in chains]}


def local(arr, start, kind, stop=None):
    """index of the first local least ('min') or most ('max') y after start."""
    stop = stop or len(arr) - 1
    for i in range(max(start, 1), stop):
        if kind == "min" and arr[i, 0] <= arr[i - 1, 0] and arr[i, 0] <= arr[i + 1, 0] and (arr[i, 0] < arr[i - 1, 0] or arr[i, 0] < arr[i + 1, 0]):
            return i
        if kind == "max" and arr[i, 0] >= arr[i - 1, 0] and arr[i, 0] >= arr[i + 1, 0] and (arr[i, 0] > arr[i - 1, 0] or arr[i, 0] > arr[i + 1, 0]):
            return i
    return stop


tf = {}
iu = {}
iu["stomion"] = 0
iu["labraleSuperius"] = local(U, 1, "min")
iu["subnasale"] = local(U, iu["labraleSuperius"] + 1, "max")
iu["pronasale"] = int(np.argmin(U[:, 0]))
iu["nasion"] = local(U, iu["pronasale"] + 2, "max")
iu["glabella"] = local(U, iu["nasion"] + 1, "min")
il = {}
il["stomion"] = 0
il["labraleInferius"] = local(Lw, 1, "min")
il["sublabiale"] = local(Lw, il["labraleInferius"] + 1, "max")
il["pogonion"] = local(Lw, il["sublabiale"] + 1, "min")
d = np.diff(Lw, axis=0)
il["menton"] = next((i for i in range(il["pogonion"] + 1, len(Lw) - 1) if d[i, 0] > 0 and abs(d[i, 1]) < 0.35 * d[i, 0]), il["pogonion"] + 3)
REC["templateFeatures"] = {"upper": {n: [int(i), np.round(U[i], 4).tolist()] for n, i in iu.items()}, "lower": {n: [int(i), np.round(Lw[i], 4).tolist()] for n, i in il.items()}}

# the same places on the sheet
sf = {}
for n, (r, c) in ((n, v) for n, v in PR["features"].items() if n != "note"):
    sf[n] = prof(r, c if c >= 0 else front_col[r]), r


def sheet_run(a, b, n):
    """n places along the sheet's outline from feature a to feature b, by share of the length: the outline itself where it is skin, a straight line where the toothpick hides it."""
    (pa, ra), (pb, rb) = sf[a], sf[b]
    hidden = {"labraleSuperius", "stomion", "labraleInferius"}
    if a in hidden or b in hidden or abs(rb - ra) < 2:
        pts = np.array([pa, pb])
    else:
        st = 1 if rb > ra else -1
        pts = np.array([pa] + [prof(r, front_col[r]) for r in range(ra + st, rb, st)] + [pb])
    return resample(pts, n)


def resample(pts, n):
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    if s[-1] <= 0:
        return np.repeat(pts[:1], n, axis=0)
    u = np.linspace(0, s[-1], n)
    return np.c_[np.interp(u, s, pts[:, 0]), np.interp(u, s, pts[:, 1])]


# constraints: (centre xyz, axis, value). Axis 0 x, 1 y, 2 z. Each is a move of the template's point along that axis.
CON = {0: [], 1: [], 2: []}


def want(c, axis, target):
    CON[axis].append((np.array(c, dtype=float), float(target) - float(c[axis])))


# 1) the front: every kept point pulls across and up
drop = set(F["dropFrontPoints"]["iris"]) | set(F["dropFrontPoints"]["lids"])
n_front = 0
for i in range(478):
    if i in drop or not on_skin[i]:
        continue
    want(P_t[i], 0, S_xz[i, 0]); want(P_t[i], 2, S_xz[i, 1]); n_front += 1

# 2) the profile's middle line: depth and height
n_prof = 0


def pair_run(chain_yz, i0, i1, a, b):
    global n_prof
    lo_i, hi_i = min(i0, i1), max(i0, i1)
    seg = chain_yz[lo_i:hi_i + 1]
    if i0 > i1:
        seg = seg[::-1]
    n = max(len(seg), 3) * 2
    tt = resample(seg, n); ss = sheet_run(a, b, n)
    for q in range(n - 1 if b != "END" else n):
        c = (0.0, tt[q, 0], tt[q, 1])
        want(c, 1, ss[q, 0]); want(c, 2, ss[q, 1]); n_prof += 1


order_u = ["stomion", "labraleSuperius", "subnasale", "pronasale", "nasion", "glabella"]
for a, b in zip(order_u[:-1], order_u[1:]):
    pair_run(U, iu[a], iu[b], a, b)
order_l = ["stomion", "labraleInferius", "sublabiale", "pogonion", "menton"]
for a, b in zip(order_l[:-1], order_l[1:]):
    pair_run(Lw, il[a], il[b], a, b)
want((0.0, *Lw[il["menton"]]), 1, sf["menton"][0][0]); want((0.0, *Lw[il["menton"]]), 2, sf["menton"][0][1])

# 3) forehead, crown, back of the skull: the sheet's outline (hair included) less the hair's thickness, by the angle round the head
C0 = np.array(F["polarCentre"])
ht = np.array(F["hairThickM"]["byAngleDeg"])


def polar(p):
    d = np.asarray(p) - C0
    return np.degrees(np.arctan2(d[..., 1], -d[..., 0])) % 360, np.linalg.norm(d, axis=-1)


top_row = int(rows[:, 0].min())
tri_row = PR["features"]["trichion"][0]
out_pts = [prof(r, front_col[r]) for r in range(PR["features"]["glabella"][0], top_row, -1)] + [prof(r, back_col[r]) for r in range(top_row, PR["hairNapeRow"] + 1)]
out_pts = np.array(out_pts)
oa, orr = polar(out_pts)
# skin from the brow to the hairline, hair beyond it
tri_ang = polar(sf["trichion"][0])[0]
gl_ang_s = polar(sf["glabella"][0])[0]
ua, ur = polar(U)
gl_ang_t = ua[iu["glabella"]]
n_skull = 0
keep = np.r_[True, np.diff(oa) > 0]            # the outline as one run of rising angle
for kk in range(1, len(keep)):
    keep[kk] = oa[kk] > oa[:kk][keep[:kk]].max()
oa2, or2 = oa[keep], orr[keep]
seq = np.arange(iu["glabella"] + 1, len(U))
for j in seq[::2]:
    a_t = ua[j]
    if a_t < gl_ang_t or a_t > 215:
        continue
    # the template's angle is mapped so that its glabella meets the sheet's
    a_s = gl_ang_s + (a_t - gl_ang_t) * (215 - gl_ang_s) / (215 - gl_ang_t)
    r_s = np.interp(a_s, oa2, or2)
    thick = 0.0 if a_s <= tri_ang else np.interp(a_s, ht[:, 0], ht[:, 1]) * smooth(tri_ang, tri_ang + 6, a_s)
    tgt = C0 + (r_s - thick) * np.array([-math.cos(math.radians(a_s)), math.sin(math.radians(a_s))])
    c = (0.0, U[j, 0], U[j, 1])
    want(c, 1, tgt[0]); want(c, 2, tgt[1]); n_skull += 1

# 4) places off the middle line that the profile shows: depth
for n, v in PR["sidePoints"].items():
    if n == "note":
        continue
    r, c, i_r, i_l = v
    yz = prof(r, c)
    for i in (i_r, i_l):
        if on_skin[i]:
            want(P_t[i], 1, yz[0])

# 5) the ears: the outermost point, the top and the lobe, from both sheets
ear_x = np.abs(V[:, 0]) > 0.86 * np.abs(V[skin][:, 0]).max()
earL = np.where(skin & ear_x & (V[:, 0] > 0))[0]
E = PR["ear"]; FE = F["frontEar"]
half_out = (FE["outerLeft"] - FE["outerRight"]) / 2 * mm_f
e_top_f = sheet_front([[mid[0], FE["top"]]])[0, 1]; e_bot_f = sheet_front([[mid[0], FE["bottom"]]])[0, 1]
e_top_p = prof(E["top"], 0)[1]; e_bot_p = prof(E["bottom"], 0)[1]
e_front, e_back = prof(0, E["front"])[0], prof(0, E["back"])[0]
io = earL[np.argmax(V[earL][:, 0])]; it = earL[np.argmax(V[earL][:, 2])]; ib = earL[np.argmin(V[earL][:, 2])]
ifr = earL[np.argmin(V[earL][:, 1])]; ibk = earL[np.argmax(V[earL][:, 1])]
want(V[io], 0, half_out)
want(V[it], 2, (e_top_f + e_top_p) / 2); want(V[ib], 2, (e_bot_f + e_bot_p) / 2)
want(V[ifr], 1, e_front); want(V[ibk], 1, e_back)
REC["ear"] = {"templatePoints": int(len(earL)), "halfWidthOutM": float(half_out), "topM": [float(e_top_f), float(e_top_p)], "bottomM": [float(e_bot_f), float(e_bot_p)], "frontBackM": [float(e_front), float(e_back)]}

# 6) the width of the skull under the hair, from F2: the outline of the head less the hair at the sides
hr = np.array(FP["hairFront"]["rows"])
hz = sheet_front(np.c_[np.full(len(hr), mid[0]), hr[:, 0]])[:, 1]
hw = (hr[:, 2] - hr[:, 1]) / 2 * mm_f
crown_t = V[skin][:, 2].max()
crown_s = hz.max() - np.interp(95, ht[:, 0], ht[:, 1])
n_side = 0
for f in (0.3, 0.42, 0.54, 0.66, 0.78):
    zt = f * crown_t; zs = f * crown_s
    band = np.where(skin & (np.abs(V[:, 2] - zt) < 0.004) & (V[:, 0] > 0) & ~ear_x)[0]
    if not len(band):
        continue
    i = band[np.argmax(V[band][:, 0])]
    w = np.interp(zs, hz[::-1], hw[::-1]) - F["hairThickM"]["side"]
    want(V[i], 0, w); n_side += 1

REC["constraints"] = {"frontPoints": n_front, "profilePoints": n_prof, "skullPoints": n_skull, "sideWidths": n_side}

# ------------------------------------------------------------------ the warp: one field per axis, mirrored so the head is even
FIELDS = []
for axis in (0, 1, 2):
    cs, vs, seen_c = [], [], set()
    for c, v in CON[axis]:
        for sx in (1, -1):
            cc = (round(sx * c[0], 5), round(c[1], 5), round(c[2], 5))
            if cc in seen_c:
                continue
            seen_c.add(cc)
            cs.append(cc); vs.append(v * (sx if axis == 0 else 1))
    cs, vs = np.array(cs), np.array(vs)
    if axis == 0:                      # nothing on the middle plane moves across
        mm = np.abs(cs[:, 0]) < 1e-6
        vs[mm] = 0
    f = RBFInterpolator(cs, vs, kernel=F["kernel"], smoothing=F["smoothing"], degree=1)
    res = f(cs) - vs
    FIELDS.append(f)
    REC.setdefault("warp", {})["xyz"[axis]] = {"centres": int(len(cs)), "meanMoveM": float(np.abs(vs).mean()), "largestMoveM": float(np.abs(vs).max()),
                                               "leftOverRmsM": float(np.sqrt((res ** 2).mean())), "leftOverLargestM": float(np.abs(res).max())}
lap("warp solved: " + json.dumps(REC["warp"]))


def warp(P):
    P = np.asarray(P, dtype=float)
    out = P.copy()
    for a in (0, 1, 2):
        for s in range(0, len(P), 4000):
            out[s:s + 4000, a] += FIELDS[a](P[s:s + 4000])
    return out


W = warp(V)
new_shapes = {}
for kname, d in shapes.items():
    mv = np.where(np.linalg.norm(d, axis=1) > 0)[0]
    nd = np.zeros_like(d)
    if len(mv):
        # the warp's own slope at the rest place carries the move (a tenth of the move is warped, then scaled back):
        # a whole move warped at once reads the field far from where it was fitted
        nd[mv] = (warp(V[mv] + 0.1 * d[mv]) - W[mv]) * 10.0
    new_shapes[kname] = nd
lap("shapes carried through the warp")
np.savez_compressed(os.path.join(OUT, "warped.npz"), verts=W, template=V, part=part.astype(str), polys=np.array([tuple(p) + (-1,) * (4 - len(p)) for p in polys]),
                    P_t=P_t, S_xz=S_xz, on_skin=on_skin, hair_profile_yz=out_pts, hair_front_zw=np.c_[hz, hw], **{"shape_" + k: v.astype(np.float32) for k, v in new_shapes.items()},
                    **{"plain_" + k: v.astype(np.float32) for k, v in shapes.items()})
json.dump(REC, open(os.path.join(OUT, "fit.json"), "w"), indent=1)

if DEBUG:
    from PIL import Image, ImageDraw
    f2 = Image.open(DEBUG[0]).convert("RGB"); p2 = Image.open(DEBUG[1]).convert("RGB")
    pn = f2.crop((0, 0, f2.size[0] // 2, f2.size[1] // 2)); dr = ImageDraw.Draw(pn)
    sk = W[skin]
    # front: metres back to pixels of the panel
    ci, si = math.cos(roll), math.sin(roll)
    for x, y, z in sk[sk[:, 1] < 0.09]:
        dx, dy = x / mm_f, -z / mm_f
        px, py = mid[0] + ci * dx - si * dy, mid[1] + si * dx + ci * dy
        dr.point((px, py), fill=(0, 255, 0))
    pn.save(os.path.join(OUT, "debug_front.png"))
    dr = ImageDraw.Draw(p2)
    for x, y, z in sk:
        dr.point((PR["yZeroCol"] + y / mm_p, PR["eyeRow"] - z / mm_p), fill=(0, 255, 0) if abs(x) > 0.002 else (255, 0, 0))
    p2.crop((940, 60, 1480, 640)).resize((1080, 1160)).save(os.path.join(OUT, "debug_side.png"))
print(json.dumps(REC, indent=1)[:6000])
