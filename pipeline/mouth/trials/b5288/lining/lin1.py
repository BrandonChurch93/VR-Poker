#!/usr/bin/env python3
# lin1.py: the list's item "the lining's outer side 1.48 mm in front of the skin under the lower lip at the laugh", rows first (reads only: no build,
# no draw, no fit, no bar). The 1.48 mm of b5266's band.py was read along the eye's line from seat 1 against the PLACED file's nearest surface.
# This read is in the file's own space, on the carried film file alone (e681627e): for each row of the lining (part 5, rows 24209..24523) the nearest
# point of the file's own skin (part 0) by exact point to triangle distance, and the side of that triangle the row stands on (the triangle's own
# winding; outward is checked below against the head's middle). "Outside" = on the skin's outer side, i.e. through the skin. At rest, at the laugh's
# peak (the page's weights) and at the widest speech (viseme_aa 1 with jawOpen 0.749, as b5266 drew it).
import sys, json, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M
g = M.load("/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"); h = g["head"]; T = h["T"]; part = h["part"]; d = json.load(open("/dev/shm/mi/vh2/page_weights.laugh.film.placed.json"))
skinT = T[(part[T] == 0).all(1)]; lin = np.where(part == 5)[0]; R = h["P"] * 1000
def closest(p, a, b, c):
    # Ericson's closest point on a triangle, for one point against many triangles
    ab = b - a; ac = c - a; ap = p - a; d1 = (ab * ap).sum(1); d2 = (ac * ap).sum(1); bp = p - b; d3 = (ab * bp).sum(1); d4 = (ac * bp).sum(1); cp = p - c; d5 = (ab * cp).sum(1); d6 = (ac * cp).sum(1)
    vc = d1 * d4 - d3 * d2; vb = d5 * d2 - d1 * d6; va = d3 * d6 - d5 * d4; den = np.maximum(va + vb + vc, 1e-30); v = vb / den; w = vc / den; q = a + ab * v[:, None] + ac * w[:, None]
    m = (d1 <= 0) & (d2 <= 0); q[m] = a[m]; m2 = (d3 >= 0) & (d4 <= d3); q[m2] = b[m2]; m3 = (d6 >= 0) & (d5 <= d6); q[m3] = c[m3]
    e = (vc <= 0) & (d1 >= 0) & (d3 <= 0) & ~m & ~m2; q[e] = a[e] + ab[e] * (d1[e] / np.maximum(d1[e] - d3[e], 1e-30))[:, None]
    e2 = (vb <= 0) & (d2 >= 0) & (d6 <= 0) & ~m & ~m3; q[e2] = a[e2] + ac[e2] * (d2[e2] / np.maximum(d2[e2] - d6[e2], 1e-30))[:, None]
    e3 = (va <= 0) & ((d4 - d3) >= 0) & ((d5 - d6) >= 0) & ~m2 & ~m3; t = ((d4 - d3) / np.maximum((d4 - d3) + (d5 - d6), 1e-30)); q[e3] = b[e3] + (c[e3] - b[e3]) * t[e3][:, None]
    return q
def read(name, w):
    P = M.posed(g, w) * 1000; a, b, c = P[skinT[:, 0]], P[skinT[:, 1]], P[skinT[:, 2]]; n = np.cross(b - a, c - a); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-30)[:, None]
    mid = P[part == 0].mean(0); outw = float((((a + b + c) / 3 - mid) * n).sum(1).__gt__(0).mean()); rows = []
    for r in lin:
        q = closest(P[r], a, b, c); dv = P[r] - q; dist = np.linalg.norm(dv, axis=1); k = int(np.argmin(dist)); rows.append((r, dist[k], float(dv[k] @ n[k]), k))
    A = np.array([(r, dd, s) for r, dd, s, k in rows]); out = A[:, 2] > 0
    print(f"== {name}: the skin's triangles facing away from the head's middle: {outw:.3f}; the lining's {len(lin)} rows: on the skin's outer side {int(out.sum())}; of those, farther out than 0.1 mm: {int((A[out, 1] > 0.1).sum())}, than 0.5 mm: {int((A[out, 1] > 0.5).sum())}, than 1 mm: {int((A[out, 1] > 1).sum())}, than 2 mm: {int((A[out, 1] > 2).sum())}; greatest {A[out, 1].max() if out.any() else 0:.2f} mm, middle {float(np.median(A[out, 1])) if out.any() else 0:.2f} mm")
    ins = ~out; print(f"   on the inner side {int(ins.sum())} rows: nearer the skin than 0.5 mm: {int((A[ins, 1] < 0.5).sum())}, than 1 mm: {int((A[ins, 1] < 1).sum())}; least {A[ins, 1].min():.2f} mm, middle {float(np.median(A[ins, 1])):.2f} mm")
    o = A[out & (A[:, 1] > 0.1)]
    if len(o):
        rr = o[:, 0].astype(int); x, y, z = R[rr, 0], R[rr, 1], R[rr, 2]
        print(f"   the rows farther out than 0.1 mm: {rr.min()}..{rr.max()}; rest place mm x {x.min():+.1f}..{x.max():+.1f}, y {y.min():+.1f}..{y.max():+.1f}, z {z.min():+.1f}..{z.max():+.1f}; by height: above y -105: {int((y > -105).sum())}, y -105..-115: {int(((y <= -105) & (y > -115)).sum())}, under y -115: {int((y <= -115).sum())}; by side: x under -5: {int((x < -5).sum())}, middle: {int((abs(x) <= 5).sum())}, x over +5: {int((x > 5).sum())}")
        print("   the ten farthest out (row, mm out, rest x y z): " + "; ".join(f"{int(r)} {dd:.2f} ({R[int(r), 0]:+.1f}, {R[int(r), 1]:+.1f}, {R[int(r), 2]:+.1f})" for r, dd, s in o[np.argsort(-o[:, 1])[:10]]))
    nr = A[out & (A[:, 1] <= 5)]; print(f"   NEAR ONLY (the side is not to be trusted far from the skin: the skin is an open sheet and a row deep in the throat has its nearest skin at the neck's rim): rows on the outer side and within 5 mm of the skin: {len(nr)}" + (": " + "; ".join(f"{int(r)} {dd:.2f} mm out, rest ({R[int(r), 0]:+.1f}, {R[int(r), 1]:+.1f}, {R[int(r), 2]:+.1f})" for r, dd, s_ in nr[np.argsort(-nr[:, 1])]) if len(nr) else ""))
    ni = A[ins & (A[:, 1] <= 1)]; rr = ni[:, 0].astype(int); print(f"   rows on the inner side within 1 mm of the skin: {len(ni)}; rows {rr.min()}..{rr.max()}; of them exactly on it (under 0.01 mm): {int((ni[:, 1] < 0.01).sum())}")
    return A
A0 = read("rest", {}); A1 = read("the laugh's peak (the page's weights)", dict(d["shapes"])); A2 = read("the widest speech (viseme_aa 1, jawOpen 0.749)", {"viseme_aa": 1.0, "jawOpen": 0.749})
print(f"the head's shape names hold viseme_aa: {'viseme_aa' in h['names']}; jawOpen: {'jawOpen' in h['names']}")
