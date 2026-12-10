#!/usr/bin/env python3
"""tri56b.py (B5902 (5), WORDS_list_4.md, its second part, pushed first: the one change is the count rule of pre104.py, over 0.05 mm and within 10 mm): the band's triangles one by one from rows.npz alone; no head file, nothing laid."""
import numpy as np
z = np.load("/dev/shm/mi/b5902/rows.npz"); band = np.arange(43120, 43157); n = 45
o0 = ((z["s0"] > 0.05) & (z["s0"] <= 10.0)).reshape(-1, n).sum(1); o1 = ((z["s1"] > 0.05) & (z["s1"] <= 10.0)).reshape(-1, n).sum(1); f0 = z["f0"].reshape(-1, n).sum(1); f1 = z["f1"].reshape(-1, n).sum(1); m0 = z["s0"].reshape(-1, n).max(1); m1 = z["s1"].reshape(-1, n).max(1)
i5, i6 = 43155 - 43120, 43156 - 43120; ok = (int(o0[i5]), int(o0[i6])) == (16, 8); print(f"tri56b.py: the check: 43155 and 43156 on VT102f, points outside of 45: {int(o0[i5])}, {int(o0[i6])} (pre104.out: 16, 8): {'MET' if ok else 'NOT MET'}")
if not ok: print("tri56b.py: the check is NOT MET: the read is void"); raise SystemExit(0)
print("tri56b.py: triangle: outside on VT102f -> on the form (of 45); no showing skin before, from E0, VT102f -> the form; farthest outside mm VT102f -> the form")
for i, t in enumerate(band): print(f"   {int(t)}: {int(o0[i]):2d} -> {int(o1[i]):2d}; {int(f0[i]):2d} -> {int(f1[i]):2d}; {max(m0[i], 0):.2f} -> {max(m1[i], 0):.2f}")
print(f"tri56b.py: sums: outside {int(o0.sum())} -> {int(o1.sum())}; triangles with a point outside {int((o0 > 0).sum())} -> {int((o1 > 0).sum())}; triangles that read more on the form {[(int(band[i]), int(o0[i]), int(o1[i])) for i in range(len(band)) if o1[i] > o0[i]]}; triangles that read 0 on the form {[int(band[i]) for i in range(len(band)) if o1[i] == 0]}")
print(f"tri56b.py: 43155: {int(o0[i5])} -> {int(o1[i5])}, farthest {max(m0[i5], 0):.2f} -> {max(m1[i5], 0):.2f} mm; 43156: {int(o0[i6])} -> {int(o1[i6])}, farthest {max(m0[i6], 0):.2f} -> {max(m1[i6], 0):.2f} mm. The eye 0.20 m to the left is not read here.")
