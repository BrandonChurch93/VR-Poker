#!/usr/bin/env python3
# c112p.py <glb> <built report json>: a read at rest, no draw. For B6362 (3): where the three points of corner skin
# the head's builder names (1702, 1979, 1980) stand in the base film's file at rest, their part, how far from each
# corner of the lip line, and what 1 mm is in px of row 13's page by the rest width (an estimate, said as one).
# For B6362 (5), read only: the report's hollowGain, hollowFloor and oneLight as built, and the head's attributes and
# material names (two reads I first ran inline and unpushed; run here again from a pushed tool).
import json, struct, sys
import numpy as np

glb, rep = sys.argv[1], sys.argv[2]
f = open(glb, 'rb'); f.read(12)
n, _ = struct.unpack('<II', f.read(8)); J = json.loads(f.read(n))
n2, _ = struct.unpack('<II', f.read(8)); B = f.read(n2)
CT = {5126: ('f4', 4), 5123: ('u2', 2), 5125: ('u4', 4), 5121: ('u1', 1)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def acc(i):
    a = J['accessors'][i]; bv = J['bufferViews'][a['bufferView']]
    dt, sz = CT[a['componentType']]; nc = NC[a['type']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', sz * nc)
    raw = np.frombuffer(B, np.uint8, st * (a['count'] - 1) + sz * nc, off)
    if st == sz * nc:
        return raw.view(dt).reshape(a['count'], nc)
    out = np.zeros((a['count'], nc), dt)
    for k in range(a['count']):
        out[k] = np.frombuffer(raw[k * st:k * st + sz * nc].tobytes(), dt)
    return out


m = [m for m in J['meshes'] if m.get('name') == 'head'][0]; pr = m['primitives'][0]
P = acc(pr['attributes']['POSITION']).astype(float) * 1000.0
part = acc(pr['attributes']['_PART'])[:, 0].astype(int)
print('head attributes:', ', '.join(sorted(pr['attributes'])), '; material', J['materials'][pr['material']].get('name'),
      '; normal texture', 'yes' if 'normalTexture' in J['materials'][pr['material']] else 'no')
# the lip line: skin points sharing their rest place with a hollow point
key = {}
for i in np.where(part == 5)[0]:
    key[tuple(np.round(P[i], 3))] = 1
lip = [i for i in np.where(part == 0)[0] if tuple(np.round(P[i], 3)) in key]
lx = P[lip, 0]; cl = lip[int(np.argmin(lx))]; cr = lip[int(np.argmax(lx))]
w = float(lx.max() - lx.min())
print('lip line %d skin points; corners: point %d at x %.1f mm (left), point %d at x %.1f mm (right); rest width %.1f mm'
      % (len(lip), cl, P[cl, 0], cr, P[cr, 0], w))
print("row 13's page: mouth 157 px at the peak; by the rest width 1 px is %.2f mm (an estimate: the peak's width in mm "
      'is not read here)' % (w / 157.0))
for i in (1702, 1979, 1980):
    dl = float(np.linalg.norm(P[i] - P[cl])); dr = float(np.linalg.norm(P[i] - P[cr]))
    print('point %d: part %d; rest place %.1f, %.1f, %.1f mm; on the lip line %s; from the left corner %.1f mm, from the '
          'right corner %.1f mm' % (i, part[i], P[i, 0], P[i, 1], P[i, 2], 'yes' if i in lip else 'no', dl, dr))
for mm in (0.71, 0.12, 0.0):
    print('a step of %.2f mm is %.1f px of that page by the same estimate' % (mm, mm / (w / 157.0)))
R = json.load(open(rep))
for k in ('hollowGain', 'hollowFloor', 'oneLight', 'ledgeShade', 'hollowTint'):
    print('report', k + ':', json.dumps(R[k])[:260] if k in R else 'absent')
print('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with '
      'the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
