#!/usr/bin/env python3
"""chin_low.py: the chin's lowest point at a face, a head file, and how far it lies below the same reading of other head files (reads only).

  python3 chin_low.py NAME=HEAD.glb [NAME=HEAD2.glb ..] [--face '{"viseme_aa":1,"jawOpen":0.749}'] [--band-mm 8] [--top -110] [--foot -168]
                      [--back-mm -35] [--step 6] [--report r.json]

The face defaults to the widest speech shape of the page (viseme_aa 1 with jawOpen 0.749). The draw 'head', the hair (_PART 6) left out.
THE CHIN is the skin that AT REST lies within --band-mm of the middle (x 0), between --top and --foot mm (the chin's front and its own
underside, the patch chin_read.py holds its bar to) and in front of --back-mm (z). Every triangle with all three corners of the skin is
sampled at --step by --step places (straight lines between its corners, at rest and in the face alike), so that head files with other
points and other triangle counts are read alike; a sample belongs to the chin by its REST place.
Said a head file, in mm in the draw's own frame (y up, z forward; the file's own step at its root is said beside it and is not laid on):
  lowAtRest      the least height of the chin's samples at rest
  lowInFace      the least height of the same samples in the face, with the sample's place in the face and at rest
Said a pair of names (every later name against every earlier one): lowInFace of the later minus lowInFace of the earlier (below 0: the
later head's chin stands lower at this face), and the same for lowAtRest.
No score.
"""
import json, sys, numpy as np, glbio
av = sys.argv[1:]
def opt(k, d):
    if k in av:
        i = av.index(k); v = av[i + 1]; del av[i:i + 2]; return v
    return d
face = json.loads(opt('--face', '{"viseme_aa":1,"jawOpen":0.749}')); band = float(opt('--band-mm', 8)); top = float(opt('--top', -110)); foot = float(opt('--foot', -168))
back = float(opt('--back-mm', -35)); step = int(opt('--step', 6)); rep = opt('--report', None); rows = []
g = np.array([(i / step, j / step) for i in range(step + 1) for j in range(step + 1 - i)]); W = np.stack([1 - g[:, 0] - g[:, 1], g[:, 0], g[:, 1]], 1)
for a in av:
    name, p = a.split('=', 1); J, B = glbio.load(p); m = [m for m in J['meshes'] if m.get('name') == 'head'][0]; pr = m['primitives'][0]
    nm = (m.get('extras') or {}).get('targetNames') or []; P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000.0; D = np.zeros_like(P); miss = []
    for k, w in face.items():
        if k in nm: D += w * np.asarray(glbio.acc(J, B, pr['targets'][nm.index(k)]['POSITION']), float) * 1000.0
        else: miss.append(k)
    part = np.asarray(glbio.acc(J, B, pr['attributes']['_PART'])).reshape(-1) if '_PART' in pr['attributes'] else None
    F = np.asarray(glbio.acc(J, B, pr['indices'])).reshape(-1, 3).astype(np.int64); skin = np.ones(len(P), bool) if part is None else part != 6; F = F[skin[F].all(1)]
    near = (np.abs(P[F][:, :, 0]).min(1) <= band) & (P[F][:, :, 1].max(1) >= foot) & (P[F][:, :, 1].min(1) <= top); F = F[near]
    R0 = np.einsum('sk,tkc->tsc', W, P[F]).reshape(-1, 3); R1 = np.einsum('sk,tkc->tsc', W, (P + D)[F]).reshape(-1, 3)
    sel = (np.abs(R0[:, 0]) <= band) & (R0[:, 1] <= top) & (R0[:, 1] >= foot) & (R0[:, 2] > back); i = np.where(sel)[0]; k = i[R1[i, 1].argmin()]
    step_ = [n.get('translation') for n in J['nodes'] if n.get('name') == 'donnie_head']
    rows.append(dict(name=name, file=p, points=int(len(P)), shapesNotInTheFile=miss, rootStepM=step_[0] if step_ else None, chinSamples=int(len(i)),
                     lowAtRest=round(float(R0[i, 1].min()), 2), lowInFace=round(float(R1[k, 1]), 2), placeInFace=np.round(R1[k], 2).tolist(), placeAtRest=np.round(R0[k], 2).tolist()))
    print(rows[-1])
pairs = []
for b in range(len(rows)):
    for a in range(b):
        pairs.append(dict(later=rows[b]['name'], earlier=rows[a]['name'], lowInFaceLaterMinusEarlier=round(rows[b]['lowInFace'] - rows[a]['lowInFace'], 2), lowAtRestLaterMinusEarlier=round(rows[b]['lowAtRest'] - rows[a]['lowAtRest'], 2)))
        print(pairs[-1])
if rep: json.dump(dict(tool='pipeline/heads/donnie/tripo/chin_low.py', face=face, bandMm=band, top=top, foot=foot, backMm=back, step=step, heads=rows, pairs=pairs), open(rep, 'w'), indent=1)
