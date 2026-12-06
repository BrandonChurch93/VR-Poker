"""How much of a piece's weld triangles (those with a point that stands on a head point) stands BEFORE the piece's own surface, as the eye has it (B1336 (1)).

    python3 -B ear_weld_before.py --ears <name>_ears.<tier>.npz [--yaws 0,-29.1,29.05] [--by 0.05] [--cell 0.25] [--json out.json]

A weld triangle that runs straight from the head's edge across a hollow of the ear (Sal's rough right concha) covers the hollow with a flat pane whose edge
the eye meets as a hard line. Here each side of the piece is drawn with no perspective, in cells of --cell mm, from the side (yaw 0) and turned about the
head's y by --yaws (deg, + = the eye further in front); only triangles that face the eye are drawn (the head's materials are one-sided). A cell counts when
a weld triangle is the nearest thing to the eye there AND another triangle of the piece lies behind it by more than --by mm. Said by side and yaw: mm2, the
most mm before, and the three weld triangles with the most area. The piece is not changed.
"""
import sys, json, math, numpy as np
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); E = np.load(arg['--ears'], allow_pickle=True); co = E['co'].astype(np.float64) * 1000.0; tri = E['tri'].astype(np.int64)
yaws = [float(v) for v in arg.get('--yaws', '0,-29.1,29.05').split(',')]; BY = float(arg.get('--by', 0.05)); CELL = float(arg.get('--cell', 0.25)); out = dict(tool='ear_weld_before.py', ears=arg['--ears'], points=int(len(co)), triangles=int(len(tri)), byMm=BY, cellMm=CELL, sides={})
weldTri = (E['weld'][tri] >= 0).any(1)
for s, name in ((0, 'hisLeft'), (1, 'hisRight')):
    sg = 1.0 if s == 0 else -1.0; ts = np.nonzero(E['side'][tri[:, 0]] == s)[0]; mid = co[np.unique(tri[ts])].mean(0)
    for yaw in yaws:
        t = math.radians(yaw) * sg; c, sn = math.cos(t), math.sin(t); q = co - mid                      # the eye at sg * x large, turned towards the front (+z) by yaw
        d = sg * (q[:, 0] * c) + q[:, 2] * sn; h = q[:, 2] * c - sg * q[:, 0] * sn; v = q[:, 1]          # depth towards the eye, across, up
        h0, v0 = h[np.unique(tri[ts])].min(), v[np.unique(tri[ts])].min(); nh = int((h[np.unique(tri[ts])].max() - h0) / CELL) + 1; nv = int((v[np.unique(tri[ts])].max() - v0) / CELL) + 1
        best = np.full((nv, nh), -np.inf); bestT = np.full((nv, nh), -1); second = np.full((nv, nh), -np.inf)     # nearest of all, its triangle; nearest of the piece's other (non-weld) triangles
        for i in ts:
            p = np.c_[h[tri[i]], v[tri[i]], d[tri[i]]]; ar = (p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (p[1, 1] - p[0, 1])
            if abs(ar) < 1e-9 or ar * sg > 0: continue                                                    # faces away (or no area): not drawn
            a0 = max(int((p[:, 0].min() - h0) / CELL), 0); a1 = min(int((p[:, 0].max() - h0) / CELL) + 1, nh); b0 = max(int((p[:, 1].min() - v0) / CELL), 0); b1 = min(int((p[:, 1].max() - v0) / CELL) + 1, nv)
            if a1 <= a0 or b1 <= b0: continue
            H, V = np.meshgrid(h0 + (np.arange(a0, a1) + 0.5) * CELL, v0 + (np.arange(b0, b1) + 0.5) * CELL); w1 = ((H - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (V - p[0, 1])) / ar; w2 = ((p[1, 0] - p[0, 0]) * (V - p[0, 1]) - (H - p[0, 0]) * (p[1, 1] - p[0, 1])) / ar
            ins = (w1 >= 0) & (w2 >= 0) & (w1 + w2 <= 1); dep = p[0, 2] + w1 * (p[1, 2] - p[0, 2]) + w2 * (p[2, 2] - p[0, 2]); sub = best[b0:b1, a0:a1]; subT = bestT[b0:b1, a0:a1]; nearer = ins & (dep > sub); sub[nearer] = dep[nearer]; subT[nearer] = i
            if not weldTri[i]: s2 = second[b0:b1, a0:a1]; n2 = ins & (dep > s2); s2[n2] = dep[n2]
        hit = (bestT >= 0) & weldTri[np.maximum(bestT, 0)] & np.isfinite(second) & (best > second + BY); per = {}
        for k in bestT[hit]: per[int(k)] = per.get(int(k), 0) + 1
        top = sorted(per.items(), key=lambda kv: -kv[1])[:3]
        out['sides'].setdefault(name, {})['yaw %g' % yaw] = dict(mm2=round(float(hit.sum() * CELL * CELL), 2), mostMmBefore=round(float((best[hit] - second[hit]).max()), 2) if hit.any() else 0.0,
                                                                 theLargest=[dict(points=tri[k].tolist(), mm2=round(n * CELL * CELL, 2), itsAreaMm2=round(float(np.linalg.norm(np.cross(co[tri[k][1]] - co[tri[k][0]], co[tri[k][2]] - co[tri[k][0]])) / 2), 1)) for k, n in top])
    out['sides'][name]['weldTriangles'] = int(weldTri[ts].sum())
print(json.dumps(out))
if '--json' in arg: json.dump(out, open(arg['--json'], 'w'), indent=1)
