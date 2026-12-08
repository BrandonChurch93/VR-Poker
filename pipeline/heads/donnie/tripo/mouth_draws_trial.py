#!/usr/bin/env python3
"""mouth_draws_trial.py: a TRIAL copy's writer under /tmp, for READING only (B2834 (1)). What a head file's own dark pieces behind the lips
stand for in a still: a copy with them painted, or with them taken out of what is drawn. A copy is never a head file and is named to no one.

    python3 mouth_draws_trial.py --glb HEAD.glb --out /tmp/COPY.glb --kind paint|out-node|out-lining|out-both [--report r.json]

THE PIECES: (a) the NODES whose mesh wears the material donnie_clay_mouth (rough: `mouth`; film: `gums`); (b) THE HEAD'S OWN LINING: the rows
of the head's draw from row fit.linings.trianglesThatOwnTexels of the file's json on (the rows that own no texels: box_px_what.py's own rule).
  paint       the material donnie_clay_mouth is given baseColorFactor 0,0,0,1 and emissiveFactor 1,0,1 (the page keeps the file's own
              material): every px its nodes draw stands magenta. The lining's rows are not painted (they share the skin's material).
  out-node    the nodes of (a) are taken off the root's children; their meshes stay in the file, undrawn.
  out-lining  the head's index accessor's count is cut to the rows that own texels (the lining's rows stand last); nothing is moved.
  out-both    both.
No point, normal, weight, shape, picture or other draw is touched. SAID: the nodes found, the rows cut, the copy's sha256 and bytes.
"""
import argparse, hashlib, json, os, struct
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--kind', required=True, choices=['paint', 'out-node', 'out-lining', 'out-both']); ap.add_argument('--report'); a = ap.parse_args()
assert '/references/' not in a.glb and os.path.abspath(a.out).startswith('/tmp/'), 'a trial copy is written under /tmp'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); b = open(a.glb, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); rest = b[20 + n:]
mi = next(i for i, m in enumerate(J['materials']) if m['name'] == 'donnie_clay_mouth'); nodes = [i for i, nd in enumerate(J['nodes']) if 'mesh' in nd and any(p['material'] == mi for p in J['meshes'][nd['mesh']]['primitives'])]
rep = dict(tool='pipeline/heads/donnie/tripo/mouth_draws_trial.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), kind=a.kind, nodesOfTheMouthsMaterial=[J['nodes'][i]['name'] for i in nodes])
if a.kind == 'paint': J['materials'][mi].setdefault('pbrMetallicRoughness', {})['baseColorFactor'] = [0, 0, 0, 1]; J['materials'][mi]['emissiveFactor'] = [1, 0, 1]
if a.kind in ('out-node', 'out-both'):
    for nd in J['nodes']:
        if nd.get('children'): nd['children'] = [c for c in nd['children'] if c not in nodes]
if a.kind in ('out-lining', 'out-both'):
    own = json.load(open(a.glb[:-4] + '.json'))['fit']['linings']['trianglesThatOwnTexels']; head = next(m for m in J['meshes'] if m['name'] == 'head'); assert len(head['primitives']) == 1
    acc = dict(J['accessors'][head['primitives'][0]['indices']]); rows = acc['count'] // 3; assert own < rows; acc['count'] = own * 3; J['accessors'].append(acc); head['primitives'][0]['indices'] = len(J['accessors']) - 1
    rep.update(rowsOfTheHeadsDraw=rows, rowsThatOwnTexelsKept=own, liningRowsCut=rows - own)
js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * ((-len(js)) % 4)
body = struct.pack('<I', len(js)) + b'JSON' + js + rest; open(a.out, 'wb').write(b'glTF' + struct.pack('<II', 2, 12 + len(body)) + body)
rep.update(wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), is_='a trial copy for reading, never a head file')
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
