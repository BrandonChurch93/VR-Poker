#!/usr/bin/env python3
"""sheet_rows_each_by_its_own_lot.py: one sheet for blind readers (B4714, B4732 (3), B4756 (3)): rows of cells cut from stills, each
row's cells in an order drawn by lot for that row alone, one or more null rows set at places drawn by lot. numpy and PIL.

    python3 -B second_builder/sheet_rows_each_by_its_own_lot.py --rows rows.json --key KEY.json --record RECORD.json --out SHEET.png --says "words"

rows.json: a list of rows, each {"says": "..", "box": [x0, y0, x1, y1], "cells": {"KIND": "STILL.png", ..}, "left": {"still": p,
"box": [..], "says": ".."}, "null": false}. A row's cells are cut to its box at their full size (no px copied or resampled) and
parted by a 6 px grey line; so are the rows. "left" is a picture that is NOT in the lot, cut to its box and set at the left of
the row; if its cut is not the cell's size it is brought to it (Lanczos) and the record says so. No word and no mark is drawn.
THE LOT: os.urandom orders each row's cells for that row alone. B4714 (5): if one kind stands in the same cell in every row that
is not null, the whole lot is drawn again (the record says how many times). A NULL row ("null": true) holds the same kind in
all its cells (the same still or stills of the same head file); the tool checks that by the stills' records. The null rows'
places among the rows are drawn by lot too; the other rows keep their given order.
Every still has its tool's record beside it (STILL.png.record.json); the tool stops if the stills were drawn in more than one
checkout of the page, if a still was drawn with changed files, or if the cameras of one row differ.
THE KEY (--key, outside the repo, for the lead alone): each row in the sheet's order with its cells from left to right: kind,
still, the still's sha256, the head file's sha256; and which rows are null.
THE RECORD (--record, outside the repo until the readers have answered): the sheet's file, bytes, px size and sha256, the rows
in the sheet's order as the readers see them (camera, face, box; not which row is null, not which cell is which), the scaling,
the stills' and head files' sha256 as SORTED lists, the key's sha256.
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser()
for k in ('rows', 'key', 'record', 'out', 'says'): ap.add_argument('--' + k, required=True)
a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); G = 6
def lot(n):
    o = list(range(n)); r = os.urandom(n * 4)
    for i in range(n - 1, 0, -1):
        j = int.from_bytes(r[i * 4:i * 4 + 4], 'big') % (i + 1); o[i], o[j] = o[j], o[i]
    return o
rows = json.load(open(a.rows)); rec = lambda s: json.load(open(s + '.record.json')); commits = set(); stills = set(); heads = set()
for r in rows:
    r['recs'] = {k: rec(s) for k, s in r['cells'].items()}; cams = {json.dumps(q.get('camera'), sort_keys=True) for q in r['recs'].values()}; assert len(cams) == 1, 'the cameras of one row differ: ' + r['says']
    for k, q in r['recs'].items():
        c = q['checkout']; commits.add(c['commit']); d = c.get('filesThatDifferFromTheCommit', c.get('filesThatDifferedFromIt')); assert d in (0, [], None), 'a still was drawn with changed files: %r' % d
        stills.add(sha(r['cells'][k])); heads.add(q['head']['sha256'])
    if r.get('null'): assert len({q['head']['sha256'] for q in r['recs'].values()}) == 1, 'a null row holds more than one head file'
assert len(commits) == 1, 'the stills were drawn in more than one checkout of the page: %s' % sorted(commits)
real = [r for r in rows if not r.get('null')]; nulls = [r for r in rows if r.get('null')]; draws = 0
while True:
    draws += 1
    for r in rows: r['order'] = [list(r['cells'])[i] for i in lot(len(r['cells']))]
    kinds = set(k for r in real for k in r['cells'])
    if len(real) < 2 or not any(len({r['order'].index(k) for r in real if k in r['cells']}) == 1 for k in kinds): break
laid = list(real)
for r in nulls: laid.insert(int.from_bytes(os.urandom(4), 'big') % (len(laid) + 1), r)
strips = []; said = []; key = []
for r in laid:
    x0, y0, x1, y1 = r['box']; cells = [Image.open(r['cells'][k]).convert('RGB').crop((x0, y0, x1, y1)) for k in r['order']]; w, h = cells[0].size; left = None; scaled = None
    if r.get('left'):
        L = r['left']; lp = Image.open(L['still']).convert('RGB').crop(tuple(L['box'])); scaled = None if lp.size == (w, h) else dict(fromPx=list(lp.size), toPx=[w, h], by='Lanczos')
        left = lp if scaled is None else lp.resize((w, h), Image.LANCZOS)
    pics = ([left] if left else []) + cells; strip = Image.new('RGB', (len(pics) * w + (len(pics) - 1) * G, h), (128, 128, 128))
    for i, p in enumerate(pics): strip.paste(p, (i * (w + G), 0))
    strips.append(strip); q = next(iter(r['recs'].values()))
    said.append(dict(row=len(strips), says=r['says'], camera=q.get('camera'), drawer=q.get('drawerAsked'), tier=q.get('tier'), boxOfTheStillPx=r['box'], cellPx=[w, h], cellsInTheLot=len(cells), enlarged=1,
                     leftPicture=dict(says=r['left'].get('says'), file=os.path.basename(r['left']['still']), sha256=sha(r['left']['still']), box=r['left']['box'], scaled=scaled) if r.get('left') else None))
    key.append(dict(row=len(strips), says=r['says'], null=bool(r.get('null')), cellsFromLeftToRightAfterTheLeftPicture=[dict(cell=i + 1, kind=k, still=os.path.basename(r['cells'][k]), stillSha256=sha(r['cells'][k]), headSha256=r['recs'][k]['head']['sha256']) for i, k in enumerate(r['order'])]))
W = max(s.size[0] for s in strips); H = sum(s.size[1] for s in strips) + G * (len(strips) - 1); sheet = Image.new('RGB', (W, H), (128, 128, 128)); y = 0
for s in strips: sheet.paste(s, (0, y)); y += s.size[1] + G
sheet.save(a.out)
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
json.dump(dict(sheet=os.path.basename(a.out), sheetSha256=sha(a.out), theLotWasDrawnTimes=draws, rows=key), open(a.key, 'w'), indent=1)
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/sheet_rows_each_by_its_own_lot.py', toolSha256=sha(os.path.abspath(__file__)), file=os.path.basename(a.out), bytes=os.path.getsize(a.out), px=[W, H], sha256=sha(a.out), says=a.says,
               blind="each row's cells stand in an order drawn by lot for that row alone; this record does not say the order nor which row is null; the key was written outside the repo and goes to the lead alone",
               scaling='every cell of the lot is the still cut to its box at its own px, 1 to 1; a 6 px grey line parts cells and rows', rows=said, theLotWasDrawnTimes=draws, pageCheckoutTheStillsWereDrawnIn=sorted(commits)[0],
               stillsSha256Sorted=sorted(stills), headFilesSha256Sorted=sorted(heads), keySha256=sha(a.key), checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()]))), open(a.record, 'w'), indent=1, allow_nan=False)
print(os.path.basename(a.out), os.path.getsize(a.out), 'B', W, 'x', H, 'px', sha(a.out)[:12], 'rows', len(strips), 'lot drawn', draws, 'times')
