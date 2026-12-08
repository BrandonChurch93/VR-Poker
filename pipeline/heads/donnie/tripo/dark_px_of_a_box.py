#!/usr/bin/env python3
"""dark_px_of_a_box.py: a READER (numpy, PIL; no render). In each named box of a picture it counts the px that
ring_and_middle_at_the_copys_size.py counts as darkPxOfTheBox (r under 115 and g under 95, of 255), and says how they lie:

    python3 dark_px_of_a_box.py --picture P.png --boxes "left=x0,y0,x1,y1;right=x0,y0,x1,y1" [--out J.json]

  darkPx            px of the box with r under 115 and g under 95
  widestRowPx       the most such px in one row of the box
  tallestColumnPx   the most such px in one column of the box
  darkBox           the least box that holds them, in the picture's px
What it cannot say: which px are the ball's and which a lid's or a lash's; how the eye looks; anything outside the boxes.
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--picture', required=True); ap.add_argument('--boxes', required=True); ap.add_argument('--out'); a = ap.parse_args()
im = np.asarray(Image.open(a.picture).convert('RGB')).astype(float); out = {}
for part in a.boxes.split(';'):
    n, b = part.split('='); x0, y0, x1, y1 = [int(v) for v in b.split(',')]; c = im[y0:y1, x0:x1]; m = (c[..., 0] < 115) & (c[..., 1] < 95); ys, xs = np.nonzero(m)
    out[n] = dict(box=[x0, y0, x1, y1], darkPx=int(m.sum()), widestRowPx=int(m.sum(1).max()), tallestColumnPx=int(m.sum(0).max()),
                  darkBox=[int(x0 + xs.min()), int(y0 + ys.min()), int(x0 + xs.max()) + 1, int(y0 + ys.max()) + 1] if len(xs) else None)
doc = dict(tool='pipeline/heads/donnie/tripo/dark_px_of_a_box.py', picture=dict(file=os.path.basename(a.picture), sha256=hashlib.sha256(open(a.picture, 'rb').read()).hexdigest()), eyes=out)
rec = a.picture + '.record.json'
if os.path.exists(rec):
    r = json.load(open(rec)); doc['record'] = dict(headSha256=r.get('head', {}).get('sha256'), checkout=r.get('checkout', {}).get('commit'), drawerAsked=r.get('drawerAsked'), lookJsonSha256=r.get('lookJsonSha256'))
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
print(json.dumps(doc))
