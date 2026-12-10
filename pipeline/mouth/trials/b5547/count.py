# count.py (B5547 (3), before the fit): how many px of the lit draws could differ, by sum. wallsum.py's lay (its source, word for word, up to `def read`)
# laid on the made film file 30fd4eeb at the widest speech before and after row 24259 goes 1.5 mm toward the lining's middle in viseme_aa; a px is
# counted when, in either lay, any of its cells has one of the triangles that hold row 24259 nearest, or when a cell's nearest triangle changes.
#   python3 count.py   (no fit, no draw, no file changed)
import sys, numpy as np
W = "/home/user/workspace/VR-Poker/pipeline/mouth/trials/b5545/wall/wallsum.py"; src = open(W).read().split("def read(P, say):")[0]
sys.argv = ["wallsum.py", "/dev/shm/mi/vt94/made/vince-head.film.glb", "/dev/shm/mi/vh2/page_weights.rest.film.placed.json", "wide", "viseme_aa", "--loop", "74"]; exec(src)
Q = 24259; tri = np.nonzero((T == Q).any(1))[0]; P1 = P0.copy(); dv = mid - h["P"][Q]; dv /= np.linalg.norm(dv); P1[Q] += dv * 0.0015 * w["viseme_aa"]
print(f"the triangles that hold row {Q}: {tri.tolist()}; their rows {np.unique(T[tri]).tolist()}; the move's direction at rest (unit) {np.round(dv, 3).tolist()}; viseme_aa's weight {w['viseme_aa']}")
for nm, fov, S, box in (("close (13.3 degrees)", 13.3, 4, (300, 330, 980, 719)), ("the seat (70 degrees)", 70, 8, (595, 345, 695, 410))):
    a = lay(P0, fov, S, box)[1]; b = lay(P1, fov, S, box)[1]; hit = np.isin(a, tri) | np.isin(b, tri); ch = a != b
    def px(m): return m.reshape(m.shape[0] // S, S, m.shape[1] // S, S).sum((1, 3))
    H = px(hit); C = px(ch); U = px(hit | ch); ys, xs = np.nonzero(U > 0)
    print(f"{nm}, box x {box[0]}..{box[2]}, y {box[1]}..{box[3]}: px with a cell on which one of those triangles is nearest, before or after: {int((H > 0).sum())} ({H.sum() / S / S:.1f} px in area); px with a cell whose nearest triangle changes: {int((C > 0).sum())}; "
          f"either: {int((U > 0).sum())}" + (f", within x {xs.min() + box[0]}..{xs.max() + box[0]}, y {ys.min() + box[1]}..{ys.max() + box[1]}" if len(xs) else ""))
