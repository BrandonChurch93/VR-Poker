# mkid2.py (the same cut, lit by MESH and wall, not by quarter): rib outer (0,1,0) inner (0,1,1) top (1,1,0); jacket body outer (0,0,1) inner (1,0,0) top (1,0,1)
# mkid.py <tier> <out glb> : a copy of Donnie's body file in which the collar's triangles (middle y over 1.09 m, |x| under 0.14 m)
# of the jacket's body and rib (film) or of the one painted body (rough) are drawn in 12 flat lights of their own:
# by wall (inner: its normal toward the neck's axis; outer: away; top: neither) and by quarter (back/front, his left/right).
import sys, json, struct, numpy as np
sys.path.insert(0, '/tmp/gen/wr/collar')
from glb import load, acc
tier, out = sys.argv[1], sys.argv[2]
src = f'/tmp/gen/h19t/public/assets/men/donnie-body.{tier}.glb'
j, b = load(src); b = bytearray(b[:j['buffers'][0]['byteLength']])
AX = np.array([0.0, -0.026])  # the ring's middle: x 0, z the middle of the rib's -0.103..0.051
COLM = {'donnie_jacket_rib': {'O':(0,1,0), 'I':(0,1,1), 'T':(1,1,0)}, 'donnie_jacket_body': {'O':(0,0,1), 'I':(1,0,0), 'T':(1,0,1)}, 'donnie_body': {'O':(0,1,0), 'I':(0,1,1), 'T':(1,1,0)}}
names = ['donnie_jacket_body', 'donnie_jacket_rib'] if tier == 'film' else ['donnie_body']
count = {}
for m in j['meshes']:
    if m.get('name') not in names: continue
    p = m['primitives'][0]; P = acc(j, b, p['attributes']['POSITION']); I = acc(j, b, p['indices']).astype(np.int64).reshape(-1, 3)
    c = P[I].mean(axis=1); n = np.cross(P[I[:,1]] - P[I[:,0]], P[I[:,2]] - P[I[:,0]]); ln = np.linalg.norm(n, axis=1); ln[ln == 0] = 1; n /= ln[:,None]
    rad = c[:, [0, 2]] - AX; rl = np.linalg.norm(rad, axis=1); rl[rl == 0] = 1; rad /= rl[:, None]
    d = n[:,0]*rad[:,0] + n[:,2]*rad[:,1]
    wall = np.where(d > 0.3, 'O', np.where(d < -0.3, 'I', 'T'))
    quarter = np.char.add(np.where(c[:,2] < AX[1], 'B', 'F'), np.where(c[:,0] > 0, 'L', 'R'))
    sel = (c[:,1] > 1.09) & (np.abs(c[:,0]) < 0.14)
    base = j['materials'][p['material']]
    def addidx(tris):
        while len(b) % 4: b.append(0)
        off = len(b); b.extend(tris.astype('<u4').tobytes())
        j['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': tris.size * 4, 'target': 34963})
        j['accessors'].append({'bufferView': len(j['bufferViews']) - 1, 'componentType': 5125, 'count': int(tris.size), 'type': 'SCALAR'})
        return len(j['accessors']) - 1
    prims = [dict(p, indices=addidx(I[~sel]))]
    k = 0
    for w, col in COLM[m['name']].items():
        t = I[sel & (wall == w)]
        count[(m['name'], w)] = len(t)
        if not len(t): continue
        k += 1
        j['materials'].append({'name': f"{base['name']}.{k:03d}", 'doubleSided': base.get('doubleSided', False), 'emissiveFactor': list(col),
                               'pbrMetallicRoughness': {'baseColorFactor': [0, 0, 0, 1], 'metallicFactor': 0, 'roughnessFactor': 1}})
        prims.append(dict(p, indices=addidx(t), material=len(j['materials']) - 1))
    m['primitives'] = prims
j['buffers'][0]['byteLength'] = len(b)
js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
while len(b) % 4: b.append(0)
with open(out + '.tmp', 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(b))); f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
    f.write(struct.pack('<II', len(b), 0x004E4942)); f.write(bytes(b))
import os; os.replace(out + '.tmp', out)
for k2, v in count.items(): print(tier, *k2, v, 'triangles')
