#!/usr/bin/env python3
"""mustache_on_the_page.py: a READER. The mustache's colour, thickness and ends on one of ring_still.mjs's stills, and on a /tmp copy of
the approved sheet F3, by one set of measures (numpy, PIL, scipy; held_px_trace.py does the tracing). It changes nothing and judges nothing.

    python3 mustache_on_the_page.py --still S.png --glb HEAD.glb --lips LIPS.json [--dark 90] [--keep K.npz | --kept K.npz]
                                    [--also name=OTHER.png,name=OTHER2.png] [--out r.json]
    python3 mustache_on_the_page.py --sheet /tmp/COPY_OF_F3.png --box x0,y0,x1,y1 --line-y Y [--pick 0] [--out r.json]

WHICH PX ARE THE MUSTACHE
  on a still   every px of a box round the mouth is traced (held_px_trace.py's rule: the triangle the page drew there). A px is the
               mustache's when that triangle is the head's skin (it owns texels) and the head's own paint there is darker than --dark
               (lum 90 of 255; lips_on_the_page.py's rule without its limit to above the lips' line, so the hanging ends count). The box
               is laid from LIPS.json (lips_on_the_page.py on the same still): 0.80 of the mustache's rest width each side of the middle
               column, from 0.36 of it over the upper lip's lowest row to 0.24 under.
  on the sheet sheet_mustache.py's rule: px under lum 125 whose red stands under 45 over their blue, joined; the --pick'th patch by size.
               (A sheet has no triangles, so the two rules are not one rule: the sheet's takes the dark grey-brown px, the still's takes
               every px of the mustache's paint whatever the page made of it.)
               --keep writes the traced px (which are the mustache's, and their paint) so that --kept reads them again without tracing;
               a kept file is taken only for the same still, head file, box and --dark.
               --also: other stills of the SAME view and the same shapes (light_parts_still.mjs's stills with one part of the light or
               of the skin's material taken away): the mustache's px of --still are read in each, as drawn (theSamePxInOtherStillsOfTheSameView:
               mean colour, lum, green over red, the lum over the paint's and over --still's). The page's tone curve is not undone.
THE MOUTH'S LINE: the px row next under the upper lip's lowest row on the middle column (at rest the lips' seam; in the laugh the upper
lip's lower edge). On a still from LIPS.json; on the sheet handed in (--line-y, from sheet_lip_rows.py).
SAID
  px, box, widthPx
  onThePage / onTheSheet   mean colour, lum (0.2126 R + 0.7152 G + 0.0722 B) and green over red of the mustache's px as drawn
  inTheHeadsOwnPaint       (still only) the same of the head's own paint with no light on those px, and the drawn lum over the paint's
  meanHeightOverTheMiddleHalfOfTheWidth   px rows, and as part of the width
  ends.pictureLeft / pictureRight   lowestY: the lowest row of the mustache in the outer 0.15 of the width on that side;
               hangsUnderTheMouthsLine: that row less the mouth's line, in px and as part of the width;
               heightAt: the mustache's rows on the columns 0.03, 0.06 and 0.10 of the width in from the end (the median of 3 columns),
               as parts of the width;
               widthOfTheTip: how wide the mustache stands (the run of its px nearest the column of the end's lowest px) on the rows
               0.02, 0.04 and 0.06 of the width over the end's lowest row, as parts of the width (a blunt end is wide just over its
               lowest row, a pointed end is narrow there);
  pxUnderTheMouthsLine     how many of the mustache's px lie under the mouth's line, and as part of all of them
WHAT IT DOES NOT SAY: how the mustache looks; which lamp or grade made the page's colour of the paint's.
"""
import argparse, hashlib, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); LUM = np.array([0.2126, 0.7152, 0.0722])
ap = argparse.ArgumentParser(); ap.add_argument('--still'); ap.add_argument('--glb'); ap.add_argument('--lips'); ap.add_argument('--json'); ap.add_argument('--dark', type=float, default=90.0)
ap.add_argument('--sheet'); ap.add_argument('--box'); ap.add_argument('--line-y', type=int); ap.add_argument('--pick', type=int, default=0); ap.add_argument('--keep', default=''); ap.add_argument('--kept', default=''); ap.add_argument('--also', default=''); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
col = lambda v: dict(meanColour=[round(float(c), 1) for c in v], lum=round(float(v @ LUM), 1), greenOverRed=round(float(v[1] / v[0]), 3))
def measures(m, x0, y0, line):
    """m: the mustache's px in a box whose top left px is (x0, y0); line: the mouth's line, a px row of the picture."""
    cs = np.nonzero(m.any(0))[0]; rs = np.nonzero(m.any(1))[0]; c0, c1 = int(cs.min()), int(cs.max()); wd = c1 - c0 + 1; cx = (c0 + c1) / 2.0
    hts = m.sum(0); mid = float(hts[int(round(cx - wd / 4)):int(round(cx + wd / 4)) + 1].mean()); ends = {}
    for nm, sgn, c in (('pictureLeft', 1, c0), ('pictureRight', -1, c1)):
        part = m[:, c:c + int(round(0.15 * wd))] if sgn > 0 else m[:, c - int(round(0.15 * wd)) + 1:c + 1]; low = int(np.nonzero(part.any(1))[0].max()) + y0
        at = {}
        for f in (0.03, 0.06, 0.10):
            k = c + sgn * int(round(f * wd)); at['%.2f' % f] = round(float(np.median(hts[k - 1:k + 2])) / wd, 4)
        tip = {}; xl = int(np.nonzero(part[low - y0])[0][0]) + (c if sgn > 0 else c - int(round(0.15 * wd)) + 1)        # a px of the end's lowest row
        for f in (0.02, 0.04, 0.06):
            row = m[low - y0 - int(round(f * wd))]; on = np.nonzero(row)[0]; l = r = int(on[np.argmin(np.abs(on - xl))])        # the px of that row nearest the tip's column
            while l > 0 and row[l - 1]: l -= 1
            while r < len(row) - 1 and row[r + 1]: r += 1
            tip['%.2f' % f] = round((r - l + 1) / wd, 4)
        ends[nm] = dict(lowestY=low, hangsUnderTheMouthsLine=dict(px=low - line, asPartOfTheWidth=round((low - line) / wd, 4)), heightAtPartsOfTheWidthInFromTheEnd=at, widthOfTheTipAtPartsOfTheWidthOverItsLowestRow=tip)
    under = int(m[max(0, line + 1 - y0):].sum())
    return dict(px=int(m.sum()), boxPx=[c0 + x0, int(rs.min()) + y0, c1 + x0, int(rs.max()) + y0], widthPx=wd, mouthsLineY=line,
                meanHeightOverTheMiddleHalfOfTheWidth=dict(px=round(mid, 2), asPartOfTheWidth=round(mid / wd, 4)), ends=ends,
                pxUnderTheMouthsLine=dict(px=under, asPartOfAll=round(under / float(m.sum()), 4)))
if a.sheet:
    assert 'references/approved' not in a.sheet, 'hand a copy in /tmp'
    F = np.asarray(Image.open(a.sheet).convert('RGB')).astype(float); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; sub = F[y0:y1, x0:x1]
    m0 = ((sub @ LUM) < 125) & ((sub[..., 0] - sub[..., 2]) < 45); lab, n = nd.label(m0); k = int(np.argsort(nd.sum(m0, lab, range(1, n + 1)))[::-1][a.pick]) + 1; m = lab == k
    out = dict(tool='pipeline/heads/donnie/tripo/mustache_on_the_page.py', sheetCopySha256=sha(a.sheet), readInBoxPx=[x0, y0, x1, y1], patchPickedBySize=a.pick,
               rule='px under lum 125 whose red is under 45 over their blue, joined', **measures(m, x0, y0, a.line_y), onTheSheet=col(sub[m].mean(0)))
else:
    L = json.load(open(a.lips)); c = L['columns']['middle']; W = c['mustacheRestWidthPx']; line = c['upperLip']['y'][1] + 1; im = np.asarray(Image.open(a.still).convert('RGB')).astype(float); h, w = im.shape[:2]
    assert L['stillSha256'] == sha(a.still) and L['headSha256'] == sha(a.glb), 'LIPS.json is not of this still and this head file'
    x0 = max(0, int(round(c['x'] - 0.80 * W))); x1 = min(w, int(round(c['x'] + 0.80 * W))); y0 = max(0, int(round(line - 0.36 * W))); y1 = min(h, int(round(line + 0.24 * W)))
    own = json.load(open(a.json or a.glb[:-4] + '.json'))['fit']['linings']['trianglesThatOwnTexels']
    pxs = [(x, y) for y in range(y0, y1) for x in range(x0, x1)]; m = np.zeros((y1 - y0, x1 - x0), bool); paint = np.zeros((y1 - y0, x1 - x0, 3)); check = None
    if a.kept:
        K = np.load(a.kept); assert str(K['still']) == sha(a.still) and str(K['head']) == sha(a.glb) and list(K['box']) == [x0, y0, x1, y1] and float(K['dark']) == a.dark, '--kept is not of this still, head, box and --dark'
        m = K['m']; paint = K['paint']; check = json.loads(str(K['check'])); pxs = []
    for i in range(0, len(pxs), 8000):                                                        # one argument of a command holds 128 KB at the most
        with tempfile.NamedTemporaryFile(suffix='.json', delete=False) as t: tmp = t.name
        r = subprocess.run([sys.executable, os.path.join(HERE, 'held_px_trace.py'), '--still', a.still, '--glb', a.glb, '--px', ';'.join('%d,%d' % p for p in pxs[i:i + 8000]), '--out', tmp], capture_output=True, text=True)
        if r.returncode: sys.exit('held_px_trace.py: ' + r.stderr[-600:])
        d = json.load(open(tmp)); os.unlink(tmp); check = check or d.get('check')
        for p in d['px']:
            t = p.get('drawnByThatRule')
            if not t or t['draw'] != 'head' or t['triangleRow'] >= own: continue
            pc = np.array(t['coloursOfTheHeadsOwnPictureThere'][:3], float)
            if pc @ LUM < a.dark: m[p['at'][1] - y0, p['at'][0] - x0] = True; paint[p['at'][1] - y0, p['at'][0] - x0] = pc
    if a.keep: np.savez_compressed(a.keep, m=m, paint=paint, still=sha(a.still), head=sha(a.glb), box=[x0, y0, x1, y1], dark=a.dark, check=json.dumps(check))
    assert not (m[:, 0].any() or m[:, -1].any() or m[0].any() or m[-1].any()), 'the mustache touches the traced box\'s edge'
    lab, n = nd.label(m); k = int(np.argmax(nd.sum(m, lab, range(1, n + 1)))) + 1; left = int(m.sum() - (lab == k).sum()); m = lab == k        # the largest joined patch; the others are counted
    drawn = im[y0:y1, x0:x1][m].mean(0); pt = paint[m].mean(0)
    out = dict(tool='pipeline/heads/donnie/tripo/mustache_on_the_page.py', still=os.path.basename(a.still), stillSha256=sha(a.still), head=os.path.basename(a.glb), headSha256=sha(a.glb), lipsFrom=os.path.basename(a.lips),
               tracedBoxPx=[x0, y0, x1, y1], check=check, rule='the head\'s skin whose own paint is under lum %g, the largest joined patch' % a.dark, pxOfThatPaintOutsideThePatch=left, mustacheRestWidthPxByTheFile=W,
               **measures(m, x0, y0, line), onThePage=col(drawn), inTheHeadsOwnPaint=dict(**col(pt), drawnLumOverThePaints=round(float(drawn @ LUM) / float(pt @ LUM), 3)))
    if a.also:
        also = {}
        for item in a.also.split(','):
            nm, f = item.split('=', 1); o = np.asarray(Image.open(f).convert('RGB')).astype(float); assert o.shape == im.shape, f + ' is of another px size'
            d2 = o[y0:y1, x0:x1][m].mean(0); also[nm] = dict(still=os.path.basename(f), stillSha256=sha(f), **col(d2), drawnLumOverThePaints=round(float(d2 @ LUM) / float(pt @ LUM), 3), lumOverTheStills=round(float(d2 @ LUM) / float(drawn @ LUM), 3))
        out['theSamePxInOtherStillsOfTheSameView'] = also
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k not in ('check',)}))
