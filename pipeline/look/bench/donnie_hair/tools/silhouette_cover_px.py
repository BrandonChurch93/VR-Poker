#!/usr/bin/env python3
"""The head's shape rows, read only (B2501 (3)): which px of a game still two heads COVER, and where their hair's edge falls. Reckoned from the stills' records;
no draw is made and nothing is written but the json.

  python3 -B silhouette_cover_px.py --a name=headA.glb --b name=headB.glb --stills view=still.png,... --json out.json [--mesh head] [--hair 6]

Each still's .record.json stands the head (tools/still_rows.py `stand`; the face's shapes at the still's frame are NOT applied); every px of the still is laid on
the nearest front-facing row of the --mesh draw of each head (`raster`). A px is HAIR where that row's three points are all of the hair's part, OTHER where it is
another row of the head, NONE where no row of the head lies.
TOLD for each still: the px each head covers; the px covered by A alone and by B alone (the OUTLINE's change against whatever lies behind the head) and their
box; the px that are hair on A and not on B, and on B and not on A (the hair's edge over skin and ear), parted into those against OTHER and those against NONE;
the box of all changed px. Two heads of one shape read 0 on every count.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
from still_rows import stand, raster

def box_of(m):
    if not m.any(): return None
    ys, xs = np.nonzero(m); return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--json', required=True)
    ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); a = ap.parse_args()
    heads = {}
    for s in (a.a, a.b):
        n, f = s.split('=', 1); J, B = g.load(f); M = g.read_mesh(J, B, a.mesh); heads[n] = (f, M, (np.round(M['part'].ravel()[M['T']]) == a.hair).all(1))
    (na, nb) = list(heads); out = {'tool': 'pipeline/look/bench/donnie_hair/tools/silhouette_cover_px.py', 'heads': {n: {'file': heads[n][0], 'sha256': hashlib.sha256(open(heads[n][0], 'rb').read()).hexdigest(), 'points': int(len(heads[n][1]['P'])), 'rows': int(len(heads[n][1]['T']))} for n in heads}, 'A': na, 'B': nb, 'stills': {}}
    for s in a.stills.split(','):
        v, f = s.split('=', 1); W, H = Image.open(f).size; rec = json.load(open(f + '.record.json'))
        if 'cameraOfThisStill' not in rec: rec['cameraOfThisStill'] = {'aim': rec['camera']['aimM'], 'fov': rec['camera']['fovDeg']}
        kind = {}
        for n, (_, M, allhair) in heads.items():
            ids = raster(stand(M, rec), M['T'], [0, 0, W, H]); k = np.zeros(ids.shape, int); k[ids >= 0] = 2; k[(ids >= 0) & allhair[np.maximum(ids, 0)]] = 1; kind[n] = k
        A, B_ = kind[na], kind[nb]; ch = A != B_
        d = {'still': f, 'recordOf': f + '.record.json', 'size': [W, H], 'pxCovered': {na: int((A > 0).sum()), nb: int((B_ > 0).sum())}, 'pxHair': {na: int((A == 1).sum()), nb: int((B_ == 1).sum())},
             'outline_pxCoveredBy_%s_alone' % na: int(((A > 0) & (B_ == 0)).sum()), 'outline_pxCoveredBy_%s_alone' % nb: int(((B_ > 0) & (A == 0)).sum()), 'outline_boxOfTheChange': box_of((A > 0) != (B_ > 0)),
             'hairOn_%s_notOn_%s' % (na, nb): {'againstOtherRowsOfTheHead': int(((A == 1) & (B_ == 2)).sum()), 'againstNoRow': int(((A == 1) & (B_ == 0)).sum())},
             'hairOn_%s_notOn_%s' % (nb, na): {'againstOtherRowsOfTheHead': int(((B_ == 1) & (A == 2)).sum()), 'againstNoRow': int(((B_ == 1) & (A == 0)).sum())},
             'pxChanged': int(ch.sum()), 'boxOfAllChangedPx': box_of(ch)}
        out['stills'][v] = d; print(v, {k: d[k] for k in d if k not in ('still', 'recordOf', 'size')})
    json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
