#!/usr/bin/env python3
# Draws a fitted head's mouth by its own triangles (no game, no light rig) and counts, for a face and a view:
#   - seeThrough: pixels inside the lips' opening where the first front of a triangle met (the heads' materials show
#     fronts only, so backs are passed through as the game passes through them) is nothing at all, or skin that is
#     not the lips in front (the head's far side);
#   - what the opening shows: upper teeth, lower teeth, tongue, gums, hollow, in pixels, and the visible upper
#     teeth's height over the opening's height down the middle (bar 3).
# The views are the proof's: seat (the player's eye, 1.757 m off and 0.05 m above the mouth, 3 times the seat's
# picture at 1080 lines), front (level, 6 times), and both three-quarter views (40 degrees round, 6 times).
#   python3 pipeline/mouth/look.py --man sal --tier film --glb public/assets/men/sal-head.film.glb [--png out.png]
import argparse, json, math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio

HERE = os.path.dirname(os.path.abspath(__file__))
SEAT_FOV, LINES, DIST = 70.0, 1080, 1.757
VIEWS = {"seat": (0.0, 0.05, 3.0), "front": (0.0, 0.0, 6.0), "left34": (40.0, 0.0, 6.0), "right34": (-40.0, 0.0, 6.0)}


def posed(draw, face):
    P = draw["attrs"]["POSITION"].astype(float).copy()
    for nm, w in face.items():
        if nm in draw["names"]:
            P += w * draw["targets"][draw["names"].index(nm)]
    return P


def raster(P, F, centre, view, half_mm=(60, 50), cull=True):
    """First triangle met at each pixel of a window round `centre`. Returns ids (-1 none), depth along the view, and
    whether the triangle met shows its front."""
    yaw, up, times = VIEWS[view]
    a = math.radians(yaw)
    eye = centre + np.array([math.sin(a) * DIST, up, math.cos(a) * DIST])
    fwd = centre - eye; fwd /= np.linalg.norm(fwd)
    right = np.cross(fwd, [0, 1, 0]); right /= np.linalg.norm(right)
    upv = np.cross(right, fwd)
    f = (LINES / 2) / (math.tan(math.radians(SEAT_FOV) / 2) / times)   # pixels per unit of tan
    rel = P - eye
    zc = rel @ fwd
    sx = (rel @ right) / zc * f; sy = -(rel @ upv) / zc * f
    mm = f / DIST / 1000.0                                             # pixels a millimetre at the mouth
    W, H = int(2 * half_mm[0] * mm), int(2 * half_mm[1] * mm)
    sx = sx + W / 2; sy = sy + H / 2
    ids = -np.ones((H, W), np.int64); depth = np.full((H, W), np.inf); front = np.zeros((H, W), bool)
    T = np.stack([sx[F], sy[F]], -1)
    lo = np.floor(T.min(1)).astype(int); hi = np.ceil(T.max(1)).astype(int)
    ok = (hi[:, 0] >= 0) & (lo[:, 0] < W) & (hi[:, 1] >= 0) & (lo[:, 1] < H)
    for t in np.nonzero(ok)[0]:
        (x0, y0), (x1, y1), (x2, y2) = T[t]
        area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(area) < 1e-12 or (cull and area > 0):   # the game's material shows fronts only
            continue
        ax, bx = max(lo[t, 0], 0), min(hi[t, 0], W - 1); ay, by = max(lo[t, 1], 0), min(hi[t, 1], H - 1)
        if ax > bx or ay > by:
            continue
        xs, ys = np.meshgrid(np.arange(ax, bx + 1) + 0.5, np.arange(ay, by + 1) + 0.5)
        w0 = ((x1 - xs) * (y2 - ys) - (x2 - xs) * (y1 - ys)) / area
        w1 = ((x2 - xs) * (y0 - ys) - (x0 - xs) * (y2 - ys)) / area
        w2 = 1 - w0 - w1
        inside = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not inside.any():
            continue
        z = w0 * zc[F[t, 0]] + w1 * zc[F[t, 1]] + w2 * zc[F[t, 2]]
        sub = depth[ay:by + 1, ax:bx + 1]
        win = inside & (z < sub)
        sub[win] = z[win]; ids[ay:by + 1, ax:bx + 1][win] = t
        front[ay:by + 1, ax:bx + 1][win] = area < 0     # y runs down the picture: a front shows clockwise here
    return ids, depth, front, (sx, sy, zc, mm)


def winds(poly, W, H):
    """Which pixel middles the closed line `poly` goes round (its winding number is not 0). A lip loop crosses itself
    where the skin's edge knots at a mouth corner (Sal's left corner holds seven of its points within 1.5 mm and a
    spur 6 mm long); counting crossings odd or even calls the inside of such a knot outside, the winding number
    does not."""
    ys, xs = np.mgrid[0:H, 0:W]
    px = xs + 0.5; py = ys + 0.5
    wn = np.zeros((H, W), np.int32)
    for (x0, y0), (x1, y1) in zip(poly, np.roll(poly, -1, 0)):
        left = (x1 - x0) * (py - y0) - (px - x0) * (y1 - y0)
        wn += ((y0 <= py) & (y1 > py) & (left > 0)).astype(np.int32)
        wn -= ((y0 > py) & (y1 <= py) & (left < 0)).astype(np.int32)
    return wn != 0


def look(draw, face, view, part, loop_rows, png=None, colour=None):
    P = posed(draw, face); F = draw["idx"].astype(np.int64)
    loop = P[loop_rows]
    centre = loop.mean(0)
    ids, depth, front, (sx, sy, zc, mm) = raster(P, F, centre, view)
    H, W = ids.shape
    # the lips' opening: the loop's own outline on the picture
    poly = np.stack([sx[loop_rows], sy[loop_rows]], -1)
    inside = winds(poly, W, H)
    tri_part = part[F].max(1)
    seen = np.where(ids >= 0, tri_part[np.clip(ids, 0, None)], -1)
    hollow_far = zc[part == 5].max() if (part == 5).any() else np.inf
    # the opening as the eye has it: inside the outline and not covered by skin lying in front of the hollow
    lips_in_front = (seen == 0) & (depth < zc[loop_rows].max() + 0.004) & front
    opening = inside & ~lips_in_front
    nothing = opening & (ids < 0)
    backs = opening & (ids >= 0) & ~front
    far_skin = opening & (seen == 0) & ~lips_in_front
    outside = ~inside & (seen >= 1) & front
    from scipy.ndimage import binary_dilation
    beyond = outside & ~binary_dilation(inside, structure=np.ones((3, 3), bool))     # more than a pixel off the outline
    out = {"pieceSeenOutsideTheLipsOutline": int(outside.sum()), "ofThoseMoreThanAPixelOffTheOutline": int(beyond.sum()), "openingPixels": int(opening.sum()), "nothing": int(nothing.sum()), "backOfATriangle": int(backs.sum()), "skinBehind": int(far_skin.sum()),
           "seeThrough": int((nothing | backs | far_skin).sum()), "pixelsAMillimetre": round(mm, 3),
           "shows": {k: int((opening & (seen == p) & front).sum()) for k, p in (("upperTeeth", 1), ("lowerTeeth", 2), ("tongue", 3), ("gums", 4), ("hollow", 5))}}
    # down the middle: the opening's height and the upper teeth's share of it (mean of the middle columns)
    cx = int(round(poly[:, 0].mean())); cols = slice(max(cx - int(4 * mm), 0), cx + int(4 * mm) + 1)
    oh = opening[:, cols].sum(0).astype(float); th = (opening & (seen == 1))[:, cols].sum(0).astype(float)
    # across: the share of the opening's columns that show upper teeth (B1400 (5))
    ocol = opening.any(0); tcol = (opening & (seen == 1) & front).any(0)
    out["across"] = {"openingWidthPx": int(ocol.sum()), "upperTeethWidthPx": int(tcol.sum()),
                     "upperTeethOverOpeningWidth": round(float(tcol.sum() / ocol.sum()), 3) if ocol.any() else None}
    out["middle"] = {"openingHeightPx": round(float(oh.mean()), 1), "upperTeethHeightPx": round(float(th.mean()), 1),
                     "upperTeethOverOpening": round(float(th.mean() / oh.mean()), 3) if oh.mean() > 0 else None}
    # the upper row as the eye has it: the teeth told apart, and the line their lower edges make
    up = opening & (seen == 1) & front
    colsum = up.sum(0); has = np.nonzero(colsum > 0)[0]
    if len(has) >= 5:
        span = colsum[has.min():has.max() + 1]
        runs = np.diff(np.concatenate([[0], (span > 0).astype(int), [0]]))
        low = np.array([np.nonzero(up[:, x])[0].max() for x in has], float)
        # a tooth is a run of columns; between two teeth the lower edge rises (a notch) or the row is cut through
        notch = (low[1:-1] < low[:-2] - 0.99) & (low[1:-1] < low[2:] - 0.99) if len(low) > 2 else np.array([])
        out["upperRow"] = {"widthPx": int(has.max() - has.min() + 1), "piecesCutApart": int((runs == 1).sum()),
                           "lowerEdgeSpanPx": round(float(low.max() - low.min()), 1), "lowerEdgeSpanMm": round(float((low.max() - low.min()) / mm), 2),
                           "notchesInTheLowerEdge": int(np.count_nonzero(np.diff(np.concatenate([[0], (low < np.convolve(low, np.ones(5) / 5, mode="same") - 0.6).astype(int), [0]])) == 1))}
    # between the canines, from the lip's lit edge down to the upper row's top: what stands there (B1383 (2) (i)).
    # The fold is skin whose face looks down by more than 30 degrees (it is lit from above, so it reads dark).
    ut = np.nonzero(part == 1)[0]
    if len(ut) and up.any():
        xm = P[ut, 0] - np.median(P[ut, 0]); half = 0.62 * np.abs(xm).max()        # the canines' middles
        near = ut[np.abs(np.abs(xm) - half) < 0.0015]
        c0, c1 = (int(np.floor(sx[near].min())), int(np.ceil(sx[near].max()))) if len(near) else (0, W - 1)
        nrm = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-12)
        down = np.where(ids >= 0, nrm[np.clip(ids, 0, None), 1] < -0.5, False)
        cnt = {"hollow": 0, "gums": 0, "tongue": 0, "lowerTeeth": 0, "skinFacingDown": 0}; cols = 0; deepest = 0
        for x in range(max(c0, 0), min(c1, W - 1) + 1):
            rows = np.nonzero(up[:, x])[0]
            if not len(rows):
                continue
            cols += 1; top = rows.min(); run = 0
            for y in range(top - 1, -1, -1):
                s_ = seen[y, x]
                if s_ == 0 and not down[y, x]:
                    break                                   # the lip's lit face
                key = {0: "skinFacingDown", 2: "lowerTeeth", 3: "tongue", 4: "gums", 5: "hollow"}.get(int(s_))
                if key is None:
                    break
                cnt[key] += 1; run += 1
            deepest = max(deepest, run)
        out["betweenLipAndUpperRow"] = {"columnsBetweenTheCanines": cols, **cnt, "deepestMm": round(deepest / mm, 2)}
    if png:
        from PIL import Image
        col = colour if colour is not None else np.ones((len(P), 3))
        n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
        lit = 0.35 + 0.65 * np.clip(np.abs(n @ np.array([0.25, 0.45, 0.86])), 0, 1)
        img = np.zeros((H, W, 3)); img[:] = (0.0, 0.9, 0.0)
        hit = ids >= 0
        img[hit] = col[F[ids[hit], 0]] * lit[ids[hit], None]
        img[hit & ~front] = (1.0, 0.0, 1.0)
        img[outside] = (0.0, 1.0, 1.0)                    # the piece seen outside the lips' outline
        img = np.clip(img, 0, 1) ** (1 / 2.2)
        Image.fromarray((img * 255).astype(np.uint8)).resize((W * 2, H * 2), Image.LANCZOS).save(png)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--man", required=True); ap.add_argument("--tier", required=True); ap.add_argument("--glb", required=True)
    ap.add_argument("--faces", default=None); ap.add_argument("--views", default="seat,front,left34,right34"); ap.add_argument("--png", default=None)
    ap.add_argument("--out", default=None)
    a = ap.parse_args()
    fit = json.load(open(os.path.join(HERE, "fit", f"{a.man}.json")))
    if "seat" in fit:   # where the player's eye is from this man's mouth (Sal's stands above; the others sit to the sides)
        global DIST
        DIST = fit["seat"]["distanceM"]; VIEWS["seat"] = (fit["seat"]["yawDegrees"], fit["seat"]["upM"], 3.0)
    g, b = glbio.load(a.glb); draw = glbio.read_draw(g, b, fit.get("headNode", "head"))
    part = np.round(draw["attrs"]["_PART"][:, 0]).astype(int)
    F = draw["idx"]
    n_add = draw["mesh"]["extras"]["mouthInside"]["points"]; L = draw["mesh"]["extras"]["mouthInside"]["loopPoints"]
    loop_rows = np.arange(len(part) - L, len(part))
    col = None
    if "COLOR_0" in draw["attrs"]:
        col = draw["attrs"]["COLOR_0"][:, :3].astype(float).copy()
        tx = np.array(draw["mesh"]["extras"]["mouthInside"].get("texelLinear", [1, 1, 1]))
        piece = np.arange(len(part)) >= len(part) - n_add
        col[piece] *= tx; col[~piece] = (0.55, 0.36, 0.27)
    faces = {"rest": {}, **fit.get("faces", {})}
    res = {}
    for nm in (a.faces.split(",") if a.faces else faces):
        for view in a.views.split(","):
            png = f"{a.png}.{nm}.{view}.png" if a.png else None
            res[f"{nm}.{view}"] = look(draw, faces[nm], view, part, loop_rows, png, col)
    if a.out:
        json.dump(res, open(a.out, "w"), indent=1)
    print(json.dumps(res))


if __name__ == "__main__":
    main()
