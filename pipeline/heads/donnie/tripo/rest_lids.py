"""rest_lids.py: a TRIAL copy of a head file whose named shapes move nothing, for telling a fault of the rest surface from a fault of a shape.

    python3 rest_lids.py --glb donnie-head.film.glb --out /tmp/TRIAL.glb [--starts eye] [--report R.json]

In every draw, each shape whose name starts with --starts (eye: the fourteen eye shapes) gets a move of 0 for every point (its accessor's
values are written as zeros, or its sparse entry's values are; nothing else is written: no point, normal, triangle, picture or material).
The page then sets the same weights and the lids stay at the file's rest while the balls turn as the page turns them. The copy is never a
head file of any commit, and no still of it is a proof of the look: no player sees that state.
"""
import argparse, json, os, sys, hashlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--starts', default='eye'); ap.add_argument('--report', default=''); a = ap.parse_args()
J, B = glbio.load(a.glb); rep = dict(tool='pipeline/heads/donnie/tripo/rest_lids.py', read=os.path.basename(a.glb), readSha256=sha(a.glb), starts=a.starts, draws={})
for m in J['meshes']:
    names = (m.get('extras') or {}).get('targetNames') or []
    for pr in m['primitives']:
        for i, t in enumerate(pr.get('targets') or []):
            if i < len(names) and names[i].startswith(a.starts):
                for k, ai in t.items():
                    ac = J['accessors'][ai]; n = glbio.NC[ac['type']]; dt = np.dtype(glbio.CT[ac['componentType']])
                    if 'sparse' in ac:
                        s = ac['sparse']; vv = J['bufferViews'][s['values']['bufferView']]; off = vv.get('byteOffset', 0) + s['values'].get('byteOffset', 0); B[off:off + s['count'] * n * dt.itemsize] = bytes(s['count'] * n * dt.itemsize)
                        assert 'bufferView' not in ac, 'a sparse shape over a base view is not handled'
                    else: glbio.put(J, B, ai, np.zeros((ac['count'], n), dt))
                    if 'min' in ac: ac['min'] = [0.0] * n; ac['max'] = [0.0] * n
                rep['draws'].setdefault(m['name'], []).append(names[i])
glbio.save(a.out, J, B); rep.update(wrote=a.out, sha256=sha(a.out), is_='a trial copy with those shapes moving nothing, never a head file')
print(json.dumps(rep))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
