"""eye_shade.py: each eye's lids from the front as flat-shaded triangles (grey) with the ball where it is nearest (white), at rest and at mixes; a working picture, not a proof.
    python3 eye_shade.py --glb a.glb,b.glb --mixes '{...}' --out p.png
"""
import argparse, json, sys, os
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb'); ap.add_argument('--mixes', default='{}'); ap.add_argument('--px', type=float, default=10.0); ap.add_argument('--half', type=float, default=22.0); ap.add_argument('--out'); a = ap.parse_args()
mm = 1000.0; L = np.array([0.35, 0.5, 0.8]); L /= np.linalg.norm(L)
def depth(P, T, cx, cy, shade=None):
    n = int(2 * a.half * a.px); Z = np.full((n, n), -np.inf); G = np.zeros((n, n)); Q = P[T]
    k = np.nonzero((Q[:, :, 0].min(1) < cx + a.half) & (Q[:, :, 0].max(1) > cx - a.half) & (Q[:, :, 1].min(1) < cy + a.half) & (Q[:, :, 1].max(1) > cy - a.half))[0]
    for q in Q[k]:
        c0 = max(int(np.floor((q[:, 0].min() - cx + a.half) * a.px)), 0); c1 = min(int(np.ceil((q[:, 0].max() - cx + a.half) * a.px)), n)
        r0 = max(int(np.floor((cy + a.half - q[:, 1].max()) * a.px)), 0); r1 = min(int(np.ceil((cy + a.half - q[:, 1].min()) * a.px)), n)
        if r1 <= r0 or c1 <= c0: continue
        gx, gy = np.meshgrid(cx - a.half + (np.arange(c0, c1) + 0.5) / a.px, cy + a.half - (np.arange(r0, r1) + 0.5) / a.px)
        d = (q[1, 1] - q[2, 1]) * (q[0, 0] - q[2, 0]) + (q[2, 0] - q[1, 0]) * (q[0, 1] - q[2, 1])
        if abs(d) < 1e-12: continue
        w0 = ((q[1, 1] - q[2, 1]) * (gx - q[2, 0]) + (q[2, 0] - q[1, 0]) * (gy - q[2, 1])) / d; w1 = ((q[2, 1] - q[0, 1]) * (gx - q[2, 0]) + (q[0, 0] - q[2, 0]) * (gy - q[2, 1])) / d; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); zz = w0 * q[0, 2] + w1 * q[1, 2] + w2 * q[2, 2]; sub = Z[r0:r1, c0:c1]; m = ins & (zz > sub)
        nn = np.cross(q[1] - q[0], q[2] - q[0]); nn /= max(np.linalg.norm(nn), 1e-12); g = 40 + 170 * max(float(nn @ L), 0.0) if nn[2] > 0 else 20.0   # back faces nearly black
        Z[r0:r1, c0:c1] = np.where(m, zz, sub); G[r0:r1, c0:c1] = np.where(m, g, G[r0:r1, c0:c1])
    return Z, G
rows = []
for f in a.glb.split(','):
    J, B = glbio.load(f)
    def node(nm):
        mi = next(i for i, m in enumerate(J['meshes']) if m['name'] == nm); return next(q for q in J['nodes'] if q.get('mesh') == mi)
    head = glbio.read_mesh(J, B, 'head'); P = head['P'] * mm; T = head['T']; S = head['S'] * mm; names = list(head['names']); h0 = np.array(node('head').get('translation', [0, 0, 0]))
    poses = [('rest', P)]
    for k, mx in json.loads(a.mixes).items():
        Q = P.copy()
        for s, wt in mx.items():
            if s in names: Q = Q + wt * S[names.index(s)]
        poses.append((k, Q))
    row = []
    for k, Q in poses:
        for nm in ('eyeball_R', 'eyeball_L'):
            em = glbio.read_mesh(J, B, nm); EP = em['P'] * mm + (np.array(node(nm).get('translation', [0, 0, 0])) - h0) * mm; c = (EP.max(0) + EP.min(0)) / 2
            ZB, _ = depth(EP, em['T'], c[0], c[1]); ZS, G = depth(Q, T, c[0], c[1]); im = np.where((ZB > ZS) & np.isfinite(ZB), 255.0, G); row.append(im)
    rows.append(np.concatenate(row, 1))
Image.fromarray(np.concatenate(rows, 0).astype(np.uint8)).save(a.out); print(a.out)
