def laugh_brow(pos, tris, move, tg2, names, C):
    """a shape of the laugh's own, C["name"], which lets the cocked left brow down (lead's B1392 (5), B1394 (1)): the showing skin of
    his left brow slides down by dropM, the forehead above it stretching to nothing at foreheadFadeToYM. The skin under the brow comes
    down with it whole, down to wholeOverTheLidM over the upper lid's rest edge (lidEdgeYM by x, plus lidOverM), and from there to
    that edge it closes up evenly, so the lid's edge keeps its place and the opening of the eye is not this shape's. (The row the
    faces' owner's reader has for the left brow, measureBrowRidgeMeans, reads the head's skin 12 to 40 mm over the eyeball's middle:
    on this head that is the skin UNDER his cocked brow, whose hair starts 31 to 46 mm over it, so the row is met only where that
    skin comes down too.) Nothing moves right of acrossM[0] (the right brow keeps its place), past outerM[1] at the temple or behind
    backM[0]. The tables by x (xM: lidEdgeYM, browLowYM, browTopYM) were read off the film head as laid: the upper lid's edge (the
    point eyeBlinkLeft moves down the most), and the brow's own points' lowest and highest less and plus 2 mm. A point goes down by
    its share and follows the front skin's height there (the largest z over (x, y), smoothed over smoothM) by at most followMost of
    its drop, so the brow rides the ridge and does not dive into the socket. It is a new shape with no shape of the old head to be
    held against, so the tear rule is read with nothing before: no edge of the head parts in it by over shapeTornOverM less
    underTheTearRuleByM; where the net is too coarse for the whole drop a point takes less. Returns the moved points, their moves and
    the record."""
    n = len(pos); x, y, z = pos[:, 0], pos[:, 1], pos[:, 2]; ss = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    lid = np.interp(x, C["xM"], C["lidEdgeYM"]) + C["lidOverM"]; low = np.minimum(np.interp(x, C["xM"], C["browLowYM"]), lid + C["wholeOverTheLidM"]); top = np.interp(x, C["xM"], C["browTopYM"])
    wy = np.where(y < low, np.clip((y - lid) / (low - lid), 0, 1), np.where(y <= top, 1.0, 1 - ss(top, np.full(n, C["foreheadFadeToYM"]), y)))
    w0 = wy * ss(C["acrossM"][0], C["acrossM"][1], x) * (1 - ss(C["outerM"][0], C["outerM"][1], x)) * ss(C["backM"][0], C["backM"][1], z) * move
    # the front skin's height over (x, y) on a grid: the largest z of the showing skin's triangles there, holes filled and smoothed
    cell = C["gridM"]; x0, y0 = C["acrossM"][0] - 0.004, 0.0; nx = int(round((C["outerM"][1] + 0.004 - x0) / cell)) + 1; ny = int(round((C["foreheadFadeToYM"] + 0.004 - y0) / cell)) + 1
    Z = np.full((ny, nx), -np.inf); gx = (x - x0) / cell; gy = (y - y0) / cell
    for a, b, c in tris[move[tris].all(1)]:
        xs = gx[[a, b, c]]; ys = gy[[a, b, c]]
        i0 = max(int(np.ceil(xs.min())), 0); i1 = min(int(np.floor(xs.max())), nx - 1); j0 = max(int(np.ceil(ys.min())), 0); j1 = min(int(np.floor(ys.max())), ny - 1)
        den = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
        if i0 > i1 or j0 > j1 or abs(den) < 1e-12:
            continue
        X_, Y_ = np.meshgrid(np.arange(i0, i1 + 1), np.arange(j0, j1 + 1))
        u0 = ((ys[1] - ys[2]) * (X_ - xs[2]) + (xs[2] - xs[1]) * (Y_ - ys[2])) / den; u1 = ((ys[2] - ys[0]) * (X_ - xs[2]) + (xs[0] - xs[2]) * (Y_ - ys[2])) / den; u2 = 1 - u0 - u1
        ins = (u0 >= -1e-9) & (u1 >= -1e-9) & (u2 >= -1e-9); zz = u0 * z[a] + u1 * z[b] + u2 * z[c]; sub = Z[j0:j1 + 1, i0:i1 + 1]; sub[ins] = np.maximum(sub[ins], zz[ins])
    has = np.isfinite(Z); s_ = C["smoothM"] / cell; Z = ndimage.gaussian_filter(np.where(has, Z, 0.0), s_) / np.maximum(ndimage.gaussian_filter(has.astype(np.float64), s_), 1e-9)
    def at(yq):
        fx = np.clip(gx, 0, nx - 1.001); fy = np.clip((yq - y0) / cell, 0, ny - 1.001); i = fx.astype(int); j = fy.astype(int); u = fx - i; v = fy - j
        return Z[j, i] * (1 - u) * (1 - v) + Z[j, i + 1] * u * (1 - v) + Z[j + 1, i] * (1 - u) * v + Z[j + 1, i + 1] * u * v
    E = np.unique(np.sort(np.vstack([tris[:, [0, 1]], tris[:, [1, 2]], tris[:, [2, 0]]]), axis=1), axis=0); E = E[E[:, 0] != E[:, 1]]
    most = K["shapeTornOverM"] - C["underTheTearRuleByM"]; step = most / (C["dropM"] * np.sqrt(1 + C["followMost"] ** 2)); rounds = 0
    while True:                                                        # the largest shares under w0 that part no edge by over the rule
        w = w0.copy()
        for _ in range(600):
            was = w.copy(); np.minimum.at(w, E[:, 0], w[E[:, 1]] + step); np.minimum.at(w, E[:, 1], w[E[:, 0]] + step)
            if np.abs(was - w).max() < 1e-9:
                break
        d = np.zeros((n, 3)); d[:, 1] = -C["dropM"] * w; f_ = C["followMost"] * C["dropM"] * w; d[:, 2] = np.where(w > 0, np.clip(at(y + d[:, 1]) - at(y), -f_, f_), 0.0)
        j = np.linalg.norm(d[E[:, 0]] - d[E[:, 1]], axis=1); rounds += 1
        if j.max() <= most or rounds >= 40:
            break
        step *= 0.97
    ix = np.where(np.linalg.norm(d, axis=1) >= K["leastMoveStoredM"])[0]
    # turned: the showing skin's triangles that face the other way than at rest, with the shape alone at 1 and in the pose without and with it
    ts = tris[move[tris].all(1)]; nr = lambda Q: np.cross(Q[ts[:, 1]] - Q[ts[:, 0]], Q[ts[:, 2]] - Q[ts[:, 0]]); n0 = nr(pos.astype(np.float64))
    Qp = pos.astype(np.float64).copy()
    for nm, w_ in C["pose"].items():
        Qp[tg2[names.index(nm)][0]] += w_ * tg2[names.index(nm)][1]
    turned = lambda Q: int(((nr(Q) * n0).sum(1) < 0).sum())
    rec = {"name": C["name"], "dropMm": round(C["dropM"] * 1e3, 2), "pointsMoved": int(len(ix)), "pointsThatTookLessThanTheirShare": int((w < w0 - 1e-6).sum()), "largestMoveMm": round(float(np.linalg.norm(d, axis=1).max() * 1e3), 2),
           "movesAlongZMm": [round(float(d[:, 2].min() * 1e3), 2), round(float(d[:, 2].max() * 1e3), 2)], "anEdgesPartingMostMm": round(float(j.max() * 1e3), 2),
           "edgesPartingOverTheTearRuleWithNothingBefore": int((j > K["shapeTornOverM"]).sum()), "roundsOfTheRule": rounds,
           "showingTrianglesTurned": {"byTheShapeAloneAt1": turned(pos + d), "inThePoseWithoutIt": turned(Qp), "inThePoseWithItAt1": turned(Qp + d)},
           "bytesOfItsMoves": int(len(ix)) * (12 + (2 if n < 65536 else 4))}
    return ix, d[ix], rec


