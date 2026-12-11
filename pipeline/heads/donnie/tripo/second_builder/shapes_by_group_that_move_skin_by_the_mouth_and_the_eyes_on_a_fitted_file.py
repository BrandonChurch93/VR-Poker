#!/usr/bin/env python3
"""Second builder, Dec 11 (B6551 (4)). A READ OF ONE FITTED FILE BY ITS POINTS: it calls nothing MET, makes no file but its record.

    python3 -B this.py --glb F.glb --faces public/faces --man Donnie [--out r.json]

Skin = the fit's mark 0 on the draw 'head'. Two boxes of REST places (mm, the head's own frame; z not asked):
the mouth's x -60..60, y -115..-60; the eyes' x -75..75, y -15..20.
Groups of shape names (typed here, from the papers named in the paper beside this):
  laugh   the 14 of line F1.33's peak; smile  mouthSmile and cheekSquint, left and right; blink  eyeBlink left and right;
  speech  every shape name that stands in 'curves' of a line file of --man under --faces (read now, counted here).
For every shape of the file: skin points it moves by more than 0.1 mm and by more than 1 mm, over the whole skin and in each box.
For each group and for all four together (each shape once): how many shapes; how many are in the file; how many move a skin point
by more than 1 mm in the mouth's box, in the eyes' box, in either; and the sum over its shapes of skin points moved by more than
0.1 mm (whole skin): ROWS BY MOVE, a size only. It is NOT the first builder's rule for a row (a turn of the surface over 5 degrees)."""
import argparse, glob, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE)); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--faces', required=True); ap.add_argument('--man', required=True)
ap.add_argument('--out'); a = ap.parse_args()
LR = lambda n: [n + 'Left', n + 'Right']
G = dict(laugh=LR('eyeBlink') + ['jawOpen'] + LR('mouthSmile') + LR('mouthLowerDown') + LR('mouthUpperUp') + ['browInnerUp'] + LR('browOuterUp') + LR('cheekSquint'),
         smile=LR('mouthSmile') + LR('cheekSquint'), blink=LR('eyeBlink'))
sp = set(); lines = 0
for f in sorted(glob.glob(os.path.join(a.faces, '*.json'))):
    try: d = json.load(open(f))
    except Exception: continue
    if isinstance(d, dict) and d.get('man') == a.man and isinstance(d.get('curves'), dict): lines += 1; sp |= set(d['curves'].keys())
G['speech'] = sorted(sp)
J, B = glbio.load(a.glb); H = glbio.read_mesh(J, B, 'head'); assert 'part' in H, 'not a fitted file'
P = np.asarray(H['P'], float) * 1000.0; part = np.round(np.asarray(H['part'], float).reshape(len(P), -1)[:, 0]).astype(int); skin = part == 0
box = lambda x0, x1, y0, y1: skin & (P[:, 0] >= x0) & (P[:, 0] <= x1) & (P[:, 1] >= y0) & (P[:, 1] <= y1)
mouth, eyes = box(-60, 60, -115, -60), box(-75, 75, -15, 20); names = list(H['names']); per = {}
for i, n in enumerate(names):
    m = np.linalg.norm(np.asarray(H['S'][i], float), axis=1) * 1000.0
    per[n] = dict(skinOver0_1Mm=int((m[skin] > 0.1).sum()), skinOver1Mm=int((m[skin] > 1).sum()), mouthOver1Mm=int((m[mouth] > 1).sum()),
                  eyesOver1Mm=int((m[eyes] > 1).sum()), mouthOver0_1Mm=int((m[mouth] > 0.1).sum()), eyesOver0_1Mm=int((m[eyes] > 0.1).sum()))
def group(ns):
    inf = [n for n in ns if n in per]
    return dict(shapes=len(ns), inTheFile=len(inf), notInTheFile=[n for n in ns if n not in per],
                moveSkinByTheMouthOver1Mm=sum(per[n]['mouthOver1Mm'] > 0 for n in inf), moveSkinByTheEyesOver1Mm=sum(per[n]['eyesOver1Mm'] > 0 for n in inf),
                byEither=sum(per[n]['mouthOver1Mm'] > 0 or per[n]['eyesOver1Mm'] > 0 for n in inf), rowsByMove=sum(per[n]['skinOver0_1Mm'] for n in inf))
allf = sorted(set(sum([list(v) for v in G.values()], [])))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__),
           firstLine='A READ OF ONE FITTED FILE BY ITS POINTS: it calls nothing MET. Boxes of rest places; rows by move are a size, not a build.',
           head=dict(file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), points=int(len(P)), skinPoints=int(skin.sum()), shapes=len(names)),
           skinPointsInTheMouthsBox=int(mouth.sum()), skinPointsInTheEyesBox=int(eyes.sum()), linesOfTheManRead=lines, speechNames=G['speech'],
           groups={k: group(v) for k, v in G.items()}, theFourTogether=group(allf), allOfTheFile=group(names), perShape=per)
print(out['head']['sha256'][:8], 'skin', int(skin.sum()), 'mouth box', int(mouth.sum()), 'eyes box', int(eyes.sum()), 'lines', lines, 'speech names', len(G['speech']))
for k, v in list(out['groups'].items()) + [('the four together', out['theFourTogether']), ('all of the file', out['allOfTheFile'])]: print(' ', k, json.dumps(v))
if a.out: json.dump(out, open(a.out, 'w'), indent=1); print('wrote', a.out)
