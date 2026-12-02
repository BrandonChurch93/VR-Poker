"""Sal's body: the sheets sent to the lead. Plain Python with Pillow, no Blender.

  python3 pipeline/blender/sal/make_sheets.py out/work/sal body      (P1 and V1 copies beside the built stills)
  python3 pipeline/blender/sal/make_sheets.py out/work/sal actions   (a strip of each action's poses)

It reads only COPIES of the approved pictures (out/work/sal/ref/), never the files in references/approved/.
It writes <name>.png (full size) and <name>.jpg (at most 1568 pixels wide) into out/work/sal/sheets/.
"""
import glob
import json
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1]
WHAT = sys.argv[2] if len(sys.argv) > 2 else 'body'
LEVEL = sys.argv[3] if len(sys.argv) > 3 else 'film'
SH = os.path.join(OUT, 'sheets')
os.makedirs(SH, exist_ok=True)
BG = (40, 40, 44)


def font(size):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def fit(im, h):
    return im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)


def row(items, h, gap=10):
    """items: (label, image). One row of pictures of the same height with a label over each."""
    ims = [(lab, fit(im.convert('RGB'), h)) for lab, im in items]
    w = sum(i.width for _, i in ims) + gap * (len(ims) + 1)
    r = Image.new('RGB', (w, h + 34), BG)
    d = ImageDraw.Draw(r)
    x = gap
    for lab, im in ims:
        d.text((x, 6), lab, fill=(235, 235, 235), font=font(18))
        r.paste(im, (x, 30))
        x += im.width + gap
    return r


def stack(rows, title, lines):
    w = max(r.width for r in rows)
    th = 44 + 22 * len(lines)
    s = Image.new('RGB', (w, th + sum(r.height + 8 for r in rows)), BG)
    d = ImageDraw.Draw(s)
    d.text((10, 8), title, fill=(255, 255, 255), font=font(24))
    for i, ln in enumerate(lines):
        d.text((10, 42 + 22 * i), ln, fill=(210, 210, 210), font=font(16))
    y = th
    for r in rows:
        s.paste(r, (0, y))
        y += r.height + 8
    return s


def save(s, name):
    s.save(os.path.join(SH, name + '.png'))
    j = s.copy()
    if j.width > 1568:
        j = j.resize((1568, round(j.height * 1568 / j.width)), Image.LANCZOS)
    j.save(os.path.join(SH, name + '.jpg'), quality=88)
    print('sheet', os.path.join(SH, name + '.jpg'), j.size, 'full', s.size)


def rec(tag):
    p = os.path.join(OUT, f'record.{tag}.json')
    return json.load(open(p)) if os.path.exists(p) else None


if WHAT == 'body':
    st = os.path.join(OUT, 'stills')
    p1 = Image.open(os.path.join(OUT, 'ref', 'P1.png'))
    v1 = Image.open(os.path.join(OUT, 'ref', 'V1.png'))
    k = v1.width / 1400.0
    v1c = v1.crop((round(470 * k), round(170 * k), round(930 * k), round(560 * k)))     # Sal, in the middle of V1
    r1 = row([('COPY of P1 (approved picture)', p1)] +
             [(f'BUILT standing, {v}', Image.open(f'{st}/standing.{LEVEL}.{v}.png')) for v in ('front', 'side', 'back')], 900)
    r2 = row([('COPY of V1, the part with Sal', v1c)] +
             [(f'BUILT seated, {lab}', Image.open(f'{st}/seated.{LEVEL}.{v}.png'))
              for v, lab in (('seat', "from the player's eye"), ('front', 'front'), ('side', 'side'), ('threeq', 'three-quarter'))], 700)
    a, b = rec(f'standing.{LEVEL}'), rec(f'seated.{LEVEL}')
    lines = []
    if a:
        z = a['sizes']
        lines.append(f"MEASURED standing ({LEVEL}): points {a['totals']['points']}, triangles {a['totals']['triangles']}, meshes {a['totals']['meshes']}, "
                     f"height {z['headTopZ']} m, eyes {z['eyeZ']} m, across the jacket {z['acrossShouldersM']} m, trunk depth {z['trunkDepthM']} m")
    if b:
        z = b['sizes']
        lines.append(f"MEASURED seated ({LEVEL}): bones {b.get('bones', {}).get('count')}, eyes {z['eyeZ']} m, head top {z['headTopZ']} m, lowest point {z['bodyLowestZ']} m. "
                     f"The table disc and the seat box are plain stand-ins for the stills; they are not exported.")
    lines.append('Same light in every built view. Plain colours, no look materials (those are put on by name in the browser).')
    rows = [r1, r2]
    oc = os.path.join(SH, 'outline.png')
    if os.path.exists(oc):
        rows.append(row([('OUTLINE: width of the silhouette as a share of the height, at each twentieth of the height (outline.py)', Image.open(oc))], 620))
        g = json.load(open(os.path.join(OUT, 'outline.json')))
        for v in ('front', 'side'):
            lines.append(f"MEASURED outline, {v}: P1 " + ' '.join(f'{x:.2f}' for x in g['P1.' + v]))
            lines.append(f"MEASURED outline, {v}: build " + ' '.join(f'{x:.2f}' for x in g['built.' + v]) +
                         f"  body's largest gap {g['gap.' + v]['bodyLargest']:+.3f} at twentieth {g['gap.' + v]['bodyAtTwentieth']}")
    ev = os.path.join(OUT, 'eyes_v1.json')
    if os.path.exists(ev):
        from PIL import ImageDraw
        E = json.load(open(ev))

        def marked(im, m):
            im = im.convert('RGB').copy()
            im.thumbnail((1000, 1000))
            d = ImageDraw.Draw(im)
            for kk, col in (('top', (255, 255, 0)), ('eyes', (0, 255, 255)), ('chin', (255, 120, 255))):
                y = round(m[kk] * im.height)
                d.line([(0, y), (im.width, y)], fill=col, width=1)
                d.text((6, y - 12), f'{kk} {m[kk]:.3f}', fill=col, font=font(12))
            return im
        items = [('COPY of the whole V1; lines READ off it', marked(v1, E['V1 (read off the copy)']))]
        for name, r in E['rows'].items():
            hip = name.split()[-1]
            f = f"{st}/seated.{LEVEL}.v1cam.png" if abs(float(hip) - json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'body.json')))['hipAboveSeatM']) < 1e-6 else f"{st}/seated.{LEVEL}.hip{hip}.v1cam.png"
            if os.path.exists(f):
                items.append((f'BUILT from the camera of room.v1, {name}; lines worked out', marked(Image.open(f), r)))
            lines.append(f"MEASURED in the view room.v1, {name}: top of head {r['top']:.3f}, eyes {r['eyes']:.3f}, chin {r['chin']:.3f} of the frame's height (seated eyes {r['eyeZ']} m)")
        v = E['V1 (read off the copy)']
        lines.append(f"READ off the copy of V1: top of head {v['top']:.3f}, eyes {v['eyes']:.3f}, chin {v['chin']:.3f}")
        rows.append(row(items, 420))
    save(stack(rows, "Sal's body: P1 and V1 copies beside the build", lines), f'sal-body.{LEVEL}')
elif WHAT == 'actions':
    st = os.path.join(OUT, 'stills', 'actions')
    idx = json.load(open(os.path.join(st, 'index.json')))
    rows = []
    for name, shots in idx.items():
        r = row([(f"step {s['step']}  {s['pose']}"[:30], Image.open(os.path.join(st, s['file']))) for s in shots], 300, gap=6)
        named = Image.new('RGB', (max(r.width, 760), r.height + 26), BG)      # the action's name on its own line over the row
        ImageDraw.Draw(named).text((6, 2), name, fill=(255, 220, 120), font=font(20))
        named.paste(r, (0, 26))
        rows.append(named)
    per = 12
    for n in range(0, len(rows), per):
        save(stack(rows[n:n + per], f"Sal's actions: the poses of each (sheet {n // per + 1})",
                   ["Each picture is one held pose of the action, from the player's eye. Head and neck carry no key: where he looks is aimed live."]),
             f'sal-actions.{n // per + 1}')

if WHAT == 'seat_p1':
    # one still of Sal from the seat beside the COPY of P1's front figure, at the same picture height (for the men's card)
    p1 = Image.open(os.path.join(OUT, 'ref', 'P1.png')).convert('RGB')
    a = np.asarray(p1).astype(int)
    ground = np.median(np.vstack([a[:8].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)]), axis=0)
    cols = (np.abs(a - ground).sum(2) > 80).sum(0) > max(3, p1.height * 0.004)
    x0 = int(np.argmax(cols))
    x1 = x0 + int(np.argmin(cols[x0:])) if not cols[x0:].all() else p1.width
    pad = round(p1.width * 0.01)
    front = p1.crop((max(0, x0 - pad), 0, min(p1.width, x1 + pad), p1.height))
    seat = Image.open(os.path.join(OUT, 'stills', f'seated.{LEVEL}.seat.png'))
    save(stack([row([('COPY of P1, the front figure (approved picture)', front), ("BUILT seated, from the player's eye", seat)], 1100)],
               "Sal from the seat beside P1's copy, at the same picture height",
               ['The head is built to F1 (the ruling B104). Plain colours, no look materials. No judgement is made here.']),
         'sal-seat-beside-P1')
