#!/usr/bin/env python3
"""nose_corner_dark_px.py: a READER. Near-black px at the nose corner of the picture's right eye on the page's own stills with the look
held on the player (numpy, PIL). The lead's B2150 (4) (b). It changes nothing and judges nothing.

    python3 nose_corner_dark_px.py --stills NAME:13.3=a.png,NAME:26.3=b.png[,..] --out r.json

Each still is ring_still.mjs's (the seat: --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1280,720, --fov the number
handed to setCamera) with its record beside it; the head's sha256, tier, camera and drawer are taken from the record. A px is near-black
when R + G + B is under 60 (of 765). The box is fixed per number handed to setCamera: 13.3 -> 706,262,736,292; 26.3 -> 673,304,690,330
(x0, y0, x1, y1, the last not counted): where the two lids meet at the nose side of the picture's right eye on the named pair. Said per
still: the count, each px and its colour, and whether any counted px is joined (by its sides or corners, in the whole still) to a
near-black patch of over 60 px: a larger dark thing come into the box (the pupil; or, on film, where the lids cast, the dark band under the
upper lid), said, not hidden and not taken off the count.
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
BOX = {'13.3': (706, 262, 736, 292), '26.3': (673, 304, 690, 330)}; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--out', required=True); ap.add_argument('--dark', type=int, default=60); a = ap.parse_args()
rep = dict(tool='pipeline/heads/donnie/tripo/nose_corner_dark_px.py', stillsBy='pipeline/heads/donnie/tripo/ring_still.mjs', nearBlackUnderSum=a.dark, boxes={k: list(v) for k, v in BOX.items()}, bar=0, whoseBar="the lead's, B2150 (4) (b)", heads={})
for item in a.stills.split(','):
    key, f = item.split('=', 1); name, fov = key.split(':'); rec = json.load(open(f + '.record.json')); assert abs(float(rec['camera']['fovDeg']) - float(fov)) < 1e-6 and rec['px'] == [1280, 720], 'the still is not of that camera'
    im = np.asarray(Image.open(f).convert('RGB')).astype(int); dark = im.sum(2) < a.dark; lab, n = ndimage.label(dark, structure=np.ones((3, 3))); size = np.bincount(lab.ravel()); x0, y0, x1, y1 = BOX[fov]
    ys, xs = np.where(dark[y0:y1, x0:x1]); ys += y0; xs += x0; big = [bool(size[lab[y, x]] > 60) for y, x in zip(ys, xs)]
    h = rep['heads'].setdefault(name, dict(sha256=rec['head']['sha256'], tier=rec['tier'], stills={})); assert h['sha256'] == rec['head']['sha256'] and h['tier'] == rec['tier'], 'two heads under one name'
    h['stills'][fov] = dict(still=os.path.basename(f), stillSha256=sha(f), box=list(BOX[fov]), nearBlackPx=int(len(ys)), nearBlackPxAre=[[int(x), int(y), [int(v) for v in im[y, x]]] for y, x in zip(ys, xs)], ofThemJoinedToANearBlackPatchOver60Px=int(sum(big)),
                             drawerAsked=rec.get('drawerAsked'), checkout=rec.get('checkout'), camera=rec.get('camera'), lookHeldOnM=rec.get('lookHeldOnM'), lookJsonSha256=rec.get('lookJsonSha256'), eyeShapesThePageHadSetAtTheStill=rec.get('eyeShapesThePageHadSetAtTheStill'), ballsTurnAtTheStillDeg=rec.get('ballsTurnAtTheStillDeg'))
    print(name, rec['tier'], fov, 'sha256', rec['head']['sha256'][:8], '| near-black px in the box', len(ys), '| joined to a patch over 60 px', sum(big))
json.dump(rep, open(a.out, 'w'), indent=1)
