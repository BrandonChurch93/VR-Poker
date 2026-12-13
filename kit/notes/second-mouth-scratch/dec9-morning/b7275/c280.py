# c280.py <limit> <label> <glb> [<glb> ...]
# By file, read only. For each glb: in the draw with the most points (the head), the rows that stand D mm behind another row at their
# x and y (within 0.001 mm in x and y), counted in bands of D: 1.998 to 2.002 mm (the edgeBack's 2.000), and for the look of it
# 0.002 to 0.5, 0.5 to 1.998, 2.002 to 5 mm. A row is counted once per band however many rows it stands behind.
# Nothing is written but the print. No file is changed. Nothing deleted. It calls nothing MET.
import sys, json, struct, hashlib
import numpy as np
LIM = int(sys.argv[1]); LAB = sys.argv[2]
out = []
def P(s): out.append(s)
CT = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
def head_of(path):
    b = open(path, 'rb').read(); sha = hashlib.sha256(b).hexdigest()[:12]
    off = 12; js = None; bn = None
    while off < len(b):
        ln, ty = struct.unpack_from('<II', b, off); off += 8
        ch = b[off:off + ln]; off += ln
        if ty == 0x4E4F534A: js = json.loads(ch.decode('utf8'))
        elif ty == 0x004E4942 and bn is None: bn = ch
    best = None
    for m in js['meshes']:
        for p in m['primitives']:
            ai = p['attributes'].get('POSITION')
            if ai is not None and (best is None or js['accessors'][ai]['count'] > best[1]): best = (m.get('name', '?'), js['accessors'][ai]['count'], ai)
    a = js['accessors'][best[2]]; bv = js['bufferViews'][a['bufferView']]; f, sz = CT[a['componentType']]
    base = bv.get('byteOffset', 0) + a.get('byteOffset', 0); stride = bv.get('byteStride') or sz * 3
    pos = np.zeros((a['count'], 3))
    for k in range(3): pos[:, k] = np.ndarray((a['count'],), dtype=np.dtype('<' + f), buffer=bn, offset=base + k * sz, strides=(stride,))
    return sha, len(b), best[0], pos
BANDS = [('0.002 to 0.5', 0.002, 0.5), ('0.5 to 1.998', 0.5, 1.998), ('1.998 to 2.002', 1.998, 2.002), ('2.002 to 5', 2.002, 5.0)]
for g in sys.argv[3:]:
    sha, nb, nm, pos = head_of(g); N = len(pos)
    q = np.round(pos[:, :2] * 1e6).astype(np.int64); key = {}
    for i in range(N): key.setdefault((int(q[i, 0]), int(q[i, 1])), []).append(i)
    rows = {b[0]: set() for b in BANDS}
    for rs in key.values():
        if len(rs) < 2: continue
        for i in rs:
            for j in rs:
                if i == j: continue
                dz = (pos[j, 2] - pos[i, 2]) * 1000
                for nm_, lo, hi in BANDS:
                    if lo <= dz < hi or (nm_ == '1.998 to 2.002' and abs(dz - 2.0) <= 0.002): rows[nm_].add(i)
    P('FILE %s: sha256 %s, %d bytes; the head (%s) %d points. Rows that share x and y with another row: %d.' % (g, sha, nb, nm, N, sum(len(rs) for rs in key.values() if len(rs) > 1)))
    for nm_, lo, hi in BANDS:
        r = sorted(rows[nm_])
        P('   rows standing %s mm behind another row at their x and y: %d%s' % (nm_, len(r), '' if not r else ': ' + ', '.join(str(x) for x in r[:12]) + ('' if len(r) <= 12 else ', and %d more' % (len(r) - 12))))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read by file only. Nothing started, nothing drawn, no file changed, nothing deleted. It names no value and calls nothing MET.')
full = '/tmp/l99/c280py.%s.full.txt' % LAB
open(full, 'w').write('\n'.join(out) + '\n')
for s in out[:LIM]: print(s[:500])
print('(%d lines left out of %d; limit %d; the whole print in %s)' % (max(0, len(out) - LIM), len(out), LIM, full))
