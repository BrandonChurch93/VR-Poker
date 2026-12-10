#!/usr/bin/env python3
"""SCRATCH t2_spread.py <glbio dir> <piece npz> <label=rough glb>...: line 6 by files (rough row A, the slits between his side teeth by
the lamps on the file's normals). A read at rest; nothing is written.
 (a) the model before any fit (make_piece.py's piece.<tier>.npz): which arrays it holds (normals or none), and in its upper row
     (part 1) how many points stand on faces that spread over 60 and over 80 degrees among themselves (a point shared by a tooth's
     front and its side);
 (b) the fitted file's draw teeth_upper: for each point, the angle between the normal the file gives it and the faces it stands
     on (the most), with and without the fit's normalsUp turn taken back (the turn's degrees are read from the fit, argv)."""
import sys, json, numpy as np
sys.path.insert(0, sys.argv[1]); import glbio

def faces(P, F):
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); l = np.linalg.norm(fn, axis=1, keepdims=True); return fn / np.where(l > 1e-20, l, 1)

def spread(P, F, rows):
    fn = faces(P, F); out = np.zeros(len(P))
    adj = [[] for _ in range(len(P))]
    for t, tri in enumerate(F):
        for v in tri: adj[v].append(t)
    for v in rows:
        if len(adj[v]) > 1:
            m = fn[adj[v]]; out[v] = np.degrees(np.arccos(np.clip((m @ m.T).min(), -1, 1)))
    return out

z = np.load(sys.argv[2], allow_pickle=True); print('the model %s holds: %s' % (sys.argv[2], ' '.join(z.files)))
v = z['v'].astype(float); f = z['f']; pp = z['part']; F1 = f[(pp[f] == 1).all(1)]; r1 = np.nonzero(pp == 1)[0]; s = spread(v, F1, r1)[r1]
print('   its upper row (part 1): points %d, triangles %d; points whose faces spread over 60 degrees: %d, over 80: %d; the median spread %.0f degrees' % (len(r1), len(F1), int((s > 60).sum()), int((s > 80).sum()), float(np.median(s))))
for kv in sys.argv[3:]:
    n, p, deg = kv.split('=') ; g, b = glbio.load(p); U = glbio.read_draw(g, b, 'teeth_upper'); P = U['attrs']['POSITION'].astype(float); N = U['attrs']['NORMAL'].astype(float); T = U['idx'].reshape(-1, 3)
    fn = faces(P, T); t = np.radians(-float(deg)); c, s_ = np.cos(t), np.sin(t); N0 = N.copy(); N0[:, 1] = N[:, 1] * c + N[:, 2] * s_; N0[:, 2] = -N[:, 1] * s_ + N[:, 2] * c
    def most(NN):
        out = np.zeros(len(P))
        for tri, m in zip(T, fn):
            a = np.degrees(np.arccos(np.clip(NN[tri] @ m, -1, 1))); out[tri] = np.maximum(out[tri], a)
        return out
    a1, a0 = most(N), most(N0); sp = spread(P, T, range(len(P)))
    print('%s: teeth_upper points %d, triangles %d; points whose faces spread over 60 degrees: %d, over 80: %d' % (n, len(P), len(T), int((sp > 60).sum()), int((sp > 80).sum())))
    print('   the file\'s normal against the faces the point stands on, the most per point: over 45 degrees %d points, over 60: %d, over 75: %d (median %.0f); with the fit\'s normalsUp of %s degrees taken back: over 45: %d, over 60: %d, over 75: %d (median %.0f)' % (int((a1 > 45).sum()), int((a1 > 60).sum()), int((a1 > 75).sum()), float(np.median(a1)), deg, int((a0 > 45).sum()), int((a0 > 60).sum()), int((a0 > 75).sum()), float(np.median(a0))))
