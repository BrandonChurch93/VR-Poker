#!/usr/bin/env python3
"""head_marks.py: where a head file's marks lie at rest, in the head draw's own frame (mm; x to his left, y up, z forward), to say whether one
head as a whole lies forward or back of another, or only a part of it (reads only; numpy, glbio).

  python3 head_marks.py NAME=HEAD.glb [NAME=HEAD2.glb ..] [--report r.json]

The draw 'head'; the hair is its _PART 6 where the file has _PART (said: how many points are hair), else no point is known as hair.
Neither file marks an ear hole, so the ears are read by what the points say:
  earOutL, earOutR   the skin point farthest to each side (greatest and least x) with its place; earsMiddleZ the mean of the two z
  earBandL, earBandR the mean place of the skin points within 12 mm (in x) of that farthest point, a steadier reading of where the ear stands
  hindSkinZ          the least z of the skin (the skull's hindmost point where the hair is known and left out); hindAllZ the least z of all points
  topY               the greatest y of all points;  noseZ the greatest z of the skin with its place (the nose's tip)
  ballsZ, ballsY     the two eyeballs' nodes' own steps (their middles)
  chinFrontZ         the greatest z of the skin within 8 mm of x 0 between y -110 and -168
  neckFoot           the mean place of the skin's points within 10 mm of the skin's least y (the neck's lower end), with that least y and
                     the box of those points in x and z;  neckFootZ its z
  rootStepM          the step at the file's root
Then every later name against every earlier one: later minus earlier for each of the numbers.
No score.
"""
import json, sys, numpy as np, glbio
av = sys.argv[1:]; rep = None
if '--report' in av: i = av.index('--report'); rep = av[i + 1]; del av[i:i + 2]
rows = []
for a in av:
    name, p = a.split('=', 1); J, B = glbio.load(p); m = [m for m in J['meshes'] if m.get('name') == 'head'][0]; pr = m['primitives'][0]
    P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000.0
    part = np.asarray(glbio.acc(J, B, pr['attributes']['_PART'])).reshape(-1) if '_PART' in pr['attributes'] else None
    skin = np.ones(len(P), bool) if part is None else part != 6; S = P[skin]
    l = S[S[:, 0].argmax()]; r = S[S[:, 0].argmin()]; bl = S[S[:, 0] >= l[0] - 12].mean(0); br = S[S[:, 0] <= r[0] + 12].mean(0)
    nose = S[S[:, 2].argmax()]; c = S[(np.abs(S[:, 0]) <= 8) & (S[:, 1] <= -110) & (S[:, 1] >= -168)]
    balls = [np.array(n['translation']) * 1000 for n in J['nodes'] if n.get('name', '').startswith('eyeball') and n.get('translation')]
    step = [n.get('translation') for n in J['nodes'] if n.get('name') == 'donnie_head']
    f = lambda v: np.round(v, 2).tolist(); nf = S[S[:, 1] <= S[:, 1].min() + 10]
    rows.append(dict(name=name, file=p, points=int(len(P)), hairPoints=None if part is None else int((~skin).sum()), earOutL=f(l), earOutR=f(r), earsMiddleZ=round(float((l[2] + r[2]) / 2), 2),
                     earBandL=f(bl), earBandR=f(br), earBandsMiddleZ=round(float((bl[2] + br[2]) / 2), 2), hindSkinZ=round(float(S[:, 2].min()), 2), hindAllZ=round(float(P[:, 2].min()), 2),
                     topY=round(float(P[:, 1].max()), 2), noseZ=round(float(nose[2]), 2), nose=f(nose), ballsZ=[round(float(b[2]), 2) for b in balls], ballsY=[round(float(b[1]), 2) for b in balls],
                     chinFrontZ=round(float(c[:, 2].max()), 2) if len(c) else None, neckFoot=f(nf.mean(0)), neckFootZ=round(float(nf.mean(0)[2]), 2), neckLeastY=round(float(S[:, 1].min()), 2), neckFootBoxXZ=[f(nf.min(0)[[0, 2]]), f(nf.max(0)[[0, 2]])], rootStepM=step[0] if step else None))
    print({k: v for k, v in rows[-1].items() if k != 'file'})
keys = ['earsMiddleZ', 'earBandsMiddleZ', 'hindSkinZ', 'hindAllZ', 'topY', 'noseZ', 'chinFrontZ', 'neckFootZ', 'neckLeastY']; pairs = []
for b in range(len(rows)):
    for a in range(b):
        d = {k: round(rows[b][k] - rows[a][k], 2) for k in keys if rows[b][k] is not None and rows[a][k] is not None}
        d['ballsZ'] = [round(x - y, 2) for x, y in zip(rows[b]['ballsZ'], rows[a]['ballsZ'])]
        pairs.append(dict(later=rows[b]['name'], earlier=rows[a]['name'], laterMinusEarlier=d)); print(pairs[-1])
if rep: json.dump(dict(tool='pipeline/heads/donnie/tripo/head_marks.py', heads=rows, pairs=pairs), open(rep, 'w'), indent=1)
