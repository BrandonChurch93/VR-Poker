"""ball_seen.py: how much of each eyeball is the nearest thing from the front, in mm2, at rest and at each mix, read from a head's file.
    python3 ball_seen.py --glb head.glb --mixes '{"blink1":{"eyeBlinkLeft":1,"eyeBlinkRight":1}}' [--px 8 --half 18]
Every triangle of the head's draws and of the ball goes into a depth picture (px a mm, a square of 2*half mm round the ball's middle); a pixel counts when the ball is nearer than every skin triangle.
"""
import argparse, json, sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb'); ap.add_argument('--mixes', default='{}'); ap.add_argument('--px', type=float, default=8.0); ap.add_argument('--half', type=float, default=18.0); a = ap.parse_args()
mm = 1000.0; J, B = glbio.load(a.glb)
def node(nm):
    mi = next(i for i, m in enumerate(J['meshes']) if m['name'] == nm); return next(q for q in J['nodes'] if q.get('mesh') == mi)
head = glbio.read_mesh(J, B, 'head'); P = head['P'] * mm; T = head['T']; S = head['S'] * mm; names = list(head['names']); h0 = np.array(node('head').get('translation', [0, 0, 0]))
def depth(P, T, cx, cy):
    n = int(2 * a.half * a.px); Z = np.full((n, n), -np.inf); F = np.zeros((n, n), bool); Q = P[T]
    k = (Q[:, :, 0].min(1) < cx + a.half) & (Q[:, :, 0].max(1) > cx - a.half) & (Q[:, :, 1].min(1) < cy + a.half) & (Q[:, :, 1].max(1) > cy - a.half)
    for q in Q[k]:
        c0 = max(int(np.floor((q[:, 0].min() - cx + a.half) * a.px)), 0); c1 = min(int(np.ceil((q[:, 0].max() - cx + a.half) * a.px)), n)
        r0 = max(int(np.floor((cy + a.half - q[:, 1].max()) * a.px)), 0); r1 = min(int(np.ceil((cy + a.half - q[:, 1].min()) * a.px)), n)
        if r1 <= r0 or c1 <= c0: continue
        gx, gy = np.meshgrid(cx - a.half + (np.arange(c0, c1) + 0.5) / a.px, cy + a.half - (np.arange(r0, r1) + 0.5) / a.px)
        d = (q[1, 1] - q[2, 1]) * (q[0, 0] - q[2, 0]) + (q[2, 0] - q[1, 0]) * (q[0, 1] - q[2, 1])
        if abs(d) < 1e-12: continue
        w0 = ((q[1, 1] - q[2, 1]) * (gx - q[2, 0]) + (q[2, 0] - q[1, 0]) * (gy - q[2, 1])) / d; w1 = ((q[2, 1] - q[0, 1]) * (gx - q[2, 0]) + (q[0, 0] - q[2, 0]) * (gy - q[2, 1])) / d; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); zz = w0 * q[0, 2] + w1 * q[1, 2] + w2 * q[2, 2]; sub = Z[r0:r1, c0:c1]; m = ins & (zz > sub); Z[r0:r1, c0:c1] = np.where(m, zz, sub); F[r0:r1, c0:c1] = np.where(m, d < 0, F[r0:r1, c0:c1])
    return Z, F
out = dict(file=a.glb, pxAMm=a.px, squareHalfMm=a.half, eyes={})
for nm, lab in (('eyeball_R', 'hisRight'), ('eyeball_L', 'hisLeft')):
    em = glbio.read_mesh(J, B, nm); EP = em['P'] * mm + (np.array(node(nm).get('translation', [0, 0, 0])) - h0) * mm; c = (EP.max(0) + EP.min(0)) / 2; ZB, _ = depth(EP, em['T'], c[0], c[1])
    def seen(Q):
        ZS, FB = depth(Q, T, c[0], c[1]); k = (ZB > ZS) & np.isfinite(ZB); cols = np.nonzero(k.any(0))[0]
        return dict(backOfTheSkinNearestMm2=round(float((FB & ~k).sum()) / a.px / a.px, 2), mm2=round(float(k.sum()) / a.px / a.px, 2), tallestColumnMm=round(float(k.sum(0).max()) / a.px, 3), acrossMm=[round(float(cols.min() / a.px - a.half), 2), round(float((cols.max() + 1) / a.px - a.half), 2)] if len(cols) else None)
    r = dict(rest=seen(P), mixes={})
    for k, mx in json.loads(a.mixes).items():
        Q = P.copy()
        for s, wt in mx.items():
            if s in names: Q = Q + wt * S[names.index(s)]
        r['mixes'][k] = seen(Q)
    out['eyes'][lab] = r
print(json.dumps(out, indent=1))
