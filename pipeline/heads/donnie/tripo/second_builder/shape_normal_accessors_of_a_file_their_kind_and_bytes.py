#!/usr/bin/env python3
"""shape_normal_accessors_of_a_file_their_kind_and_bytes.py: B6551 (4), a READER by file, no make.

    python3 -B shape_normal_accessors_of_a_file_their_kind_and_bytes.py --glb HEAD.glb --out r.json

Reads the glb's JSON words alone (no point is read). For every draw that has targets: how many targets carry a NORMAL and a
POSITION, and for each of the two, by kind (component type, normalized or not, sparse or whole): how many accessors, how many
rows (a sparse accessor's own count, a whole accessor's count) and the bytes by my sum: a whole row is its parts times the part's
bytes; a sparse row is that plus its index's bytes. The file's extensionsUsed and extensionsRequired are written as they stand.
It changes nothing, judges nothing and calls nothing MET."""
import argparse, hashlib, json, os, struct
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
raw = open(a.glb, 'rb').read()
assert raw[:4] == b'glTF'; n, kind = struct.unpack('<II', raw[12:20]); assert kind == 0x4E4F534A
J = json.loads(raw[20:20 + n])
SIZE = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}; PARTS = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def one(i):
    A = J['accessors'][i]; row = PARTS[A['type']] * SIZE[A['componentType']]
    if 'sparse' in A:
        s = A['sparse']; return ('sparse', A['componentType'], bool(A.get('normalized')), s['indices']['componentType'], 'bufferView' in A), s['count'], s['count'] * (row + SIZE[s['indices']['componentType']])
    return ('whole', A['componentType'], bool(A.get('normalized')), None, True), A['count'], A['count'] * row
out = {'tool': os.path.basename(__file__), 'file': os.path.basename(a.glb), 'sha256': hashlib.sha256(raw).hexdigest(), 'bytes': len(raw),
       'extensionsUsed': J.get('extensionsUsed', []), 'extensionsRequired': J.get('extensionsRequired', []), 'draws': []}
for m in J['meshes']:
    for k, p in enumerate(m['primitives']):
        t = p.get('targets', [])
        if not t: continue
        d = {'mesh': m.get('name'), 'primitive': k, 'targets': len(t), 'restPoints': J['accessors'][p['attributes']['POSITION']]['count']}
        for what in ('NORMAL', 'POSITION'):
            kinds = {}
            for x in t:
                if what in x:
                    kd, rows, by = one(x[what]); key = f"{kd[0]}, component {kd[1]}{', normalized' if kd[2] else ''}{', index ' + str(kd[3]) if kd[3] else ''}{'' if kd[4] else ', no bufferView'}"
                    e = kinds.setdefault(key, {'accessors': 0, 'rows': 0, 'bytesByMySum': 0}); e['accessors'] += 1; e['rows'] += rows; e['bytesByMySum'] += by
            d[what] = {'targetsThatCarryIt': sum(what in x for x in t), 'byKind': kinds, 'rows': sum(e['rows'] for e in kinds.values()), 'bytesByMySum': sum(e['bytesByMySum'] for e in kinds.values())}
        out['draws'].append(d)
        print(out['sha256'][:8], d['mesh'], k, 'targets', d['targets'], 'rest points', d['restPoints'], '| NORMAL', d['NORMAL']['targetsThatCarryIt'], d['NORMAL']['byKind'], '| POSITION', d['POSITION']['targetsThatCarryIt'], d['POSITION']['byKind'])
print('extensionsUsed', out['extensionsUsed'], 'extensionsRequired', out['extensionsRequired'])
json.dump(out, open(a.out, 'w'), indent=1); print('wrote', a.out)
