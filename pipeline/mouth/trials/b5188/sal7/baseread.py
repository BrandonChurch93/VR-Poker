# (B5238 (2)) a read and no build: what each of Sal's head's commits holds in its two head files.
# usage: baseread.py <label> <glb> ...   prints sha256, bytes, rows, whether the mouth's piece (_PART 1..5) is in, the shapes named sal_*
import sys, json, struct, hashlib
import numpy as np
CT = {5120:('b',1),5121:('B',1),5122:('h',2),5123:('H',2),5125:('I',4),5126:('f',4)}
NC = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def read(p):
    b = open(p,'rb').read()
    n = struct.unpack_from('<I', b, 12)[0]
    j = json.loads(b[20:20+n])
    bin0 = b[20+n+8:]
    return b, j, bin0
def acc(j, bin0, i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
    t, sz = CT[a['componentType']]; nc = NC[a['type']]
    off = bv.get('byteOffset',0) + a.get('byteOffset',0)
    st = bv.get('byteStride', sz*nc)
    raw = np.frombuffer(bin0, dtype=np.uint8, count=st*(a['count']-1)+sz*nc, offset=off)
    idx = (np.arange(a['count'])[:,None]*st + np.arange(sz*nc)[None,:])
    return raw[idx].copy().view(np.dtype('<'+t)).reshape(a['count'], nc)
for k in range(1, len(sys.argv), 2):
    lab, p = sys.argv[k], sys.argv[k+1]
    b, j, bin0 = read(p)
    out = []
    for mi, m in enumerate(j['meshes']):
        for pr in m['primitives']:
            at = pr['attributes']
            if '_PART' not in at and not any(x.startswith('_') for x in at): continue
            rows = j['accessors'][at['POSITION']]['count']
            parts = {}
            if '_PART' in at:
                pa = acc(j, bin0, at['_PART'])[:,0]
                u, c = np.unique(np.rint(pa).astype(int), return_counts=True)
                parts = dict(zip(u.tolist(), c.tolist()))
            names = (m.get('extras') or {}).get('targetNames') or []
            out.append((m.get('name'), rows, parts, [x for x in names if x.startswith('sal_')], len(names)))
    print(lab, hashlib.sha256(b).hexdigest()[:12], f'{len(b):,} B')
    if not out:
        ms = [(m.get('name'), [j['accessors'][pr['attributes']['POSITION']]['count'] for pr in m['primitives']], sorted(set(a for pr in m['primitives'] for a in pr['attributes'] if a.startswith('_'))), len((m.get('extras') or {}).get('targetNames') or [])) for m in j['meshes']]
        print('   no _PART on any mesh;', ms)
    for o in out:
        print('   mesh', o[0], 'rows', o[1], '_PART rows', o[2], 'shapes', o[4], 'sal_*', o[3])
