#!/usr/bin/env python3
# rows_b6873.py (B6873 (2)(c)): by sum and by file. No page, no draw. The lay is px5_b6832.py's own lines, taken by content.
# W4 (RESULT_W_b6837.md) read skin sides at the five px that are shared not by the same rows of the head's file but by OTHER rows that lie
# at the same place (0.0000 mm apart in the lay's 64-bit sums). The page sums in 32-bit floats. This tool reads, for each of the five px:
#   - the facing skin faces whose box comes within 1 px of the px's square, and the rows of the file they use;
#   - the pairs of different rows among them that the lay holds under 0.001 mm apart;
#   - by file, for each pair: whether the two rows' places at rest are the same 12 bytes, and whether each shape that moves either row
#     (weight not 0 at that frame) holds the same 12 bytes of move for both;
#   - by sum in 32-bit floats (the place at rest, plus each shape's move times its weight in the file's order, then the model-view matrix and
#     the projection, each number a 32-bit float): whether the two rows come to the same bits, how far apart in px, and whether they are the
#     same place moved to 1/16 px.
# STATED limits: the order of the page's own 32-bit sums and whether it fuses a multiply with an add are NOT READ; where two rows hold the
# same bytes at rest and in every move, any one order gives both the same sums. The projection's near and far do not enter x or y and are
# left out. The page's own numbers are not read here.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); P5 = os.path.join(here, "..", "b6832", "px5_b6832.py"); SRC = open(P5, encoding="utf-8").read()
i0 = SRC.index("import json, struct, math, numpy as np"); i1 = SRC.index("yn = lambda b:"); assert 0 < i0 < i1
exec(SRC[i0:i1], globals())
np.seterr(all="ignore")
def say(s): print("rows_b6873.py | " + s)
say(f"the lay: px5_b6832.py (sha {hashlib.sha256(SRC.encode()).hexdigest()[:16]}), its characters {i0} to {i1}")
f4 = np.float32; DELTA = {}; NT = len(p["targets"])
def delta(kk):
    if kk not in DELTA: DELTA[kk] = acc(p["targets"][kk]["POSITION"], 3).astype(f4)
    return DELTA[kk]
def sum32(rws, wts, Mx, eye, fwd, rgt, up):
    Q32 = R32[rws].astype(f4).copy()
    for kk in range(NT):
        wk = f4(wts.get(names[kk], 0.0))
        if wk != 0: Q32 = (Q32 + delta(kk)[rws] * wk).astype(f4)
    VW = np.eye(4); VW[0, :3] = rgt; VW[1, :3] = up; VW[2, :3] = -fwd; VW[:3, 3] = -VW[:3, :3] @ eye
    MV = (VW @ Mx).astype(f4); vv = (Q32 @ MV[:3, :3].T + MV[:3, 3]).astype(f4); kt = f4(1 / T70)
    cx = (vv[:, 0] * kt).astype(f4); cy = (vv[:, 1] * kt).astype(f4); cw = (-vv[:, 2]).astype(f4); nx = (cx / cw).astype(f4); ny = (cy / cw).astype(f4)
    return Q32, np.stack([cx, cy, cw], 1), np.stack([(nx.astype(float) + 1) / 2 * W, (1 - ny.astype(float)) / 2 * W], 1)
tot = {"pairs": 0, "rest": 0, "moves": 0, "bits": 0, "q": 0, "s16": 0}; worst = 0.0
for cell, PX, PY, tri, pc, fr in PXS:
    setlay(fr); Mx, wts = SETS[fr]; eye = EYES[cell]; fwd, rgt, up = cam(eye); FC = ((NRM * (eye - A)).sum(1) * sgn) > 0
    idx = np.where(SKIN & FC)[0]; qa, za = proj(eye, fwd, rgt, up, A[idx]); qb, zb = proj(eye, fwd, rgt, up, B[idx]); qc, zc = proj(eye, fwd, rgt, up, C[idx])
    qq = np.stack([qa, qb, qc], 1); zz = np.stack([za, zb, zc], 1); lo = qq.min(1); hi = qq.max(1)
    keep = (zz.min(1) > NEAR) & (hi[:, 0] >= PX - 1) & (lo[:, 0] <= PX + 2) & (hi[:, 1] >= PY - 1) & (lo[:, 1] <= PY + 2)
    faces = idx[keep]; rws = np.unique(TR[faces].ravel()); moving = [kk for kk in range(NT) if float(wts.get(names[kk], 0.0)) != 0]
    Q32, CL, P32 = sum32(rws, wts, Mx, eye, fwd, rgt, up)
    lay2, _ = proj(eye, fwd, rgt, up, V[rws]); far = float(np.linalg.norm(P32 - lay2, axis=1).max()) if len(rws) else 0.0; worst = max(worst, far)
    pairs = [(ia, ib) for ia in range(len(rws)) for ib in range(ia + 1, len(rws)) if float(np.linalg.norm(V[rws[ia]] - V[rws[ib]])) < 1e-6]
    say(f"PX ({PX}, {PY}) at {cell.split('_')[0]}, frame {fr}: facing skin faces whose box comes within 1 px of the px's square: {len(faces)}; rows of the file they use: {len(rws)}; "
        f"shapes with a weight not 0 at this frame: {len(moving)}; pairs of different rows the lay holds under 0.001 mm apart: {len(pairs)}; "
        f"the 32-bit sums' px beside the lay's 64-bit px over these rows: greatest {far:.6f} px")
    for ia, ib in pairs:
        ra, rb = int(rws[ia]), int(rws[ib]); rest = R32[ra].tobytes() == R32[rb].tobytes()
        mv = [kk for kk in moving if delta(kk)[ra].any() or delta(kk)[rb].any()]; same = [kk for kk in mv if delta(kk)[ra].tobytes() == delta(kk)[rb].tobytes()]
        qs = Q32[ia].tobytes() == Q32[ib].tobytes(); bits = CL[ia].tobytes() == CL[ib].tobytes(); dpx = float(np.linalg.norm(P32[ia] - P32[ib])); s16 = bool((np.round(P32[ia] * 16) == np.round(P32[ib] * 16)).all())
        tot["pairs"] += 1; tot["rest"] += int(rest); tot["moves"] += int(len(same) == len(mv)); tot["bits"] += int(bits); tot["q"] += int(qs); tot["s16"] += int(s16)
        say(f"  rows {ra} and {rb}: the lay holds them {float(np.linalg.norm(V[ra] - V[rb])) * 1000:.6f} mm apart; at rest the same 12 bytes: {'yes' if rest else 'NO'}; shapes that move either: {len(mv)}, "
            f"with the same 12 bytes of move for both: {len(same)}; the 32-bit moved place the same bits: {'yes' if qs else 'NO'}; after the matrices the same bits: {'yes' if bits else 'NO'}; "
            f"{dpx:.6f} px apart; the same place at 1/16 px: {'yes' if s16 else 'NO'}; at ({P32[ia][0] - PX:.4f}, {P32[ia][1] - PY:.4f}) in the px's own measure")
say(f"check: the 32-bit sums' px beside the lay's 64-bit px, over all rows read: greatest {worst:.6f} px")
say(f"THE COUNT: pairs of different rows at one place, over the 5 px: {tot['pairs']}; at rest the same 12 bytes: {tot['rest']}; every moving shape the same 12 bytes for both: {tot['moves']}; "
    f"the 32-bit moved place the same bits: {tot['q']}; after the matrices the same bits: {tot['bits']}; the same place at 1/16 px: {tot['s16']}")
