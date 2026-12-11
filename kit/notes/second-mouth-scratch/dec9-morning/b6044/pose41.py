#!/usr/bin/env python3
"""SCRATCH pose41.py (pose37.py with ticks 40 and 125 added, nothing else) [out.json] (B6051 (3), term (b)): the weights of the head's shapes at ticks 71 and 100 of the kept film pose, by least squares, and what is left over.
By files: the old base's film 1b847a62 and /tmp/l31/keep_film. A print; no bar; no make; no draw. Words: b6044/poseA.words.txt."""
import sys, json, base64, numpy as np
sys.path.insert(0, '/tmp/t2d/gl'); import glbio
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
g, b = glbio.load('/tmp/s113/base.film.glb'); D = glbio.read_draw(g, b, 'head'); P0 = D['attrs']['POSITION'].astype(float).reshape(-1, 3); T = [t.reshape(-1, 3) for t in D['targets']]; names = D['names']
ROWS20 = None; out = {'names': names}
for tick in (40, 71, 100, 125):
    J = json.load(open(f'/tmp/l31/keep_film/film.pose.on.{tick}.json')); heads = [m for m in J['meshes'] if m.get('part')]
    hp = lambda m: int((dec(m['part'], np.float32).round().astype(int)[dec(m['index'], np.uint32).reshape(-1, 3)] != 0).all(1).sum()); m = max(heads, key=hp)
    W = dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int); M = np.array(m['matrixWorld']).reshape(4, 4).T
    if ROWS20 is None: ROWS20 = np.unique(I[[22205, 22263, 22265, 22268, 22270, 22271, 22272, 22273, 22328, 22329, 22330]])
    Hd = (W - M[:3, 3]) @ np.linalg.inv(M[:3, :3]).T; A = np.stack([t.reshape(-1) for t in T], 1); y = (Hd - P0).reshape(-1)
    w, *_ = np.linalg.lstsq(A, y, rcond=None); left = np.linalg.norm((y - A @ w).reshape(-1, 3), axis=1) * 1000
    sc = np.linalg.svd(M[:3, :3], compute_uv=False)
    print(f'TICK {tick}: {len(P0)} points, {len(T)} shapes; the mesh matrix\'s scale {sc.round(4).tolist()}')
    print('  weights over 0.005: ' + ', '.join(f'{names[i]} {w[i]:.3f}' for i in np.argsort(-np.abs(w)) if abs(w[i]) > .005))
    print(f'  left over, all points: middle {np.median(left):.4f} mm, 99 in 100 under {np.percentile(left, 99):.4f}, the most {left.max():.4f} (row {int(left.argmax())})')
    print(f'  left over on the 20 rows of the 11 triangles: the most {left[ROWS20].max():.4f} mm; on rows 12224, 12201, 12202: {left[12224]:.4f}, {left[12201]:.4f}, {left[12202]:.4f}')
    out[str(tick)] = {'w': w.tolist(), 'leftMostMm': float(left.max()), 'left20Mm': float(left[ROWS20].max())}
if len(sys.argv) > 1: json.dump(out, open(sys.argv[1], 'w'))
