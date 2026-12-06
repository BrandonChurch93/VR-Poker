"""The normal picture's texels under one row of the head and the ring of texels around them (the pale band on Donnie's fringe blade, B1565 (7)).

  python3 -B row_ring_texels.py --head head.glb --row R [--before before.glb] --json out.json

Texels are counted by their middle. The row's texels; how many are exactly flat (128, 128, 255); with --before, the texels that differ between the two files' normal
pictures and how many of them lie under the row. Ring 1 = texels touching the row's texels (8 neighbours), ring 2 the next: how many lie under another row (by
their middle) or under none, the z of their decoded normals (rgb / 127.5 - 1, made unit; 5th, middle, 95th of 100), and for ring 1 the same by the row's side
each texel is nearest to."""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
import scipy.ndimage as nd
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ears_tripo'))
import ear_glbio as g

def rd(p):
    J, B = g.load(p); M = g.read_mesh(J, B, 'head'); mi, pr = g.mesh(J, B, 'head'); mat = J['materials'][pr['material']]
    bv = J['bufferViews'][J['images'][J['textures'][mat['normalTexture']['index']]['source']]['bufferView']]; o = bv.get('byteOffset', 0)
    return M, np.asarray(Image.open(io.BytesIO(bytes(B[o:o + bv['byteLength']]))).convert('RGB'))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--row', type=int, required=True); ap.add_argument('--before'); ap.add_argument('--json')
    a = ap.parse_args(); M, n = rd(a.head); P = M['P'].astype(float) * 1000; T = M['T']; UV = M['UV'].astype(float); S = n.shape[0]; r0 = a.row; uv = UV[T[r0]] * S
    def under(r):
        u = UV[T[r]] * S; m = np.zeros((S, S), bool); c0, c1, c2 = u; den = (c1[1] - c2[1]) * (c0[0] - c2[0]) + (c2[0] - c1[0]) * (c0[1] - c2[1])
        if abs(den) < 1e-12: return m
        x0, y0 = np.maximum(np.floor(u.min(0)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(u.max(0)).astype(int) + 1, S - 1); ys, xs = np.mgrid[y0:y1 + 1, x0:x1 + 1]; qx = xs + 0.5; qy = ys + 0.5
        w0 = ((c1[1] - c2[1]) * (qx - c2[0]) + (c2[0] - c1[0]) * (qy - c2[1])) / den; w1 = ((c2[1] - c0[1]) * (qx - c2[0]) + (c0[0] - c2[0]) * (qy - c2[1])) / den; ok = (w0 >= 0) & (w1 >= 0) & (1 - w0 - w1 >= 0)
        m[ys[ok], xs[ok]] = True; return m
    A = under(r0); p = P[T[r0]]; e = lambda x, y: float(np.linalg.norm(x - y)); flat = (n == np.array([128, 128, 255])).all(2)
    v = n / 127.5 - 1; Z = v[..., 2] / np.maximum(np.linalg.norm(v, axis=-1), 1e-9)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/row_ring_texels.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'picture': S, 'row': r0, 'points': T[r0].tolist(),
           'areaMm2': round(float(0.5 * np.linalg.norm(np.cross(p[1] - p[0], p[2] - p[0]))), 1), 'sidesMm': [round(e(p[i], p[(i + 1) % 3]), 1) for i in range(3)], 'sidesTexels': [round(e(uv[i], uv[(i + 1) % 3]), 1) for i in range(3)],
           'texelsUnderTheRow': int(A.sum()), 'ofThemFlat': int((A & flat).sum())}
    if a.before:
        M0, n0 = rd(a.before); d = (n0 != n).any(2); out['before'] = os.path.basename(a.before); out['beforeSha256'] = hashlib.sha256(open(a.before, 'rb').read()).hexdigest(); out['texelsThatDifferFromBefore'] = int(d.sum()); out['ofThemUnderTheRow'] = int((d & A).sum())
    lo = uv.min(0) - 4; hi = uv.max(0) + 4; own = np.zeros((S, S), np.int32) - 1; U = UV[T] * S; near = np.where((U.min(1) < hi).all(1) & (U.max(1) > lo).all(1))[0]
    for r in near:
        if r != r0: own[under(r)] = r
    k3 = np.ones((3, 3), bool); ring1 = nd.binary_dilation(A, structure=k3) & ~A; ring2 = nd.binary_dilation(A, structure=k3, iterations=2) & ~A & ~ring1
    def st(m):
        ys, xs = np.where(m); o = own[ys, xs]; z = Z[ys, xs]; pc = lambda q: [round(float(x), 3) for x in np.percentile(q, [5, 50, 95])] if len(q) else None
        return {'texels': int(len(ys)), 'underNoRow': int((o < 0).sum()), 'underOtherRows': int((o >= 0).sum()), 'otherRows': sorted(set(o[o >= 0].tolist())), 'z_5_mid_95_underOtherRows': pc(z[o >= 0]), 'zUnder0.5': int((z < 0.5).sum())}
    out['ring1'] = st(ring1); out['ring2'] = st(ring2); ys, xs = np.where(ring1); q = np.stack([xs + 0.5, ys + 0.5], 1)
    def dseg(q, s0, s1):
        t = np.clip(((q - s0) @ (s1 - s0)) / ((s1 - s0) @ (s1 - s0)), 0, 1); return np.linalg.norm(q - (s0 + t[:, None] * (s1 - s0)), axis=1)
    k = np.stack([dseg(q, uv[i], uv[(i + 1) % 3]) for i in range(3)], 1).argmin(1); out['ring1BySide'] = []
    for i in range(3):
        m = np.zeros((S, S), bool); m[ys[k == i], xs[k == i]] = True; o = st(m); o['sidePoints'] = [int(T[r0][i]), int(T[r0][(i + 1) % 3])]; out['ring1BySide'].append(o)
    print(json.dumps(out, indent=1))
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
