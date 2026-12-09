#!/usr/bin/env python3
"""lowtops.py <head.glb> <shape=weight,...> [--bin 2.0]: B3824 (5), which of the lower teeth stand over the lower lip's crest at a pose, and by how much. No draw.
The head's one draw (the primitive with _PART) is posed by the weights named (the file's own shape steps, no head matrix: the head's own mm, y up, z to
the front). The lower row (_PART 2) is parted into its teeth (triangles joined through points at one place at rest). The lower lip's crest in a column of
--bin mm: the highest y at the pose of the skin points (_PART 0) that jawOpen moves down by more than half of its greatest step, that stand before the
row's backmost point, and whose rest y is under the mouth's line (the mean rest y of the upper row's lowest and the lower row's highest point).
Printed for each tooth, left to right: its middle x, its top's y, the crest's y over its own width (the highest of the columns it spans), top minus crest
(plus = the tooth stands over the lip, seen from straight before), and the same for the row's line (the median top of all teeth)."""
import sys, json, struct, numpy as np
def read(src, wts):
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
            R = acc(p['attributes']['POSITION']).astype(float); part = acc(p['attributes']['_PART']).ravel().round().astype(int); F = acc(p['indices']).ravel().astype(int).reshape(-1, 3)
            P = R.copy(); miss = [s for s in wts if s not in tn]
            for s, w in wts.items():
                if s in tn: P += w * acc(p['targets'][tn.index(s)]['POSITION']).astype(float)
            jaw = acc(p['targets'][tn.index('jawOpen')]['POSITION']).astype(float)
            return R, P, part, F, jaw, miss
def main():
    src = sys.argv[1]; wts = {k: float(v) for k, v in (kv.split('=') for kv in sys.argv[2].split(','))}; binmm = float(sys.argv[sys.argv.index('--bin') + 1]) if '--bin' in sys.argv else 2.0
    R, P, part, F, jaw, miss = read(src, wts); print(f"{src}: {len(R)} points; shapes named that the file lacks: {miss or 'none'}")
    lowF = F[(part[F] == 2).all(axis=1)]; pts = np.unique(lowF); key = {i: tuple(np.round(R[i] * 1e6).astype(int)) for i in pts}; par = {}
    def find(a):
        while par.setdefault(a, a) != a: par[a] = par[par[a]]; a = par[a]
        return a
    for t in lowF:
        k = [find(key[i]) for i in t]; par[k[1]] = k[0]; par[find(k[2])] = find(k[0])
    teeth = {}
    for i in pts: teeth.setdefault(find(key[i]), []).append(i)
    teeth = sorted(teeth.values(), key=lambda L: P[L, 0].mean())
    up = part == 1; lo = part == 2; line = (R[up, 1].min() + R[lo, 1].max()) / 2; zback = P[lo, 2].min()
    skin = (part == 0) & (jaw[:, 1] < 0.5 * jaw[part == 0, 1].min()) & (R[:, 1] < line) & (P[:, 2] > zback) & (np.abs(P[:, 0]) < 0.04)
    sx, sy = P[skin, 0] * 1000, P[skin, 1] * 1000
    def crest(x0, x1):
        b0, b1 = np.floor(x0 / binmm), np.floor(x1 / binmm); best = -1e9
        for b in np.arange(b0, b1 + 1):
            m = (sx >= b * binmm) & (sx < (b + 1) * binmm)
            if m.any(): best = max(best, sy[m].max())
        return best
    print(f"  lower row: {len(lowF)} triangles in {len(teeth)} teeth; the lip's points taken: {int(skin.sum())}; columns of {binmm} mm; the pose: " + ", ".join(f"{k} {v:g}" for k, v in wts.items()))
    tops = [P[L, 1].max() * 1000 for L in teeth]; med = float(np.median(tops)); rows = []
    for n, L in enumerate(teeth):
        x0, x1 = P[L, 0].min() * 1000, P[L, 0].max() * 1000; c = crest(x0, x1); rows.append((n + 1, (x0 + x1) / 2, x1 - x0, tops[n], c, tops[n] - c, tops[n] - med, P[L, 2].max() * 1000))
        print(f"  tooth {n + 1:2d}: middle x {(x0 + x1) / 2:6.1f} mm, {x1 - x0:4.1f} wide, top y {tops[n]:7.2f}, the lip's crest {c:7.2f}, top over the crest {tops[n] - c:+5.2f} mm, over the row's line {tops[n] - med:+5.2f}, front z {P[L, 2].max() * 1000:5.1f}")
    over = [r for r in rows if r[5] > 0]
    print(f"  teeth over the crest: {len(over)} of {len(teeth)}" + (": " + ", ".join(f"{r[0]} ({r[5]:+.2f})" for r in over) if over else "") + f"; the greatest {max(r[5] for r in rows):+.2f} mm at tooth {max(rows, key=lambda r: r[5])[0]}")
main()
