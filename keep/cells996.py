#!/usr/bin/env python3
# cells996.py <film.glb> [<other.glb>]: the cell "no weight at all, the proofs' eye" of the row at line 996 of
# tests/faces.head.vince.test.ts, drawn again here cell for cell (0.05 mm, nearest surface, the row's ACROSS and UP),
# in a box of the ACROSS span given; says which cells are the upper teeth and which skin points stand over and under
# them. Reads; writes nothing but its print. Not the row: a second reading of it (the row's count is the bar).
import sys, json, struct, numpy as np
ACROSS = np.array([0.947, 0, 0.322]); UP = np.array([-0.011, 0.999, 0.034]); D = np.cross(ACROSS, UP); CELL = 0.00005
CT = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def load(p):
    b = open(p, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; g = json.loads(b[20:20 + jl]); bin0 = 20 + jl + 8
    def acc(i):
        a = g['accessors'][i]; n = NC[a['type']]; dt = np.dtype('<' + CT[a['componentType']])
        if 'bufferView' not in a:
            out = np.zeros((a['count'], n), dt); sp = a.get('sparse')
            if sp:
                def raw(view, off0, ct, cnt, nn):
                    v = g['bufferViews'][view]; d2 = np.dtype('<' + CT[ct]); return np.frombuffer(b, d2, cnt * nn, bin0 + v.get('byteOffset', 0) + off0).reshape(cnt, nn)
                idx = raw(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), sp['indices']['componentType'], sp['count'], 1)[:, 0]
                out[idx] = raw(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), a['componentType'], sp['count'], n)
            return out
        bv = g['bufferViews'][a['bufferView']]
        off = bin0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride')
        if st and st != dt.itemsize * n:
            raw = np.frombuffer(b, np.uint8, st * a['count'], off).reshape(a['count'], st)[:, :dt.itemsize * n]
            return np.frombuffer(raw.tobytes(), dt).reshape(a['count'], n)
        return np.frombuffer(b, dt, a['count'] * n, off).reshape(a['count'], n)
    node = next(n for n in g['nodes'] if n.get('name') == 'head'); mesh = g['meshes'][node['mesh']]; pr = mesh['primitives'][0]
    ex = {**(mesh.get('extras') or {}), **(node.get('extras') or {})}
    names = (mesh.get('extras') or {}).get('targetNames') or []
    P = acc(pr['attributes']['POSITION']).astype(np.float64); F = acc(pr['indices']).reshape(-1, 3).astype(np.int64)
    part = np.round(acc(pr['attributes']['_PART'])[:, 0]).astype(int)
    jaw = acc(pr['targets'][names.index('jawOpen')]['POSITION']).astype(np.float64) if 'jawOpen' in names else None
    return dict(P=P, F=F, part=part, ex=ex, jaw=jaw, names=names)
def draw(h, x0mm, x1mm):
    P, F, part, ex = h['P'], h['F'], h['part'], h['ex']; num = ex['partNumbers']; n = len(P)
    behind = np.zeros(n, bool); behind[np.array(ex.get('skinBehindTheLips', []), int)] = True
    a = P @ ACROSS; u = P @ UP; z = P @ D
    lips = np.nonzero(behind & (a > x0mm / 1000) & (a < x1mm / 1000))[0]
    y0 = u[lips].min() - 0.004; y1 = u[lips].max() + 0.004; x0 = x0mm / 1000; x1 = x1mm / 1000
    w = int((x1 - x0) / CELL); hh = int((y1 - y0) / CELL)
    X = (a - x0) / CELL; Y = (y1 - u) / CELL
    depth = np.full((hh, w), -1e9); kind = np.zeros((hh, w), np.uint8); tri = np.full((hh, w), -1, np.int64)
    tx0 = X[F].min(1); tx1 = X[F].max(1); ty0 = Y[F].min(1); ty1 = Y[F].max(1)
    for t in np.nonzero((tx1 >= 0) & (tx0 <= w - 1) & (ty1 >= 0) & (ty0 <= hh - 1))[0]:
        i, j, k = F[t]; p = part[i]
        kd = (2 if (behind[i] or behind[j] or behind[k]) else 1) if p == num['skin'] else 3 if p == num['teeth_upper'] else 4 if p == num['teeth_lower'] else 5 if p == num['gums'] else 6 if p == num['tongue'] else 7 if p == num['mouth_interior'] else 8
        cx0 = max(int(np.floor(tx0[t])), 0); cx1 = min(int(np.ceil(tx1[t])), w - 1); cy0 = max(int(np.floor(ty0[t])), 0); cy1 = min(int(np.ceil(ty1[t])), hh - 1)
        if cx0 > cx1 or cy0 > cy1: continue
        den = (Y[j] - Y[k]) * (X[i] - X[k]) + (X[k] - X[j]) * (Y[i] - Y[k])
        if abs(den) < 1e-12: continue
        gx, gy = np.meshgrid(np.arange(cx0, cx1 + 1) + 0.5, np.arange(cy0, cy1 + 1) + 0.5)
        la = ((Y[j] - Y[k]) * (gx - X[k]) + (X[k] - X[j]) * (gy - Y[k])) / den; lb = ((Y[k] - Y[i]) * (gx - X[k]) + (X[i] - X[k]) * (gy - Y[k])) / den; lc = 1 - la - lb
        zz = la * z[i] + lb * z[j] + lc * z[k]; sub = (slice(cy0, cy1 + 1), slice(cx0, cx1 + 1))
        ok = (la >= 0) & (lb >= 0) & (lc >= 0) & (zz > depth[sub])
        depth[sub][ok] = zz[ok]; kind[sub][ok] = kd; tri[sub][ok] = t
    return dict(kind=kind, tri=tri, depth=depth, x0=x0, y1=y1, w=w, h=hh)
def say(name, h, x0mm, x1mm, other=None):
    r = draw(h, x0mm, x1mm); k = r['kind']; t3 = k == 3
    cols = np.nonzero(t3.any(0))[0]
    print(f"{name}: box {x0mm} to {x1mm} mm across, {r['w']} by {r['h']} cells: the upper teeth {int(t3.sum())} cells, lower teeth {int((k==4).sum())}, gums {int((k==5).sum())}, tongue {int((k==6).sum())}, lining {int((k==7).sum())}, nothing {int((k==0).sum())}", end='')
    if not len(cols): print(); return r, set(), set()
    print(f"; in {len(cols)} columns from {(r['x0']+cols[0]*CELL)*1000:.2f} to {(r['x0']+(cols[-1]+1)*CELL)*1000:.2f} mm across, the tallest {t3.sum(0).max()*CELL*1000:.2f} mm")
    over, under = {}, {}
    for c in cols:
        rows = np.nonzero(t3[:, c])[0]
        if rows[0] > 0: over[c] = (k[rows[0] - 1, c], r['tri'][rows[0] - 1, c])
        if rows[-1] + 1 < r['h']: under[c] = (k[rows[-1] + 1, c], r['tri'][rows[-1] + 1, c])
    NAMES = ['nothing', 'the showing skin', 'the skin behind the lips', 'the upper teeth', 'the lower teeth', 'the gums', 'the tongue', 'the lining', 'another part']
    from collections import Counter
    print('   what stands just over the teeth cells, by column:', dict(Counter(NAMES[v[0]] for v in over.values())), '; just under:', dict(Counter(NAMES[v[0]] for v in under.values())))
    F = h['F']; P = h['P']; jaw = h['jaw']
    po = set(int(i) for v in over.values() if v[0] in (1, 2) for i in F[v[1]]); pu = set(int(i) for v in under.values() if v[0] in (1, 2) for i in F[v[1]])
    for nm, s in (('over', po), ('under', pu)):
        print(f"   skin points of the triangles just {nm} them: {len(s)}:")
        for i in sorted(s):
            line = f"      row {i}: place (x {P[i,0]*1000:+.2f}, y {P[i,1]*1000:+.2f}, z {P[i,2]*1000:+.2f}) mm; across {P[i]@ACROSS*1000:.2f}, up {P[i]@UP*1000:.2f}; jawOpen's move {np.linalg.norm(jaw[i])*1000:.2f} mm (y {jaw[i,1]*1000:+.2f})"
            if other is not None: line += f"; its rest place differs from the other file's by {np.linalg.norm(P[i]-other['P'][i])*1000:.4f} mm, jawOpen's move by {np.linalg.norm(jaw[i]-other['jaw'][i])*1000:.4f} mm"
            print(line)
    cells = set((int(y), int(x)) for y, x in zip(*np.nonzero(t3)))
    return r, cells, (po | pu)
A = load(sys.argv[1]); B = load(sys.argv[2]) if len(sys.argv) > 2 else None
x0, x1 = (float(sys.argv[3]), float(sys.argv[4])) if len(sys.argv) > 4 else (9.0, 17.0)
ra, ca, pa = say('FIRST FILE ' + sys.argv[1], A, x0, x1, B)
if B is not None:
    rb, cb, pb = say('SECOND FILE ' + sys.argv[2], B, x0, x1, A)
    moved = np.nonzero(np.linalg.norm(A['P'] - B['P'], axis=1) > 1e-9)[0]
    print('rows whose rest place differs between the two files:', len(moved), [int(i) for i in moved])
    if ra['kind'].shape == rb['kind'].shape:
        # same box only if the lips' points give the same y1: say so
        print('the two boxes: y1', round(ra['y1']*1000, 3), round(rb['y1']*1000, 3), 'mm; teeth cells of the second file that are teeth cells of the first, cell for cell (by place):', len({(round((rb['y1'] - (y + .5) * CELL) * 1e5), x) for y, x in cb} & {(round((ra['y1'] - (y + .5) * CELL) * 1e5), x) for y, x in ca}), 'of', len(cb))
    else:
        ya = {(round((ra['y1'] - (y + .5) * CELL) * 1e5), x) for y, x in ca}; yb = {(round((rb['y1'] - (y + .5) * CELL) * 1e5), x) for y, x in cb}
        print('boxes differ in height; by place (0.01 mm):', len(ya & yb), 'of', len(cb))
    print('border points of the second file that are among the rows moved:', sorted(pb & set(int(i) for i in moved)), '; not among them:', sorted(pb - set(int(i) for i in moved)))
