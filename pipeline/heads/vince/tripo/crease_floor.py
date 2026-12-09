#!/usr/bin/env python3
"""crease_floor.py: the skin over the upper lids onto the floor of his crease (lead's B2710 (3), B2752 (5), B2800).

MEASURED on cuts through both eyes of f1f2fde5's pair: the net leaves his lid 1.5 to 2.5 mm below the floor of the
crease over his upper lid and bridges the groove to the brow, so the lid's top line draws 9 to 17 px lower than his
(lid_dome.py) and the brow's skin stands in a ledge before it (lid_steps.py). Here, through lid_steps.py's own lenses of
tripo.json's fit.creaseFloor.ticks, the first one first and a later one only for points the ones before it read no
crease by (that file's functions are run from its text up to its rows, as lid_dome.py does):

  his crease's line: per column of the band over the opening, the px of his surface that stands deepest behind both the
  lid under it and the brow over it (lid_steps' crease), evened over smoothColumns, fading out over endRampColumns at
  each end;
  the floor: the points of the skin nearest that line, as many as it takes for no side of a triangle to cross the line
  any more (the least distance in px that does it, found in steps of stepPx), go to his surface at the line, in their
  own column;
  three on one line: where all three points of a triangle went to the line, the one that came from farthest stands
  sliverOffPx to its own side of it, so no triangle is laid flat along the line;
  the walls: a point within wallPx of the line that stands wallLeastM to wallReachM from his surface as the lens sees it
  goes straight back, or forward, onto it in its own px;
  put back: a point whose move leaves a triangle facing against his surface that did not face against it before goes
  back where it was (of such a triangle's points the one that moved farthest, round after round);
  slide(): a point of a triangle that the step leaves turning over in a look is slid along his surface (its own words).

Every move is toward his surface (B1185). No point is added and none taken away, no shape's move changes, a point on
his painted lid line stays where it is (B1456). moves() gives the net's places after the step and what it did."""
import json
import os
import sys

import numpy as np
from scipy.ndimage import uniform_filter1d
from scipy.spatial import cKDTree

here = os.path.dirname(os.path.abspath(__file__))
_A = {}


def _steps(src):
    if not _A:
        text = open(os.path.join(here, "lid_steps.py")).read(); A = {"__file__": os.path.join(here, "lid_steps.py")}; argv = sys.argv
        sys.argv = ["lid_steps.py", "", src, "", "x", "1"]
        try:
            exec(compile(text[:text.index("rows = {}; not_met")], "lid_steps.py", "exec"), A)
        finally:
            sys.argv = argv
        _A.update(A)
    return _A


def _places(P, T, lens, box, far, A):
    """lid_steps' laid(), giving the places themselves"""
    C = A["C"]; x, y, dd = A["px_of"](P, lens); m = 60
    inb = (x > box[0] - m) & (x < box[2] + m) & (y > box[1] - m) & (y < box[3] + m); ti = np.nonzero(inb[T].any(1) & (dd[T].min(1) < far))[0]
    a, b, d = P[T[ti, 0]], P[T[ti, 1]], P[T[ti, 2]]
    kk = np.clip(np.ceil(np.maximum.reduce([np.linalg.norm(b - a, axis=1), np.linalg.norm(d - b, axis=1), np.linalg.norm(a - d, axis=1)]) / C["placeEveryM"]), 1, 400).astype(int); S = []
    for k in np.unique(kk):
        mk = kk == k; t = T[ti[mk]]; a_, b_ = np.meshgrid(np.arange(k + 1), np.arange(k + 1), indexing="ij"); ok = a_ + b_ <= k; a_ = a_[ok] / k; b_ = b_[ok] / k
        S.append(np.einsum("pc,tcd->tpd", np.stack([1 - a_ - b_, a_, b_], 1), P[t]).reshape(-1, 3))
    return np.vstack(S)


def his_crease(c, lens, A, CF):
    """his surface as the lens sees it round one ball (a place per px), his crease's line per column and its weight"""
    C = A["C"]; px_of = A["px_of"]; P0 = A["P0"]; SKIN = A["SKIN"]; EYE = A["EYE"]
    bx, by, bd = px_of(c[None], lens); box = [int(bx[0]) - C["boxPx"][0], int(by[0]) - C["boxPx"][1], int(bx[0]) + C["boxPx"][2], int(by[0]) + C["boxPx"][3]]; far = float(bd[0]) + C["farBeyondTheBallM"]
    w = box[2] - box[0]; hh = box[3] - box[1]
    S = _places(P0, A["HIS_SKIN"], lens, box, far, A); x, y, dd = px_of(S, lens); xi = np.floor(x).astype(int) - box[0]; yi = np.floor(y).astype(int) - box[1]
    ok = (xi >= 0) & (xi < w) & (yi >= 0) & (yi < hh); idx = np.nonzero(ok)[0]; flat = yi[idx] * w + xi[idx]; o = np.lexsort((dd[idx], flat)); flat = flat[o]; idx = idx[o]; first = np.ones(len(flat), bool); first[1:] = flat[1:] != flat[:-1]
    who = np.full(w * hh, -1); who[flat[first]] = idx[first]; who = who.reshape(hh, w); H3 = np.full((hh, w, 3), np.nan); H3[who >= 0] = S[who[who >= 0]]
    hl, hd = A["nearest"]([A["laid"](P0, A["HIS_SKIN"], lens, box, far) + (SKIN,), A["laid"](P0, A["HIS_EYE"], lens, box, far) + (EYE,)], box); skinpx = (hl == SKIN) & (who >= 0)
    band, top = A["band_of"](hl); dist = np.where(np.isfinite(hd), hd, np.nan); xs = []; rk = []
    for xx in np.nonzero(band.any(0))[0]:
        r = np.nonzero(band[:, xx])[0]
        if len(r) < C["leastBandPx"] or r[-1] - r[0] + 1 != len(r):
            continue
        col = dist[r, xx]; d = np.minimum(col - np.minimum.accumulate(col[::-1])[::-1], col - np.minimum.accumulate(col)); xs.append(xx); rk.append(r[int(np.argmax(d))])
    xs = np.array(xs); yc = np.full(w, np.nan); wgt = np.zeros(w); n = len(xs)
    if n:
        yc[xs] = uniform_filter1d(np.array(rk, float), CF["smoothColumns"], mode="nearest"); wgt[xs] = np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / float(CF["endRampColumns"]), 0, 1)
    return {"box": box, "far": far, "H3": H3, "skinpx": skinpx, "yc": yc, "wgt": wgt, "columns": int(n), "hisOwnColumnsWithAStep": int(A["read"](hl, hd)[0]["columnsWithAStep"])}


def moves(Y, tri, part, balls, src, CF, stay=None):
    """Y after the step, and the record. Y: the net's places in the head's frame; tri: its triangles; part: 0 the skin;
    balls: the two balls' middles, his left first; stay: points that keep their place (his painted lid line)."""
    A = _steps(src); px_of = A["px_of"]; file_Y = Y; file_tri = tri
    # points of the file that stand at one place (the unwrap's seams) are one point here, so no seam is torn; one that
    # any part but the skin shares stays
    Y, inv = np.unique(file_Y, axis=0, return_inverse=True); inv = inv.ravel(); tri = inv[file_tri]; other = np.zeros(len(Y), bool); np.logical_or.at(other, inv, part != 0)
    held = np.zeros(len(Y), bool)
    if stay is not None:
        np.logical_or.at(held, inv, stay)
    stay = held | other; part = other.astype(int); skin_t = ~other[tri].any(1) & (tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 2] != tri[:, 0])
    Q = Y.copy(); rec = {"ticks": [str(t) for t in CF["ticks"]], "eyes": {}}
    for side, c in zip(("left", "right"), balls):
        seen = np.zeros(len(Y), bool); floor = np.zeros(len(Y), bool); rec["eyes"][side] = {}
        for tick in CF["ticks"]:                                        # the first lens lays the line; a later one only where the lenses before it read no crease
            lens = A["DS"]["lenses"][str(tick)]; hs = his_crease(np.asarray(c, float), lens, A, CF); box = hs["box"]; w = box[2] - box[0]; hh = box[3] - box[1]; H3 = hs["H3"]
            if hs["hisOwnColumnsWithAStep"] > A["C"]["hisOwnColumnsAtMostToBind"]:
                rec["eyes"][side][lens["look"]] = {"notRead": "his own band holds %d columns with a step through this lens (the nose's bridge stands before it), as lid_steps.py leaves it unbound" % hs["hisOwnColumnsWithAStep"]}; continue
            x, y, _ = px_of(Q, lens); xi = np.floor(x).astype(int) - box[0]; yf = y - box[1]
            ok = (part == 0) & ~stay & (xi >= 0) & (xi < w) & (yf >= 0) & (yf < hh); xc = np.clip(xi, 0, w - 1); yc = hs["yc"][xc]; ok &= np.isfinite(yc) & (hs["wgt"][xc] > 0)
            rr = np.clip(np.round(np.where(np.isfinite(yc), yc, 0)).astype(int), 0, hh - 1); F = H3[rr, xc]; ok &= np.isfinite(F).all(1); d = np.where(ok, yf - yc, np.nan)
            ok &= (np.abs(d) <= CF["withinPx"]) & (np.linalg.norm(np.where(np.isfinite(F), F, 9.0) - Q, axis=1) <= CF["reachM"]); d = np.where(ok, d, np.nan); new = ok & ~seen
            ts = np.nonzero(skin_t & ok[tri].all(1))[0]; E = np.unique(np.sort(np.vstack([tri[ts][:, [0, 1]], tri[ts][:, [1, 2]], tri[ts][:, [2, 0]]]), 1), axis=0); E = E[new[E].any(1)]
            snap = 0.0; on = np.zeros(len(Y), bool); left = 0
            for snap in np.arange(0, CF["withinPx"] + CF["stepPx"] / 2, CF["stepPx"]):
                on = new & (np.abs(d) <= snap); had = on | floor; left = int(((~had[E[:, 0]]) & (~had[E[:, 1]]) & (d[E[:, 0]] * d[E[:, 1]] < 0)).sum())
                if left == 0:
                    break
            # three on one line: the one that came from farthest stands to its own side of it
            off = np.zeros(len(Y), bool); rounds = 0; line = on | floor
            while CF["sliverOffPx"] > 0 and rounds < 50:
                flat = ts[(line & ~off)[tri[ts]].all(1) & on[tri[ts]].any(1)]
                if not len(flat):
                    break
                for t in flat:
                    p = tri[t]
                    if (line & ~off)[p].all():
                        q = p[on[p]]; off[q[int(np.argmax(np.abs(d[q])))]] = True
                rounds += 1
            nf = 0; most = 0.0; Q0 = Q.copy()
            for i in np.nonzero(on)[0]:
                r = rr[i]
                if off[i]:
                    r = int(np.clip(round(hs["yc"][xc[i]] + (CF["sliverOffPx"] if d[i] >= 0 else -CF["sliverOffPx"])), 0, hh - 1))
                    if not (hs["skinpx"][r, xc[i]] and np.isfinite(H3[r, xc[i]]).all()):
                        r = rr[i]
                Q[i] = Q0[i] + hs["wgt"][xc[i]] * (H3[r, xc[i]] - Q0[i]); nf += 1; most = max(most, float(np.linalg.norm(Q[i] - Q0[i])))
            wl = new & ~on & (np.abs(d) <= CF["wallPx"]); nw = 0
            for i in np.nonzero(wl)[0]:
                r = int(np.clip(round(yf[i]), 0, hh - 1)); f = H3[r, xc[i]]
                if hs["skinpx"][r, xc[i]] and np.isfinite(f).all() and CF["wallLeastM"] < np.linalg.norm(f - Q0[i]) <= CF["wallReachM"]:
                    Q[i] = Q0[i] + hs["wgt"][xc[i]] * (f - Q0[i]); nw += 1; most = max(most, float(np.linalg.norm(Q[i] - Q0[i])))
            seen |= ok; floor |= on
            rec["eyes"][side][lens["look"]] = {"hisCreaseColumns": hs["columns"], "pointsRead": int(new.sum()), "leastPxForNoSideToCrossTheLine": float(snap), "sidesStillCrossing": left, "pointsToTheFloor": nf, "ofThemStoodOffTheLine": int((off & on).sum()),
                                               "pointsOnTheWallsMoved": nw, "ofPointsWithinWallPx": int(wl.sum()), "movedMostMm": round(most * 1e3, 2)}
    # put back: a point whose move leaves a triangle facing against his surface that did not before
    if "his" not in _A:
        P0 = A["P0"]; HT = A["HIS_SKIN"]; _A["his"] = (cKDTree(P0[HT].mean(1)), np.cross(P0[HT[:, 1]] - P0[HT[:, 0]], P0[HT[:, 2]] - P0[HT[:, 0]]))
    tree, hn = _A["his"]; cr = lambda Z, t: np.cross(Z[t[:, 1]] - Z[t[:, 0]], Z[t[:, 2]] - Z[t[:, 0]])
    tm = tri[skin_t & (np.linalg.norm(Q - Y, axis=1) > 1e-9)[tri].any(1)]; against = lambda Z: (cr(Z, tm) * hn[tree.query(Z[tm].mean(1))[1]]).sum(1) < 0
    a0 = against(Y); back = 0; rounds = 0; area = lambda Z, m: round(float(np.linalg.norm(cr(Z, tm[m]), axis=1).sum() / 2 * 1e6), 2); a_first = against(Q)
    for rounds in range(CF["putBackRounds"]):
        bad = tm[against(Q) & ~a0]; mv = np.linalg.norm(Q - Y, axis=1)
        if not len(bad):
            break
        p = np.unique(bad[np.arange(len(bad)), np.argmax(mv[bad], axis=1)]); p = p[mv[p] > 1e-9]
        if not len(p):
            break
        Q[p] = Y[p]; back += len(p)
    a1 = against(Q); mv = np.linalg.norm(Q - Y, axis=1); n0 = cr(Y, tri); n1 = cr(Q, tri)
    rec.update({"pointsMoved": int((mv > 1e-9).sum()), "ofThemPointsOfTheFile": int((mv > 1e-9)[inv].sum()), "movedMostMm": round(float(mv.max()) * 1e3, 2),
                "putBackForATriangleNewlyFacingAgainstHisSurface": {"points": back, "rounds": int(rounds), "suchTrianglesBeforeThePutBack": int((a_first & ~a0).sum()), "left": int((a1 & ~a0).sum())},
                "trianglesWithAMovedPoint": int(len(tm)), "ofThemFacingAgainstHisSurface": {"before": int(a0.sum()), "after": int(a1.sum()), "mm2Before": area(Y, a0), "mm2After": area(Q, a1)},
                "trianglesWhoseFacingTurnsOverAgainstTheirOwnBefore": int(((n0 * n1).sum(1) < 0)[skin_t].sum()),
                "skinTrianglesUnder0_05Mm2": {"before": int((np.linalg.norm(n0, axis=1)[skin_t] / 2 * 1e6 < 0.05).sum()), "after": int((np.linalg.norm(n1, axis=1)[skin_t] / 2 * 1e6 < 0.05).sum())}})
    Q = Q[inv]
    return Q, rec


def slide(Q, Y, tk, weld, balls, turned, src, CF):
    """Q with the points of the triangles that turn over in a look after the step slid along his surface, and the record.
    A triangle the step laid flat (a riser of the ledge, pressed onto the floor) turns over when a look moves its points;
    put back, it stands as the ledge again. So of such a triangle's moved points the one that moved farthest takes, through
    the lens it was laid by, the place of his surface at the nearest px (within slideWithinPx) at which no triangle on it
    turns over in a look that did not before the step and none on it is smaller than slideLeastMm2. Still a move onto his
    surface (B1185). turned(Z, triangles): look_side_turned.py's rule; weld: the points that stand at one place."""
    A = _steps(src); px_of = A["px_of"]; R = int(CF["slideWithinPx"]); cr = lambda Z, t: np.cross(Z[t[:, 1]] - Z[t[:, 0]], Z[t[:, 2]] - Z[t[:, 0]])
    offs = sorted([(dx, dy) for dx in range(-R, R + 1) for dy in range(-R, R + 1) if 0 < dx * dx + dy * dy <= R * R], key=lambda o: (o[0] ** 2 + o[1] ** 2, o))
    Q = Q.copy(); base = turned(Y, tk); HS = {}; slid = []; stuck = 0; rounds = 0
    for rounds in range(int(CF["slideRounds"])):
        bad = tk[turned(Q, tk) & ~base]; mv = np.linalg.norm(Q - Y, axis=1); n = 0; stuck = 0
        for t in bad:
            if not turned(Q, t[None])[0]:
                continue
            done = False
            for i in t[np.argsort(-mv[t], kind="stable")]:
                if done or mv[i] < 1e-9:
                    continue
                grp = np.nonzero(weld == weld[i])[0]; ts = tk[np.isin(tk, grp).any(1)]; b0 = turned(Y, ts); side = int(np.argmin([np.linalg.norm(Q[i] - np.asarray(c, float)) for c in balls])); keep = Q[grp].copy()
                for tick in CF["ticks"]:
                    if done:
                        break
                    lens = A["DS"]["lenses"][str(tick)]; key = (side, str(tick))
                    if key not in HS:
                        HS[key] = his_crease(np.asarray(balls[side], float), lens, A, CF)
                    hs = HS[key]; box = hs["box"]; w = box[2] - box[0]; hh = box[3] - box[1]; x, y, _ = px_of(Q[i][None], lens); xi = int(np.floor(x[0])) - box[0]; yi = int(round(y[0] - box[1]))
                    for dx, dy in offs:
                        xx, yy = xi + dx, yi + dy
                        if not (0 <= xx < w and 0 <= yy < hh) or not hs["skinpx"][yy, xx] or not np.isfinite(hs["H3"][yy, xx]).all():
                            continue
                        Q[grp] = hs["H3"][yy, xx]
                        if not (turned(Q, ts) & ~b0).any() and float(np.linalg.norm(cr(Q, ts), axis=1).min()) / 2 * 1e6 >= CF["slideLeastMm2"]:
                            done = True; n += 1; slid.append({"px": [dx, dy], "mm": round(float(np.linalg.norm(Q[i] - keep[0])) * 1e3, 2), "lens": lens["look"]}); break
                        Q[grp] = keep
            if not done:
                stuck += 1
        if not n:
            break
    return Q, {"pointsSlid": len(slid), "slides": slid, "rounds": int(rounds), "trianglesNoSlideMended": int(stuck), "turnedInALookAfter": int((turned(Q, tk) & ~base).sum())}


if __name__ == "__main__":                                              # read alone on a pair: python3 -B crease_floor.py <folder with a pair> <Brandon's file> [<npz to keep the places in>]
    folder, src = sys.argv[1:3]; K = json.load(open(os.path.join(here, "tripo.json")))["fit"]["creaseFloor"]; A = _steps(src); mr = A["mr"]
    for tier in ("film", "rough"):
        g = mr.load(os.path.join(folder, "vince-head.%s.glb" % tier)); h = g["head"]
        Q, rec = moves(h["P"], h["T"], h["part"], [np.array(g[n]["node"]["translation"], float) for n in ("eyeball_L", "eyeball_R")], src, K)
        print(tier, json.dumps(rec))
        if len(sys.argv) > 3:
            np.savez("%s.%s.npz" % (sys.argv[3], tier), P=Q, T=h["T"], part=h["part"])
