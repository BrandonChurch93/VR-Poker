#!/usr/bin/env python3
# What lies in the flesh: the count bar 4 is measured by, shared by fit_mouth.py (which makes room where a shape
# carries the lips into the piece) and sweep.py (which counts what is left).
import os
import sys

import numpy as np
from scipy.spatial import cKDTree

# The largest weight the game gives each shape (the faces' owner's list, B1362; 1.0 where he named none).
LARGEST = {"jawOpen": 0.749, "mouthShrugLower": 0.906, "mouthFrownLeft": 0.859, "mouthFrownRight": 0.859,
           "viseme_DD": 0.851, "viseme_nn": 0.851, "viseme_CH": 0.851, "viseme_kk": 0.851, "viseme_SS": 0.851, "viseme_TH": 0.851,
           "mouthPucker": 0.5, "mouthPressLeft": 0.384, "mouthPressRight": 0.384, "mouthUpperUpLeft": 0.349, "mouthUpperUpRight": 0.349,
           "mouthStretchLeft": 0.263, "mouthStretchRight": 0.263, "mouthShrugUpper": 0.231, "mouthFunnel": 0.224, "mouthLeft": 0.145}
PAIRS = ("mouthSmile", "mouthFrown", "mouthPress", "mouthUpperUp", "mouthLowerDown", "mouthStretch", "cheekSquint", "mouthDimple", "noseSneer")
DEEPER_MM = 0.2


def tri_dist(p, a, b, c):
    """Distance from points p (n,3) to triangles a,b,c (n,3)."""
    ab, ac, ap = b - a, c - a, p - a
    d1, d2 = (ab * ap).sum(1), (ac * ap).sum(1)
    d00, d01, d11 = (ab * ab).sum(1), (ab * ac).sum(1), (ac * ac).sum(1)
    den = np.maximum(d00 * d11 - d01 * d01, 1e-30)
    v = (d11 * d1 - d01 * d2) / den; w = (d00 * d2 - d01 * d1) / den
    inside = (v >= 0) & (w >= 0) & (v + w <= 1)
    q = a + ab * v[:, None] + ac * w[:, None]
    best = np.where(inside, np.linalg.norm(p - q, axis=1), np.inf)
    for s, e in ((a, b), (b, c), (c, a)):
        se = e - s; t = np.clip(((p - s) * se).sum(1) / np.maximum((se * se).sum(1), 1e-30), 0, 1)
        best = np.minimum(best, np.linalg.norm(p - (s + se * t[:, None]), axis=1))
    return best


def odd_along(P, tris, pts, d):
    """For each point: does a ray from it along d cross the triangles an odd number of times?"""
    d = np.asarray(d, float); d = d / np.linalg.norm(d)
    a = np.array([1.0, 0, 0]) if abs(d[0]) < 0.9 else np.array([0, 1.0, 0])
    u = np.cross(d, a); u /= np.linalg.norm(u); v = np.cross(d, u)
    T = P[tris]                                   # t,3,3
    tu, tv, tw = T @ u, T @ v, T @ d
    pu, pv, pw = pts @ u, pts @ v, pts @ d
    lo_u, hi_u, lo_v, hi_v = pu.min(), pu.max(), pv.min(), pv.max()
    near = (tu.max(1) >= lo_u) & (tu.min(1) <= hi_u) & (tv.max(1) >= lo_v) & (tv.min(1) <= hi_v) & (tw.max(1) >= pw.min())
    tu, tv, tw = tu[near], tv[near], tw[near]
    out = np.zeros(len(pts), dtype=np.int64)
    ax, ay, bx, by, cx, cy = tu[:, 0], tv[:, 0], tu[:, 1], tv[:, 1], tu[:, 2], tv[:, 2]
    area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
    ok = np.abs(area) > 1e-18
    for s in range(0, len(pts), 256):
        px, py, pz = pu[s:s + 256, None], pv[s:s + 256, None], pw[s:s + 256, None]
        with np.errstate(divide="ignore", invalid="ignore"):
            w0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area
            w1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area
            w2 = 1 - w0 - w1
            hit = ok & (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
            z = w0 * tw[:, 0] + w1 * tw[:, 1] + w2 * tw[:, 2]
        out[s:s + 256] = (hit & (z > pz)).sum(1)
    return out % 2 == 1


# Mouth shapes the game's face code gives no weight to (they stand in no row of the faces' owner's list; the two rolls
# are read by src/scenes/men/holds.tool.ts and src/scenes/sal/built/places.tool.ts to find the lips, never drawn).
NOT_DRIVEN = ("mouthRollUpper", "mouthRollLower", "tongueOut", "mouthRight", "mouthClose", "jawForward", "jawLeft", "jawRight",
              "mouthDimpleLeft", "mouthDimpleRight", "cheekPuff", "viseme_sil")


def sweep_faces(names, fit, driven=True):
    """The faces bar 4 is counted on: rest, each shape alone at its largest weight, the pairs, the fit's whole faces.
    driven=False gives the shapes the game does not drive instead, each at 1.0."""
    if not driven:
        return {nm: {nm: 1.0} for nm in names if nm in NOT_DRIVEN}
    faces = {"rest": {}}
    for nm in names:
        if nm not in NOT_DRIVEN:
            faces[nm] = {nm: LARGEST.get(nm, 1.0)}
    for base in PAIRS:
        if base + "Left" in names and base + "Right" in names:
            wgt = LARGEST.get(base + "Left", 1.0)
            faces[base + " both"] = {base + "Left": wgt, base + "Right": wgt}
    for nm, f in fit.get("faces", {}).items():
        faces["face " + nm] = f
    return faces


def flesh_mask(P, soft, pts):
    """Which of the points lie in the flesh: a ray to the front crosses the skin and the hollow an odd number of
    times, and one of two rays tilted 4 degrees does too (as tests/faces.head.vince.test.ts counts)."""
    out = np.zeros(len(pts), bool)
    if not len(pts):
        return out
    idx = np.nonzero(odd_along(P, soft, pts, (0, 0, 1)))[0]
    if len(idx):
        xs = np.sign(pts[idx, 0]); xs[xs == 0] = 1
        for sg in (1, -1):
            mk = xs == sg
            if mk.any():
                q = pts[idx[mk]]
                out[idx[mk]] = odd_along(P, soft, q, (0.05 * sg, 0.07, 1)) | odd_along(P, soft, q, (-0.05 * sg, -0.07, 1))
    if STEEP_RAYS and out.any():
        # Lips that are one sheet thick and lie over each other where they touch (Donnie's rough head) give an odd
        # count to every ray that leaves through that overlap, so a tooth standing 8 mm behind shut lips read as in
        # the flesh. Where a fit says "steepRays", a point counts only if a ray 10 degrees up and one 10 degrees
        # down are odd as well: a point in the flesh is odd whichever way it leaves, a point behind the seam is not.
        idx = np.nonzero(out)[0]
        out[idx] = odd_along(P, soft, pts[idx], (0, 0.176, 1)) & odd_along(P, soft, pts[idx], (0, -0.176, 1))
    return out


def through(P, soft, hard):
    """The rows of `hard` in the flesh and how deep (mm) each lies under the nearest soft triangle."""
    thr = hard[flesh_mask(P, soft, P[hard])]
    if not len(thr):
        return thr, np.array([])
    cen = P[soft].mean(1); tree = cKDTree(cen)
    _, near = tree.query(P[thr], k=min(24, len(soft)))
    depth = np.full(len(thr), np.inf)
    for j in range(near.shape[1]):
        t = soft[near[:, j]]
        depth = np.minimum(depth, tri_dist(P[thr], P[t[:, 0]], P[t[:, 1]], P[t[:, 2]]))
    return thr, depth * 1000


def make_room(newP, newF, new_part, new_shapes, names, fit, report):
    """Where a shape at its largest weight carries the lips or cheeks into a tooth, the tongue or a gum, the piece
    gives way: the point (a whole tooth together) steps toward the hollow's middle until it is clear, and that step is
    added to the piece's own delta for the face's leading shape. The skin is never moved."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    soft = newF[np.isin(new_part[newF[:, 0]], (0, 5))]
    hard = np.nonzero(np.isin(new_part, (1, 2, 3, 4)))[0]
    tf = newF[np.isin(new_part[newF[:, 0]], (1, 2))]
    n = len(newP)
    _, lump = connected_components(coo_matrix((np.ones(len(tf) * 3), (tf.reshape(-1), tf[:, [1, 2, 0]].reshape(-1))), shape=(n, n)), directed=False)
    is_tooth = np.isin(new_part, (1, 2))
    made = {}
    step_m, margin_m, far = 0.00025, fit.get("roomMarginMm", 0.6) * 0.001, 64
    # A step made for a later face goes into a shape an earlier face also uses (a mix led by viseme_aa after
    # viseme_aa alone), so the faces are gone through again until a whole round moves nothing (at most `roomRounds`).
    rounds = 0
    for _round in range(int(fit.get("roomRounds", 4))):
        moved_any = False; rounds += 1
        for nm, f in sweep_faces(names, fit).items():
            ws = [(names.index(k), w) for k, w in f.items() if k in names and w > 0]
            if nm != "rest" and not ws:
                continue
            # at rest the step goes into the piece's own place; in a face, into the delta of the face's leading shape
            lead, lead_w = max(ws, key=lambda iw: iw[1] * float(np.abs(new_shapes[iw[0]]).max())) if ws else (None, 1.0)
            for _ in range(3):
                P = newP.copy()
                for i, w in ws:
                    P = P + w * new_shapes[i]
                off = hard[flesh_mask(P, soft, P[hard])]
                if not len(off):
                    break
                moved_any = True
                cen = P[new_part == 5].mean(0)
                d = cen - P[off]; d /= np.linalg.norm(d, axis=1)[:, None]
                need = np.zeros(len(off)); left = np.ones(len(off), bool)
                for k in range(1, far + 1):
                    ids = np.nonzero(left)[0]
                    still = flesh_mask(P, soft, P[off[ids]] + d[ids] * (k * step_m))
                    need[ids[~still]] = k * step_m + margin_m
                    left[ids[~still]] = False
                    if not left.any():
                        break
                need[left] = far * step_m
                move = np.zeros((n, 3))
                move[off] = d * need[:, None]
                for lp in np.unique(lump[off[is_tooth[off]]]):
                    o = off[(lump[off] == lp) & is_tooth[off]]
                    move[(lump == lp) & is_tooth] = move[o[np.argmax(np.linalg.norm(move[o], axis=1))]]
                if lead is None:
                    newP += move
                else:
                    new_shapes[lead] = new_shapes[lead] + move / lead_w
                m = made.setdefault(nm, {"into": "the piece's place at rest" if lead is None else names[lead], "points": 0, "farthestMm": 0.0, "notCleared": 0,
                                         "farthestToothMm": 0.0, "teeth": {}})
                m["points"] += int(len(off)); m["notCleared"] = int(left.sum())
                if round(float(need.max()) * 1000, 2) > m["farthestMm"]:
                    m["farthestMm"] = round(float(need.max()) * 1000, 2)
                    m["farthestIs"] = {1: "an upper tooth", 2: "a lower tooth", 3: "the tongue", 4: "a gum"}[int(new_part[off[int(np.argmax(need))]])]
                for pn, pname in ((3, "tongue"), (4, "gum")):
                    sel = new_part[off] == pn
                    if sel.any():
                        m[pname + "FarthestMm"] = max(m.get(pname + "FarthestMm", 0.0), round(float(need[sel].max()) * 1000, 2)); m[pname + "Points"] = m.get(pname + "Points", 0) + int(sel.sum())
                # the teeth this step moves, each named by its row and where it stands across the mouth (mm): the bar is on a tooth's move
                for lp in np.unique(lump[off[is_tooth[off]]]):
                    rows = (lump == lp) & is_tooth
                    mm = float(np.linalg.norm(move[rows], axis=1).max()) * 1000
                    key = f"{'upper' if new_part[rows][0] == 1 else 'lower'} x {float(newP[rows, 0].mean()) * 1000:+.1f} z {float(newP[rows, 2].mean()) * 1000:+.1f}"
                    m["teeth"][key] = round(m["teeth"].get(key, 0.0) + mm, 2)
                    m["farthestToothMm"] = max(m["farthestToothMm"], m["teeth"][key])
        if not moved_any:
            break
    report["roomRounds"] = rounds
    report["roomMade"] = made
    return new_shapes


# A head may carry a sheet twice in one place (a triangle and its turned copy, so that it draws from both sides: on
# Donnie's rough head 929 of 11,411). A ray to the side then counts that sheet twice and a point behind it reads as
# outside the head. Where a fit says "oneSheet", triangles lying on the same three places are counted once.
ONE_SHEET = False
STEEP_RAYS = False


def one_sheet(P, tris):
    k = np.sort(np.round(P[tris] * 1e5).astype(np.int64).view([("x", np.int64), ("y", np.int64), ("z", np.int64)]).reshape(len(tris), 3), axis=1)
    k = k.view(np.int64).reshape(len(tris), 9)
    _, first = np.unique(k, axis=0, return_index=True)
    return tris[np.sort(first)]


def in_head(P, skin, pts):
    """Which of the points lie inside the head: a ray to each side crosses the skin an odd number of times (the
    mouth's own opening and the neck's are to the front and below, so neither ray leaves by them)."""
    if not len(pts):
        return np.zeros(0, bool)
    if ONE_SHEET:
        skin = one_sheet(P, skin)
    return odd_along(P, skin, pts, (1, 0, 0)) & odd_along(P, skin, pts, (-1, 0, 0))


_PLACES = np.array([[i, j, 4 - i - j] for i in range(5) for j in range(5 - i)], float) / 4.0
_PLACES = _PLACES[(_PLACES < 1).all(1)]                 # 12 places a triangle: its sides and its inside, not its corners


def wall_out(P, F, part, n_loop, within_m=0.012):
    """The hollow's wall by its triangles, not only its points: of the triangles that do not hang on the lip loop,
    which have a place (12 a triangle, on its sides and inside) outside the head's skin. A long triangle between two
    points that are inside can still cross a fold of the skin; the hollow shows its front to its inside only, so such a
    place is not drawn from outside, but it is through the skin all the same.
    Gives the wall's triangles (rows of P) and, for each, how many of its places are outside."""
    n = len(P)
    skin = F[~np.isin(part[F], (1, 2, 3, 4, 5)).any(1)]
    loop = np.arange(n - n_loop, n)
    is_bag = part == 5; is_bag[loop] = False
    wall = F[is_bag[F].all(1)]
    fan = np.stack([loop, np.roll(loop, -1), np.full(n_loop, n)], 1)
    Pm = np.concatenate([P, P[loop].mean(0)[None]])
    S = np.einsum("bk,tkc->tbc", _PLACES, P[wall]).reshape(-1, 3)
    sp = np.unique(skin); sp = sp[np.linalg.norm(P[sp] - P[loop].mean(0), axis=1) < 0.14]
    near = cKDTree(P[sp]).query(S)[0] < within_m          # only the places near the skin are read
    out = np.zeros(len(S), bool)
    if near.any():
        out[near] = ~in_head(Pm, np.concatenate([skin, fan]), S[near])
    return wall, out.reshape(len(wall), -1).sum(1)


def keep_in_head(newP, newF, new_part, new_shapes, names, fit, report, n_loop):
    """The hollow is authored once and the three heads are not one shape: where a point of the hollow lies outside a
    head's skin (past the mouth's corner, under the chin), at rest or in a face, it steps toward the hollow's middle
    until it is inside by a margin. At rest the step goes into its place; in a face, into the leading shape's delta."""
    tri_part = new_part[newF]
    skin = newF[~np.isin(tri_part, (1, 2, 3, 4, 5)).any(1)]
    bag = np.nonzero(new_part == 5)[0]
    bag = bag[bag < len(newP) - n_loop]                 # the loop's copies lie on the skin itself
    # the mouth's opening is shut for the count by a fan over the lip loop (its copies are the last rows), so that a
    # ray to the side cannot leave by a wide mouth's corner; the fan's middle is one more row, used here only
    loop = np.arange(len(newP) - n_loop, len(newP)); mid = len(newP)
    fan = np.stack([loop, np.roll(loop, -1), np.full(n_loop, mid)], 1)
    skin = np.concatenate([skin, fan])
    with_mid = lambda P: np.concatenate([P, P[loop].mean(0)[None]])
    made = {}
    step_m, margin_m, far = 0.0005, fit.get("headMarginMm", 1.5) * 0.001, 80
    for nm, f in sweep_faces(names, fit).items():
        ws = [(names.index(k), w) for k, w in f.items() if k in names and w > 0]
        if nm != "rest" and not ws:
            continue
        lead, lead_w = max(ws, key=lambda iw: iw[1] * float(np.abs(new_shapes[iw[0]]).max())) if ws else (None, 1.0)
        P = newP.copy()
        for i, w in ws:
            P = P + w * new_shapes[i]
        P = with_mid(P)
        off = bag[~in_head(P, skin, P[bag])]
        if not len(off):
            continue
        cen = P[bag].mean(0)
        d = cen - P[off]; dist = np.linalg.norm(d, axis=1); d /= dist[:, None]
        need = np.zeros(len(off)); left = np.ones(len(off), bool)
        for k in range(1, far + 1):
            ids = np.nonzero(left)[0]
            ok = in_head(P, skin, P[off[ids]] + d[ids] * (k * step_m))
            need[ids[ok]] = k * step_m + margin_m
            left[ids[ok]] = False
            if not left.any():
                break
        need[left] = far * step_m
        need = np.minimum(need, 0.9 * dist)
        move = np.zeros((len(newP), 3)); move[off] = d * need[:, None]
        if lead is None:
            newP += move
        else:
            new_shapes[lead] = new_shapes[lead] + move / lead_w
        made[nm] = {"into": "the hollow's place at rest" if lead is None else names[lead], "points": int(len(off)),
                    "farthestMm": round(float(need.max()) * 1000, 2), "notBroughtIn": int(left.sum())}
    # the same by the wall's triangles: a triangle with a place outside the skin steps in whole, a millimetre a try
    by_tri = {}
    for nm, f in sweep_faces(names, fit).items():
        ws = [(names.index(k), w) for k, w in f.items() if k in names and w > 0]
        if nm != "rest" and not ws:
            continue
        lead, lead_w = max(ws, key=lambda iw: iw[1] * float(np.abs(new_shapes[iw[0]]).max())) if ws else (None, 1.0)
        first = None; total = np.zeros((len(newP), 3)); left = 0
        for _try in range(int(fit.get("wallTries", 6)) + 1):
            P = newP.copy()
            for i, w in ws:
                P = P + w * new_shapes[i]
            wall, out = wall_out(P, newF, new_part, n_loop)
            left = int(out.sum())
            if first is None:
                first = left
            if not left or _try == int(fit.get("wallTries", 6)):
                break
            rows = np.unique(wall[out > 0])
            d = P[bag].mean(0) - P[rows]; dist = np.linalg.norm(d, axis=1, keepdims=True)
            move = np.zeros((len(newP), 3)); move[rows] = d / np.maximum(dist, 1e-9) * np.minimum(0.001, 0.5 * dist)
            total += move
            if lead is None:
                newP += move
            else:
                new_shapes[lead] = new_shapes[lead] + move / lead_w
        if first:
            by_tri[nm] = {"into": "the hollow's place at rest" if lead is None else names[lead], "placesOutBefore": first, "placesOutAfter": left,
                          "points": int((np.abs(total).max(1) > 0).sum()), "farthestMm": round(float(np.linalg.norm(total, axis=1).max()) * 1000, 2)}
    report["hollowsWallKeptInTheHeadByItsTriangles"] = by_tri
    report["hollowKeptInTheHead"] = made
    return new_shapes


def gum_in_by_triangles(newP, newF, new_part, new_shapes, names, fit, report):
    """make_room counts the piece's POINTS, and only those that lie between the hollow and the skin. A gum's triangle can
    stand before a hollow of the skin (the fold under the lower lip) where none of its corners does (Vince, film, the game's
    laugh: 8 places on the lower gum 0.52 mm before the chin's skin, drawn as 831 px on the chin). This pass takes seven
    places on each triangle of the gum (_PART 4) in every face of the sweep; a place is out when it lies in the flesh, or when
    no skin stands before it along +z and the skin lies behind it by under `gumBeforeSkinWithinMm` (3). A triangle with a place
    out steps whole toward the hollow's middle, half a millimetre a try and `gumTries` (8) tries at most; the step goes into
    the face's leading shape (at rest into the place). The skin and the teeth are not moved.
    OFF unless a fit sets `gumByTriangles`."""
    soft_all = newF[np.isin(new_part[newF[:, 0]], (0, 5))]
    skin = newF[new_part[newF[:, 0]] == 0]
    T = newF[(new_part[newF] == 4).all(1)]
    BW = np.array([[1, 1, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4]], float); BW /= BW.sum(1)[:, None]
    within = float(fit.get("gumBeforeSkinWithinMm", 3.0)) * 0.001; tries = int(fit.get("gumTries", 8))
    def places_out(P):
        Q = (BW[None, :, :, None] * P[T][:, None, :, :]).sum(2).reshape(-1, 3)
        Pq = np.concatenate([P, Q]); idx = np.arange(len(P), len(Pq))
        out = flesh_mask(Pq, soft_all, Pq[idx])
        a, b, c = P[skin[:, 0]], P[skin[:, 1]], P[skin[:, 2]]
        area = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1]); ok = np.abs(area) > 1e-14
        lo, hi = Q.min(0) - 0.002, Q.max(0) + 0.002                      # only the skin near the gum is gone through
        near = ok & (np.maximum.reduce([a[:, 0], b[:, 0], c[:, 0]]) > lo[0]) & (np.minimum.reduce([a[:, 0], b[:, 0], c[:, 0]]) < hi[0]) \
                  & (np.maximum.reduce([a[:, 1], b[:, 1], c[:, 1]]) > lo[1]) & (np.minimum.reduce([a[:, 1], b[:, 1], c[:, 1]]) < hi[1])
        a, b, c, area = a[near], b[near], c[near], area[near]
        for j, p in enumerate(Q):
            if out[j]:
                continue
            w0 = ((b[:, 0] - p[0]) * (c[:, 1] - p[1]) - (c[:, 0] - p[0]) * (b[:, 1] - p[1])) / area
            w1 = ((c[:, 0] - p[0]) * (a[:, 1] - p[1]) - (a[:, 0] - p[0]) * (c[:, 1] - p[1])) / area; w2 = 1 - w0 - w1
            m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
            if m.any():
                z = w0[m] * a[m, 2] + w1[m] * b[m, 2] + w2[m] * c[m, 2]
                out[j] = (not (z > p[2]).any()) and bool(((z < p[2]) & (z > p[2] - within)).any())
        return out.reshape(len(T), len(BW)).any(1), int(out.sum())
    made = {}
    for nm, f in sweep_faces(names, fit).items():
        ws = [(names.index(k), w) for k, w in f.items() if k in names and w > 0]
        if nm != "rest" and not ws:
            continue
        lead, lead_w = max(ws, key=lambda iw: iw[1] * float(np.abs(new_shapes[iw[0]]).max())) if ws else (None, 1.0)
        first = None; left = 0; total = np.zeros((len(newP), 3))
        for _try in range(tries + 1):
            P = newP.copy()
            for i, w in ws:
                P = P + w * new_shapes[i]
            tri_out, left = places_out(P)
            if first is None:
                first = left
            if not left or _try == tries:
                break
            rows = np.unique(T[tri_out])
            d = P[new_part == 5].mean(0) - P[rows]; dist = np.linalg.norm(d, axis=1, keepdims=True)
            move = np.zeros((len(newP), 3)); move[rows] = d / np.maximum(dist, 1e-9) * np.minimum(0.0005, 0.5 * dist)
            total += move
            if lead is None:
                newP += move
            else:
                new_shapes[lead] = new_shapes[lead] + move / lead_w
        if first:
            made[nm] = {"into": "the piece's place at rest" if lead is None else names[lead], "placesOutBefore": first, "placesOutAfter": left,
                        "points": int((np.abs(total).max(1) > 0).sum()), "farthestMm": round(float(np.linalg.norm(total, axis=1).max()) * 1000, 2)}
    report["gumKeptBehindTheSkinByItsTriangles"] = made
    return new_shapes


def tuck_seen_outside(newP, newF, new_part, new_shapes, names, fit, report, n_loop):
    """Where a head's skin crumples at a mouth corner, a triangle of the hollow hung on the lip loop can show past the
    lips' outline. This pass draws every face of the sweep from the four proof views (the reader of look.py, the mouth's
    neighbourhood only) and, where a triangle of the piece is met outside the loop's outline, steps its own points
    (never the loop's) toward the hollow's middle, a millimetre a try and `tuckTries` tries at most; a try that does
    not lessen the count is taken back. The step goes into the face's leading shape.
    OFF unless a fit sets `tuckSeenOutside`. MEASURED on Sal's 3b23e53a, Dec 6 2026: viseme_aa 154 px to 125 on film
    and 2 to 3 points of gum and tooth brought 0.12 to 0.58 mm into the flesh in 3 to 4 faces; it does not reach 0
    where the head's own skin folds over its edge."""
    import look as L
    from matplotlib.path import Path
    if "seat" in fit:
        L.DIST = fit["seat"]["distanceM"]; L.VIEWS["seat"] = (fit["seat"]["yawDegrees"], fit["seat"]["upM"], 3.0)
    loop = np.arange(len(newP) - n_loop, len(newP)); is_loop = np.zeros(len(newP), bool); is_loop[loop] = True
    near = np.linalg.norm(newP - newP[loop].mean(0), axis=1) < 0.065
    F = newF[near[newF].any(1)]
    tri_part = new_part[F].max(1)
    bag = np.nonzero(new_part == 5)[0]; bag = bag[bag < len(newP) - n_loop]
    step_m, tries = fit.get("tuckStepMm", 1.0) * 0.001, int(fit.get("tuckTries", 3))
    loop_moves = [float(np.abs(sh[loop]).max()) for sh in new_shapes]
    from scipy.spatial import cKDTree
    by_loop = cKDTree(newP[loop]).query(newP)[0] < fit.get("tuckWithinMm", 12.0) * 0.001   # the hollow's first rings
    rim = (tri_part == 5) & by_loop[F].any(1)

    def seen_outside(Q):
        """Pixels of the piece met outside the loop's outline in the four views, and the piece's points that own them.
        Only the triangles that can matter are drawn: the hollow's first rings with a corner outside the outline, and
        whatever lies over the same pixels (teeth and gums through the lips are bar 4's, counted by sweep.py)."""
        bad = set(); px = 0
        for view in ("front", "seat", "left34", "right34"):
            _, _, _, (sx, sy, zc, mm) = L.raster(Q, F[:0], Q[loop].mean(0), view)
            path = Path(np.stack([sx[loop], sy[loop]], -1))
            pin = path.contains_points(np.stack([sx, sy], -1))
            cand = rim & (~pin[F]).any(1)
            if not cand.any():
                continue
            cx, cy = sx[F[cand]], sy[F[cand]]
            x0, x1, y0, y1 = cx.min() - 1, cx.max() + 1, cy.min() - 1, cy.max() + 1
            fx, fy = sx[F], sy[F]
            sel = (fx.max(1) >= x0) & (fx.min(1) <= x1) & (fy.max(1) >= y0) & (fy.min(1) <= y1)
            Fs = F[sel]; own = cand[sel]
            ids, depth, front, _ = L.raster(Q, Fs, Q[loop].mean(0), view)
            H, W = ids.shape
            ys, xs = np.nonzero((ids >= 0) & front)
            if not len(ys):
                continue
            hit = own[ids[ys, xs]]                       # only the triangles whose every cover was drawn
            ys, xs = ys[hit], xs[hit]
            if not len(ys):
                continue
            out = ~path.contains_points(np.stack([xs + 0.5, ys + 0.5], -1))
            px += int(out.sum())
            for t in np.unique(ids[ys[out], xs[out]]):
                bad.update(int(v) for v in Fs[t] if not is_loop[v])
        return px, bad

    made = {}
    for nm, f in sweep_faces(names, fit).items():
        ws = [(names.index(k), w) for k, w in f.items() if k in names and w > 0]
        if nm != "rest" and (not ws or max(w * loop_moves[i] for i, w in ws) < 0.0003):
            continue                                     # a face that leaves the lips where they rest is read as rest
        lead, lead_w = max(ws, key=lambda iw: iw[1] * float(np.abs(new_shapes[iw[0]]).max())) if ws else (None, 1.0)
        P = newP.copy()
        for i, w in ws:
            P = P + w * new_shapes[i]
        move = np.zeros((len(newP), 3)); kept = move.copy(); first = None; left = 0; stalled = False
        for k in range(tries + 1):
            px, bad = seen_outside(P + move)
            if first is None:
                first = px
            stalled = bool(k and px >= left)
            if stalled:                                  # a step that did not help is taken back
                move = kept; px = left
            left = px; kept = move.copy()
            if not px or k == tries:
                break
            if not bad or stalled:
                break
            rows = np.array(sorted(bad))
            Q = P + move
            d = Q[bag].mean(0) - Q[rows]; n = np.linalg.norm(d, axis=1, keepdims=True)
            move[rows] += d / np.maximum(n, 1e-9) * np.minimum(step_m, 0.5 * n)
        if os.environ.get("MOUTH_TALK"):
            print("tuck", nm, first, left, k, file=sys.stderr, flush=True)
        if first:
            if lead is None:
                newP += move
            else:
                new_shapes[lead] = new_shapes[lead] + move / lead_w
            made[nm] = {"into": "the piece's place at rest" if lead is None else names[lead], "pixelsBefore": first, "pixelsAfter": left,
                        "points": int((np.abs(move).max(1) > 0).sum()), "farthestMm": round(float(np.linalg.norm(move, axis=1).max()) * 1000, 2)}
    report["tuckedInsideTheLipsOutline"] = made
    return new_shapes
