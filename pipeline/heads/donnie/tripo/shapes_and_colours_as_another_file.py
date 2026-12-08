#!/usr/bin/env python3
"""shapes_and_colours_as_another_file.py: a TRIAL on a COPY (B3185 (2)): the named shapes of the draw `head`, and with --colours the
points' colours of that draw, are written as ANOTHER file of the same tier holds them (the same points and rows, read and asserted).

    python3 -B shapes_and_colours_as_another_file.py --glb IN.glb --as OTHER.glb --shapes cheekSquintLeft,cheekSquintRight [--colours] --out /tmp/OUT.glb [--report r.json]

Every other shape, every place at rest, normal, row, picture and draw is IN's (read back and asserted). It judges nothing."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--as', dest='other', required=True); ap.add_argument('--shapes', required=True); ap.add_argument('--colours', action='store_true'); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
assert a.out.startswith('/tmp/') and '/references/' not in os.path.abspath(a.glb) + os.path.abspath(a.other)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); want = a.shapes.split(',')
J, B = glbio.load(a.glb); B = bytearray(B); m = glbio.read_mesh(J, B, 'head'); Jo, Bo = glbio.load(a.other); o = glbio.read_mesh(Jo, Bo, 'head'); names = list(m['names']); mi, pr = glbio.mesh(J, B, 'head')
assert names == list(o['names']) and np.array_equal(m['P'], o['P']) and np.array_equal(m['T'], o['T']), 'the two files do not hold the same points, rows and shapes\' names'
blobs = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in J['bufferViews']]; used = {}
for x, ac in enumerate(J['accessors']):
    for b in ([ac['bufferView']] if 'bufferView' in ac else []) + ([ac['sparse']['indices']['bufferView'], ac['sparse']['values']['bufferView']] if 'sparse' in ac else []): used.setdefault(b, []).append(x)
n = len(m['P']); said = {}
for name in want:
    k = names.index(name); t = pr['targets'][k]; ac = J['accessors'][t['POSITION']]; d = o['S'][k].astype(np.float32); was = m['S'][k]
    assert 'sparse' in ac and 'bufferView' not in ac, 'a shape is not a sparse list'
    for which in ('indices', 'values'): assert not ac['sparse'][which].get('byteOffset', 0) and used[ac['sparse'][which]['bufferView']] == [t['POSITION']], 'a shape shares its bytes'
    idx = np.nonzero(np.abs(d).max(1) > 1e-9)[0]; ct = 5123 if n < 65536 else 5125
    blobs[ac['sparse']['indices']['bufferView']] = idx.astype('<u2' if ct == 5123 else '<u4').tobytes(); ac['sparse']['indices']['componentType'] = ct
    blobs[ac['sparse']['values']['bufferView']] = d[idx].astype('<f4').tobytes(); ac['sparse']['count'] = int(len(idx)); ac['min'] = d.min(0).tolist(); ac['max'] = d.max(0).tolist()
    df = np.abs(was - o['S'][k]).max(1) * 1000; said[name] = dict(pointsWhoseMoveDiffered=int((df > 1e-4).sum()), mostMm=round(float(df.max()), 2))
cs = []
if a.colours:
    ca = pr['attributes']['COLOR_0']; assert J['accessors'][ca]['componentType'] == Jo['accessors'][glbio.mesh(Jo, Bo, 'head')[1]['attributes']['COLOR_0']]['componentType'] and used[J['accessors'][ca]['bufferView']] == [ca]
    c0 = glbio.acc(J, B, ca); c1 = glbio.acc(Jo, Bo, glbio.mesh(Jo, Bo, 'head')[1]['attributes']['COLOR_0']); cs = [int(v) for v in np.nonzero((c0 != c1).any(1))[0]]; blobs[J['accessors'][ca]['bufferView']] = c1.tobytes()
out = bytearray()
for x, v in enumerate(J['bufferViews']):
    while len(out) % 4: out.append(0)
    v['byteOffset'] = len(out); v['byteLength'] = len(blobs[x]); out += blobs[x]
J['buffers'][0]['byteLength'] = len(out) + (-len(out)) % 4; glbio.save(a.out, J, bytes(out))
J2, B2 = glbio.load(a.out); r = glbio.read_mesh(J2, B2, 'head'); same = 0
for k, name in enumerate(names):
    if name in want: assert np.array_equal(r['S'][k], o['S'][k]), name
    else: assert np.array_equal(r['S'][k], m['S'][k]), name
assert np.array_equal(r['P'], m['P']) and np.array_equal(r['T'], m['T']) and np.array_equal(r['N'], m['N']) and np.array_equal(r['UV'], m['UV']) and np.array_equal(r['C'], o['C'] if a.colours else m['C'])
for mm_, m2 in zip(J['meshes'], J2['meshes']):
    if mm_['name'] == 'head': continue
    for p_, p2 in zip(mm_['primitives'], m2['primitives']):
        for i, i2 in zip(list(p_['attributes'].values()) + [p_['indices']] + [q for t in p_.get('targets', []) for q in t.values()], list(p2['attributes'].values()) + [p2['indices']] + [q for t in p2.get('targets', []) for q in t.values()]):
            assert np.array_equal(glbio.acc(glbio.load(a.glb)[0], B, i), glbio.acc(J2, B2, i2)); same += 1
rep = dict(tool='pipeline/heads/donnie/tripo/shapes_and_colours_as_another_file.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), asTheFile=dict(file=os.path.basename(a.other), sha256=sha(a.other), bytes=os.path.getsize(a.other)),
           shapes=said, coloursTaken=bool(a.colours), pointsWhoseColourDiffered=cs, everyOtherShapeAsRead=True, pointsAtRestMoved=0, normalsChanged=0, otherDrawsArraysReadTheSame=same, wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: rep[k] for k in ('shapes', 'pointsWhoseColourDiffered', 'wrote')}))
