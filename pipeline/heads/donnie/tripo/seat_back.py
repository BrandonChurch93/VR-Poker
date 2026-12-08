"""seat_back.py: what the seat's camera meets first inside a box of the still, sample by sample, counted on the processor (numpy).

    python3 seat_back.py --probe X.probe.json --glb TIER.glb --own N [--laid a:b] --box x0,y0,x1,y1 [--face '{"mouthSmile":1}'] [--sub 4]
                         [--json out.json] [--png out.png]

WHY: seat_probe.mjs sends one ray through each pixel's middle. A sliver of skin seen from its back that covers a part of a pixel is not met
by that ray, and the page draws it all the same (the material is two-sided: the back is lit with its normal turned over), so the probe can
count none where the still carries a light speck. This reader lays --sub x --sub samples in every pixel.

HOW: the camera is found from the probe's own rows (pixel, place in the head's frame): a 3 by 4 matrix by least squares, its error printed.
Every triangle of the head draw (with --face: its points moved by the named shapes, a name standing for its Left and Right) is drawn into
a depth picture at the samples; the nearest one stays. A sample is BACK when the nearest triangle is skin (a row under --own or in --laid)
and is seen from its back; NOT SKIN when the nearest triangle is another row of the head draw (a lining, the mouth's bag: where it
shows, the skin has a gap). Printed: the samples and the pixels that are BACK (a pixel counts when a quarter of its samples are), by kind.
No other draw of the file is read: an eyeball, the mouth or the hair in front of the head draw's skin is not known to it.
"""
import argparse, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit

ap = argparse.ArgumentParser(); ap.add_argument('--probe', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--own', type=int, required=True)
ap.add_argument('--laid', default=''); ap.add_argument('--box', required=True); ap.add_argument('--face', default='{}'); ap.add_argument('--sub', type=int, default=4)
ap.add_argument('--json'); ap.add_argument('--png'); ap.add_argument('--draw', default='head')
a = ap.parse_args()
r = json.load(open(a.probe)); R = np.array([q[:2] + q[7:10] for q in r['rows'] if r['draws'][q[2]]['name'] == a.draw], float)
mu = R[:, 2:5].mean(0); sd = R[:, 2:5].std(); Xn = np.c_[(R[:, 2:5] - mu) / sd, np.ones(len(R))]; u = R[:, 0] + 0.5; v = R[:, 1] + 0.5
A = np.zeros((2 * len(R), 12)); A[0::2, 0:4] = Xn; A[0::2, 8:12] = -u[:, None] * Xn; A[1::2, 4:8] = Xn; A[1::2, 8:12] = -v[:, None] * Xn
M = np.linalg.svd(A)[2][-1].reshape(3, 4); pr = (M @ Xn.T).T
if pr[:, 2].mean() < 0: M = -M; pr = -pr
err = np.hypot(pr[:, 0] / pr[:, 2] - u, pr[:, 1] / pr[:, 2] - v); Cn = np.linalg.svd(M)[2][-1]; C = Cn[:3] / Cn[3] * sd + mu

J, B = glbedit.load(a.glb); m = glbedit.read(J, B, a.draw); P = np.asarray(m['P'], float).copy(); T = np.asarray(m['T']).reshape(-1, 3)
face = json.loads(a.face)
for k, w in face.items():
    for i, nm in enumerate(m.get('names', [])):
        if nm == k or nm in (k + 'Left', k + 'Right'): P += w * np.asarray(m['S'][i], float)
P *= 1000.0
l0, l1 = ([int(x) for x in a.laid.split(':')] if a.laid else (0, 0)); rows = np.arange(len(T)); skin = (rows < a.own) | ((rows >= l0) & (rows < l1))
q = (M @ np.c_[(P - mu) / sd, np.ones(len(P))].T).T; sx = q[:, 0] / q[:, 2]; sy = q[:, 1] / q[:, 2]; iw = 1.0 / q[:, 2]
x0, y0, x1, y1 = [int(x) for x in a.box.split(',')]; S = a.sub; W = (x1 - x0) * S; H = (y1 - y0) * S
fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); back = (fn * (P[T].mean(1) - C)).sum(1) > 0
tx = sx[T]; ty = sy[T]; cand = np.nonzero((tx.max(1) >= x0) & (tx.min(1) <= x1) & (ty.max(1) >= y0) & (ty.min(1) <= y1))[0]
zb = np.full((H, W), -np.inf); ib = np.full((H, W), -1, int)
for t in cand:
    ax, bx, cx = tx[t]; ay, by, cy = ty[t]; den = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
    if abs(den) < 1e-12: continue
    j0 = max(0, int(np.floor((min(ax, bx, cx) - x0) * S - 0.5))); j1 = min(W, int(np.ceil((max(ax, bx, cx) - x0) * S + 0.5)))
    i0 = max(0, int(np.floor((min(ay, by, cy) - y0) * S - 0.5))); i1 = min(H, int(np.ceil((max(ay, by, cy) - y0) * S + 0.5)))
    if j1 <= j0 or i1 <= i0: continue
    gx = x0 + (np.arange(j0, j1) + 0.5) / S; gy = y0 + (np.arange(i0, i1) + 0.5) / S; GX, GY = np.meshgrid(gx, gy)
    w1 = ((GX - ax) * (cy - ay) - (cx - ax) * (GY - ay)) / den; w2 = ((bx - ax) * (GY - ay) - (GX - ax) * (by - ay)) / den; w0 = 1 - w1 - w2
    ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); z = w0 * iw[T[t, 0]] + w1 * iw[T[t, 1]] + w2 * iw[T[t, 2]]  # 1/depth: the larger, the nearer
    sub = zb[i0:i1, j0:j1]; win = ins & (z > sub); sub[win] = z[win]; ib[i0:i1, j0:j1][win] = t
hit = ib >= 0; bk = hit & back[np.where(hit, ib, 0)] & skin[np.where(hit, ib, 0)]
other = hit & ~skin[np.where(hit, ib, 0)]; opix = other.reshape(y1 - y0, S, x1 - x0, S).sum((1, 3)); otr, ocn = np.unique(ib[other], return_counts=True)
pix = bk.reshape(y1 - y0, S, x1 - x0, S).sum((1, 3)); n_pix = int((pix * 4 >= S * S).sum())
tris, cnt = np.unique(ib[bk], return_counts=True); kind = lambda t: 'own' if t < a.own else 'laid'
out = dict(tool='seat_back.py', file=os.path.basename(a.glb), face=face, boxPx=[x0, y0, x1, y1], samplesAPixel=S * S, cameraFitPx=dict(mean=round(float(err.mean()), 4), most=round(float(err.max()), 4)),
           samples=int(hit.size), samplesOnTheDraw=int(hit.sum()), samplesBack=int(bk.sum()), samplesNotSkin=int(other.sum()), pixelsWithAQuarterNotSkin=int((opix * 4 >= S * S).sum()), notSkinTriangles=[dict(row=int(t), samples=int(c), mm=[round(float(x), 1) for x in P[T[t]].mean(0)]) for t, c in sorted(zip(otr, ocn), key=lambda z: -z[1])[:20]], pixelsWithAQuarterBack=n_pix, pixelsWithAnyBack=int((pix > 0).sum()),
           backTriangles=[dict(row=int(t), kind=kind(t), samples=int(c), mm=[round(float(x), 1) for x in P[T[t]].mean(0)]) for t, c in sorted(zip(tris, cnt), key=lambda z: -z[1])[:40]])
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
if a.png:
    from PIL import Image
    im = np.zeros((H, W, 3), np.uint8); im[hit] = (70, 70, 70); im[hit & back[np.where(hit, ib, 0)] & ~skin[np.where(hit, ib, 0)]] = (40, 40, 110); im[other] = (60, 200, 255); im[bk] = (255, 60, 60); Image.fromarray(im).save(a.png)
print(json.dumps({k: v for k, v in out.items() if k not in ('backTriangles', 'notSkinTriangles')})); print('back triangles:', [(d['row'], d['kind'], d['samples']) for d in out['backTriangles'][:16]])
