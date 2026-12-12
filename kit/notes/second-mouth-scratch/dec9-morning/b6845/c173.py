#!/usr/bin/env python3
# c173.py <print limit> <film glb> [<film glb> ...]  -- by file: for each film's node "head", how many of its shapes carry
# a NORMAL step at all, how many of those hold a step that is not 0, and their names. It answers whether the BASE film's
# shapes turn the normal too (c125 and c156 took the base's stored normal). Writes nothing. Meets nothing.
import sys, json, struct, hashlib
import numpy as np
lim = int(sys.argv[1]); L = []
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
for f in sys.argv[2:]:
    raw = open(f, 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); BIN = raw[20 + jl + 8:]
    def acc(k):
        a = J['accessors'][k]; n = NC[a['type']]; dt = np.dtype(CT[a['componentType']])
        if 'bufferView' not in a:  # no bytes of its own: all 0, plus the sparse rows if the file names any
            out = np.zeros((a['count'], n), dtype=dt); sp = a.get('sparse')
            if sp:
                vi = J['bufferViews'][sp['indices']['bufferView']]; ix = np.frombuffer(BIN, np.dtype(CT[sp['indices']['componentType']]), sp['count'], vi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0))
                vv = J['bufferViews'][sp['values']['bufferView']]; out[ix] = np.frombuffer(BIN, dt, sp['count'] * n, vv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(sp['count'], n)
            return out
        v = J['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 0)
        if st and st != dt.itemsize * n: return np.stack([np.frombuffer(BIN, dt, n, o + i * st) for i in range(a['count'])])
        return np.frombuffer(BIN, dt, a['count'] * n, o).reshape(a['count'], n)
    nd = [q for q in J['nodes'] if q.get('name') == 'head' and 'mesh' in q]
    if not nd: L.append('%s: no node "head" with a mesh' % f); continue
    mesh = J['meshes'][nd[0]['mesh']]; pp = mesh['primitives'][0]; names = mesh.get('extras', {}).get('targetNames', []); T = pp.get('targets', [])
    withn = [k for k, t in enumerate(T) if 'NORMAL' in t]; non0 = []
    for k in withn:
        d = acc(T[k]['NORMAL']); r = int((np.abs(d).max(axis=1) > 0).sum())
        if r: non0.append((names[k] if k < len(names) else str(k), r, float(np.abs(d).max())))
    L.append('%s (sha256 %s): head, %d shapes; with a NORMAL step in the file %d; of them with a step not 0: %d; the stored NORMAL is in the file: %s' % (f, hashlib.sha256(raw).hexdigest()[:8], len(T), len(withn), len(non0), 'YES' if 'NORMAL' in pp['attributes'] else 'NO'))
    if non0: L.append('  the %d: %s' % (len(non0), '; '.join('%s %d rows, most %.3f' % q for q in non0[:14]) + (' ... %d more' % (len(non0) - 14) if len(non0) > 14 else '')))
L.append('far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
for s in L[:lim]: print(s[:330])
print('(%d lines left out of %d)' % (max(0, len(L) - lim), len(L)))
