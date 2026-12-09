#!/usr/bin/env python3
"""probe_skin_without_its_normal_map.py: a PROBE file for a PRINT, never a head file and never landed: a copy of a head file whose
skin material (the head draw's) names no normalTexture. Nothing else is written: every accessor, every image and every other
line of the json stand as they were (the normal map's image stays in the file, unused).

    python3 -B second_builder/probe_skin_without_its_normal_map.py --glb HEAD.glb --out /dev/shm/t/K.glb [--report r.json]

It is drawn beside the file it was made of, to say whether px of a still are drawn by the normal map. glbio.py (one folder up).
"""
import argparse, copy, hashlib, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); assert '/dev/shm/' in os.path.abspath(a.out) or os.path.abspath(a.out).startswith('/tmp/'), 'a probe file is written outside the tree'
J, B = glbio.load(a.glb); J0 = copy.deepcopy(J); mi, pr = glbio.mesh(J, B, 'head'); m = J['materials'][pr['material']]; had = m.pop('normalTexture', None); assert had is not None, 'the skin material names no normal map'
users = [x.get('name') for x in J['materials'] if 'normalTexture' in x]; glbio.save(a.out, J, B); J2, B2 = glbio.load(a.out); J0['materials'][pr['material']].pop('normalTexture'); same = sum(1 for k in J0 if k != 'buffers' and J0[k] == J2.get(k)); keys = sum(1 for k in J0 if k != 'buffers')
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/probe_skin_without_its_normal_map.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), landed=False, of=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), out=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)),
           skinMaterial=m.get('name'), normalTextureTakenOff=had, otherMaterialsThatNameANormalMap=users, jsonKeysEqualButThatLine='%d of %d' % (same, keys), bufferBytesEqual=bool(bytes(B) == bytes(B2)))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1, allow_nan=False)
print({k: rep[k] for k in ('skinMaterial', 'normalTextureTakenOff', 'otherMaterialsThatNameANormalMap', 'jsonKeysEqualButThatLine', 'bufferBytesEqual')}, rep['out']['sha256'][:8], rep['out']['bytes'])
