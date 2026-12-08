#!/usr/bin/env python3
"""eyeprint.py <tier> <unfitted A> <fitted A> <unfitted B> <fitted B>: Sal's eyes between two head tips and their fitted pairs. No draw.
The eye boxes are read from fitted A's own shapes: the rest box of the head's points whose step in eyeBlinkLeft (eyeBlinkRight) is over a tenth of that
shape's greatest step, each side widened by 3 mm; the eyeball meshes are read whole beside them. A point of file Y is matched to file X's point at the same
index where the two heads hold the same count and the same rest places, else to X's nearest point at rest (of several within 1e-6 m the one whose steps are
nearest). Printed for each pair X -> Y: points in the boxes; points whose place differs by more than 0.01 mm at rest and at the blink's half (rest + 0.5 x
eyeBlinkLeft + 0.5 x eyeBlinkRight), the greatest move; NORMAL, COLOR_0, TEXCOORD_0 and _PART at the matched points; the normal's steps; the eyeballs'
bytes; the images and materials."""
import sys, json, struct, hashlib, numpy as np
from scipy.spatial import cKDTree
def read(src):
    raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4', 5120: 'i1', 5122: '<i2'}
    def acc(i):
        ac = g['accessors'][i]; dt = DT[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
        bv = g['bufferViews'][ac['bufferView']] if 'bufferView' in ac else None
        if bv is None: out = np.zeros((ac['count'], w))
        else:
            sz = np.dtype(dt).itemsize * w; st = bv.get('byteStride') or sz; o = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
            a = np.frombuffer(raw, 'u1', st * (ac['count'] - 1) + sz, o); idx = (np.arange(ac['count'])[:, None] * st + np.arange(sz)[None, :]); out = np.frombuffer(a[idx].tobytes(), dt).reshape(-1, w).astype(float)
            if ac.get('normalized'): out = out / {'u1': 255.0, '<u2': 65535.0, 'i1': 127.0, '<i2': 32767.0}[dt]
        if 'sparse' in ac:
            sp = ac['sparse']; ix = np.frombuffer(raw, DT[sp['indices']['componentType']], sp['count'], b0 + g['bufferViews'][sp['indices']['bufferView']].get('byteOffset', 0) + sp['indices'].get('byteOffset', 0))
            out[ix] = np.frombuffer(raw, dt, sp['count'] * w, b0 + g['bufferViews'][sp['values']['bufferView']].get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(-1, w)
        return out
    o = {'other': {}, 'nodes': {n.get('name'): {k: n.get(k) for k in ('translation', 'rotation', 'scale', 'matrix') if k in n} for n in g['nodes']}}
    for m in g['meshes']:
        tn = (m.get('extras') or {}).get('targetNames', [])
        for k, p in enumerate(m['primitives']):
            at = {a: acc(v) for a, v in p['attributes'].items()}; ix = acc(p['indices']).ravel().astype(int) if 'indices' in p else None
            if 'targets' in p and '_PART' in p['attributes']: o['head'] = (at, tn, [{a: acc(v) for a, v in t.items()} for t in p['targets']], ix)
            else: o['other'][f"{m.get('name')}#{k}"] = hashlib.sha256(b''.join(np.ascontiguousarray(at[a]).tobytes() for a in sorted(at)) + (ix.tobytes() if ix is not None else b'')).hexdigest()[:10]
    ims = []
    for im in g.get('images', []):
        bv = g['bufferViews'][im['bufferView']]; ims.append(hashlib.sha256(raw[b0 + bv.get('byteOffset', 0):b0 + bv.get('byteOffset', 0) + bv['byteLength']]).hexdigest()[:8])
    o['images'] = ims; o['mats'] = hashlib.sha256(json.dumps([g.get('materials'), g.get('textures'), g.get('samplers')], sort_keys=True).encode()).hexdigest()[:8]; o['w'] = (g['meshes'][[i for i, m in enumerate(g['meshes']) if any('_PART' in p['attributes'] for p in m['primitives'])][0]].get('weights'))
    return o
tier = sys.argv[1]; F = {k: read(p) for k, p in zip(('uA', 'fA', 'uB', 'fB'), sys.argv[2:6])}
at, tn, T, _ = F['fA']['head']; P = at['POSITION']; boxes = {}
for s in ('eyeBlinkLeft', 'eyeBlinkRight'):
    st = np.linalg.norm(T[tn.index(s)]['POSITION'], axis=1); q = P[st > 0.1 * st.max()]; boxes[s] = (q.min(0) - 0.003, q.max(0) + 0.003)
    print(f"{tier}: the box of {s}: x {boxes[s][0][0] * 1000:.1f} to {boxes[s][1][0] * 1000:.1f}, y {boxes[s][0][1] * 1000:.1f} to {boxes[s][1][1] * 1000:.1f}, z {boxes[s][0][2] * 1000:.1f} to {boxes[s][1][2] * 1000:.1f} mm ({(st > 0.1 * st.max()).sum()} points of fitted A move in it; the greatest step {st.max() * 1000:.2f} mm)")
def inbox(Q): return np.any([np.all((Q >= lo) & (Q <= hi), axis=1) for lo, hi in boxes.values()], axis=0)
def steps(o):
    at, tn, T, _ = o['head']; return {s: t for s, t in zip(tn, T)}
def pair(x, y):
    X, Y = F[x], F[y]; ax, tx, Tx, ix = X['head']; ay, ty, Ty, iy = Y['head']; sx, sy = steps(X), steps(Y); names = [s for s in ty if s in sx]
    sel = np.nonzero(inbox(ay['POSITION']))[0]; same = len(ax['POSITION']) == len(ay['POSITION']) and np.abs(ax['POSITION'] - ay['POSITION']).max() < 1e-3
    if same: j = sel.copy(); how = 'by index'
    else:
        tree = cKDTree(ax['POSITION']); d, j = tree.query(ay['POSITION'][sel]); SA = np.stack([sx[s]['POSITION'] for s in names], 1); SB = np.stack([sy[s]['POSITION'] for s in names], 1)
        for n, c in enumerate(tree.query_ball_point(ay['POSITION'][sel], 1e-6)):
            if len(c) > 1: j[n] = c[int(np.argmin([np.abs(SA[k] - SB[sel[n]]).sum() + np.abs(ax['NORMAL'][k] - ay['NORMAL'][sel[n]]).sum() + np.abs(ax['TEXCOORD_0'][k] - ay['TEXCOORD_0'][sel[n]]).sum() for k in c]))]
        how = 'by nearest place at rest'
    print(f"  {x} -> {y} ({tier}): head points {len(ax['POSITION'])} -> {len(ay['POSITION'])}; in the two eye boxes {len(sel)} of {y} (matched {how}); shapes {len(tx)} -> {len(ty)}" + (f" (only in {y}: {', '.join(s for s in ty if s not in sx)})" if len(names) < len(ty) else ''))
    d0 = np.linalg.norm(ay['POSITION'][sel] - ax['POSITION'][j], axis=1); hx = ax['POSITION'][j] + 0.5 * (sx['eyeBlinkLeft']['POSITION'][j] + sx['eyeBlinkRight']['POSITION'][j]); hy = ay['POSITION'][sel] + 0.5 * (sy['eyeBlinkLeft']['POSITION'][sel] + sy['eyeBlinkRight']['POSITION'][sel]); d1 = np.linalg.norm(hy - hx, axis=1)
    for nm, dd in (('at rest', d0), ("at the blink's half", d1)):
        m = dd > 1e-5; L = int((m & (ay['POSITION'][sel][:, 0] > 0)).sum()); print(f"    {nm}: points differing in place by more than 0.01 mm: {int(m.sum())} (x over 0: {L}, x under 0: {int(m.sum()) - L}); the greatest move {dd.max() * 1000:.3f} mm")
    ch = [(s, float(np.linalg.norm(sy[s]['POSITION'][sel] - sx[s]['POSITION'][j], axis=1).max()), int((np.linalg.norm(sy[s]['POSITION'][sel] - sx[s]['POSITION'][j], axis=1) > 1e-5).sum())) for s in names]; ch = [c for c in ch if c[2]]
    print(f"    shapes whose step differs by more than 0.01 mm at a point in the boxes: {len(ch)} of {len(names)}" + (': ' + ', '.join(f"{s} {n} points, {v * 1000:.2f} mm" for s, v, n in sorted(ch, key=lambda c: -c[1])[:14]) if ch else ''))
    for k in ('NORMAL', 'COLOR_0', 'TEXCOORD_0', '_PART'):
        df = np.abs(ay[k][sel] - ax[k][j]).max(axis=1); print(f"    {k}: points differing by more than 1e-5: {int((df > 1e-5).sum())}, greatest {df.max():.5f}")
    nx = [s for s in tx if 'NORMAL' in sx[s]]; ny = [s for s in ty if 'NORMAL' in sy[s]]; nz = [s for s in ny if np.abs(sy[s]['NORMAL']).max() > 1e-6]; nzb = [s for s in nz if np.abs(sy[s]['NORMAL'][sel]).max() > 1e-6]
    print(f"    shapes that carry a normal's step: {x} {len(nx)} of {len(tx)}, {y} {len(ny)} of {len(ty)}; of {y}'s, not all zero: {len(nz)} ({', '.join(nz) or 'none'}); not zero at a point in the boxes: {', '.join(f'{s} {int((np.abs(sy[s]['NORMAL'][sel]).max(axis=1) > 1e-6).sum())}' for s in nzb) or 'none'}")
    both = [s for s in nx if s in ny]
    if both: print('    ' + '; '.join(f"{s}: the normal's step differs at {int((np.abs(sy[s]['NORMAL'][sel] - sx[s]['NORMAL'][j]).max(axis=1) > 1e-5).sum())} points in the boxes" for s in both))
    print(f"    the other meshes' bytes (places, normals, paint, faces): " + ', '.join(f"{k} {'equal' if X['other'].get(k) == v else 'DIFFER'}" for k, v in Y['other'].items()))
    print(f"    images equal {sum(a == b for a, b in zip(X['images'], Y['images']))} of {len(Y['images'])}" + ('' if X['images'] == Y['images'] else f" (differ: places {[i for i, (a, b) in enumerate(zip(X['images'], Y['images'])) if a != b]}: {[a for a, b in zip(X['images'], Y['images']) if a != b]} -> {[b for a, b in zip(X['images'], Y['images']) if a != b]})") + f"; materials, textures and samplers {'equal' if X['mats'] == Y['mats'] else 'DIFFER'}; nodes only in {y}: {[n for n in Y['nodes'] if n not in X['nodes']]}; nodes' places {'equal' if all(X['nodes'].get(n) == v for n, v in Y['nodes'].items() if n in X['nodes']) else 'DIFFER'}; the mesh's rest weights {'equal' if X['w'] == Y['w'] else 'DIFFER'}")
print(f"(b) between the two fitted pairs, {tier}:"); pair('fA', 'fB'); print(f"(b') between the two head tips before any fit, {tier}:"); pair('uA', 'uB'); print(f"(c) each head tip against its fitted pair, {tier}:"); pair('uA', 'fA'); pair('uB', 'fB')
