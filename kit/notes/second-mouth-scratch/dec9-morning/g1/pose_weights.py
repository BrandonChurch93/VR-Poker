#!/usr/bin/env python3
"""SCRATCH pose_weights.py <pose.json> <fitted.glb> [raw.glb] [triangle ...]: a print, no bar.
(1) the shapes' weights of the head at the pose: the posed points of the pose's head mesh against the fitted file's rest places and shape steps;
    the head's turn and place by the points no shape moves (Umeyama), then least squares over the shapes; says the leftover in mm.
(2) whether the pose's head index is the fitted file's own (which primitive), and for each named triangle its three points in the fitted file,
    their parts, and the raw file's point at the same rest place (index in the raw head draw) where there is one."""
import sys, json, base64, struct, numpy as np
sys.path.insert(0, '/tmp/g1'); import glbfull
from scipy.spatial import cKDTree
J = json.load(open(sys.argv[1])); F = glbfull.load(sys.argv[2]); raw = glbfull.load(sys.argv[3]) if len(sys.argv) > 3 else None; tris = [int(a) for a in sys.argv[4:]]
dec = lambda s, t: np.frombuffer(base64.b64decode(s), t)
heads = [m for m in J['meshes'] if m.get('part')]
def has_piece(m):
    p = dec(m['part'], np.float32).round().astype(int); I = dec(m['index'], np.uint32).reshape(-1, 3); return int((p[I] != 0).all(1).sum())
head = max(heads, key=has_piece); W = dec(head['world'], np.float32).reshape(-1, 3).astype(float); I = dec(head['index'], np.uint32).reshape(-1, 3).astype(int); part = dec(head['part'], np.float32).round().astype(int)
P = F['P']; T = np.array(F['T']); names = F['names']
print(f"pose head mesh {head['name']}: {len(W)} points, {len(I)} triangles; fitted file's head: {len(P)} points, {len(names)} shapes")
still = np.abs(T).max(axis=(0, 2)) < 1e-9; print(f"points no shape moves: {int(still.sum())}")
def umeyama(A, B):
    ma, mb = A.mean(0), B.mean(0); A0, B0 = A - ma, B - mb; U, S, Vt = np.linalg.svd(B0.T @ A0 / len(A)); D = np.eye(3); D[2, 2] = np.sign(np.linalg.det(U @ Vt)); R = U @ D @ Vt; s = (S * np.diag(D)).sum() / (A0 ** 2).sum(1).mean(); return s, R, mb - s * R @ ma
s, R, t = umeyama(P[still], W[still]); back = ((W - t) @ R) / s
r0 = np.linalg.norm(back[still] - P[still], axis=1) * 1000
ang = np.degrees(np.arccos(np.clip((np.trace(R) - 1) / 2, -1, 1)))
print(f"the head's place by those points: scale {s:.5f}, turned {ang:.2f} degrees from the file's frame; leftover at them: mean {r0.mean():.4f} mm, most {r0.max():.4f} mm")
D = (back - P).reshape(-1); use = [i for i in range(len(names)) if np.abs(T[i]).max() > 1e-9]; A = np.stack([T[i].reshape(-1) for i in use], 1)
w, *_ = np.linalg.lstsq(A, D, rcond=None); left = np.linalg.norm((D - A @ w).reshape(-1, 3), axis=1) * 1000
print(f"least squares over {len(use)} shapes: leftover mean {left.mean():.4f} mm, most {left.max():.4f} mm (the farthest posed point from rest: {np.linalg.norm(back - P, axis=1).max() * 1000:.2f} mm)")
print("weights over 0.001: " + ", ".join(f"{names[use[k]]} {w[k]:.4f}" for k in np.argsort(-np.abs(w)) if abs(w[k]) > 1e-3))
# (2)
b = open(sys.argv[2], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; G = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
for mi, m in enumerate(G['meshes']):
    if m.get('name') != 'head': continue
    for pi, pr in enumerate(m['primitives']):
        a = G['accessors'][pr['indices']]; bv = G['bufferViews'][a['bufferView']]; ty = {5123: np.uint16, 5125: np.uint32}[a['componentType']]
        X = np.frombuffer(b, ty, a['count'], bin0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, 3).astype(int)
        print(f"fitted file, head primitive {pi}: {len(X)} triangles; the pose's index is its own, row for row: {X.shape == I.shape and bool((X == I).all())}")
if raw is not None and tris:
    tr = cKDTree(raw['P']); dd, ii = tr.query(P)
    for k in tris:
        pts = I[k]; print(f"triangle {k}: fitted points {pts.tolist()}, parts {part[pts].tolist()}; raw points at the same rest place: " + ", ".join(f"{int(ii[q])}" if dd[q] * 1000 < 1e-4 else f"none ({dd[q] * 1000:.2f} mm off {int(ii[q])})" for q in pts))
