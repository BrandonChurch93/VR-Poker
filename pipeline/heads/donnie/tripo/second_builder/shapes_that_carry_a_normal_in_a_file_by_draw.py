#!/usr/bin/env python3
"""shapes_that_carry_a_normal_in_a_file_by_draw.py: a READER of one head file's own list of contents. It changes nothing.

    python3 -B second_builder/shapes_that_carry_a_normal_in_a_file_by_draw.py --glb FILE.glb [--out r.json]

A READ OF A FILE'S LIST: it calls nothing MET, draws nothing and reads no point's number.
For each draw (each primitive of each mesh, by the mesh's name): how many shapes (morph targets) it lists, and how many of
them list a POSITION, a NORMAL, a TANGENT; and whether the draw lists a NORMAL of its own at rest.
It does NOT say whether a listed NORMAL is right, nor what the page shades with. The file's sha256 and bytes are written."""
import argparse, hashlib, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out'); a = ap.parse_args()
J, B = glbio.load(a.glb)
raw = open(a.glb, 'rb').read()
out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__),
       'firstLine': "A READ OF A FILE'S LIST: it calls nothing MET. Which shapes list a NORMAL; not whether one is right.",
       'file': {'file': os.path.basename(a.glb), 'sha256': hashlib.sha256(raw).hexdigest(), 'bytes': len(raw)}, 'draws': []}
tot = dict(shapes=0, position=0, normal=0, tangent=0)
for m in J.get('meshes', []):
    for k, p in enumerate(m.get('primitives', [])):
        t = p.get('targets', [])
        r = {'mesh': m.get('name'), 'primitive': k, 'restListsANormal': 'NORMAL' in p.get('attributes', {}), 'shapes': len(t),
             'shapesThatListAPosition': sum('POSITION' in x for x in t), 'shapesThatListANormal': sum('NORMAL' in x for x in t),
             'shapesThatListATangent': sum('TANGENT' in x for x in t)}
        out['draws'].append(r)
        tot['shapes'] += r['shapes']; tot['position'] += r['shapesThatListAPosition']; tot['normal'] += r['shapesThatListANormal']; tot['tangent'] += r['shapesThatListATangent']
out['inAllDraws'] = tot
print(json.dumps(out, indent=1))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
