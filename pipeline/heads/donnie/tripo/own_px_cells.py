#!/usr/bin/env python3
"""own_px_cells.py: stills of one camera, each cut to one box and laid as a cell that holds the cut at the still's OWN pixels and, beside it,
the same cut enlarged without smoothing; the cells in an order drawn BY LOT, with a record that does not say which cell is which (B1844 (4)).

    python3 own_px_cells.py --stills A.png,B.png,.. --columns 2 --box x0,y0,x1,y1 --times 4 --key KEY.json --out SHEET.png --says "words"

Each still has its ring_still.mjs or seat_pair.mjs record beside it (STILL.png.record.json). It stops if the stills were not all drawn in one
checkout commit with 0 changed files, or not with one camera, or if a tier's cells do not share one set of lights.
The sheet's record says the commit, the camera, the box, the enlargement, the lights by tier, the head files as a SORTED list of sha256 (no key)
and the key file's sha256. The key file says, cell by cell in rows, the still and the head file; it goes to the lead alone.
No word and no mark is drawn in the picture: a cell is the own-pixel cut on the left (on mid grey, at the enlarged cut's mid height) and the
enlarged cut on the right; cells are parted by a 6 px darker line.
"""
import argparse, hashlib, json, os, random, subprocess
from PIL import Image
ap = argparse.ArgumentParser()
for k in ('stills', 'box', 'key', 'out', 'says'): ap.add_argument('--' + k, required=True)
ap.add_argument('--columns', type=int, default=2); ap.add_argument('--times', type=int, default=4); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); stills = a.stills.split(','); bx = [int(v) for v in a.box.split(',')]
recs = [json.load(open(s + '.record.json')) for s in stills]; co = [r['checkout'] for r in recs]
assert len({c['commit'] for c in co}) == 1, 'the stills were drawn in different commits'
assert all(c.get('filesThatDifferFromTheCommit') in (0, []) for c in co), 'a still was drawn with changed files'
assert len({json.dumps(r['camera'], sort_keys=True) for r in recs}) == 1, 'the stills have different cameras'
lights = {}
for r in recs:
    t = r['tier']; L = json.dumps(r.get('lights'), sort_keys=True); assert lights.setdefault(t, L) == L, 'two cells of the %s tier have different lights' % t
order = list(range(len(stills))); random.SystemRandom().shuffle(order)          # by lot: the machine's own chance, no seed kept
w, h = bx[2] - bx[0], bx[3] - bx[1]; T = a.times; g = 6; pad = 10; cw = pad + w + pad + w * T; ch = h * T; nc = a.columns; nr = -(-len(order) // nc)
out = Image.new('RGB', (nc * cw + (nc - 1) * g, nr * ch + (nr - 1) * g), (46, 46, 46)); key = []
for n, i in enumerate(order):
    im = Image.open(stills[i]).convert('RGB'); k = im.crop(bx); cell = Image.new('RGB', (cw, ch), (128, 128, 128))
    cell.paste(k, (pad, (ch - h) // 2)); cell.paste(k.resize((w * T, h * T), Image.NEAREST), (pad + w + pad, 0)); out.paste(cell, ((n % nc) * (cw + g), (n // nc) * (ch + g)))
    key.append(dict(cell=n + 1, row=n // nc + 1, column=n % nc + 1, still=stills[i], stillSha256=sha(stills[i]), tier=recs[i]['tier'], headFile=recs[i]['head'].get('file'), headSha256=recs[i]['head']['sha256']))
out.save(a.out); json.dump(dict(sheet=os.path.basename(a.out), sheetSha256=sha(a.out), cellsRowByRow=key), open(a.key, 'w'), indent=1)
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.check_output(('git', '-C', here) + c).decode().strip()
changes = len([l for l in git('status', '--porcelain', '--untracked-files=no').splitlines() if l.strip()])
json.dump(dict(file=os.path.basename(a.out), says=a.says + '; nothing drawn on the pictures',
               blind='the cells stand in an order drawn by lot that this record does not say; the key was written to a file outside the repo and goes to the lead alone',
               keySha256=sha(a.key), cells=len(order), columns=nc, cropOfTheStillPx=bx, stillPx=list(Image.open(stills[0]).size), enlargedWithoutSmoothing=T,
               eachCell='left the cut at the still\'s own pixels, right the same cut enlarged', drawnInTheCheckoutOf=co[0], camera=recs[0]['camera'],
               tiersDrawn=sorted(lights), lightsOfTheSceneByTier={t: json.loads(L) for t, L in lights.items()}, oneLightForEveryCellOfATier=True,
               lookJsonSha256=sorted({r.get('lookJsonSha256') for r in recs}), headFilesDrawnSortedSha256=sorted({r['head']['sha256'] for r in recs}),
               laidBy=dict(tool='pipeline/heads/donnie/tripo/own_px_cells.py', commit=git('rev-parse', 'HEAD') + ('' if not changes else '+%dchanges' % changes), changes=changes)),
          open(os.path.splitext(a.out)[0] + '.record.json', 'w'), indent=1)
print(a.out, out.size, 'cells', len(order), 'tool changes', changes)
