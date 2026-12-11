# where3_b6439.py: the open edges of skin, where they lie (where2 fell on the rows that no triangle holds; where.out and where2.out kept as they fell). Read only.
import io, contextlib, numpy as np
s = open("/dev/shm/mi/b6439/crack_b6439.py").read(); s = s[:s.index("PX = [")]
with contextlib.redirect_stdout(io.StringIO()): exec(s)
c, pl, pm = stills["c1_seat"]; eye = np.array(c["eye"], float); fov = c["fovDegrees"]; X, Y, Z = project(Pw, eye, fov)
rows = np.where(gap_all > 1e-6)[0]; held = np.isin(np.arange(len(R0)), T.ravel())
print(f"rows of the head that no triangle holds: {int((~held).sum())}; of the 70 parted doubled rows, held by no triangle: {int((~held[rows]).sum())}; held: {rows[held[rows]].tolist()}")
op = [e for e, ts in allE if len(ts) == 1 and len(EG[(min(G[e[0]], G[e[1]]), max(G[e[0]], G[e[1]]))]) == 1]
mx = np.array([(X[i] + X[k]) / 2 for i, k in op]); my = np.array([(Y[i] + Y[k]) / 2 for i, k in op]); ins = (mx >= BOX[0]) & (mx <= BOX[2]) & (my >= BOX[1]) & (my <= BOX[3])
fr = np.array([den_of(E[e][0], X, Y) < 0 for e in op])
print(f"open edges of skin triangles: {len(op)}; c1 px x {mx.min():.0f}..{mx.max():.0f}, y {my.min():.0f}..{my.max():.0f}; middle inside the mouth's box {BOX}: {int(ins.sum())} (x {mx[ins].min():.1f}..{mx[ins].max():.1f}, y {my[ins].min():.1f}..{my[ins].max():.1f}; the opening in c1 by the paint x 497..580, y 529..554); of those {int(ins.sum())}: on a triangle drawn from c1's eye {int((fr & ins).sum())}, on one that looks away {int((~fr & ins).sum())}")
print(f"   the other {int((~ins).sum())} open edges: y under 505: {int((my < 505).sum())}; y over 585: {int((my > 585).sum())}; beside the box: {int(((my >= 505) & (my <= 585) & ~ins).sum())}")
# are the open edges in the box the rim of the skin toward the mouth's inside? how far behind the lips' front they lie along the eye's axis
zin = np.array([(Z[i] + Z[k]) / 2 for i, k in op])[ins]; print(f"   those in the box lie {zin.min():.3f}..{zin.max():.3f} m along the eye's axis; the cover at the 5 px lies 1.089..1.131 m")
for key, x, y, p in PX:
    cc = stills[key][0]; Xc, Yc, Zc = project(Pw, np.array(cc["eye"], float), cc["fovDegrees"]); ox = np.array([(Xc[i] + Xc[k]) / 2 for i, k in op]); oy = np.array([(Yc[i] + Yc[k]) / 2 for i, k in op]); d = np.hypot(ox - (x + 0.5), oy - (y + 0.5)); q = int(d.argmin()); dr = np.hypot(Xc[rows] - (x + 0.5), Yc[rows] - (y + 0.5))
    print(f"   {key} ({x}, {y}): the nearest open skin edge's middle {d.min():.1f} px away at ({ox[q]:.1f}, {oy[q]:.1f}), {(Zc[op[q][0]] + Zc[op[q][1]]) / 2:.3f} m along the axis, on a triangle {'drawn' if den_of(E[op[q]][0], Xc, Yc) < 0 else 'that looks away'}; the nearest parted doubled row {dr.min():.1f} px away")
