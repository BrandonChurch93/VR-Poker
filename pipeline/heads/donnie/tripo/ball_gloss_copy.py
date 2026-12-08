"""ball_gloss_copy.py: a counting copy of a head file whose eyeballs' material carries another roughness; nothing else differs.
Never a head file: the copy goes to /tmp and is drawn only to part a cause.

    python3 ball_gloss_copy.py --glb donnie-head.rough.glb --out /tmp/rough_r1.glb --roughness 1.0
"""
import argparse, hashlib, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--roughness', type=float, required=True); a = ap.parse_args()
assert '/public/' not in os.path.abspath(a.out) and '/pipeline/' not in os.path.abspath(a.out), 'a counting copy goes outside the repo'
J, B = glbio.load(a.glb); mats = sorted({J['meshes'][n['mesh']]['primitives'][0]['material'] for n in J['nodes'] if n.get('name', '').startswith('eyeball')}); was = []
for i in mats:
    pm = J['materials'][i].setdefault('pbrMetallicRoughness', {}); was.append(pm.get('roughnessFactor', 1.0)); pm['roughnessFactor'] = a.roughness
glbio.save(a.out, J, B)
print(json.dumps({'read': os.path.basename(a.glb), 'readSha256': hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), 'eyeMaterials': mats, 'roughnessWas': was, 'roughnessIs': a.roughness, 'wrote': a.out, 'wroteSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest()}))
