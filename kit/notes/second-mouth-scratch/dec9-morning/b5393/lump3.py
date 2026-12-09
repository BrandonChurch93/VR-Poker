# SCRATCH lump3.py (B5393 (4)): a READ, no build. The lip's loop (skin points of the fitted head on which a point of the mouth's piece lies at rest; a piece point = one with no raw twin),
# its upper half at a face's shapes, raw against fitted, the picture's left (x under 0) against its right, mirrored. mm, the head mesh's own frame.
import sys, json, numpy as np
exec(open('/tmp/s100/lump.py').read().split("raw, fit = sys.argv[1], sys.argv[2]")[0])
P0, U0, T0, F0, _ = head(sys.argv[1]); P1, U1, T1, F1, _ = head(sys.argv[2]); match = np.load('/tmp/s100/lump.match.npy'); m = match >= 0
from scipy.spatial import cKDTree
new = np.nonzero(~m)[0]; old = np.nonzero(m)[0]; d, _ = cKDTree(P1[new]).query(P1[old]); loop = old[d < 1e-3]  # skin points on which a point of the mouth's piece lies (its copy of the loop)
loop = loop[(np.abs(P1[loop, 0]) < 45) & (P1[loop, 2] > 5) & (P1[loop, 1] > -110) & (P1[loop, 1] < -70)]
print(f"loop points (skin points on which a point of the mouth's piece lies, round the mouth): {len(loop)}; at rest x {P1[loop,0].min():.1f} to {P1[loop,0].max():.1f}, y {P1[loop,1].min():.1f} to {P1[loop,1].max():.1f}, z {P1[loop,2].min():.1f} to {P1[loop,2].max():.1f}; moved at rest by the fit: greatest {np.linalg.norm(P1[loop]-P0[match[loop]],axis=1).max():.2f} mm")
for nm, sf in (("laugh's peak", '/tmp/hd/shapes.json'), ("laugh's hold", '/tmp/hd/shapes.hold.json')):
    sh = json.load(open(sf)); X0, _ = pose(P0, T0, sh); X1, _ = pose(P1, T1, sh)
    A = X1[loop]; R = X0[match[loop]]; ymid = (A[:, 1].max() + A[:, 1].min()) / 2
    # upper half: above the line through the two corners (the loop's outermost points)
    cl = A[np.argmin(A[:, 0])]; cr = A[np.argmax(A[:, 0])]; line = cl[1] + (A[:, 0] - cl[0]) / (cr[0] - cl[0]) * (cr[1] - cl[1]); up = A[:, 1] > line + 0.5
    print(f"{nm}: corners at x {cl[0]:.1f}, y {cl[1]:.1f} and x {cr[0]:.1f}, y {cr[1]:.1f} (right less left in y {cr[1]-cl[1]:+.2f}); upper loop points {int(up.sum())}; the fitted against the raw on them: greatest {np.linalg.norm(A[up]-R[up],axis=1).max():.2f} mm, mean (x, y, z) {(A[up]-R[up]).mean(axis=0).round(2).tolist()}")
    o = np.argsort(A[up][:, 0]); Au = A[up][o]; Ru = R[up][o]
    print("   upper loop, the picture's left to its right, fitted x, y, z | fitted less raw x, y, z:")
    print("   " + "; ".join(f"{a[0]:+.1f} {a[1]:.1f} {a[2]:.1f} | {a[0]-r[0]:+.2f} {a[1]-r[1]:+.2f} {a[2]-r[2]:+.2f}" for a, r in zip(Au, Ru)))
    # mirrored: for bands of |x|, the rim's mean y left and right
    print("   band of |x|: y LEFT, y RIGHT (right less left), z LEFT, z RIGHT (right less left), fitted; and the raw's right less left in y, z")
    for a in range(0, 40, 5):
        l = (Au[:, 0] <= -a) & (Au[:, 0] > -a - 5); r = (Au[:, 0] >= a) & (Au[:, 0] < a + 5)
        if l.any() and r.any(): print(f"   {a:2d} to {a+5:2d}: {Au[l][:,1].mean():.2f}, {Au[r][:,1].mean():.2f} ({Au[r][:,1].mean()-Au[l][:,1].mean():+.2f}), {Au[l][:,2].mean():.2f}, {Au[r][:,2].mean():.2f} ({Au[r][:,2].mean()-Au[l][:,2].mean():+.2f}); raw {Ru[r][:,1].mean()-Ru[l][:,1].mean():+.2f}, {Ru[r][:,2].mean()-Ru[l][:,2].mean():+.2f}")
