#!/usr/bin/env python3
"""vedgescan.py <vince-head.rough.glb> <triangle> : every px and sample place (the usual four, STATED) that the triangle holds in vsliver.py's pose, with
its plane's depth against the skin's at that place (mm; minus = before the skin) taken at: the sample's own place, the px's middle, the px's corner.
For sorting what the drawer does with a thin triangle's depth: the stills say which of these px are dots. Nothing is drawn."""
import sys, numpy as np
argv0 = list(sys.argv); src = open('/tmp/mi/vsliver.py').read().rsplit('\nmain()', 1)[0].split('\ndef main():')[0]; sys.argv = argv0[:2]; exec(src)
P, part, F, miss = read(argv0[1]); Pw = (M @ np.c_[P, np.ones(len(P))].T).T[:, :3]; T = int(argv0[2]); DOTS = {tuple(int(v) for v in a.split(',')) for a in argv0[3:]}
f = AIM - EYE; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
V = np.c_[(Pw - EYE) @ r, (Pw - EYE) @ u, (Pw - EYE) @ f]; k = 1 / np.tan(np.radians(FOV / 2)); S = np.c_[(V[:, 0] * k / (W / H) / V[:, 2] + 1) / 2 * W, (1 - V[:, 1] * k / V[:, 2]) / 2 * H]; depth = V[:, 2]
A, B, C = S[F[:, 0]], S[F[:, 1]], S[F[:, 2]]; area = 0.5 * ((B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (C[:, 0] - A[:, 0]) * (B[:, 1] - A[:, 1])); front = area < 0
lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C); tp = part[F].max(1); SP = [(0.375, 0.125), (0.875, 0.375), (0.125, 0.625), (0.625, 0.875)]
def bary(t, x, y):
    p, q, s = S[F[t]]; d = (q[1] - s[1]) * (p[0] - s[0]) + (s[0] - q[0]) * (p[1] - s[1])
    w0 = ((q[1] - s[1]) * (x - s[0]) + (s[0] - q[0]) * (y - s[1])) / d; w1 = ((s[1] - p[1]) * (x - s[0]) + (p[0] - s[0]) * (y - s[1])) / d; return np.array([w0, w1, 1 - w0 - w1])
g = np.linalg.lstsq(np.c_[S[F[T]], np.ones(3)], depth[F[T]], rcond=None)[0]; skin = np.nonzero((tp == 0) & front)[0]; n = [0, 0, 0, 0]; hit = {}; tal = {}
print(f"triangle {T}: in the picture x {lo[T, 0]:.2f} to {hi[T, 0]:.2f}, y {lo[T, 1]:.2f} to {hi[T, 1]:.2f}; depth's slope {g[0] * 1000:+.1f} mm a px across, {g[1] * 1000:+.1f} mm a px down")
for y in range(int(lo[T, 1]), int(hi[T, 1]) + 1):
    for x in range(int(lo[T, 0]), int(hi[T, 0]) + 1):
        for si, (sx, sy) in enumerate(SP):
            if not (bary(T, x + sx, y + sy) >= 0).all(): continue
            zs = 1e9
            for q in skin[(hi[skin, 0] > x) & (lo[skin, 0] < x + 1) & (hi[skin, 1] > y) & (lo[skin, 1] < y + 1)]:
                w = bary(q, x + sx, y + sy)
                if (w >= 0).all(): zs = min(zs, 1 / (w / depth[F[q]]).sum())
            z = lambda a, b: (g[0] * a + g[1] * b + g[2] - zs) * 1000; dot = (x, y) in DOTS; n[si] += 1; kk = ('corner before the skin' if z(x, y) < 0 else 'corner behind the skin'); tal.setdefault(kk, [0, 0]); tal[kk][0] += 1; tal[kk][1] += int(dot); hit[(x, y)] = hit.get((x, y), '') + str(si)
            print(f"  px {x},{y} sample {si}: plane at the sample's place {z(x + sx, y + sy):+6.1f}, at the px's middle {z(x + .5, y + .5):+6.1f}, at the px's corner {z(x, y):+6.1f} mm from the skin{'   <- A DOT in the stills' if dot else ''}")
print(f"places held, by sample: {n}; px held {len(hit)}, of them dots in the stills {sum(1 for p in hit if p in DOTS)}; dots named that the triangle does not hold: {sorted(DOTS - set(hit))}")
print("by the plane's depth at the px's corner: " + '; '.join(f"{k}: {v[0]} places, {v[1]} of them dots in the stills" for k, v in sorted(tal.items())))
