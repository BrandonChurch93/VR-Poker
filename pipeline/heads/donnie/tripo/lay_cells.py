#!/usr/bin/env python3
"""lay_cells.py: pictures cut to given boxes, brought to one height and laid in a row, left to right as given, with a record (PIL).

    python3 lay_cells.py --cells PIC[@x0,y0,x1,y1],PIC[@..],.. --height 700 --says "words" --out SHEET.png

A cell with no box is the whole picture. Every cut is scaled (LANCZOS) to --height px, so heads cut by the same share of their height
stand at the same size. No word and no mark is drawn; cells are parted by a 6 px grey line. The record (SHEET.record.json) says, cell
by cell: the file's sha256, the cut and the scale, and from the still's own record beside it (PIC.record.json, when there is one) the
commit it was drawn in with the count of files that differed, the tier, the pose, the camera, the head file and the body file answered
to the page, and the lights; a picture with no record is named as a copy of a picture outside the repo.
A picture under references/ is never opened here: give a copy in /tmp.
"""
import argparse, hashlib, json, os, subprocess
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--cells', required=True); ap.add_argument('--height', type=int, default=700); ap.add_argument('--says', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); ims = []; rows = []
for spec in a.cells.split(',' if '@' not in a.cells else ';'):
    pic, _, box = spec.partition('@'); assert '/references/' not in os.path.abspath(pic), 'give a copy outside references/'
    im = Image.open(pic).convert('RGB'); bx = [int(float(v)) for v in box.split(',')] if box else [0, 0, im.size[0], im.size[1]]; cut = im.crop(bx); k = a.height / cut.size[1]; ims.append(cut.resize((round(cut.size[0] * k), a.height), Image.LANCZOS))
    row = dict(cell=len(rows) + 1, picture=os.path.basename(pic), sha256=sha(pic), cutPx=bx, scale=round(k, 4)); rp = pic + '.record.json'
    if os.path.exists(rp):
        r = json.load(open(rp)); co = r['checkout']; row.update(drawnInTheCheckoutOf=dict(commit=co['commit'], parents=co.get('parents'), filesThatDifferedFromIt=co.get('filesThatDifferFromTheCommit')), tier=r.get('tier'), pose=r.get('pose'), face=r.get('face'), camera=r.get('camera'), head=r.get('head'), body=r.get('body'), lightsOfTheScene=r.get('lights'))
    else: row['is'] = 'a copy of a picture outside the repo; no record of a drawing stands beside it'
    rows.append(row)
g = 6; sheet = Image.new('RGB', (sum(i.size[0] for i in ims) + g * (len(ims) - 1), a.height), (128, 128, 128)); x = 0
for i in ims: sheet.paste(i, (x, 0)); x += i.size[0] + g
sheet.save(a.out); here = os.path.dirname(os.path.abspath(__file__)); git = lambda c: subprocess.run(['git'] + c, cwd=here, capture_output=True, text=True).stdout.strip()
rec = dict(file=os.path.basename(a.out), says=a.says, cellsLeftToRight=rows, laidBy=dict(tool='pipeline/heads/donnie/tripo/lay_cells.py', commit=git(['rev-parse', 'HEAD']), changes=len([l for l in git(['status', '--porcelain']).split('\n') if l])))
json.dump(rec, open(os.path.splitext(a.out)[0] + '.record.json', 'w'), indent=1); print(a.out, sheet.size, 'laid by', rec['laidBy']['commit'][:8], 'changes', rec['laidBy']['changes'])
