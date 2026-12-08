#!/usr/bin/env python3
"""disc_against_his.py: a READER. Each ball's painted disc against his painted disc with no aim laid, and where each ball's forward lies
(numpy). The lead's B2150 (4) (a) and the angle he asked to have written beside the rows. It changes nothing and judges nothing.

    python3 disc_against_his.py --heads NAME=a.glb[,NAME=b.glb] [--his-from donnie-head.film.json] --out r.json

A ball's disc's middle is the middle of its pupil's points (luma under 0.006: pupil_mark.py's and eye_axis.py's rule; where a ball
holds no point under 0.006, a disc painted with no black middle, B3247 (3), its darkest point stands for them) plus the ball's
node's place: where the disc stands in the head with no aim laid. His painted disc's middle is the one eyes_from_his.py read on his
picture by its edge, seen from the front (x, y in the head's frame, mm); it is taken from --his-from's eyesFromHis block (STATED from
that reading; his file is not opened here). Apart = the distance of the two middles seen from the front (x, y). The bar is the lead's:
0.5 mm. Beside it, against no bar: each ball's forward (its middle to its disc's middle) against the head's forward (+z), to his left
and down; the angle between the two balls' forwards (src/faces/head.ts turns each ball from +z by the look's angles, so this is how far
the two eyes' lines part under every look the page lays); each ball's middle; the ball's radius, least, middle and most (how far from
round it is: a turn about its middle moves its outline by no more than the most less the least).
"""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import glbio
LUM = np.array([0.2126, 0.7152, 0.0722]); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); unit = lambda v: v / np.linalg.norm(v); r2 = lambda v: round(float(v), 2)
ap = argparse.ArgumentParser(); ap.add_argument('--heads', required=True); ap.add_argument('--his-from', default=os.path.join(HERE, 'donnie-head.film.json')); ap.add_argument('--out', required=True); a = ap.parse_args()
his = json.load(open(a.his_from))['eyesFromHis']['eyes']
rep = dict(tool='pipeline/heads/donnie/tripo/disc_against_his.py', barMm=0.5, whoseBar="the lead's, B2150 (4) (a)", hisPaintedDiscsMiddleByItsEdgeFromTheFrontMm={k: v['hisDiscsMiddleByItsEdgeMm'] for k, v in his.items()}, hisFrom=dict(file=os.path.basename(a.his_from), block='eyesFromHis', tool='eyes_from_his.py'), unit='mm in the head\'s frame, degrees', heads={})
for item in a.heads.split(','):
    name, f = item.split('=', 1); J, B = glbio.load(f); row = dict(sha256=sha(f), file=os.path.basename(f), eyes={}); fw = {}
    for ball in ('eyeball_L', 'eyeball_R'):
        nd = next(n for n in J['nodes'] if n.get('name') == ball); pr = J['meshes'][nd['mesh']]['primitives'][0]; assert 'rotation' not in nd and 'matrix' not in nd and 'scale' not in nd, 'the ball carries a node turn or scale'
        P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000; C = glbio.acc(J, B, pr['attributes']['COLOR_0']).astype(float) / 65535.0; lm_ = C[:, :3] @ LUM; pup = lm_ < 0.006; pup = pup if pup.any() else (lm_ <= lm_.min() + 1e-9); c = np.array(nd.get('translation') or [0, 0, 0], float) * 1000
        d = c + P[pup].mean(0); h = np.array(his[ball]['hisDiscsMiddleByItsEdgeMm'], float); f_ = unit(P[pup].mean(0)); fw[ball] = f_; r = np.linalg.norm(P, axis=1)
        row['eyes'][ball] = dict(ballsMiddleMm=[r2(v) for v in c], discsMiddleMm=[r2(v) for v in d], hisPaintedDiscsMiddleMm=[r2(v) for v in h], apartFromHisMm=r2(np.linalg.norm(d[:2] - h)), towardTheNoseOfHisMm=r2((h[0] - d[0]) * (1 if c[0] > 0 else -1)), upOfHisMm=r2(d[1] - h[1]),
                                 forwardFromTheHeadsForwardDeg=r2(np.degrees(np.arccos(np.clip(f_[2], -1, 1)))), forwardToHisLeftDeg=r2(np.degrees(np.arctan2(f_[0], f_[2]))), forwardDownDeg=r2(np.degrees(np.arcsin(-f_[1]))), ballsRadiusLeastMiddleMostMm=[round(float(v), 3) for v in (r.min(), np.median(r), r.max())])
    row['theTwoForwardsApartDeg'] = r2(np.degrees(np.arccos(np.clip(fw['eyeball_L'] @ fw['eyeball_R'], -1, 1)))); rep['heads'][name] = row
    print(name, row['sha256'][:8], '| L disc from his', row['eyes']['eyeball_L']['apartFromHisMm'], 'mm (toward the nose', row['eyes']['eyeball_L']['towardTheNoseOfHisMm'], ') R', row['eyes']['eyeball_R']['apartFromHisMm'], '(', row['eyes']['eyeball_R']['towardTheNoseOfHisMm'], ') | forwards from +z', row['eyes']['eyeball_L']['forwardFromTheHeadsForwardDeg'], row['eyes']['eyeball_R']['forwardFromTheHeadsForwardDeg'], 'apart', row['theTwoForwardsApartDeg'])
json.dump(rep, open(a.out, 'w'), indent=1)
