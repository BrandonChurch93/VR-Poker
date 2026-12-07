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

    [--marked NAME:13.3=wb.png,NAME:26.3=wb.png --mark-report NAME=wb.json]

The fixed box holds the corner only while the page stands the head as it did when the box was set (the faces' page 131f55d0). With
--marked the box is laid on the eye instead: MARKED is the same camera's still of the whole-ball marked copy of that head file
(pupil_mark.py mark --whole-ball; its report ties the copy to the file); the ball's px are read as lid_edge.py reads them; the picture's
right eye is the ball's columns right of the widest gap; xEnd is its first column that holds 3 ball px or more, yMid the middle of its
rows. The box is then xEnd-14, yMid-15, xEnd+16, yMid+15 at 13.3 and xEnd-7, yMid-13, xEnd+10, yMid+13 at 26.3: the fixed box's size and
the place it had about the eye's nose-side end on 131f55d0. `box` and `nearBlackPx` are then of the laid box (the row reads those) and
the fixed box's count is written beside (inTheFixedBox), so both are seen.
ofThemOnTheBallInTheMarkedStill says how many of the counted px are the ball's own px in MARKED (the iris's dark rim come into the box
when the ball is turned toward the nose); they stay in the count.
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
BOX = {'13.3': (706, 262, 736, 292), '26.3': (673, 304, 690, 330)}; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--out', required=True); ap.add_argument('--dark', type=int, default=60); ap.add_argument('--marked', default=''); ap.add_argument('--mark-report', default=''); a = ap.parse_args(); BALL = None
MK = dict(x.split('=', 1) for x in a.marked.split(',') if x); MR = {k: json.load(open(v)) for k, v in (x.split('=', 1) for x in a.mark_report.split(',') if x)}; OFF = {'13.3': (-14, -15, 16, 15), '26.3': (-7, -13, 10, 13)}
def laid(key, name, fov, rec):
    f = MK[key]; rm = json.load(open(f + '.record.json')); M = MR[name]; assert M.get('wholeBallMarkedRed') and M['readSha256'] == rec['head']['sha256'] and M['sha256'] == rm['head']['sha256'], 'the marked still is not of this head file\'s whole-ball marked copy'
    assert rm['camera'] == rec['camera'] and rm['px'] == rec['px'] and rm['checkout'] == rec['checkout'] and rm.get('lookHeldOnM') == rec.get('lookHeldOnM'), 'the marked still is of another camera, page or look'
    K = np.asarray(Image.open(f).convert('RGB'), float); mx, mn = K.max(2), K.min(2); raw = (mx > 24) & (mn < 0.08 * mx); R_, G_, B_ = K[..., 0], K[..., 1], K[..., 2]
    marks = ((G_ > 40) & (G_ > 2 * R_) & (G_ > 2 * B_)) | ((B_ > 40) & (B_ > 2 * R_) & (B_ > 2 * G_)); lab, _ = ndimage.label(raw, structure=np.ones((3, 3))); keep = np.unique(lab[marks]); ball = np.isin(lab, keep[keep > 0])
    cols = np.where(ball.sum(0) >= 3)[0]; cut = int(cols[int(np.argmax(np.diff(cols)))]) + 1; cs = cols[cols >= cut]; ys = np.where(ball[:, cs].any(1))[0]; xe, ym = int(cs.min()), int(round((ys.min() + ys.max()) / 2)); o = OFF[fov]
    global BALL; BALL = ball
    return (xe + o[0], ym + o[1], xe + o[2], ym + o[3]), dict(markedStill=os.path.basename(f), markedStillSha256=sha(f), markedCopySha256=M['sha256'], xEnd=xe, yMid=ym, picturesRightEyesBallBoxPx=[int(cs.min()), int(ys.min()), int(cs.max()), int(ys.max())])

rep = dict(tool='pipeline/heads/donnie/tripo/nose_corner_dark_px.py', stillsBy='pipeline/heads/donnie/tripo/ring_still.mjs', nearBlackUnderSum=a.dark, boxes={k: list(v) for k, v in BOX.items()}, bar=0, whoseBar="the lead's, B2150 (4) (b)", heads={})
for item in a.stills.split(','):
    key, f = item.split('=', 1); name, fov = key.split(':'); rec = json.load(open(f + '.record.json')); assert abs(float(rec['camera']['fovDeg']) - float(fov)) < 1e-6 and rec['px'] == [1280, 720], 'the still is not of that camera'
    im = np.asarray(Image.open(f).convert('RGB')).astype(int); dark = im.sum(2) < a.dark; lab, n = ndimage.label(dark, structure=np.ones((3, 3))); size = np.bincount(lab.ravel()); bx, how = laid(key, name, fov, rec) if key in MK else (BOX[fov], None); x0, y0, x1, y1 = bx; fx0, fy0, fx1, fy1 = BOX[fov]
    ys, xs = np.where(dark[y0:y1, x0:x1]); ys += y0; xs += x0; big = [bool(size[lab[y, x]] > 60) for y, x in zip(ys, xs)]
    h = rep['heads'].setdefault(name, dict(sha256=rec['head']['sha256'], tier=rec['tier'], stills={})); assert h['sha256'] == rec['head']['sha256'] and h['tier'] == rec['tier'], 'two heads under one name'
    h['stills'][fov] = dict(still=os.path.basename(f), stillSha256=sha(f), box=[int(v) for v in bx], boxLaidOnTheEyeBy=how, inTheFixedBox=dict(box=list(BOX[fov]), nearBlackPx=int(dark[fy0:fy1, fx0:fx1].sum())), ofThemOnTheBallInTheMarkedStill=(int(sum(bool(BALL[y, x]) for y, x in zip(ys, xs))) if how else None), nearBlackPx=int(len(ys)), nearBlackPxAre=[[int(x), int(y), [int(v) for v in im[y, x]]] for y, x in zip(ys, xs)], ofThemJoinedToANearBlackPatchOver60Px=int(sum(big)),
                             drawerAsked=rec.get('drawerAsked'), checkout=rec.get('checkout'), camera=rec.get('camera'), lookHeldOnM=rec.get('lookHeldOnM'), lookJsonSha256=rec.get('lookJsonSha256'), eyeShapesThePageHadSetAtTheStill=rec.get('eyeShapesThePageHadSetAtTheStill'), ballsTurnAtTheStillDeg=rec.get('ballsTurnAtTheStillDeg'))
    print(name, rec['tier'], fov, 'sha256', rec['head']['sha256'][:8], '| box', list(bx), 'laid on the eye' if how else 'fixed', '| near-black px in the box', len(ys), '| in the fixed box', int(dark[fy0:fy1, fx0:fx1].sum()), '| joined to a patch over 60 px', sum(big))
json.dump(rep, open(a.out, 'w'), indent=1)
