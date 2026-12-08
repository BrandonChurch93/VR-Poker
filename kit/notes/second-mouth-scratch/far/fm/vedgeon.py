#!/usr/bin/env python3
"""vedgeon.py <vince-head.rough.glb> x,y [x,y ...]: B3746 (3), after the three draws: is each dot's sample in a triangle of the piece seen nearly edge-on?
vsliver.py's pose and eye (as vdotwho.py; vposecheck.py: the pose is the page's). For each px named and each of four sample places in it (STATED: the
usual places of a 4-sample drawer, x,y in the px: 0.375,0.125; 0.875,0.375; 0.125,0.625; 0.625,0.875; the bench's own places are not measured), every
triangle of the piece (either facing) that holds the place or passes within 0.15 px of it: its part, its area in px2, its thinness (twice the area
over its longest edge in the picture, px), which way it faces, the depths of its three points behind the nearest skin facing the eye at the place (mm),
and the slope of its depth across the picture (mm a px, the greater of the two ways). Nothing is drawn.
--thin: only the thin ones (thinness under 1 px, either facing, within 0.5 px of a sample's place), the three nearest a px, with where the triangle's
plane stands against the skin at the px's middle and corner."""
import sys, numpy as np
sys.argv0 = list(sys.argv); pts0 = [a for a in sys.argv[2:] if not a.startswith('--')]
src = open('/tmp/mi/vsliver.py').read().rsplit('\nmain()', 1)[0].split('\ndef main():')[0]; argv = sys.argv; sys.argv = argv[:2]; exec(src)
P, part, F, miss = read(argv[1]); Pw = (M @ np.c_[P, np.ones(len(P))].T).T[:, :3]
f = AIM - EYE; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
V = np.c_[(Pw - EYE) @ r, (Pw - EYE) @ u, (Pw - EYE) @ f]; k = 1 / np.tan(np.radians(FOV / 2)); S = np.c_[(V[:, 0] * k / (W / H) / V[:, 2] + 1) / 2 * W, (1 - V[:, 1] * k / V[:, 2]) / 2 * H]; depth = V[:, 2]
A, B, C = S[F[:, 0]], S[F[:, 1]], S[F[:, 2]]; area = 0.5 * ((B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (C[:, 0] - A[:, 0]) * (B[:, 1] - A[:, 1])); front = area < 0
lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C); tp = part[F].max(1)
NAME = {0: 'skin', 1: 'upper row', 2: 'lower row', 3: 'tongue', 4: 'gum', 5: 'hollow', 6: 'part 6', 7: 'part 7'}
SP = [(0.375, 0.125), (0.875, 0.375), (0.125, 0.625), (0.625, 0.875)]
def bary(t, x, y):
    p, q, s = S[F[t]]; d = (q[1] - s[1]) * (p[0] - s[0]) + (s[0] - q[0]) * (p[1] - s[1])
    if abs(d) < 1e-14: return None
    w0 = ((q[1] - s[1]) * (x - s[0]) + (s[0] - q[0]) * (y - s[1])) / d; w1 = ((s[1] - p[1]) * (x - s[0]) + (p[0] - s[0]) * (y - s[1])) / d; return np.array([w0, w1, 1 - w0 - w1])
def dist(t, x, y):  # px from the place to the triangle (0 inside)
    w = bary(t, x, y)
    if w is not None and (w >= 0).all(): return 0.0
    best = 1e9; q = np.array([x, y])
    for j in range(3):
        a, b = S[F[t, j]], S[F[t, (j + 1) % 3]]; e = b - a; s = np.clip(((q - a) @ e) / max(e @ e, 1e-18), 0, 1); best = min(best, float(np.linalg.norm(a + s * e - q)))
    return best
tot = {}
for a in ([] if '--thin' in sys.argv0 else pts0):
    x, y = [int(v) for v in a.split(',')]; cand = np.nonzero((hi[:, 0] > x - 0.2) & (lo[:, 0] < x + 1.2) & (hi[:, 1] > y - 0.2) & (lo[:, 1] < y + 1.2))[0]; print(f"px {x},{y}:")
    for si, (sx, sy) in enumerate(SP):
        X, Y = x + sx, y + sy; zs = 1e9
        for t in cand:
            if tp[t] != 0 or not front[t]: continue
            w = bary(t, X, Y)
            if w is not None and (w >= 0).all(): zs = min(zs, 1 / (w / depth[F[t]]).sum())
        rows = []
        for t in cand:
            if tp[t] == 0: continue
            dd = dist(t, X, Y)
            if dd > 0.15: continue
            L = max(np.linalg.norm(S[F[t, j]] - S[F[t, (j + 1) % 3]]) for j in range(3)); thin = 2 * abs(area[t]) / L
            # the depth's slope across the picture, from the plane through the three points
            m = np.c_[S[F[t]], np.ones(3)]; g = np.linalg.lstsq(m, depth[F[t]], rcond=None)[0] if abs(area[t]) > 1e-9 else [np.inf, np.inf]
            rows.append((dd, f"      triangle {t} ({NAME[int(tp[t])]}): {'holds the place' if dd == 0 else f'{dd:.3f} px from it'}; area {abs(area[t]):.3f} px2, longest edge {L:.1f} px, thinness {thin:.3f} px; faces {'the eye' if front[t] else 'away'}; its points stand {', '.join(f'{(depth[i] - zs) * 1000:.1f}' for i in F[t])} mm behind the skin; depth's slope {max(abs(g[0]), abs(g[1])) * 1000:.0f} mm a px"))
            if dd == 0: tot.setdefault(si, []).append((x, y, int(t), thin, bool(front[t])))
        print(f"   sample {si} at {sx},{sy}: skin facing the eye {'there' if zs < 1e8 else 'NOT there'}; piece triangles at or within 0.15 px: {len(rows)}")
        for _, s in sorted(rows)[:5]: print(s)
if "--thin" not in sys.argv0: print("triangles of the piece that hold a sample's place, by sample: " + '; '.join(f"sample {si}: " + ', '.join(f"{x},{y} t{t} thin {th:.3f}{'' if fr else ' away'}" for x, y, t, th, fr in v) for si, v in sorted(tot.items())))

if '--thin' in sys.argv0:
    print("THE THIN ONES (thinness under 1 px, either facing, within 0.5 px of a sample's place):")
    for a in pts0:
        x, y = [int(v) for v in a.split(',')]; cand = np.nonzero((hi[:, 0] > x - 0.6) & (lo[:, 0] < x + 1.6) & (hi[:, 1] > y - 0.6) & (lo[:, 1] < y + 1.6) & (tp != 0))[0]; out = []
        for t in cand:
            L = max(np.linalg.norm(S[F[t, j]] - S[F[t, (j + 1) % 3]]) for j in range(3)); thin = 2 * abs(area[t]) / L
            if thin >= 1 or abs(area[t]) < 1e-9: continue
            ds = [dist(t, x + sx, y + sy) for sx, sy in SP]; si = int(np.argmin(ds))
            if ds[si] > 0.5: continue
            zs = 1e9
            for q in np.nonzero((hi[:, 0] > x) & (lo[:, 0] < x + 1) & (hi[:, 1] > y) & (lo[:, 1] < y + 1) & (tp == 0) & front)[0]:
                w = bary(q, x + SP[si][0], y + SP[si][1])
                if w is not None and (w >= 0).all(): zs = min(zs, 1 / (w / depth[F[q]]).sum())
            g = np.linalg.lstsq(np.c_[S[F[t]], np.ones(3)], depth[F[t]], rcond=None)[0]; zc = (g[0] * (x + 0.5) + g[1] * (y + 0.5) + g[2] - zs) * 1000; z0 = (g[0] * x + g[1] * y + g[2] - zs) * 1000
            out.append((ds[si], f"   triangle {t} ({NAME[int(tp[t])]}), thinness {thin:.3f} px, longest edge {L:.1f} px, faces {'the eye' if front[t] else 'away'}: nearest to sample {si}'s place ({'holds it' if ds[si] == 0 else f'{ds[si]:.3f} px off'}); its nearest point {min((depth[i] - zs) * 1000 for i in F[t]):.1f} mm behind the skin; depth's slope {np.hypot(g[0], g[1]) * 1000:.0f} mm a px; its plane at the px's middle {zc:+.1f} mm, at the px's corner {z0:+.1f} mm from the skin (minus = before it)"))
        print(f"px {x},{y}: {len(out)} thin"); [print(sx) for _, sx in sorted(out)[:3]]
