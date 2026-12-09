# SCRATCH lump5.py (B5415 (2), (3)): READS, no build. (A) the lip's loop of the fitted newer head (1b847a62) beside the same points of the line's older head (db9ba1f1: the same 12,499 points and marks) and of the raw newer head,
# at the laugh's peak: the upper loop's y and z, left against right. (B) at the spoken frame's mouth: the lip's loop near the corners (|x| over 22 mm at the pose), fitted against raw, point by point along the loop.
import sys, json, numpy as np
from scipy.spatial import cKDTree
exec(open('/tmp/s100/lump.py').read().split("raw, fit = sys.argv[1], sys.argv[2]")[0])
P0, U0, T0, F0, _ = head('/tmp/s100/raw.film.glb'); P1, U1, T1, F1, _ = head('/tmp/s100/fs1e.film.glb'); P2, U2, T2, F2, _ = head('/tmp/s100/tip.film.glb'); match = np.load('/tmp/s100/lump.match.npy'); m = match >= 0
print(f"older head against fitted newer head: same point count {len(P2) == len(P1)}, UV the same on {int((np.abs(U2 - U1).max(axis=1) < 1e-6).sum())} of {len(P1)} points, faces the same {bool(F1.shape == F2.shape and (F1 == F2).all())}; at rest the skin (mark 0) points stand apart: median {np.median(np.linalg.norm(P2[m]-P1[m],axis=1)):.2f} mm, greatest {np.linalg.norm(P2[m]-P1[m],axis=1).max():.2f} mm")
new = np.nonzero(~m)[0]; old = np.nonzero(m)[0]; d, _ = cKDTree(P1[new]).query(P1[old]); loop = old[d < 1e-3]
d2, _ = cKDTree(P2[new]).query(P2[old]); loop2 = old[d2 < 1e-3]; print(f"loop points: newer {len(loop)}, older by its own piece {len(loop2)}, shared {len(np.intersect1d(loop, loop2))}")
def upper(X, lp):
    A = X[lp]; cl = A[np.argmin(A[:, 0])]; cr = A[np.argmax(A[:, 0])]; line = cl[1] + (A[:, 0] - cl[0]) / (cr[0] - cl[0]) * (cr[1] - cl[1]); up = A[:, 1] > line + 0.5; o = np.argsort(A[up][:, 0]); return lp[up][o]
sh = json.load(open('/tmp/hd/shapes.json'))
X1, _ = pose(P1, T1, sh); X0, _ = pose(P0, T0, sh); X2, _ = pose(P2, T2, sh)
print("(A) laugh's peak, the upper loop from |x| 24 mm out, x y z of each point from the middle outward:")
for tag, X, lp, ix in (("newer fitted", X1, loop, None), ("newer raw   ", X0, loop, match), ("older (line)", X2, loop2, None)):
    u = upper(X1 if ix is not None else X, lp); Q = X[ix[u]] if ix is not None else X[u]
    for side, s in (("LEFT ", -1), ("RIGHT", 1)):
        w = Q[:, 0] * s >= 24; q = Q[w]; q = q[np.argsort(q[:, 0] * s)]
        ys = q[:, 1]; print(f"  {tag} {side}: " + "; ".join(f"{a[0]:+.1f} {a[1]:.1f} {a[2]:.1f}" for a in q) + f" | greatest step in y between neighbours {np.abs(np.diff(ys)).max():.2f} mm, y range {ys.max()-ys.min():.2f} mm")
sp = json.load(open('/tmp/hd/shapes.spoken.json'))
X1, _ = pose(P1, T1, sp); X0, _ = pose(P0, T0, sp)
A = X1[loop]; R = X0[match[loop]]; dn = np.linalg.norm(A - R, axis=1)
print(f"(B) spoken frame's mouth: the loop's {len(loop)} points, fitted against raw: over 0.05 mm {int((dn > 0.05).sum())}, over 0.5 mm {int((dn > 0.5).sum())}, greatest {dn.max():.2f} mm; corners at x {A[:,0].min():.1f} and {A[:,0].max():.1f}")
cl = A[np.argmin(A[:, 0])]; cr = A[np.argmax(A[:, 0])]; line = cl[1] + (A[:, 0] - cl[0]) / (cr[0] - cl[0]) * (cr[1] - cl[1])
for half, w in (("upper", A[:, 1] > line + 0.3), ("lower", A[:, 1] < line - 0.3)):
    for side, s in (("LEFT ", -1), ("RIGHT", 1)):
        k = w & (A[:, 0] * s > 22); a = A[k]; r = R[k]; o = np.argsort(a[:, 0] * s); a = a[o]; r = r[o]
        print(f"  {half} loop {side}, from 22 mm out to the corner: fitted x y z | fitted less raw x y z: " + "; ".join(f"{p[0]:+.1f} {p[1]:.1f} {p[2]:.1f} | {p[0]-q[0]:+.2f} {p[1]-q[1]:+.2f} {p[2]-q[2]:+.2f}" for p, q in zip(a, r)))
        if len(a) > 2: print(f"      y steps between neighbours, fitted: {np.diff(a[:,1]).round(2).tolist()}; raw: {np.diff(r[:,1]).round(2).tolist()}; turns of the step's sign: fitted {int((np.diff(np.sign(np.diff(a[:,1]))) != 0).sum())}, raw {int((np.diff(np.sign(np.diff(r[:,1]))) != 0).sum())}")
# skin within 8 mm of each corner
for side, c in (("LEFT ", cl), ("RIGHT", cr)):
    k = np.linalg.norm(X1[old] - c, axis=1) < 8; dd = np.linalg.norm(X1[old][k] - X0[match[old]][k], axis=1); kp = np.linalg.norm(X1[new] - c, axis=1) < 8
    mk = np.round(acc(*load('/tmp/s100/fs1e.film.glb'), [mm for mm in load('/tmp/s100/fs1e.film.glb')[0]['meshes'] if mm.get('name') == 'head'][0]['primitives'][0]['attributes']['_PART'])[:, 0]).astype(int)
    print(f"  within 8 mm of the {side} corner ({c.round(1).tolist()}): skin points {int(k.sum())}, moved by the fit over 0.05 mm {int((dd > 0.05).sum())}, over 0.5 mm {int((dd > 0.5).sum())}, greatest {dd.max():.2f} mm; piece points {int(kp.sum())}, by mark {dict(zip(*[x.tolist() for x in np.unique(mk[new][kp], return_counts=True)]))}")
