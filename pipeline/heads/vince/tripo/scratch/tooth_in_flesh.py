#!/usr/bin/env python3
"""scratch print (lead's B3995 (2): a row that passes on the join's pair and is red on the ruled pair is mended as a
trial of its own, print first): which points of the teeth or the tongue the kit's rule counts as through the flesh in a
face of pipeline/heads/vince/presets.json, how deep, and what skin they lie in.
   python3 tooth_in_flesh.py <pair folder> <tier> <face> [<face> ...]
The rule is that of tests/faces.head.vince.test.ts (through): a hard point (teeth, tongue; one of each place) counts
where a ray from it along +z crosses the soft surface (skin, mouth's inside) an odd number of times and at least one of
the two tilted rays (0.05 to its own side and 0.07 up; the other way) does too; its depth is its distance to the nearest
soft triangle. Prints every such point with its depth, its part, its place as laid, the nearest soft triangle (its
points, whether they are skin before the line, behind the lips, or the mouth's inside), that triangle's facing, and the
shapes of the face that move the triangle's points and the point. Writes nothing."""
import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import at_still as A, lip_teeth_row as LT
pair, tier = sys.argv[1:3]; pre = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/presets.json')); FACES = {**pre['faces'], **pre.get('more', {})}
g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = A.parts(g); part, tri, T, P0 = g["part"], g["tri"], g["T"], g["P"]
num = g["extras"]["partNumbers"]; softp = [num["skin"], num["mouth_interior"]]; hardp = [num["teeth_upper"], num["teeth_lower"], num["tongue"]]; name = {v: k for k, v in num.items()}
st = tri[np.isin(part[tri[:, 0]], softp)]
seen = set(); hard = []
for i in np.nonzero(np.isin(part, hardp))[0]:
    k = (int(part[i]),) + tuple(P0[i].astype('<f4').tobytes())
    if k not in seen: seen.add(k); hard.append(i)
hard = np.array(hard)
def odd(P, dirs):
    out = np.zeros(len(hard), bool)
    for s in (1, -1):
        dx, dy = dirs(s); sx = P[:, 0] - dx * P[:, 2]; sy = P[:, 1] - dy * P[:, 2]; sel = np.nonzero((np.where(P[hard, 0] >= 0, 1, -1) == s))[0]; hx = sx[hard[sel]]; hy = sy[hard[sel]]; hz = P[hard[sel], 2]
        a, b, c = st[:, 0], st[:, 1], st[:, 2]; area = (sx[b] - sx[a]) * (sy[c] - sy[a]) - (sx[c] - sx[a]) * (sy[b] - sy[a])
        for t in np.nonzero(area != 0)[0]:
            ax, ay, bx, by, cx, cy = sx[a[t]], sy[a[t]], sx[b[t]], sy[b[t]], sx[c[t]], sy[c[t]]
            m = (hx >= min(ax, bx, cx)) & (hx <= max(ax, bx, cx)) & (hy >= min(ay, by, cy)) & (hy <= max(ay, by, cy))
            if not m.any(): continue
            px, py = hx[m], hy[m]; w0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area[t]; w1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area[t]; w2 = 1 - w0 - w1
            z = w0 * P[a[t], 2] + w1 * P[b[t], 2] + w2 * P[c[t], 2]; hit = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (z > hz[m]); idx = sel[np.nonzero(m)[0][hit]]; out[idx] ^= True
    return out
def to_tris(P, p):
    a, b, c = P[st[:, 0]], P[st[:, 1]], P[st[:, 2]]; ab = b - a; ac = c - a; ap = p - a
    d1 = (ab * ap).sum(1); d2 = (ac * ap).sum(1); bp = p - b; d3 = (ab * bp).sum(1); d4 = (ac * bp).sum(1); cp = p - c; d5 = (ab * cp).sum(1); d6 = (ac * cp).sum(1)
    va = d3 * d6 - d5 * d4; vb = d5 * d2 - d1 * d6; vc = d1 * d4 - d3 * d2; den = va + vb + vc; den = np.where(np.abs(den) < 1e-30, 1e-30, den); v = vb / den; w = vc / den; q = a + ab * v[:, None] + ac * w[:, None]
    q = np.where(((d1 <= 0) & (d2 <= 0))[:, None], a, q); q = np.where(((d3 >= 0) & (d4 <= d3))[:, None], b, q); q = np.where(((d6 >= 0) & (d5 <= d6))[:, None], c, q)
    e = (vc <= 0) & (d1 >= 0) & (d3 <= 0); q = np.where(e[:, None], a + ab * (d1 / np.where(d1 - d3 == 0, 1, d1 - d3))[:, None], q)
    e = (vb <= 0) & (d2 >= 0) & (d6 <= 0); q = np.where(e[:, None], a + ac * (d2 / np.where(d2 - d6 == 0, 1, d2 - d6))[:, None], q)
    e = (va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0); q = np.where(e[:, None], b + (c - b) * ((d4 - d3) / np.where((d4 - d3) + (d5 - d6) == 0, 1, (d4 - d3) + (d5 - d6)))[:, None], q)
    d = np.linalg.norm(q - p, axis=1); k = d.argmin(); return float(d[k]), int(k), q[k]
for face in sys.argv[3:]:
    P = A.lay(g, FACES[face]).astype('<f4').astype(float); straight = odd(P, lambda s: (0, 0)); one = odd(P, lambda s: (0.05 * s, 0.07)); two = odd(P, lambda s: (-0.05 * s, -0.07)); thr = np.nonzero(straight & (one | two))[0]
    rows = sorted(((to_tris(P, P[hard[a]]), hard[a]) for a in thr), key=lambda r: -r[0][0])
    print("%s %s %s: %d hard places asked; %d through the flesh, %d deeper than 0.2 mm" % (pair.rstrip('/').split('/')[-1], tier, face, len(hard), len(rows), sum(r[0][0] > 0.0002 for r in rows)))
    for (d, k, q), i in rows:
        ix = st[k]; n = np.cross(P[ix[1]] - P[ix[0]], P[ix[2]] - P[ix[0]]); n /= np.linalg.norm(n) + 1e-30
        kind = "the mouth's inside" if (part[ix] != num["skin"]).any() else "skin behind the lips" if pt["sb"][ix].all() else "skin before the line" if not pt["sb"][ix].any() else "skin across the line (%d of 3 behind)" % int(pt["sb"][ix].sum())
        mv = lambda j: ", ".join("%s %.2f" % (nm, np.linalg.norm(T[nm][j] * w) * 1000) for nm, w in FACES[face].items() if nm in T and np.linalg.norm(T[nm][j] * w) > 1e-6) or "nothing"
        print("  point %d (%s) %.3f mm deep; laid at mm %s (rest %s); moved by: %s" % (i, name[int(part[i])], d * 1000, np.round(P[i] * 1000, 2), np.round(P0[i] * 1000, 2), mv(i)))
        print("    nearest soft triangle: points %s, %s, its normal %s, the nearest place on it mm %s; the point lies %+.3f mm along that normal from it" % (list(int(v) for v in ix), kind, np.round(n, 2), np.round(q * 1000, 2), float((P[i] - q) @ n) * 1000))
        for j in ix: print("      point %d rest mm %s laid %s behind the lips %s; moved by: %s" % (j, np.round(P0[j] * 1000, 2), np.round(P[j] * 1000, 2), bool(pt["sb"][j]), mv(j)))
