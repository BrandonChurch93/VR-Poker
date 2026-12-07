#!/usr/bin/env python3
"""white_two_readers.py: the two readers of Donnie's white on ONE still, with the lum gate at each value named (the lead, B2009 (5)).

    python3 white_two_readers.py --named NAMED.png --marked WB.png [--gates 95,80] [--top 215] [--box 68,56] [--report r.json]

NAMED and WB are two stills of one camera (ring_still.mjs), WB of the whole-ball marked copy (pupil_mark.py mark --whole-ball), as
white_parts.py read takes them. Per eye, from the picture's left:
  this folder's reader (white_parts.py read): the white's px are the ball's px that the marked still shows red; the middle value of the
      8 bit lum (0.2126 R + 0.7152 G + 0.0722 B) over ALL of them, no gate.
  the light's builder's rule, as he wrote it (world_light_m193, 6:52 PM MT): a fixed box over the eye, the px in it whose lum lies from
      the gate to --top (215), the middle value of their lum. His boxes are 60 by 50 px of a 640 px high still at 26.3; here the box is
      --box (68 by 56 px of a 720 px high still: the same reach) set on the middle of the ball's px. His own still is not this one.
For each gate it says how many px of the box pass, how many of those lie on the white by the marks and how many do not (lid, skin, iris),
and the middle lum of each lot. It judges nothing.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from white_parts import marks, LUM
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--named', required=True); ap.add_argument('--marked', required=True); ap.add_argument('--gates', default='95,80'); ap.add_argument('--top', type=float, default=215.0); ap.add_argument('--box', default='68,56'); ap.add_argument('--report'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); rec = lambda p: json.load(open(p + '.record.json')) if os.path.exists(p + '.record.json') else {}
nm = np.asarray(Image.open(a.named).convert('RGB'), float); mk = np.asarray(Image.open(a.marked).convert('RGB'), float); red, green, blue, ball = marks(mk, nm); lum = nm @ LUM; bw, bh = [int(v) for v in a.box.split(',')]
cols = np.where(ball.any(0))[0]; cut = int(cols[int(np.argmax(np.diff(cols)))]) + 1; md = lambda v: round(float(np.median(v)), 1) if len(v) else None; eyes = []
for (s, e) in ((int(cols[0]), cut), (cut, int(cols[-1]) + 1)):
    w = np.zeros_like(red); w[:, s:e] = red[:, s:e]; b = np.zeros_like(ball); b[:, s:e] = ball[:, s:e]; ys, xs = np.where(b); cx, cy = int(round((xs.min() + xs.max()) / 2)), int(round((ys.min() + ys.max()) / 2))
    box = np.zeros_like(red); box[cy - bh // 2:cy + bh // 2, cx - bw // 2:cx + bw // 2] = True; row = dict(thisFoldersReader=dict(whitePx=int(w.sum()), middleLum=md(lum[w]), lowestTenthAndHighestTenth=[round(float(v), 1) for v in np.percentile(lum[w], [10, 90])]), box=[cx - bw // 2, cy - bh // 2, cx + bw // 2, cy + bh // 2], whitePxInTheBox=int((w & box).sum()), theLightsBuildersRule={})
    for g in [float(v) for v in a.gates.split(',')]:
        p = box & (lum >= g) & (lum <= a.top)
        row['theLightsBuildersRule']['gate %g to %g' % (g, a.top)] = dict(pxThatPass=int(p.sum()), middleLum=md(lum[p]), ofThemOnTheWhite=int((p & w).sum()), theirMiddleLum=md(lum[p & w]), ofThemNotOnTheWhite=int((p & ~w).sum()), theirMiddleLum_=md(lum[p & ~w]), whitePxOfTheBoxLeftOut=int((w & box & ~p).sum()))
    eyes.append(row)
r = rec(a.named); rep = dict(tool='pipeline/heads/donnie/tripo/white_two_readers.py', named=dict(still=os.path.basename(a.named), sha256=sha(a.named), headSha256=(r.get('head') or {}).get('sha256'), checkout=(r.get('checkout') or {}).get('commit')), marked=dict(still=os.path.basename(a.marked), sha256=sha(a.marked), headSha256=(rec(a.marked).get('head') or {}).get('sha256')), camera=r.get('camera'), tier=r.get('tier'), eyesFromThePicturesLeft=eyes)
print(json.dumps(rep, indent=1))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
