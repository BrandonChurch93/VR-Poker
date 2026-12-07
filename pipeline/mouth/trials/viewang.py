#!/usr/bin/env python3
"""viewang.py <head.glb at rest> <trace json> ...: where the eye of each traced still stands by the man's own face: the skin's points of the file at rest are laid on
the same points in the world of the trace (a turn, a size and a shift, least squares; the face's shapes are in the trace, so the fit is near and not exact), then the angle of
the eye round his up axis from his face's forward (plus = toward his left), its height, its distance from the upper teeth, and how many of the piece's points
(_PART 1..5) fall outside the 1080 picture."""
import sys, json, struct, numpy as np
raw = open(sys.argv[1], 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; pr = g['meshes'][head['mesh']]['primitives'][0]
def acc(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
    dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
    return np.frombuffer(raw, dt, ac['count'] * w, off).reshape(-1, w)
P = acc(pr['attributes']['POSITION']).astype(float); part = acc(pr['attributes']['_PART']).ravel().round().astype(int); pc = (part >= 1) & (part <= 5)
# --mouth x,y,z: for a head with no piece in it (no _PART 1), the upper teeth's middle in the file's own frame, taken from another file of the same man
MOUTH = None
if '--mouth' in sys.argv: i = sys.argv.index('--mouth'); MOUTH = np.array(sys.argv[i + 1].split(','), float); del sys.argv[i:i + 2]
for tj in sys.argv[2:]:
    T = json.load(open(tj)); xy = np.array(T['xy']).reshape(-1, 6); W = xy[:, 3:]; cam = np.array(T['camPos'])
    if len(W) != len(P): print(tj, 'points differ', len(W), len(P)); continue
    s = part == 0; A = P[s] - P[s].mean(0); B = W[s] - W[s].mean(0); U, S, Vt = np.linalg.svd(A.T @ B); d = np.sign(np.linalg.det(U @ Vt)); R = (U @ np.diag([1, 1, d]) @ Vt).T; sc = (S * [1, 1, d]).sum() / (A * A).sum()
    res = np.linalg.norm(sc * A @ R.T - B, axis=1); fwd, up, left = R @ [0, 0, 1.0], R @ [0, 1.0, 0], R @ [1.0, 0, 0]; m = W[part == 1].mean(0) if (part == 1).any() else (sc * (MOUTH - P[s].mean(0)) @ R.T + W[s].mean(0) if MOUTH is not None else np.full(3, np.nan)); tc = cam - m; dist = np.linalg.norm(tc); tc /= dist
    p = xy[pc, :2] if pc.any() else np.full((1, 2), np.nan); out = (p[:, 0] < 0) | (p[:, 0] > 1080) | (p[:, 1] < 0) | (p[:, 1] > 1080)
    print(f"{tj.split('/')[-1]}: eye {np.degrees(np.arctan2(tc @ left, tc @ fwd)):+.1f} deg round his up axis from his face's forward (plus = his left), {np.degrees(np.arcsin(tc @ up)):+.1f} deg above, {dist:.3f} m from the upper teeth; "
          f"size {sc:.4f}, fit's rest {np.median(res) * 1000:.1f} mm median; piece points outside the picture {int(out.sum())} of {len(p)}; piece x {p[:, 0].min():.0f}..{p[:, 0].max():.0f}, y {p[:, 1].min():.0f}..{p[:, 1].max():.0f}")
