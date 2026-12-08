#!/usr/bin/env python3
"""salzbuf.py <head.glb> <tier> [mld ...] [--up v ...]: B3508 (1): Sal's mouth at the laugh's peak read as the faces' owner reads it (his B3502 (3) table): the head's
one draw posed by LAUGH_MIX_BY_MAN.Sal's hold and pulse at 1 with sal_cigarClench 1 (jawOpen 0.24, mouthSmile 0.78, cheekSquint 0.6, noseSneer 0.14,
mouthUpperUp 0.12, mouthLowerDown 0.04, sal_laughUpperLip 1.00, the brows), drawn from straight in front without perspective and without a near cut into a
depth buffer at 0.5 mm a px (the foremost triangle at each px's middle wins; a triangle's part is the greatest _PART of its three points: 0 skin, 1 upper row,
2 lower row, 3 tongue, 4 gums, 5 hollow). Printed: U, L, Gum px; L/U; loTop/open = the lower row's px over the piece's px (parts 1 to 5) in the px column at the
head's middle (x = 0). MEASURED on the join's film head (0257ef0e6): U, L and Gum equal his table's at mouthLowerDown 0.04, 0.38, 0.50 and 0.62 (1765/0/82,
1494/38/9, 1393/113/0, 1270/220/0); loTop/open 0.000, 0.024, 0.068, 0.111 against his 0.000, 0.024, 0.060, 0.111.
Two knobs, each read against the head as it stands: `mld` sets mouthLowerDownLeft/Right (the faces' owner's knob; here to hold this reader beside his numbers);
`--up v` lifts, in the print alone, the lower row and the gum under it (_PART 2, and _PART 4 points whose jawOpen step is over half the lower row's mean step)
by (v - now) * jawOpen mm in y, which is what the recipe's lowerRowUpAtJawOpenMm adds to jawOpen's step BEFORE the fit's own keeping-in-the-head and
room-making; so `--up` is a reading of where the row would stand, not a fit: points through the flesh are not told by it.
For each value: px of gum that were not gum at the head as it stands (newly bared) and px of the upper row that are no longer upper row (hidden)."""
import sys, json, struct, numpy as np
MIX = {"mouthSmileLeft": 0.78, "mouthSmileRight": 0.78, "cheekSquintLeft": 0.6, "cheekSquintRight": 0.6, "browOuterUpLeft": 0.52, "browOuterUpRight": 0.11, "browInnerUp": 0.12,
       "noseSneerLeft": 0.14, "noseSneerRight": 0.14, "sal_laughUpperLip": 1.0, "jawOpen": 0.24, "mouthLowerDownLeft": 0.04, "mouthLowerDownRight": 0.04,
       "mouthUpperUpLeft": 0.12, "mouthUpperUpRight": 0.12, "sal_cigarClench": 1.0}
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
        if 'jawOpen' not in tn: continue
        for p in m['primitives']:
            if '_PART' not in p['attributes']: continue
            P = acc(p['attributes']['POSITION']).astype(float) * 1000; part = acc(p['attributes']['_PART']).ravel().round().astype(int); F = acc(p['indices']).ravel().astype(int).reshape(-1, 3)
            miss = [s for s in MIX if s not in tn]
            return P, part, F, {s: acc(p['targets'][tn.index(s)]['POSITION']).astype(float) * 1000 for s in MIX if s in tn}, miss
X0, X1, Y0, Y1, PX = -45.0, 45.0, -118.0, -50.0, 0.5
def draw(P, F, tpart):
    W = int((X1 - X0) / PX); H = int((Y1 - Y0) / PX); zb = np.full((H, W), -1e9); pb = np.full((H, W), -1, int)
    A, B, C = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]
    lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
    keep = np.nonzero((hi[:, 0] > X0) & (lo[:, 0] < X1) & (hi[:, 1] > Y0) & (lo[:, 1] < Y1))[0]
    for t in keep:
        a, b, c = A[t], B[t], C[t]
        i0 = max(int(np.floor((lo[t, 0] - X0) / PX - 0.5)), 0); i1 = min(int(np.ceil((hi[t, 0] - X0) / PX - 0.5)), W - 1)
        j0 = max(int(np.floor((Y1 - hi[t, 1]) / PX - 0.5)), 0); j1 = min(int(np.ceil((Y1 - lo[t, 1]) / PX - 0.5)), H - 1)
        if i1 < i0 or j1 < j0: continue
        xs = X0 + (np.arange(i0, i1 + 1) + 0.5) * PX; ys = Y1 - (np.arange(j0, j1 + 1) + 0.5) * PX; gx, gy = np.meshgrid(xs, ys)
        d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-12: continue
        w0 = ((b[1] - c[1]) * (gx - c[0]) + (c[0] - b[0]) * (gy - c[1])) / d; w1 = ((c[1] - a[1]) * (gx - c[0]) + (a[0] - c[0]) * (gy - c[1])) / d; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); z = w0 * a[2] + w1 * b[2] + w2 * c[2]
        sub_z = zb[j0:j1 + 1, i0:i1 + 1]; sub_p = pb[j0:j1 + 1, i0:i1 + 1]; win = ins & (z > sub_z); sub_z[win] = z[win]; sub_p[win] = tpart[t]
    return pb
def measures(pb):
    U = int((pb == 1).sum()); L = int((pb == 2).sum()); G = int((pb == 4).sum()); op = pb >= 1; rows = np.nonzero(op.any(1))[0]
    mid = pb.shape[1] // 2; openh = int(op[:, mid].sum()); lotop = float((pb[:, mid] == 2).sum()) / openh if openh else 0.0
    return U, L, G, openh, lotop
if __name__ == '__main__':
    src, tier = sys.argv[1], sys.argv[2]; rest = sys.argv[3:]; ups = [float(x) for x in rest[rest.index('--up') + 1:]] if '--up' in rest else []; mlds = [float(x) for x in (rest[:rest.index('--up')] if '--up' in rest else rest)]
    now = float(sys.argv[sys.argv.index('--now') + 1]) if '--now' in sys.argv else None
    P, part, F, D, miss = read(src); tpart = part[F].max(1)
    print(f"{src} ({tier}); shapes of the mix the head lacks: {miss}; {len(F)} triangles")
    def posed(mix, up=None):
        Q = P.copy()
        for s, w in mix.items():
            if s in D: Q += w * D[s]
        if up is not None:
            jo = np.linalg.norm(D['jawOpen'], axis=1); cut = jo[part == 2].mean() / 2; sel = (part == 2) | ((part == 4) & (jo > cut)); Q[sel, 1] += up * mix['jawOpen']
        return Q
    base = draw(posed(MIX), F, tpart); U, L, G, oh, lt = measures(base)
    print(f"  as it stands (mouthLowerDown 0.04): U={U} L={L} Gum={G} | L/U={L / max(U, 1):.3f} loTop/open={lt:.3f} (middle column's opening {oh * PX:.1f} mm)")
    def line(lbl, pb):
        U2, L2, G2, oh2, lt2 = measures(pb); newg = int(((pb == 4) & (base != 4)).sum()); hid = int(((base == 1) & (pb != 1)).sum())
        print(f"  {lbl}: U={U2} L={L2} Gum={G2} (newly bared {newg}) | L/U={L2 / max(U2, 1):.3f} loTop/open={lt2:.3f} (middle column's opening {oh2 * PX:.1f} mm) | upper row px hidden {hid}")
    for m in mlds: line(f"mouthLowerDown {m:.2f}", draw(posed({**MIX, "mouthLowerDownLeft": m, "mouthLowerDownRight": m}), F, tpart))
    for v in ups: line(f"lowerRowUpAtJawOpenMm now{v:+.1f} (the row lifted {v * MIX['jawOpen']:.2f} mm at this face)", draw(posed(MIX, up=v), F, tpart))
