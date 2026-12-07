# lowgeo.py <fitted glb> <fit json> <face> [halfwidth mm]: B2434 (4), the lower row in mm, read from the file (no draw): with the face on, over the middle of the
# mouth (|x| under the half width, default 8 mm): how far the upper teeth's tips hang under the upper lip's lowest skin in front of them, and how far the lower
# teeth's tops stand over the lower lip's highest skin in front of them; and the lower over the upper. Level view from the front.
import sys, json, numpy as np
sys.path.insert(0, 'pipeline/mouth'); import glbio
g, b = glbio.load(sys.argv[1]); d = glbio.read_draw(g, b, 'head'); A = d['attrs']; P = A['POSITION'].astype(float).copy()
fit = json.load(open(sys.argv[2])); face = fit['faces'][sys.argv[3]]; hw = float(sys.argv[4]) / 1000 if len(sys.argv) > 4 else 0.008
for k, v in face.items():
    if k in d['names']: P += v * d['targets'][d['names'].index(k)]
part = np.round(A['_PART'][:, 0]).astype(int); mid = np.abs(P[:, 0]) < hw
up, lo, skin = mid & (part == 1), mid & (part == 2), mid & (part == 0)
zf = min(P[up, 2].max(), P[lo, 2].max()) - 0.004                      # skin in front of the rows
tipU, topL = P[up, 1].min(), P[lo, 1].max(); ymid = 0.5 * (tipU + topL)
front = skin & (P[:, 2] > zf) & (np.abs(P[:, 1] - ymid) < 0.03)
edgeU = P[front & (P[:, 1] > ymid), 1].min(); crestL = P[front & (P[:, 1] < ymid), 1].max()
vu, vl = (edgeU - tipU) * 1000, (topL - crestL) * 1000
print('LOWGEO %s %s: upper lip edge y %.1f, upper tips y %.1f: upper shows %.1f mm; lower tops y %.1f, lower lip crest y %.1f: lower shows %.1f mm; LOWER OVER UPPER %.2f; opening between tips and tops %.1f mm'
      % (sys.argv[1].split('/')[-2] + '/' + sys.argv[1].split('/')[-1], sys.argv[3], edgeU * 1000, tipU * 1000, vu, topL * 1000, crestL * 1000, vl, vl / vu if vu > 0 else float('nan'), (tipU - topL) * 1000))
