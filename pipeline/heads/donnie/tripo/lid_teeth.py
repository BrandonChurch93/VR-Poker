"""lid_teeth.py: teeth and notches of the lids' edge across the ball, read on the file straight from the front (numpy; no render).

    python3 lid_teeth.py TIER.glb [--face '{"eyeBlinkLeft":0.0614,..}'] [--step-mm 0.1] [--window-mm 5.4] [--bar-mm 1.0] [--report R.json]

As lid_clear.py and the head's test read the eye: straight from the front, the balls at rest, the head's points at rest plus --face's shapes
(none: the file's rest), every column of each ball's box at --step-mm; a place is the ball's where the ball is the nearest surface. For each
column the lowest and the highest place of the ball; the edge's STEP at a column is how far that place stands from the median of the edge
over --window-mm around it (5.4 mm is 11 px of a seat still at the number 17, where a px at the eyes is 0.49 mm); the eye's first and last
1.5 mm are left out. Said per eye and edge: the greatest step in mm and where (mm from the ball's middle), the columns stepping --bar-mm or
more, and for the lower edge the TOOTH: the places above the median edge where skin stands in front of the ball inside the opening's
columns, their area, how far the skin stands in front of the ball there at most, and the head's points of the skin triangles nearest there
(index, place in mm, _PART). What it does not say: what a still from the seat shows (lid_edge.py reads that), or how the eye looks.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, eye_rows as er
from lid_clear import raster
ap = argparse.ArgumentParser(); ap.add_argument('glb'); ap.add_argument('--face', default='{}'); ap.add_argument('--step-mm', type=float, default=0.1); ap.add_argument('--window-mm', type=float, default=5.4)
ap.add_argument('--bar-mm', type=float, default=1.0); ap.add_argument('--report', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); step = a.step_mm / 1000.0; face = json.loads(a.face); half = int(round(a.window_mm / a.step_mm / 2)); skip = int(round(1.5 / a.step_mm))
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(m['P']), int)
M = er.load(a.glb); head = M['head']; I = head['I']; Q = er.posed(head, face); out = dict(tool='pipeline/heads/donnie/tripo/lid_teeth.py', file=os.path.basename(a.glb), sha256=sha(a.glb), face=face, stepMm=a.step_mm, windowMm=a.window_mm, barMm=a.bar_mm, eyes={})
for side in ('L', 'R'):
    e = er.eye(M, side, step, whole=True); x0, x1, y0, y1 = e['box']; zh, tid = raster(Q, I, x0, x1, y0, y1, step); vis = (e['ze'] > -1e8) & (e['ze'] >= zh - 1e-4); ny, nx = vis.shape
    cols = np.where(vis.sum(0) >= 3)[0]; lo = np.array([np.where(vis[:, c])[0].min() for c in cols]); hi = np.array([np.where(vis[:, c])[0].max() for c in cols])  # rows grow upward: lo is the lower edge
    row = dict(columns=len(cols), openingMm=[round(len(cols) * a.step_mm, 1), round(float((hi - lo).max() + 1) * a.step_mm, 1)])
    for nm, v, sign in (('lowerEdge', lo, 1), ('upperEdge', hi, -1)):
        med = np.array([np.median(v[max(0, i - half):i + half + 1]) for i in range(len(v))]); d = (v - med) * a.step_mm; d[:skip] = 0; d[-skip:] = 0; k = int(np.argmax(np.abs(d)))
        row[nm] = dict(greatestStepMm=round(float(abs(d[k])), 2), towardTheOpening=bool(d[k] * sign > 0), atMmFromTheBallsMiddle=round((x0 + (cols[k] + 0.5) * step - e['ecx']) * 1000, 1), columnsOverTheBar=int((np.abs(d) >= a.bar_mm).sum()))
        if nm == 'lowerEdge':
            tooth = np.zeros_like(vis)
            for i, c in enumerate(cols[skip:-skip]):
                j = i + skip; r0, r1 = int(np.ceil(med[j])), int(lo[j])
                if r1 > r0: tooth[r0:r1, c] = True
            tooth &= ~vis & (e['ze'] > -1e8); t = tid[tooth]; t = t[t >= 0]; pts = sorted({int(p) for p in I[np.unique(t)].ravel()}) if len(t) else []
            front = (zh - e['ze'])[tooth & (tid >= 0)]
            row['tooth'] = dict(places=int(tooth.sum()), mm2=round(float(tooth.sum()) * a.step_mm ** 2, 2), skinInFrontOfTheBallMostMm=round(float(front.max()) * 1000, 2) if len(front) else 0.0, skinTriangles=int(len(np.unique(t))),
                                points=[dict(index=p, atMm=[round(float(x) * 1000, 2) for x in Q[p]], part=int(part[p])) for p in pts])
    out['eyes']['eyeball_' + side] = row
print(json.dumps(out))
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
