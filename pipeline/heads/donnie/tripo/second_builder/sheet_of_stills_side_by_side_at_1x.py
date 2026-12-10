#!/usr/bin/env python3
"""sheet_of_stills_side_by_side_at_1x.py (second builder; B5893 (2), Dec 10): lays crops of stills side by side, px for px.

  python3 -B sheet_of_stills_side_by_side_at_1x.py --crop x0,y0,x1,y1 --row "NAME=A.png,B.png[,C.png]" [--row ...] --cols "tip,own" --out SHEET.png

Each --row is one line of the sheet: the same crop (both ends counted) of each still named, left to right, no scaling and no filter
(a copy of the px). Above each cell stands a 14 px strip with the column's name, the row's name and the still's file name, nothing
else: no word of pass, change or better. SHEET.png.json says each cell's still, its sha256, the crop and the sheet's sha256.
"""
import argparse, hashlib, json, os
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument('--crop', required=True); ap.add_argument('--row', action='append', required=True); ap.add_argument('--cols', required=True); ap.add_argument('--out', required=True)
a = ap.parse_args(); x0, y0, x1, y1 = [int(v) for v in a.crop.split(',')]; w, h = x1 - x0 + 1, y1 - y0 + 1; cols = a.cols.split(','); S = 14
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
rows = [(r.split('=', 1)[0], r.split('=', 1)[1].split(',')) for r in a.row]
sheet = Image.new('RGB', (w * len(cols), (h + S) * len(rows)), (0, 0, 0)); d = ImageDraw.Draw(sheet); cells = []
for i, (name, files) in enumerate(rows):
    for j, f in enumerate(files):
        im = Image.open(f).convert('RGB').crop((x0, y0, x1 + 1, y1 + 1)); sheet.paste(im, (j * w, i * (h + S) + S))
        d.text((j * w + 3, i * (h + S) + 1), f"{cols[j]} | {name} | {os.path.basename(f)}", fill=(255, 255, 255))
        cells.append({'row': name, 'column': cols[j], 'still': f, 'stillSha256': sha(f)})
sheet.save(a.out)
json.dump({'tool': 'pipeline/heads/donnie/tripo/second_builder/sheet_of_stills_side_by_side_at_1x.py', 'crop': [x0, y0, x1, y1], 'scaling': 'none, px for px', 'filter': 'none',
           'strip': '14 px above each cell: column, row, file name', 'cells': cells, 'sheet': a.out, 'sheetSha256': sha(a.out), 'sheetPx': list(sheet.size)}, open(a.out + '.json', 'w'), indent=1)
print(os.path.basename(a.out), sheet.size, os.path.getsize(a.out), 'B', sha(a.out)[:8])
