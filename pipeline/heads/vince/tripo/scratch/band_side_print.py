#!/usr/bin/env python3
"""scratch print, writes nothing: one side of the band under the lower lip (row A's band of tests/faces.head.vince.test.ts,
taken as jaw_played.py and band_sides.py take it) on a pair's rough: where its two triangles stand, which shapes alone
turn it over 90 degrees and from which weight on, and in the files of the nights which of a frame's curves turns it.
   python3 band_side_print.py <tree with public/faces> <pair folder> <triangle> <triangle> [tier, rough]
WHERE: the four points' rest places in mm, how far they stand from the middle and under the lower lips' line (the lowest
point of the line within 3 mm along x), the two triangles' areas and the angle between them at rest, how far each
triangle's own normal looks from straight ahead (+z), and the band's other sides with their angles at rest.
SHAPES: every shape of the file alone, from 0 to 1 in steps of 0.01: the least weight at which the side is over 90 degrees,
the angle at 1 and the greatest on the way; only shapes that reach 60 degrees or change the angle by 10 or more are given.
NIGHTS: every file of public/faces whose man is Vince, each curve a held byte or a byte a frame (weight = byte / 255,
src/faces/performance.ts), every frame laid as the file gives it. Read: the frames with the side over 90; in those frames,
for each curve, the frames in which the side falls to 90 or under when that curve alone is taken out (the curve turns
it), and the frames in which that curve alone, laid at the frame's weight with nothing else, has it over 90; and the
frames over 90 by the curves they carry over 0. What the page lays over a file while it plays is not in the files and is
not read."""
import base64, json, os, sys, numpy as np
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
tree, pair = sys.argv[1:3]; ta, tb = int(sys.argv[3]), int(sys.argv[4]); tier = sys.argv[5] if len(sys.argv) > 5 else "rough"
f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); P, T, tri, part = g["P"], g["T"], g["tri"], g["part"]; pt = A.parts(g); lo = np.nonzero(pt["loLine"])[0]; grp = pt["grp"]; inb = np.zeros(len(P), bool)
under = lambda i: (lambda m: (P[lo[m], 1].min() if m.any() else P[lo[np.abs(P[lo, 0] - P[i, 0]).argmin()], 1]) - P[i, 1])(np.abs(P[lo, 0] - P[i, 0]) < 0.003)
for i in np.nonzero((part == 0) & ~pt["sb"] & ~pt["line"] & (np.abs(P[:, 0]) <= 0.030) & (P[:, 2] > 0.02))[0]: inb[i] = 0 <= under(i) < 0.010
ed = {}
for k in np.nonzero(inb[tri].all(1))[0]:
    G = grp[tri[k]]
    for a, b in ((0, 1), (1, 2), (2, 0)): ed.setdefault((min(G[a], G[b]), max(G[a], G[b])), []).append(int(k))
prs = [v for v in ed.values() if len(v) == 2]; assert any(set(p) == {ta, tb} for p in prs), "the two triangles share no side of the band"
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12); fn = lambda X, t: unit(np.cross(X[t[1]] - X[t[0]], X[t[2]] - X[t[0]])); ar = lambda X, t: float(np.linalg.norm(np.cross(X[t[1]] - X[t[0]], X[t[2]] - X[t[0]])) / 2 * 1e6)
between = lambda X, a, b: float(np.degrees(np.arccos(np.clip(fn(X, tri[a]) @ fn(X, tri[b]), -1, 1))))
line = P[pt["line"]]; W = (line[:, 0].max() - line[:, 0].min()) * 1000; mid = (line[:, 0].max() + line[:, 0].min()) / 2 * 1000; pts = sorted(set(tri[ta].tolist()) | set(tri[tb].tolist())); sh = sorted(set(tri[ta].tolist()) & set(tri[tb].tolist()))
print("%s: %d B; the band: %d points, %d sides; the lips' line's W at rest %.1f mm, its middle at x %.1f mm" % (f, os.path.getsize(f), int(inb.sum()), len(prs), W, mid))
print("WHERE: triangles %d %s and %d %s share the side of points %s (%.2f mm long); angle between them at rest %.1f deg; areas %.2f and %.2f mm2; their own normals look %.1f and %.1f deg from straight ahead" % (ta, tri[ta].tolist(), tb, tri[tb].tolist(), sh, np.linalg.norm(P[sh[0]] - P[sh[1]]) * 1000 if len(sh) == 2 else float("nan"), between(P, ta, tb), ar(P, tri[ta]), ar(P, tri[tb]), np.degrees(np.arccos(fn(P, tri[ta])[2])), np.degrees(np.arccos(fn(P, tri[tb])[2]))))
for i in pts: print("   point %d: rest place (%.2f, %.2f, %.2f) mm; %.2f mm from the middle (%s), %.2f mm under the lower lips' line; points at the same place: %d" % (i, *(P[i] * 1000), abs(P[i, 0] * 1000 - mid), "x over 0, the picture's right" if P[i, 0] * 1000 > mid else "x under 0, the picture's left", under(i) * 1000, int((grp == grp[i]).sum())))
a0 = sorted(((between(P, a, b), a, b) for a, b in prs), reverse=True)
print("   the band's sides at rest, the six widest: " + "; ".join("%d and %d: %.1f" % (a, b, d) for d, a, b in a0[:6]) + "; median of all %d: %.1f" % (len(a0), np.median([d for d, _, _ in a0])))
used = np.array(pts); Pu = P[used]; loc = {int(i): k for k, i in enumerate(used)}; la = np.array([loc[i] for i in tri[ta].tolist()]); lb = np.array([loc[i] for i in tri[tb].tolist()]); Tu = {k: v[used] for k, v in T.items()}
def angs(X):   # X: (n, points, 3)
    na = unit(np.cross(X[:, la[1]] - X[:, la[0]], X[:, la[2]] - X[:, la[0]])); nb = unit(np.cross(X[:, lb[1]] - X[:, lb[0]], X[:, lb[2]] - X[:, lb[0]])); return np.degrees(np.arccos(np.clip((na * nb).sum(1), -1, 1)))
ws = np.arange(0, 1.0001, 0.01); print("SHAPES alone (the least weight with the side over 90; the angle at 1; the greatest on the way and its weight):")
for k in T:
    a = angs(Pu[None] + ws[:, None, None] * Tu[k][None])
    if a.max() < 60 and abs(a[-1] - a[0]) < 10 and (a.max() - a.min()) < 10: continue
    o = np.nonzero(a > 90)[0]; print("   %s: %s; %.1f at 1; greatest %.1f at %.2f" % (k, ("over 90 from %.2f on" % ws[o[0]]) if len(o) else "never over 90", a[-1], a.max(), ws[a.argmax()]))
d = os.path.join(tree, "public/faces"); tot = 0; over = 0; nfiles = 0; ofiles = 0; turn = {}; alone = {}; carry = {}; miss = set(); allang = []; wmed = {}
for fnm in sorted(os.listdir(d)):
    j = json.load(open(os.path.join(d, fnm)))
    if j.get("man") != "Vince": continue
    n = j["frames"]; C = {k: (np.full(n, v, float) if isinstance(v, (int, float)) else np.frombuffer(base64.b64decode(v), np.uint8).astype(float)) / 255 for k, v in j["curves"].items()}; miss |= {s for s in C if s not in Tu}; names = [s for s in C if s in Tu]
    X = Pu[None] + sum(C[s][:, None, None] * Tu[s][None] for s in names) if names else np.repeat(Pu[None], n, 0); a = angs(X); ov = a > 90; tot += n; over += int(ov.sum()); nfiles += 1; ofiles += bool(ov.any()); allang.append(a)
    if not ov.any(): continue
    key = {}
    for s in names:
        on = ov & (C[s] > 0); carry[s] = carry.get(s, 0) + int(on.sum()); wmed.setdefault(s, []).append(C[s][on])
        if not on.any(): continue
        a2 = angs(X - C[s][:, None, None] * Tu[s][None]); turn[s] = turn.get(s, 0) + int((on & (a2 <= 90)).sum()); a3 = angs(Pu[None] + C[s][:, None, None] * Tu[s][None]); alone[s] = alone.get(s, 0) + int((on & (a3 > 90)).sum())
allang = np.concatenate(allang)
print("NIGHTS: %d files of Vince in %s, %d frames; the side over 90 in %d frames of %d files; over all frames the angle's median %.1f, greatest %.1f; curves of the files this file has no shape for: %s" % (nfiles, d, tot, over, ofiles, np.median(allang), allang.max(), sorted(miss) or "none"))
print("   in the frames over 90, by curve [frames carrying it over 0; its median weight there; frames where taking it out alone brings the side to 90 or under; frames where it alone at the frame's weight has the side over 90]:")
for s in sorted(carry, key=lambda s: -turn.get(s, 0)):
    if carry[s] == 0: continue
    print("   %s: %d; %.3f; %d; %d" % (s, carry[s], float(np.median(np.concatenate(wmed[s]))), turn.get(s, 0), alone.get(s, 0)))
