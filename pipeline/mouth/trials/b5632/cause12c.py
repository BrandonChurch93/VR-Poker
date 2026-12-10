#!/usr/bin/env python3
"""cause12c.py: ONE MEND of cause12.py's cut (C), written after its run and said so. The slip, mine: in (C)'s loop the rough lay was never made, so the line
"-- rough" of cause12.out is the film's line printed twice and is VOID. This prints what WORDS_c12.md's (C) said for rough (the same px on rough: which
triangles, stored colour, facing), and, added after the run with no bar, the film patch's rows one by one. Nothing else of cause12.py is run again."""
import sys, numpy as np
from scipy import ndimage as ndi
src = open(__file__.replace("cause12c.py", "cause12.py")).read(); exec(src[:src.index('print("cause12.py (WORDS_c12.md)')])
print("cause12c.py: the mend of (C); the widest speech, close; the base tree's stills; no fit, no draw, no bar")
fl = Lay("film", "wide"); mark = p3mark(fl.sh, fl.L); lab, n = ndi.label(mark, structure=E8); sz = np.bincount(lab.ravel())[1:]; patch = lab == 1 + int(sz.argmax()); print(f"the film's patch: {int(patch.sum())} px at {where(patch)}")
tr = fl.tris(patch, 6); cells = fl.cells(patch, 6)
print("film, the patch's triangles one by one (triangle; its cells in the patch; facing the eye; its three rows):")
for t in tr: print(f"   {t}: {int((cells & (fl.tid == t)).sum()) / 16:.1f} px in area; facing {fl.face[t]:.2f}; rows {fl.T[t].tolist()}")
print("film, the patch's rows one by one (row; at rest mm; stored colour):")
for i in np.unique(fl.T[tr]): print(f"   {i}: [{fl.R[i][0]:.1f}, {fl.R[i][1]:.1f}, {fl.R[i][2]:.1f}] {rgb(fl.C[i])}")
lin = fl.sh[:, :, 6] == 16; sur = ndi.binary_dilation(patch, structure=E8, iterations=20) & ~patch & lin; ts = fl.tris(sur, 6); print(f"film, the surround's all-lining px {int(sur.sum())}: triangles {len(ts)} ({int(np.isin(ts, tr).sum())} of them also under the patch); their rows' stored colour middle {rgb(np.median(fl.C[np.unique(fl.T[ts])], 0))}; all lining triangles in the file {int((fl.kind == 6).sum())}")
a = Lay("rough", "wide"); lin = a.sh[:, :, 6] == 16; sur = ndi.binary_dilation(patch, structure=E8, iterations=20) & ~patch & lin; tr = a.tris(patch, 6); ts = a.tris(sur, 6); rows = np.unique(a.T[tr])
print(f"-- rough, the same px: by the lay: " + ", ".join(f"{KN[q]} {a.sh[patch][:, q].sum() / 16:.1f} px" for q in range(8) if a.sh[patch][:, q].sum()) + f"; luminance middle {np.median(a.L[patch]):.1f} against the surround's all-lining px {np.median(a.L[sur]):.1f} ({int(sur.sum())} px); mean colour {rgb(a.F[patch].mean(0))} against {rgb(a.F[sur].mean(0))}")
print(f"   the lining's triangles under it {len(tr)}; facing the eye {np.median(a.face[tr]):.2f} ({a.face[tr].min():.2f}..{a.face[tr].max():.2f}), the surround's {np.median(a.face[ts]):.2f}; all lining triangles in the file {int((a.kind == 6).sum())}; rows one by one:")
for i in rows: print(f"   {i}: [{a.R[i][0]:.1f}, {a.R[i][1]:.1f}, {a.R[i][2]:.1f}] {rgb(a.C[i])}")
