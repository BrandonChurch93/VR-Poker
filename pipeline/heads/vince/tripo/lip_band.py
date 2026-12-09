"""The band of the lower lip that the upper lip covers at rest, laid behind the lip's top line when the mouth opens
(lead's B2862 (3)(a), B2884 (3)(a)).

MEASURED on the pair of 85191cf93 at the laugh's still from the seat's eye (lip_crest_lit.py): the lit wedge under the
lower row is not a dip in the lower lip's outline. It is the band of skin where the lips touch at rest: between the
lower lip's front row (the lowest skin before the lips that meets skin behind them) and the lip's top line, 4.4 file
units tall at the middle and 0.4 to 2.5 at 6 to 12 units to each side. It stands on the lip's FRONT once the mouth
opens, with the facing it had at rest and with his file's dark texels of the lips' line on three of its points.

The step changes no rest place, no texel and no point's count. It adds a move to the shapes named in the step's
"shapes", each by its share. Lead's B2934 (1): jawOpen alone, share 2, so that the step is whole at jawOpen 0.5 (the
laugh's peak) and 0.84 made at speech's widest jaw of the nights (0.42); above jawOpen 0.5 the front row would stand
over the lip's top line, which lip_band_row.py and tests/faces.head.vince.test.ts watch:
  the front row and the lip's front under it (down to underM) rise, the row to the height of the lip's top line;
  the band's points go to a flat shelf shelfUnderM under that line, running back from the row.
Both fade to nothing from fullWithinM to halfWidthM to each side of the middle. The lip's top line itself stays at its
height, so the opening between the lips is not narrowed by it.

A trial, off unless the step names wallSlope (lead's B2969 (2)(b), by places): behind the front row the skin behind the
lips falls toward the hollow. A point of it that stands b behind the shelf's front edge stands, with the step whole, no
higher than the shelf less min(wallSlope * b, wallFallMostM); that fall is whole to wallFullM behind and fades to none at
wallDeepM; a point already under that stays. The front row and the points at the shelf's front edge keep their places.
With wallLeaves "theTopLine" (lead's B3121 (7), the trial that leaves the top line's points in place) the fall leaves
out the band's own points that stand within wallLeavesWithinM under the lip's top line at rest: the edge the far frame
shows as the lower lip's top keeps the shelf's height. With wallLeaves "theBand" it leaves out every point of the band.
"""
import numpy as np


def tuck(pos, tris, part, behind, tg, names, C):
    """pos n x 3 (the file's units), tg a list of (indices, moves) by names; returns (the new list, a record)."""
    n = len(pos); P = pos.astype(np.float64); tg = list(tg)
    ji = names.index("jawOpen"); J = np.zeros((n, 3)); J[tg[ji][0]] = tg[ji][1]
    sb = np.zeros(n, bool); sb[np.asarray(behind, int)] = True
    box = C["boxHalfM"]; low = (part == 0) & (J[:, 1] < C["goesWithTheJawUnderM"]) & (P[:, 2] > C["frontZOverM"]) & (np.abs(P[:, 0]) < box) & (P[:, 1] > C["aboveYM"])
    key = {}; grp = np.arange(n)
    for i in np.nonzero(part == 0)[0]:
        grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
    sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); G = grp[tris[(part[tris] == 0).all(1)]]
    mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]; ring = np.zeros(n, bool); ring[mixed.ravel()] = True; ring = ring[grp] & ~sbg[grp] & low
    rr = np.nonzero(ring)[0]; assert len(rr), "no front row found"
    half = C["halfWidthM"]; cols = np.arange(-half - 0.001, half + 0.001 + 1e-9, C["columnsEveryM"]); yf = []; zf = []; yc = []
    for x in cols:
        hw = max(C["columnHalfM"], np.abs(P[rr, 0] - x).min() + 0.0005); r = rr[np.abs(P[rr, 0] - x) < hw]; a = np.nonzero(low & (np.abs(P[:, 0] - x) < hw))[0]
        k = r[np.argmin(P[r, 1])]; yf.append(P[k, 1]); zf.append(P[k, 2]); near = a[P[a, 2] > P[k, 2] - C["frontWithinM"]]; yc.append(P[near, 1].max())
    yf, zf, yc = map(np.array, (yf, zf, yc))
    X = P[:, 0]; YF = np.interp(X, cols, yf); ZF = np.interp(X, cols, zf); YC = np.interp(X, cols, yc)
    w = np.clip((half - np.abs(X)) / (half - C["fullWithinM"]), 0, 1); w = w * w * (3 - 2 * w)
    D = C["underM"]; d = np.zeros((n, 3))
    m1 = low & (P[:, 1] <= YF + 1e-9) & (P[:, 1] > YF - D) & (P[:, 2] > ZF - C["frontDeepM"])
    s = (P[m1, 1] - (YF[m1] - D)) / D; s = s * s * (3 - 2 * s); d[m1, 1] = (YC[m1] - YF[m1]) * w[m1] * s
    m2 = low & (P[:, 1] > YF + 1e-9) & (P[:, 2] > ZF - C["frontWithinM"])
    t = np.clip((P[m2, 1] - YF[m2]) / np.maximum(YC[m2] - YF[m2], 1e-9), 0, 1)
    d[m2, 1] = ((YC[m2] - C["shelfUnderM"]) - P[m2, 1]) * w[m2]; d[m2, 2] = ((ZF[m2] - C["shelfBackM"] - C["shelfDeepM"] * t) - P[m2, 2]) * w[m2]
    m3 = np.zeros(n, bool); fell = np.zeros(n)
    if C.get("wallSlope"):
        m3 = (part == 0) & sbg[grp] & (J[:, 1] < C["goesWithTheJawUnderM"]) & (np.abs(P[:, 0]) < box) & ~m1; y1 = P[:, 1] + d[:, 1]; z1 = P[:, 2] + d[:, 2]
        back = np.clip(ZF - C["shelfBackM"] - z1, 0, None)
        ceil = YC - C["shelfUnderM"] - np.minimum(C["wallSlope"] * back, C["wallFallMostM"]) * np.clip((C["wallDeepM"] - back) / (C["wallDeepM"] - C["wallFullM"]), 0, 1)
        m3 &= (y1 > ceil + 1e-9) & (w > 0)
        if C.get("wallLeaves") == "theBand": m3 &= ~m2
        elif C.get("wallLeaves") == "theTopLine": m3 &= ~(m2 & (P[:, 1] > YC - C["wallLeavesWithinM"]))
        fell[m3] = (y1[m3] - ceil[m3]) * w[m3]; d[m3, 1] -= fell[m3]
    mv = np.abs(d).max(1) > 0; added = {}
    for nm, share in C["shapes"].items():
        if nm not in names:
            added[nm] = "not among this tier's shapes"; continue
        k = names.index(nm); ix, dd = tg[k]; full = np.zeros((n, 3)); full[ix] = dd; had = np.zeros(n, bool); had[ix] = True
        full += share * d; keep = had | mv; ix2 = np.nonzero(keep)[0]; tg[k] = (ix2.astype(ix.dtype), full[ix2].astype(dd.dtype)); added[nm] = int((mv & ~had).sum())
    m1v = m1 & mv; m2v = m2 & mv
    rec = {"frontRowAndUnderItRaised": int(m1v.sum()), "greatestRiseM": float(np.abs(d[m1v, 1]).max()) if m1v.any() else 0.0, "bandLaidBehind": int(m2v.sum()), "greatestBandMoveM": float(np.abs(d[m2v]).max()) if m2v.any() else 0.0,
           "bandTallAtTheMiddleM": float(np.interp(0.0, cols, yc - yf)), "shapes": dict(C["shapes"]), "pointsNewToAShapesList": added, "restPlacesMoved": 0, "wallPointsThatFell": int(m3.sum()), "greatestFallM": float(fell.max()), "wallPointsThatFellOfTheBand": int((m3 & m2).sum())}
    return tg, rec


def row_and_crest(pos, tris, part, behind, J, C):
    """For lip_band_row.py: the columns of tuck above, and for each the front row's point and the point of the lip's top line (the rest places only)."""
    n = len(pos); P = pos.astype(np.float64); sb = np.zeros(n, bool); sb[np.asarray(behind, int)] = True
    box = C["boxHalfM"]; low = (part == 0) & (J[:, 1] < C["goesWithTheJawUnderM"]) & (P[:, 2] > C["frontZOverM"]) & (np.abs(P[:, 0]) < box) & (P[:, 1] > C["aboveYM"])
    key = {}; grp = np.arange(n)
    for i in np.nonzero(part == 0)[0]:
        grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
    sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); G = grp[tris[(part[tris] == 0).all(1)]]
    mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]; ring = np.zeros(n, bool); ring[mixed.ravel()] = True; ring = ring[grp] & ~sbg[grp] & low
    rr = np.nonzero(ring)[0]; half = C["halfWidthM"]; cols = np.arange(-half - 0.001, half + 0.001 + 1e-9, C["columnsEveryM"]); out = []
    for x in cols:
        hw = max(C["columnHalfM"], np.abs(P[rr, 0] - x).min() + 0.0005); r = rr[np.abs(P[rr, 0] - x) < hw]; a = np.nonzero(low & (np.abs(P[:, 0] - x) < hw))[0]
        k = r[np.argmin(P[r, 1])]; near = a[P[a, 2] > P[k, 2] - C["frontWithinM"]]; out.append((float(x), int(k), int(near[np.argmax(P[near, 1])])))
    return out
