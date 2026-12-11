# proj_read9.py TIER CORNERS_DIR LINES_FILE [room]: proj_read.py word for word but for the corners' and lines' files, the mesh's mm taken (with 'room') from
# the corners' places in the room as posed at the frame, and one more print: the twins' distance at the seen corners.
# proj_read.py TIER: no picture opened. From proj.mjs's corners.json (each corner of the cuffs placed in the still at frame 400 by the page's
# bones and camera) and the dump's part and v: the hem's rings and the rows as the seat sees them.
#  1. check: the hem's rings (script v 0.188, 0.192, 0.196) against the hem's line as recorded (lines400.txt, whole lines): each seen corner's
#     y less the line's y at its x.
#  2. along the cuff, at each seen corner of the ring at v 0.1920: the way to the first row (v 0.1708) and to the second (v 0.1451), measured
#     square to the hem's seen line, in W (225 px); the rows are laid between the rings beside them, by v, corner to corner by u.
#     Also the same way along the model (mm), and px per mm there (how much the view squeezes the way from hem to row).
import json, sys, numpy as np
tier = sys.argv[1]; C = json.load(open(sys.argv[2] + '/corners.json'))['meshes']; D = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier)); W = 225.0; old = {}
for l in open(sys.argv[3]):
    n, p = l.strip().split('|')
    if n.endswith('whole'): old[n.split(',')[0]] = np.array([[float(v) for v in q.split(',')] for q in p.split(';')])
for key in sorted(C):
    side = key.split('_')[0]; R = np.array(C[key]['rows']); m = D[key]; P = np.array(m['position']['v']).reshape(-1, 3) * 1000; s = np.ones(len(R), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
    if len(sys.argv) > 4 and sys.argv[4] == 'room': P = R[:, 7:10] * 1000   # proj_read9.py: the corners' places in the room as posed at the frame, mm
    U = R[:, 1]; vs = (1 - R[:, 2]) if tier == 'film' else (0.9798 - R[:, 2]) / 0.67; vr = vs.round(4); xy = R[:, 3:5]; fac = R[:, 6]
    def ring(v):
        q = np.where(s & (np.abs(vr - v) < 0.00015))[0]; q = q[np.argsort(U[q])]; return q[np.concatenate(([True], np.diff(U[q]) > 1e-4))]   # one corner for each u (the mesh holds some corners twice)
    vv = sorted(v for v in np.unique(vr[s]) if len(ring(v)) >= 20 and 0.09 < v < 0.21); L = old[side]; x0, x1 = L[0, 0], L[-1, 0]
    print('%s %s: rings at v %s' % (tier, key, ' '.join('%.4f' % v for v in vv)))
    for v in (0.1880, 0.1920, 0.1960):
        q = ring(v); k = [i for i in q if x0 <= xy[i, 0] <= x1 and fac[ring(0.1860)[np.argmin(np.abs(U[ring(0.1860)] - U[i]))]] > 0]; dy = np.array([xy[i, 1] - np.interp(xy[i, 0], L[:, 0], L[:, 1]) for i in k])
        print('   check, ring v %.4f: %d corners seen over the line; y less the recorded line: %.1f, %.1f, %.1f px (least, median, greatest)' % (v, len(k), dy.min(), np.median(dy), dy.max()))
    def row(v):   # the row's place, corner to corner by u, between the two rings beside it
        va = min(x for x in vv if x >= v and x <= 0.1861); vb = max(x for x in vv if x < v); qa, qb = ring(va), ring(vb); t = (va - v) / (va - vb)
        return lambda i: tuple((1 - t) * A[qa[np.argmin(np.abs(U[qa] - U[i]))]] + t * A[qb[np.argmin(np.abs(U[qb] - U[i]))]] for A in (xy, P))
    q = ring(0.1920); q0 = ring(0.1860); keep = [j for j in range(1, len(q) - 1) if x0 - 5 <= xy[q[j], 0] <= x1 + 5 and fac[q0[np.argmin(np.abs(U[q0] - U[q[j]]))]] > 0]; r1, r2 = row(0.1708), row(0.1451); out = []
    for j in keep:
        i = q[j]; tdir = xy[q[j + 1]] - xy[q[j - 1]]; tdir = tdir / (np.linalg.norm(tdir) + 1e-9); nrm = np.array([-tdir[1], tdir[0]]); a = []
        for r in (r1, r2):
            pxy, pm = r(i); a += [abs(float(np.dot(pxy - xy[i], nrm))) / W, float(np.linalg.norm(pm - P[i])), float(np.linalg.norm(pxy - xy[i])) / (float(np.linalg.norm(pm - P[i])) + 1e-9)]
        (p1, m1), (p2, m2) = r1(i), r2(i); a += [abs(float(np.dot(p2 - p1, nrm))), float(np.linalg.norm(p2 - p1)), float(np.linalg.norm(m2 - m1))]
        out.append((xy[i, 0], U[i] if tier == 'film' else (U[i] * 1280 - 768) / 512, fac[q0[np.argmin(np.abs(U[q0] - U[i]))]], a))
    out.sort(key=lambda o: o[0]); print('   x px | u of the script | the cuff\'s facing | first row: W in, mm in the model, px per mm | second row: W in, mm, px per mm')
    for x, u, f, a in out: print('   %6.0f | %.3f | %.2f | %.3f, %.2f, %.2f | %.3f, %.2f, %.2f' % (x, u, f, a[0], a[1], a[2], a[3], a[4], a[5]))
    k = len(out); m3 = max(1, k // 3)
    for tag, seg in (('first', out[:m3]), ('middle', out[m3:k - m3]), ('last', out[k - m3:])):
        print('   %s third by x (%d corners, x %.0f to %.0f): first row %.3f to %.3f W in (median %.3f) | second row %.3f to %.3f (median %.3f) | the gap between them %.3f to %.3f' % (tag, len(seg), seg[0][0], seg[-1][0], min(o[3][0] for o in seg), max(o[3][0] for o in seg), np.median([o[3][0] for o in seg]), min(o[3][3] for o in seg), max(o[3][3] for o in seg), np.median([o[3][3] for o in seg]), min(o[3][3] - o[3][0] for o in seg), max(o[3][3] - o[3][0] for o in seg)))

    print('   twins (first row to second) at the %d seen corners: square to the hem\'s line %.1f to %.1f px (median %.1f); straight in the still %.1f to %.1f px (median %.1f); straight in the mesh %.2f to %.2f mm (median %.2f)' % (len(out), min(o[3][6] for o in out), max(o[3][6] for o in out), np.median([o[3][6] for o in out]), min(o[3][7] for o in out), max(o[3][7] for o in out), np.median([o[3][7] for o in out]), min(o[3][8] for o in out), max(o[3][8] for o in out), np.median([o[3][8] for o in out])))
