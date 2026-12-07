#!/usr/bin/env python3
"""seams.py <head.glb baked at a face (bake.py)>: the open edges of the piece's hollow (part 5) and of the piece as a whole.
An edge is open when one triangle alone of the set holds it. Printed: open edges by points' rows, how many of them close
when points at the same place (within 1e-6 m) are counted as one, and for those that stay open the nearest other point
or edge of the hollow (a T-join: a point lying on another triangle's edge)."""
import sys, json, struct, numpy as np
from collections import Counter
def load(p):
    raw = open(p, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; pr = g['meshes'][head['mesh']]['primitives'][0]
    def acc(i):
        ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
        dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
        return np.frombuffer(raw, dt, ac['count'] * w, off).reshape(-1, w)
    return acc(pr['attributes']['POSITION']).astype(float), acc(pr['attributes']['_PART']).ravel().round().astype(int), acc(pr['indices']).reshape(-1, 3).astype(int)
P, part, F = load(sys.argv[1])
def open_edges(Fx, key):
    c = Counter()
    for t in Fx:
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            ka, kb = key(a), key(b)
            if ka != kb: c[(min(ka, kb), max(ka, kb))] += 1
    return [e for e, n in c.items() if n == 1], [e for e, n in c.items() if n > 2]
_, inv = np.unique(np.round(P / 1e-6).astype(np.int64), axis=0, return_inverse=True); inv = inv.ravel()
hol = (part[F] == 5).any(1); pc = (part[F] > 0).any(1)
for nm, sel in (('the hollow (a triangle with a point of part 5)', hol), ('the piece (a triangle with a point of part 1..5)', pc), ('the whole draw', np.ones(len(F), bool))):
    o1, m1 = open_edges(F[sel], lambda i: int(i)); o2, m2 = open_edges(F[sel], lambda i: int(inv[i]))
    print(f"SEAMS {nm}: {int(sel.sum())} triangles; open edges by rows {len(o1)}, by place {len(o2)}; edges held by three or more by place {len(m2)}")
# the hollow's open edges by place: where are they
o2, _ = open_edges(F[np.ones(len(F), bool)], lambda i: int(inv[i]))
rep = {}
for i in range(len(P)): rep.setdefault(int(inv[i]), i)
E_ = [(rep[a], rep[b]) for a, b in o2]
kinds = Counter()
for a, b in E_:
    kinds[(int(part[a]), int(part[b]))] += 1
print('open edges of the whole draw by place, by the parts of their two ends:', dict(sorted(kinds.items())))
if '--list' in sys.argv:
    for a, b in E_:
        if part[a] == 5 or part[b] == 5: print('  edge rows', a, b, 'parts', part[a], part[b], 'mm', np.round(P[a] * 1000, 1).tolist(), np.round(P[b] * 1000, 1).tolist(), 'length %.1f' % (np.linalg.norm(P[a] - P[b]) * 1000))
