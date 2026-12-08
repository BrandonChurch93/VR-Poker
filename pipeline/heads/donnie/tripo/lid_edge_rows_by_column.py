#!/usr/bin/env python3
"""lid_edge_rows_by_column.py: a READER (B3884 (3)). lid_edge.py's own ball px (the same rule, word for word in the code) of a head
file's still and its whole-ball counting copy's still, said column by column for each eye from the picture's left: the ball's lowest
and topmost px row, the median of the lowest row over the 11 columns around, and the lowest row less that median with the eye's
first and last 3 columns left out (lid_edge.py's step of the lower edge). And, of the ball's px on the head file's still (the px
lid_edge.py takes as the lamp's highlight among them): how many, their mean lum, how many stand over lum 200 and how many under 30
(lum = 0.2126 r + 0.7152 g + 0.0722 b of 0..255). It changes nothing and judges nothing.

    python3 -B lid_edge_rows_by_column.py NAMED.png MARKED.png [--out r.json]
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
ap = argparse.ArgumentParser(); ap.add_argument('named'); ap.add_argument('marked'); ap.add_argument('--out', default=''); a = ap.parse_args()
rn, rm = json.load(open(a.named + '.record.json')), json.load(open(a.marked + '.record.json')); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
for r in (rn, rm): assert r['checkout'].get('filesThatDifferFromTheCommit', 0) in (0, []), 'a still was drawn with changed files'
assert rn['camera'] == rm['camera'] and rn['px'] == rm['px'], 'the cameras differ'
N = np.asarray(Image.open(a.named).convert('RGB'), float); K = np.asarray(Image.open(a.marked).convert('RGB'), float); H, W = K.shape[:2]
mx, mn = K.max(2), K.min(2); raw = (mx > 24) & (mn < 0.08 * mx); R_, G_, B_ = K[..., 0], K[..., 1], K[..., 2]
marks = ((G_ > 40) & (G_ > 2 * R_) & (G_ > 2 * B_)) | ((B_ > 40) & (B_ > 2 * R_) & (B_ > 2 * G_))
lab, n_ = ndimage.label(raw, structure=np.ones((3, 3))); keep = np.unique(lab[marks]); ball = np.isin(lab, keep[keep > 0])
holes = ndimage.binary_fill_holes(ball) & ~ball; hl, hn = ndimage.label(holes, structure=np.ones((3, 3)))
for i in range(1, hn + 1):
    if (K.min(2)[hl == i] > 200).any(): ball |= hl == i
big = np.array([ball[:, x].sum() >= 3 for x in range(W)]); cols = np.where(big)[0]; cut = int(cols[int(np.argmax(np.diff(cols)))]) + 1; lum = N @ np.array([0.2126, 0.7152, 0.0722]); eyes = []
for cs in (cols[cols < cut], cols[cols >= cut]):
    lo = np.array([int(np.nonzero(ball[:, x])[0].max()) for x in cs], float); tp = [int(np.nonzero(ball[:, x])[0].min()) for x in cs]
    med = np.array([np.median(lo[max(0, i - 5):i + 6]) for i in range(len(lo))]); d = lo - med; d[:3] = 0; d[-3:] = 0
    m = np.zeros_like(ball); m[:, cs[0]:cs[-1] + 1] = ball[:, cs[0]:cs[-1] + 1]
    eyes.append(dict(fromColumn=int(cs[0]), toColumn=int(cs[-1]), columns=int(len(cs)), ballsLowestRow=[int(v) for v in lo], ballsTopmostRow=tp, medianOfTheLowestRowOver11Columns=[float(v) for v in med], lowestRowLessTheMedianFirstAndLast3LeftOut=[float(v) for v in d],
                     greatestPx=round(float(np.abs(d).max()), 1), atColumn=int(cs[int(np.argmax(np.abs(d)))]), ballPx=int(m.sum()), ballsMeanLumOnTheHeadFilesStill=round(float(lum[m].mean()), 1), ballPxOverLum200=int((lum[m] > 200).sum()), ballPxUnderLum30=int((lum[m] < 30).sum())))
rep = dict(tool='pipeline/heads/donnie/tripo/lid_edge_rows_by_column.py', named=dict(still=os.path.basename(a.named), sha256=sha(a.named)), marked=dict(still=os.path.basename(a.marked), sha256=sha(a.marked)), tier=rn.get('tier'), headSha256=rn['head']['sha256'], markedCopySha256=rm['head']['sha256'],
           checkout=rn['checkout']['commit'], camera=rn['camera'], px=rn['px'], drawer=rn.get('drawer'), page=rn.get('page'), eyesFromThePicturesLeft=eyes)
if a.out: json.dump(rep, open(a.out, 'w'), indent=1, allow_nan=False)
for e in eyes: print(rep['headSha256'][:8], 'cols %d..%d' % (e['fromColumn'], e['toColumn']), 'lowest', ' '.join(str(v) for v in e['ballsLowestRow']), '| greatest', e['greatestPx'], '@', e['atColumn'], '| ball px', e['ballPx'], 'mean lum', e['ballsMeanLumOnTheHeadFilesStill'], 'over 200:', e['ballPxOverLum200'], 'under 30:', e['ballPxUnderLum30'])
