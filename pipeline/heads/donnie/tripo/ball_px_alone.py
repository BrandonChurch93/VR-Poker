#!/usr/bin/env python3
"""Single px of the ball's colour in the skin: a print for the rough lids' speck rows (B1824 (1), (2)).

    python3 ball_px_alone.py --pair NAME=HEAD_STILL.png,COUNTING_COPY_STILL.png [--pair ...] [--box x0,y0,x1,y1] --out r.json

The two stills of a pair are drawn from the same place with the head file and with its whole-ball counting copy, whose skin and mouth
are the head file's own and whose balls alone carry other colours. A px that differs between the two therefore carries the ball's
colour. This lists the differing px that have no differing px above, under, left or right of them (a px alone), inside the box, with
the colour in each still; and the count of all differing px in the box. It judges nothing and reads no bar. Each still's record
(.record.json beside it) gives the drawer, the head file and the commit it was drawn from.
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--pair', action='append', required=True); ap.add_argument('--box', default='440,300,660,440'); ap.add_argument('--out', required=True); a = ap.parse_args()
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); LUM = np.array([0.2126, 0.7152, 0.0722]); rep = dict(tool='pipeline/heads/donnie/tripo/ball_px_alone.py', boxPx=[x0, y0, x1, y1], pairs={})
for item in a.pair:
    name, files = item.split('=', 1); fa, fb = files.split(','); A = np.asarray(Image.open(fa).convert('RGB')).astype(int); Bm = np.asarray(Image.open(fb).convert('RGB')).astype(int); D = np.abs(A - Bm).sum(2) > 0; ra = json.load(open(fa + '.record.json')); rb = json.load(open(fb + '.record.json'))
    alone = [dict(px=[int(x), int(y)], headFilesStill=A[y, x].tolist(), countingCopysStill=Bm[y, x].tolist(), lumaInTheHeadFilesStill=round(float(A[y, x] @ LUM), 1), lumaOfTheFourBeside=[round(float(A[yy, xx] @ LUM), 1) for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1))])
             for y in range(y0, y1 + 1) for x in range(x0, x1 + 1) if D[y, x] and not (D[y - 1, x] or D[y + 1, x] or D[y, x - 1] or D[y, x + 1])]
    rep['pairs'][name] = dict(drawer=ra.get('drawerAsked'), headFilesStill=dict(file=os.path.basename(fa), sha256=sha(fa), headSha256=ra['head']['sha256']), countingCopysStill=dict(file=os.path.basename(fb), sha256=sha(fb), headSha256=rb['head']['sha256']), checkout=ra['checkout'], camera=ra['camera'], face=ra.get('face'),
                              pxThatDifferInTheBox=int(D[y0:y1 + 1, x0:x1 + 1].sum()), pxAlone=len(alone), alone=alone)
    print(name, 'drawer', ra.get('drawerAsked'), '| px that differ in the box', rep['pairs'][name]['pxThatDifferInTheBox'], '| px alone', len(alone), [(q['px'], q['lumaInTheHeadFilesStill']) for q in alone])
json.dump(rep, open(a.out, 'w'), indent=1)
