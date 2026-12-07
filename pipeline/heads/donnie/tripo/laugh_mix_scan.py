#!/usr/bin/env python3
"""laugh_mix_scan.py: one head file under several laugh mixes: the mouth's opening and gap (mouth_rows.py) and the mustache seen (paint_front.py). Reads only.

    python3 laugh_mix_scan.py --head TIER.glb --base '{"jawOpen": 0.26, ...}' [--jaw 0.26,0.4,0.5,0.6,0.7] [--upper 1,0.5,0.25,0] --out scan.json

Every mix is --base with jawOpen set to one of --jaw and mouthUpperUpLeft/Right set to one of --upper; nothing else of the base changes and
the head file is not changed. For each: mouth_rows.py's opening and gap as face minus rest in D with B1231 (3c)'s bars (+0.295 D, 0.326 D),
how far the mustache's lower edge went up and the lower lip's bottom down on the middle column, and paint_front.py's mustache seen from
the front as parts of rest (mm2, mean height over the middle half of its width). The weights are the faces' owner's to set: this says
what the head file gives under each, no more.
"""
import argparse, hashlib, itertools, json, os, subprocess, sys, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--base', required=True); ap.add_argument('--jaw', default='0.26,0.4,0.5,0.6,0.7'); ap.add_argument('--upper', default='1,0.5,0.25,0'); ap.add_argument('--out', required=True)
a = ap.parse_args(); here = os.path.dirname(os.path.abspath(__file__)); base = json.loads(a.base); tmp = tempfile.mkdtemp(); K = 'darkPaintOnTheHeadDrawsTrianglesThatOwnTexelsInTheWholeBox'
def paint(name, shapes):
    subprocess.run([sys.executable, os.path.join(here, 'paint_front.py'), '--head', a.head, '--face', name, '--shapes', json.dumps(shapes), '--box=-60,-170,60,-40', '--out', tmp, '--name', 's', '--report', os.path.join(tmp, 'p.json')], check=True, capture_output=True)
    return json.load(open(os.path.join(tmp, 'p.json')))['headFile'][K]
rest = paint('rest', {}); rows = []; faces = {}
for j, u in itertools.product([float(v) for v in a.jaw.split(',')], [float(v) for v in a.upper.split(',')]):
    f = dict(base); f['jawOpen'] = j; f['mouthUpperUpLeft'] = u; f['mouthUpperUpRight'] = u; faces['jaw%s_upper%s' % (j, u)] = f
json.dump(faces, open(os.path.join(tmp, 'faces.json'), 'w'))
for k, f in faces.items():
    subprocess.run([sys.executable, os.path.join(here, 'mouth_rows.py'), a.head, '--faces', os.path.join(tmp, 'faces.json'), '--face', k, '--report', os.path.join(tmp, 'm.json')], check=True, capture_output=True)
    r = json.load(open(os.path.join(tmp, 'm.json'))); p = paint(k, f)
    rows.append(dict(jawOpen=f['jawOpen'], mouthUpperUp=f['mouthUpperUpLeft'], openingFaceMinusRestD=r['openingFaceMinusRestD'], openingHolds=r['openingHolds'], gapFaceMinusRestD=r['gapFaceMinusRestD'], gapHolds=r['gapHolds'],
                     mustachesLowerEdgeUpMm=round(r['face_']['mustacheLowerEdgeMm'][1] - r['rest']['mustacheLowerEdgeMm'][1], 2), lowerLipsBottomDownMm=round(r['rest']['lowerLipBottomMm'][1] - r['face_']['lowerLipBottomMm'][1], 2),
                     mustacheSeenMm2AsPartOfRest=round(p['mm2'] / rest['mm2'], 3), mustachesMeanHeightOverTheMiddleHalfAsPartOfRest=round(p['meanHeightMmOverTheMiddleHalfOfTheWidth'] / rest['meanHeightMmOverTheMiddleHalfOfTheWidth'], 3)))
    print(json.dumps(rows[-1]))
json.dump(dict(tool='pipeline/heads/donnie/tripo/laugh_mix_scan.py', head=os.path.basename(a.head), headSha256=hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), base=base, bars=dict(openingD=0.295, gapD=0.326), DMm=r['DMm'], mixes=rows), open(a.out, 'w'), indent=1)
