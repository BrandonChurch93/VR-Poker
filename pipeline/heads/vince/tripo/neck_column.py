"""The head's own neck under his cut, ended inside the body's collar (lead's B1296 (2)).

The fit used to hang a straight column from his cut to the old head's ring at y -0.244, 62 to 68 mm under the collar's
top edge, coloured by the angle round the neck alone. This lays the same column's places anew, in the head mesh's own
frame about the upright line through the head bone, from what body_neck.json holds of the body:

  where the cut stands inside the wall's line (the wall's least radius less `wallClearM`), a place of the cut runs
  down a curve that leaves along his own surface's line and ends `underTopM` under the collar's top edge, `stubClearM`
  outside the body's pale stub and never nearer than `wallClearM` to the collar's wall;
  where the cut stands OUTSIDE the wall's line (his under-chin's rear edge and the jaw's corners, in front of the
  body's collar), the first row stays on the cut's edge, the second is the line's crossing place, inside the wall's
  line and so high that the straight way to it from the edge passes `rimOverM` over the top edge at the wall's
  outer face (level with the edge where the edge itself stands that high; `crossMostOverTopM` over the top edge at
  most), and the rest is a tube from the crossing place down to the same foot. fit_head.py sets every point of the
  tube that a triangle ties to a point at or over the cut on its line's crossing place, so no straight edge of a
  triangle runs from outside the wall to under its top edge.

Colours: his own skin's, from `colourFromM` to `colourToM` above the cut in the same sector, taken back and forth
(mirrored about the cut) by the distance run down the column, so the neck carries his skin's own mottling in both
directions and not one colour a sector.
"""
import numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree


def _unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


class Body:
    def __init__(self, t):
        self.ax = np.array(t["axisXZM"], dtype=np.float64); self.ang = np.array(t["angleDeg"], dtype=np.float64)
        self.step = float(self.ang[1] - self.ang[0])
        self.top_hi = np.array(t["collarTopYHighestM"]); self.top_lo = np.array(t["collarTopYLowestM"])
        f = lambda A: np.array([[np.nan if v is None else v for v in row] for row in A], dtype=np.float64)
        self.wl = np.array(t["wallLevelsYM"]); self.w_least = self._fill(f(t["wallRadiusLeastM"])); self.w_most = self._fill(f(t["wallRadiusMostM"]))
        self.sl = np.array(t["stubLevelsYM"]); self.stub = self._fill(f(t["stubRadiusMostM"]))

    @staticmethod
    def _fill(A):
        """a level over the top edge takes the first level's number under it (the wall leans outward going down)"""
        A = A.copy()
        for r in A:
            ok = np.where(np.isfinite(r))[0]
            r[:ok[0]] = r[ok[0]]; r[ok[-1] + 1:] = r[ok[-1]]
            bad = ~np.isfinite(r)
            if bad.any():
                r[bad] = np.interp(np.where(bad)[0], np.where(~bad)[0], r[~bad])
        return A

    def _at(self, th):
        f = ((np.asarray(th) - self.ang[0]) / self.step) % len(self.ang); i0 = np.floor(f).astype(int) % len(self.ang); return i0, (i0 + 1) % len(self.ang), f - np.floor(f)

    def by_angle(self, A, th):
        i0, i1, w = self._at(th); return A[i0] * (1 - w) + A[i1] * w

    def by_angle_level(self, A, levels, th, y):
        i0, i1, w = self._at(th)
        g = np.clip((levels[0] - np.asarray(y)) / (levels[0] - levels[-1]) * (len(levels) - 1), 0, len(levels) - 1)
        j0 = np.floor(g).astype(int); j1 = np.minimum(j0 + 1, len(levels) - 1); v = g - j0
        return (A[i0, j0] * (1 - v) + A[i0, j1] * v) * (1 - w) + (A[i1, j0] * (1 - v) + A[i1, j1] * v) * w


def ring_order(low_r, middle, half):
    """the cut's places in the order round the ring: by the angle still_head.py gave each on the old head's ring"""
    a = np.arctan2((low_r[:, 0] - middle[0]) / half[0], (low_r[:, 2] - middle[1]) / half[1])
    return np.argsort(a, kind="stable")


def dense_ring(top_r, low_r, order, between):
    """`between` places for every one of the ring, straight between neighbours: the cut's line and the old ring's"""
    t, l = top_r[order], low_r[order]; f = (np.arange(between) / between)[None, :, None]
    td = (t[:, None] * (1 - f) + np.roll(t, -1, axis=0)[:, None] * f).reshape(-1, 3)
    ld = (l[:, None] * (1 - f) + np.roll(l, -1, axis=0)[:, None] * f).reshape(-1, 3)
    return td, ld


def column(top_d, H, Kh, above, Ch, body, cfg, rows):
    """places (rows, n, 3), facings, colours of the new column hung from the dense cut line top_d; and what was done"""
    B = Body(body); n = len(top_d); ax = B.ax
    d = np.c_[top_d[:, 0] - ax[0], top_d[:, 2] - ax[1]]; r0 = np.linalg.norm(d, axis=1); u = d / r0[:, None]; y0 = top_d[:, 1]
    th = np.degrees(np.arctan2(d[:, 0], d[:, 1]))
    top_hi, top_lo = B.by_angle(B.top_hi, th), B.by_angle(B.top_lo, th)
    w_least0 = B.by_angle_level(B.w_least, B.wl, th, y0); w_most0 = B.by_angle_level(B.w_most, B.wl, th, y0)
    over = y0 >= top_hi + cfg["rimOverM"]
    out = ~over & (r0 > w_least0 - cfg["wallClearM"])                   # under the top edge and not inside the wall
    web = np.zeros(n, bool)
    # the crossing place of a line whose cut stands outside the wall's line
    rim = top_hi + cfg["rimOverM"]; rc = B.by_angle_level(B.w_least, B.wl, th, top_hi) - cfg["wallClearM"]; w_out = B.by_angle_level(B.w_most, B.wl, th, top_hi)
    cross = r0 > rc
    yc = np.where(y0 >= rim, y0, y0 + (rim - y0) * (r0 - rc) / np.maximum(r0 - w_out - cfg["crossClearM"], 1e-4))
    capped = cross & (yc > top_hi + cfg["crossMostOverTopM"]); yc = np.minimum(yc, top_hi + cfg["crossMostOverTopM"])
    # no lower than any line's within crossEvenPlaces of it, and no further out
    k_ = int(cfg["crossEvenPlaces"]); yc = ndimage.maximum_filter1d(np.where(cross, yc, -np.inf), 2 * k_ + 1, mode="wrap"); rc = ndimage.minimum_filter1d(rc, 2 * k_ + 1, mode="wrap")
    yc = np.where(cross, np.maximum(yc, np.where(y0 >= rim, y0, rim)), y0)
    dive = ~cross
    # his surface's own line at the cut, in each place's upright half plane: from his skin a little over the cut to the cut
    skin = np.where((Kh == 1) & (above > cfg["lineFromM"][0]) & (above < cfg["lineFromM"][1]))[0]
    _, nb = cKDTree(H[skin]).query(top_d, k=cfg["lineNearest"])
    c = H[skin][nb].mean(1); cr = ((c[:, [0, 2]] - ax[None]) * u).sum(1)
    t0 = np.c_[r0 - cr, y0 - c[:, 1]]
    t0 = ndimage.gaussian_filter1d(t0, cfg["lineEvenPlaces"], axis=0, mode="wrap"); t0 = _unit(t0)
    t0[:, 1] = np.minimum(t0[:, 1], -cfg["lineLeastDown"]); t0 = _unit(t0)
    yf = top_lo - cfg["underTopM"]; rf = B.by_angle_level(B.stub, B.sl, th, yf) + cfg["stubClearM"]
    rf = ndimage.gaussian_filter1d(rf, cfg["footEvenPlaces"], mode="wrap"); yf = ndimage.gaussian_filter1d(yf, cfg["footEvenPlaces"], mode="wrap")
    R = np.zeros((rows, n)); Y = np.zeros((rows, n)); fine = np.linspace(0, 1, 4 * rows)
    h00 = 2 * fine ** 3 - 3 * fine ** 2 + 1; h10 = fine ** 3 - 2 * fine ** 2 + fine; h01 = -2 * fine ** 3 + 3 * fine ** 2; h11 = fine ** 3 - fine ** 2
    tt = np.linspace(0, 1, rows)
    for j in range(n):
        if cross[j]:
            # the cut stands outside the wall's line here: the first row stays on the cut's edge, the second is the
            # crossing place (inside the wall's line, so high that the straight way to it from the edge passes a rim's
            # clearance over the top edge), and the rest is the tube from there down to the foot
            ty = np.linspace(yc[j], yf[j], 4 * rows)
            wl_ = B.by_angle_level(B.w_least, B.wl, np.full(len(ty), th[j]), ty) - cfg["wallClearM"]
            st_ = B.by_angle_level(B.stub, B.sl, np.full(len(ty), th[j]), ty) + cfg["stubLeastM"]
            f_ = np.linspace(0, 1, len(ty)) ** 2
            tr = np.maximum(rc[j] * (1 - f_) + rf[j] * f_, np.minimum(st_, wl_)); tr = np.minimum(tr, np.minimum(wl_, rc[j]))
            s = np.r_[0, np.cumsum(np.hypot(np.diff(tr), np.diff(ty)))]; t1 = np.linspace(0, 1, rows - 1)
            R[0, j] = r0[j]; Y[0, j] = y0[j]
            R[1:, j] = np.interp(t1 * s[-1], s, tr); Y[1:, j] = np.interp(t1 * s[-1], s, ty)
            continue
        p0 = np.array([r0[j], y0[j]]); p1 = np.array([rf[j], yf[j]]); L = np.linalg.norm(p1 - p0)
        d1 = _unit(_unit(p1 - p0) + np.array([0.0, -1.0]) * cfg["footDown"])
        q = h00[:, None] * p0 + h10[:, None] * t0[j] * L * cfg["lineReach"] + h01[:, None] * p1 + h11[:, None] * d1 * L * cfg["lineReach"]
        q[:, 1] = np.minimum.accumulate(q[:, 1])                            # never back up
        # under the level a rim's clearance over the top edge: inside the wall by wallClearM; and outside the stub
        low = q[:, 1] < top_hi[j] + cfg["rimOverM"]
        wl_ = B.by_angle_level(B.w_least, B.wl, np.full(len(q), th[j]), q[:, 1]) - cfg["wallClearM"]
        q[low, 0] = np.minimum(q[low, 0], wl_[low])
        st_ = B.by_angle_level(B.stub, B.sl, np.full(len(q), th[j]), q[:, 1]) + cfg["stubLeastM"]
        deep = q[:, 1] < y0[j] - cfg["stubFromUnderCutM"]
        q[deep, 0] = np.maximum(q[deep, 0], np.minimum(st_[deep], wl_[deep]))
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
        if s[-1] < 1e-9:
            q = np.stack([p0, p0 + np.array([-cfg["noRunM"], 0.0])]); s = np.array([0.0, cfg["noRunM"]])
        R[:, j] = np.interp(tt * s[-1], s, q[:, 0]); Y[:, j] = np.interp(tt * s[-1], s, q[:, 1])
    P = np.stack([ax[0] + R * u[None, :, 0], Y, ax[1] + R * u[None, :, 1]], axis=2)
    P[0] = top_d
    # how far each place has run down its column
    run = np.r_[np.zeros((1, n)), np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=2), axis=0)]
    # facings: across the sheet, outward (away from the upright line; a level lip faces down)
    di = np.gradient(P, axis=0); dj = (np.roll(P, -1, axis=1) - np.roll(P, 1, axis=1))
    N = np.cross(dj, di); rad3 = np.stack([np.broadcast_to(u[None, :, 0], R.shape), np.zeros_like(R), np.broadcast_to(u[None, :, 1], R.shape)], axis=2)
    side = np.sign((_unit(N) * rad3).sum(2)[:, dive].mean()) if dive.any() else 1.0
    N = _unit(N * side); bad = ~np.isfinite(N).all(2) | (np.linalg.norm(N, axis=2) < 0.5)
    N[bad] = rad3[bad]
    # a crossing line's sheet from the cut's edge to its crossing place lies near level and would face down, a dark
    # notch over the rim under the room's light from above: its two rows take the facing of the tube's top under them
    k_ = min(int(cfg["crossFacingFromRow"]), rows - 1)
    N[:k_, cross] = N[k_, cross][None]
    for _ in range(cfg["facingEvenings"]):
        N = _unit(N + 0.25 * (np.roll(N, 1, axis=1) + np.roll(N, -1, axis=1) + np.r_[N[:1], N[:-1]] + np.r_[N[1:], N[-1:]]))
    # colours: his skin's over the cut in the same sector, mirrored about the cut by the run
    cf, ct = cfg["colourFromM"], cfg["colourToM"]
    band = np.where((Kh == 1) & (above > cf - 0.001) & (above < ct + 0.001))[0]
    hb = H[band]; hd = np.c_[hb[:, 0] - ax[0], hb[:, 2] - ax[1]]; hth = np.arctan2(hd[:, 0], hd[:, 1]); arm = cfg["colourArmM"]
    # a place of his skin by its sector (as a point on a circle of colourArmM, so the ring closes) and its height over the cut
    tree = cKDTree(np.c_[arm * np.sin(hth), arm * np.cos(hth), above[band]])
    span = ct - cf; ph = (run / span) % 2.0; up = cf + span * np.where(ph > 1, 2 - ph, ph)
    thr = np.radians(th)[None, :].repeat(rows, 0)
    _, nb = tree.query(np.c_[arm * np.sin(thr).ravel(), arm * np.cos(thr).ravel(), up.ravel()], k=cfg["colourNearest"])
    C = Ch[band][nb].mean(1).reshape(rows, n, 3)
    rec = {"places": int(rows * n), "placesRoundTheCut": int(n),
           "cutPlacesUnderTheTopEdgeAndNotInsideTheWall": int(out.sum()), "cutPlacesOutsideTheWallsLine": int(cross.sum()), "cutPlacesRunStraightDown": int(dive.sum()),
           "crossingPlaceOverTheTopEdgeMm": [round(float((yc - top_hi)[cross].min()) * 1e3, 2), round(float((yc - top_hi)[cross].max()) * 1e3, 2)] if cross.any() else None,
           "crossingPlacesHeldAtTheMost": int(capped.sum()),
           "runMmLeastMost": [round(float(run[-1].min()) * 1e3, 2), round(float(run[-1].max()) * 1e3, 2)],
           "footYMm": [round(float(Y[-1][dive].min()) * 1e3, 1), round(float(Y[-1][dive].max()) * 1e3, 1)] if dive.any() else None,
           "footRadiusMm": [round(float(R[-1][dive].min()) * 1e3, 1), round(float(R[-1][dive].max()) * 1e3, 1)] if dive.any() else None}
    return P, N, C, run, {"out": out, "web": web, "dive": dive, "topHi": top_hi, "cross": cross}, rec


def through_wall(tris, body, n=14, give=0.0):
    """of triangles (m, 3, 3): which pass through the collar's wall: a place of the triangle lies between the wall's least
    and most radius at its angle and level, under the top edge"""
    B = Body(body); ax = B.ax; hit = np.zeros(len(tris), bool)
    for a in range(n + 1):
        for b in range(n + 1 - a):
            w = np.array([a, b, n - a - b]) / n; p = (tris * w[None, :, None]).sum(1)
            d = np.c_[p[:, 0] - ax[0], p[:, 2] - ax[1]]; r = np.linalg.norm(d, axis=1); th = np.degrees(np.arctan2(d[:, 0], d[:, 1]))
            hit |= (p[:, 1] < B.by_angle(B.top_hi, th) + give) & (r > B.by_angle_level(B.w_least, B.wl, th, p[:, 1]) - give) & (r < B.by_angle_level(B.w_most, B.wl, th, p[:, 1]) + give)
    return hit



def over_the_rim(Y, tris, first, body, cfg):
    """the first ring's points lifted so far that the straight way from every point of the cut's edge a triangle ties
    them to passes `rimOverM` over the collar's top edge at the wall's outer face (B1350 (3)).

    column() sets a line's crossing place by that line's own place of the cut. A point of the first ring sits on the
    crossing place of the line it is nearest, and a triangle may tie it to a point of the cut's edge a ring's step
    further round, which stands lower and outside the wall (MEASURED on rough, at the jaw's right corner: an edge
    point 1.7 mm under the top edge and outside the wall tied to a crossing place 2.7 mm over it, level with ITS line's
    cut: the straight way between them passed through the wall 0.5 mm under its rim with the head turned 30 degrees
    to his left). The height is column()'s own rule, read from the edge point to the first ring's point, and held at
    `crossMostOverTopM` over the top edge like it. No point of the cut's edge moves.
    A point rises `liftMostM` at most: MEASURED on rough, with no such bound one point rose 17.3 mm and one 10.5 mm and
    the pocket under them drew as a dark notch at the cut's edge from the seat at rest and turned 30 degrees to his left.
    Returns the points lifted and their new heights."""
    B = Body(body); ax = B.ax
    q = np.concatenate([np.repeat(t[first[t]], (~first[t]).sum()) for t in tris] or [np.zeros(0, int)]).astype(int)
    p = np.concatenate([np.tile(t[~first[t]], first[t].sum()) for t in tris] or [np.zeros(0, int)]).astype(int)
    if not len(q):
        return q, np.zeros(0)
    dp = np.c_[Y[p, 0] - ax[0], Y[p, 2] - ax[1]]; rp = np.linalg.norm(dp, axis=1); th = np.degrees(np.arctan2(dp[:, 0], dp[:, 1])); yp = Y[p, 1]
    rq = np.hypot(Y[q, 0] - ax[0], Y[q, 2] - ax[1])
    top_hi = B.by_angle(B.top_hi, th); rim = top_hi + cfg["rimOverM"]
    rc = B.by_angle_level(B.w_least, B.wl, th, top_hi) - cfg["wallClearM"]; w_out = B.by_angle_level(B.w_most, B.wl, th, top_hi)
    out = (yp < rim) & (rp > rc) & (rq < rp)                               # an edge point under the rim's line and not inside the wall's line
    need = np.minimum(yp + (rim - yp) * (rp - rq) / np.maximum(rp - w_out - cfg["crossClearM"], 1e-4), top_hi + cfg["crossMostOverTopM"])
    need = np.minimum(need, Y[q, 1] + cfg["liftMostM"])
    y = Y[:, 1].copy(); np.maximum.at(y, q[out], need[out])
    up = np.where(y > Y[:, 1] + 1e-9)[0]
    return up, y[up]
