"""seat_row.py: page stills of seat_pair.mjs laid in a grid, one crop of each, the same box and the same size, nothing drawn on the picture.
    python3 seat_row.py --stills a.png,b.png,c.png[;d.png,e.png,f.png] --box x0,y0,x1,y1 --times 3 --layout "words for the record" --out NAME.png
Rows are parted by ';', columns by ','. The record beside the picture holds, for each cell, the still's own record (the checkout's commit it was
drawn in and how many files differed from it, the head file's sha256, the face, the camera, the lights read from the scene), and this tool's commit.
It stops if a still has no record, if a still's checkout differed from its commit, or if the stills were not all drawn in one checkout commit.
"""
import argparse, hashlib, json, os, subprocess
from PIL import Image
ap = argparse.ArgumentParser()
for k in ('stills', 'box', 'layout', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--times', type=int, default=2); ap.add_argument('--gap', type=int, default=6); a = ap.parse_args()
box = [int(v) for v in a.box.split(',')]; here = os.path.dirname(os.path.abspath(__file__))
git = lambda *c: subprocess.check_output(('git', '-C', here) + c).decode().strip()
changes = len([l for l in git('status', '--porcelain', '--untracked-files=no').splitlines() if l.strip()])
rows = [r.split(',') for r in a.stills.split(';')]; cells = []; recs = []; commits = set(); lights = []
for r in rows:
    line = []; rl = []
    for p in r:
        rec = json.load(open(p + '.record.json'))
        if rec['checkout']['filesThatDifferFromTheCommit']: raise SystemExit(f'{p}: its checkout differed from its commit')
        commits.add(rec['checkout']['commit']); im = Image.open(p).convert('RGB'); k = im.crop(box)
        line.append(k.resize((k.width * a.times, k.height * a.times), Image.LANCZOS))
        if rec.get('lights') not in lights: lights.append(rec.get('lights'))
        rl.append(dict(still=os.path.basename(p), stillSha256=hashlib.sha256(open(p, 'rb').read()).hexdigest(), stillPx=list(im.size), tier=rec['tier'], face=rec.get('face', rec.get('cell')), man=rec.get('man'), frame=rec.get('frame'), eyeShapesThePageSet=rec.get('eyeShapesThePageSet'), eyeBlinkDrawn=rec.get('eyeBlinkDrawn'),
                       head=rec['head'], draws=rec.get('draws'), camera=rec['camera'], eyePoint=rec.get('eyePoint', 'as the page draws it'), eyeballs=rec.get('eyeballs'), lightsRow=lights.index(rec.get('lights')), lookJsonSha256=rec.get('lookJsonSha256'), page=rec['page']))
    cells.append(line); recs.append(rl)
if len(commits) != 1: raise SystemExit(f'the stills were drawn in {len(commits)} checkouts: {sorted(commits)}')
W, H = cells[0][0].size; g = a.gap; nc = max(len(r) for r in cells)
out = Image.new('RGB', (nc * W + (nc - 1) * g, len(cells) * H + (len(cells) - 1) * g), (46, 46, 46))
for j, r in enumerate(cells):
    for i, k in enumerate(r): out.paste(k, (i * (W + g), j * (H + g)))
out.save(a.out)
one = sorted(commits)[0]
json.dump(dict(file=os.path.basename(a.out), layout=a.layout + '; nothing drawn on the pictures', cropOfTheStillPx=box, enlarged=a.times,
               commit=one, changes=0, commitLabel=one, drawnInTheCheckoutOf=dict(commit=one, parents=subprocess.check_output(('git', '-C', here, 'log', '-1', '--format=%P', one)).decode().split(), filesThatDifferedFromIt=0),
               laidBy=dict(tool='pipeline/heads/donnie/tripo/seat_row.py', commit=git('rev-parse', 'HEAD') + ('' if not changes else '+%dchanges' % changes), changes=changes),
               lightsOfTheScene=lights, oneLightForEveryCell=len(lights) == 1, cells=recs), open(os.path.splitext(a.out)[0] + '.record.json', 'w'), indent=1)
print(a.out, out.size, one[:8], 'tool changes', changes, 'light sets', len(lights))
