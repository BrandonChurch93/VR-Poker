#!/usr/bin/env python3
"""vsliver.py <vince-head.rough.glb> [--win x0,x1,y0,y1]: B3508 (2): why triangle 11914 (points 5915, 5906, 5898, _PART 1) of Vince's rough shows on the lip at
the far frame. The frame's facts are Vince's head's builder's (STATED by him, 3:54 AM MT Dec 8: far_frame.mjs, seed 2, tick 3,998, preset night.open): the head
mesh's world matrix, the shapes not 0, eye 0,1.25,0.898, aim -0.7558,1.29153,-0.07227, 13.3 degrees upright, 1,280 by 720. Here the head's one draw is posed by
those and drawn by this file (not by the page) into a depth buffer at the frame's own px: each px's middle, the nearest triangle along the px's ray, twice: every
triangle (both sides), and front sides only (the page's material is one-sided for a solid thing: outerSideOnly in src/scenes/table/draw.ts). Printed: where the
three points fall; which px middles the triangle covers; at each of them and at his four dots what stands nearest, of which part, how far before the triangle,
and whether it faces the eye."""
import sys, json, struct, numpy as np
M = np.array([0.019524, -0.000999, -0.999809, 0, -0.021504, 0.999768, -0.001418, 0, 0.999578, 0.021527, 0.019498, 0, -0.743853, 1.337498, 0.001551, 1]).reshape(4, 4).T
WTS = {"eyeBlinkLeft": 0.02887, "eyeBlinkRight": 0.02887, "eyeLookDownLeft": 0.09664, "eyeLookDownRight": 0.09664, "eyeLookInLeft": 0.01616, "eyeLookInRight": 0.10499, "eyeSquintLeft": 0.41569, "eyeSquintRight": 0.41569,
       "jawOpen": 0.32941, "mouthPressLeft": 0.13725, "mouthPressRight": 0.13725, "browDownLeft": 0.34118, "browDownRight": 0.34118, "noseSneerLeft": 0.16863, "noseSneerRight": 0.16863, "vince_toothpickBite": 1.0}
EYE = np.array([0, 1.25, 0.898]); AIM = np.array([-0.7558, 1.29153, -0.07227]); FOV = 13.3; W, H = 1280, 720
DOTS = [(579, 447), (580, 447), (581, 447), (582, 447), (579, 458), (580, 458), (581, 458), (582, 458), (579, 469), (580, 469), (581, 469), (582, 469), (579, 470), (580, 470), (581, 470), (582, 470), (579, 480), (580, 480), (581, 480), (582, 480)]
def read(src):
    raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    def acc(i):
        ac = g['accessors'][i]; DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; dt = DT[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
        def view(bvi, o, d, n): bv = g['bufferViews'][bvi]; return np.frombuffer(raw, d, n, b0 + bv.get('byteOffset', 0) + o)
        out = view(ac['bufferView'], ac.get('byteOffset', 0), dt, ac['count'] * w).reshape(-1, w).copy() if 'bufferView' in ac else np.zeros((ac['count'], w), dt)
        if 'sparse' in ac:
            sp = ac['sparse']; ix = view(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), DT[sp['indices']['componentType']], sp['count'])
            out[ix] = view(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), dt, sp['count'] * w).reshape(-1, w)
        return out
    for m in g['meshes']:
        tn = (m.get('extras') or {}).get('targetNames', [])
        for p in m['primitives']:
            if '_PART' not in p['attributes']: continue
            P = acc(p['attributes']['POSITION']).astype(float); part = acc(p['attributes']['_PART']).ravel().round().astype(int); F = acc(p['indices']).ravel().astype(int).reshape(-1, 3)
            miss = [s for s in WTS if s not in tn]
            for s, w in WTS.items():
                if s in tn: P = P + w * acc(p['targets'][tn.index(s)]['POSITION']).astype(float)
            return P, part, F, miss
def main():
    src = sys.argv[1]; P, part, F, miss = read(src); print(f"{src}: {len(P)} points, {len(F)} triangles; shapes named that the file lacks: {miss}")
    Pw = (M @ np.c_[P, np.ones(len(P))].T).T[:, :3]
    f = AIM - EYE; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    V = np.c_[(Pw - EYE) @ r, (Pw - EYE) @ u, (Pw - EYE) @ f]; k = 1 / np.tan(np.radians(FOV / 2)); S = np.c_[(V[:, 0] * k / (W / H) / V[:, 2] + 1) / 2 * W, (1 - V[:, 1] * k / V[:, 2]) / 2 * H]; depth = V[:, 2]
    T = next(t for t in range(len(F)) if set(F[t]) == {5898, 5906, 5915})
    print(f"triangle {T} {F[T].tolist()}: px of its points " + "; ".join(f"{i}: {S[i, 0]:.2f}, {S[i, 1]:.2f} at {depth[i] * 1000:.1f} mm from the eye's plane" for i in F[T]))
    a, b, c = S[F[T]]; ar = 0.5 * ((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])); e = [np.linalg.norm(b - a), np.linalg.norm(c - b), np.linalg.norm(a - c)]
    print(f"  on the frame: {max(S[F[T], 1]) - min(S[F[T], 1]):.1f} px tall, signed area {ar:.2f} px2 (negative = its front faces the eye, y down), least width {2 * abs(ar) / max(e):.3f} px")
    A, B, C = S[F[:, 0]], S[F[:, 1]], S[F[:, 2]]; area = 0.5 * ((B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (C[:, 0] - A[:, 0]) * (B[:, 1] - A[:, 1])); front = area < 0
    x0, x1, y0, y1 = 540, 620, 400, 520
    if '--win' in sys.argv: x0, x1, y0, y1 = [int(v) for v in sys.argv[sys.argv.index('--win') + 1].split(',')]
    lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C); cand = np.nonzero((hi[:, 0] > x0) & (lo[:, 0] < x1 + 1) & (hi[:, 1] > y0) & (lo[:, 1] < y1 + 1))[0]
    gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); shp = gx.shape
    best = {m: (np.full(shp, 1e9), np.full(shp, -1, int)) for m in ('both', 'front', 'skinfront', 'skinboth')}; cov = np.zeros(shp, bool); covz = np.full(shp, np.nan)
    for t in cand:
        a, b, c = S[F[t]]; d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-12: continue
        w0 = ((b[1] - c[1]) * (gx - c[0]) + (c[0] - b[0]) * (gy - c[1])) / d; w1 = ((c[1] - a[1]) * (gx - c[0]) + (a[0] - c[0]) * (gy - c[1])) / d; w2 = 1 - w0 - w1; ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        iz = w0 / depth[F[t, 0]] + w1 / depth[F[t, 1]] + w2 / depth[F[t, 2]]; z = 1 / np.where(ins, iz, 1)
        if t == T: cov = ins.copy(); covz = np.where(ins, z, np.nan)
        skin = part[F[t]].max() == 0
        for m in ('both', 'front', 'skinfront', 'skinboth'):
            if m in ('front', 'skinfront') and not front[t]: continue
            if m in ('skinfront', 'skinboth') and not skin: continue
            zb, tb = best[m]; win = ins & (z < zb); zb[win] = z[win]; tb[win] = t
    NAME = {0: 'skin', 1: 'upper row', 2: 'lower row', 3: 'tongue', 4: 'gum', 5: 'hollow', 6: 'part 6', 7: 'part 7', -1: 'nothing'}
    def tell(i, j):
        if not (x0 <= i <= x1 and y0 <= j <= y1): return 'outside the window'
        out = []
        for m in ('front', 'both'):
            zb, tb = best[m]; t = tb[j - y0, i - x0]
            out.append(f"{m}: " + ('nothing' if t < 0 else f"triangle {t} ({NAME[int(part[F[t]].max())]}, {'faces' if front[t] else 'back to'} the eye) at {zb[j - y0, i - x0] * 1000:.1f} mm"))
        sf = best['skinfront']; sb = best['skinboth']; out.append("nearest skin facing the eye: " + (f"{sf[0][j - y0, i - x0] * 1000:.1f} mm (triangle {sf[1][j - y0, i - x0]})" if sf[1][j - y0, i - x0] >= 0 else 'NONE') + "; of either side: " + (f"{sb[0][j - y0, i - x0] * 1000:.1f} mm" if sb[1][j - y0, i - x0] >= 0 else 'NONE'))
        return ' | '.join(out)
    js, is_ = np.nonzero(cov); print(f"px middles the triangle covers in the window x{x0}-{x1} y{y0}-{y1}: {len(js)}")
    won = {m: int((best[m][1] == T).sum()) for m in ('front', 'both')}; print(f"  px where it stands nearest: front sides only {won['front']}, both sides {won['both']}")
    for j, i in zip(js, is_): print(f"  px {i + x0},{j + y0}: the triangle at {covz[j, i] * 1000:.1f} mm | {tell(i + x0, j + y0)}")
    print("his dots (x 579-582; y 447, 458, 469-470, 480):")
    for (i, j) in DOTS:
        if i in (579, 582): print(f"  px {i},{j}: covered by the triangle {bool(cov[j - y0, i - x0])} | {tell(i, j)}")
    # holes: px in the window where no skin facing the eye stands before a piece's triangle that faces the eye
    zf, tf = best['front']; pf = np.where(tf >= 0, part[F[np.maximum(tf, 0)]].max(-1), -1)
    print("px in the window whose nearest front-facing triangle is the piece's (parts 1 to 5): " + ", ".join(f"{NAME[k]} {int((pf == k).sum())}" for k in range(1, 6)) + f"; nothing at all {int((pf == -1).sum())}")
    np.save('/tmp/vsl/win_part_front.npy', pf); np.save('/tmp/vsl/win_tri_front.npy', tf)
main()
