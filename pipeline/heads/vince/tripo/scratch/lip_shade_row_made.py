"""lip_shade_row_made.py <work with paint/vince_<tier>_cam_laugh.png> <scratch folder> <lip_shade_row.py to run> <pair> <out json>

The made case of lip_shade_row.py's boxes cut again by the face's own place (bar S3 of scratch/lip_shade_row_by_face.bars.txt;
lead's B3669 (1): a box "is shown red on a made case before its reading counts"; B5318 (3)). No draw: the before still of
each tier is the tier's own paint, and the after still is the same picture made to differ at single px:
  out   ONE px just outside each side of each of the three boxes as cut (the px at the middle of the side, one px out); a px
        that falls inside another of the three boxes or off the picture is left out and counted so. The row must read
        pxChangedOutsideTheBoxes equal to the px made, and red;
  in    ONE px just inside each of those sides. The row must read 0 px outside.
The pair is named twice (before and after), so no point changes. lip_shade_row.py itself reads both cases, with
LIP_SHADE_ROW_BY_FACE=1. A tier where either does not hold has no reading of the first count on that still and is printed
by name. The made stills stand in the scratch folder and go nowhere else; the work is not written to."""
import json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image
work, scratch, tool, pair, outp = sys.argv[1:6]; HERE = os.path.dirname(os.path.abspath(tool)); sys.dont_write_bytecode = True; sys.path.insert(0, HERE)
import face_place as FP
K = json.load(open(os.path.join(HERE, 'lip_crest_lit.json'))); THREE = ('theLeftCornersFold', 'theRightCornersFold', 'overTheUpperRow'); out = {}; made = {}
for case in ('out', 'in'):
    d = os.path.join(scratch, case); shutil.rmtree(d, ignore_errors=True)
    for s in ('a', 'b', 'paint'): os.makedirs(os.path.join(d, s))
    for t in ('film', 'rough'):
        p = '%s/paint/vince_%s_cam_laugh.png' % (work, t); A = np.asarray(Image.open(p).convert('RGB')).copy(); h, w = A.shape[:2]; here = FP.places(p)
        BX = {n: FP.cut(K[n]['boxPx'], here, FP.FIRST[t]) for n in THREE}; px = []; left = []
        for n in THREE:
            x0, y0, x1, y1 = BX[n]; xm, ym = (x0 + x1) // 2, (y0 + y1) // 2
            sides = {'left': ((x0 - 1, ym), (x0, ym)), 'right': ((x1, ym), (x1 - 1, ym)), 'top': ((xm, y0 - 1), (xm, y0)), 'bottom': ((xm, y1), (xm, y1 - 1))}
            for sn, (o, i) in sides.items():
                x, y = o if case == 'out' else i
                inside_other = case == 'out' and any(BX[m][0] <= x < BX[m][2] and BX[m][1] <= y < BX[m][3] for m in THREE)
                if not (0 <= x < w and 0 <= y < h) or inside_other: left.append([n, sn, x, y]); continue
                px.append([n, sn, x, y])
        B = A.copy()
        for _, _, x, y in px: B[y, x] = 255 - B[y, x]
        assert all((A[y, x] != B[y, x]).any() for _, _, x, y in px)
        Image.fromarray(A).save('%s/a/vince_%s_cam_laugh.png' % (d, t)); Image.fromarray(B).save('%s/b/vince_%s_cam_laugh.png' % (d, t)); shutil.copy(p, '%s/paint/vince_%s_cam_laugh.png' % (d, t))
        made.setdefault(case, {})[t] = {'boxes': BX, 'pxMade': len(px), 'leftOut': left, 'px': px}
    r = subprocess.run([sys.executable, '-B', tool, d, d + '/record.json', 'made case', '0', 'made case: no game', 'made case: no drawer', pair, pair], env={**os.environ, 'LIP_SHADE_ROW_BY_FACE': '1'}, capture_output=True, text=True)
    rec = json.load(open(d + '/record.json')); out[case] = {'exit': r.returncode, 'rows': {t: {k: rec['rows'][t][k] for k in ('pxChangedOutsideTheBoxes', 'theLinesOwnPointsChanged', 'met')} | {'pxChangedInEachBox': rec['rows'][t]['noBar']['pxChangedInEachBox'], 'pxChangedAtAll': rec['rows'][t]['noBar']['pxChangedAtAll']} for t in rec['rows']}, 'boxesPxInTheRecord': rec['boxesPx'], 'placesInTheRecord': {t: rec['theBoxesCutAgainByTheFacesOwnPlaceOnTheStillRead'][t]['places'] for t in ('film', 'rough')}}
holds = {t: {'a': bool(out['out']['rows'][t]['pxChangedOutsideTheBoxes'] == made['out'][t]['pxMade'] and made['out'][t]['pxMade'] > 0 and not out['out']['rows'][t]['met']), 'b': bool(out['in']['rows'][t]['pxChangedOutsideTheBoxes'] == 0 and out['in']['rows'][t]['pxChangedAtAll'] == made['in'][t]['pxMade'])} for t in ('film', 'rough')}
no = [t for t in holds if not (holds[t]['a'] and holds[t]['b'])]
json.dump({'what': __doc__, 'work': work, 'made': made, 'cases': out, 'holds': holds, 'tiersWithNoReadingOfTheFirstCountOnThisStill': no}, open(outp, 'w'), indent=1)
for t in ('film', 'rough'): print('lip_shade_row_made', t, '| out: made', made['out'][t]['pxMade'], 'left out', len(made['out'][t]['leftOut']), 'read outside', out['out']['rows'][t]['pxChangedOutsideTheBoxes'], 'row met', out['out']['rows'][t]['met'], '| in: made', made['in'][t]['pxMade'], 'read outside', out['in']['rows'][t]['pxChangedOutsideTheBoxes'], 'in each box', out['in']['rows'][t]['pxChangedInEachBox'], '| holds', holds[t])
print('lip_shade_row_made:', 'S3 (a) and (b) hold on both tiers' if not no else 'NO READING OF THE FIRST COUNT ON THIS STILL: ' + ', '.join(no))
