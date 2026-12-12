#!/usr/bin/env python3
# lay_b6973.py (B6973): the lay for the by-file reads C2 and C3. No page, no draw. Pushed before any reader that takes it runs.
# It runs sread_b6921.py's own lines, taken by content from the pushed file (from its imports to the line before its 8 neighbours), on
# b6956's pushed print and b6956's with still's arrays (under /dev/shm, unpushed; sread checks each array's sha256 against the print's).
# The one change made to those lines by content: the folder they read (`here`) is b6956's. What they print is held, not printed; the reader
# is told how many lines there were and how many of them stand word for word in b6956's pushed out/cread.out.
# It then gives: the lay's corners in px and metres (made with ALL of the page's values), the facing of each face, the 18 px and 72 stored
# depths of the depth read, and depth_at(P): for places P (n, 2) in a still's px, the depth of the nearest face that covers the place and
# is drawn by the material's side (as sread's `at`), the face, and the count of faces covering.
# STATED limits, as sread's: the fill rule on a shared side is not modelled; sums in 64-bit.
import os, io, sys, hashlib, contextlib
HERE = os.path.dirname(os.path.abspath(__file__)); B56 = os.path.normpath(os.path.join(HERE, "..", "b6956"))
SP = os.path.join(HERE, "..", "b6921", "sread_b6921.py"); SS = open(SP, encoding="utf-8").read()
a0 = SS.index("import hashlib, os, re, base64"); a1 = SS.index("# ---- the 8 neighbours"); assert 0 < a0 < a1
PART = SS[a0:a1]; old = "here = os.path.dirname(os.path.abspath(__file__))"; assert PART.count(old) == 1
PART = PART.replace(old, "here = " + repr(B56))
_buf = io.StringIO()
with contextlib.redirect_stdout(_buf): exec(compile(PART, SP, "exec"), globals())
SAID = [l.replace("sread_b6921.py | ", "", 1) for l in _buf.getvalue().splitlines()]
_cr = open(os.path.join(B56, "out", "cread.out"), encoding="utf-8").read().splitlines(); _pre = "  [b6921's reader's line on this print; its HELD or FELL is of b6921's rows] "
_old = set(l[len(_pre):] for l in _cr if l.startswith(_pre)); SAID_SAME = sum(1 for l in SAID if l in _old)
SREAD_SHA = hashlib.sha256(SS.encode()).hexdigest()
ALLV = LAD[-1][1]; Vw, tr, Mx, Vm, Pm, ey, fb = made(ALLV)
_h = np.c_[Vw, np.ones(len(Vw))] @ (Pm @ Vm).T; QL = np.stack([W / 2 * (1 + _h[:, 0] / _h[:, 3]), W / 2 * (1 - _h[:, 1] / _h[:, 3])], 1); ZL = _h[:, 3]
sg = 1.0 if float(np.linalg.det(Mx[:3, :3])) > 0 else -1.0
_a, _b, _c = Vw[tr[:, 0]], Vw[tr[:, 1]], Vw[tr[:, 2]]; FL = ((np.cross(_b - _a, _c - _a) * (ey - _a)).sum(1) * sg) > 0
QQ = QL[tr]; ZZ = ZL[tr]; LO = QQ.min(1); HI = QQ.max(1); DRAWN = FL if SIDE == 0 else (~FL if SIDE == 1 else np.ones(len(FL), bool))
def depth_at(P, chunk=4000, drawn_only=True):
    P = np.asarray(P, float); x0, y0 = P.min(0) - 1; x1, y1 = P.max(0) + 1
    near = np.where((ZZ.min(1) > NEAR) & (HI[:, 0] >= x0) & (LO[:, 0] <= x1) & (HI[:, 1] >= y0) & (LO[:, 1] <= y1))[0]
    Z = np.full(len(P), np.nan); F = np.full(len(P), -1, np.int64); N = np.zeros(len(P), np.int64)
    if not len(near): return Z, F, N
    for i in range(0, len(P), chunk):
        ins, dep = cover(QQ[near], ZZ[near], P[i:i + chunk]); ok = ins & np.isfinite(dep); use = ok & DRAWN[near][None, :] if drawn_only else ok
        zz = np.where(use, dep, np.inf); k_ = zz.argmin(1); best = zz.min(1); fin = np.isfinite(best)
        Z[i:i + chunk] = np.where(fin, best, np.nan); F[i:i + chunk] = np.where(fin, near[k_], -1); N[i:i + chunk] = ok.sum(1)
    return Z, F, N
NPX = len(PXL); NS = len(BS); STORED = np.array([stored(n_) for n_ in range(NPX)])            # (18, 4) metres before the eye
SX = np.array([s_["x"] for s_ in BS], float); SYU = np.array([s_["yUp"] for s_ in BS], float)   # the sample's place in the px, y up, as the page measured it
WIN = np.array(PXL, float)                                                                      # (18, 2) window px, y up
def places_of(way, idx, table=0):
    # way 1: the still's row is H - 1 - the window's row, a sample's height is 1 - y up; way 2: the row as it is, the height as it is.
    # table 0: the sample's place as it is; 1: x mirrored in the px; 2: the height mirrored in the px; 3: both (the half turn).
    sx = (1 - SX) if table in (1, 3) else SX; yu = (1 - SYU) if table in (2, 3) else SYU
    out = []
    for n_ in idx:
        X = WIN[n_, 0]; Y = (HH - 1 - WIN[n_, 1]) if way == 1 else WIN[n_, 1]; sy = (1 - yu) if way == 1 else yu
        out.append(np.stack([X + sx, Y + sy], 1))
    return np.concatenate(out)
BLOCK = {"A": list(range(0, 9)), "B": list(range(9, 18))}
