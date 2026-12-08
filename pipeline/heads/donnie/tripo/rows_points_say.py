#!/usr/bin/env python3
"""rows_points_say.py: a READER. For named triangle rows of the head's draw in a head GLB it says each row's three points, each point's
place at rest in mm, its COLOR_0 (the number the page multiplies the skin's paint by), its normal, its place in the pictures (uv), and the
other points that stand at the same place at rest (its twins) with their COLOR_0 and uv. With --trace T.json (trace_box.py's) and --px
"x,y;x,y;.." it also says, for each of those px of the traced still: the still's colour there, the row the trace's rule finds in front,
how far that row faces the camera (1 is full on, 0 is edge on), and the rows behind it.

    python3 rows_points_say.py --glb HEAD.glb --rows 3902,3903 [--trace T.json --px "871,538;871,539"] [--out r.json]

It changes nothing and judges nothing. numpy only.
"""
import argparse, hashlib, json, struct
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--trace'); ap.add_argument('--px'); ap.add_argument('--out'); a = ap.parse_args()
b = open(a.glb, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); BIN = b[20 + n + 8:]
CT = {5120: 'i1', 5121: 'u1', 5122: 'i2', 5123: 'u2', 5125: 'u4', 5126: 'f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(i):
    c = J['accessors'][i]; v = J['bufferViews'][c['bufferView']]; o = v.get('byteOffset', 0) + c.get('byteOffset', 0); nc = NC[c['type']]; dt = np.dtype('<' + CT[c['componentType']])
    arr = np.ndarray((c['count'], nc), dt, BIN, o, (v.get('byteStride') or dt.itemsize * nc, dt.itemsize)); return arr.astype(float) / np.iinfo(dt).max if c.get('normalized') else arr.astype(float)
node = next(nd for nd in J['nodes'] if nd.get('name') == 'head' and 'mesh' in nd); p = J['meshes'][node['mesh']]['primitives'][0]; A = p['attributes']
P = acc(A['POSITION']); C = acc(A['COLOR_0']); N = acc(A['NORMAL']); U = acc(A['TEXCOORD_0']); I = acc(p['indices']).astype(int).reshape(-1, 3); mm = 1000.0 if np.abs(P).max() < 5 else 1.0
def point(i, twins=True):
    d = dict(point=int(i), atRestMm=[round(float(v) * mm, 2) for v in P[i]], colour0=[round(float(v), 3) for v in C[i][:3]], normal=[round(float(v), 2) for v in N[i]], uv=[round(float(v), 4) for v in U[i]])
    if twins: d['twinsAtTheSamePlace'] = [dict(point=int(j), colour0=[round(float(v), 3) for v in C[j][:3]], uv=[round(float(v), 4) for v in U[j]]) for j in np.nonzero(np.abs(P - P[i]).max(1) < 1e-7)[0] if j != i]
    return d
doc = dict(tool='pipeline/heads/donnie/tripo/rows_points_say.py', head=dict(file=a.glb.split('/')[-1], sha256=hashlib.sha256(b).hexdigest(), points=len(P), rows=len(I)), rows={str(r): [point(i) for i in I[r]] for r in [int(v) for v in a.rows.split(',')]})
if a.trace:
    T = json.load(open(a.trace)); g = {tuple(q['at']): q for q in T['px']}; lum = lambda c: round(0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], 1)
    doc['trace'] = dict(still=T['still'], head=T['head'], camera=T['camera'], shapesLaid=T.get('shapesLaid')); doc['px'] = []
    for s in a.px.split(';'):
        q = g[tuple(int(v) for v in s.split(','))]; t = q['drawnByThatRule']
        doc['px'].append(dict(at=q['at'], colour=q['colour'], lum=lum(q['colour']), inFront=dict(draw=t['draw'], row=t['triangleRow'], faces=t['faces'], facesTheCamera=t.get('facesTheCamera'), paintThere=t.get('coloursOfTheHeadsOwnPictureThere')) if t else None,
                             behind=[dict(draw=x['draw'], row=x['triangleRow'], faces=x['faces'], mmBehind=round(x['mmBehindTheNearest'], 1)) for x in q['behindIt'][:3]]))
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
for r, v in doc['rows'].items(): print('row', r, [(q['point'], q['atRestMm'], q['colour0'], [(t['point'], t['colour0']) for t in q['twinsAtTheSamePlace']]) for q in v])
for q in doc.get('px', []): print(q['at'], q['colour'], q['inFront'] and (q['inFront']['row'], q['inFront']['facesTheCamera']), [(x['row'], x['faces'], x['mmBehind']) for x in q['behind']])
