"""B5160 (2), the lead's restatement of (N1)'s clause: NORMAL may differ only on a row that moves or shares a triangle with a row that moves.
normrows.py <head A.glb> <head B.glb>: the head mesh of both (same rows, same triangles, or it stops). A row moves if its POSITION or any shape's place
delta differs. Printed: rows whose NORMAL differs; of them rows that move, rows that do not move but share a triangle with a row that moves, rows that do
neither (the bar: 0); the greatest turn in degrees in each group. Last line JSON."""
import sys, json, numpy as np
sys.path.insert(0, __file__.rsplit('/trials/', 1)[0]); import glbio
def head(p):
    g, b = glbio.load(p); d = glbio.read_draw(g, b, "head"); prim = d["prim"] if "prim" in d else d["mesh"]["primitives"][0]
    T = [glbio.acc(g, b, t["POSITION"]).astype(np.float64) for t in prim.get("targets", [])]
    return d["attrs"]["POSITION"].astype(np.float64), d["attrs"]["NORMAL"].astype(np.float64), d["idx"].astype(np.int64).reshape(-1, 3), T
PA, NA, FA, TA = head(sys.argv[1]); PB, NB, FB, TB = head(sys.argv[2])
assert PA.shape == PB.shape and FA.shape == FB.shape and (FA == FB).all() and len(TA) == len(TB), "the two heads' rows or triangles are not the same"
moves = (PA != PB).any(1)
for x, y in zip(TA, TB): moves |= (x != y).any(1)
nd = (NA != NB).any(1)
near = np.zeros(len(PA), bool); tri = moves[FA].any(1); near[FA[tri].ravel()] = True
cos = np.clip((NA * NB).sum(1) / np.maximum(np.linalg.norm(NA, axis=1) * np.linalg.norm(NB, axis=1), 1e-12), -1, 1); deg = np.degrees(np.arccos(cos))
g1 = nd & moves; g2 = nd & ~moves & near; g3 = nd & ~moves & ~near
mx = lambda m: round(float(deg[m].max()), 2) if m.any() else 0.0
out = dict(rows=int(len(PA)), rowsThatMove=int(moves.sum()), normalDiffers=int(nd.sum()), ofThemMove=int(g1.sum()), ofThemShareATriangleWithAMovedRow=int(g2.sum()),
           ofThemNeither=int(g3.sum()), neitherRows=[int(i) for i in np.nonzero(g3)[0][:40]], greatestTurnDeg=dict(move=mx(g1), share=mx(g2), neither=mx(g3)),
           movedRowsWhoseNormalIsTheSame=int((moves & ~nd).sum()))
print(f"rows {out['rows']}; rows that move {out['rowsThatMove']}; rows whose NORMAL differs {out['normalDiffers']}: {out['ofThemMove']} move, {out['ofThemShareATriangleWithAMovedRow']} "
      f"do not move and share a triangle with a row that moves, {out['ofThemNeither']} do neither; greatest turn {out['greatestTurnDeg']} degrees")
print(json.dumps(out))
