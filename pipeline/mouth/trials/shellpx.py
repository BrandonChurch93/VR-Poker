#!/usr/bin/env python3
"""shellpx.py <trace json> <plain glb> <probe glb> <probe still> <first piece row> [x0,y0,x1,y1]
For each green px of a probe still: what the plain game draws at the px's middle (the nearest triangle of the head that
shows its front there: row, skin or piece, how far from the eye), whether a triangle of the piece that shows its back
lies nearer (a fold of the wall: the game does not draw it), and how far the probe's green shell lies from the eye on
the same line. The eye's line through a px is taken from the trace's own points (a 3x4 picture fit to all of them)."""
import sys, json, struct, numpy as np
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/mouth')
from green import green_mask, rgb
tj, plain, probe, still, first = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5])
box = [int(t) for t in sys.argv[6].split(',')] if len(sys.argv) > 6 else None

def glb(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin_ = b[28 + n:]
    def acc(i):
        a = g['accessors'][i]; bv = g['bufferViews'][a['bufferView']]
        dt = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}[a['componentType']]; k = {'SCALAR': 1, 'VEC3': 3}[a['type']]
        o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(bin_, dt, a['count'] * k, o).reshape(-1, k).astype(np.float64 if dt == np.float32 else np.int64)
    return g, acc

T = json.load(open(tj)); xy = np.array(T['xy']).reshape(-1, 6); F = np.array(T['index']).reshape(-1, 3); cam = np.array(T['camPos'])
S2, Wd = xy[:, :2], xy[:, 3:]
g, acc = glb(plain)
head = [m for m in g['meshes'] if g['accessors'][m['primitives'][0]['attributes']['POSITION']]['count'] == len(xy)][0]
L = acc(head['primitives'][0]['attributes']['POSITION'])
A_, res, *_ = np.linalg.lstsq(np.c_[L, np.ones(len(L))], Wd, rcond=None)                 # the head's own places -> the game's
fit_mm = np.abs(np.c_[L, np.ones(len(L))] @ A_ - Wd).max() * 1000
g2, acc2 = glb(probe); pm = [m for m in g2['meshes'] if m['name'] == 'mouth_probe'][0]['primitives'][0]
Sh = np.c_[acc2(pm['attributes']['POSITION']), np.ones(g2['accessors'][pm['attributes']['POSITION']]['count'])] @ A_; Fs = acc2(pm['indices']).reshape(-1, 3)
# the picture: 3x4, least squares over all the head's points
Wh = np.c_[Wd, np.ones(len(Wd))]; rowsA = []
for (X, (u, v)) in zip(Wh, S2):
    rowsA.append(np.r_[X, np.zeros(4), -u * X]); rowsA.append(np.r_[np.zeros(4), X, -v * X])
P = np.linalg.svd(np.array(rowsA))[2][-1].reshape(3, 4)
pr = Wh @ P.T; pr = pr[:, :2] / pr[:, 2:]; pic_px = np.abs(pr - S2).max()
M = np.linalg.inv(P[:, :3])

def hits(o, d, V, Fx):
    a, b, c = V[Fx[:, 0]], V[Fx[:, 1]], V[Fx[:, 2]]; e1, e2 = b - a, c - a
    h = np.cross(d, e2); det = (e1 * h).sum(1); ok = np.abs(det) > 1e-18; inv = 1 / np.where(ok, det, 1)
    s = o - a; u = (s * h).sum(1) * inv; q = np.cross(s, e1); v = (q @ d) * inv; t = (e2 * q).sum(1) * inv
    return ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 0), t, det

m = green_mask(rgb(still)); ys, xs = np.nonzero(m)
a2, b2, c2 = S2[F[:, 0]], S2[F[:, 1]], S2[F[:, 2]]; area = ((b2[:, 0] - a2[:, 0]) * (c2[:, 1] - a2[:, 1]) - (b2[:, 1] - a2[:, 1]) * (c2[:, 0] - a2[:, 0]))
NS = 8; out = []; tot = {'samples': 0, 'green': 0, 'greenWithNoFrontOfTheHeadBehind': 0, 'greenWithThePieceDrawnBehind': 0, 'greenWithTheSkinDrawnBehind': 0,
                         'greenBesideABackFacingPieceTriangle': 0}
gap = []; rows_behind = {}; rows_back = {}
for x, y in zip(xs, ys):
    if box and not (box[0] <= x <= box[2] and box[1] <= y <= box[3]): continue
    rec = {'px': [int(x), int(y)], 'greenSamples': 0, 'noFront': 0}
    for i in range(NS):
        for j in range(NS):
            d = M @ np.array([x + (i + .5) / NS, y + (j + .5) / NS, 1.0]); d /= np.linalg.norm(d)
            if d @ (Wd.mean(0) - cam) < 0: d = -d
            hh, th, _ = hits(cam, d, Wd, F); fr = hh & (area < 0); bk = hh & (area > 0) & (np.arange(len(F)) >= first)
            hs, ts, _ = hits(cam, d, Sh, Fs); tot['samples'] += 1
            if not hs.any(): continue
            tsh = ts[hs].min(); r = int(np.nonzero(fr)[0][np.argmin(th[fr])]) if fr.any() else None
            if r is not None and th[r] <= tsh: continue
            tot['green'] += 1; rec['greenSamples'] += 1
            near_back = [int(k) for k in np.nonzero(bk)[0] if abs(th[k] - tsh) < 0.004]
            if near_back:
                tot['greenBesideABackFacingPieceTriangle'] += 1
                for k in near_back: rows_back[k] = rows_back.get(k, 0) + 1
            if r is None:
                tot['greenWithNoFrontOfTheHeadBehind'] += 1; rec['noFront'] += 1
            else:
                tot['greenWithThePieceDrawnBehind' if r >= first else 'greenWithTheSkinDrawnBehind'] += 1
                gap.append((th[r] - tsh) * 1000); rows_behind[r] = rows_behind.get(r, 0) + 1
    out.append(rec)
print(json.dumps({'still': still.split('/')[-1], 'greenPx': len(out), 'samplesAPx': NS * NS, 'headToGameFitWorstMm': round(fit_mm, 4), 'pictureFitWorstPx': round(float(pic_px), 3), **tot,
                  'pxWithNoGreenSample': sum(o['greenSamples'] == 0 for o in out), 'pxWithASampleWithNoFrontBehind': sum(o['noFront'] > 0 for o in out),
                  'shellMmNearerThanWhatIsDrawn': None if not gap else {'least': round(min(gap), 2), 'median': round(float(np.median(gap)), 2), 'most': round(max(gap), 2)},
                  'rowsDrawnBehind': rows_behind, 'backFacingPieceRowsWithin4MmOfTheShell': rows_back}))
if '--all' in sys.argv:
    for o in out: print(json.dumps(o))
