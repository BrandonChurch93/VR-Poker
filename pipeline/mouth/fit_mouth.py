# Fits the one inside of the mouth (pipeline/mouth/make_piece.py) to a man's head file and puts it in the place of
# the head's own teeth, tongue, gums and inside. Reads a .glb, writes a .glb; numpy, scipy and Pillow, no Blender.
#
#   python3 pipeline/mouth/fit_mouth.py --man sal --tier film --in <head.glb> --out <head.glb> [--report <json>]
#
# What it does, in order:
#   1. takes out every triangle of the head's draw that has a point of part 1..5 (teeth, tongue, gums, inside);
#   2. finds the open edge that this leaves round the mouth (the lip loop);
#   3. reads how the jaw moves in every shape from the skin of the chin (the heads have no jaw bone);
#   4. sizes and places the piece by pipeline/mouth/fit/<man>.json, gives every point its step in every shape
#      (lower row, tongue and floor ride the jaw; upper row and roof stay; the tongue's own shapes on top);
#   5. sews the hollow's first ring to the lip loop, point for point, so the mouth is shut all round;
#   6. writes the file with the same names, the same material and the same number of draws.
import sys, os, json, io, argparse, math
import numpy as np
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import glbio  # noqa: E402
from flesh import odd_along, make_room, keep_in_head, tuck_seen_outside  # noqa: E402
import flesh as _flesh  # noqa: E402

MOUTH_PARTS = (1, 2, 3, 4, 5)


def srgb_to_linear(c):
    c = np.asarray(c, float) / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def kabsch(A, B, w=None):
    w = np.ones(len(A)) if w is None else w
    ca = (A * w[:, None]).sum(0) / w.sum(); cb = (B * w[:, None]).sum(0) / w.sum()
    H = ((A - ca) * w[:, None]).T @ (B - cb)
    U, S, Vt = np.linalg.svd(H)
    d = np.sign(np.linalg.det(Vt.T @ U.T))
    R = Vt.T @ np.diag([1, 1, d]) @ U.T
    return R, cb - R @ ca


def vertex_normals(P, F):
    n = np.zeros_like(P)
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    for k in range(3):
        np.add.at(n, F[:, k], fn)
    l = np.linalg.norm(n, axis=1, keepdims=True)
    return n / np.where(l > 1e-20, l, 1)


def weld_ids(P):
    key = np.round(P * 1e6).astype(np.int64)
    _, inv = np.unique(key, axis=0, return_inverse=True)
    return inv.reshape(-1)


def pick_texel(g, bin_, mat, uv, moved=True, window=0.06, palest=False):
    """The one texel the whole piece is painted over. The game bends the light by the head's
    normal picture too, and where every point of a piece has the same uv the bend's direction
    is noise (the uv's slope across a pixel is 0 over 0): a texel whose normal is not flat
    makes the teeth speckle. So: near the hint, among texels as pale and as even as the
    hint's, the one whose normal picture is flattest."""
    from PIL import Image
    from scipy import ndimage

    def pic(i):
        return np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, bin_, g["textures"][i]["source"]))).convert("RGB")).astype(float)
    al = pic(mat["pbrMetallicRoughness"]["baseColorTexture"]["index"])
    H, W = al.shape[:2]
    at = lambda a, u, v: a[min(a.shape[0] - 1, int(v * a.shape[0])), min(a.shape[1] - 1, int(u * a.shape[1]))]
    px = at(al, uv[0], uv[1])
    out = {"hint": [round(float(x), 4) for x in uv], "hintSrgb": [int(x) for x in px]}
    if palest:
        # anywhere in the picture: even over 9 texels, the normal flat, and of those the palest
        spread = ndimage.maximum_filter(al, size=(9, 9, 1)) - ndimage.minimum_filter(al, size=(9, 9, 1))
        ok = spread.max(-1) <= 6
        if "normalTexture" in mat:
            nm = pic(mat["normalTexture"]["index"])
            bend = ndimage.maximum_filter(np.hypot(nm[..., 0] - 128, nm[..., 1] - 128) / 127.0, size=5)
            ys, xs = np.nonzero(ok)
            b = bend[np.minimum(nm.shape[0] - 1, ys * nm.shape[0] // H), np.minimum(nm.shape[1] - 1, xs * nm.shape[1] // W)]
            ok[ys[b > 0.08], xs[b > 0.08]] = False
        ok[:6] = ok[-6:] = False; ok[:, :6] = ok[:, -6:] = False
        if ok.any():
            pale = np.where(ok, al.min(-1), -1.0)
            y, x = np.unravel_index(int(pale.argmax()), pale.shape)
            uv = np.array([(x + 0.5) / W, (y + 0.5) / H]); px = al[y, x]
            out["palestEvenTexel"] = True
    elif moved and "normalTexture" in mat:
        nm = pic(mat["normalTexture"]["index"])
        bend = np.hypot(nm[..., 0] - 128, nm[..., 1] - 128) / 127.0
        bend = ndimage.maximum_filter(bend, size=5)                      # the worst within 2 texels
        even = ndimage.maximum_filter(np.abs(al - px).max(-1), size=9)   # albedo's distance from the hint's, worst within 4 texels
        out["hintNormalBend"] = round(float(at(bend, uv[0], uv[1])), 3)
        best = None
        n = 49
        for dv in np.linspace(-window, window, n):
            for du in np.linspace(-window, window, n):
                u, v = uv[0] + du, uv[1] + dv
                if not (0.002 < u < 0.998 and 0.002 < v < 0.998):
                    continue
                if at(even, u, v) > 6:
                    continue
                key = (round(float(at(bend, u, v)), 2), du * du + dv * dv)
                if best is None or key < best[0]:
                    best = (key, u, v)
        if best is not None:
            uv = np.array([best[1], best[2]])
            px = at(al, uv[0], uv[1])
            out["normalBend"] = round(float(at(bend, uv[0], uv[1])), 3)
    texel = srgb_to_linear([int(x) for x in px])
    out.update({"uv": [round(float(x), 4) for x in uv], "srgb": [int(x) for x in px], "linear": [round(float(x), 4) for x in texel]})
    return uv, texel, out



def split_and_loop(P, F, part, also=None):
    """What stays, what goes, and the open edge the skin is left with round the mouth (point rows in order, running
    as the skin's own triangles run). Small shells of part 0 that hang on the old inside go with it."""
    import scipy.sparse as sp, scipy.sparse.csgraph as cg
    w = weld_ids(P); n = int(w.max()) + 1
    mouth = np.isin(part[F], MOUTH_PARTS).any(1)
    if also is not None:
        mouth |= also
    rest = F[~mouth]; wf = w[rest]
    G = sp.coo_matrix((np.ones(len(wf) * 3), (np.concatenate([wf[:, 0], wf[:, 1], wf[:, 2]]), np.concatenate([wf[:, 1], wf[:, 2], wf[:, 0]]))), shape=(n, n))
    _, lab = cg.connected_components(G, directed=False)
    tri_lab = lab[wf[:, 0]]
    main = np.bincount(tri_lab).argmax()
    mouth_w = np.zeros(n, bool); mouth_w[w[F[mouth]].reshape(-1)] = True
    hangs = np.zeros(len(rest), bool)
    shells = []
    for c in np.unique(tri_lab):
        if c == main:
            continue
        sel = tri_lab == c
        if mouth_w[wf[sel]].any() and (part[rest[sel]] == 0).all():
            hangs |= sel; shells.append(int(sel.sum()))
    kept = rest[~hangs]
    removed = np.concatenate([F[mouth], rest[hangs]])
    gone_w = np.zeros(n, bool); gone_w[w[removed].reshape(-1)] = True
    mainF = rest[tri_lab == main]
    e = np.concatenate([mainF[:, [0, 1]], mainF[:, [1, 2]], mainF[:, [2, 0]]]); we = w[e]
    und = np.sort(we, axis=1); keys = und[:, 0] * n + und[:, 1]
    uniq, cnt = np.unique(keys, return_counts=True)
    once = set(uniq[cnt == 1].tolist())
    nxt, row = {}, {}
    for (ra, rb), k, (wa, wb) in zip(e, keys, we):
        if k in once and wa != wb:
            nxt.setdefault(int(wa), []).append(int(wb)); row.setdefault(int(wa), int(ra)); row.setdefault(int(wb), int(rb))
    loops, seen = [], set()
    for start in list(nxt):
        if start in seen:
            continue
        loop, cur = [], start
        while cur in nxt and cur not in seen:
            seen.add(cur); loop.append(cur)
            free = [x for x in nxt[cur] if x not in seen]
            cur = free[0] if free else nxt[cur][0]
        loops.append((loop, cur == start, int(gone_w[loop].sum())))
    loops.sort(key=lambda L: -L[2])
    loop, closed, shared = loops[0]
    info = {"shellsOfSkinThatHungOnTheOldInside": shells, "openEdgesOfTheSkin": len(loops), "loopPointsSharedWithTheOldInside": shared}
    return kept, removed, [row[x] for x in loop], closed, info


def loop_turns(Q):
    """A place round the mouth for every loop point: 0 the man's left corner, 0.25 top middle, 0.5 right corner, 0.75 bottom."""
    n = len(Q)
    iL = int(np.argmax(Q[:, 0])); iR = int(np.argmin(Q[:, 0]))
    def path(a, b):
        out = [a]
        while out[-1] != b:
            out.append((out[-1] + 1) % n)
        return out
    p1, p2 = path(iL, iR), path(iR, iL)
    up_first = Q[p1, 1].mean() > Q[p2, 1].mean()
    turn = np.zeros(n)
    def fill(p, t0):
        seg = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q[p], axis=0), axis=1))])
        seg = seg / max(seg[-1], 1e-12)
        for i, s in zip(p[:-1], seg[:-1]):
            turn[i] = t0 + 0.5 * s
    if up_first:
        fill(p1, 0.0); fill(p2, 0.5)
        order = p1[:-1] + p2[:-1]        # runs with rising turn
        rising = True
    else:
        fill(p2[::-1], 0.0); fill(p1[::-1], 0.5)
        order = p2[::-1][:-1] + p1[::-1][:-1]
        rising = False
    return turn, rising


def close_rest_lips(P, kept, skin_rows, loop_rows, turn, fit, report):
    """At rest the lips must leave no slit for the row behind to show through (B1383 (2) (iii)). The skin alone is
    drawn level from the front (look.py's own drawing, 24 times the seat's picture); column by column the slit's
    upper and lower edge are read; where they stand apart by less than `closeRestLipsUnderMm`, each lip's skin about
    its edge goes half the way and `overlap` more, falling to nothing `reach` away from the edge. No shape's
    delta is touched. The skin is the head's builder's: every move is counted here and named to him."""
    from scipy.spatial import cKDTree
    import look
    lim = fit.get("closeRestLipsUnderMm", 2.5) * 0.001; over = 0.0003; reach = 0.004
    most = fit.get("closeRestLipsMostMm", 1.0) * 0.001
    Q = P[loop_rows].astype(float); centre = Q.mean(0)
    look.VIEWS["close"] = (0.0, 0.0, 24.0)
    P0 = P.copy(); passes = []
    for _ in range(8):
        before = P.copy()
        one = _close_once(P, kept, skin_rows, Q, centre, turn, lim, over, reach, look)
        # no point of the head's skin leaves its place by more than `closeRestLipsMostMm` (B1400 (4): 1.0 mm)
        P[:, 1] = np.clip(P[:, 1], P0[:, 1] - most, P0[:, 1] + most)
        passes.append(one)
        if one["columnsWithASlit"] == 0 or one["skinPointsMoved"] == 0 or np.abs(P - before).max() < 1e-7:
            break
    mv = np.linalg.norm(P.astype(float) - P0.astype(float), axis=1)
    # which of the moved points the eye can meet at rest: the four proof views of look.py on the skin alone
    seen = np.zeros(len(P), bool)
    for view in ("front", "seat", "left34", "right34"):
        ids, _, front, _ = look.raster(P.astype(float), kept.astype(np.int64), centre, view)
        seen[np.unique(kept[np.unique(ids[(ids >= 0) & front])])] = True
    report["restLipsClosed"] = {"passes": passes, "skinPointsMoved": int((mv > 1e-7).sum()), "largestMoveMm": round(float(mv.max()) * 1000, 3),
                                "mostAllowedMm": round(most * 1000, 3), "movedOverOneMillimetre": int((mv > 0.0010005).sum()),
                                "movedOverOneMillimetreAndSeenAtRestInTheFourViews": int(((mv > 0.0010005) & seen).sum()),
                                "largestMoveOfAPointSeenAtRestMm": round(float(mv[seen].max()) * 1000, 3) if seen.any() else 0.0,
                                "largestMoveOfAPointNotSeenAtRestMm": round(float(mv[~seen].max()) * 1000, 3) if (~seen).any() else 0.0,
                                "movedOverHalfAMillimetre": int((mv > 0.0005).sum()), "columnsWithASlitLeft": passes[-1]["columnsWithASlit"] if passes[-1]["skinPointsMoved"] == 0 else None}


def _close_once(P, kept, skin_rows, Q, centre, turn, lim, over, reach, look):
    from scipy.spatial import cKDTree
    ids, depth, front, (sx, sy, zc, mm) = look.raster(P.astype(float), kept.astype(np.int64), centre, "close", half_mm=(50, 14))
    H, W = ids.shape
    x_of = lambda c: centre[0] + (c + 0.5 - W / 2) / (mm * 1000); y_of = lambda r: centre[1] - (r - H / 2) / (mm * 1000)
    cols = np.arange(W); xs = x_of(cols)
    yu = np.full(W, np.nan); yl = np.full(W, np.nan)
    inside = (xs > Q[:, 0].min() + 0.002) & (xs < Q[:, 0].max() - 0.002)
    for c in cols[inside]:
        e = np.nonzero(ids[:, c] < 0)[0]
        if len(e) and e.min() > 0 and e.max() < H - 1:      # an empty run with skin over and under it
            yu[c] = y_of(e.min()); yl[c] = y_of(e.max() + 1)
    gap = yu - yl
    has = np.isfinite(gap)
    out = {"read": "the skin alone, level from the front, %.1f px a millimetre" % mm, "columnsRead": int(inside.sum()), "columnsWithASlit": int(has.sum()),
           "slitMm": {"median": round(float(np.median(gap[has])) * 1000, 2) if has.any() else 0.0, "largest": round(float(gap[has].max()) * 1000, 2) if has.any() else 0.0},
           "skinPointsMoved": 0, "largestMoveMm": 0.0}
    if has.any():
        S = P[skin_rows].astype(float)
        d, j = cKDTree(Q).query(S)
        near = d < 0.02
        want = np.where(has & (gap < lim), gap / 2 + over, 0.0)
        # a column with no slit takes its edges from the nearest column that has one, and no move of its own
        hx = xs[has]
        w = np.interp(S[:, 0], xs, want); eu = np.interp(S[:, 0], hx, yu[has]); el = np.interp(S[:, 0], hx, yl[has])
        fu = np.clip(1 - np.abs(S[:, 1] - eu) / reach, 0, 1) ** 2; fl = np.clip(1 - np.abs(el - S[:, 1]) / reach, 0, 1) ** 2
        # which lip a point of skin belongs to: over or under the slit's own middle (the loop lies deep inside and
        # its halves do not tell the lips apart where one lip hangs behind the other)
        is_up = near & (S[:, 1] >= (eu + el) / 2); is_lo = near & ~is_up
        step = np.zeros(len(S))
        step[is_up] = -(w * fu)[is_up]; step[is_lo] = (w * fl)[is_lo]
        hit = np.abs(step) > 1e-7
        P[skin_rows[hit], 1] = P[skin_rows[hit], 1] + step[hit].astype(P.dtype)
        out["skinPointsMoved"] = int(hit.sum()); out["largestMoveMm"] = round(float(np.abs(step).max()) * 1000, 3)
    return out


def jaw_model(P, skin_rows, shapes, names, report):
    """How the jaw moves: one turn and step for jawOpen from the skin that rides it, and each other shape's share of it."""
    D = shapes[names.index("jawOpen")][skin_rows]
    mag = np.linalg.norm(D, axis=1)
    top = np.percentile(mag, 99.0)
    J = mag > 0.6 * top
    R, t = kabsch(P[skin_rows][J], P[skin_rows][J] + D[J])
    res = (P[skin_rows][J] @ R.T + t) - (P[skin_rows][J] + D[J])
    ang = math.degrees(math.acos(max(-1, min(1, (np.trace(R) - 1) / 2))))
    C = (mag > 0.85 * top) & (mag <= top)   # the chin's point
    dC = D[C]
    share, slide = {}, {}
    for i, nm in enumerate(names):
        if nm == "jawOpen":
            share[nm] = 1.0; continue
        Ds = shapes[i][skin_rows][C]
        if np.abs(Ds).max() < 1e-5:
            continue
        if nm in ("jawForward", "jawLeft", "jawRight"):
            slide[nm] = Ds.mean(0).tolist(); continue
        a = float((Ds * dC).sum() / (dC * dC).sum())
        left = float(np.linalg.norm(Ds - a * dC) / max(np.linalg.norm(Ds), 1e-12))
        if nm.startswith("viseme_") and abs(a) > 0.02:
            share[nm] = a
        report.setdefault("jawSharesSeen", {})[nm] = [round(a, 4), round(left, 3)]
    report["jaw"] = {"pointsRiding": int(J.sum()), "turnDegreesAtJawOpen1": round(ang, 2), "fitRmsMm": round(float(np.sqrt((res ** 2).sum(1).mean())) * 1000, 3),
                     "chinStepMm": [round(float(x) * 1000, 2) for x in dC.mean(0)], "share": {k: round(v, 4) for k, v in share.items()}, "slide": slide}
    return R, t, share, slide


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--man", required=True); ap.add_argument("--tier", required=True)
    ap.add_argument("--in", dest="src", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--piece", default=None); ap.add_argument("--fit", default=None); ap.add_argument("--report", default=None); ap.add_argument("--from", dest="from_commit", default=None)
    a = ap.parse_args()
    fit = json.load(open(a.fit or os.path.join(HERE, "fit", f"{a.man}.json")))
    fit = {**fit, **fit.get(a.tier, {})}
    _flesh.ONE_SHEET = bool(fit.get("oneSheet"))
    _flesh.STEEP_RAYS = bool(fit.get("steepRays"))
    piece = np.load(a.piece or os.path.join(HERE, "built", f"piece.{a.tier}.npz"))
    import hashlib
    report = {"man": a.man, "tier": a.tier, "in": os.path.basename(a.src), "inSha256": hashlib.sha256(open(a.src, "rb").read()).hexdigest(),
              "inFromCommit": a.from_commit}

    g, bin_ = glbio.load(a.src)
    draw = glbio.read_draw(g, bin_, fit.get("headNode", "head"))
    A = draw["attrs"]; P = A["POSITION"]; F = draw["idx"]; names = draw["names"]; shapes = draw["targets"]
    had_part = "_PART" in A
    if not had_part:   # a head that marks no parts gets the mark (0 skin) so that the piece can carry 1..5
        A["_PART"] = np.zeros((len(P), 1))
    part = np.round(A["_PART"][:, 0]).astype(int)
    # a head whose shapes carry steps of the normals too (Donnie's rough, 900b8e93 on): the kept points keep theirs,
    # the lip loop's copies take their loop point's, the piece's own points have none (their normals do not turn)
    assert draw["targetKeys"] in (["POSITION"], [], ["NORMAL", "POSITION"]), draw["targetKeys"]
    shape_normals = draw["targetNormals"] if "NORMAL" in draw["targetKeys"] else None
    rw = glbio.Rewriter(g, bin_)

    # 0. a head whose old inside is not marked by _PART: its lining is the named rows of triangles inside the
    #    mouth's box, and its teeth, tongue and gums are draws of their own, which go
    lining = np.zeros(len(F), bool)
    if "liningRows" in fit:
        for lo, hi in fit["liningRows"]:
            lining[lo:hi] = True
        box = np.array(fit["mouthBoxMm"], float); cen = P[F].mean(1) * 1000
        lining &= (cen >= box[:3]).all(1) & (cen <= box[3:]).all(1)
        report["liningByRows"] = {"rows": fit["liningRows"], "boxMm": fit["mouthBoxMm"], "triangles": int(lining.sum())}
    draws_out = glbio.drop_nodes(g, rw, fit.get("dropNodes", []))
    if draws_out:
        report["drawsTakenOut"] = draws_out

    # 1. out with the old inside
    kept, removed, loop_rows, closed, info = split_and_loop(P, F, part, lining)
    tp = part[F].max(1)
    report["before"] = {"triangles": int(len(F)), "points": int(len(P)), "trianglesTakenOut": int(len(removed)),
                        "byPart": {str(p): int((tp == p).sum()) for p in MOUTH_PARTS}}
    # 2. the lip loop
    report["lipLoop"] = {"points": len(loop_rows), "closed": bool(closed), **info}
    assert closed, "the lip loop is not closed"
    Q = P[loop_rows]
    turn, rising = loop_turns(Q)
    report["lipLoop"]["boxMm"] = [[round(float(x) * 1000, 1) for x in Q.min(0)], [round(float(x) * 1000, 1) for x in Q.max(0)]]

    used = np.zeros(len(P), bool); used[kept.reshape(-1)] = True
    skin_rows = np.nonzero(used & (part == 0))[0]
    P_before_closing = P.copy()
    if fit.get("closeRestLips", True):
        close_rest_lips(P, kept, skin_rows, np.array(loop_rows), turn, fit, report)
        Q = P[loop_rows]
    # 3. the jaw
    R, t, share, slide = jaw_model(P, skin_rows, shapes, names, report)
    # 3b. the closing of the rest lips is given back as the jaw opens: at jawOpen `giveBackClosingAtJawOpen` and
    # above, the lips stand where the head's builder left them (his smile's lip gap is a bar of the faces' tests and
    # his pair passes it by 0.03 mm; a rest closing left in at the smile fails it). Only jawOpen's delta is touched
    # and only on the points the closing moved; past that weight the lips open further by the same slope.
    give = fit.get("giveBackClosingAtJawOpen")
    if give and fit.get("closeRestLips", True):
        d = P.astype(float) - P_before_closing.astype(float)
        rows = np.nonzero(np.abs(d).max(1) > 1e-7)[0]
        ja = names.index("jawOpen")
        shapes[ja] = np.array(shapes[ja], dtype=float)
        shapes[ja][rows] -= d[rows] / float(give)
        report["restLipsClosed"]["givenBackAtJawOpen"] = float(give)
        report["restLipsClosed"]["jawOpenDeltaRowsTouched"] = int(len(rows))
        report["restLipsClosed"]["largestAddedOpeningAtJawOpen0749Mm"] = round(float(np.abs(d).max()) * (0.749 / float(give) - 1) * 1000, 3)

    # 4. the piece in the head's space
    s = fit["scale"]; O = np.array(fit["origin"], float); pitch = math.radians(fit.get("pitchDegrees", 0.0))
    Rp = np.array([[1, 0, 0], [0, math.cos(pitch), -math.sin(pitch)], [0, math.sin(pitch), math.cos(pitch)]])
    lower = np.array(fit.get("lowerShiftMm", [0, 0, 0]), float)
    V = piece["v"].astype(float).copy()
    pj = piece["jaw"].astype(float); pp = piece["part"].astype(int); ring = piece["ring"].astype(int); pturn = piece["turn"].astype(float)
    rides = np.isin(pp, (2, 3)) | ((pp == 4) & (pj > 0.5))
    V[rides] += lower
    upper_rows = (pp == 1) | ((pp == 4) & (pj <= 0.5))      # the upper row and its gum: `upperShiftMm`, the piece's own millimetres
    if "upperShiftMm" in fit:                                # a fit without the knob is left byte for byte as it was
        V[upper_rows] += np.array(fit["upperShiftMm"], float)
    # A body whose neck runs up inside the head (neck_front.py reads where) is drawn there, lit, behind the teeth of
    # the open mouth, unless the hollow closes in front of it. `neck.frontMm` is the neck's front in the head's frame
    # at steps to the side ([|x|, z] in mm). The arches are first drawn in a little from `archFrom` (the piece's own
    # z) by `archScale`, all parts alike but the tongue, which has `tongueScale`; then the tongue and the hollow behind the line `marginMm + bandMm` in front
    # of the neck are pressed into that band, so that the hollow's back wall stands `marginMm` in front of the neck
    # from side to side. Teeth and gums are not pressed: the fit's report says how near the neck they stand.
    neck = fit.get("neck")
    if neck:
        z0 = float(neck.get("archFrom", -10.0)); k = float(neck.get("archScale", 1.0))
        behind = V[:, 2] < z0
        kk = np.where(pp == 3, float(neck.get("tongueScale", k)), k)      # the tongue may be drawn in further: its root stands clear of the wall
        V[behind, 2] = z0 + (V[behind, 2] - z0) * kk[behind]
        fr = np.array(neck["frontMm"], float)
        x_mm = np.abs(O[0] * 1000.0 + s * V[:, 0])
        wall = (np.interp(x_mm, fr[:, 0], fr[:, 1]) + float(neck.get("marginMm", 3.0)) - O[2] * 1000.0) / s
        start = wall + float(neck.get("bandMm", 6.0)) / s
        soft_parts = np.isin(pp, (3, 5))
        deepest = float(V[soft_parts, 2].min())
        press = soft_parts & (V[:, 2] < start)
        V[press, 2] = wall[press] + (V[press, 2] - deepest) * (start[press] - wall[press]) / np.maximum(start[press] - deepest, 1e-9)
        hard_parts = np.isin(pp, (1, 2, 4))
        report["neck"] = {"archFrom": z0, "archScale": k, "pressedPoints": int(press.sum()),
                          "hollowBackMm": round(float(O[2] * 1000.0 + s * V[pp == 5, 2].min()), 2),
                          "nearestToothOrGumToNeckMm": round(float((s * (V[hard_parts, 2] - wall[hard_parts])).min() + float(neck.get("marginMm", 3.0))), 2)}
    to_head = lambda v: O + (v @ Rp.T) * (s * 0.001)
    X = to_head(V)
    m = int(piece["columns"])
    n_new = len(X)
    dX = np.zeros((len(names), n_new, 3))
    jaw_step = (X @ R.T + t) - X
    tongue_by_shape = json.load(open(os.path.join(os.path.dirname(a.piece) if a.piece else os.path.join(HERE, "built"), "piece.json")))["tongueByShape"]
    # the lower lip's middle: where it goes beyond the jaw in a shape, the lower row, the tongue and the floor go a share of the way
    lower_mid = np.array(loop_rows)[(turn > 0.66) & (turn < 0.84)]
    lip_follow = fit.get("lowerFollowsLip", 0.0)
    lip_mid_rest = P[lower_mid].mean(0)
    jaw_at_lip = (lip_mid_rest @ R.T + t) - lip_mid_rest
    beyond = {}
    for i, nm in enumerate(names):
        if lip_follow > 0 and not nm.startswith("jaw"):
            ex = shapes[i][lower_mid].mean(0) - share.get(nm, 0.0) * jaw_at_lip
            if np.linalg.norm(ex) > 2e-4:
                step = np.array([0.0, ex[1], 0.35 * ex[2]]) * lip_follow
                dX[i] += pj[:, None] * step
                beyond[nm] = [round(float(x) * 1000, 2) for x in step]
        if nm in share:
            dX[i] += pj[:, None] * share[nm] * jaw_step
        if nm in slide:
            dX[i] += pj[:, None] * np.array(slide[nm])
        for k, wgt in tongue_by_shape.get(nm, {}).items():
            dX[i] += wgt * (piece["tongue_" + k].astype(float) @ Rp.T) * (s * 0.001)

    # 4b. no shape carries a point of the piece back past the line in front of the body's neck. The jaw's turn carries
    # the floor, the tongue's root and the lower row's back ends backward by more than the room there is (the neck is
    # the body's and stays where it is). Shapes add, so each has a share of a point's room r to the line: jawOpen
    # `jawShare` of it and any other shape `otherShare` (the widest mix the game makes is one speech shape at 1 with
    # jawOpen at 0.749: 0.749 * 0.8 + 0.4 = 1.0 of the room). Within its share a step is whole; over the last
    # `kneeMm` it is bent so that the point comes to rest short of its share's end, never past it, and two points one
    # behind the other keep their order. Near the lips the room is large and no step is touched.
    if neck:
        fr = np.array(neck["frontMm"], float)
        line = (np.interp(np.abs(X[:, 0]) * 1000.0, fr[:, 0], fr[:, 1]) + float(neck.get("marginMm", 3.0))) * 0.001
        room_back = np.maximum(X[:, 2] - line, 1e-6)
        knee_m = float(neck.get("kneeMm", 2.0)) * 0.001
        bent = {}
        for i, nm in enumerate(names):
            share_i = float(neck.get("jawShare", 0.8)) if nm == "jawOpen" else float(neck.get("otherShare", 0.4))
            have = share_i * room_back
            knee = np.minimum(knee_m, have)
            left = have + dX[i][:, 2]                        # what is left of the share after the step
            over = (dX[i][:, 2] < -1e-7) & (left < knee)
            if over.any():
                got = knee[over] * np.exp((left[over] - knee[over]) / knee[over]) - have[over]
                change = got - dX[i][over, 2]
                if float(change.max()) > 5e-5:
                    bent[nm] = [int((change > 5e-5).sum()), round(float(change.max()) * 1000, 2)]
                dX[i][over, 2] = got
        report["neck"]["backwardStepsBent"] = bent

    # 5. the hollow's first ring sewn to the lip loop
    L = len(loop_rows)
    # The piece's own copies of the loop's points. Where the skin's edge runs out into a closed crack (a loop point
    # whose two neighbours stand within `crackUnderMm` of each other: both sides of the crack are skin and nothing
    # opens there), the copy of the crack's tip is drawn in to the middle of its neighbours, at rest and in every
    # shape, so that no band triangle runs out along the crack under the skin's edge. The skin is not touched.
    Qc = np.array(Q, dtype=float); Dc = [np.array(shapes[i][loop_rows], dtype=float) for i in range(len(names))]
    crack = fit.get("crackUnderMm", 0.5) * 0.001; tips = []
    for k in range(L):
        a_, b_ = (k - 1) % L, (k + 1) % L
        gap = np.linalg.norm(Q[a_].astype(float) - Q[b_].astype(float))
        if gap < crack and min(np.linalg.norm(Q[k].astype(float) - Q[a_]), np.linalg.norm(Q[k].astype(float) - Q[b_])) > 2 * gap:
            tips.append(k); Qc[k] = 0.5 * (Q[a_].astype(float) + Q[b_].astype(float))
            for i in range(len(names)):
                Dc[i][k] = 0.5 * (np.asarray(shapes[i][loop_rows[a_]], float) + np.asarray(shapes[i][loop_rows[b_]], float))
    report["lipLoop"]["closedCracks"] = {"tips": tips, "headRows": [int(loop_rows[k]) for k in tips],
                                         "lengthMm": [round(float(np.linalg.norm(Q[k].astype(float) - Qc[k])) * 1000, 2) for k in tips]}
    loop_new = np.arange(n_new, n_new + L)                      # copies of the loop's points, in the hollow's colour
    ring1 = np.nonzero(ring == 1)[0]
    assert len(ring1) == m
    # each ring-1 point follows a share of the lip point at the same place round the mouth
    order = np.argsort(turn); t_sorted = turn[order]
    follow = fit.get("ringFollowsLips", 0.3)
    for k, r in enumerate(ring1):
        u = pturn[r]
        j = np.searchsorted(t_sorted, u) % L; j0 = (j - 1) % L
        ua, ub = t_sorted[j0], t_sorted[j]
        span = (ub - ua) % 1.0; w = ((u - ua) % 1.0) / span if span > 1e-9 else 0.0
        ra, rb = loop_rows[order[j0]], loop_rows[order[j]]
        for i in range(len(names)):
            lipd = (1 - w) * shapes[i][ra] + w * shapes[i][rb]
            dX[i][r] += follow * (lipd - dX[i][r])
    # the band between: walk both rings by their place round the mouth
    band = []
    lo = list(order); tmon = turn[lo]                          # loop points by rising turn (the skin's own edge order)
    i, k = 0, 0
    while i < L or k < m:
        la, lb = lo[i % L], lo[(i + 1) % L]
        ka, kb = ring1[k % m], ring1[(k + 1) % m]
        ti = tmon[i] if i < L else 2.0
        tk = pturn[ring1[k]] if k < m else 2.0
        t_next_i = tmon[i + 1] if i + 1 < L else 1.0
        t_next_k = pturn[ring1[k + 1]] if k + 1 < m else 1.0
        if k >= m or (i < L and t_next_i <= t_next_k):
            band.append((loop_new[la], loop_new[lb], ka)); i += 1
        else:
            band.append((loop_new[la], kb, ka)); k += 1
    band = np.array(band, dtype=np.int64)
    # the skin's own edge runs one way; the band must run the other way along it
    first_edge_with_skin = (loop_rows.index(loop_rows[lo[0]]) + 1) % L == lo[1] if L > 1 else True
    # lo runs with rising turn; loop_rows runs as the skin's triangles do. If both run the same way, flip the band.
    same_way = ((lo[1] - lo[0]) % L) == 1
    if same_way:
        band = band[:, ::-1]
    PF = piece["f"].astype(np.int64)
    # does the authored hollow face the same way as the band? compare with the hollow's middle
    hol = np.nonzero(pp == 5)[0]
    cen = X[hol].mean(0)
    Xall = np.concatenate([X, Qc])
    def inward_share(tris):
        nrm = np.cross(Xall[tris[:, 1]] - Xall[tris[:, 0]], Xall[tris[:, 2]] - Xall[tris[:, 0]])
        mid = Xall[tris].mean(1)
        return float((((cen - mid) * nrm).sum(1) > 0).mean())
    is_h = (pp[PF] == 5).all(1)
    report["hollowFacesInward"] = {"band": round(inward_share(band), 3), "ringsAsAuthored": round(inward_share(PF[is_h]), 3)}
    if inward_share(PF[is_h]) < 0.5:
        PF[is_h] = PF[is_h][:, ::-1]
    if inward_share(band) < 0.5:
        report["hollowFacesInward"]["bandTurnedByTheMiddleNotByTheSkinsEdge"] = True
        band = band[:, ::-1]

    # ---- the new draw ----
    used_rows = np.nonzero(used)[0]
    remap = -np.ones(len(P), dtype=np.int64); remap[used_rows] = np.arange(len(used_rows))
    n_old = len(used_rows)
    newF = np.concatenate([remap[kept], PF + n_old, band + n_old])
    newP = np.concatenate([P[used_rows], X, Qc]).astype(P.dtype)
    new_part = np.concatenate([part[used_rows], pp, np.full(L, 5)])
    # a step of the piece's smaller than 0.05 mm is not carried (the shapes are stored sparsely; a head near its
    # cap in bytes cannot pay for thousands of steps nobody can see)
    small = fit.get("dropStepsUnderMm", 0.05) * 0.001
    for i in range(len(names)):
        dX[i][np.abs(dX[i]).max(1) < small] = 0.0
    new_shapes = [np.concatenate([shapes[i][used_rows], dX[i], Dc[i]]) for i in range(len(names))]
    if fit.get("keepInHead", False):
        new_shapes = keep_in_head(newP, newF, new_part, new_shapes, names, fit, report, L)
    if fit.get("makeRoom", True):
        new_shapes = make_room(newP, newF, new_part, new_shapes, names, fit, report)
    if fit.get("tuckSeenOutside", False):
        new_shapes = tuck_seen_outside(newP, newF, new_part, new_shapes, names, fit, report, L)
    # normals: the piece's own from its triangles; the loop's copies keep the skin's
    pn = vertex_normals(np.concatenate([X, Qc]), np.concatenate([PF, band]))
    newN = np.concatenate([A["NORMAL"][used_rows], pn[:n_new], A["NORMAL"][loop_rows]])
    # colour: the head's own colour picture at one texel, times the point's colour
    old_teeth = np.nonzero(part == 1)[0]
    like = int(old_teeth[0]) if len(old_teeth) else int(loop_rows[0])
    palest = not len(old_teeth) and "uv" not in fit      # no old teeth's swatch to stand on: the palest even texel of the picture
    uv = np.array(fit["uv"], float) if "uv" in fit else A["TEXCOORD_0"][like]
    texel = np.array(fit.get("texelLinear", [1, 1, 1]), float)
    if "texelLinear" not in fit:
        try:
            mat = g["materials"][draw["prim"]["material"]]
            uv, texel, report["texel"] = pick_texel(g, bin_, mat, uv, moved="uv" not in fit, palest=palest)
        except Exception as e:  # no colour picture: the point colours stand alone
            report["texel"] = {"note": f"no colour picture read ({e}); point colours are written as they are"}
    gain = fit.get("colourGain", 1.0)
    pc = np.concatenate([piece["col"].astype(float), np.tile(np.array(fit.get("lipEdgeColour", [0.22, 0.045, 0.04])), (L, 1))]) * gain / texel
    # A point's colour is never over 1 (tests/scene.sal.pbr-and-budget.test.ts; a colour over 1 cannot be written in the
    # head's whole-number colours). The teeth stand on the head's palest texel and cannot be paler than it: each channel
    # of the teeth is brought down by one number so that their palest point is 1 and their shading is kept. Paler teeth
    # than that need a paler texel in the head's picture.
    pp_all = np.concatenate([pp, np.full(L, 5)]); tooth = np.isin(pp_all, (1, 2))
    report["colourOverOneBefore"] = {"points": int((pc > 1.0).any(1).sum()), "greatest": round(float(pc.max()), 4)}
    if tooth.any():
        top = pc[tooth].max(0); down = np.maximum(top, 1.0)
        pc[tooth] /= down
        report["teethBroughtDownBy"] = [round(float(x), 4) for x in down]
        # the teeth's light against the cheek's (B1448 (4), B1451 (3)): one number a tier, at most 1, on top of that
        tl = fit.get("teethLight", 1.0)
        tl = float(tl.get(a.tier, 1.0)) if isinstance(tl, dict) else float(tl)
        assert 0.0 < tl <= 1.0, "teethLight is within 0 to 1: a point's colour is never over 1"
        pc[tooth] *= tl
        report["teethLight"] = tl
        # teethLift: the teeth's middle tones brought up toward their palest point, c -> 1 - (1 - c) ** teethLift, a number
        # of 1 or more a tier (1: nothing). 0 stays 0 and 1 stays 1, the order of the shading is kept, nothing passes 1.
        lift = fit.get("teethLift", 1.0)
        lift = float(lift.get(a.tier, 1.0)) if isinstance(lift, dict) else float(lift)
        assert lift >= 1.0, "teethLift is 1 or more: it never darkens"
        pc[tooth] = 1.0 - (1.0 - np.clip(pc[tooth], 0.0, 1.0)) ** lift
        report["teethLift"] = lift
    pc = np.clip(pc, 0.0, 1.0)
    report["colourOverOne"] = int((pc > 1.0).any(1).sum())
    new_attrs = {}
    n_add = n_new + L
    for k, arr in A.items():
        if k == "POSITION":
            new_attrs[k] = newP
        elif k == "NORMAL":
            new_attrs[k] = newN
        elif k == "_PART":
            new_attrs[k] = new_part.reshape(-1, 1).astype(float)
        elif k == "TEXCOORD_0":
            new_attrs[k] = np.concatenate([arr[used_rows], np.tile(uv, (n_add, 1))])
        elif k == "COLOR_0":
            c = np.ones((n_add, arr.shape[1])); c[:, :3] = pc
            new_attrs[k] = np.concatenate([arr[used_rows], c])
        else:
            new_attrs[k] = np.concatenate([arr[used_rows], np.tile(arr[like], (n_add, 1))])

    prim = draw["prim"]
    old_types = {k: g["accessors"][v] for k, v in prim["attributes"].items()}
    if not had_part:
        old_types["_PART"] = {"type": "SCALAR", "componentType": 5126}
    if old_types.get("COLOR_0", {}).get("normalized") and report["colourOverOne"]:
        # a colour over one cannot be written in a whole-number colour: the draw's colours go to floats
        old_types["COLOR_0"] = {"type": old_types["COLOR_0"]["type"], "componentType": 5126}
        report["coloursWrittenAsFloats"] = True
    rw.drop_prim(prim)
    attrs = {}
    for k, arr in new_attrs.items():
        o = old_types[k]
        attrs[k] = rw.add(arr, o["type"], o["componentType"], normalized=bool(o.get("normalized")), target=34962, minmax=(k == "POSITION"))
    it = 5125 if len(newP) > 65535 else g["accessors"][prim["indices"]]["componentType"]
    if it == 5121:
        it = 5123
    prim["attributes"] = attrs
    prim["indices"] = rw.add(newF.reshape(-1, 1), "SCALAR", it, target=34963)
    prim["targets"] = [{"POSITION": rw.add_shape(d)} for d in new_shapes]
    if shape_normals is not None:
        zero = np.zeros((len(P), 3))
        for t, nd in zip(prim["targets"], shape_normals):
            nd = zero if nd is None else nd
            t["NORMAL"] = rw.add_shape(np.concatenate([nd[used_rows], np.zeros((n_new, 3)), nd[loop_rows]]))
        report["shapesNormalsKept"] = {"shapes": len(shape_normals), "pointsWithAStep": int((np.abs(np.array([zero if nd is None else nd for nd in shape_normals])).max((0, 2)) > 1e-9).sum())}
    # The mouth's pinned point (src/scenes/sal/built/places.tool.ts takes a node named "mouth" before it measures the
    # lips): the tool's own measure on the head as it came, before its old lining was taken out. The old lining's points
    # were in that measure; without them the measure falls on the lips and the chin. The node keeps the point.
    if fit.get("mouthNode", True) and "mouthRollUpper" in names and "mouthRollLower" in names:
        # at the game's still face (fit "stillFace": the face player's shapes at tick 0 of an empty table, which is the
        # face the tool lays on before it measures), so that the node stands where the tool read the lips
        Pstill = P.astype(float).copy()
        for nm_, w_ in fit.get("stillFace", {}).items():
            if nm_ in names:
                Pstill += w_ * shapes[names.index(nm_)]
        def lip_of(nm):
            far = np.linalg.norm(shapes[names.index(nm)], axis=1)
            return Pstill[far > far.max() / 2]
        up, lo = lip_of("mouthRollUpper"), lip_of("mouthRollLower")
        at = (up.mean(0) + lo.mean(0)) / 2; at[2] = max(up[:, 2].max(), lo[:, 2].max())
        hi_, hn = glbio.node_of(g, fit.get("headNode", "head"))
        if glbio.node_of(g, "mouth")[1] is None:
            g["nodes"].append({"name": "mouth", "translation": [float(x) for x in at],
                               "extras": {"by": "pipeline/mouth/fit_mouth.py", "what": "the mouth's pinned point: midway between the lips as the head came, at the game's still face, at their front"}})
            hn.setdefault("children", []).append(len(g["nodes"]) - 1)
            report["mouthNode"] = {"atMm": [round(float(x) * 1000, 2) for x in at], "stillFace": fit.get("stillFace", {}), "upperPoints": int(len(up)), "lowerPoints": int(len(lo))}
    draw["mesh"].setdefault("extras", {})["mouthInside"] = {"by": "pipeline/mouth/fit_mouth.py", "triangles": int(len(PF) + len(band)), "points": int(n_add), "loopPoints": int(L),
                                                       "texelLinear": [float(x) for x in texel]}
    size = rw.write(a.out)

    tp2 = new_part[newF].max(1)
    report["after"] = {"triangles": int(len(newF)), "points": int(len(newP)), "bytes": int(size),
                       "pieceTriangles": int(len(PF) + len(band)), "piecePoints": int(n_add), "bandTriangles": int(len(band)),
                       "byPart": {str(p): int((tp2 == p).sum()) for p in MOUTH_PARTS}}
    report["fit"] = {k: fit[k] for k in ("scale", "origin", "pitchDegrees", "lowerShiftMm", "upperShiftMm", "lowerFollowsLip", "ringFollowsLips") if k in fit}
    report["lowerRowGoesWithTheLipMm"] = beyond

    # ---- the count of points through the flesh, as tests/faces.head.vince.test.ts counts it, on this file ----
    faces = fit.get("faces", {})
    soft = newF[np.isin(new_part[newF[:, 0]], (0, 5))]
    hard = np.nonzero(np.isin(new_part, (1, 2, 3)))[0]
    through = {}
    for nm, face in {"rest": {}, **faces}.items():
        Pp = newP.copy()
        for sh, wgt in face.items():
            if sh in names:
                Pp += wgt * new_shapes[names.index(sh)]
        st = odd_along(Pp, soft, Pp[hard], (0, 0, 1))
        cnt = 0
        if st.any():
            sub = hard[st]; xs = np.sign(Pp[sub, 0]); xs[xs == 0] = 1
            one = np.zeros(len(sub), bool); two = np.zeros(len(sub), bool)
            for sg in (1, -1):
                mk = xs == sg
                if mk.any():
                    one[mk] = odd_along(Pp, soft, Pp[sub[mk]], (0.05 * sg, 0.07, 1)); two[mk] = odd_along(Pp, soft, Pp[sub[mk]], (-0.05 * sg, -0.07, 1))
            thr = sub[one | two]
            cnt = len(thr)
            if cnt:
                tree = cKDTree(Pp[np.unique(soft)])
                dist, _ = tree.query(Pp[thr])
                by = {int(p): int((new_part[thr] == p).sum()) for p in (1, 2, 3)}
                inpiece = piece["v"][thr - n_old].astype(float)
                through[nm] = {"points": int(cnt), "byPart": by, "farthestFromASoftPointMm": round(float(dist.max()) * 1000, 2),
                               "boxInThePieceMm": [[round(float(x), 1) for x in inpiece.min(0)], [round(float(x), 1) for x in inpiece.max(0)]]}
                continue
        through[nm] = {"points": 0}
    report["throughTheFlesh"] = through
    if a.report:
        json.dump(report, open(a.report, "w"), indent=1)
    print(json.dumps(report))


if __name__ == "__main__":
    main()
