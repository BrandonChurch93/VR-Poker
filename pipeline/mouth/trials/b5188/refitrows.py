"""B5188 (3)(c), bars (F1) and (F2) on the refit: refitrows.py <base fitted film.glb> <refit fitted film.glb> <base's unfitted film.glb> <refit's unfitted film.glb>
The two fitted heads row for row (the same rows and triangles, or it stops). (F1): on the piece's rows (_PART 1 to 5) COLOR_0 and _PART the same, the
triangles the same. (F2): rows that MOVE (POSITION differs or any shape's place delta differs, at all): of the piece (bar 0), of the skin (printed, with
the greatest rest move and the shapes whose delta differs). Beside: the rows that differ the same way between the two unfitted heads (the head's builder's
own change). Every other attribute that differs is printed by name with its rows. Files alone; nothing is changed. Last line JSON."""
import sys, json, numpy as np
sys.path.insert(0, __file__.rsplit('/trials/', 1)[0]); import glbio
def head(p):
    g, b = glbio.load(p); d = glbio.read_draw(g, b, "head"); prim = d["prim"] if "prim" in d else d["mesh"]["primitives"][0]
    T = [glbio.acc(g, b, t["POSITION"]).astype(np.float64) for t in prim.get("targets", [])]
    return d["attrs"], d["idx"].astype(np.int64).reshape(-1, 3), T, d["names"]
def moved(a, b):
    PA, PB = a[0]["POSITION"].astype(np.float64), b[0]["POSITION"].astype(np.float64)
    m = (PA != PB).any(1); rest = np.linalg.norm(PA - PB, axis=1); sh = {}
    for n, x, y in zip(a[3], a[2], b[2]):
        d = (x != y).any(1); m |= d
        if d.any(): sh[n] = [int(d.sum()), round(float(np.linalg.norm(x - y, axis=1).max()) * 1000, 4)]
    return m, rest, sh
A, B, UA, UB = [head(p) for p in sys.argv[1:5]]
assert A[0]["POSITION"].shape == B[0]["POSITION"].shape and A[1].shape == B[1].shape and A[3] == B[3], "the two fitted heads' rows, triangles or shapes are not the same in number"
part = np.round(A[0]["_PART"][:, 0]).astype(int); partB = np.round(B[0]["_PART"][:, 0]).astype(int); piece = (part >= 1) & (part <= 5)
m, rest, sh = moved(A, B)
other = {k: int((A[0][k] != B[0][k]).reshape(len(part), -1).any(1).sum()) for k in A[0] if k in B[0] and k not in ("POSITION",)}
um, urest, ush = moved(UA, UB); upart = np.round(UA[0]["_PART"][:, 0]).astype(int) if "_PART" in UA[0] else np.zeros(len(um), int)
# the skin rows that move, matched to the unfitted heads' moved rows by rest place in the refit's files (the fit renumbers the points)
PB = B[0]["POSITION"].astype(np.float64); PUB = UB[0]["POSITION"].astype(np.float64)
at = [int(np.linalg.norm(PUB[um] - PB[i], axis=1).min() <= 1e-5) for i in np.nonzero(m & ~piece)[0]] if um.any() else []
out = dict(rows=int(len(part)), pieceRows=int(piece.sum()), triangles=int(len(A[1])), trianglesTheSame=bool((A[1] == B[1]).all()), partTheSame=bool((part == partB).all()),
           pieceRowsWhoseColorDiffers=int(((A[0]["COLOR_0"] != B[0]["COLOR_0"]).reshape(len(part), -1).any(1) & piece).sum()),
           rowsThatMove=int(m.sum()), pieceRowsThatMove=int((m & piece).sum()), skinRowsThatMove=int((m & ~piece).sum()), skinRowsThatMoveByPart={str(p): int((m & (part == p)).sum()) for p in np.unique(part[m & ~piece])},
           greatestRestMoveMm=round(float(rest.max()) * 1000, 4), skinRowsMovedAtRest=int(((rest > 0) & ~piece).sum()), shapesWhoseDeltaDiffers=sh,
           skinRowsThatMoveStandingAtAMovedRowOfTheUnfittedHead=int(sum(at)), attributesThatDifferRows=other,
           unfitted=dict(rows=int(len(um)), rowsThatMove=int(um.sum()), byPart={str(p): int((um & (upart == p)).sum()) for p in np.unique(upart[um])}, greatestRestMoveMm=round(float(urest.max()) * 1000, 4), movedAtRest=int((urest > 0).sum()), shapesWhoseDeltaDiffers=ush))
print(f"fitted: rows {out['rows']} (piece {out['pieceRows']}), triangles {out['triangles']} the same {out['trianglesTheSame']}, _PART the same {out['partTheSame']}, piece rows whose COLOR_0 differs {out['pieceRowsWhoseColorDiffers']}")
print(f"rows that move {out['rowsThatMove']}: of the piece {out['pieceRowsThatMove']}, of the skin {out['skinRowsThatMove']} ({out['skinRowsMovedAtRest']} at rest, greatest {out['greatestRestMoveMm']} mm; of them standing at a moved row of the unfitted head {out['skinRowsThatMoveStandingAtAMovedRowOfTheUnfittedHead']}); shapes whose delta differs (rows, greatest mm): {sh}")
print(f"other attributes, rows that differ: {other}")
print(f"unfitted heads: rows {out['unfitted']['rows']}, rows that move {out['unfitted']['rowsThatMove']} by part {out['unfitted']['byPart']} ({out['unfitted']['movedAtRest']} at rest, greatest {out['unfitted']['greatestRestMoveMm']} mm); shapes whose delta differs: {ush}")
print(json.dumps(out))
