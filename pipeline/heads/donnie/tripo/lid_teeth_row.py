"""lid_teeth_row.py: the lower lids' edge on the file, written down for the head's test (runs lid_teeth.py; numpy; no render).

    python3 lid_teeth_row.py --film donnie-head.film.glb --rough donnie-head.rough.glb --his donnie_head_tripo_5b6fceb5.glb --place cut.json
                             --out lid_teeth_on_the_file.json

For each tier lid_teeth.py is run twice at the file's rest, straight from the front, at 0.1 mm: once on the tier's own skin, once with
--his (his file's own surface against the tier's balls). Written per tier and ball: the lower edge's own greatest step in mm (the edge
against its median over 5.4 mm) and where; and, in the stretch the lead's B1824 (1) names (eyeball_R +1 to +7 mm, eyeball_L +9 to +12 mm
from the ball's middle, every 0.5 mm), how far the tier's lower edge stands from his at most, with both edges' heights there. The head's
test (shapes.test.mjs) holds the bars (B1824: the edge's own step under 0.5 mm; within 0.5 mm of his in those stretches) and asks that the
sha256 here is the head file's own. His file is only read and is not in git; its sha256 is written. It does not say how the eye looks.
"""
import argparse, hashlib, json, os, subprocess, sys
ap = argparse.ArgumentParser()
for k in ('film', 'rough', 'his', 'place', 'out'): ap.add_argument('--' + k, required=True)
a = ap.parse_args(); here = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
STRETCH = {'eyeball_R': (1.0, 7.0), 'eyeball_L': (9.0, 12.0)}
def run(glb, his):
    p = subprocess.run([sys.executable, os.path.join(here, 'lid_teeth.py'), glb] + (['--his', a.his, '--place', a.place] if his else []), capture_output=True, text=True)
    assert p.returncode == 0, p.stderr[-400:]; return json.loads(p.stdout.strip().splitlines()[-1])
out = dict(tool='pipeline/heads/donnie/tripo/lid_teeth_row.py', reader='pipeline/heads/donnie/tripo/lid_teeth.py at the file\'s rest, straight from the front, step 0.1 mm, window 5.4 mm',
           his=dict(file=os.path.basename(a.his), sha256=sha(a.his), placedBy=os.path.basename(a.place)), stretchesMmFromTheBallsMiddle={k: list(v) for k, v in STRETCH.items()}, tiers={})
for tier in ('film', 'rough'):
    glb = getattr(a, tier); own, his = run(glb, False), run(glb, True); row = dict(headSha256=sha(glb), bytes=os.path.getsize(glb), balls={})
    for ball, (x0, x1) in STRETCH.items():
        o, h = own['eyes'][ball], his['eyes'][ball]; eo, eh = o['lowerEdgeMmUnderTheBallsMiddleEveryHalfMm'], h['lowerEdgeMmUnderTheBallsMiddleEveryHalfMm']
        ks = [k for k in eo if k in eh and x0 <= float(k) <= x1]; d = {k: round(eh[k] - eo[k], 2) for k in ks}; w = max(d, key=lambda k: abs(d[k]))
        row['balls'][ball] = dict(lowerEdgesOwnGreatestStepMm=o['lowerEdge']['greatestStepMm'], ownStepAtMmFromTheBallsMiddle=o['lowerEdge']['atMmFromTheBallsMiddle'], toothMm2=o['tooth']['mm2'],
                                  inTheStretch=dict(placesRead=len(ks), standsFromHisAtMostMm=abs(d[w]), atMmFromTheBallsMiddle=float(w), tiersEdgeStandsAboveHisThere=d[w] > 0,
                                                    tiersEdgeMmUnderTheMiddle=[eo[k] for k in ks], hisEdgeMmUnderTheMiddle=[eh[k] for k in ks]))
    out['tiers'][tier] = row
json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps({t: {b: (v['lowerEdgesOwnGreatestStepMm'], v['inTheStretch']['standsFromHisAtMostMm'], v['inTheStretch']['atMmFromTheBallsMiddle']) for b, v in r['balls'].items()} for t, r in out['tiers'].items()}))
