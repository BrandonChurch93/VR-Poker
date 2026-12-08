#!/usr/bin/env python3
"""vseams.py <vince-head.rough.glb> [--eye x,y,z --aim x,y,z] x,y [x,y ...]: B3571 (5), does the head's skin part open along its seams at the far frame's
pose? vsliver.py's reader, pose and eye. The skin's points (part 0) are joined by their place at rest (to 1e-6 of the file's unit); printed:
  - how many places hold more than one point (a seam's doubles), and of those how many come apart once the frame's shapes are on, and by how much (mm);
  - the skin's edges that belong to one triangle only once the doubles are joined (open edges: the rims of the mouth, the eyes, the neck);
  - for each px named: its distance in px to the nearest edge of the skin whose doubles come apart, to the nearest open edge, and to the nearest
    edge of the skin at all (a px in the middle of a triangle is 1 px or more from any edge only where the triangles are that large)."""
import sys, numpy as np
src = open('/tmp/mi/vsliver.py').read().split('\ndef main():')[0]; argv = sys.argv[:]; sys.argv = argv[:2]; exec(src)
def opt(n, d):
    if n in argv: i = argv.index(n); v = np.array([float(x) for x in argv[i + 1].split(',')]); del argv[i:i + 2]; return v
    return d
EYE = opt('--eye', EYE); AIM = opt('--aim', AIM)
P, part, F, miss = read(argv[1]); keep = dict(WTS); WTS.clear(); R, _, _, _ = read(argv[1]); WTS.update(keep)
skin = np.nonzero(part == 0)[0]; key = {}; 
for i in skin: key.setdefault(tuple(np.round(R[i] * 1e6).astype(np.int64)), []).append(i)
rep = np.arange(len(P)); doubles = 0; apart = []; bad = set()
for k, v in key.items():
    for i in v: rep[i] = v[0]
    if len(v) > 1:
        doubles += 1; d = max(np.linalg.norm(P[i] - P[v[0]]) for i in v) * 1000
        if d > 1e-4: apart.append(d); bad.update(v)
print(f"{argv[1]}: skin points {len(skin)} at {len(key)} places; places with doubles {doubles}; of them come apart under the frame's shapes {len(apart)}" + (f" (by {min(apart):.4f} to {max(apart):.4f} mm, median {np.median(apart):.4f})" if apart else ""))
Fs = F[(part[F] == 0).all(1) & ~((F[:, 0] == F[:, 1]) | (F[:, 1] == F[:, 2]))]; edges = {}
for t in Fs:
    for j in range(3): a, b = t[j], t[(j + 1) % 3]; e = (min(rep[a], rep[b]), max(rep[a], rep[b])); edges.setdefault(e, []).append((a, b))
openE = [v[0] for e, v in edges.items() if len(v) == 1]; badE = [ab for e, v in edges.items() for ab in v if ab[0] in bad or ab[1] in bad]; allE = [v[0] for v in edges.values()]
print(f"skin triangles {len(Fs)}, edges {len(edges)}; open edges {len(openE)}; edges with an end that comes apart {len(badE)}; edges shared by 3 or more triangles {sum(1 for v in edges.values() if len(v) > 2)}")
Pw = (M @ np.c_[P, np.ones(len(P))].T).T[:, :3]; f = AIM - EYE; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
V = np.c_[(Pw - EYE) @ r, (Pw - EYE) @ u, (Pw - EYE) @ f]; k = 1 / np.tan(np.radians(FOV / 2)); S = np.c_[(V[:, 0] * k / (W / H) / V[:, 2] + 1) / 2 * W, (1 - V[:, 1] * k / V[:, 2]) / 2 * H]
def dist(q, E):
    if not E: return float('nan')
    E = np.array(E); a = S[E[:, 0]]; b = S[E[:, 1]]; ab = b - a; t = np.clip(((q - a) * ab).sum(1) / np.maximum((ab * ab).sum(1), 1e-12), 0, 1); return float(np.linalg.norm(a + t[:, None] * ab - q, axis=1).min())
for a in argv[2:]:
    x, y = [int(v) for v in a.split(',')]; q = np.array([x + 0.5, y + 0.5]); print(f"px {x},{y}: to the nearest edge with an end that comes apart {dist(q, badE):.2f} px; to the nearest open edge {dist(q, openE):.2f} px; to the nearest skin edge {dist(q, allE):.2f} px")
# B3718 (2): at each px named, the skin triangles that stand at its middle and the nearest skin edge: the triangles that share it once the doubles are
# joined, whether its ends are doubled points (a seam), and whether another skin point lies on it between its ends at rest (a T-join). And over the
# whole skin: how many edges hold a T-join.
A_, B_, C_ = S[Fs[:, 0]], S[Fs[:, 1]], S[Fs[:, 2]]; cnt = {k: len(v) for k, v in key.items()}; nd = lambda i: cnt[tuple(np.round(R[i] * 1e6).astype(np.int64))]
places = np.array([R[v[0]] for v in key.values()]); pid = np.array([v[0] for v in key.values()])
def tjoin(a, b):
    ab = R[b] - R[a]; L2 = (ab * ab).sum(); t = ((places - R[a]) @ ab) / L2; d = np.linalg.norm(places - (R[a] + t[:, None] * ab), axis=1); m = (t > 1e-4) & (t < 1 - 1e-4) & (d < 2e-6); return pid[m].tolist()
tj = sum(1 for e, v in edges.items() if tjoin(*v[0])); print(f"skin edges with another skin point on them between their ends at rest (T-joins): {tj} of {len(edges)}")
depthS = V[:, 2]
for a in argv[2:]:
    x, y = [int(v) for v in a.split(',')]; q = np.array([x + 0.5, y + 0.5]); d = (B_[:, 1] - C_[:, 1]) * (A_[:, 0] - C_[:, 0]) + (C_[:, 0] - B_[:, 0]) * (A_[:, 1] - C_[:, 1]); ok = np.abs(d) > 1e-12; dd = np.where(ok, d, 1)
    w0 = ((B_[:, 1] - C_[:, 1]) * (q[0] - C_[:, 0]) + (C_[:, 0] - B_[:, 0]) * (q[1] - C_[:, 1])) / dd; w1 = ((C_[:, 1] - A_[:, 1]) * (q[0] - C_[:, 0]) + (A_[:, 0] - C_[:, 0]) * (q[1] - C_[:, 1])) / dd; w2 = 1 - w0 - w1
    hit = np.nonzero(ok & (w0 >= 0) & (w1 >= 0) & (w2 >= 0))[0]; z = [(1 / (w0[t] / depthS[Fs[t, 0]] + w1[t] / depthS[Fs[t, 1]] + w2[t] / depthS[Fs[t, 2]]), t) for t in hit]; z.sort()
    E = np.array(allE); ea = S[E[:, 0]]; eb = S[E[:, 1]]; ab = eb - ea; tt = np.clip(((q - ea) * ab).sum(1) / np.maximum((ab * ab).sum(1), 1e-12), 0, 1); dist_ = np.linalg.norm(ea + tt[:, None] * ab - q, axis=1); i = int(dist_.argmin()); e0, e1 = E[i]; sh = edges[(min(rep[e0], rep[e1]), max(rep[e0], rep[e1]))]
    print(f"px {x},{y}: skin triangles at its middle, nearest first: " + ", ".join(f"{Fs[t].tolist()} at {zz * 1000:.1f} mm ({'faces the eye' if d[t] < 0 else 'faces away'})" for zz, t in z[:3]) + f" | nearest skin edge {int(e0)}-{int(e1)} at {dist_[i]:.2f} px, {np.linalg.norm(ea[i] - eb[i]):.1f} px long: shared by {len(sh)} triangles; points at its ends' places {nd(e0)} and {nd(e1)} ({'a seam' if nd(e0) > 1 and nd(e1) > 1 else 'no seam'}); T-join {'yes ' + str(tjoin(e0, e1)) if tjoin(e0, e1) else 'no'}")
