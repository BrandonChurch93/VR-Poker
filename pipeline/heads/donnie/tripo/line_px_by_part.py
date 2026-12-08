#!/usr/bin/env python3
"""line_px_by_part.py: a READER (B3406 (2)). The dark px of THE LINE above the tooth tops (line_above_the_tooth_tops.py's own px:
in each column with a tooth's top, those of the 4 px right above it under Lum 40) on one still of the laugh, each named by the
triangle the page draws there (trace_box.py's trace of the same still and head file). It changes nothing and judges nothing.

    python3 -B line_px_by_part.py --still S.png --trace T.json --glb HEAD.glb [--box 700,515,885,615] [--out r.json]

WHAT A PX IS, by the _PART of the three vertices of its triangle in the draw head:
  "the head's skin"        all three 0 (the skin of the head file as it was handed to the mouth's fit, its own lining rows with it)
  "the mouth's piece N"    any other number (the fitted mouth's teeth, gums, bag; on a file with its own draw mouth: that draw)
  "nothing"                no triangle of the head file
For the px on the head's skin, said by parts:
  drawn Lum (the still), the paint's Lum there (the head's own colour picture, sRGB), the paint times the mean COLOR_0 of the
  triangle's three vertices (linear, back to sRGB) as Lum: the px is DARK BY ITS OWN COLOUR when that is under 40, else DARK BY THE
  LIGHT (its colour before any light is 40 or more and the page draws it under 40);
  (byKind says the same counts for every kind that lies in the draw head);
  how the side that faces the camera leans (leansUpDeg, under 0 it faces down), how squarely it faces the camera, the rest places
  of its vertices (mm, the head's frame), and the triangles with the most px."""
import argparse, hashlib, json, os, subprocess, sys, tempfile
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--box', default='700,515,885,615'); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); LUM = np.array([0.2126, 0.7152, 0.0722]); lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4); srgb = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.clip(l, 0, None) ** (1 / 2.4) - 0.055)
T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still) and T['head']['sha256'] == sha(a.glb), 'the trace is of another still or head file'
t = tempfile.mktemp(suffix='.json'); subprocess.run([sys.executable, '-B', os.path.join(HERE, 'line_above_the_tooth_tops.py'), '--still', a.still, '--box', a.box, '--out', t], capture_output=True, text=True, check=True); L = json.load(open(t)); os.remove(t)
from PIL import Image
im = np.asarray(Image.open(a.still).convert('RGB')).astype(float); lum = im @ LUM; by = {tuple(p['at']): p for p in T['px']}
J, B = glbio.load(a.glb); d = glbio.read_mesh(J, B, 'head'); C = d['C'][:, :3] if 'C' in d else None
kinds = {}; skin = []; cols = {}; allk = {}
for c in L['columns']:
    for y in range(c['toothsTopY'] - L['pxReadAboveTheTop'], c['toothsTopY']):
        if lum[y, c['x']] >= L['darkIsLumUnder']: continue
        p = by[(c['x'], y)]; n = p.get('drawnByThatRule')
        if not n: k = 'nothing'
        elif n['draw'] == 'head' and not any(n['parts']): k = "the head's skin"
        else: k = "the mouth's piece %s" % (max(n['parts']) if n['draw'] == 'head' else n['draw'])
        kinds[k] = kinds.get(k, 0) + 1; cols.setdefault(k, set()).add(c['x'])
        if n and n['draw'] == 'head' and n.get('coloursOfTheHeadsOwnPictureThere') is not None:
            pt = np.array(n['coloursOfTheHeadsOwnPictureThere'], float); vc = C[n['points']].mean(0) if C is not None else np.ones(3); allk.setdefault(k, []).append((float(lum[y, c['x']]), float(pt @ LUM), float((srgb(lin(pt / 255) * vc) * 255) @ LUM), n['leansUpDeg'], n['faces'] == 'front'))
        if k == "the head's skin":
            paint = np.array(n['coloursOfTheHeadsOwnPictureThere'], float); own = srgb(lin(paint / 255) * (C[n['points']].mean(0) if C is not None else 1)) * 255
            skin.append(dict(at=[c['x'], y], row=n['triangleRow'], drawn=float(lum[y, c['x']]), paint=float(paint @ LUM), own=float(own @ LUM), vc=float((C[n['points']].mean(0) @ LUM) if C is not None else 1), leans=n['leansUpDeg'], faces=n['facesTheCamera'], rest=n['pointsAtRestMm']))
med = lambda k: round(float(np.median([s[k] for s in skin])), 1) if skin else None; rows = {}
for s in skin: rows[s['row']] = rows.get(s['row'], 0) + 1
R = np.array([p for s in skin for p in s['rest']]) if skin else np.zeros((0, 3))
rep = dict(tool='pipeline/heads/donnie/tripo/line_px_by_part.py', still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), box=L['box'], columnsWithATeethsTop=L['columnsWithATeethsTop'], columnsWithALine=L['columnsWithALine'], linesDarkPx=L['linesDarkPx'],
           pxByKind=kinds, columnsByKind={k: len(v) for k, v in cols.items()},
           byKind={k: dict(px=len(v), medianDrawnLum=round(float(np.median([q[0] for q in v])), 1), medianPaintLum=round(float(np.median([q[1] for q in v])), 1), medianLumOfPaintTimesVertexColour=round(float(np.median([q[2] for q in v])), 1), darkByItsOwnColourPx=int(sum(q[2] < 40 for q in v)), darkByTheLightPx=int(sum(q[2] >= 40 for q in v)), pxThatFaceDown=int(sum(q[3] < 0 for q in v)), pxSeenFromTheFront=int(sum(q[4] for q in v))) for k, v in allk.items()},
           theHeadsSkin=dict(px=len(skin), darkByItsOwnColourPx=int(sum(s['own'] < 40 for s in skin)), darkByTheLightPx=int(sum(s['own'] >= 40 for s in skin)), medianDrawnLum=med('drawn'), medianPaintLum=med('paint'), medianLumOfPaintTimesVertexColour=med('own'), medianVertexColourLum=round(float(np.median([s['vc'] for s in skin])), 3) if skin else None,
                             medianLeansUpDeg=med('leans'), pxThatFaceDown=int(sum(s['leans'] < 0 for s in skin)), medianFacesTheCamera=round(float(np.median([s['faces'] for s in skin])), 3) if skin else None,
                             restPlacesMm=dict(min=[round(float(v), 1) for v in R.min(0)], max=[round(float(v), 1) for v in R.max(0)]) if len(R) else None, trianglesWithTheMostPx={str(k): v for k, v in sorted(rows.items(), key=lambda kv: -kv[1])[:10]}, triangles=len(rows)))
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
print(json.dumps({k: v for k, v in rep.items() if k not in ('tool', 'still')}))
