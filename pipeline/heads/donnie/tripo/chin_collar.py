#!/usr/bin/env python3
"""chin_collar.py: the chin's front against the collar's front as a share of the head's height, on a picture from the side (PIL).

    python3 chin_collar.py NAME=PICTURE:chinX,chinY:collarX,collarY:crownY:chinLowY[:left|right] .. [--mark DIR] [--out R.json]

For B1748 (4). The four marks of a picture are SET BY HAND on the picture (a person's or my eye on an enlarged cut), in the picture's
own px (for a still with a dump, side_points.py gives the crown, the chin's front and the collar from the file's points, and
only the chin's lowest px stays a hand's); this tool only does the sum, draws the marks on a copy (--mark) and writes them down, so another eye can set them again:
    chin      the frontmost px of the chin's outline below the lower lip
    collar    the frontmost px of the collar's upper edge (where the collar's front stands at the neck)
    crownY    the top of the head's outline (the hair's top)
    chinLowY  the lowest px of the chin's outline
    left|right  which way the face looks in the picture (left by default)
forward = (collarX - chinX) for a face that looks left, (chinX - collarX) for right: more than 0 = the chin stands in FRONT of the
collar's front. share = forward / (chinLowY - crownY). A picture under references/ is never opened here: give a copy in /tmp.
What it is not: a reading of a file's points. The marks carry the hand's error (say it with the number; 3 px of 330 is 0.01).
"""
import argparse, hashlib, json, os
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument('pictures', nargs='+'); ap.add_argument('--mark'); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); rows = []
for spec in a.pictures:
    name, rest = spec.split('=', 1); parts = rest.split(':'); pic = parts[0]; assert '/references/' not in os.path.abspath(pic), 'give a copy outside references/'
    chin = [float(v) for v in parts[1].split(',')]; collar = [float(v) for v in parts[2].split(',')]; crown = float(parts[3]); low = float(parts[4]); looks = parts[5] if len(parts) > 5 else 'left'
    fwd = (collar[0] - chin[0]) if looks == 'left' else (chin[0] - collar[0]); height = low - crown
    row = dict(name=name, picture=os.path.basename(pic), sha256=sha(pic), faceLooks=looks, marksSetByHandPx=dict(chin=chin, collar=collar, crownY=crown, chinLowY=low), chinForwardOfCollarPx=fwd, headHeightPx=height, share=round(fwd / height, 4), onePxIs=round(1 / height, 4)); rows.append(row)
    if a.mark:
        os.makedirs(a.mark, exist_ok=True); im = Image.open(pic).convert('RGB'); d = ImageDraw.Draw(im); W = im.size[0]
        x0 = int(min(chin[0], collar[0]) - height * 0.5); x1 = int(max(chin[0], collar[0]) + height * 0.9)
        for y in (crown, low): d.line([(max(0, x0), y), (min(W, x1), y)], fill=(0, 255, 255), width=1)
        for (x, y), c in ((chin, (255, 255, 0)), (collar, (0, 255, 0))): d.line([(x, y - 14), (x, y + 14)], fill=c, width=1); d.line([(x - 14, y), (x + 14, y)], fill=c, width=1)
        cut = im.crop((max(0, x0), max(0, int(crown - height * 0.12)), min(W, x1), min(im.size[1], int(max(low, collar[1]) + height * 0.3)))); f = os.path.join(a.mark, name + '.marks.png'); cut.save(f); row['marked'] = os.path.basename(f)
    print(name, 'chin forward of the collar', fwd, 'px of', height, 'px =', row['share'])
out = dict(tool='pipeline/heads/donnie/tripo/chin_collar.py', what="share = the chin's front minus the collar's front, forward positive, over the head's height (hair's top to the chin's lowest px); marks set by hand on the picture", rows=rows)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
