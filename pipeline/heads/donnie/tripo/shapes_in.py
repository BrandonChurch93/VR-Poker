"""shapes_in.py: a head file's shape moves taken from another file of the same points, nothing else touched (system python: numpy).

    python3 shapes_in.py --glb LANDED.glb --shapes FIT.glb --out OUT.glb [--mesh head] [--report x.json]

LANDED is a tier as it stands in this folder (its pictures, its balls, its hair laid in); FIT is fit.py's file for the same tier. Asked first, or it
stops: the two 'head' draws have the same number of points, the same rest places to the bit, the same triangles and the same shape names in the same
order. Then each shape's moves in LANDED (a sparse list: which points, how far) are replaced by FIT's, with FIT's least and most. Every other byte
range of the file is carried as it is and the file is packed again. For a change of fit.py that moves no rest point and no place in the net, so that
no picture has to be baked again.
"""
import argparse, hashlib, json, os, struct, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--shapes', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--mesh', default='head'); ap.add_argument('--report')
a = ap.parse_args()
Jc, Bc = glbio.load(a.glb); Jf, Bf = glbio.load(a.shapes); Bc = bytes(Bc); Bf = bytes(Bf)
def prim(J):
    for n in J['nodes']:
        if n.get('name') == a.mesh and 'mesh' in n: me = J['meshes'][n['mesh']]; return me, me['primitives'][0]
    sys.exit('no draw named ' + a.mesh)
mc, pc = prim(Jc); mf, pf = prim(Jf)
c = glbio.read_mesh(Jc, Bc, a.mesh); f = glbio.read_mesh(Jf, Bf, a.mesh)
if len(c['P']) != len(f['P']) or not np.array_equal(c['P'], f['P']): sys.exit('the rest points are not the same')
if not np.array_equal(np.asarray(c['T']), np.asarray(f['T'])): sys.exit('the triangles are not the same')
if c['names'] != f['names']: sys.exit('the shape names are not the same')
def view(J, B, i):
    v = J['bufferViews'][i]; o = v.get('byteOffset', 0); return B[o:o + v['byteLength']]
blobs = [view(Jc, Bc, i) for i in range(len(Jc['bufferViews']))]
used = {}
for i, ac in enumerate(Jc['accessors']):
    for b in ([ac['bufferView']] if 'bufferView' in ac else []) + ([ac['sparse']['indices']['bufferView'], ac['sparse']['values']['bufferView']] if 'sparse' in ac else []): used.setdefault(b, []).append(i)
changed = []
for k, (tc, tf) in enumerate(zip(pc['targets'], pf['targets'])):
    if list(tc.keys()) != ['POSITION'] or list(tf.keys()) != ['POSITION']: sys.exit('a shape carries more than moves')
    ac = Jc['accessors'][tc['POSITION']]; af = Jf['accessors'][tf['POSITION']]
    if 'sparse' not in ac or 'sparse' not in af or 'bufferView' in ac or 'bufferView' in af: sys.exit('a shape is not a sparse list')
    for which in ('indices', 'values'):
        sc = ac['sparse'][which]; sf = af['sparse'][which]
        if sc.get('byteOffset', 0) or sf.get('byteOffset', 0) or used[sc['bufferView']] != [tc['POSITION']]: sys.exit('a shape shares its bytes')
        new = view(Jf, Bf, sf['bufferView'])
        if new != blobs[sc['bufferView']] and c['names'][k] not in changed: changed.append(c['names'][k])
        blobs[sc['bufferView']] = new
        if which == 'indices': sc['componentType'] = sf['componentType']
    ac['sparse']['count'] = af['sparse']['count']; ac['min'] = af['min']; ac['max'] = af['max']
out = bytearray()
for i, v in enumerate(Jc['bufferViews']):
    while len(out) % 4: out.append(0)
    v['byteOffset'] = len(out); v['byteLength'] = len(blobs[i]); out += blobs[i]
while len(out) % 4: out.append(0)
Jc['buffers'][0]['byteLength'] = len(out)
glbio.save(a.out, Jc, bytes(out))
J2, B2 = glbio.load(a.out); r = glbio.read_mesh(J2, B2, a.mesh)
if not np.array_equal(np.asarray(r['S']), np.asarray(f['S'])) or not np.array_equal(r['P'], c['P']): sys.exit('read back: the moves are not the ones asked for')
rep = dict(tool='shapes_in.py', mesh=a.mesh, points=len(c['P']), shapes=len(c['names']), shapesWhoseBytesChanged=len(changed), names=changed,
           mostAnyMoveChangedMm=round(float(np.abs(np.asarray(c['S']) - np.asarray(f['S'])).max() * 1000), 2),
           pointsWithAMoveChanged=int((np.abs(np.asarray(c['S']) - np.asarray(f['S'])).max(axis=(0, 2)) > 0).sum()),
           bytesBefore=os.path.getsize(a.glb), bytesAfter=os.path.getsize(a.out), sha256=hashlib.sha256(open(a.out, 'rb').read()).hexdigest())
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
