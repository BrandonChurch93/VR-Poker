#!/usr/bin/env python3
"""white_sides.py: how much of each eye's white a still shows on the nose side and on the outer side of its disc, and how wide and high
each eye stands open (numpy, PIL, scipy; no render).

    python3 white_sides.py --pair NAME=MARKED.png,PLAIN.png [--pair ..] [--report r.json]

WHY (B2072 (2), (3)): both readers read the trial under his disc's right eye as standing wider open with white on both sides (666 px of
white on its outer side against 234 on the named pair). This is the count behind a row for it, on the page's own stills.
Each pair is two stills of ONE camera and ONE head but for the balls' colours: MARKED is drawn with pupil_mark.py's whole-ball copy of the
head (the white red, the pupil green, the iris blue, lit like the ball), PLAIN with the head itself. A ball's px and its kind are taken by
white_parts.py's own rule (marks: a px where the two stills differ by over 8 in a channel, kind by MARKED's strongest channel, kept only
when joined to a pupil's or an iris's px). The eyes are parted at the widest empty gap of columns; the nose side of each eye is the side
toward that gap.
Said per eye, from the picture's left: the ball's px (the opening as the page shows it), its box, how wide and how high; the disc's px
(pupil and iris) and its box; the white's px in the columns past the disc's last column on the nose side and on the outer side, and the
white's px above and below the disc in the disc's own columns; on the three rows about the disc's middle row, the white's width in px on
each side (the middle of the three).
What it does not say: how the eye looks.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from white_parts import marks

ap = argparse.ArgumentParser(); ap.add_argument('--pair', action='append', required=True); ap.add_argument('--differ-over', type=float, default=8.0); ap.add_argument('--report', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); rec = lambda p: json.load(open(p + '.record.json')) if os.path.exists(p + '.record.json') else {}
out = dict(tool='pipeline/heads/donnie/tripo/white_sides.py', pairs={})
for pr in a.pair:
    name, files = pr.split('=', 1); mkp, plp = files.split(','); assert '/references/' not in os.path.abspath(mkp) + os.path.abspath(plp)
    mk = np.asarray(Image.open(mkp).convert('RGB'), float); pl = np.asarray(Image.open(plp).convert('RGB'), float); red, green, blue, ball = marks(mk, pl, a.differ_over)
    cols = np.where(ball.any(0))[0]; cut = int(cols[int(np.argmax(np.diff(cols)))]) + 1; eyes = []
    for side, (s, e) in (('left', (int(cols[0]), cut)), ('right', (cut, int(cols[-1]) + 1))):
        m = np.zeros_like(ball); m[:, s:e] = True; b = ball & m; w = red & m; d = (green | blue) & m; ys, xs = np.nonzero(b); dy, dx = np.nonzero(d); wx = np.nonzero(w)[1]
        nose_right = side == 'left'                                              # the picture's left eye's nose side is toward the picture's right
        hi = wx > dx.max(); lo = wx < dx.min(); mid = int(round(dy.mean())); runs = {'hi': [], 'lo': []}
        for y in (mid - 1, mid, mid + 1):
            row = np.nonzero(w[y])[0]; runs['hi'].append(int((row > dx.max()).sum())); runs['lo'].append(int((row < dx.min()).sum()))
        nose, outer = ('hi', 'lo') if nose_right else ('lo', 'hi')
        eyes.append(dict(eye='the picture\'s ' + side, ballPx=int(b.sum()), ballBox=[int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], openWidePx=int(xs.max() - xs.min() + 1), openHighPx=int(ys.max() - ys.min() + 1),
                         openHighAtTheDiscsMiddleColumnPx=int(b[:, int(round(dx.mean()))].sum()), discPx=int(d.sum()), discBox=[int(dx.min()), int(dy.min()), int(dx.max()) + 1, int(dy.max()) + 1], whitePx=int(w.sum()),
                         whitePxOnTheNoseSideOfTheDisc=int((hi if nose_right else lo).sum()), whitePxOnTheOuterSideOfTheDisc=int((lo if nose_right else hi).sum()), whitePxAboveOrBelowTheDisc=int((~hi & ~lo).sum()),
                         whiteWidePxOnTheDiscsMiddleRows=dict(noseSide=int(np.median(runs[nose])), outerSide=int(np.median(runs[outer])))))
    r = rec(mkp); out['pairs'][name] = dict(marked=dict(still=os.path.basename(mkp), sha256=sha(mkp), headSha256=(r.get('head') or {}).get('sha256')), plain=dict(still=os.path.basename(plp), sha256=sha(plp), headSha256=(rec(plp).get('head') or {}).get('sha256')), camera=r.get('camera'), drawer=r.get('drawer'), eyes=eyes)
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
for n, p in out['pairs'].items():
    for e in p['eyes']: print(n, json.dumps({k: v for k, v in e.items()}))
