#!/usr/bin/env python3
"""dark_part_of_each_eye.py: is the dark part of each eye one whole piece in a still (B2892 (2), B2902 (1): two readers call rough's discs
"broken into blocks", "ragged dark blobs", "pale grey irises with the pupil in dark specks")? Read with a whole-ball marked copy
(numpy, PIL, scipy.ndimage; no render).

    python3 dark_part_of_each_eye.py NAMED.png MARKED.png --mark-report MK.json [--lum 60] [--report x.json]

NAMED is a still of ring_still.mjs with the head file; MARKED the same still with pupil_mark.py mark --whole-ball's copy of that head file
(pupil green, iris blue, every other point of the two balls red; a counting copy, never a head file). The tool stops if the cameras
differ, if NAMED is not of the head file MK.json names or MARKED not of its marked copy, or if a still was drawn with changed files.
The ball's px are found as lid_edge.py finds them (a marked px joined to a px of the pupil's or the iris's mark; the lamp's enclosed
highlight taken as the ball); the two eyes are parted at the widest empty gap of columns. The disc is the ball's px where MARKED's green
or blue stands over its red. Lum = 0.299 r + 0.587 g + 0.114 b of NAMED, as the readers' sheets count it. For each eye, from the
picture's left, it says:
  ballPx, discPx                      px of the ball that show, and of them the disc's (pupil and iris marks)
  darkPx, pieces, largestPx           the ball's px that stand under --lum in NAMED, the joined pieces of them (8 ways) and the
                                      largest piece
  darkPxBesideTheBallNotTheBalls      px under --lum within 2 px of the ball that are not the ball's (lid, lash line, socket)
  pxInOtherPieces, otherPieces        px of every piece but the largest, with each piece's box: the specks
  discPxNotDark, ofThemTheHighlight   the disc's px at or over --lum in NAMED, and of them px with every channel over 200 or joined to
                                      such a px through px over --lum (the lamp's highlight)
  discNotDarkMeanColour               the mean colour of the disc's px at or over --lum that are not the highlight's
What it cannot say: how the eye looks, or why a px is pale."""
import argparse, hashlib, json, sys
import numpy as np
from PIL import Image
from scipy import ndimage
ap = argparse.ArgumentParser(); ap.add_argument('named'); ap.add_argument('marked'); ap.add_argument('--mark-report', required=True); ap.add_argument('--report', default='')
ap.add_argument('--lum', type=float, default=60); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
rn, rm = json.load(open(a.named + '.record.json')), json.load(open(a.marked + '.record.json')); M = json.load(open(a.mark_report))
for r in (rn, rm): assert r['checkout'].get('filesThatDifferFromTheCommit', 0) in (0, []), 'a still was drawn with changed files'
assert rn['camera'] == rm['camera'] and rn['px'] == rm['px'], 'the cameras differ'
assert rn['head']['sha256'] == M['readSha256'] and rm['head']['sha256'] == M['sha256'] and M.get('wholeBallMarkedRed'), 'the stills are not of the head file and its whole-ball marked copy'
N = np.asarray(Image.open(a.named).convert('RGB'), float); K = np.asarray(Image.open(a.marked).convert('RGB'), float); H, W = K.shape[:2]
mx, mn = K.max(2), K.min(2); raw = (mx > 24) & (mn < 0.08 * mx); R_, G_, B_ = K[..., 0], K[..., 1], K[..., 2]
marks = ((G_ > 40) & (G_ > 2 * R_) & (G_ > 2 * B_)) | ((B_ > 40) & (B_ > 2 * R_) & (B_ > 2 * G_)); E8 = np.ones((3, 3))
lab, n_ = ndimage.label(raw, structure=E8); keep = np.unique(lab[marks]); ball = np.isin(lab, keep[keep > 0])
holes = ndimage.binary_fill_holes(ball) & ~ball; hl, hn = ndimage.label(holes, structure=E8)
for i in range(1, hn + 1):
    if (K.min(2)[hl == i] > 200).any(): ball |= hl == i
disc = ball & (np.maximum(G_, B_) > R_); lum = N @ np.array([0.299, 0.587, 0.114]); dark = lum < a.lum
big = ball.sum(0) >= 3; cols = np.where(big)[0]; cut = int(cols[int(np.argmax(np.diff(cols)))]) + 1; eyes = []
pale = ~dark; pl, pn = ndimage.label(pale, structure=E8); bright = N.min(2) > 200; hi = np.isin(pl, np.unique(pl[bright & ndimage.binary_dilation(ball, iterations=2)])) & pale
for s, e in ((0, cut), (cut, W)):
    side = np.zeros_like(ball); side[:, s:e] = True; b = ball & side; d = disc & side; near = ndimage.binary_dilation(b, structure=E8, iterations=2) & side
    dk = dark & b; beside = dark & near & ~b; dl, dn = ndimage.label(dk, structure=E8); sizes = ndimage.sum(dk, dl, range(1, dn + 1)) if dn else []
    order = sorted(range(dn), key=lambda i: -sizes[i]); others = []
    for i in order[1:]:
        ys, xs = np.where(dl == i + 1); others.append(dict(px=int(sizes[i]), boxPx=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]))
    nd = d & ~dark; h = nd & hi; rest = nd & ~hi; ys, xs = np.where(b)
    eyes.append(dict(boxPx=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], ballPx=int(b.sum()), discPx=int(d.sum()), darkPx=int(dk.sum()), pieces=int(dn),
                     largestPx=int(sizes[order[0]]) if dn else 0, pxInOtherPieces=int(sum(o['px'] for o in others)), otherPieces=others[:12], darkPxBesideTheBallNotTheBalls=int(beside.sum()),
                     discPxNotDark=int(nd.sum()), ofThemTheHighlight=int(h.sum()), discNotDarkMeanColour=[round(float(v), 1) for v in N[rest].mean(0)] if rest.any() else None))
out = dict(tool='pipeline/heads/donnie/tripo/dark_part_of_each_eye.py', named=dict(still=a.named.split('/')[-1], sha256=sha(a.named)), marked=dict(still=a.marked.split('/')[-1], sha256=sha(a.marked)),
           headSha256=rn['head']['sha256'], markedCopySha256=rm['head']['sha256'], checkout=rn['checkout']['commit'], camera=rn['camera'], px=rn['px'], face=rn.get('face'), state=rn.get('state'),
           eyeShapesThePageHadSet=rn.get('eyeShapesThePageHadSet'), lumUnder=a.lum, eyesFromThePicturesLeft=eyes)
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps(out))
