#!/usr/bin/env python3
"""lid_travel.py: how far each head file's eyeLookDown and eyeBlink shapes move their most-moved point (pipeline/heads/donnie/tripo; B1575).
   python3 lid_travel.py HEAD.glb [HEAD2.glb ...] [--report out.json]
   For each file and each of eyeLookDownLeft/Right, eyeBlinkLeft/Right: the greatest move of any point of any draw that carries the shape,
   in the file's own units times the mesh node's scale where it has one (the tiers here are in metres), that move's three parts, and the
   look-down's greatest move as a share of the blink's. An accessor with neither a bufferView nor a sparse part is all zeros (glTF 2.0).
   It reads; it writes no head file. No score."""
import json, sys, numpy as np, glbio
args = [a for a in sys.argv[1:] if not a.startswith('--')]; rep = sys.argv[sys.argv.index('--report') + 1] if '--report' in sys.argv else None
if rep: args.remove(rep)
out = {}
for p in args:
    J, B = glbio.load(p); row = {}
    for m in J['meshes']:
        names = (m.get('extras') or {}).get('targetNames')
        for pr in m['primitives']:
            if not pr.get('targets') or not names: continue
            for nm in ('eyeLookDownLeft', 'eyeLookDownRight', 'eyeBlinkLeft', 'eyeBlinkRight'):
                if nm not in names: continue
                a = J['accessors'][pr['targets'][names.index(nm)]['POSITION']]
                if 'bufferView' not in a and 'sparse' not in a: continue
                d = np.asarray(glbio.acc(J, B, pr['targets'][names.index(nm)]['POSITION']), float)
                if a.get('normalized'): d = d / {5120: 127.0, 5122: 32767.0, 5121: 255.0, 5123: 65535.0}[a['componentType']]
                mag = np.linalg.norm(d, axis=1); i = int(mag.argmax())
                if nm not in row or mag.max() > row[nm]['mostMove']: row[nm] = {'mostMove': round(float(mag.max()), 5), 'thatMove': [round(float(v), 5) for v in d[i]], 'draw': m.get('name'), 'pointsMoved': int((mag > 1e-7).sum())}
    for s in ('Left', 'Right'):
        if 'eyeLookDown' + s in row and 'eyeBlink' + s in row and row['eyeBlink' + s]['mostMove']: row['lookDownAsAShareOfTheBlink' + s] = round(row['eyeLookDown' + s]['mostMove'] / row['eyeBlink' + s]['mostMove'], 3)
    row['nodeScales'] = [n['scale'] for n in J['nodes'] if n.get('scale')][:3]; row['usesQuantization'] = 'KHR_mesh_quantization' in (J.get('extensionsUsed') or [])
    out[p] = row; print(p.split('/')[-1], {k: (v['mostMove'] if isinstance(v, dict) else v) for k, v in row.items()})
if rep: json.dump({'tool': 'pipeline/heads/donnie/tripo/lid_travel.py', 'files': out}, open(rep, 'w'), indent=1)
