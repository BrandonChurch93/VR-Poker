#!/usr/bin/env python3
"""seat102.py (b5710/WORDS_rows.md, pushed before this tool): rule (P3s) on film from the seat (70 degrees), the base VT99f (v99B_f70) and the trial VT101f
(v101B_f70), at the laugh's peak (seat100.py's own seat, stick and judge, run as they stand) and at the widest speech (seat101.py's own way). No build, no
draw, no bar."""
import sys, os, math, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); s100 = open(f"{D}/../b5675/seat100.py").read().replace('os.path.dirname(os.path.abspath(__file__))', repr(f"{D}/../b5675")); exec(s100[s100.index("import sys, os, math"):s100.index('print("seat100.py')])
V101 = "/dev/shm/mi/vt101/VT101f/vince-head.film.glb"
def seatw(path, d):
    FILES["film"] = path; a = Seat("film", "wide"); bx = a.box; a.F = np.asarray(Image.open(f"{LIT}/{d}/vince_film_cam_aaWidest.png").convert("RGB")).astype(float)[bx[1]:bx[3] + 1, bx[0]:bx[2] + 1]; a.L = a.F @ WL; return a
def pair(nm, mk, st):
    out = []
    for tag, path, d in (("the base VT99f 8d1974f4, v99B_f70", V99, "v99B_f70"), ("the trial VT101f 80d6a64d, v101B_f70", V101, "v101B_f70")):
        a = mk(path, d); s = st(a) if callable(st) else st; m, k = judge(a, a.F, flatS(a, S8), s, f"{nm}: {tag}"); out.append((m, k, a))
    (m0, k0, a0), (m1, k1, a1) = out; print(f"   {nm}: pale px the base {int(m0.sum())}, the trial {int(m1.sum())}; pale on both {int((m0 & m1).sum())}; on the trial alone {int((m1 & ~m0).sum())}; on the base alone {int((m0 & ~m1).sum())}; cells whose nearest part differs between the two lays {int((a0.K != a1.K).sum())}; all-lining px that differ between the two stills {int(((np.abs(a0.F - a1.F).max(2) > 0) & (a0.sh[:, :, 6] == 64)).sum())}")
print("seat102.py (b5710/WORDS_rows.md): film from the seat, rule (P3s), the base VT99f against the trial VT101f; no bar")
a96 = seat(V96, "lmB_f70"); st, nrun, mean = stickseat(V96, a96.L.shape, a96.box); print(f"the stick (seat100.py's own, from today's close still): run {nrun} px, {int(st.sum())} px of the box")
pair("1. the laugh's peak", seat, st); pair("2. the widest speech", seatw, lambda a: np.zeros(a.L.shape, bool)); print("seat102.py: done")
