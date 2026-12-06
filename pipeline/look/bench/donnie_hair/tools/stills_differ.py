"""Two stills of the same frame (game_three_views.mjs), px by px: how many px change anywhere in the whole frame, and inside named boxes.

  python3 -B stills_differ.py --a plain.png --b other.png [--box name=x0,y0,x1,y1 ...] [--dark 60] [--json out.json] [--sheet out.jpg]

Whole frame: px that differ at all, px with a step over 8 and over 30 of 255 (the largest of the three channels), the largest step, the
box round every px that differs, and the mean rgb of both stills over the px that differ. For each --box: the same, and the px that are
dark (r + g + b under --dark) in --a, how many of them are still dark in --b, and both stills' mean rgb over them.
The records beside the stills (.record.json) are read for what was drawn (head file's sha256, the page, shadows pinned off or not).
--sheet: a | b | the px that differ over 8 in red on b, each box cut out (or the box round the difference), no words on the picture."""
import sys, json, argparse, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--box', action='append', default=[]); ap.add_argument('--dark', type=int, default=60)
ap.add_argument('--json'); ap.add_argument('--sheet'); a = ap.parse_args()
A = np.asarray(Image.open(a.a).convert('RGB')).astype(int); B = np.asarray(Image.open(a.b).convert('RGB')).astype(int); assert A.shape == B.shape, 'the stills are not of one size'
D = np.abs(A - B).max(2)
def rec(p):
    f = p + '.record.json'
    if not os.path.exists(f): return None
    r = json.load(open(f)); return {'head': r.get('head'), 'page': r.get('page'), 'shadowsPinnedOff': r.get('shadowsPinnedOff'), 'lightsWhoseShadowWasPinnedOff': (r.get('asDrawn') or {}).get('lightsWhoseShadowWasPinnedOff'), 'checkout': r.get('checkout'), 'camera': r.get('camera'), 'view': r.get('view')}
def read(m):
    d = D[m]; any_ = D > 0; yy, xx = np.where(any_ & m)
    return {'px': int(m.sum()), 'pxThatDifferAtAll': int((d > 0).sum()), 'pxWithAStepOver8': int((d > 8).sum()), 'pxWithAStepOver30': int((d > 30).sum()), 'largestStep': int(d.max()) if d.size else 0,
            'boxRoundThePxThatDiffer': [int(xx.min()), int(yy.min()), int(xx.max()), int(yy.max())] if len(xx) else None,
            'meanRgbOverThePxThatDiffer': {'a': [round(float(v), 1) for v in A[any_ & m].mean(0)], 'b': [round(float(v), 1) for v in B[any_ & m].mean(0)]} if len(xx) else None}
whole = np.ones(D.shape, bool); out = {'a': {'still': os.path.basename(a.a), **(rec(a.a) or {})}, 'b': {'still': os.path.basename(a.b), **(rec(a.b) or {})}, 'frame': [int(A.shape[1]), int(A.shape[0])], 'whole': read(whole), 'boxes': {}}
boxes = []
for item in a.box:
    name, v = item.split('='); x0, y0, x1, y1 = [int(t) for t in v.split(',')]; m = np.zeros(D.shape, bool); m[y0:y1 + 1, x0:x1 + 1] = True; dk = m & (A.sum(2) < a.dark); o = read(m)
    o.update({'box': [x0, y0, x1, y1], 'darkPxInA': int(dk.sum()), 'ofThemStillDarkInB': int((dk & (B.sum(2) < a.dark)).sum()), 'darkPxInB': int((m & (B.sum(2) < a.dark)).sum()),
              'meanRgbOverTheDarkPxOfA': {'a': [round(float(v), 1) for v in A[dk].mean(0)], 'b': [round(float(v), 1) for v in B[dk].mean(0)]} if dk.any() else None}); out['boxes'][name] = o; boxes.append((x0, y0, x1, y1))
print(json.dumps(out, indent=1))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
if a.sheet:
    if not boxes and out['whole']['boxRoundThePxThatDiffer']: boxes = [tuple(out['whole']['boxRoundThePxThatDiffer'])]
    if not boxes: boxes = [(0, 0, A.shape[1] - 1, A.shape[0] - 1)]
    rows = []
    for x0, y0, x1, y1 in boxes:
        pad = 40; x0 = max(0, x0 - pad); y0 = max(0, y0 - pad); x1 = min(A.shape[1] - 1, x1 + pad); y1 = min(A.shape[0] - 1, y1 + pad)
        C = B.copy(); C[D > 8] = (255, 0, 0); cell = np.hstack([A[y0:y1 + 1, x0:x1 + 1], np.full((y1 - y0 + 1, 4, 3), 60), B[y0:y1 + 1, x0:x1 + 1], np.full((y1 - y0 + 1, 4, 3), 60), C[y0:y1 + 1, x0:x1 + 1]]).astype(np.uint8)
        im = Image.fromarray(cell); k = min(3.0, 1500 / im.width); rows.append(im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS))
    W = max(r.width for r in rows); sh = Image.new('RGB', (W, sum(r.height for r in rows) + 4 * (len(rows) - 1)), (60, 60, 60)); y = 0
    for r in rows: sh.paste(r, (0, y)); y += r.height + 4
    sh.save(a.sheet, quality=88); print(a.sheet, sh.size)
