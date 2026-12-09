#!/usr/bin/env python3
"""scratch print (lead's B4423 (2), B4447 (2)): the greatest jawOpen the files of the nights give Vince, and what the
fold under rough's lower lip (row A's band, tests/faces.head.vince.test.ts) reads there. Writes nothing.
   python3 jaw_played.py <tree with public/faces> <spec json: shapes> <pair folder> [<pair folder> ...]
Read 1: every file of public/faces whose man is Vince; each curve a held byte or one byte a frame, weight = byte / 255
(src/faces/performance.ts). The greatest jawOpen over all frames, and over the frames where the laugh's own shapes
(the names of the faces' LAUGH_MIX_BY_MAN.Vince, hold and pulse, but jawOpen) are 0 in the file. What the page lays on
top while it plays (src/faces/live.ts, src/faces/face.ts) is not in the files and is not read here.
Read 2, for each pair's rough: the angle between the two triangles of the pair that folds at the laugh, and the band's
greatest angle with its sides over 90 degrees, with jawOpen alone at a list of weights; then with every frame of
every file laid as the file gives it (all its curves), the greatest of each over the frames, and by side the frames
over 90 degrees."""
import base64, json, os, sys, numpy as np
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
tree, specf = sys.argv[1:3]; pairs = sys.argv[3:]; W = json.load(open(specf))["shapes"]
MOUTH = ["mouthSmileLeft", "mouthSmileRight", "mouthStretchLeft", "mouthStretchRight", "mouthLowerDownLeft", "mouthLowerDownRight", "mouthUpperUpLeft", "mouthUpperUpRight"]
LAUGH = MOUTH + ["cheekSquintLeft", "cheekSquintRight", "eyeSquintLeft", "eyeSquintRight", "noseSneerLeft", "noseSneerRight", "browInnerUp"]
d = os.path.join(tree, "public/faces"); files = []
for f in sorted(os.listdir(d)):
    j = json.load(open(os.path.join(d, f)))
    if j.get("man") != "Vince": continue
    n = j["frames"]; C = {k: (np.full(n, v, float) if isinstance(v, (int, float)) else np.frombuffer(base64.b64decode(v), np.uint8).astype(float)) / 255 for k, v in j["curves"].items()}
    assert all(len(c) == n for c in C.values()), f; files.append((f, j.get("kind"), n, C))
kinds = {}
for f, k, n, C in files: kinds[k] = kinds.get(k, 0) + 1
print("read 1: %d files of Vince in %s (%s), %d frames" % (len(files), d, ", ".join("%d %s" % (v, k) for k, v in sorted(kinds.items())), sum(n for _, _, n, _ in files)))
def most(names, tag):
    best = (-1.0, None, None); fr = 0
    for f, k, n, C in files:
        jo = C.get("jawOpen", np.zeros(n)); ok = np.ones(n, bool)
        for s in names: ok &= C.get(s, np.zeros(n)) == 0
        fr += int(ok.sum())
        if ok.any() and jo[ok].max() > best[0]: i = int(np.nonzero(ok)[0][jo[ok].argmax()]); best = (float(jo[i]), f, i)
    print("   %s: %d frames; the greatest jawOpen %.4f (byte %d) in %s at frame %d" % (tag, fr, best[0], round(best[0] * 255), best[1], best[2])); return best[0]
wa = most([], "all frames"); wm = most(MOUTH, "frames with the laugh's eight mouth shapes at 0 in the file"); wl = most(LAUGH, "frames with all fifteen of the laugh's shapes but jawOpen at 0 in the file")
print("   how many of the files carry each: " + ", ".join("%s %d" % (s, sum(1 for _, _, _, C in files if s in C)) for s in ["jawOpen"] + LAUGH))
print("   UNKNOWN: what the page lays over a file while it plays (the laugh's hold and pulse, the breath, the talk's own mouth); not in the files, not read")
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def fnorm(X, tri): return unit(np.cross(X[tri[:, 1]] - X[tri[:, 0]], X[tri[:, 2]] - X[tri[:, 0]]))
def ang(X, tri, prs): f = fnorm(X, tri); return np.degrees(np.arccos(np.clip((f[prs[:, 0]] * f[prs[:, 1]]).sum(1), -1, 1)))
for pair in pairs:
    g = LT.load("%s/vince-head.rough.glb" % pair); P, T, tri = g["P"], g["T"], g["tri"]; pt = A.parts(g); lo = np.nonzero(pt["loLine"])[0]; inb = np.zeros(len(P), bool); grp = pt["grp"]
    for i in np.nonzero((g["part"] == 0) & ~pt["sb"] & ~pt["line"] & (np.abs(P[:, 0]) <= 0.030) & (P[:, 2] > 0.02))[0]:
        m = np.abs(P[lo, 0] - P[i, 0]) < 0.003; t = (P[lo[m], 1].min() if m.any() else P[lo[np.abs(P[lo, 0] - P[i, 0]).argmin()], 1]) - P[i, 1]; inb[i] = 0 <= t < 0.010
    ed = {}
    for k in np.nonzero(inb[tri].all(1))[0]:
        G = grp[tri[k]]
        for a, b in ((0, 1), (1, 2), (2, 0)): ed.setdefault((min(G[a], G[b]), max(G[a], G[b])), []).append(int(k))
    prs = np.array([v for v in ed.values() if len(v) == 2]); one = np.array([[4022, 4023]]); assert any(set(p) == {4022, 4023} for p in prs.tolist())
    used = np.unique(tri[np.unique(prs)]); loc = -np.ones(len(P), int); loc[used] = np.arange(len(used)); tl = loc[tri]; Pu = P[used]; Tu = {k: v[used] for k, v in T.items()}
    def rd(X): a = ang(X, tl, prs); return float(ang(X, tl, one)[0]), float(a.max()), int((a > 90).sum())
    X = Pu.copy()
    for k, v in W.items():
        if k in Tu: X = X + v * Tu[k]
    print("read 2, %s rough (%d B), the band's %d sides: at the laugh the pair %.1f, the band's greatest %.1f, %d over 90" % (pair, os.path.getsize("%s/vince-head.rough.glb" % pair), len(prs), *rd(X)))
    print("   jawOpen alone (the pair; the band's greatest; sides over 90): " + "; ".join("%.4f: %.1f; %.1f; %d" % (w, *rd(Pu + w * Tu["jawOpen"])) for w in sorted({0.0, 0.149, 0.2, 0.3, 0.36, round(wa, 4), round(wm, 4), round(wl, 4), 0.5, 0.64, 0.8, 1.0})))
    bp = (-1.0, None, None); bb = (-1.0, None, None); over = 0; ff = set(); miss = set(); fr = 0; per = np.zeros(len(prs), int); top = np.zeros(len(prs))
    for f, k, n, C in files:
        miss |= {s for s in C if s not in Tu}; names = [s for s in C if s in Tu]
        for i in range(n):
            X = Pu.copy()
            for s in names:
                if C[s][i]: X = X + C[s][i] * Tu[s]
            a = ang(X, tl, prs); p = float(ang(X, tl, one)[0]); fr += 1
            if p > bp[0]: bp = (p, f, i)
            if a.max() > bb[0]: bb = (float(a.max()), f, i)
            if (a > 90).any(): over += 1; ff.add(f)
            per += a > 90; top = np.maximum(top, a)
    print("   every frame of the files as the files give it (%d frames): the pair's greatest %.1f in %s at frame %d; the band's greatest %.1f in %s at frame %d; frames with a side over 90: %d, in %d files%s" % (fr, *bp, *bb, over, len(ff), (" (" + ", ".join(sorted(ff)[:8]) + ")") if ff else ""))
    print("   by side, the sides with a frame over 90 (triangles; frames over 90; greatest): " + "; ".join("%d and %d: %d; %.1f" % (prs[k, 0], prs[k, 1], per[k], top[k]) for k in np.argsort(-per) if per[k]))
    if miss: print("   curves of the files with no shape of that name in the head: " + ", ".join(sorted(miss)))
