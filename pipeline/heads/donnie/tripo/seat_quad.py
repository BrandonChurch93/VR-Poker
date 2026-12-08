"""seat_quad.py: four page stills from the seat, one crop of each (film above, rough below; before left, after right), nothing drawn on the picture.
    python3 seat_quad.py --before DIR --after DIR --face blink --box 90,410,510,620 --times 2 --heads-before film.glb,rough.glb --heads-after film.glb,rough.glb --facts seat_facts.json --shapes '{}' --out NAME.png
"""
import argparse, hashlib, json, os, subprocess
from PIL import Image
ap = argparse.ArgumentParser()
for k in ('before', 'after', 'face', 'box', 'heads-before', 'heads-after', 'facts', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--times', type=int, default=2); ap.add_argument('--shapes', default='{}'); ap.add_argument('--kind', default='game'); a = ap.parse_args()
box = [int(v) for v in a.box.split(',')]; here = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
git = lambda *c: subprocess.check_output(('git', '-C', here) + c).decode().strip(); changes = len([l for l in git('status', '--porcelain', '--untracked-files=no').splitlines() if l.strip()])
hb = a.heads_before.split(','); ha = a.heads_after.split(','); g = 6; cells = []; panels = []
for i, t in enumerate(('film', 'rough')):
    for side, d, h in (('before', a.before, hb[i]), ('after', a.after, ha[i])):
        p = f'{d}/{t}.{a.face}.seat3x.{a.kind}.png'; im = Image.open(p).convert('RGB'); k = im.crop(box); k = k.resize((k.width * a.times, k.height * a.times), Image.LANCZOS); cells.append(k)
        panels.append(dict(tier=t, side=side, still=os.path.basename(p), stillPx=list(im.size), headFile=os.path.basename(h), headSha256=sha(h)))
W, H = cells[0].size; out = Image.new('RGB', (2 * W + g, 2 * H + g), (46, 46, 46))
for n, k in enumerate(cells): out.paste(k, ((n % 2) * (W + g), (n // 2) * (H + g)))
out.save(a.out)
rec = dict(file=os.path.basename(a.out), layout='film above, rough below; before left, after right; nothing drawn on the pictures', cropOfTheStillPx=box, enlarged=a.times,
           commit=git('rev-parse', 'HEAD') + ('' if not changes else '+%dchanges' % changes), changes=changes, shapes=json.loads(a.shapes), panels=panels)
rec.update(json.load(open(a.facts))); json.dump(rec, open(os.path.splitext(a.out)[0] + '.record.json', 'w'), indent=1); print(a.out, out.size, rec['commit'])
