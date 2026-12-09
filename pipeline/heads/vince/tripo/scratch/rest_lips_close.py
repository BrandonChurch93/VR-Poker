#!/usr/bin/env python3
"""rest_lips_close.py: the trial "rest lips close" (lead's B5007 and B5025), film alone. Its bars: scratch/rest_lips_close.bars.txt.
   python3 -B rest_lips_close.py print <film file> <the first mouth's lips27 json> <laugh spec json of the dumps> <cam "fx,fy,fz,ax,ay,az,fov">
   python3 -B rest_lips_close.py make  <film file> <the first mouth's lips27 json> <out film file> <out record json>

THE TWO PARTS: the first mouth's file (pipeline/mouth/trials/b5006/vince_film_lips27.json of agent/mouth-inside-trials)
names, for each of 27 skin rows of the head's file, the move of its place at rest (mm, y alone) and the change of
jawOpen's move there (minus 2.00 times it). Each named row, and every row of the file that stands on a named row's
place at rest (they must hold the same jawOpen move, or the tool stops), takes both: its place at rest moves, and
jawOpen's value at it changes by minus 2.00 times that move (made from the move itself; his file's own jawOpen
column, rounded to 0.0001 mm, is checked to say the same within 0.0002 mm). Nothing else is touched: no other shape, no normal, no
tangent, no picture, no list. `make` writes the file and checks, byte for byte, that it differs from the file read
only inside the 12 bytes of each moved row's place and the 12 bytes of each moved row's jawOpen value, and that the
other 67 shapes' bytes are the same.

THE SLIT (bar L1 (a)), read by the file alone on the head at rest, before and with the move, at pxMm a px, twice:
level from the front (along the head's own z) and along the seat's line (the laugh still's eye and the head's place
in the room as the page laid it; the head's turn of the laugh's tick stands in for the rest's, said). Every triangle
of the head's mesh is drawn with the nearest in front. A px is THE LIPS' FACE when its nearest triangle is skin,
turned to the eye, with no corner named behind the lips (extras.skinBehindTheLips). A column HOLDS A SLIT when a px
that is not the lips' face lies in it with the lips' face above it and below it within withinMm. Printed: the columns
with a slit, the slit's height (median and greatest over those columns), where they stand, and what stands in the
slit's px by kind (a mouth's part by its name, skin behind the lips, skin with a corner behind the lips, skin seen
from behind, nothing). Beside it, with no bar of its own, THE SAME COUNT OVER THE PX THAT SHOW THE INSIDE ALONE (a
mouth's part or nothing): the lips' own seam, where skin behind the lips stands in sight between them, is not in it.
The toothpick is another mesh and is not drawn here. Writes "zero +changes" only when git status is empty."""
import hashlib, json, os, struct, subprocess, sys
import numpy as np
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import at_still as A, lip_teeth_row as LT
K = {"pxMm": 0.02, "withinMm": 3.0, "marginMm": 2.0, "mostMoveMm": 0.40, "filmBound": 10000000}
NAMES = {0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "the mouth's lining", 6: "hair", 7: "brow"}
git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()
blob = lambda b: hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest()


def table(path, g):
    """{row: (move at rest in m, change of jawOpen's move in m)} for the named rows and the rows that stand on their places"""
    P = g["P"]; J = g["T"]["jawOpen"]; pts = json.load(open(path))["points"]; mv = {}; off = 0.0
    for p in pts:
        r = int(p["unfittedRow"]); m = np.array(p["moveMm"]) * 0.001; dj = np.array(p["shapeDeltaDifferenceMm"].get("jawOpen", [0, 0, 0])) * 0.001
        assert set(p["shapeDeltaDifferenceMm"]) <= {"jawOpen"}, "the file names another shape at row %d" % r; assert np.abs(dj + 2 * m).max() < 2e-7, "jawOpen's change at row %d is not minus 2.00 times the move" % r
        off = max(off, float(np.abs(P[r] * 1000 - np.array(p["unfittedRestMm"])).max())); mv[r] = (m, -2.0 * m)   # jawOpen's change is made minus 2.00 times the move itself; his own column, rounded to 0.0001 mm, is only checked against it
    for r in sorted(mv):
        for q in np.nonzero((P == P[r]).all(1))[0]:
            q = int(q)
            if q not in mv: assert np.array_equal(J[q], J[r]), "row %d stands on row %d's place with another jawOpen move" % (q, r); mv[q] = mv[r]
            else: assert np.allclose(mv[q][0], mv[r][0], atol=2e-7), "rows %d and %d stand on one place with two moves" % (q, r)
    return mv, len(pts), off


def draw(p, g, pt):
    """p: n by 3 (x to the right, y down, depth with the nearer smaller), in px. Returns kind per px in the box round
    the lips' line: 0 nothing, 1 the lips' face, 2 skin with a corner behind the lips, 3 skin behind the lips (all
    corners), 4 skin seen from behind, 10 + part for a mouth's part."""
    tri, part = g["tri"], g["part"]; m = K["marginMm"] / K["pxMm"]; L = p[pt["line"]]; x0, x1 = int(L[:, 0].min() - m), int(L[:, 0].max() + m); y0, y1 = int(L[:, 1].min() - 2 * m), int(L[:, 1].max() + 2 * m)
    q = p[tri]; ar = (q[:, 1, 0] - q[:, 0, 0]) * (q[:, 2, 1] - q[:, 0, 1]) - (q[:, 2, 0] - q[:, 0, 0]) * (q[:, 1, 1] - q[:, 0, 1]); skin = (part[tri] == 0).all(1); sgn = np.sign(np.median(ar[skin])); fr = ar * sgn > 0
    sb = pt["sb"][tri]; kind = np.where(~skin, 10 + part[tri].max(1), np.where(~fr, 4, np.where(sb.all(1), 3, np.where(sb.any(1), 2, 1))))
    nx, ny = x1 - x0 + 1, y1 - y0 + 1; Z = np.full((ny, nx), np.inf); O = np.zeros((ny, nx), int)
    for t in np.nonzero((q[:, :, 0].max(1) >= x0) & (q[:, :, 0].min(1) <= x1 + 1) & (q[:, :, 1].max(1) >= y0) & (q[:, :, 1].min(1) <= y1 + 1))[0]:
        a, b, c = q[t]; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        xa = max(int(np.floor(min(a[0], b[0], c[0]) - 0.5)), x0); xb = min(int(np.ceil(max(a[0], b[0], c[0]) - 0.5)), x1); ya = max(int(np.floor(min(a[1], b[1], c[1]) - 0.5)), y0); yb = min(int(np.ceil(max(a[1], b[1], c[1]) - 0.5)), y1)
        if xa > xb or ya > yb: continue
        X, Y = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        w0 = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / den; w1 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; w2 = 1 - w0 - w1
        z = w0 * a[2] + w1 * b[2] + w2 * c[2]; sub = (slice(ya - y0, yb - y0 + 1), slice(xa - x0, xb - x0 + 1)); mk = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9) & (z < Z[sub])
        if mk.any(): Z[sub][mk] = z[mk]; O[sub][mk] = kind[t]
    return O, (x0, y0)


def slit(O, inside_alone):
    """columns with a slit: px that are not the lips' face (or, inside_alone, px of a mouth's part or of nothing) with the lips' face above and below within withinMm"""
    w = int(K["withinMm"] / K["pxMm"]); face = O == 1; not_face = ((O >= 10) | (O == 0)) if inside_alone else ~face; ny = O.shape[0]
    up = np.zeros(O.shape, int); dn = np.zeros(O.shape, int); last = np.full(O.shape[1], -10 ** 9)
    for y in range(ny): last = np.where(face[y], y, last); up[y] = y - last
    last = np.full(O.shape[1], 10 ** 9)
    for y in range(ny - 1, -1, -1): last = np.where(face[y], y, last); dn[y] = last - y
    s = not_face & (up <= w) & (dn <= w); h = s.sum(0); cols = np.nonzero(h)[0]; kinds = {}
    for k in np.unique(O[s]): kinds[{0: "nothing", 2: "skin with a corner behind the lips", 3: "skin behind the lips", 4: "skin seen from behind"}.get(int(k), NAMES.get(int(k) - 10, str(k)))] = int((O[s] == k).sum())
    return {"columns": int(len(cols)), "ofColumns": int(O.shape[1]), "heightMmMedian": round(float(np.median(h[cols])) * K["pxMm"], 3) if len(cols) else 0.0, "heightMmGreatest": round(float(h.max()) * K["pxMm"], 3), "fromColumn": int(cols.min()) if len(cols) else None, "toColumn": int(cols.max()) if len(cols) else None, "px": int(s.sum()), "pxByKind": kinds}, s


def views(g, spec, cam):
    s = 0.001 * K["pxMm"]; front = lambda Q: np.stack([Q[:, 0] / s, -Q[:, 1] / s, -Q[:, 2] / s], 1)
    c = [float(x) for x in cam.split(",")]; M = np.array(spec["world"], float).reshape(4, 4).T; mid = g["P"][A.parts(g)["line"]].mean(0) @ M[:3, :3].T + M[:3, 3]; dist = np.linalg.norm(mid - np.array(c[:3])); mm_px = dist * np.tan(np.radians(c[6]) / 2) / 360 * 1000; S = mm_px / K["pxMm"]
    seat = lambda Q: A.proj(Q, spec["world"], cam, 1280 * S, 720 * S)
    return {"level from the front": front, "along the seat's line (the still's px times %.2f)" % S: seat}


def main():
    mode, src, tab = sys.argv[1:4]; commit = git("rev-parse", "HEAD"); dirty = git("status", "--porcelain"); raw = open(src, "rb").read(); g = LT.load(src); pt = A.parts(g); mv, nrows, off = table(tab, g); rows = np.array(sorted(mv)); P = g["P"]; Q = P.copy()
    for r in rows: Q[r] = P[r] + mv[r][0]
    ln = np.array([np.linalg.norm(mv[r][0]) for r in rows]) * 1000
    print("rest_lips_close.py %s at %s, %s, headMirrored false" % (mode, commit, "zero +changes" if not dirty else "+changes"))
    print("the file read: %s, blob %s, %d B, %d points; the first mouth's file: %s, blob %s: %d rows named, %d rows of this file moved with those that stand on their places (%s)" % (src, blob(raw), len(raw), len(P), tab, blob(open(tab, "rb").read()), nrows, len(rows), ", ".join(str(r) for r in rows)))
    print("the file's places at those rows stand within %.4f mm of his file's; the moves: least %.3f, median %.3f, greatest %.3f mm (bar L2: no more than %.2f); along x %.4f, y %.4f, z %.4f mm at the most; rows up %d, down %d; their parts: %s; named behind the lips: %d; jawOpen's move at each changes by minus 2.00 times its move at rest (y alone, up to %.3f mm): at jawOpen 0, 0.36, 0.5 and 1.0 the row that moves most stands %.3f, %.3f, %.3f and %.3f mm from pair n's place" % (off, ln.min(), np.median(ln), ln.max(), K["mostMoveMm"], *[max(abs(mv[r][0][i]) for r in rows) * 1000 for i in range(3)], sum(mv[r][0][1] > 0 for r in rows), sum(mv[r][0][1] < 0 for r in rows), sorted(set(NAMES[int(g["part"][r])] for r in rows)), int(pt["sb"][rows].sum()), max(abs(mv[r][1][1]) for r in rows) * 1000, *[max(np.linalg.norm(mv[r][0] + w * mv[r][1]) for r in rows) * 1000 for w in (0, 0.36, 0.5, 1.0)]))
    if mode == "print":
        spec = json.load(open(sys.argv[4])); cam = sys.argv[5]; print("the seat's line: the eye %s, the head's place as the page laid it at the laugh's tick (%s); %.3f mm a px; the lips' face above and below within %.1f mm" % (cam, sys.argv[4], K["pxMm"], K["withinMm"]))
        for name, f in views(g, spec, cam).items():
            for label, pts in (("pair n", P), ("with the move", Q)):
                O, org = draw(f(pts), g, pt); a, sa = slit(O, False); b, sb_ = slit(O, True)
                print("%s | %s | columns that hold a slit (bar L1 (a), 0): %d of %d, height median %.3f greatest %.3f mm, columns %s to %s, %d px %s" % (name, label, a["columns"], a["ofColumns"], a["heightMmMedian"], a["heightMmGreatest"], a["fromColumn"], a["toColumn"], a["px"], json.dumps(a["pxByKind"])))
                print("%s | %s | beside it, the px that show the inside alone: columns %d, height median %.3f greatest %.3f mm, columns %s to %s, %d px %s" % (name, label, b["columns"], b["heightMmMedian"], b["heightMmGreatest"], b["fromColumn"], b["toColumn"], b["px"], json.dumps(b["pxByKind"])))
        tri = g["tri"]; T = tri[np.isin(tri, rows).any(1)]; nrm = lambda X: (lambda n: n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-18))(np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]])); ang = np.degrees(np.arccos(np.clip((nrm(P) * nrm(Q)).sum(1), -1, 1)))
        print("M5, no bar: the %d triangles that hold a moved row turn their own face by %.1f degrees at the median, %.1f at the 90th in a hundred, %.1f at the most; the rows' normals at rest are not changed" % (len(T), np.median(ang), np.percentile(ang, 90), ang.max()))
        return
    outp, recp = sys.argv[4:6]; jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8; mesh = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]; pr = mesh["primitives"][0]; names = list(mesh["extras"]["targetNames"])
    ac = G["accessors"][pr["attributes"]["POSITION"]]; bv = G["bufferViews"][ac["bufferView"]]; assert ac["componentType"] == 5126 and "sparse" not in ac and not bv.get("byteStride"), "the places at rest are not plain floats in a row"
    aj = G["accessors"][pr["targets"][names.index("jawOpen")]["POSITION"]]; sp = aj["sparse"]; assert "bufferView" not in aj and sp["indices"]["componentType"] == 5123, "jawOpen's move is not laid as this tool reads it"
    oi = b0 + G["bufferViews"][sp["indices"]["bufferView"]].get("byteOffset", 0) + sp["indices"].get("byteOffset", 0); ov = b0 + G["bufferViews"][sp["values"]["bufferView"]].get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
    ix = np.frombuffer(raw, "<u2", sp["count"], oi).astype(int); at = {int(r): int(np.nonzero(ix == r)[0][0]) for r in rows if (ix == r).any()}; assert len(at) == len(rows), "a moved row is not among the rows jawOpen names: bytes would be added"
    o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0); new = bytearray(raw); P32 = np.frombuffer(raw, "<f4", ac["count"] * 3, o).reshape(-1, 3); V32 = np.frombuffer(raw, "<f4", sp["count"] * 3, ov).reshape(-1, 3); allowed = np.zeros(len(raw), bool)
    for r in rows:
        r = int(r); struct.pack_into("<3f", new, o + 12 * r, *(P32[r].astype(np.float64) + mv[r][0]).astype(np.float32)); struct.pack_into("<3f", new, ov + 12 * at[r], *(V32[at[r]].astype(np.float64) + mv[r][1]).astype(np.float32))
        allowed[o + 12 * r:o + 12 * r + 12] = True; allowed[ov + 12 * at[r]:ov + 12 * at[r] + 12] = True
    new = bytes(new); N32 = np.frombuffer(new, "<f4", ac["count"] * 3, o).reshape(-1, 3); W32 = np.frombuffer(new, "<f4", sp["count"] * 3, ov).reshape(-1, 3)
    assert (N32.min(0) >= np.array(ac["min"]) - 1e-12).all() and (N32.max(0) <= np.array(ac["max"]) + 1e-12).all(), "a moved row leaves the box the list names for the places"
    assert (W32.min(0) >= np.array(aj["min"]) - 1e-12).all() and (W32.max(0) <= np.array(aj["max"]) + 1e-12).all(), "a changed value leaves the box the list names for jawOpen"
    diff = np.nonzero(np.frombuffer(raw, np.uint8) != np.frombuffer(new, np.uint8))[0]; m2 = bool(allowed[diff].all()); moved = np.linalg.norm(N32.astype(float) - P32.astype(float), axis=1) * 1000
    open(outp, "wb").write(new); g2 = LT.load(outp)
    def tbytes(buf):
        out = {}
        for nm, t in zip(names, pr["targets"]):
            h = hashlib.sha1()
            for k in sorted(t):
                a_ = G["accessors"][t[k]]
                for v in ([a_["bufferView"]] if "bufferView" in a_ else []) + ([a_["sparse"]["indices"]["bufferView"], a_["sparse"]["values"]["bufferView"]] if "sparse" in a_ else []):
                    w = G["bufferViews"][v]; h.update(buf[b0 + w.get("byteOffset", 0):b0 + w.get("byteOffset", 0) + w["byteLength"]])
            out[nm] = h.hexdigest()
        return out
    ta, tb = tbytes(raw), tbytes(new); l3 = [nm for nm in ta if ta[nm] != tb[nm]]; same = [nm for nm in g["T"] if not np.array_equal(g["T"][nm], g2["T"][nm])]
    dJ = (g2["T"]["jawOpen"] - g["T"]["jawOpen"]) * 1000; dP = (g2["P"] - g["P"]) * 1000; ch = np.nonzero(np.abs(dJ).max(1) > 0)[0]; worst = float(np.abs(dJ[rows] + 2 * dP[rows]).max()); atw = {str(w): round(float(np.linalg.norm(dP + w * dJ, axis=1).max()), 4) for w in (0, 0.25, 0.36, 0.5, 0.75, 1.0)}
    l3met = l3 == ["jawOpen"] and same == ["jawOpen"] and set(ch.tolist()) <= set(int(r) for r in rows) and float(np.abs(dJ[:, [0, 2]]).max()) == 0.0 and worst <= 0.0001
    rec = {"what": "the trial \"rest lips close\": pair n's film file with both parts of the first mouth's closing on the rows his file names and those that stand on their places: the place at rest moved, jawOpen's move there changed by minus 2.00 times it; nothing else", "commit": commit, "changes": "zero +changes" if not dirty else "+changes", "headMirrored": False,
           "bars": "pipeline/heads/vince/tripo/scratch/rest_lips_close.bars.txt", "read": {"file": src, "blob": blob(raw), "bytes": len(raw), "points": int(len(P))}, "theFirstMouthsFile": {"file": tab, "blob": blob(open(tab, "rb").read()), "rowsNamed": nrows, "rowsOfThisFileMoved": [int(r) for r in rows]},
           "written": {"file": outp, "blob": blob(new), "bytes": len(new), "points": int(len(g2["P"])), "spareUnderTheBound": K["filmBound"] - len(new)},
           "L2": {"greatestMoveAtRestMm": round(float(moved.max()), 4), "rowsMoved": int((moved > 0).sum()), "greatestDistanceFromTheFileReadByJawOpenMm": atw, "barNoMoreThanMm": K["mostMoveMm"], "met": bool(moved.max() <= K["mostMoveMm"] and max(atw.values()) <= K["mostMoveMm"])},
           "L3": {"shapes": len(ta), "shapesWhoseBytesDiffer": l3, "shapesWhoseMovesDifferAsRead": same, "jawOpen": {"rowsWhoseMoveDiffers": int(len(ch)), "allAmongTheMovedRows": set(ch.tolist()) <= set(int(r) for r in rows), "greatestChangeMm": {"x": float(np.abs(dJ[:, 0]).max()), "y": round(float(np.abs(dJ[:, 1]).max()), 4), "z": float(np.abs(dJ[:, 2]).max())}, "furthestFromMinusTwoTimesTheMoveAtRestMm": round(worst, 6)}, "met": bool(l3met)},
           "M1": {"bytesBefore": len(raw), "bytesAfter": len(new), "pointsBefore": int(len(P)), "pointsAfter": int(len(g2["P"])), "met": len(new) == len(raw) and len(g2["P"]) == len(P)},
           "M2": {"bytesThatDiffer": int(len(diff)), "allInsideTheMovedRowsPlacesAndJawOpenValues": m2, "theListIsTheSame": raw[:20 + jl] == new[:20 + jl], "met": m2 and raw[:20 + jl] == new[:20 + jl]}}
    json.dump(rec, open(recp, "w"), indent=1); print(json.dumps({k: rec[k] for k in ("written", "L2", "L3", "M1", "M2")}))

main()
