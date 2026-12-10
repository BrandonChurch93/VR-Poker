#!/usr/bin/env python3
"""tab_lin.py: a TABLE of lin102.npz as lin102.py's one run saved it; no new measure, no file read but that one. For each pose: every lining
triangle with a point outside the showing skin by more than 0.05 mm within 10 mm (id: points outside of 45, the farthest mm), in the order of
the ids; the count of such triangles by the farthest point's band; and triangle 43156's own line."""
import numpy as np
z = np.load("/dev/shm/mi/b5806/lin102.npz")
for pk, nm in (("laugh", "the laugh's peak"), ("wide", "the widest speech")):
    D, out, tri = z[pk + "_D"], z[pk + "_out"], z[pk + "_tri"]; ids = np.unique(tri[out]); row = []; far = []
    for t in ids:
        m = out & (tri == t); row.append(f"{int(t)}: {int(m.sum())}, {D[m].max():.2f}"); far.append(D[m].max())
    far = np.array(far); print(f"tab_lin.py: {nm}: {len(ids)} triangles, {int(out.sum())} points; the farthest point 2.00 mm or under on {int((far <= 2).sum())}, over 2.00 to 5.00 mm on {int(((far > 2) & (far <= 5)).sum())}, over 5.00 mm on {int((far > 5).sum())}")
    m = out & (tri == 43156); print(f"   triangle 43156: {int(m.sum())} of {int((tri == 43156).sum())} points outside" + (f", the farthest {D[m].max():.2f} mm" if m.any() else ""))
    for i in range(0, len(row), 8): print("   " + " | ".join(row[i:i + 8]))
