#!/usr/bin/env python3
"""balls_one_sided.py: a TRIAL copy of a head file whose eye material (donnie_clay_eye) is one-sided, for reading only (B2072 (3)).

    python3 balls_one_sided.py --glb HEAD.glb --out /tmp/COPY.glb [--report r.json]

Only the material's doubleSided flag in the file's JSON is changed (true to false); no point, triangle, normal, colour, picture or shape.
The copy is written outside the repo; it is not a head file to land. The report says both sha256 and that the binary part is the same.
"""
import argparse, hashlib, json, os, struct
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report', default=''); a = ap.parse_args()
assert '/references/' not in os.path.abspath(a.glb) and '/VR-Poker/public/' not in os.path.abspath(a.out), 'the copy is written outside the repo'
b = open(a.glb, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); rest = b[20 + n:]
was = [(m['name'], m.get('doubleSided', False)) for m in J['materials']]; hit = 0
for m in J['materials']:
    if m['name'] == 'donnie_clay_eye' and m.get('doubleSided'): m['doubleSided'] = False; hit += 1
assert hit == 1, 'the eye material was not found double-sided'
j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(j) + len(rest)) + struct.pack('<I', len(j)) + b'JSON' + j + rest; open(a.out, 'wb').write(out)
sha = lambda x: hashlib.sha256(x).hexdigest()
rep = dict(tool='pipeline/heads/donnie/tripo/balls_one_sided.py', read=dict(file=os.path.basename(a.glb), sha256=sha(b)), wrote=dict(file=os.path.basename(a.out), sha256=sha(out)), materialsDoubleSidedBefore=was, materialsDoubleSidedAfter=[(m['name'], m.get('doubleSided', False)) for m in J['materials']], binaryPartTheSame=True, binaryPartSha256=sha(rest))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
