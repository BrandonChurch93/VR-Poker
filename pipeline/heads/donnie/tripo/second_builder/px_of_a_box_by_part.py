#!/usr/bin/env python3
"""px_of_a_box_by_part.py: a READER (B4220 (5)). Every px of a small box of one still, named by the triangle the page draws there
(trace_box.py's trace of the same still and head file, which must hold the box), and said dark or not. It changes nothing and judges
nothing.

    python3 -B second_builder/px_of_a_box_by_part.py --still S.png --trace T.json --glb FITTED.glb --box 867,524,877,530 [--dark 40] [--out r.json]

--box x0,y0,x1,y1: x1 and y1 are not in the box. A px is DARK when its Lum (0.2126 R + 0.7152 G + 0.0722 B of the still) is under
--dark. WHAT A PX IS, as line_px_by_part.py says it for a fitted file, by the _PART of the three vertices of its triangle:
  "the head's skin"        the draw head, all three 0 (the skin of the head file as it was handed to the mouth's fit, its own lining
                           rows with it)
  "the mouth's piece N"    the draw head, any other number (the fitted mouth's teeth, gums, bag), or another draw by its name
  "nothing"                no triangle of the head file (the body, the room)
For a px in the draw head, by parts: the paint's Lum there (the head's own colour picture), the paint times the mean COLOR_0 of the
triangle's vertices as Lum (ownLum: under --dark the px is dark by its own colour, else dark by the light), how the side that faces the
camera leans, the rest places of its vertices (mm), whether the camera sees its front or its back, and what lies behind it."""
import argparse, collections, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import glbio
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--box', required=True); ap.add_argument('--dark', type=float, default=40.0); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); LUM = np.array([0.2126, 0.7152, 0.0722]); lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4); srgb = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.clip(l, 0, None) ** (1 / 2.4) - 0.055)
T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still) and T['head']['sha256'] == sha(a.glb), 'the trace is of another still or head file'
im = np.asarray(Image.open(a.still).convert('RGB')).astype(float); lum = im @ LUM; by = {tuple(p['at']): p for p in T['px']}; x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
J, B = glbio.load(a.glb); d = glbio.read_mesh(J, B, 'head'); C = d['C'][:, :3] if 'C' in d else None
allk = collections.Counter(); darkk = collections.Counter(); px = []; rows = collections.defaultdict(list)
for y in range(y0, y1):
    for x in range(x0, x1):
        assert (x, y) in by, 'the trace does not hold the px %d,%d' % (x, y)
        n = by[(x, y)].get('drawnByThatRule'); L = float(lum[y, x]); dk = L < a.dark
        if not n: k = 'nothing'
        elif n['draw'] == 'head' and not any(n['parts']): k = "the head's skin"
        else: k = "the mouth's piece %s" % (max(n['parts']) if n['draw'] == 'head' else n['draw'])
        allk[k] += 1; darkk[k] += int(dk); e = dict(at=[x, y], colour=[int(v) for v in im[y, x]], lum=round(L, 1), dark=bool(dk), kind=k)
        if n:
            e.update(draw=n['draw'], triangleRow=n['triangleRow'], faces=n.get('faces'), facesTheCamera=n.get('facesTheCamera'), leansUpDeg=n.get('leansUpDeg'), pointsAtRestMm=n.get('pointsAtRestMm'), mmFromTheCamera=n.get('mmFromTheCamera'))
            pt = n.get('coloursOfTheHeadsOwnPictureThere')
            if n['draw'] == 'head' and pt is not None:
                pt = np.array(pt, float); vc = C[n['points']].mean(0) if C is not None else np.ones(3)
                e.update(paintLum=round(float(pt @ LUM), 1), meanVertexColour=[round(float(v), 2) for v in vc], ownLum=round(float((srgb(lin(pt / 255) * vc) * 255) @ LUM), 1))
            b = by[(x, y)].get('behindIt') or []
            e['behindIt'] = [dict(draw=q['draw'], faces=q.get('faces'), mmBehindTheNearest=q.get('mmBehindTheNearest'), parts=q.get('parts')) for q in b[:3]]
            if dk: rows[(n['draw'], n['triangleRow'])].append(e)
        px.append(e)
dark = [e for e in px if e['dark']]; light = max(px, key=lambda e: e['lum'])
def said(k):
    s = [e for e in dark if e['kind'] == k]; g = lambda f: [e[f] for e in s if e.get(f) is not None]; m = lambda v: round(float(np.median(v)), 1) if v else None
    return dict(px=len(s), drawnLumMedian=m(g('lum')), paintLumMedian=m(g('paintLum')), ownLumMedian=m(g('ownLum')), darkByItsOwnColour=sum(1 for e in s if e.get('ownLum') is not None and e['ownLum'] < a.dark), darkByTheLight=sum(1 for e in s if e.get('ownLum') is not None and e['ownLum'] >= a.dark),
                seenFromTheFront=sum(1 for e in s if e.get('faces') == 'front'), seenFromTheBack=sum(1 for e in s if e.get('faces') == 'back'), leansUpDegMedian=m(g('leansUpDeg')), x=[min(e['at'][0] for e in s), max(e['at'][0] for e in s)] if s else None, y=[min(e['at'][1] for e in s), max(e['at'][1] for e in s)] if s else None)
top = sorted(rows.items(), key=lambda kv: -len(kv[1]))[:6]
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/px_of_a_box_by_part.py', says='a reader; it lays no bar and judges nothing', still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), box=[x0, y0, x1, y1], darkIsLumUnder=a.dark,
           pxOfTheBox=len(px), pxByKind=dict(allk), darkPx=len(dark), darkPxByKind={k: v for k, v in darkk.items() if v}, darkSaidByKind={k: said(k) for k, v in darkk.items() if v}, theLightestPx=light,
           trianglesWithTheMostDarkPx=[dict(draw=k[0], triangleRow=k[1], darkPx=len(v), kind=v[0]['kind'], faces=v[0].get('faces'), leansUpDeg=v[0].get('leansUpDeg'), pointsAtRestMm=v[0].get('pointsAtRestMm'), paintLum=v[0].get('paintLum'), meanVertexColour=v[0].get('meanVertexColour'), behindIt=v[0].get('behindIt')) for k, v in top], px=px)
if a.out: open(a.out, 'w').write(json.dumps(out, indent=1))
print(json.dumps(dict(pxByKind=out['pxByKind'], darkPx=out['darkPx'], darkPxByKind=out['darkPxByKind'], darkSaidByKind=out['darkSaidByKind'])))
print(json.dumps(dict(theLightestPx={k: light.get(k) for k in ('at', 'colour', 'lum', 'kind', 'faces', 'paintLum', 'ownLum', 'pointsAtRestMm', 'behindIt')})))
for t in out['trianglesWithTheMostDarkPx']: print(json.dumps(t))
