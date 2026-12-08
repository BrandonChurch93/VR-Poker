"""covered_px.py: which px of the head another draw of the page covers (numpy and PIL; no render).

    python3 covered_px.py --page PAGE.png --alone ALONE.png [--box x0,y0,x1,y1] [--over 40] [--chroma 20] --report R.json

PAGE is a still of seat_pair.mjs; ALONE is the same still drawn with --wall (every draw that is not under the head's mount hidden, the
background pure magenta: not a proof, a reading aid). Both must come from one checkout, one head file, one face, one camera.
A px is the head's when ALONE is not the wall's colour there (the wall's colour: the most common colour of ALONE, within 8 a channel). It is covered when PAGE differs there from ALONE by more than --over on any
channel. The covered px are parted in two by their chroma in PAGE (CIE Lab, D65, sRGB): at or over --chroma "coloured" (skin, cloth with
colour), under it "grey" (black, white and grey cloth). For each part: the count, the box, the mean Lab and the spread (standard deviation) of
L in PAGE, and beside it the mean Lab and the spread of L the head's own px have at the same places in ALONE.
"""
import argparse, hashlib, json
import numpy as np
from PIL import Image

def lab(srgb):
    c = srgb.astype(float) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    x = lin @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(x > 216 / 24389, np.cbrt(x), (24389 / 27 * x + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)

def part(mask, lp, la):
    n = int(mask.sum())
    if not n: return dict(px=0)
    ys, xs = np.nonzero(mask)
    r = lambda v: [round(float(t), 2) for t in v]
    return dict(px=n, box=[int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1],
                inThePage=dict(meanLab=r(lp[mask].mean(0)), spreadOfL=round(float(lp[mask][:, 0].std()), 2)),
                theHeadsOwnPxThereAlone=dict(meanLab=r(la[mask].mean(0)), spreadOfL=round(float(la[mask][:, 0].std()), 2)))

ap = argparse.ArgumentParser()
for k in ('page', 'alone', 'report'): ap.add_argument('--' + k, required=True)
ap.add_argument('--box', default=''); ap.add_argument('--over', type=int, default=40); ap.add_argument('--chroma', type=float, default=20.0)
a = ap.parse_args()
P = np.asarray(Image.open(a.page).convert('RGB')).astype(int); A = np.asarray(Image.open(a.alone).convert('RGB')).astype(int)
if P.shape != A.shape: raise SystemExit('the two stills are not one size')
box = [int(v) for v in a.box.split(',')] if a.box else [0, 0, P.shape[1], P.shape[0]]
inbox = np.zeros(P.shape[:2], bool); inbox[box[1]:box[3], box[0]:box[2]] = True
cols, counts = np.unique(A.reshape(-1, 3), axis=0, return_counts=True); wallCol = cols[counts.argmax()]  # the wall: the still's most common colour
wall = np.abs(A - wallCol).max(-1) <= 8
head = ~wall & inbox
cov = head & (np.abs(P - A).max(-1) > a.over)
lp = lab(P); la = lab(A); chroma = np.hypot(lp[..., 1], lp[..., 2])
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
out = dict(tool='pipeline/heads/donnie/tripo/covered_px.py', page=dict(file=a.page.split('/')[-1], sha256=sha(a.page)),
           alone=dict(file=a.alone.split('/')[-1], sha256=sha(a.alone), notAProof='every draw that is not under the head\'s mount hidden, magenta behind'),
           wallColour=[int(v) for v in wallCol], box=box, over=a.over, chromaLine=a.chroma, theHeadsPxInTheBox=int(head.sum()), covered=int(cov.sum()),
           coveredAndColoured=part(cov & (chroma >= a.chroma), lp, la), coveredAndGrey=part(cov & (chroma < a.chroma), lp, la))
json.dump(out, open(a.report, 'w'), indent=1); print(json.dumps(out))
