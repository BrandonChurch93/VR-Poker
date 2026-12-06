"""shape_spikes.py: which shapes of a head file move some point much further than the same shape moved any point of an older head (system python: numpy).

    python3 shape_spikes.py --old OLD.glb --new NEW.glb [--over 1.3] [--out x.json]

For each shape name the 'head' draw of NEW carries: the most any point moves in OLD and in NEW (mm), how many of NEW's points move further than
--over times OLD's most, and where the furthest of them rests (mm, the head's frame before its root step). Names OLD has and NEW has not are listed.
Also the point a reader finds "between the lips" by the roll shapes (points a lip's roll shape, mouthRollUpper or mouthRollLower, moves over half its
most, over every draw that carries the shape; the mean of the two lips, taken to the foremost of them): the rule of src/scenes/men/holds.tool.ts.
"""
import argparse, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--old', required=True); ap.add_argument('--new', required=True); ap.add_argument('--over', type=float, default=1.3); ap.add_argument('--out')
a = ap.parse_args()
def between_the_lips(J, B):
    lips = []
    for sh in ('mouthRollUpper', 'mouthRollLower'):
        at = []; far = []
        for n in J['nodes']:
            if 'mesh' not in n: continue
            me = J['meshes'][n['mesh']]; names = me.get('extras', {}).get('targetNames', [])
            if sh not in names: continue
            pr = me['primitives'][0]; P = np.array(glbio.acc(J, B, pr['attributes']['POSITION']), float) + np.array(n.get('translation', [0, 0, 0]))
            d = np.linalg.norm(np.array(glbio.acc(J, B, pr['targets'][names.index(sh)]['POSITION']), float), axis=1); at.append(P[d > 0]); far.append(d[d > 0])
        at = np.concatenate(at) * 1000.0; far = np.concatenate(far); lips.append(at[far > far.max() / 2])
    m = (lips[0].mean(0) + lips[1].mean(0)) / 2; m[2] = max(lips[0][:, 2].max(), lips[1][:, 2].max())
    return dict(pointMm=[round(float(v), 2) for v in m], upperLipPoints=len(lips[0]), lowerLipPoints=len(lips[1]),
                upperLipYMm=[round(float(lips[0][:, 1].min()), 1), round(float(lips[0][:, 1].max()), 1)], lowerLipYMm=[round(float(lips[1][:, 1].min()), 1), round(float(lips[1][:, 1].max()), 1)])
Jo, Bo = glbio.load(a.old); Jn, Bn = glbio.load(a.new); o = glbio.read_mesh(Jo, Bo, 'head'); n = glbio.read_mesh(Jn, Bn, 'head')
rows = []
for i, name in enumerate(n['names']):
    mn = np.linalg.norm(n['S'][i], axis=1) * 1000.0
    if name not in o['names']: rows.append(dict(shape=name, oldMostMm=None, newMostMm=round(float(mn.max()), 2))); continue
    mo = np.linalg.norm(o['S'][o['names'].index(name)], axis=1).max() * 1000.0; k = int((mn > a.over * mo).sum())
    if k: rows.append(dict(shape=name, oldMostMm=round(float(mo), 2), newMostMm=round(float(mn.max()), 2), pointsOver=k, furthestRestsAtMm=[round(float(v), 1) for v in n['P'][int(np.argmax(mn))] * 1000.0]))
out = dict(tool='shape_spikes.py', old=os.path.basename(a.old), new=os.path.basename(a.new), over=a.over, headPoints=dict(old=len(o['P']), new=len(n['P'])), shapes=dict(old=len(o['names']), new=len(n['names'])),
           namesOldHasAndNewHasNot=[x for x in o['names'] if x not in n['names']], shapesWithPointsOver=rows, betweenTheLips=dict(old=between_the_lips(Jo, Bo), new=between_the_lips(Jn, Bn)))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps(out))
