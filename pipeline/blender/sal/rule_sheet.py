"""One sheet: the six ruled lines of the one rule (HANDOVER.md A.6.1) on the COPY of P1 and on the built standing still,
and the rest pose from the player's eye, the front, his right side and behind. Plain Python with Pillow, no Blender.

  python3 pipeline/blender/sal/rule_sheet.py out/work/sal [film]        (after shares.py: it reads shares.json `oneRule`)

The lines are not drawn by hand: each is the row and the two ends that shares.py read from the pixels. The two ruled
pictures are shown at the same standing height, cut at 0.40 of it, so a length on the one can be laid against the other.
It reads only the COPY out/work/sal/ref/P1.png. It writes sheets/sal-rule.png (full size) and .jpg (at most 1568 wide).
No label says who made a picture or what anyone thinks of it.
"""
import json
import os
import sys
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1]
LEVEL = sys.argv[2] if len(sys.argv) > 2 else 'film'
BG = (40, 40, 44)
COL = {'withTheEars': (255, 230, 0), 'withoutTheEars': (0, 230, 255), 'overTheEars': (255, 90, 255),
       'crown': (255, 255, 255), 'chin': (255, 140, 0), 'shoulderCorners': (60, 255, 90)}
WORD = {'withTheEars': 'with the ears', 'withoutTheEars': 'without the ears', 'overTheEars': 'over the ears',
        'crown': 'crown', 'chin': 'chin', 'shoulderCorners': 'shoulder corners'}


def font(size):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def ruled(im, R, height_px):
    """the picture's top 0.40 of the figure with the six lines, scaled so the standing height is height_px"""
    top, bot = R['rows']
    h = R['standingPx']
    xs = [R['shoulderCorners']['left'][0], R['shoulderCorners']['right'][0]]
    pad = round(h * 0.06)
    box = (max(0, xs[0] - pad), max(0, top - round(h * 0.03)), min(im.width, xs[1] + pad), top + round(h * 0.40))
    k = height_px / h
    c = im.convert('RGB').crop(box)
    c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)
    d = ImageDraw.Draw(c)
    f = font(15)

    def at(x, y):
        return ((x - box[0]) * k, (y - box[1]) * k)
    lines = []
    for kk in ('overTheEars', 'withTheEars', 'withoutTheEars'):
        v = R[kk]
        lines.append((kk, v['x'][0], v['x'][1], v['y'], v['y'], f"{WORD[kk]} {v['px']} px"))
    cc = R['crownToChin']
    mid = R['middleColumn']
    half = R['withTheEars']['px'] // 2 + round(h * 0.02)
    lines.append(('crown', mid - half, mid + half, cc['y'][0], cc['y'][0], 'crown'))
    lines.append(('chin', mid - half, mid + half, cc['y'][1], cc['y'][1], f"chin; crown to chin {cc['px']} px"))
    sc = R['shoulderCorners']
    lines.append(('shoulderCorners', sc['left'][0], sc['right'][0], sc['left'][1], sc['right'][1], f"shoulder corners {sc['px']} px"))
    for kk, x0, x1, y0, y1, word in lines:
        a, b = at(x0, y0), at(x1, y1)
        d.line([a, b], fill=COL[kk], width=2)
        for p in (a, b):
            d.line([(p[0], p[1] - 7), (p[0], p[1] + 7)], fill=COL[kk], width=2)
        tx, ty = 4, min(a[1], b[1]) - 19
        w = d.textlength(word, font=f)
        d.rectangle([tx - 2, ty - 1, tx + w + 3, ty + 17], fill=(0, 0, 0))
        d.text((tx, ty), word, fill=COL[kk], font=f)
    return c


def row(items, gap=10):
    h = max(i.height for _, i in items)
    w = sum(i.width for _, i in items) + gap * (len(items) + 1)
    r = Image.new('RGB', (w, h + 34), BG)
    d = ImageDraw.Draw(r)
    x = gap
    for lab, im in items:
        d.text((x, 6), lab, fill=(235, 235, 235), font=font(17))
        r.paste(im, (x, 30))
        x += im.width + gap
    return r


S = json.load(open(os.path.join(OUT, 'shares.json')))['oneRule']
st = os.path.join(OUT, 'stills')
p1 = Image.open(os.path.join(OUT, 'ref', 'P1.png'))
built = Image.open(os.path.join(st, f'standing.{LEVEL}.front.png'))
HPX = 1500
r1 = row([('COPY of P1, the front figure (approved picture): the six lines READ by shares.py', ruled(p1, S['P1'], HPX)),
          ('BUILT standing, front, no depth: the six lines READ by shares.py', ruled(built, S['built'], HPX))])
views = [("BUILT seated at rest, from the player's eye", 'seat'), ('from the front, no depth', 'front'),
         ('from his right side, no depth', 'side'), ('from behind, no depth', 'back')]
ims = []
for lab, v in views:
    im = Image.open(os.path.join(st, f'seated.{LEVEL}.{v}.png')).convert('RGB')
    ims.append((lab, im.resize((round(im.width * 620 / im.height), 620), Image.LANCZOS)))
r2 = row(ims)
P, Bt = S['P1'], S['built']
txt = ['MEASURED by pipeline/blender/sal/shares.py (the one rule of HANDOVER.md A.6.1), each as a share of the standing height: P1, then built.',
       '  ' + ';  '.join(f"{WORD.get(k, 'crown to chin')} {P['shares of standing'][k]:.4f}, {Bt['shares of standing'][k]:.4f}" for k in ('withTheEars', 'withoutTheEars', 'overTheEars', 'crownToChin', 'shoulderCorners')),
       f"  head with the ears over shoulder corners: P1 {P['withTheEars/shoulderCorners']:.4f}, built {Bt['withTheEars/shoulderCorners']:.4f}.  The two ruled pictures are at the same standing height.",
       "The chin: on P1 the darkest row of the fold; on the still, which has no fold, the row where the outline stops narrowing (A.6.1 rule 4).",
       'Plain colours, no look materials. The table disc and the seat box are plain stand-ins. No judgement is made here.']
w = max(r1.width, r2.width)
th = 44 + 22 * len(txt)
s = Image.new('RGB', (w, th + r1.height + r2.height + 16), BG)
d = ImageDraw.Draw(s)
d.text((10, 8), "Sal: P1's copy and the build under one rule, and the rest pose from four sides", fill=(255, 255, 255), font=font(24))
for i, ln in enumerate(txt):
    d.text((10, 42 + 22 * i), ln, fill=(210, 210, 210), font=font(16))
s.paste(r1, (0, th))
s.paste(r2, (0, th + r1.height + 8))
os.makedirs(os.path.join(OUT, 'sheets'), exist_ok=True)
s.save(os.path.join(OUT, 'sheets', 'sal-rule.png'))
j = s.copy()
if j.width > 1568:
    j = j.resize((1568, round(j.height * 1568 / j.width)), Image.LANCZOS)
j.save(os.path.join(OUT, 'sheets', 'sal-rule.jpg'), quality=88)
print('sheet', os.path.join(OUT, 'sheets', 'sal-rule.jpg'), j.size, 'full', s.size)

# the pair, close: P1's copy from the crown to 0.40 of the standing height beside the seated still from the player's eye,
# cut to the head, the collar and the tie's knot (the part 0.27 to 0.73 of its width, 0.06 to 0.53 of its height)
R1 = S['P1']
h1 = R1['standingPx']
pad = round(h1 * 0.06)
a = p1.convert('RGB').crop((max(0, R1['shoulderCorners']['left'][0] - pad), max(0, R1['rows'][0] - round(h1 * 0.03)),
                            min(p1.width, R1['shoulderCorners']['right'][0] + pad), R1['rows'][0] + round(h1 * 0.40)))
seat = Image.open(os.path.join(st, f'seated.{LEVEL}.seat.png')).convert('RGB')
b = seat.crop((round(seat.width * 0.27), round(seat.height * 0.06), round(seat.width * 0.73), round(seat.height * 0.53)))
HH = 900
a = a.resize((round(a.width * HH / a.height), HH), Image.LANCZOS)
b = b.resize((round(b.width * HH / b.height), HH), Image.LANCZOS)
r = row([('COPY of P1, the front figure, crown to 0.40 of its height (approved picture)', a),
         ("BUILT seated, from the player's eye: the head, the collar, the tie's knot", b)])
t2 = ["P1's figure stands and is seen level; the built man sits and is seen from the player's eye. Plain colours, no look materials. No judgement is made here."]
s2 = Image.new('RGB', (r.width, 44 + 22 * len(t2) + r.height), BG)
d2 = ImageDraw.Draw(s2)
d2.text((10, 8), "Sal from the player's eye beside P1's copy: the head, the collar and the tie's knot", fill=(255, 255, 255), font=font(24))
d2.text((10, 42), t2[0], fill=(210, 210, 210), font=font(16))
s2.paste(r, (0, 44 + 22 * len(t2)))
s2.save(os.path.join(OUT, 'sheets', 'sal-pair-close.png'))
j2 = s2.copy()
if j2.width > 1568:
    j2 = j2.resize((1568, round(j2.height * 1568 / j2.width)), Image.LANCZOS)
j2.save(os.path.join(OUT, 'sheets', 'sal-pair-close.jpg'), quality=90)
print('sheet', os.path.join(OUT, 'sheets', 'sal-pair-close.jpg'), j2.size, 'full', s2.size)
