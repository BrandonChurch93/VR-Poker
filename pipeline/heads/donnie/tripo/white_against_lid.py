#!/usr/bin/env python3
"""white_against_lid.py: a READER. On one of ring_still.mjs's stills, each eye's white as the page drew it against the lower lid's skin next
under it (numpy, PIL; held_px_trace.py does the tracing). The lead's B2319 (4). It changes nothing and judges nothing.

    python3 white_against_lid.py --still S.png --glb HEAD.glb [--pale 90] [--under 8] [--out r.json]

Per ball (eyeball_L, eyeball_R): every px the page drew from that ball's draw (held_px_trace.py's rule) is found (a coarse scan, then every
px of the box round the hits). THE WHITE is the ball's px whose lum in the still is --pale (90 of 255) or more: the disc, the ring and the
pupil are darker than that in every still read so far; a white drawn darker than --pale would be left out, and the count of the ball's px
under --pale is said so that shows. Said: the white's px, its mean colour and lum, and the same for the half toward the nose and the outer
half. THE LID UNDER IT: on every px column that holds a px of the white, the --under (8) px of the head's skin next under the ball's lowest
px; their mean colour and lum. And the white's lum over the lid's.
"""
import argparse, hashlib, json, os, subprocess, sys, tempfile
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--pale', type=float, default=90.0); ap.add_argument('--under', type=int, default=8); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); rec = json.load(open(a.still + '.record.json')); w, h = rec['px'] if isinstance(rec['px'], list) else (1280, 720); LUM = np.array([0.2126, 0.7152, 0.0722])
def trace(pxs):
    with tempfile.NamedTemporaryFile(suffix='.json', delete=False) as t: out = t.name
    r = subprocess.run([sys.executable, os.path.join(HERE, 'held_px_trace.py'), '--still', a.still, '--glb', a.glb, '--px', ';'.join('%d,%d' % p for p in pxs), '--out', out], capture_output=True, text=True)
    if r.returncode: sys.exit('held_px_trace.py: ' + r.stderr[-600:])
    d = json.load(open(out)); os.unlink(out); return d
draw = lambda p: (p.get('drawnByThatRule') or {}).get('draw')
coarse = trace([(x, y) for x in range(w // 4, 3 * w // 4, 6) for y in range(h // 5, 3 * h // 5, 4)])
out = dict(tool='pipeline/heads/donnie/tripo/white_against_lid.py', still=os.path.basename(a.still), stillSha256=sha(a.still), head=os.path.basename(a.glb), headSha256=sha(a.glb), checkout=rec.get('checkout'), tier=rec.get('tier'),
           camera=rec.get('camera'), lights=rec.get('lights'), check=coarse.get('check'), rules=dict(whiteIsABallsPxOfLumAtLeast=a.pale, lidIsThisManySkinPxUnderTheBall=a.under), balls={})
for ball in ('eyeball_L', 'eyeball_R'):
    hits = [p['at'] for p in coarse['px'] if draw(p) == ball]
    if not hits: out['balls'][ball] = dict(says='no px of this ball found'); continue
    x0 = min(q[0] for q in hits) - 8; x1 = max(q[0] for q in hits) + 8; y0 = min(q[1] for q in hits) - 6; y1 = max(q[1] for q in hits) + 6 + a.under + 4
    t = trace([(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]); col = {}
    for p in t['px']: col.setdefault(p['at'][0], []).append(p)
    white = []; lid = []; dark = 0; xs = []
    for x, ps in col.items():
        ps.sort(key=lambda p: p['at'][1]); bl = [p for p in ps if draw(p) == ball]
        if not bl: continue
        pale = [p for p in bl if float(np.array(p['colour'][:3], float) @ LUM) >= a.pale]; dark += len(bl) - len(pale)
        if not pale: continue
        white += [(x, p['colour'][:3]) for p in pale]; xs.append(x)
        lid += [p['colour'][:3] for p in ps if p['at'][1] > bl[-1]['at'][1] and draw(p) == 'head'][:a.under]
    if not white: out['balls'][ball] = dict(says='no px of the white found', ballsPxUnderPale=dark); continue
    W = np.array([c for _, c in white], float); X = np.array([x for x, _ in white]); L = np.array(lid, float); mid = (min(xs) + max(xs)) / 2
    nose_is_low_x = ball == 'eyeball_L'            # which half is toward the nose is said by the px x of the two balls below, not taken for granted
    say = lambda A: dict(px=int(len(A)), colour=A.mean(0).round().astype(int).tolist(), lum=round(float((A @ LUM).mean()), 1)) if len(A) else dict(px=0)
    out['balls'][ball] = dict(boxPx=[x0, y0, x1, y1], white=say(W), whiteAtLowerPxX=say(W[X < mid]), whiteAtHigherPxX=say(W[X >= mid]), ballsPxUnderPale=dark, lidUnderIt=say(L),
                              whitesLumOverTheLids=round(float((W @ LUM).mean() / (L @ LUM).mean()), 3) if len(L) else None, middlePxX=round(float(mid), 1))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
for b, v in out['balls'].items(): print(b, json.dumps({k: v[k] for k in v if k != 'boxPx'}))
