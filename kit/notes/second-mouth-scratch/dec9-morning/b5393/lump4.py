# SCRATCH lump4.py (B5393 (4)): a READ, no build. The upper lip's skin at the laugh's shapes, raw head against fitted head (points matched by UV), mm in the head mesh's own frame (x over 0 = the picture's right).
# The lip's lower edge seen from the front = in a band of x, the lowest y of the skin points above the opening (pose y from -86 to -70, z over -2, |x| under 50).
import sys, json, numpy as np
exec(open('/tmp/s100/lump.py').read().split("raw, fit = sys.argv[1], sys.argv[2]")[0])
P0, U0, T0, F0, _ = head(sys.argv[1]); P1, U1, T1, F1, _ = head(sys.argv[2]); match = np.load('/tmp/s100/lump.match.npy'); m = match >= 0; idx = np.nonzero(m)[0]
for nm, sf in (("laugh's peak", '/tmp/hd/shapes.json'), ("laugh's hold", '/tmp/hd/shapes.hold.json')):
    sh = json.load(open(sf)); X0, _ = pose(P0, T0, sh); X1, _ = pose(P1, T1, sh); A = X1[idx]; R = X0[match[idx]]
    reg = (A[:, 1] > -86) & (A[:, 1] < -70) & (A[:, 2] > -2) & (np.abs(A[:, 0]) < 50)
    d = np.linalg.norm(A[reg] - R[reg], axis=1)
    print(f"{nm}: skin points of the upper lip's region with a raw twin: {int(reg.sum())}; the fitted against the raw: greatest {d.max():.2f} mm, over 0.25 mm: {int((d > 0.25).sum())}, mean (x, y, z) {(A[reg]-R[reg]).mean(axis=0).round(3).tolist()}")
    nt = X1[~m]; regn = (nt[:, 1] > -86) & (nt[:, 1] < -70) & (nt[:, 2] > -2) & (np.abs(nt[:, 0]) < 50)
    print(f"   points of the mouth's piece (no raw twin) in the same region: {int(regn.sum())}")
    print("   band of |x| mm: lowest skin y LEFT (its z) | RIGHT (its z) | right less left in y; the raw's same three; lowest piece point y LEFT | RIGHT less the skin's lowest there")
    for a in range(0, 48, 4):
        row = []
        for X in (A, R):
            l = reg & (X[:, 0] <= -a) & (X[:, 0] > -a - 4); r = reg & (X[:, 0] >= a) & (X[:, 0] < a + 4)
            kl = np.nonzero(l)[0][np.argmin(X[l][:, 1])]; kr = np.nonzero(r)[0][np.argmin(X[r][:, 1])]
            row.append((X[kl], X[kr]))
        pl = regn & (nt[:, 0] <= -a) & (nt[:, 0] > -a - 4); pr = regn & (nt[:, 0] >= a) & (nt[:, 0] < a + 4)
        f = row[0]; r_ = row[1]
        print(f"   {a:2d} to {a+4:2d}: {f[0][1]:.2f} ({f[0][2]:.1f}) | {f[1][1]:.2f} ({f[1][2]:.1f}) | {f[1][1]-f[0][1]:+.2f}; raw {r_[0][1]:.2f} ({r_[0][2]:.1f}) | {r_[1][1]:.2f} ({r_[1][2]:.1f}) | {r_[1][1]-r_[0][1]:+.2f}; piece {(nt[pl][:,1].min()-f[0][1]) if pl.any() else float('nan'):+.2f} | {(nt[pr][:,1].min()-f[1][1]) if pr.any() else float('nan'):+.2f}")
