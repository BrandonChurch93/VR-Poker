#!/usr/bin/env python3
"""blind_cells.py: several stills of one camera cut to one box, enlarged and laid in a grid in the order GIVEN, with a record that does not
say which cell is which (numpy, PIL). For a sheet the readers judge blind: the key goes to the lead alone.

    python3 blind_cells.py --stills A.png,B.png,.. --columns 3 --box x0,y0,x1,y1 --times 5 --key KEY.json --out SHEET.png --says "words"

Each still has its seat_pair.mjs record beside it (STILL.png.record.json). The sheet's record (SHEET.record.json) says: the commit every
still was drawn in and that no file differed from it, the camera, the face, the box and the enlargement, the lights of the scene by tier (one for
every cell of a tier or it stops), the eye shapes and the balls' turn each still's own record says were drawn (one entry if all cells agree), the head files drawn as a SORTED list of sha256 (so the list is no key), and the sha256 of the key file.
The key file (written outside the repo until the readers have read) says for each cell, row by row, its still and its head file.
No word and no mark is drawn in the picture; cells are parted by a 6 px grey line.
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser()
for k in ('stills', 'box', 'key', 'out', 'says'): ap.add_argument('--' + k, required=True)
ap.add_argument('--columns', type=int, default=3); ap.add_argument('--times', type=int, default=5); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); stills = a.stills.split(','); bx = [int(v) for v in a.box.split(',')]
recs = [json.load(open(s + '.record.json')) for s in stills]; co = [r['checkout'] for r in recs]
assert len({c['commit'] for c in co}) == 1, 'the stills were drawn in different commits'
differ = [c.get('filesThatDifferFromTheCommit', c.get('filesThatDifferedFromIt')) for c in co]; assert all(d in (0, []) for d in differ), 'a still was drawn with changed files: %r' % differ
pick = lambda r, *ks: next((r[k] for k in ks if k in r), None)
lights = {}
for r in recs: lights.setdefault(str(r.get('tier')), set()).add(json.dumps(pick(r, 'lights', 'lightsOfTheScene'), sort_keys=True))
assert all(len(v) == 1 for v in lights.values()), 'the lights differ between the stills of one tier'
cams = [json.dumps(pick(r, 'camera'), sort_keys=True) for r in recs]; assert len(set(cams)) == 1, 'the cameras differ'
cells = [Image.open(s).convert('RGB').crop(bx) for s in stills]; w, h = cells[0].size[0] * a.times, cells[0].size[1] * a.times; rows = -(-len(cells) // a.columns); g = 6
sheet = Image.new('RGB', (a.columns * w + (a.columns - 1) * g, rows * h + (rows - 1) * g), (128, 128, 128))
for i, c in enumerate(cells): sheet.paste(c.resize((w, h), Image.LANCZOS), ((i % a.columns) * (w + g), (i // a.columns) * (h + g)))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda c: subprocess.run(['git'] + c, cwd=here, capture_output=True, text=True).stdout.strip()
laid = dict(tool='pipeline/heads/donnie/tripo/blind_cells.py', commit=git(['rev-parse', 'HEAD']), changes=len([l for l in git(['status', '--porcelain']).split('\n') if l]))  # read before the sheet is written
uniq = lambda f: [json.loads(v) for v in sorted({json.dumps(f(r), sort_keys=True) for r in recs})]
eyes = dict(eyeShapesDrawnOnTheHead=uniq(lambda r: pick(r, 'eyeShapesThePageHadSetAtTheStill') if 'eyeShapesThePageHadSetAtTheStill' in r else (r.get('eyeballs') or {}).get('eyeShapesTheStillWasDrawnWith')),
            ballsTurnDeg=uniq(lambda r: pick(r, 'ballsTurnAtTheStillDeg') if 'ballsTurnAtTheStillDeg' in r else (r.get('eyeballs') or {}).get('thePagesOwnTurnAtThatFrameDeg')), state=uniq(lambda r: r.get('state')))
sheet.save(a.out)
key = dict(sheet=os.path.basename(a.out), sheetSha256=sha(a.out), cellsRowByRow=[dict(cell=i + 1, row=i // a.columns + 1, column=i % a.columns + 1, still=os.path.basename(s), stillSha256=sha(s), tier=r.get('tier'), head=r.get('head')) for i, (s, r) in enumerate(zip(stills, recs))])
json.dump(key, open(a.key, 'w'), indent=1)
rec = dict(file=os.path.basename(a.out), says=a.says, blind='the cells stand in an order this record does not say; the key (which still and head file each cell is) was written to a file outside the repo and sent to the lead alone',
           keySha256=sha(a.key), cells=len(cells), columns=a.columns, cropOfTheStillPx=bx, enlarged=a.times, drawnInTheCheckoutOf=dict(commit=co[0]['commit'], parents=co[0].get('parents'), filesThatDifferedFromIt=0),
           camera=json.loads(cams[0]), faces=sorted({json.dumps(pick(r, 'face', 'shapes'), sort_keys=True) for r in recs}), page=sorted({str(r.get('page')) for r in recs}), tiersDrawn=sorted({str(r.get('tier')) for r in recs}),
           headFilesDrawnSortedSha256=sorted({(r.get('head') or {}).get('sha256', '') for r in recs}), lightsOfTheSceneByTier={t: json.loads(next(iter(v))) for t, v in lights.items()}, oneLightForEveryCellOfATier=True,
           theEyesAsDrawnOneEntryIfAllCellsAgree=eyes, laidBy=laid)
json.dump(rec, open(os.path.splitext(a.out)[0] + '.record.json', 'w'), indent=1); print(a.out, sheet.size, 'commit', co[0]['commit'][:8], 'laid by', rec['laidBy']['commit'][:8], 'changes', rec['laidBy']['changes'])
