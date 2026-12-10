#!/usr/bin/env python3
"""under_lip_normals_px.py <tier> <before folder> <after folder> <out.png> -- N7 of under_lip_normals.bars.txt: COUNTS, NO BAR.
For every still the two draws share: px that differ at all, their box, the greatest difference in levels, how many paler and how
many darker in the make by more than 3.0 Lum (Rec. 709 of 255), the greatest each way, and where the named points stand in px (the
after draw's weights.jsonl, the page's own mesh and camera). Then ONE picture for the lead, named openly (not a blind sheet): for
the close and the seat still at rest and at the laugh, the place of the points (film 5982; rough the middle of 1698 and 1776) cut
from the before and the after still at drawn size and enlarged by whole px (close 96 x 72 px by 5, seat 48 x 36 px by 10), before
on the left, after on the right. The stills are opened for reading alone."""
import hashlib, json, os, sys, numpy as np
from PIL import Image, ImageDraw
tier, A, B, outp = sys.argv[1:5]
WA = {os.path.basename(json.loads(l)['cell']): json.loads(l) for l in open(A + '/weights.jsonl')}
WB = {os.path.basename(json.loads(l)['cell']): json.loads(l) for l in open(B + '/weights.jsonl')}
lum = lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
box = lambda m: (lambda ys, xs: 'x %d..%d y %d..%d' % (xs.min(), xs.max(), ys.min(), ys.max()) if len(xs) else 'none')(*np.nonzero(m))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
centre = [5982] if tier == 'film' else [1698, 1776]; cells = []
for nm in sorted(WB):
    if nm not in WA: print('%s: not in the before draw' % nm); continue
    a = np.asarray(Image.open(A + '/' + nm).convert('RGB')).astype(float); b = np.asarray(Image.open(B + '/' + nm).convert('RGB')).astype(float)
    assert a.shape == b.shape == (720, 1280, 3)
    px = {int(k): v for k, v in WB[nm]['foldRead']['fourPx'].items()}; df = np.abs(a - b).max(2); dl = lum(b) - lum(a); d = df > 0
    counted = any(k in nm for k in ('_rest', '_laugh'))
    print('%s%s' % (nm, '' if counted else '   (beside: not one of the four stills of N7)'))
    print('   before sha256 %s | after sha256 %s' % (sha(A + '/' + nm), sha(B + '/' + nm)))
    print('   the page: tick %s, line %s, action %s; shapes in the two draws equal: %s; named points px: %s' % (WB[nm]['tick'], WB[nm]['lineId'], WB[nm]['action'], WA[nm]['shapes'] == WB[nm]['shapes'], json.dumps(px)))
    print('   px that differ at all: %d of 921600; box %s; greatest %d levels; paler by over 3.0 Lum %d (greatest %+.1f), darker by over 3.0 Lum %d (greatest %+.1f); differing by over 10 levels %d' % (d.sum(), box(d), df.max(), (dl > 3).sum(), dl.max(), (dl < -3).sum(), dl.min(), (df > 10).sum()))
    if counted:
        cx = float(np.mean([px[k][0] for k in centre])); cy = float(np.mean([px[k][1] for k in centre])); w, h, z = (96, 72, 5) if '_close_' in nm else (48, 36, 10)
        x0 = int(round(cx)) - w // 2; y0 = int(round(cy)) - h // 2
        print('   the cut for the lead: x %d..%d y %d..%d, enlarged by %d; px that differ inside the cut: %d' % (x0, x0 + w - 1, y0, y0 + h - 1, z, d[y0:y0 + h, x0:x0 + w].sum()))
        cells.append((nm, [Image.fromarray(v[y0:y0 + h, x0:x0 + w].astype(np.uint8)).resize((w * z, h * z), Image.NEAREST) for v in (a, b)]))
sheet = Image.new('RGB', (2 * 480 + 30, len(cells) * (360 + 24) + 6), (255, 255, 255)); dr = ImageDraw.Draw(sheet)
for r, (nm, (ia, ib)) in enumerate(cells):
    y = 6 + r * 384; dr.text((10, y), '%s   left: BEFORE (placed)   right: AFTER (the make)' % nm, fill=(0, 0, 0)); sheet.paste(ia, (10, y + 16)); sheet.paste(ib, (500, y + 16))
sheet.save(outp); print('the picture for the lead: %s, %d x %d px, %d B, sha256 %s' % (os.path.basename(outp), sheet.size[0], sheet.size[1], os.path.getsize(outp), sha(outp)))
