#!/usr/bin/env python3
"""SCRATCH lot_sheet_rows.py, lot_sheet.py with the lot drawn row by row (B4714 (5)): one sheet of several head files in several rows (tier, camera, look), the heads' columns in an order drawn by lot, the
same order in every row; the key goes to a file outside the repo, for the lead alone (numpy, PIL).

    python3 lot_sheet.py --rows rows.json --heads 3 --key /tmp/KEY.json --out SHEET.png --says "words" [--columns-are-page-commits]

--columns-are-page-commits: the columns are not head files but the page at several commits (one head file a tier); the record then says
the commits as a sorted list and the key says each cell's commit. Without it the sheet stops if the stills stand in more than one commit.

rows.json: a list of rows, each {"says": "...", "box": [x0, y0, x1, y1], "times": 1, "stills": [one still a head, in the heads' own
order]}. B2338 (10): a sheet for readers is drawn at its full size: "times" over 1 (px copied) or a left picture of another px size
than the cell stops the sheet unless --not-for-readers is given, and then the record says notForReaders. Every still has its tool's record beside it (STILL.png.record.json: seat_pair.mjs or ring_still.mjs). Each row's stills are cut
to the row's box and enlarged by whole px (nearest), so the cells of a row are the same size and stand on one eye line; a 6 px grey line
parts the cells. No word and no mark is drawn in the picture.
A row may carry "left": {"still": p, "box": [x0, y0, x1, y1], "says": "..."}: a picture that is NOT in the lot (his file as it came), cut to
its box, brought to the row's cell size (Lanczos, since its px are not the page's) and set at the left of the row; its file's sha256
and its own record's words are said in the sheet's record.
The lot: os.urandom orders the columns once. The sheet's record (SHEET.record.json) says the rows in order (tier, camera, look, box,
enlargement), the commit every still was drawn in and that no file differed from it, the lights of the scene by tier (one for every
cell of a tier or it stops), the head files drawn as a SORTED list of sha256 (so the list is no key) and the sha256 of the key file.
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser()
for k in ('rows', 'key', 'out', 'says'): ap.add_argument('--' + k, required=True)
ap.add_argument('--heads', type=int, required=True); ap.add_argument('--columns-are-page-commits', action='store_true'); ap.add_argument('--not-for-readers', action='store_true'); ap.add_argument('--first-at-left-in', type=int, default=None); a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
rows = json.load(open(a.rows))
def lot():   # the lot, drawn anew for every row (B4714 (5))
    o = list(range(a.heads)); rnd = list(os.urandom(a.heads * 4))
    for i in range(a.heads - 1, 0, -1):
        j = int.from_bytes(bytes(rnd[i * 4:i * 4 + 4]), 'big') % (i + 1); o[i], o[j] = o[j], o[i]
    return o
while True:   # B4714 (5): if the lot lays one kind in the same cell in every row (the rows whose stills are not all one file), it is drawn again
    orders = [lot() for r in rows]; told = [o for r, o in zip(rows, orders) if len(set(r['stills'])) > 1]
    if len(told) < 2 or any(o != told[0] for o in told): break
if a.first_at_left_in is not None:   # B5287 (2): two heads; the first still of rows.json stands at the left in exactly N of the rows that hold two head files (a row marked oneHeadTwice is not counted), WHICH rows by lot (os.urandom, Fisher-Yates)
    assert a.heads == 2; two = [i for i, r in enumerate(rows) if len(set(r['stills'])) > 1 and not r.get('oneHeadTwice') and r.get('sidesChangedOf') is None]; assert 0 <= a.first_at_left_in <= len(two); rnd = os.urandom(len(two) * 4)
    for i in range(len(two) - 1, 0, -1):
        j = int.from_bytes(rnd[i * 4:i * 4 + 4], 'big') % (i + 1); two[i], two[j] = two[j], two[i]
    for n, i in enumerate(two): orders[i] = [0, 1] if n < a.first_at_left_in else [1, 0]
for i, r in enumerate(rows):   # B5193: a row marked sidesChangedOf K shows row K's pair again with its sides changed (K: the place of that row in rows.json); it takes no lot of its own
    if r.get('sidesChangedOf') is not None: assert rows[r['sidesChangedOf']]['stills'] == r['stills'] and not rows[r['sidesChangedOf']].get('oneHeadTwice'); orders[i] = orders[r['sidesChangedOf']][::-1]
commits = set(); lights = {}; shas = set(); strips = []; said = []; key = []
for r, order in zip(rows, orders):
    assert len(r['stills']) == a.heads; x0, y0, x1, y1 = r['box']; cells = []; krow = []; r.setdefault('times', 1)
    if not a.not_for_readers:   # B2338 (10): a readers' sheet is drawn at its full size, never enlarged by copying px
        if r['times'] != 1: raise SystemExit('B2338 (10): a row enlarged %s times by copying px goes to no reader; draw the still larger (--px or --format) or say --not-for-readers' % r['times'])
        if r.get('left') and (r['left']['box'][2] - r['left']['box'][0], r['left']['box'][3] - r['left']['box'][1]) != (x1 - x0, y1 - y0): raise SystemExit('B2338 (10): the picture at the left is not of the cell\'s own px size; give it a box of %d by %d px or say --not-for-readers' % (x1 - x0, y1 - y0))
    for c in order:
        p = r['stills'][c]; rec = json.load(open(p + '.record.json')); co = rec['checkout']; commits.add(co['commit']); assert co.get('filesThatDifferFromTheCommit', co.get('filesThatDifferedFromIt')) in (0, []), 'a still was drawn with changed files'
        lights.setdefault(str(rec.get('tier')) + ', ' + r['says'], set()).add(json.dumps(rec.get('lights') or rec.get('lightsOfTheScene'), sort_keys=True)); shas.add(rec['head']['sha256'])
        im = Image.open(p).convert('RGB').crop((x0, y0, x1, y1)); cells.append(im.resize((im.width * r['times'], im.height * r['times']), Image.NEAREST)); krow.append(dict(still=p, stillSha256=sha(p), headSha256=rec['head']['sha256'], pageCommit=co['commit']))
    cam = rec['camera']; said.append(dict(says=r['says'], tier=rec.get('tier'), camera=cam, box=r['box'], enlargedTimes=r['times'], cellPx=list(cells[0].size))); key.append(krow)
    if r.get('left'):
        L = r['left']; li = Image.open(L['still']).convert('RGBA'); bgd = Image.new('RGBA', li.size, (128, 128, 128, 255)); bgd.alpha_composite(li); cells.insert(0, bgd.convert('RGB').crop(tuple(L['box'])).resize(cells[0].size, Image.LANCZOS)); said[-1]['left'] = dict(says=L['says'], still=os.path.basename(L['still']), sha256=sha(L['still']), box=L['box'], broughtToPx=list(cells[0].size))
    w = sum(c.width for c in cells) + 6 * (len(cells) - 1); s = Image.new('RGB', (w, cells[0].height), (128, 128, 128)); x = 0
    for c in cells: s.paste(c, (x, 0)); x += c.width + 6
    strips.append(s)
assert len(commits) == 1 or a.columns_are_page_commits, 'the stills were drawn in different commits'; assert all(len(v) == 1 for v in lights.values()), 'the cells of a row do not stand in one light'
W = max(s.width for s in strips); H = sum(s.height for s in strips) + 6 * (len(strips) - 1); S = Image.new('RGB', (W, H), (128, 128, 128)); y = 0
for s in strips: S.paste(s, ((W - s.width) // 2, y)); y += s.height + 6
S.save(a.out); json.dump(dict(sheet=os.path.basename(a.out), sheetSha256=sha(a.out), says='rowsCellsLeftToRight lists, for every row top to bottom, the cells of the lot from the left of the picture to the right (a picture that is not in the lot, set at the far left, is not listed). lotAsPlacesInRowsJsonRowByRow is only the lot itself, row by row: the place in rows.json\'s own list of stills that each column of that row took.', rowsCellsLeftToRight=key, lotAsPlacesInRowsJsonRowByRow=orders), open(a.key, 'w'), indent=1)
json.dump(dict(tool='pipeline/heads/donnie/tripo/lot_sheet.py', says=a.says, notForReaders=bool(a.not_for_readers), sheet=os.path.basename(a.out), sha256=sha(a.out), px=list(S.size), columns=a.heads, columnsOrder=('by lot (os.urandom): one of the two kinds stands at the left in exactly %d of the rows that hold two files, which rows by lot; the key is not in the repo' % a.first_at_left_in) if a.first_at_left_in is not None else 'drawn by lot anew for every row (B4714 (5)), and drawn again if every row that holds more than one still came out in one order; the key is not in the repo', rowsTopToBottom=said,
               checkout=(dict(commit=list(commits)[0], filesThatDifferFromTheCommit=0) if len(commits) == 1 else dict(commitsSorted=sorted(commits), filesThatDifferFromTheCommit=0, says='the columns are the page at these commits, one head file a tier; which column is which commit is in the key alone')), lightsByRow={t: json.loads(list(v)[0]) for t, v in lights.items()}, lightsSay='each row is one frame of the page and its cells stand in one light; the film tier\'s lamp sways, so its place differs from one row\'s frame to the next and is written row by row', headFilesDrawnSortedSha256=sorted(shas), keySha256=sha(a.key)), open(os.path.splitext(a.out)[0] + '.record.json', 'w'), indent=1)
print(json.dumps(dict(out=a.out, px=list(S.size), rows=len(rows), key=a.key)))
