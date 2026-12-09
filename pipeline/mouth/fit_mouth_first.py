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


def order_rings(newP, new_shapes, names, fit, rk, report, n_old, ring, neck):
    """The hollow's rings in order from front to back, column by column (the same place round the mouth), at rest, in
    every shape at weight 1 and in every face of the fit: a ring stands at least `gapMm` (rest) or `gapInAFaceMm`
    (a shape, a face) behind the ring in front of it. A ring found in front is pushed back; at rest into its place,
    in a shape into that shape's step, in a face into the step of the face's leading shape (by its weight). At rest
    no ring goes behind the line in front of the body's neck (`neck.frontMm` + margin): where the push would cross
    it the rings behind are spread in the room there is. The first ring and the throat's one point are not moved."""
    nr = int(ring.max()) - 1                                  # the last id is the throat's single point
    rows = [n_old + np.nonzero(ring == r)[0] for r in range(1, nr + 1)]
    m = len(rows[0])
    gap = float(rk.get("gapMm", 1.5)) * 0.001; gap_f = float(rk.get("gapInAFaceMm", 0.5)) * 0.001
    out = {"rings": nr, "columns": m, "gapMm": gap * 1000, "gapInAFaceMm": gap_f * 1000}
    Z = np.stack([newP[r, 2].astype(float) for r in rows])     # ring by column
    wrong = int((Z[1:] > Z[:-1] - 1e-9).sum())
    Z0 = Z.copy()
    for r in range(1, nr):
        Z[r] = np.minimum(Z[r], Z[r - 1] - gap)
    no_room = 0; line = np.full(Z.shape, -np.inf)
    if neck:
        fr = np.array(neck["frontMm"], float)
        line = np.stack([(np.interp(np.abs(newP[r, 0].astype(float)) * 1000.0, fr[:, 0], fr[:, 1]) + float(neck.get("marginMm", 3.0))) * 0.001 for r in rows])
        Z[nr - 1] = np.maximum(Z[nr - 1], np.minimum(line[nr - 1], Z0[nr - 1]))
        for r in range(nr - 2, 0, -1):
            Z[r] = np.maximum(Z[r], np.maximum(np.minimum(line[r], Z0[r]), Z[r + 1] + 0.0003))
        no_room = int((Z[1] > Z[0] - 0.0003).sum())
    for r in range(1, nr):
        newP[rows[r], 2] = Z[r].astype(newP.dtype)
    out["rest"] = {"pairsOutOfOrderBefore": wrong, "pointsMoved": int((np.abs(Z - Z0) > 1e-7).sum()), "farthestMm": round(float(np.abs(Z - Z0).max()) * 1000, 2),
                   "columnsWithNoRoomBeforeTheNeck": no_room, "pairsOutOfOrderAfter": int((Z[1:] > Z[:-1] - 1e-9).sum())}
    new_shapes = [np.array(sh, dtype=float) for sh in new_shapes]
    Zr = np.stack([newP[r, 2].astype(float) for r in rows])

    shut = bool(rk.get("shutWhereNoRoom", False)); shut_n = [0]

    def push(ws, lead, lead_w):
        Zp = Zr.copy()
        for i, w in ws:
            Zp += w * np.stack([new_shapes[i][r, 2] for r in rows])
        before = int((Zp[1:] > Zp[:-1] - 1e-9).sum()); most = 0.0; moved = 0
        for r in range(1, nr):
            need = np.maximum(Zp[r] - (Zp[r - 1] - np.minimum(gap_f, Zr[r - 1] - Zr[r])), 0.0)   # never more than the pair has at rest
            need = np.minimum(need, np.maximum(Zp[r] - line[r], 0.0))   # and never behind the line in front of the body's neck
            hit = need > 1e-7
            if hit.any():
                new_shapes[lead][rows[r][hit], 2] -= need[hit] / lead_w
                Zp[r][hit] -= need[hit]
                most = max(most, float(need.max())); moved += int(hit.sum())
            if shut:
                # no room before the neck's line: the ring is laid on the ring in front of it (x, y and z), so that the
                # wall there has no depth and no panel of it is turned with its back to the opening
                still = Zp[r] > Zp[r - 1] - 1e-9
                if still.any():
                    a = np.stack([newP[rows[r - 1], k].astype(float) + sum(w * new_shapes[i][rows[r - 1], k] for i, w in ws) for k in range(3)], 1)
                    b = np.stack([newP[rows[r], k].astype(float) + sum(w * new_shapes[i][rows[r], k] for i, w in ws) for k in range(3)], 1)
                    d = a - b; d[:, 2] -= 0.0001
                    new_shapes[lead][rows[r][still]] += d[still] / lead_w
                    Zp[r][still] = a[still, 2] - 0.0001
                    shut_n[0] += int(still.sum())
        return before, moved, most

    def left_wrong(ws):
        Zp = Zr.copy()
        for i, w in ws:
            Zp += w * np.stack([new_shapes[i][r, 2] for r in rows])
        return int((Zp[1:] > Zp[:-1] - 1e-9).sum())

    by_shape = {}
    for i, nm in enumerate(names):
        if max(float(np.abs(new_shapes[i][r]).max()) for r in rows) < 1e-7:
            continue
        b, mv, most = push([(i, 1.0)], i, 1.0)
        if mv:
            by_shape[nm] = [b, mv, round(most * 1000, 2)]
    out["shapesPushed"] = by_shape
    by_face = {}
    for nm, f in fit.get("faces", {}).items():
        ws = [(names.index(k), float(w)) for k, w in f.items() if k in names and w > 0]
        if not ws:
            continue
        lead, lead_w = max(ws, key=lambda iw: iw[1] * max(float(np.abs(new_shapes[iw[0]][r, 2]).max()) for r in rows))
        b, mv, most = push(ws, lead, lead_w)
        if mv:
            by_face[nm] = [names[lead], b, mv, round(most * 1000, 2)]
    out["facesPushed"] = by_face
    out["pairsLeftOutOfOrderForTheNecksSake"] = {nm: n for nm, n in ((nm, left_wrong([(names.index(k), float(w)) for k, w in f.items() if k in names and w > 0])) for nm, f in fit.get("faces", {}).items()) if n}
    if shut:
        out["pointsLaidOnTheRingInFront"] = shut_n[0]
    report["ringsInOrder"] = out
    return new_shapes


def jaw_model(P, skin_rows, shapes, names, report, held=None):
    """How the jaw moves: one turn and step for jawOpen from the skin that rides it, and each other shape's share of it.
    `jawHeld` (B4881 (2); off unless a fit names it for the tier, and a fit without it is left byte for byte as it was):
    {"R": 3 rows of 3, "t": 3, "share": {shape: share}, "slide": {shape: 3}, "readFrom": words}. The reading is still made from
    this head's skin and written to the report (`jawAsReadFromThisHead`), but the turn, the step, the shares and the slides that
    the lower row, the tongue and the floor ride are the held ones, so that a change of the head's skin where the reading stood
    does not move the rows. Nothing of the skin is moved by it."""
    if held:
        seen = {}
        jaw_model(P, skin_rows, shapes, names, seen)
        report["jawAsReadFromThisHead"] = seen["jaw"]
        R = np.array(held["R"], float); t = np.array(held["t"], float)
        share = {k: float(v) for k, v in held["share"].items() if k in names}; slide = {k: [float(x) for x in v] for k, v in held["slide"].items() if k in names}
        ang = math.degrees(math.acos(max(-1, min(1, (np.trace(R) - 1) / 2))))
        report["jaw"] = {"held": True, "readFrom": held.get("readFrom"), "turnDegreesAtJawOpen1": round(ang, 2), "share": {k: round(v, 4) for k, v in share.items()}, "slide": slide}
        return R, t, share, slide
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
    # `oldInsideRows`: triangles of the head's skin that its builder drew for his own inside and painted that
    # inside's near black (Donnie's rows 2918 to 2920, the far corner's sliver, corner_shade.py). They are 0.3 to
    # 0.6 mm2 at rest and stretch to 110 mm2 in the widest speech, where they stood as a black patch beside this
    # piece's lighter hollow. They go with the old inside, whatever box they lie in.
    if "oldInsideRows" in fit:
        rows = np.array(fit["oldInsideRows"], int); lining[rows] = True
        report["oldInsideRows"] = {"rows": [int(x) for x in rows], "restAreaMm2": [round(float(np.linalg.norm(np.cross(P[F[r, 1]] - P[F[r, 0]], P[F[r, 2]] - P[F[r, 0]])) / 2 * 1e6), 2) for r in rows],
                                   "colourOfTheirPoints": [[round(float(x), 3) for x in A["COLOR_0"][i][:3]] for i in np.unique(F[rows])] if "COLOR_0" in A else None}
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
        # closingKeepsJawEdgesUnderMm (B1932 (4); off unless a fit names it, and a fit without it is left byte for byte
        # as it was). The closing is given back as the jaw opens (3b below), which changes jawOpen's step on the points
        # the closing moved. Where that leaves an edge of the head's skin, in jawOpen's step, longer than the head's
        # builder gave it AND longer than this many millimetres, the closing is held off the moved end (or ends) of
        # that edge: the point stands where he left it, at rest and in every shape, so the rim's edges keep his
        # lengths (the row of tests/scene.sal.lip-rim.test.ts (a): no edge of the lower lip over 3.0 mm at jawOpen 1).
        keep_mm = fit.get("closingKeepsJawEdgesUnderMm"); give0 = fit.get("giveBackClosingAtJawOpen")
        if keep_mm and give0:
            J0 = np.array(shapes[names.index("jawOpen")], dtype=float)
            E = np.unique(np.sort(np.concatenate([kept[:, [0, 1]], kept[:, [1, 2]], kept[:, [2, 0]]]).astype(np.int64), axis=1), axis=0)
            E = E[(part[E[:, 0]] == 0) & (part[E[:, 1]] == 0)]
            his = np.linalg.norm(J0[E[:, 0]] - J0[E[:, 1]], axis=1)
            # closingKeepsJawEdgesWhere: "longer" (the edge is longer than his; the default) or "other" (the edge is of
            # any other length than his, which also holds the closing off edges it made shorter).
            where = fit.get("closingKeepsJawEdgesWhere", "longer")
            off = (lambda n, h: n > h + 1e-7) if where == "longer" else (lambda n, h: np.abs(n - h) > 1e-7)
            # closingKeepsJawEdgesInMm: {"absXUnder":, "yFrom":, "yTo":, "zOver":} keeps the rule to the edges that have
            # both ends, where they stand at rest after the closing, in this box of the head's frame (the box of the
            # row it answers). Without it the rule holds over all of the head's skin.
            box = fit.get("closingKeepsJawEdgesInMm")
            def inbox(Pn):
                if not box:
                    return np.ones(len(E), dtype=bool)
                m = Pn.astype(float) * 1000.0
                ok = (np.abs(m[:, 0]) < box["absXUnder"]) & (m[:, 1] > box["yFrom"]) & (m[:, 1] < box["yTo"]) & (m[:, 2] > box["zOver"])
                return ok[E[:, 0]] & ok[E[:, 1]]
            held, rounds = [], 0
            for rounds in range(1, 21):
                d = P.astype(float) - P_before_closing.astype(float)
                J1 = J0 - d / float(give0)
                now = np.linalg.norm(J1[E[:, 0]] - J1[E[:, 1]], axis=1)
                ends = np.unique(E[(now > float(keep_mm) * 0.001) & off(now, his) & inbox(P)])
                ends = ends[np.abs(d[ends]).max(1) > 1e-7]
                if not len(ends):
                    break
                held += [{"point": int(r), "restMm": [round(float(x) * 1000, 2) for x in P_before_closing[r]],
                          "closingHeldOffMm": round(float(np.linalg.norm(d[r])) * 1000, 3)} for r in ends]
                P[ends] = P_before_closing[ends]
            d = P.astype(float) - P_before_closing.astype(float)
            now = np.linalg.norm((J0 - d / float(give0))[E[:, 0]] - (J0 - d / float(give0))[E[:, 1]], axis=1)
            report["restLipsClosed"]["heldOffForJawEdges"] = {
                "barMm": float(keep_mm), "rounds": int(rounds), "points": held,
                "where": where, "box": box, "skinEdgesOverTheBarLeft": int(((now > float(keep_mm) * 0.001) & off(now, his) & inbox(P)).sum()),
                "skinEdgesOverTheBarOfAnotherLengthThanHis": int(((now > float(keep_mm) * 0.001) & (np.abs(now - his) > 1e-7)).sum()),
                "skinEdges": int(len(E)), "hisEdgesOverTheBar": int((his > float(keep_mm) * 0.001).sum())}
        Q = P[loop_rows]
    # 3. the jaw
    _held = fit.get("jawHeld"); _held = _held.get(a.tier) if isinstance(_held, dict) and ("film" in _held or "rough" in _held) else _held
    R, t, share, slide = jaw_model(P, skin_rows, shapes, names, report, _held)
    if os.environ.get("JAW_DUMP"):   # the reading at full length for a recipe's jawHeld; no file of the head is written
        json.dump({"R": R.tolist(), "t": t.tolist(), "share": share, "slide": slide, "asReported": report["jaw"]}, open(os.environ["JAW_DUMP"], "w"), indent=1); return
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
    # A man whose chin's fold stands close behind his lower lip has no room for the lower gum's whole depth (Vince at
    # scale 1.84: its lowest points stood outside the skin under the lip, 3 at rest, and were drawn through the chin).
    # `gumDepth` {"lower": k, "upper": k} presses a gum toward its edge at the teeth's necks; a fit without it is
    # left byte for byte as it was. The hollow's floor and roof are not pressed.
    gd = fit.get("gumDepth")
    if gd:
        for nm_, m_, top in (("lower", (pp == 4) & (pj > 0.5), True), ("upper", (pp == 4) & (pj <= 0.5), False)):
            if nm_ in gd and m_.any():
                edge = V[m_, 1].max() if top else V[m_, 1].min()
                V[m_, 1] = edge + (V[m_, 1] - edge) * float(gd[nm_])
        report["gumDepth"] = gd
    # `lowerRootsCutToMm` y (the piece's own mm; B2434 (4), B2483 (3)): the lower teeth's roots stand under the gum's
    # edge and are never seen, but a whole tooth gives way together when its root meets the floor of the mouth at
    # jawOpen 1 (make_room), and that step back up is what held the lower row high in the laugh however far
    # lowerRowUpAtJawOpenMm was lowered (Sal, film: 12 teeth stepped back 3.6 to 6.35 mm). Every point of the lower row
    # under y is laid on y. A fit without it is left byte for byte as it was.
    rc = fit.get("lowerRootsCutToMm")
    if rc is not None:
        m_ = (pp == 2) & (V[:, 1] < float(rc))
        report["lowerRootsCut"] = {"toMm": float(rc), "points": int(m_.sum()), "deepestWasMm": round(float(V[pp == 2, 1].min()), 2),
                                   "lowerGumsEdgeMm": round(float(V[(pp == 4) & (pj > 0.5), 1].max()), 2)}
        V[m_, 1] = float(rc)
    # A man whose cheeks close in behind his mouth's corners has no room for the arches' whole width at the back (Vince
    # at scale 1.84: the room-making moved an upper back tooth 5.6 mm in jawOpen). `archBackNarrow` {"from": z, "to": z,
    # "by": k} (the piece's own mm, the front teeth at 0, the back at -35) draws teeth and gums of both arches toward
    # the middle line, by nothing in front of `from` and by the share `by` behind `to`, smoothly between: the front
    # teeth keep their width. A fit without it is left byte for byte as it was.
    abn = fit.get("archBackNarrow")
    if abn:
        hard_ = np.isin(pp, (1, 2, 4))
        t_ = np.clip((V[hard_, 2] - float(abn["from"])) / (float(abn["to"]) - float(abn["from"])), 0.0, 1.0); t_ = t_ * t_ * (3 - 2 * t_)
        V[hard_, 0] *= 1.0 - float(abn["by"]) * t_
        report["archBackNarrow"] = {**abn, "pointsDrawnIn": int((t_ > 0).sum())}
    # lowerBackSink (B1738 (4), B1798 (1); off unless a fit names it, and a fit without it is left byte for byte as
    # it was). Vince's lower row seen from the seat, 46 degrees to his right and from above: the row bends back at
    # his left, and its first molar and premolars are seen over its canine with the lip hiding their foot, a pale
    # block standing apart from the row (MEASURED by painting each lower tooth its own colour, rough, C6.21 tick 92:
    # of the block's 208 px 76 were the first molar's, 37 the first premolar's, 35 the canine's). `lowerBackSink`
    # {"fromZ": z, "toZ": z, "mm": d} (the piece's own mm, the front teeth at 0, the back at -35) lowers each lower
    # tooth whole, by nothing in front of `fromZ` and by `mm` behind `toZ`, by its middle's z; no tooth is bent.
    lbs = fit.get("lowerBackSink")
    if lbs:
        from scipy.sparse import coo_matrix
        from scipy.sparse.csgraph import connected_components
        pf = piece["f"].astype(int)
        nc_, lab_ = connected_components(coo_matrix((np.ones(len(pf) * 3), (np.r_[pf[:, 0], pf[:, 1], pf[:, 2]], np.r_[pf[:, 1], pf[:, 2], pf[:, 0]])), shape=(len(V), len(V))), directed=False)
        sunk = {}
        for c_ in np.unique(lab_[pp == 2]):
            m_ = lab_ == c_
            t_ = float(np.clip((V[m_, 2].mean() - float(lbs["fromZ"])) / (float(lbs["toZ"]) - float(lbs["fromZ"])), 0.0, 1.0)); t_ = t_ * t_ * (3 - 2 * t_)
            if t_ > 0:
                V[m_, 1] -= float(lbs["mm"]) * t_
                sunk[f"x {V[m_, 0].mean():+.1f} z {V[m_, 2].mean():.1f}"] = round(float(lbs["mm"]) * t_, 2)
        report["lowerBackSink"] = {**lbs, "teethLoweredMm": sunk}
    V[rides] += lower
    upper_rows = (pp == 1) | ((pp == 4) & (pj <= 0.5))      # the upper row and its gum: `upperShiftMm`, the piece's own millimetres
    if "upperShiftMm" in fit:                                # a fit without the knob is left byte for byte as it was
        V[upper_rows] += np.array(fit["upperShiftMm"], float)
    # tongueSpread (B2008 (4), Vince's C5.05; off unless a fit names it, and a fit without it is left byte for byte as it
    # was). The piece's tongue is a tube 27 mm wide that stands free in the hollow: from the seat the hollow shows black
    # between its side and the cheek. `tongueSpread` {"fromZ": z, "fullZ": z, "wall": [[z, half width], ...],
    # "shoulderIn": mm, "shoulderDrop": mm, "sideDown": mm} (the piece's own millimetres) moves each ring of the tongue,
    # by nothing at `fromZ` and whole at `fullZ` and behind: the two side points go out to the wall's half width at the
    # ring's z and down `sideDown` under the ring's middle; the two points between side and top (the shoulders) go to
    # `shoulderIn` inside the wall and `shoulderDrop` under the ring's top; the points of the under side go out by the
    # same share and lie under the sides. The three top points, the tip and the root's middle stay. No point is added.
    tsp = fit.get("tongueSpread")
    if tsp:
        tsp = tsp.get(a.tier, tsp) if isinstance(tsp.get(a.tier), dict) else tsp
        q_z_own = piece["v"].astype(float)[:, 2]; q_wl = np.array(tsp["wall"], float); q_wl = q_wl[np.argsort(q_wl[:, 0])]
        q_moved, q_rings_said = 0, []
        spread_rows, spread_top_rows = [], []
        for q_zr in np.unique(q_z_own[pp == 3]):
            q_ring = np.nonzero((pp == 3) & (q_z_own == q_zr))[0]
            if len(q_ring) < 8:
                continue                                      # the tip's and the root's middle points
            q_g_ = float(np.clip((float(tsp["fromZ"]) - q_zr) / (float(tsp["fromZ"]) - float(tsp["fullZ"])), 0.0, 1.0)); q_g_ = q_g_ * q_g_ * (3 - 2 * q_g_)
            if q_g_ <= 0:
                continue
            q_half = float(np.abs(V[q_ring, 0]).max()); q_side = np.abs(V[q_ring, 0]) > q_half - 1e-6
            q_y_mid = float(V[q_ring[q_side], 1].mean()); q_y_top = float(V[q_ring, 1].max()); q_wall = float(np.interp(q_zr, q_wl[:, 0], q_wl[:, 1]))
            q_rel = (V[q_ring, 1] - q_y_mid) / max(q_y_top - q_y_mid, 1e-9)                # 0 at the sides, 1 at the top, under 0 on the under side
            q_sg = np.sign(V[q_ring, 0]); q_tgt = V[q_ring].copy()
            q_sh = (~q_side) & (q_rel > 0.05) & (q_rel < 0.75)                            # the shoulders
            q_und = (~q_side) & (q_rel <= 0.05)                                        # the under side
            # `sideY` and `shoulderY` [[z, y], ...] (optional): the sides' and the shoulders' height by the ring's z, in place of the two drops
            q_sy = float(np.interp(q_zr, *np.array(sorted(tsp["sideY"])).T)) if "sideY" in tsp else q_y_mid - float(tsp["sideDown"])
            q_hy = float(np.interp(q_zr, *np.array(sorted(tsp["shoulderY"])).T)) if "shoulderY" in tsp else q_y_top - float(tsp["shoulderDrop"])
            q_tgt[q_side, 0] = q_sg[q_side] * q_wall; q_tgt[q_side, 1] = q_sy
            q_tgt[q_sh, 0] = q_sg[q_sh] * (q_wall - float(tsp["shoulderIn"])); q_tgt[q_sh, 1] = q_hy
            q_tgt[q_und, 0] = V[q_ring[q_und], 0] * (q_wall / q_half); q_tgt[q_und, 1] = np.minimum(V[q_ring[q_und], 1], q_sy) - 0.5
            V[q_ring] += q_g_ * (q_tgt - V[q_ring]); q_moved += int(q_side.sum() + q_sh.sum() + q_und.sum())
            spread_rows += [int(x) for x in q_ring[q_side | q_sh]]; spread_top_rows += [int(x) for x in q_ring[(~q_side) & (q_rel >= 0.75)]]
            q_rings_said.append({"z": round(float(q_zr), 1), "share": round(q_g_, 3), "halfWidthBefore": round(q_half, 1), "wall": round(q_wall, 1), "sides": int(q_side.sum()), "shoulders": int(q_sh.sum()), "under": int(q_und.sum())})
        report["tongueSpread"] = {**{k: tsp[k] for k in ("fromZ", "fullZ", "wall", "shoulderIn", "shoulderDrop", "sideDown", "sideY", "shoulderY") if k in tsp}, "pointsMoved": q_moved, "rings": q_rings_said}
    # tongueGroove (B2215 (2), (4): "a level straight top ... no groove"; off unless a fit names it, and a fit without it
    # is left byte for byte as it was). `tongueGroove` {"mm": m, "fromZ": z, "toZ": z, "gain": g} (the piece's own
    # millimetres) lowers the top middle point of each ring of the tongue by `mm`, whole between `fromZ` and `toZ` and
    # by nothing 6 mm outside them, so that the top's outline dips in the middle and stands in two rises; `gain`
    # (default 1) is the times of the lowered points' colours, by the same share. No point is added.
    tgr = fit.get("tongueGroove"); groove_share = np.zeros(len(V))
    if tgr:
        tgr = tgr.get(a.tier, tgr) if isinstance(tgr.get(a.tier), dict) else tgr
        q_z_own = piece["v"].astype(float)[:, 2]; q_z_hi, q_z_lo = max(float(tgr["fromZ"]), float(tgr["toZ"])), min(float(tgr["fromZ"]), float(tgr["toZ"]))
        q_said_g = []
        for q_zr in np.unique(q_z_own[pp == 3]):
            q_ring = np.nonzero((pp == 3) & (q_z_own == q_zr))[0]
            if len(q_ring) < 8:
                continue
            q_top = q_ring[np.argmax(V[q_ring, 1])]
            if abs(V[q_top, 0]) > 1e-6:
                continue
            q_g_ = float(np.clip(min(q_z_hi + 6.0 - q_zr, q_zr - (q_z_lo - 6.0)) / 6.0, 0.0, 1.0))
            if q_g_ > 0 and ("width" in tgr or "dome" in tgr or "rise" in tgr):
                # `width` (a share of the ring's half width): the groove is a bell over the ring's upper points and not the middle point alone;
                # `dome` (mm): the ring's upper points fall toward the sides by dome times the square of their share of the half width, so that
                # the top's outline is an arch and not a level line (B2215 (2), read by trials/ttop.py). Off unless named.
                # `rise` (mm): the arch the other way about, the upper points lifted by rise times (1 - that square): the sides stay and the
                # middle stands up (T14's dome let the whole top down behind the lower row: 707 px of tongue where T12 showed 1,362).
                q_half = float(np.abs(V[q_ring, 0]).max()); q_up = q_ring[V[q_ring, 1] >= np.median(V[q_ring, 1])]
                q_u = np.abs(V[q_up, 0]) / max(q_half, 1e-9); q_bell = np.exp(-(q_u / float(tgr.get("width", 1e-6))) ** 2)
                V[q_up, 1] -= (float(tgr["mm"]) * q_bell + float(tgr.get("dome", 0.0)) * q_u ** 2 - float(tgr.get("rise", 0.0)) * (1.0 - q_u ** 2)) * q_g_; groove_share[q_up] = q_g_ * q_bell
                q_said_g.append({"z": round(float(q_zr), 1), "share": round(q_g_, 3), "upperPoints": int(len(q_up)), "halfWidthMm": round(q_half, 1)})
            elif q_g_ > 0:
                V[q_top, 1] -= float(tgr["mm"]) * q_g_; groove_share[q_top] = q_g_; q_said_g.append({"z": round(float(q_zr), 1), "share": round(q_g_, 3)})
        report["tongueGroove"] = {**{k: tgr[k] for k in ("mm", "fromZ", "toZ", "gain", "width", "dome", "rise") if k in tgr}, "pointsLowered": q_said_g}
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
        lf = float(fit.get("lowerFollowsLipIn", {}).get(nm, lip_follow))   # a shape may be named alone (the lip leaves the jaw in it)
        if lf > 0 and not nm.startswith("jaw"):
            ex = shapes[i][lower_mid].mean(0) - share.get(nm, 0.0) * jaw_at_lip
            if np.linalg.norm(ex) > 2e-4:
                step = np.array([0.0, ex[1], float(fit.get("lowerFollowsLipBack", 0.35)) * ex[2]]) * lf
                dX[i] += pj[:, None] * step
                beyond[nm] = [round(float(x) * 1000, 2) for x in step]
        if nm in share:
            dX[i] += pj[:, None] * share[nm] * jaw_step
        if nm == "jawOpen" and "lowerRowUpAtJawOpenMm" in fit:
            # the lower row and its gum drop less than the jaw's fit by this much at jawOpen 1 (the fit follows the chin,
            # whose skin drops further than the lip's crest does): the row's tops stand over the lip in the open laugh
            dX[i][(pp == 2) | ((pp == 4) & (pj > 0.5))] += np.array([0.0, float(fit["lowerRowUpAtJawOpenMm"]) * 0.001, 0.0])
        if nm in fit.get("lowerRowUpMm", {}):
            # lowerRowUpMm {"<shape>": mm} (B2215 (2): the tongue meets the lip with no teeth between at the widest speech; off
            # unless named): the same lift as lowerRowUpAtJawOpenMm, for any named shape at its weight 1
            dX[i][(pp == 2) | ((pp == 4) & (pj > 0.5))] += np.array([0.0, float(fit["lowerRowUpMm"][nm]) * 0.001, 0.0])
        if nm in slide:
            dX[i] += pj[:, None] * np.array(slide[nm])
        for k, wgt in tongue_by_shape.get(nm, {}).items():
            dX[i] += wgt * (piece["tongue_" + k].astype(float) @ Rp.T) * (s * 0.001)
        # tongueStepIn {"<shape>": [x, y, z]} (mm in the head's frame, at the shape's weight 1): the tongue alone, whole,
        # goes this far in the named shape, on top of everything above (B2008 (3) T1: the tongue lying lower and farther
        # back in the laugh's own shape, no speech shape named). A fit without the knob is left as it was.
        if nm in fit.get("tongueStepIn", {}):
            dX[i][pp == 3] += np.array(fit["tongueStepIn"][nm], float) * 0.001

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
    # zigsShut (off unless a fit names it; a fit without it is left byte for byte as it was): {"turns": [[from, to]]}.
    # Where the lip's edge steps back in depth between two neighbouring points, the band's triangle on that edge is
    # seen on edge from the seat (Sal's 17e026e3, row 11669: 88.9 to 89.8 degrees from flat-on, 70 px long, 0.07 px
    # wide, and the rough tier's 4 samples a px take it in single samples through the skin: 3 px). The copies of the
    # loop's points that stand between `from` and `to` round the mouth are drawn together at their middle, at rest
    # and in every shape, and the band's triangle between them (no area left) is not written. The skin is not touched.
    zs = fit.get("zigsShut")
    zs = zs.get(a.tier, zs) if isinstance(zs, dict) and isinstance(zs.get(a.tier), dict) else zs
    shut_groups = []
    if zs:
        for u, w_ in zs.get("turns", []):
            grp = [k for k in range(L) if float(u) - 1e-6 <= turn[k] <= float(w_) + 1e-6]
            if len(grp) >= 2:
                apart = round(float(max(np.linalg.norm(Qc[i_] - Qc[j_]) for i_ in grp for j_ in grp)) * 1000, 2)
                Qc[grp] = Qc[grp].mean(0)
                for i in range(len(names)):
                    Dc[i][grp] = Dc[i][grp].mean(0)
                shut_groups.append(grp)
                report.setdefault("zigsShut", []).append({"turns": [float(u), float(w_)], "loopPoints": [int(k) for k in grp], "headRows": [int(loop_rows[k]) for k in grp], "stoodApartMm": apart})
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
    # 5a. `rings` (off unless a fit names it; a fit without it is left byte for byte as it was). The piece is authored
    # once and a man's mouth may be wider than its first ring: the band from his lip's corner to the ring then lies
    # as a flat panel that faces the front inside the corner, and in a face that draws the corner out and back the
    # second ring stands in front of the first and the wall folds over (pipeline/mouth/folds.py counts the edges).
    #   cornerTurns, backMm, inMm: within `cornerTurns` of a corner (the place round the mouth, 0 and 0.5) the first
    #     ring stands on the lip's own edge at the same place, `backMm` behind it and `inMm` toward the middle, and
    #     takes the lip's whole step in every shape; the weight falls to nothing at `cornerTurns`.
    #   widen: the deeper rings are drawn out sideways by the same ratio on each side (whole down to the authored
    #     z -37, to nothing at z -66), so that no ring's corner stands inside the first ring's.
    #   gapMm: the order from front to back, made after the head's own passes (see order_rings below).
    rk = fit.get("rings")
    if rk:
        rk = rk.get(a.tier, rk) if isinstance(rk.get(a.tier), dict) else rk
        ct = float(rk.get("cornerTurns", 0.1)); back = float(rk.get("backMm", 2.0)) * 0.001; inn = float(rk.get("inMm", 0.5)) * 0.001
        half0 = {+1: float(X[ring1, 0].max() - O[0]), -1: float(O[0] - X[ring1, 0].min())}
        hugged = 0; far = 0.0
        for k, r in enumerate(ring1):
            u = pturn[r]
            dcorner = min(u % 1.0, 1.0 - (u % 1.0), abs(u - 0.5))
            h = float(np.clip(1.0 - dcorner / ct, 0, 1)) if ct > 0 else 0.0
            h = h * h * (3 - 2 * h)
            if h <= 0:
                continue
            j = np.searchsorted(t_sorted, u) % L; j0 = (j - 1) % L
            ua, ub = t_sorted[j0], t_sorted[j]
            span = (ub - ua) % 1.0; w = ((u - ua) % 1.0) / span if span > 1e-9 else 0.0
            ka_, kb_ = order[j0], order[j]
            q = (1 - w) * Qc[ka_] + w * Qc[kb_]
            side = 1.0 if q[0] >= O[0] else -1.0
            target = q + np.array([-side * inn, 0.0, -back])
            far = max(far, float(np.linalg.norm(target - X[r])) * h)
            X[r] = X[r] + h * (target - X[r])
            for i in range(len(names)):
                lipd = (1 - w) * Dc[i][ka_] + w * Dc[i][kb_]
                dX[i][r] += h * (lipd - dX[i][r])
            hugged += 1
        # the deeper rings go with the first ring's corner sideways and up or down (never forward or back: that is
        # the order's), a share that falls with depth (whole at the authored z -24, nothing at -66) and with the
        # place round the mouth (whole at a corner, nothing at `1.5 * cornerTurns`), so that where a face draws the
        # lip's corner out, no wall is left behind as a ledge that faces the front
        if rk.get("deeperFollow", True):
            za = piece["v"].astype(float)[:, 2]
            for rr in range(2, int(ring.max())):
                rows_r = np.nonzero(ring == rr)[0]
                f_r = float(np.clip((za[rows_r[0]] + 66.0) / (66.0 - 24.0), 0, 1)) * float(rk.get("deeperFollowShare", 1.0))
                for k, r in enumerate(rows_r):
                    u = pturn[r]
                    dcorner = min(u % 1.0, 1.0 - (u % 1.0), abs(u - 0.5))
                    c = float(np.clip(1.0 - dcorner / (1.5 * ct), 0, 1)) if ct > 0 else 0.0
                    c = c * c * (3 - 2 * c) * f_r
                    if c <= 0:
                        continue
                    r1 = ring1[k]
                    for i in range(len(names)):
                        dX[i][r, :2] += c * (dX[i][r1, :2] - dX[i][r, :2])
        half1 = {+1: float(X[ring1, 0].max() - O[0]), -1: float(O[0] - X[ring1, 0].min())}
        widened = {}
        if rk.get("widen", True):
            za = piece["v"].astype(float)[:, 2]
            tp = np.clip((za + 66.0) / (66.0 - 37.0), 0, 1)
            deeper = (pp == 5) & (ring >= 2)
            for side in (+1, -1):
                kx = max(1.0, half1[side] / max(half0[side], 1e-9))
                sel = deeper & (side * (X[:, 0] - O[0]) > 0)
                X[sel, 0] = O[0] + (X[sel, 0] - O[0]) * (1.0 + (kx - 1.0) * tp[sel])
                widened["hisLeft" if side > 0 else "hisRight"] = round(kx, 3)
        report["rings"] = {"firstRingPointsOnTheLipsEdge": hugged, "farthestMoveMm": round(far * 1000, 2),
                           "firstRingHalfWidthMm": {"before": [round(half0[1] * 1000, 1), round(half0[-1] * 1000, 1)], "after": [round(half1[1] * 1000, 1), round(half1[-1] * 1000, 1)]},
                           "deeperRingsWidenedBy": widened}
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
    if shut_groups:                                              # zigsShut: the triangles left with no area
        gone = np.zeros(len(band), bool)
        for grp in shut_groups:
            gone |= np.isin(band, loop_new[grp]).sum(1) >= 2
        band = band[~gone]
        report["zigsShut"][0]["bandTrianglesNotWritten"] = int(gone.sum())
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
    # A head may name points by their number in its extras (Vince's: extras.skinBehindTheLips, which tests/faces.head.vince.test.ts reads
    # for the lower lip's fold). The fit takes points out and numbers the rest again, so each such list is numbered again here and the
    # points that went out with the old inside leave it; before, the lists kept the head's old numbers and named other points.
    for holder in (draw["node"], draw["mesh"]):
        ex = holder.get("extras") or {}
        for key in fit.get("pointLists", ["skinBehindTheLips"]):
            if isinstance(ex.get(key), list):
                old = np.array(ex[key], dtype=np.int64); stay = old[used[old]]
                ex[key] = [int(x) for x in remap[stay]]
                report.setdefault("pointLists", {})[key] = {"named": int(len(old)), "kept": int(len(stay)), "wentOutWithTheOldInside": int(len(old) - len(stay))}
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
    if rk:
        new_shapes = order_rings(newP, new_shapes, names, fit, rk, report, n_old, ring, neck)
        X = newP[n_old:n_old + n_new].astype(float)          # the piece's points as they stand now (normals, colour)
    # wallsIn (B1773 (3); off unless a fit names it, and a fit without it is left byte for byte as it was). A wall
    # of the hollow that lies along the line from the seat is drawn by the game's 4 samples a pixel as single
    # samples in front of the skin: a dotted line on the cheek, though the wall is wholly inside the head (Sal's
    # rough, the laugh: one triangle of rings 1 and 2 at turns 0.571 and 0.643, about 84 degrees from the view,
    # 9 px). `wallsIn` [{rings, turnFrom, turnTo, mm}] moves the hollow's points of the named rings between the
    # two turns (the place round the mouth: 0 his left corner, 0.25 top, 0.5 his right corner, 0.75 bottom) by
    # `mm` toward the hollow's middle at rest (a negative `mm` away from it); their steps in every shape are kept. No
    # tooth, gum or tongue moves. MEASURED on Sal's rough (trial stills, the piece painted against unpainted): the dots
    # stand where the triangle faces the eye at a grazing angle (2 cm higher: 8 px) and are gone where it faces away.
    if os.environ.get("MOUTH_RINGS_OUT"):                      # for a tracing tool only: each point of the piece with its ring and its place round the mouth
        np.savez(os.environ["MOUTH_RINGS_OUT"], n_old=n_old, ring=ring, pturn=pturn, part=pp, loop=n_old + n_new + np.arange(L), loop_turn=turn)
    wi = fit.get("wallsIn")
    wi = (wi.get(a.tier, []) if isinstance(wi, dict) else wi) if wi else None
    if wi:
        Xn = newP[n_old:n_old + n_new].astype(float)
        mid_h = Xn[pp == 5].mean(0); said = []
        for w_ in wi:
            sel = np.nonzero((pp == 5) & np.isin(ring, w_["rings"]) & (pturn >= float(w_["turnFrom"]) - 1e-6) & (pturn <= float(w_["turnTo"]) + 1e-6))[0]
            # with "shape" named the move is not made at rest: it is added to that one shape's step (at the shape's
            # weight 1), so that a wall is turned only in the face where it stands on edge (Vince's rough, B1872: the
            # move at rest took the green out of the widest speech and put it into the laugh)
            si = names.index(w_["shape"]) if w_.get("shape") else None
            for r in sel:
                d = mid_h - Xn[r]; d /= max(np.linalg.norm(d), 1e-12)
                if si is None:
                    Xn[r] += d * float(w_["mm"]) * 0.001
                else:
                    new_shapes[si][n_old + r] += d * float(w_["mm"]) * 0.001
            said.append({"rings": list(w_["rings"]), "turnFrom": w_["turnFrom"], "turnTo": w_["turnTo"], "mm": w_["mm"], "points": [int(n_old + r) for r in sel],
                         **({"shape": w_["shape"]} if w_.get("shape") else {})})
        newP[n_old:n_old + n_new] = Xn.astype(newP.dtype)
        X = newP[n_old:n_old + n_new].astype(float)
        report["wallsIn"] = said
    # roofDown (B1960 (2); off unless a fit names it, and a fit without it is left byte for byte as it was). Where a
    # part of the hollow's roof lies behind a triangle of the head's own skin that stands on edge to the seat (Sal's
    # rough: skin row 1337 at his right nostril's wing, hollow rows 11605 and 11574 behind it), `roofDown`
    # [{rings, turnFrom, turnTo, yToMm}] brings the hollow's points of the named rings between the two turns that
    # stand higher than `yToMm` (the head's own frame, at rest) straight down to it; their steps in every shape are
    # kept. No tooth, gum or tongue moves.
    rd = fit.get("roofDown")
    rd = (rd.get(a.tier, []) if isinstance(rd, dict) else rd) if rd else None
    if rd:
        Xn = newP[n_old:n_old + n_new].astype(float); said = []
        for w_ in rd:
            sel = np.nonzero((pp == 5) & np.isin(ring, w_["rings"]) & (pturn >= float(w_["turnFrom"]) - 1e-6) & (pturn <= float(w_["turnTo"]) + 1e-6))[0]
            y_to = float(w_["yToMm"]) * 0.001; far = 0.0; got = []
            for r in sel:
                if Xn[r, 1] > y_to:
                    far = max(far, Xn[r, 1] - y_to); Xn[r, 1] = y_to; got.append(int(n_old + r))
            said.append({"rings": list(w_["rings"]), "turnFrom": w_["turnFrom"], "turnTo": w_["turnTo"], "yToMm": w_["yToMm"], "points": got, "farthestMm": round(far * 1000, 2)})
        newP[n_old:n_old + n_new] = Xn.astype(newP.dtype)
        X = newP[n_old:n_old + n_new].astype(float)
        report["roofDown"] = said
    # leaveOut (B1960 (3); off unless a fit names it, and a fit without it is left byte for byte as it was). A triangle
    # of the piece that stands on edge to the seat's eyes (over 89 degrees from the view) is drawn by the game's 4
    # samples a pixel as single samples in front of what closes it, and going deeper only slides it along its own plane
    # (MEASURED, Sal's rough: seven points 0.5 mm deeper moved the px and took none away). `leaveOut` [[a, b, c], ...]
    # names such triangles by their three points counted from the piece's first point, in any order, and they are not
    # written. Its points and every other triangle stay.
    n_left = 0
    lo = fit.get("leaveOut")
    lo = (lo.get(a.tier, []) if isinstance(lo, dict) else lo) if lo else None
    if lo:
        want = {tuple(sorted(int(q) + n_old for q in t_)) for t_ in lo}
        hit = np.array([tuple(sorted(int(q) for q in f_)) in want for f_ in newF])
        found = {tuple(sorted(int(q) for q in f_)) for f_ in newF[hit]}
        report["leaveOut"] = {"named": len(want), "leftOut": int(hit.sum()), "rows": [int(r) for r in np.nonzero(hit)[0]],
                              "notFound": [[int(q) - n_old for q in t_] for t_ in sorted(want - found)]}
        n_left = int(hit.sum())
        newF = newF[~hit]
    # turnEdges (B4787 (8); off unless a fit names it, and a fit without it is left byte for byte as it was). A quad of
    # the piece whose diagonal joins two points that jawOpen parts by over the lip-rim row's 3.0 mm (the row reads every
    # edge of the head's draw in its zone, the piece's too) is cut by its other diagonal: `turnEdges` {"<tier>": [[a, b],
    # ...]} names the diagonal by its two points counted from the piece's first point. No point is added or moved; the
    # two triangles keep their rows and their winding.
    te = fit.get("turnEdges")
    te = (te.get(a.tier, []) if isinstance(te, dict) else te) if te else None
    if te:
        turned = []
        for e_ in te:
            p_, q_ = int(e_[0]) + n_old, int(e_[1]) + n_old
            rows_ = np.nonzero((newF == p_).any(1) & (newF == q_).any(1))[0]
            if len(rows_) != 2:
                raise SystemExit(f"turnEdges: the edge {e_} is in {len(rows_)} triangles, not 2")
            t0 = [int(v) for v in newF[rows_[0]]]; t1 = [int(v) for v in newF[rows_[1]]]
            c_ = [v for v in t0 if v not in (p_, q_)][0]; d_ = [v for v in t1 if v not in (p_, q_)][0]
            i_ = t0.index(c_); x_, y_ = t0[(i_ + 1) % 3], t0[(i_ + 2) % 3]
            j_ = t1.index(d_)
            if (t1[(j_ + 1) % 3], t1[(j_ + 2) % 3]) != (y_, x_):
                raise SystemExit(f"turnEdges: the two triangles of {e_} do not wind the same way")
            newF[rows_[0]] = (c_, x_, d_); newF[rows_[1]] = (c_, d_, y_)
            turned.append({"edge": [int(e_[0]), int(e_[1])], "to": [c_ - n_old, d_ - n_old], "rows": [int(r) for r in rows_]})
        report["turnEdges"] = turned
    # normals: the piece's own from its triangles; the loop's copies keep the skin's
    pn = vertex_normals(np.concatenate([X, Qc]), np.concatenate([PF, band]))
    # oneLight: on rough on rough the game casts no shadow inside a mouth (on film the heads cast: headcast.ts) and lights each wall of the hollow by the way it faces: the
    # roof and the upper gum, which face down, stand black, and a cheek's wall that faces the room stands lit red.
    # With `oneLight` the normals of the named parts (default the hollow, 5) are turned by `share` toward one
    # direction (`toward`, the head's frame; default up and to the front), so that the hollow takes one light all
    # over and its shade is the shade drawn in its colours (darker toward the throat). Positions are not touched.
    pn_own = pn.copy()
    ol = fit.get("oneLight")
    loopN = A["NORMAL"][loop_rows].astype(float)
    if ol:
        ol = ol.get(a.tier, ol) if isinstance(ol.get(a.tier), dict) else ol
        to = np.array(ol.get("toward", [0.0, 0.5, 1.0]), float); to /= np.linalg.norm(to)
        turned = 0
        # `towardByPart` {"3": [x, y, z]} (B2413 (1)): a part's own direction in place of `toward` (Vince's tongue turned toward the back
        # of the mouth, so that the lamp over the table no longer lights its top; the hollow keeps its own direction).
        tby = {str(k): np.array(v, float) / np.linalg.norm(v) for k, v in ol.get("towardByPart", {}).items()}
        for prt, shr in ol.get("parts", {"5": 1.0}).items():
            sel = np.nonzero(pp == int(prt))[0]
            v = (1 - float(shr)) * pn[sel] + float(shr) * tby.get(str(prt), to)
            pn[sel] = v / np.maximum(np.linalg.norm(v, axis=1), 1e-12)[:, None]
            turned += len(sel)
        report["oneLight"] = {"toward": [round(float(x), 3) for x in to], "parts": ol.get("parts", {"5": 1.0}), "pointsTurned": turned}
        if tby: report["oneLight"]["towardByPart"] = {k: [round(float(x), 3) for x in v] for k, v in tby.items()}
    # tongueSpread's `normalsToTop` (share; off unless named): the spread sides and shoulders take the mean normal of their
    # rings' top points by this share, so that the flank is lit as the tongue's top is and not as a wall (WS2, C5.05: the
    # flank stood dark red to near black in the corner box).
    if tsp and "normalsToTop" in tsp and spread_rows:
        q_to = pn[np.array(spread_top_rows)].mean(0); q_to /= np.linalg.norm(q_to); q_s = float(tsp["normalsToTop"])
        q_v = (1 - q_s) * pn[np.array(spread_rows)] + q_s * q_to
        pn[np.array(spread_rows)] = q_v / np.maximum(np.linalg.norm(q_v, axis=1), 1e-12)[:, None]
        report["tongueSpread"]["normalsToTop"] = {"share": q_s, "toward": [round(float(x), 3) for x in q_to], "pointsTurned": len(spread_rows)}
    # rowNormals {part: share} (B3214 (5)(a): "three or four narrow grey slats with black slots" at the upper row's left end): each crown of
    # a row is lit by its own corners' normals, so a back tooth seen from the side runs from black at its far corner to pale at its near one,
    # tooth after tooth. With `rowNormals` the named row's points that face outward take, by `share`, the row's own outward direction at
    # their place (the arch read as half an ellipse through the row's points: across (x - middle) / A^2, front to back (z - back) / B^2),
    # keeping their own up-and-down share; points that face the tongue keep their own. A turn of the light, laid before normalsUp: no point
    # moves and no stored colour changes. A dict by tier gives each tier its own; a part's value may be {"share", "from", "to"}: the share
    # grows from none at z `from` to whole at `to` and behind. A fit without the knob is left as it was.
    rn = fit.get("rowNormals")
    if rn:
        rn = rn.get(a.tier, rn) if isinstance(rn.get(a.tier), dict) else rn
        said_rn = {}
        for prt, shr in rn.items():
            if prt in ("film", "rough"):
                continue
            ramp = shr if isinstance(shr, dict) else None; shr = float(ramp["share"]) if ramp else float(shr)
            if not shr:
                continue
            sel = np.nonzero(pp == int(prt))[0]; Xs = np.concatenate([X, Qc])[sel].astype(float)
            cx = 0.5 * (Xs[:, 0].min() + Xs[:, 0].max()); Ah = max(0.5 * (Xs[:, 0].max() - Xs[:, 0].min()), 1e-9); zb = Xs[:, 2].min(); Bd = max(Xs[:, 2].max() - zb, 1e-9)
            out = np.stack([(Xs[:, 0] - cx) / Ah ** 2, np.zeros(len(sel)), (Xs[:, 2] - zb) / Bd ** 2], 1); out /= np.maximum(np.linalg.norm(out, axis=1), 1e-12)[:, None]
            own = pn[sel]; faces_out = (own * out).sum(1) > 0.0; hor = np.linalg.norm(own[:, [0, 2]], axis=1)
            # {"toward": [x, 0, z]} (B3269 (2): "the left end sinks into deep shade and stands as a blunt dark block"; "the last tooth's mean Lum at least 75"):
            # the outward-facing points are turned toward this one direction (the front teeth's, [0, 0, 1]) in place of the row's own outward one, so that
            # the back teeth stand in the front teeth's light; which points face outward is still read from the row's own outward direction.
            if ramp and "toward" in ramp:
                tw = np.array(ramp["toward"], float); tw[1] = 0.0; out = np.tile(tw / max(np.linalg.norm(tw), 1e-12), (len(sel), 1))
            v = out * hor[:, None]; v[:, 1] = own[:, 1]
            sh = np.full(len(sel), shr)
            if ramp and "from" in ramp:  # {"share": s, "from": z, "to": z}: none at `from`, the whole share at `to` and behind it (the piece's own mm, 0 at the front teeth, as teethBackShade)
                zt = np.clip((float(ramp["from"]) - piece["v"].astype(float)[sel, 2]) / (float(ramp["from"]) - float(ramp["to"])), 0, 1); sh = shr * zt * zt * (3 - 2 * zt)
            v = (1 - sh)[:, None] * own + sh[:, None] * v; v /= np.maximum(np.linalg.norm(v, axis=1), 1e-12)[:, None]
            faces_out &= sh > 0
            pn[sel[faces_out]] = v[faces_out]
            said_rn[str(prt)] = {"share": float(shr), **({"from": float(ramp["from"]), "to": float(ramp["to"])} if ramp and "from" in ramp else {}), **({"toward": [float(x) for x in ramp["toward"]]} if ramp and "toward" in ramp else {}), "points": int(len(sel)), "turned": int(faces_out.sum())}
        report["rowNormals"] = said_rn
    # normalsUp (B1738 (3)): the upper row hangs with its faces to the front and down, away from the room's light,
    # so the game draws it 59 levels darker than the lower row from one colour (Vince, C6.21 tick 80, seat at 3x; the
    # two rows' stored colours differ by 2 levels). `normalsUp` {part: degrees} turns the named part's normals about
    # the ear-to-ear axis so that one facing the front faces up by that angle. Positions are not touched.
    nu = fit.get("normalsUp")
    if nu:
        nu = nu.get(a.tier, nu) if isinstance(nu.get(a.tier), dict) else nu
        said = {}
        for prt, deg in nu.items():
            if prt in ("film", "rough") or not float(deg):
                continue
            sel = np.nonzero(pp == int(prt))[0]
            t = np.radians(float(deg)); c, s_ = np.cos(t), np.sin(t)
            y = pn[sel, 1] * c + pn[sel, 2] * s_; z = -pn[sel, 1] * s_ + pn[sel, 2] * c
            pn[sel, 1] = y; pn[sel, 2] = z
            said[str(prt)] = {"degrees": float(deg), "points": int(len(sel))}
        report["normalsUp"] = said
    newN = np.concatenate([A["NORMAL"][used_rows], pn[:n_new], loopN])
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
    # lipEdgeOwn (off unless a fit names it; B1808 (5)): the piece's copies of the lip loop's points take the lip's own
    # colour, each the head's colour picture at its skin point's uv times that point's colour, in place of the one dark
    # red of lipEdgeColour. Where the band's edge stands a part of a px outside the skin's edge it is then drawn in the
    # colour of the lip beside it. `share` (default 1) mixes it with lipEdgeColour; no channel passes 1.
    leo = fit.get("lipEdgeOwn")
    leo = leo.get(a.tier, leo) if isinstance(leo, dict) and isinstance(leo.get(a.tier), (dict, bool, int, float)) else leo
    if leo:
        from PIL import Image
        share = float(leo.get("share", 1.0)) if isinstance(leo, dict) else 1.0
        mat = g["materials"][draw["prim"]["material"]]
        al = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, bin_, g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]))).convert("RGB"))
        uvl = np.asarray(A["TEXCOORD_0"][loop_rows], float)
        yy = np.clip((uvl[:, 1] * al.shape[0]).astype(int), 0, al.shape[0] - 1); xx = np.clip((uvl[:, 0] * al.shape[1]).astype(int), 0, al.shape[1] - 1)
        own = srgb_to_linear(al[yy, xx])
        if "COLOR_0" in A:
            own = own * np.asarray(A["COLOR_0"][loop_rows], float)[:, :3]
        own = own * np.array((mat["pbrMetallicRoughness"].get("baseColorFactor") or [1, 1, 1, 1])[:3], float)
        was = pc[n_new:n_new + L].copy()
        pc[n_new:n_new + L] = np.minimum((1 - share) * was + share * own / texel, 1.0)
        report["lipEdgeOwn"] = {"share": share, "points": int(L), "meanLinear": [round(float(x), 4) for x in own.mean(0)],
                                "darkestLinear": [round(float(x), 4) for x in own.min(0)], "palestLinear": [round(float(x), 4) for x in own.max(0)]}
    # A point's colour is never over 1 (tests/scene.sal.pbr-and-budget.test.ts; a colour over 1 cannot be written in the
    # head's whole-number colours). The teeth stand on the head's palest texel and cannot be paler than it: each channel
    # of the teeth is brought down by one number so that their palest point is 1 and their shading is kept. Paler teeth
    # than that need a paler texel in the head's picture.
    pp_all = np.concatenate([pp, np.full(L, 5)]); tooth = np.isin(pp_all, (1, 2))
    # ledgeShade: where the hollow narrows fast behind the lips (a neck block draws it in) its wall stands as a ledge
    # that faces the front, and the room's light falls on it as on the lips: lit red panels with straight edges inside
    # the corners of the open mouth. No light gets in there, and on rough the game casts no shadow inside a mouth, so the shadow
    # is drawn in colour: a point of the hollow (the lip loop's copies with it) is darkened by how far its own normal
    # faces the front, from nothing at `from` to `gain` at `to` (the normal's z in the head's frame, at rest).
    if "ledgeShade" in fit:
        ls = fit["ledgeShade"]; ls = ls.get(a.tier, ls) if isinstance(ls.get(a.tier), dict) else ls
        nall = np.concatenate([pn_own[:n_new], pn_own[n_new:n_new + L]])
        # `sides` (0: off) shades the cheeks' walls the same way by how far the normal faces across the mouth: the room's
        # light falls on the far cheek's wall when the mouth stands wide and is seen from a side
        nz = np.maximum(nall[:, 2], float(ls.get("sides", 0.0)) * np.abs(nall[:, 0]))
        t = np.clip((nz - ls.get("from", 0.2)) / (ls.get("to", 0.7) - ls.get("from", 0.2)), 0, 1); t = t * t * (3 - 2 * t)
        shade = 1.0 - (1.0 - float(ls["gain"])) * t
        is5 = pp_all == 5
        pc[is5] *= shade[is5][:, None]
        report["ledgeShade"] = {"gain": float(ls["gain"]), "sides": float(ls.get("sides", 0.0)), "pointsShaded": int((is5 & (t > 0)).sum()), "pointsAtFullShade": int((is5 & (t >= 1)).sum()), "ofHollowPoints": int(is5.sum())}
    # hollowGain: the hollow's own colours (not the lip loop's copies) times this; with `oneLight` the hollow stands in
    # the room's whole light and its authored colours, made for a hollow that mostly stood unlit, are too pale.
    if "hollowGain" in fit:
        hg = fit["hollowGain"]; hg = float(hg.get(a.tier, 1.0)) if isinstance(hg, dict) else float(hg)
        own5 = np.concatenate([pp == 5, np.zeros(L, bool)])
        pc[own5] *= hg
        report["hollowGain"] = hg
    # hollowTint: the hollow's own colours times this, a channel each (a hollow that reads brown beside the sheet's red)
    if "hollowTint" in fit:
        ht = fit["hollowTint"]; ht = ht.get(a.tier, ht) if isinstance(ht, dict) else ht
        pc[np.concatenate([pp == 5, np.zeros(L, bool)])] *= np.array(ht, float)
        report["hollowTint"] = [float(x) for x in ht]
    # hollowFloor: no point of the hollow is darker than this (linear, before the texel), so that the throat reads as
    # a dark red-brown shade and not as a black hole (the readers of B1587 beside F3).
    if "hollowFloor" in fit:
        hf = fit["hollowFloor"]; hf = hf.get(a.tier, hf) if isinstance(hf, dict) else hf
        is5 = pp_all == 5
        floor_c = np.array(hf, float) * gain / texel
        report["hollowFloor"] = {"linear": [float(x) for x in hf], "pointsRaised": int((pc[is5] < floor_c).any(1).sum())}
        pc[is5] = np.maximum(pc[is5], floor_c)
    # hollowShade {"top": g, "bottom": g} (B2296 (4): "the hollow is one flat black-red with no back, roof or throat"): the
    # hollow's own colours (not the lip loop's copies) times a number that runs from `bottom` at the hollow's low end to
    # `top` at its high end (the points' height at rest, between the 5th and the 95th centile of the hollow's own
    # points). On rough the game casts no shadow inside a mouth, so the shade under the upper teeth is drawn in colour, after the
    # floor so that the top may stand under it. MEASURED on a copy of F1's laugh: the top third of the hollow reads 7.1,
    # the bottom third 14.9 (plum.py's lum); on P10's film laugh from the front 12.7 to 13.7 and 15.9 to 16.2.
    if "hollowShade" in fit:
        hs = fit["hollowShade"]; hs = hs.get(a.tier, hs) if isinstance(hs.get(a.tier), dict) else hs
        own5 = np.concatenate([pp == 5, np.zeros(L, bool)]); yall = newP[n_old:n_old + n_new + L, 1].astype(float)
        y0, y1 = np.percentile(yall[own5], [5, 95])
        # fromMm and toMm lay the run on the heights a reader sees through the opening instead (rest height, mm): MEASURED on Sal's rough hollow, 58 mm
        # tall and 100 mm deep, the laugh from the front shows the back wall between about -70 and -82 mm, where the centiles' run gave 0.5 to 0.8.
        if "fromMm" in hs: y0 = float(hs["fromMm"]) / 1000
        if "toMm" in hs: y1 = float(hs["toMm"]) / 1000
        hs_t = np.clip((yall - y0) / max(y1 - y0, 1e-9), 0, 1); hs_t = hs_t * hs_t * (3 - 2 * hs_t)
        hs_g = float(hs["bottom"]) + (float(hs["top"]) - float(hs["bottom"])) * hs_t
        pc[own5] *= hs_g[own5][:, None]
        report["hollowShade"] = {"top": float(hs["top"]), "bottom": float(hs["bottom"]), "fromMm": round(float(y0) * 1000, 1), "toMm": round(float(y1) * 1000, 1), "points": int(own5.sum())}
    # hollowSides {"fromMm": a, "toMm": b, "cap": [r, g, b]} (B3080 (3), B3104, lead, Dec 7, 2026: "the three-cornered dark red piece at Vince's
    # picture-left corner at the laugh is painted as part 5, the hollow ... no px of part 5 with red over 50 in the two corner boxes at the laugh's
    # still"; off unless a fit names it): toward the two corners of the mouth the hollow's own colours (not the lip loop's copies) are brought down
    # to `cap` (linear, before the texel, as hollowFloor's), a channel each: a point keeps its colour up to `fromMm` across from the hollow's
    # middle (rest, the head's frame; the middle of its own points' reach across) and stands at min(its colour, cap) from `toMm` on, eased between.
    # Laid after hollowShade, so that the lift B2296 (4) gave the hollow's floor stays at the middle, where the tongue and the lower row stand before
    # it, and goes at the corners, where the cheek's wall and the floor beside the tongue are seen bare. MEASURED on VT28 (the room's still at the
    # laugh's peak, lit beside unlit, pipeline/mouth/trials/hollowparts.py): the corner px with red over 50 are the hollow's own points, none the lip
    # loop's copies; their paint is 162 to 217 red where the rest's is 86 to 150, and the light's share on the two groups is near alike. A dict by
    # tier gives each tier its own.
    if "hollowSides" in fit:
        sd = fit["hollowSides"]; sd = sd.get(a.tier, sd) if isinstance(sd.get(a.tier), dict) else sd
        own5 = np.concatenate([pp == 5, np.zeros(L, bool)]); xall = newP[n_old:n_old + n_new + L, 0].astype(float)
        sd_cx = (xall[own5].min() + xall[own5].max()) / 2
        sd_s = np.clip((np.abs(xall - sd_cx) - float(sd["fromMm"]) / 1000) / max((float(sd["toMm"]) - float(sd["fromMm"])) / 1000, 1e-9), 0, 1); sd_s = sd_s * sd_s * (3 - 2 * sd_s)
        cap_c = np.array(sd["cap"], float) * gain / texel
        was5 = pc[own5].copy()
        pc[own5] = (1 - sd_s[own5])[:, None] * was5 + sd_s[own5][:, None] * np.minimum(was5, cap_c)
        report["hollowSides"] = {"fromMm": float(sd["fromMm"]), "toMm": float(sd["toMm"]), "cap": [float(x) for x in sd["cap"]], "middleMm": round(float(sd_cx) * 1000, 1),
                                 "points": int(own5.sum()), "pointsTouched": int((sd_s[own5] > 0).sum()), "pointsAtTheCap": int((sd_s[own5] >= 1).sum()),
                                 "pointsBroughtDown": int((pc[own5] < was5 - 1e-12).any(1).sum())}
    # tongueDown {"back": g, "front": g} (B2396 (2), (3): both readers on sheet j34: "a lit salmon tongue with a hard edge
    # stands 14 to 31 px above the lower teeth against a flat dark hollow, where the copy of F1 shows no tongue shape at
    # all, only a soft dark hollow"): the tongue's own colours times a number that runs from `front` at the tongue's tip
    # to `back` at its root (the points' depth at rest, between the 5th and the 95th centile of the tongue's own points;
    # `fromMm` and `toMm` lay the run by hand, back end first). A dict by tier gives each tier its own pair. MEASURED on
    # Vince's rough laugh: the tongue's still colour is its own times 3.2 to 5.2 (linear) where the teeth's is times 1.1
    # to 1.65, since nine tenths of its seen px face up to the bench's lamp; on rough the game casts no shadow in a mouth, so the
    # shade the lips and the upper row would lay on it is drawn in colour.
    # Not `tongueShade` below (that one darkens toward the root alone and leaves the tip as it is); this one is laid first.
    if "tongueDown" in fit:
        ts = fit["tongueDown"]; ts = ts.get(a.tier, ts) if isinstance(ts.get(a.tier), dict) else ts
        own3 = np.concatenate([pp == 3, np.zeros(L, bool)]); zall = newP[n_old:n_old + n_new + L, 2].astype(float)
        assert own3.any(), "tongueDown: the piece has no tongue"
        z0, z1 = np.percentile(zall[own3], [5, 95])
        if "fromMm" in ts: z0 = float(ts["fromMm"]) / 1000
        if "toMm" in ts: z1 = float(ts["toMm"]) / 1000
        ts_t = np.clip((zall - z0) / max(z1 - z0, 1e-9), 0, 1); ts_t = ts_t * ts_t * (3 - 2 * ts_t)
        ts_g = float(ts["back"]) + (float(ts["front"]) - float(ts["back"])) * ts_t
        pc[own3] *= ts_g[own3][:, None]
        report["tongueDown"] = {"back": float(ts["back"]), "front": float(ts["front"]), "fromMm": round(float(z0) * 1000, 1), "toMm": round(float(z1) * 1000, 1), "points": int(own3.sum())}
    # tongueTint [r, g, b] (B2676 (3): "the tongue's colour toward 150,80,70, saturation at most 0.55"): the tongue's own
    # colours times this, a channel each, laid after tongueDown so that its run from tip to root is kept (tongueFlat
    # would level it). MEASURED on Vince's VT21 in the game's room: the tongue reads 119,38,34 on rough and 108,37,29
    # on film where its stored colours stand at 1 : 0.24 : 0.24. Off unless a fit names it.
    if "tongueTint" in fit:
        tt = fit["tongueTint"]; tt = tt.get(a.tier, tt) if isinstance(tt, dict) else tt
        own3t = np.concatenate([pp == 3, np.zeros(L, bool)]); assert own3t.any(), "tongueTint: the piece has no tongue"
        pc[own3t] *= np.array(tt, float)
        report["tongueTint"] = {"tint": [float(x) for x in tt], "points": int(own3t.sum()), "greatestAfter": round(float(pc[own3t].max()), 4)}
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
        # teethBackShade {"from": z, "to": z, "gain": g [, "lower": g]}: the teeth darken toward the back of the arch as a
        # mouth's own do (the readers on Sal's m1 and my eye on Vince's trial: "white blocks at the right end of the
        # lower row"). z is the piece's own millimetres (0 at the front teeth, about -35 at the last); a tooth's colour
        # is multiplied by 1 at `from`, by `gain` at `to` and behind it (the lower row by `lower` where given). A fit
        # without the knob is left byte for byte as it was.
        tb = fit.get("teethBackShade")
        if tb:
            tb = tb.get(a.tier, tb) if isinstance(tb.get(a.tier), dict) else tb
            zp = np.concatenate([piece["v"].astype(float)[:, 2], np.zeros(L)])
            pt = np.concatenate([pp, np.zeros(L, int)])
            t_ = np.clip((float(tb["from"]) - zp) / (float(tb["from"]) - float(tb["to"])), 0, 1); t_ = t_ * t_ * (3 - 2 * t_)
            gn = np.where(pt == 2, float(tb.get("lower", tb["gain"])), float(tb["gain"]))
            assert 0.0 < gn.min() and gn.max() <= 1.0
            pc[tooth] *= (1.0 - (1.0 - gn) * t_)[tooth, None]
            report["teethBackShade"] = {**{k: tb[k] for k in tb if k in ("from", "to", "gain", "lower")}, "teethPointsShaded": int((tooth & (t_ > 0)).sum())}
    # tongueShade {"from": z, "to": z, "gain": g}: the tongue's own colours darken with depth as the teeth's do under
    # teethBackShade (z in the piece's own millimetres, the tip at -10 and the root at -62.6): times 1 at `from`, times
    # `gain` at `to` and behind it. No lamp is added (B2008 (3) T2). A fit without the knob is left as it was.
    ts = fit.get("tongueShade")
    if ts:
        ts = ts.get(a.tier, ts) if isinstance(ts.get(a.tier), dict) else ts
        zp = np.concatenate([piece["v"].astype(float)[:, 2], np.zeros(L)])
        tg = pp_all == 3
        t_ = np.clip((float(ts["from"]) - zp) / (float(ts["from"]) - float(ts["to"])), 0, 1); t_ = t_ * t_ * (3 - 2 * t_)
        assert 0.0 < float(ts["gain"]) <= 1.0
        if "tint" in ts:
            # `tint` [r, g, b] (B2139 (2)): the gain taken apart by colour, gain times tint at `to` and behind, so that the
            # darkened tongue goes toward a dark red and not toward a grey brown. Off unless named.
            gv = float(ts["gain"]) * np.array(ts["tint"], float); assert gv.shape == (3,) and (0.0 < gv).all() and (gv <= 1.0).all()
            pc[tg, :3] *= 1.0 - (1.0 - gv)[None, :] * t_[tg, None]
        else:
            pc[tg] *= (1.0 - (1.0 - float(ts["gain"])) * t_)[tg, None]
        report["tongueShade"] = {**{k: ts[k] for k in ("from", "to", "gain", "tint") if k in ts}, "tonguePointsShaded": int((tg & (t_ > 0)).sum())}
    # tongueFlat (B2215 (3), (4); off unless a fit names it): with `oneLight` on the tongue its px are its stored
    # colours and nothing else, and the piece's own colours run from 0.36 on a front ring's top to 0.03 on the root
    # (Sal's T6, rough: the tongue's rows 29 lum at the back to 47 at the front in one still). `tongueFlat` {"colour":
    # [r, g, b], "share": s} takes every point of the tongue `share` of the way to one colour (linear, as stored);
    # tongueShade and tongueGroove's gain are laid over it after.
    tfl = fit.get("tongueFlat")
    if tfl:
        tfl = tfl.get(a.tier, tfl) if isinstance(tfl.get(a.tier), dict) else tfl
        tg = pp_all == 3; sh_ = float(tfl["share"]); assert 0.0 <= sh_ <= 1.0
        was = pc[tg, :3].copy(); pc[tg, :3] = (1 - sh_) * was + sh_ * np.array(tfl["colour"], float)[None, :]
        if ts:
            if "tint" in ts:
                pc[tg, :3] *= 1.0 - (1.0 - gv)[None, :] * t_[tg, None]
            else:
                pc[tg, :3] *= (1.0 - (1.0 - float(ts["gain"])) * t_)[tg, None]
        report["tongueFlat"] = {"colour": tfl["colour"], "share": sh_, "tongueShadeLaidOverAgain": bool(ts), "redBefore": [round(float(was[:, 0].min()), 4), round(float(was[:, 0].max()), 4)], "redAfter": [round(float(pc[tg, 0].min()), 4), round(float(pc[tg, 0].max()), 4)]}
    if tgr and "gain" in tgr:
        gs_ = np.concatenate([groove_share, np.zeros(len(pc) - len(groove_share))])
        pc[:, :3] *= (1.0 - (1.0 - float(tgr["gain"])) * gs_)[:, None]
    if "tongueStepIn" in fit:
        report["tongueStepIn"] = fit["tongueStepIn"]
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
        elif k == "TANGENT":
            # A head that carries the normal picture's frame at every point (Vince's rough tier, tests/faces.head.vince.test.ts: a unit
            # tangent, square to its normal, hand +1) gets one for each point of the piece too: any unit direction square to the point's
            # own normal, since the piece reads one flat texel of the normal picture (128, 128, 255) and the frame's turn changes nothing
            # drawn. Before, every new point carried a copy of one old tooth's tangent (furthest from square 0.996 on Vince's rough).
            nn = newN[n_old:].astype(float); ln = np.linalg.norm(nn, axis=1, keepdims=True); nn = np.where(ln > 1e-9, nn / np.maximum(ln, 1e-9), [0.0, 0.0, 1.0])
            ax = np.where(np.abs(nn[:, :1]) < 0.9, [[1.0, 0.0, 0.0]], [[0.0, 1.0, 0.0]])
            tg = ax - nn * (ax * nn).sum(1, keepdims=True); tg /= np.linalg.norm(tg, axis=1, keepdims=True)
            t4 = np.ones((n_add, arr.shape[1])); t4[:, :3] = tg
            new_attrs[k] = np.concatenate([arr[used_rows], t4])
            report["tangentsOfThePiece"] = {"points": int(n_add), "furthestFromSquare": float(np.abs((tg * nn).sum(1)).max())}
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
    # lipsShapesSkinOnly (B3498 (b); off unless a fit names it, and a fit without it is left byte for byte as it was). The
    # game finds a man's lips by a shape: every point of the head's draw that the shape moves more than half as far as the
    # point it moves the most (src/scenes/sal/built/sip.ts, places.tool.ts, src/scenes/men/holds.tool.ts, cigarnight.tool.ts,
    # glassnight.tool.ts: mouthRollUpper and mouthRollLower). The hollow's rim goes with the lip, so its points stood in
    # those sets (Sal's film: 35 of 571 and 15 of 273) and drew the sets' means toward the inside of the mouth: the sip's
    # glass stood 0.27 mm to the side of where the skin alone puts it. In the shapes named here the piece's points
    # (_PART 1 to 5) get no step, so that a reader of the lips reads skin alone. MEASURED on the join's tree (0257ef0e6):
    # the two shapes are named in no file of public/faces and in no source file but those readers; no face wears them.
    lso = fit.get("lipsShapesSkinOnly")
    if lso:
        pc_rows = np.asarray(new_part).ravel().round().astype(int) != 0; said = {}
        for nm_ in lso:
            if nm_ in names:
                si_ = names.index(nm_); new_shapes[si_] = np.array(new_shapes[si_], dtype=float)
                far_ = np.linalg.norm(new_shapes[si_], axis=1); cut_ = far_.max() / 2
                said[nm_] = {"piecePointsWithAStep": int((far_[pc_rows] > 0).sum()), "piecePointsOverHalfTheGreatest": int((far_[pc_rows] > cut_).sum()), "greatestMm": round(float(far_.max()) * 1000, 3)}
                new_shapes[si_][pc_rows] = 0.0
        report["lipsShapesSkinOnly"] = said
    # laughLowerRow (B4038; a TRIAL; off unless a fit names it, and a fit without it is left byte for byte as it was):
    # {"name": "sal_laughLowerRow", "atPose": {"<shape>": weight, ...}, "pitchDeg": b, "axisBehindFrontMm": d[, "rollDeg": a, "rollAtXMm": x]}.
    # One more shape on the head's draw, the laugh's own, for the lower row: at weight 1 on the named pose (the laugh at its
    # peak) the lower row and the jaw's side of the gum are turned as one stiff thing, the front teeth up, by b degrees about a
    # level axis across the head, d mm behind the row's front at its tops' height (then a degrees about the line of sight
    # through x, when named). No other point has a step in it: the skin, the lips' crest, the upper row, the tongue and the
    # hollow stay. At a weight under 1 the step is the turn's step scaled (at 9 degrees a tooth is at most 0.3 percent short at
    # weight 0.5). The game drives it; no face names it until the faces' owner adds it (the trial drives it by the weight of
    # sal_laughUpperLip).
    llr = fit.get("laughLowerRow")
    if llr:
        nm_new = llr.get("name", "sal_laughLowerRow")
        if nm_new in names:
            sys.exit(f"laughLowerRow: the head already carries a shape named {nm_new}")
        Ppose = np.asarray(newP, float).copy()
        for nm_, w_ in llr["atPose"].items():
            if nm_ in names:
                Ppose += float(w_) * np.asarray(new_shapes[names.index(nm_)], float)
        npart_ = np.asarray(new_part).ravel().round().astype(int)
        jaw_ = np.linalg.norm(np.asarray(new_shapes[names.index("jawOpen")], float), axis=1)
        sel_ = (npart_ == 2) | ((npart_ == 4) & (jaw_ > 0.5 * float(np.median(jaw_[npart_ == 2]))))
        row_ = Ppose[npart_ == 2]; b_ = np.radians(float(llr.get("pitchDeg", 0))); a_ = np.radians(float(llr.get("rollDeg", 0)))
        piv_ = np.array([float(llr.get("rollAtXMm", 0)) * 0.001, row_[:, 1].max(), row_[:, 2].max() - float(llr.get("axisBehindFrontMm", 0)) * 0.001])
        q_ = Ppose[sel_] - piv_
        q1_ = np.stack([q_[:, 0], q_[:, 1] * np.cos(b_) + q_[:, 2] * np.sin(b_), -q_[:, 1] * np.sin(b_) + q_[:, 2] * np.cos(b_)], 1)
        q2_ = np.stack([q1_[:, 0] * np.cos(a_) + q1_[:, 1] * np.sin(a_), -q1_[:, 0] * np.sin(a_) + q1_[:, 1] * np.cos(a_), q1_[:, 2]], 1)
        d_new = np.zeros((len(newP), 3)); d_new[sel_] = q2_ - q_
        # alongCrestMm [[x mm, lift mm], ...] (B4238, Sal's (B); off unless named): after the turn, each lower tooth as one whole thing
        # (no tooth bends; a tooth is one joined lump of _PART 2) goes straight up by the table's lift at the tooth's own middle x
        # at the pose, and each point of the jaw's side of the gum by the table's lift at its own x. The table is the rise of the
        # lower lip's crest a head pair brought (measured by lowstrip.py's lines on the two fits), so the tops stand over the crest
        # as they did before it.
        ac_ = llr.get("alongCrestMm")
        teeth_up_ = []
        if ac_:
            from scipy.sparse import coo_matrix as _coo
            from scipy.sparse.csgraph import connected_components as _cc
            xs_ = np.array([a for a, b in ac_], float); ys_ = np.array([b for a, b in ac_], float)
            tf_ = np.asarray(newF)[(npart_[np.asarray(newF)] == 2).all(1)]
            _, lump_ = _cc(_coo((np.ones(len(tf_) * 3), (tf_.reshape(-1), tf_[:, [1, 2, 0]].reshape(-1))), shape=(len(newP), len(newP))), directed=False)
            posed_ = Ppose + d_new
            for l_ in np.unique(lump_[npart_ == 2]):
                m_ = (lump_ == l_) & (npart_ == 2); xm_ = 0.5 * (posed_[m_, 0].min() + posed_[m_, 0].max()) * 1000
                up_ = float(np.interp(xm_, xs_, ys_, left=0.0, right=0.0)); d_new[m_, 1] += up_ * 0.001
                teeth_up_.append([round(float(xm_), 2), round(up_, 3), int(m_.sum())])
            g_ = sel_ & (npart_ == 4); d_new[g_, 1] += np.interp(posed_[g_, 0] * 1000, xs_, ys_, left=0.0, right=0.0) * 0.001
            teeth_up_.sort()
        new_shapes = list(new_shapes) + [d_new]; names = list(names) + [nm_new]
        if shape_normals is not None:
            shape_normals = list(shape_normals) + [None]
        draw["mesh"].setdefault("extras", {})["targetNames"] = list(names)
        if "weights" in draw["mesh"]:
            draw["mesh"]["weights"] = list(draw["mesh"]["weights"]) + [0.0]
        far_ = np.linalg.norm(d_new, axis=1)
        report["laughLowerRow"] = {"name": nm_new, "atPose": llr["atPose"], "pitchDeg": float(llr.get("pitchDeg", 0)), "axisBehindFrontMm": float(llr.get("axisBehindFrontMm", 0)),
                                   "rollDeg": float(llr.get("rollDeg", 0)), "rollAtXMm": float(llr.get("rollAtXMm", 0)),
                                   "pointsWithAStep": int((far_ > 1e-9).sum()), "byPart": {int(p_): int(((far_ > 1e-9) & (npart_ == p_)).sum()) for p_ in np.unique(npart_)},
                                   "greatestStepMm": round(float(far_.max()) * 1000, 3), "frontTopsUpMm": round(float(d_new[npart_ == 2][np.argmax(Ppose[npart_ == 2][:, 2]), 1]) * 1000, 3),
                                   "shapesAfter": len(names)}
        if ac_:
            report["laughLowerRow"]["alongCrestMm"] = ac_; report["laughLowerRow"]["teethUp"] = teeth_up_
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
    draw["mesh"].setdefault("extras", {})["mouthInside"] = {"by": "pipeline/mouth/fit_mouth.py", "triangles": int(len(PF) + len(band) - n_left), "points": int(n_add), "loopPoints": int(L),
                                                       "texelLinear": [float(x) for x in texel]}
    size = rw.write(a.out)

    tp2 = new_part[newF].max(1)
    report["after"] = {"triangles": int(len(newF)), "points": int(len(newP)), "bytes": int(size),
                       "pieceTriangles": int(len(PF) + len(band) - n_left), "piecePoints": int(n_add), "bandTriangles": int(len(band)),
                       "byPart": {str(p): int((tp2 == p).sum()) for p in MOUTH_PARTS}}
    report["fit"] = {k: fit[k] for k in ("scale", "origin", "pitchDegrees", "lowerShiftMm", "upperShiftMm", "lowerFollowsLip", "lowerFollowsLipIn", "lowerFollowsLipBack", "lowerRowUpAtJawOpenMm", "lowerRowUpMm", "ringFollowsLips") if k in fit}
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
                steep = {}
                if _flesh.STEEP_RAYS:
                    # a head whose lips are one sheet thick (the fit's `steepRays`): the count above is odd for every
                    # ray that leaves through the overlap of the shut lips. Beside it, the count the room was made by:
                    # a point counts only if rays 10 degrees up and 10 degrees down are odd as well.
                    steep = {"pointsBySteepRays": int(_flesh.flesh_mask(Pp, soft, Pp[hard]).sum())}
                through[nm] = {"points": int(cnt), **steep, "byPart": by, "farthestFromASoftPointMm": round(float(dist.max()) * 1000, 2),
                               "boxInThePieceMm": [[round(float(x), 1) for x in inpiece.min(0)], [round(float(x), 1) for x in inpiece.max(0)]]}
                continue
        through[nm] = {"points": 0}
    report["throughTheFlesh"] = through
    if a.report:
        json.dump(report, open(a.report, "w"), indent=1)
    print(json.dumps(report))


if __name__ == "__main__":
    main()
