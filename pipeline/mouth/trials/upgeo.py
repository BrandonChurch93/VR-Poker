# upgeo.py <fitted glb> <fit json> <face> <mouthUpperUp weight or -> <pitch deg> [band mm] [reach mm]: B2666 (4), the upper row against the upper lip in mm,
# read from the file (no draw). The face of the fit json is put on (with the weights named as k=v,k=v set over the face's own; - for none), the head
# is pitched down by <pitch> degrees about its x axis (its face toward the floor, as the eye of a level view then sees it; 0 = level view from the front), and
# band by band across the mouth: the upper lip's lowest skin in front of the row (LIP), the upper teeth's lowest point (TIP), and SHOWS = LIP less TIP in mm of
# the picture's upright (over 0: that much of the row hangs under the lip; under 0: the lip's edge stands that far under the teeth's tips, the row is hidden).
import sys, json, numpy as np
sys.path.insert(0, 'pipeline/mouth'); import glbio
g, b = glbio.load(sys.argv[1]); d = glbio.read_draw(g, b, 'head'); A = d['attrs']; P = A['POSITION'].astype(float).copy()
fit = json.load(open(sys.argv[2])); face = dict(fit['faces'][sys.argv[3]])
for kv in sys.argv[4].split(','):
    if kv == '-': continue
    k, v = kv.split('='); face[k] = float(v)
p = np.radians(float(sys.argv[5])); bw = float(sys.argv[6]) / 1000 if len(sys.argv) > 6 else 0.006; reach = float(sys.argv[7]) / 1000 if len(sys.argv) > 7 else 0.024
for k, v in face.items():
    if k in d['names']: P += v * d['targets'][d['names'].index(k)]
part = np.round(A['_PART'][:, 0]).astype(int)
up0, lo0 = part == 1, part == 2
c = np.array([0, P[up0, 1].min(), P[up0, 2].max()])                 # turn about the upper tips' front
Q = P - c; y = Q[:, 1] * np.cos(p) - Q[:, 2] * np.sin(p); z = Q[:, 1] * np.sin(p) + Q[:, 2] * np.cos(p); x = P[:, 0]
rows = []
for x0 in np.arange(-reach, reach - 1e-9, bw):
    m = (x >= x0) & (x < x0 + bw); up, lo, skin = m & up0, m & lo0, m & (part == 0)
    if up.sum() < 2 or skin.sum() < 2: continue
    tip = y[up].min(); zt = z[up].max(); ymid = 0.5 * (P[up, 1].min() + (P[lo, 1].max() if lo.any() else P[up, 1].min() - 0.02)) - c[1]
    front = skin & (z > zt - 0.004) & (Q[:, 1] > ymid) & (Q[:, 1] < ymid + 0.03)
    if front.sum() < 1: continue
    lip = y[front].min(); rows.append((1000 * (x0 + bw / 2), 1000 * lip, 1000 * tip, 1000 * (lip - tip), 1000 * (y[up].max() - tip)))
R = np.array(rows)
print('UPGEO %s %s %s pitch %s: bands of %.0f mm at x %s; SHOWS mm %s; middle (|x| under 10 mm) SHOWS %.1f mm (%.1f to %.1f); whole row %.1f (%.1f to %.1f); the row there is %.1f mm tall in this view'
      % ('/'.join(sys.argv[1].split('/')[-2:]), sys.argv[3], sys.argv[4], sys.argv[5], bw * 1000, ' '.join('%+.0f' % r for r in R[:, 0]), ' '.join('%+.1f' % r for r in R[:, 3]),
         np.median(R[np.abs(R[:, 0]) < 10, 3]), R[np.abs(R[:, 0]) < 10, 3].min(), R[np.abs(R[:, 0]) < 10, 3].max(), np.median(R[:, 3]), R[:, 3].min(), R[:, 3].max(), np.median(R[np.abs(R[:, 0]) < 10, 4])))
