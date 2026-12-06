"""old_head_moves.py: the most any point moves in each shape of each draw of the head that was built before Brandon's file came (system python: numpy).

    python3 old_head_moves.py --film OLD.film.glb --rough OLD.rough.glb --out old_head_moves.json

The old files are no longer in the repo's game folder once this folder's pair takes their place, so their numbers are kept here with each file's
sha256: for each tier, for each draw that carries shapes, for each shape name, the furthest any point of that draw moves (mm). Read by shapes.test.mjs.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--film', required=True); ap.add_argument('--rough', required=True); ap.add_argument('--out', required=True)
a = ap.parse_args(); out = dict(tool='old_head_moves.py', unit='mm', what='the most any point of the draw moves in the shape, on the head built before his file', tiers={})
for tier, path in (('film', a.film), ('rough', a.rough)):
    J, B = glbio.load(path); draws = {}
    for n in J['nodes']:
        if 'mesh' not in n: continue
        me = J['meshes'][n['mesh']]; names = me.get('extras', {}).get('targetNames', [])
        if not names: continue
        row = {}
        for pr in me['primitives']:
            for i, name in enumerate(names):
                d = float(np.linalg.norm(np.array(glbio.acc(J, B, pr['targets'][i]['POSITION']), float), axis=1).max()) * 1000.0; row[name] = round(max(row.get(name, 0.0), d), 3)
        draws[n['name']] = row
    out['tiers'][tier] = dict(sha256=hashlib.sha256(open(path, 'rb').read()).hexdigest(), bytes=os.path.getsize(path), draws=draws)
json.dump(out, open(a.out, 'w'), indent=1); print(json.dumps({t: {d: len(r) for d, r in v['draws'].items()} for t, v in out['tiers'].items()}))
