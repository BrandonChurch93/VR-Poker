"""The neck against the body's collar, read from the page's own posed points.

  python3 neck_read.py DUMP.json [--his HIS.npz] [--cam px,py,pz ax,ay,az fovDeg size] [--mask OUT.png]

DUMP.json is what `src/world/bench/holes.mjs` writes with a face's `dump` option: the world points and triangles of the
head's meshes and of the body's, as the page posed them (rest, or turned by the game's own bone turn). HIS.npz is the
fit's cache of Brandon's surface in the head's metres (never in git); with it the head's points are split into HIS
(within `hisWithinM` of his surface) and the COLUMN (the plain neck the fit lays under his cut).

What is read, all in the world's metres about the upright line through the collar's top rim's middle:
  collar   the body's widest welded part that reaches the neck; its lid (the flat cap that closes it) set apart
  stub     the body's highest welded part there: the body's own pale neck
  top      the collar's top edge's height by 5 degree sector
  ends     how far under the collar's top edge the head's lowest point lies, by sector (the column's end)
  outside  points of the head lower than the collar's top edge at their sector and not inside its wall
           (a level ray from the point away from the middle line meets no collar wall), column and his apart
  through  triangles of the head with an edge that crosses a triangle of the collar's wall, and the wall's
           triangles with an edge that crosses the head
  seen     with --cam: which thing is nearest at each pixel of that camera, by a depth picture of the same points:
           his surface, column, collar, stub, the rest of the body, toothpick
Nothing here is a bar; the numbers are printed as one JSON line.

  python3 neck_read.py --table DUMP.json [DUMP.json ...]

prints the collar's top edge, its wall's radius and the stub's radius by sector over all the given dumps, in the head
mesh's own frame about the upright line through the head bone: what the fit needs to know of the body to end the
head's column inside the collar (kept beside the fit as body_neck.json).
"""
import sys, json, base64
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree

HIS_WITHIN_M = 0.0015
NECK_UNDER_BONE_M = 0.11
SECTOR_DEG = 5


def load(p):
    d = json.load(open(p)); o = {}
    for k in ("head", "body"):
        o[k] = []
        for m in d[k]:
            P = np.frombuffer(base64.b64decode(m["points"]), "<f4").reshape(-1, 3).astype(float)
            T = np.frombuffer(base64.b64decode(m["triangles"]), "<u4").reshape(-1, 3).astype(np.int64)
            o[k].append(dict(name=m["name"], P=P, T=T, M=np.array(m["matrixWorld"]).reshape(4, 4).T))
    o["hb"] = np.array(d["headBoneWorld"]).reshape(4, 4).T
    return o


def parts(d):
    """the collar and the stub among the body's meshes"""
    hy = d["hb"][1, 3]; out = []
    for m in d["body"]:
        P, T = m["P"], m["T"]
        if P[:, 1].max() < hy - NECK_UNDER_BONE_M:
            continue
        u, inv = np.unique(np.round(P, 5), axis=0, return_inverse=True); inv = inv.ravel(); Tw = inv[T]; n = len(u)
        A = coo_matrix((np.ones(len(Tw) * 3), (np.r_[Tw[:, 0], Tw[:, 1], Tw[:, 2]], np.r_[Tw[:, 1], Tw[:, 2], Tw[:, 0]])), shape=(n, n))
        nc, lab = connected_components(A, directed=False)
        for c in range(nc):
            if u[lab == c][:, 1].max() > hy - NECK_UNDER_BONE_M:
                t = Tw[lab[Tw[:, 0]] == c]; out.append(dict(P=u, T=t, pts=np.unique(t), mesh=m["name"], comp=(m["name"], c)))
    wid = [np.ptp(o["P"][o["pts"], 0]) + np.ptp(o["P"][o["pts"], 2]) for o in out]; top = [o["P"][o["pts"], 1].max() for o in out]
    col = out[int(np.argmax(wid))]; stub = out[int(np.argmax(top))]
    Q, pt = col["P"], col["pts"]
    mid = np.array([0.5 * (Q[pt, 0].min() + Q[pt, 0].max()), 0.5 * (Q[pt, 2].min() + Q[pt, 2].max())])
    r = np.hypot(Q[:, 0] - mid[0], Q[:, 2] - mid[1])
    lid = (r < 0.25 * min(np.ptp(Q[pt, 0]), np.ptp(Q[pt, 2])))[col["T"]].any(1)
    col["lid"], col["wall"] = col["T"][lid], col["T"][~lid]
    # the rim's middle: of the wall's points within 8 mm of its top
    wp = np.unique(col["wall"]); rim = wp[Q[wp, 1] > Q[wp, 1].max() - 0.008]
    col["mid"] = np.array([0.5 * (Q[rim, 0].min() + Q[rim, 0].max()), 0.5 * (Q[rim, 2].min() + Q[rim, 2].max())])
    return col, stub


def hits(orig, dirn, V, tri, eps=1e-12):
    """rays against triangles (Moller and Trumbore): distances, rays x triangles, inf where none"""
    a = V[tri[:, 0]]; e1 = V[tri[:, 1]] - a; e2 = V[tri[:, 2]] - a
    out = np.full((len(orig), len(tri)), np.inf)
    for c0 in range(0, len(orig), 256):
        o = orig[c0:c0 + 256][:, None, :]; dd = dirn[c0:c0 + 256][:, None, :]
        p = np.cross(dd, e2[None]); det = (e1[None] * p).sum(2); ok = np.abs(det) > eps; inv = np.where(ok, 1.0 / np.where(ok, det, 1.0), 0.0)
        tv = o - a[None]; u = (tv * p).sum(2) * inv; q = np.cross(tv, e1[None]); v = (dd * q).sum(2) * inv; t = (e2[None] * q).sum(2) * inv
        m = ok & (u >= -1e-7) & (v >= -1e-7) & (u + v <= 1 + 1e-7) & (t > 1e-9)
        out[c0:c0 + 256] = np.where(m, t, np.inf)
    return out


def crossing(P, T, V, tri):
    """which triangles T of P have an edge that passes through a triangle of (V, tri)"""
    if not len(T) or not len(tri):
        return np.zeros(len(T), dtype=bool)
    lo, hi = V[np.unique(tri)].min(0) - 1e-4, V[np.unique(tri)].max(0) + 1e-4
    box = ((P[T].max(1) >= lo) & (P[T].min(1) <= hi)).all(1); idx = np.nonzero(box)[0]
    bad = np.zeros(len(T), dtype=bool)
    for i in range(3):
        a, b = P[T[idx, i]], P[T[idx, (i + 1) % 3]]
        h = hits(a, b - a, V, tri).min(1) if len(idx) else np.zeros(0)
        bad[idx[h < 1.0]] = True
    return bad


def depth_picture(layers, place, aim, fov, size):
    """nearest thing at each pixel: layers is a list of (label, points, triangles)"""
    place, aim = np.array(place, float), np.array(aim, float)
    z = place - aim; z /= np.linalg.norm(z); x = np.cross([0, 1.0, 0], z); x /= np.linalg.norm(x); y = np.cross(z, x)
    f = 1.0 / np.tan(np.radians(fov) / 2)
    lab = np.zeros((size, size), dtype=np.uint8); dep = np.full((size, size), np.inf)
    for label, P, T in layers:
        v = (P - place) @ np.c_[x, y, z]; w = -v[:, 2]
        ok = w > 1e-3
        sx = (v[:, 0] / np.where(ok, w, 1) * f + 1) * 0.5 * size; sy = (1 - v[:, 1] / np.where(ok, w, 1) * f) * 0.5 * size
        for t in T:
            if not ok[t].all():
                continue
            xs, ys, ws = sx[t], sy[t], w[t]
            x0, x1 = int(max(np.floor(xs.min()), 0)), int(min(np.ceil(xs.max()), size - 1))
            y0, y1 = int(max(np.floor(ys.min()), 0)), int(min(np.ceil(ys.max()), size - 1))
            if x0 > x1 or y0 > y1:
                continue
            den = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
            if abs(den) < 1e-12:
                continue
            gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
            b0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / den
            b1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / den
            b2 = 1 - b0 - b1
            m = (b0 >= 0) & (b1 >= 0) & (b2 >= 0)
            if not m.any():
                continue
            dz = 1.0 / (b0 / ws[0] + b1 / ws[1] + b2 / ws[2])
            if label == 5:
                dz = dz * (1 + 3e-4)   # the collar and the stub are parts of the body's own meshes: they win the tie
            sub_d = dep[y0:y1 + 1, x0:x1 + 1]; sub_l = lab[y0:y1 + 1, x0:x1 + 1]
            m &= dz < sub_d
            sub_d[m] = dz[m]; sub_l[m] = label
    return lab


NAMES = ["nothing", "his", "column", "collar", "stub", "body", "toothpick"]
PAINT = [(0, 0, 0), (120, 120, 120), (255, 0, 255), (0, 90, 200), (255, 230, 0), (40, 60, 40), (255, 255, 255)]


def read(dump, his=None, cam=None, mask=None):
    d = load(dump); col, stub = parts(d)
    head = next(m for m in d["head"] if m["name"] == "head"); P, T = head["P"], head["T"]
    Mi = np.linalg.inv(head["M"]); Ph = P @ Mi[:3, :3].T + Mi[:3, 3]
    out = {"collar": {"mesh": col["mesh"], "points": int(len(col["pts"])), "wallTriangles": int(len(col["wall"])), "lidTriangles": int(len(col["lid"]))},
           "stub": {"mesh": stub["mesh"], "points": int(len(stub["pts"])), "topYWorldM": round(float(stub["P"][stub["pts"], 1].max()), 5)}}
    if his is not None:
        # the column: the triangles whose three points are all off his surface and that hang together with the head's
        # lowest point, and the one row of triangles that ties them to his surface at the cut
        H = np.load(his)["H"]; low = Ph[:, 1] < -0.10
        dist = np.zeros(len(Ph)); dist[low] = cKDTree(H[H[:, 1] < -0.09]).query(Ph[low])[0]
        off = low & (dist > HIS_WITHIN_M); to = np.nonzero(off[T].all(1))[0]
        # points doubled along the picture's seams hang together by their place
        _, weld = np.unique(np.round(P, 6), axis=0, return_inverse=True); weld = weld.ravel(); W = weld[T[to]]
        A = coo_matrix((np.ones(len(to) * 3), (np.r_[W[:, 0], W[:, 1], W[:, 2]], np.r_[W[:, 1], W[:, 2], W[:, 0]])), shape=(weld.max() + 1, weld.max() + 1))
        _, lab = connected_components(A, directed=False); lab = lab[weld]
        used = np.unique(T); seed = used[np.argmin(P[used, 1])]
        column = off & (lab == lab[seed])
        tc = column[T].any(1) & (off[T].sum(1) >= 1)
    else:
        column = np.zeros(len(P), dtype=bool); tc = np.zeros(len(T), dtype=bool)
    out["columnPoints"] = int(column.sum())
    mid = col["mid"]; Q = col["P"]
    ang = lambda X: np.degrees(np.arctan2(X[:, 0] - mid[0], X[:, 2] - mid[1]))
    rad = lambda X: np.hypot(X[:, 0] - mid[0], X[:, 2] - mid[1])
    ns = 360 // SECTOR_DEG; sec = lambda X: ((ang(X) + 180) // SECTOR_DEG).astype(int) % ns
    # the top edge by sector: the highest place where a level ray from the middle line meets the wall
    ys = np.arange(Q[col["pts"], 1].max() + 0.001, Q[col["pts"], 1].max() - 0.03, -0.00025)
    top = np.full(ns, np.nan)
    for s in range(ns):
        a = np.radians(-180 + (s + 0.5) * SECTOR_DEG); dirn = np.array([np.sin(a), 0, np.cos(a)])
        O = np.c_[np.full(len(ys), mid[0]), ys, np.full(len(ys), mid[1])]
        h = np.isfinite(hits(O, np.repeat(dirn[None], len(ys), 0), Q, col["wall"]).min(1))
        if h.any():
            top[s] = ys[np.argmax(h)]
    out["collar"]["topYWorldM"] = [round(float(np.nanmin(top)), 5), round(float(np.nanmax(top)), 5)]
    out["collar"]["middleXZWorldM"] = [round(float(mid[0]), 5), round(float(mid[1]), 5)]
    # how far under the top edge the head ends, by sector: the lowest level at which a level ray from the middle line
    # meets the column (the whole head where no column is told apart)
    Tc = T[tc] if tc.any() else T[(P[T].min(1)[:, 1] < np.nanmax(top) + 0.01)]
    lev = np.arange(0.02, -0.1, -0.0005); ends = np.full(ns, np.nan)
    for s in range(ns):
        a = np.radians(-180 + (s + 0.5) * SECTOR_DEG); dirn = np.array([np.sin(a), 0, np.cos(a)])
        O = np.c_[np.full(len(lev), mid[0]), top[s] + lev, np.full(len(lev), mid[1])]
        h = np.isfinite(hits(O, np.repeat(dirn[None], len(lev), 0), P, Tc).min(1))
        if h.any():
            ends[s] = -lev[np.nonzero(h)[0][-1]]
    hs = sec(P); near = rad(P) < 0.12
    out["endsUnderTopMM"] = {"least": round(float(np.nanmin(ends)) * 1e3, 2), "most": round(float(np.nanmax(ends)) * 1e3, 2),
                             "sectorsWithoutAHit": int(np.isnan(ends).sum()),
                             "by30Deg": [round(float(np.nanmax(ends[i:i + 30 // SECTOR_DEG])) * 1e3, 1) for i in range(0, ns, 30 // SECTOR_DEG)]}
    # outside: under the top edge at its sector and no wall further out on its level
    und = np.nonzero(P[:, 1] < top[hs])[0]
    if len(und):
        dr = np.c_[P[und, 0] - mid[0], np.zeros(len(und)), P[und, 2] - mid[1]]; dr /= np.maximum(np.linalg.norm(dr, axis=1), 1e-12)[:, None]
        hw = hits(P[und], dr, Q, col["wall"]).min(1)
        outp = und[~np.isfinite(hw)]
        # how far outside: back along the same ray to the wall
        hb = hits(P[outp], -dr[~np.isfinite(hw)], Q, col["wall"]).min(1) if len(outp) else np.zeros(0)
    else:
        outp = und; hb = np.zeros(0)
    oc = column[outp]
    # the same again with the top edge read at each such point's OWN angle (the sector's top is the highest of its
    # SECTOR_DEG; a point over the rim at its own angle is not under the top edge)
    own = np.zeros(len(outp), dtype=bool)
    if len(outp):
        yy = np.arange(Q[col["pts"], 1].max() + 0.001, Q[col["pts"], 1].max() - 0.03, -0.0001); dd = dr[~np.isfinite(hw)]
        for i_, p_ in enumerate(outp):
            h_ = np.isfinite(hits(np.c_[np.full(len(yy), mid[0]), yy, np.full(len(yy), mid[1])], np.repeat(dd[i_][None], len(yy), 0), Q, col["wall"]).min(1))
            own[i_] = bool(h_.any()) and P[p_, 1] < yy[np.argmax(h_)]
    fin = lambda v: round(float(v.max()) * 1e3, 2) if len(v) and np.isfinite(v).any() else 0.0
    out["outside"] = {"column": int(oc.sum()), "his": int((~oc).sum()), "columnUnderTheTopAtItsOwnAngle": int((oc & own).sum()), "hisUnderTheTopAtItsOwnAngle": int((~oc & own).sum()),
                      "columnFurthestMM": fin(hb[oc][np.isfinite(hb[oc])]), "hisFurthestMM": fin(hb[~oc][np.isfinite(hb[~oc])]),
                      "hisWithNoWallBehind": int((~np.isfinite(hb[~oc])).sum())}
    # through
    cr = crossing(P, T, Q, col["wall"])
    cm = P[T[cr]].mean(1); where = lambda m: sorted([int(round(float(a))), round(float((top[k] - y) * 1e3), 1)] for a, y, k in zip(ang(cm[m]), cm[m][:, 1], sec(cm[m]))) if m.any() else []
    out["through"] = {"columnTrianglesAtDegAndMmUnderTop": where(tc[cr]), "hisTrianglesAtDegAndMmUnderTop": where(~tc[cr]),
                      "columnTriangles": int((cr & tc).sum()), "hisTriangles": int((cr & ~tc).sum()),
                      "wallTrianglesThroughHead": int(crossing(Q, col["wall"], P, T[(P[T].min(1)[:, 1] < np.nanmax(top) + 0.002)]).sum())}
    sp = stub["pts"]; S = stub["P"][sp]; lowest = P[near, 1].min()
    out["stub"]["pointsOverHeadsEnd"] = int((S[:, 1] > lowest).sum())
    if cam:
        place, aim, fov, size = cam
        layers = [(1, P, T[~tc]), (2, P, T[tc]), (3, col["P"], col["T"]), (4, stub["P"], stub["T"])]
        for m_ in d["body"]:
            layers.append((5, m_["P"], m_["T"]))
        for m_ in d["head"]:
            if m_["name"] != "head":
                layers.append((6, m_["P"], m_["T"]))
        # the collar and the stub are parts of the body's meshes: drawn first, they win where the depths are the same
        allp = depth_picture([(l, p, t) for l, p, t in layers if l in (3, 4)] + [(l, p, t) for l, p, t in layers if l == 5]
                             + [(l, p, t) for l, p, t in layers if l in (1, 2, 6)], place, aim, fov, size)
        out["seenPx"] = {NAMES[i]: int((allp == i).sum()) for i in range(1, len(NAMES))}
        if mask:
            from PIL import Image
            Image.fromarray(np.array(PAINT, dtype=np.uint8)[allp]).save(mask)
    return out


def table(dumps, step_deg=10):
    """the body's collar and stub as the head sees them, over the given dumps (rest and turned, both tiers): in the
    head mesh's own frame, about the upright line through the head bone, by `step_deg` sectors (0 = the face's front,
    +90 = his left). Radii are where a level ray from that line first meets the wall (or last meets the stub)."""
    ang = np.arange(-180, 180, step_deg) + 0.0
    wl = [round(v, 4) for v in np.arange(-0.170, -0.2021, -0.004)]; sl = [round(v, 4) for v in np.arange(-0.120, -0.2021, -0.008)]
    fine = np.arange(-0.165, -0.200, -0.00025)
    top = []; wall = []; stubr = []; ax = None; lidy = []
    for dp in dumps:
        d = load(dp); col, stub = parts(d); head = next(m for m in d["head"] if m["name"] == "head")
        Mi = np.linalg.inv(head["M"]); hf = lambda X: X @ Mi[:3, :3].T + Mi[:3, 3]
        C, S = hf(col["P"]), hf(stub["P"]); ax = hf(d["hb"][:3, 3][None])[0]
        dirs = np.c_[np.sin(np.radians(ang)), np.zeros(len(ang)), np.cos(np.radians(ang))]
        def first(V, tri, levels, last=False):
            out = np.full((len(ang), len(levels)), np.nan)
            for i in range(len(ang)):
                O = np.c_[np.full(len(levels), ax[0]), levels, np.full(len(levels), ax[2])]
                h = hits(O, np.repeat(dirs[i][None], len(levels), 0), V, tri)
                if last:
                    h = np.where(np.isfinite(h), h, -np.inf).max(1); out[i] = np.where(np.isfinite(h), h, np.nan)
                else:
                    h = h.min(1); out[i] = np.where(np.isfinite(h), h, np.nan)
            return out
        f = first(C, col["wall"], fine); top.append([fine[np.argmax(np.isfinite(r))] if np.isfinite(r).any() else np.nan for r in f])
        wall.append(first(C, col["wall"], np.array(wl))); stubr.append(first(S, stub["T"], np.array(sl), last=True))
        lp = np.unique(col["lid"]); lidy.append([float(C[lp, 1].min()), float(C[lp, 1].max())])
    top = np.array(top); wall = np.array(wall); stubr = np.array(stubr)
    r4 = lambda A: [[None if not np.isfinite(v) else round(float(v), 4) for v in row] for row in A]
    with np.errstate(all="ignore"):
        return {"frame": "the head mesh's own metres; about the upright line through the head bone", "axisXZM": [round(float(ax[0]), 4), round(float(ax[2]), 4)],
                "angleDeg": [float(a) for a in ang], "dumps": len(dumps),
                "collarTopYHighestM": r4([np.nanmax(top, 0)])[0], "collarTopYLowestM": r4([np.nanmin(top, 0)])[0],
                "wallLevelsYM": wl, "wallRadiusLeastM": r4(np.nanmin(wall, 0)), "wallRadiusMostM": r4(np.nanmax(wall, 0)),
                "stubLevelsYM": sl, "stubRadiusMostM": r4(np.nanmax(stubr, 0)),
                "lidYLowestHighestM": [round(min(v[0] for v in lidy), 4), round(max(v[1] for v in lidy), 4)]}


if __name__ == "__main__":
    a = sys.argv[1:]; his = cam = mask = None
    if a[0] == "--table":
        print(json.dumps(table(a[1:]), indent=1)); sys.exit(0)
    if "--his" in a:
        his = a[a.index("--his") + 1]
    if "--mask" in a:
        mask = a[a.index("--mask") + 1]
    if "--cam" in a:
        i = a.index("--cam")
        cam = ([float(v) for v in a[i + 1].split(",")], [float(v) for v in a[i + 2].split(",")], float(a[i + 3]), int(a[i + 4]))
    print(json.dumps(read(a[0], his, cam, mask)))
