"""odd_px.py: the px inside a box of a page still whose green stands under a share of its red (a red with no green in it), and
the near-black px, each with its place, its colour and, where a marked still of the same view is given, the eye's part it lies on.

    python3 odd_px.py --still named.png --box x0,y0,x1,y1 [--marked marked.png] [--green-under 0.12] [--black-under 12] [--out odd.json]

A marked still is the same view drawn with the ball's parts in flat base colours (white red, ring blue, pupil green; pupil_mark.py);
a px's part is the largest of the marked px's three channels where the marked still differs from the still by more than 8, else 'not the ball'.
Reading only.
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--box', required=True); ap.add_argument('--marked', default='')
ap.add_argument('--green-under', type=float, default=0.12); ap.add_argument('--black-under', type=int, default=12); ap.add_argument('--out', default=''); a = ap.parse_args()
assert '/references/' not in os.path.abspath(a.still)
n = np.asarray(Image.open(a.still).convert('RGB'), int); m = np.asarray(Image.open(a.marked).convert('RGB'), int) if a.marked else None
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def part(x, y):
    if m is None: return 'no marked still'
    if np.abs(m[y, x] - n[y, x]).max() <= 8: return 'not the ball'
    return ('the white', 'the pupil', 'the ring')[int(np.argmax(m[y, x]))]
red, black = [], []
for y in range(y0, y1):
    for x in range(x0, x1):
        r, g, b = [int(v) for v in n[y, x]]
        if r > 60 and g < a.green_under * r: red.append({'x': x, 'y': y, 'rgb': [r, g, b], 'liesOn': part(x, y), 'eightAround': [[int(v) for v in n[y + dy, x + dx]] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dx or dy]})
        if max(r, g, b) < a.black_under: black.append({'x': x, 'y': y, 'rgb': [r, g, b], 'liesOn': part(x, y)})
out = {'still': os.path.basename(a.still), 'stillSha256': sha(a.still), 'box': [x0, y0, x1, y1], 'greenUnderShareOfRed': a.green_under, 'blackUnder': a.black_under, 'redWithNoGreen': red, 'nearBlack': black}
if a.marked: out['marked'] = os.path.basename(a.marked); out['markedSha256'] = sha(a.marked)
print(os.path.basename(a.still), 'box', [x0, y0, x1, y1], 'red with no green:', len(red), [(q['x'], q['y'], q['rgb'], q['liesOn']) for q in red])
by = {}
for q in black: by[q['liesOn']] = by.get(q['liesOn'], 0) + 1
print('   near-black px:', len(black), by, 'x', (min(q['x'] for q in black), max(q['x'] for q in black)) if black else None, 'y', (min(q['y'] for q in black), max(q['y'] for q in black)) if black else None)
if a.out:
    out['commit'] = subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
    json.dump(out, open(a.out, 'w'), indent=1)
