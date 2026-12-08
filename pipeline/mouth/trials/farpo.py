#!/usr/bin/env python3
"""farpo.py <mask dir> <nomask still> <plain dir> <stem> [tags]: B3776, the read of the depth-offset-by-slope trial. The stills are far_why.mjs --split's:
<stem>_base.png (the head's one draw as it is), <stem>_split_po0.png (the draw parted in two by index range, the piece's range with a copy of the material, no
offset), _split_po1.png and _split_po2.png (that copy's polygonOffset on, factor 1 and 2, units 0). For each still of the part mask's head: the dots by
fardots_any.py's rule against the nomask still (the piece shows = differs by more than 8 in a channel; the opening = the largest joined piece of that, 8 ways,
holes filled, grown 2 px; a dot = the piece shows outside the opening) and where; the px that differ from the base still by more than 8, inside the BASE's opening and
outside it, and for those inside what they were and what they are (nearest flat colour of the mask). For each lit still: the px that differ from the lit base by
more than 8, inside and outside the same opening, and the greatest difference. No draw."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gum': (255, 39, 221), 'lining': (239, 219, 219), 'part 6': (245, 192, 61), 'part 7': (217, 0, 221), 'skin from behind': (90, 221, 221)}
names = list(PAL); pal = np.array([PAL[k] for k in names], float)
md, nomask, pd, stem = sys.argv[1:5]; tags = sys.argv[5].split(',') if len(sys.argv) > 5 else ['split_po0', 'split_po1', 'split_po2']
L = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
def dots(a, b):
    show = np.abs(a - b).max(2) > 8; l, n = ndi.label(show, np.ones((3, 3)))
    if not n: return show, show, show
    big = l == (int(np.argmax(ndi.sum(show, l, range(1, n + 1)))) + 1); op = ndi.binary_dilation(ndi.binary_fill_holes(big), np.ones((3, 3)), iterations=2); return show, op, show & ~op
nm = L(nomask); base = L(f'{md}/{stem}_base.png'); show0, op0, d0 = dots(base, nm); kind = lambda im: np.argmin(np.linalg.norm(im[:, :, None, :].astype(float) - pal[None, None], axis=3), axis=2)
print(f"mask base: the opening {int(op0.sum())} px, the piece shows at {int(show0.sum())} px, DOTS {int(d0.sum())}: " + ' '.join(f"{x},{y}" for y, x in zip(*np.nonzero(d0))))
for t in tags:
    a = L(f'{md}/{stem}_{t}.png'); s, op, d = dots(a, nm); df = np.abs(a - base).max(2) > 8; ins = df & op0; out = df & ~op0
    print(f"mask {t}: the opening {int(op.sum())} px, the piece shows at {int(s.sum())} px, DOTS {int(d.sum())}: " + ' '.join(f"{x},{y}" for y, x in zip(*np.nonzero(d))) + f" | against the base: {int(df.sum())} px differ by more than 8; inside the base's opening {int(ins.sum())}, outside {int(out.sum())}" + (': ' + ' '.join(f"{x},{y}" for y, x in list(zip(*np.nonzero(out)))[:12]) if out.any() else ''))
    if ins.any():
        kb, ka = kind(base)[ins], kind(a)[ins]; tl = {}
        for p, q in zip(kb, ka): tl[(int(p), int(q))] = tl.get((int(p), int(q)), 0) + 1
        print("    inside, what they were -> what they are: " + '; '.join(f"{names[p]} -> {names[q]} {c}" for (p, q), c in sorted(tl.items(), key=lambda kv: -kv[1])))
try: pb = L(f'{pd}/{stem}_base.png')
except FileNotFoundError: pb = None
if pb is not None:
    for t in tags:
        a = L(f'{pd}/{stem}_{t}.png'); dd = np.abs(a - pb).max(2); df = dd > 8
        print(f"lit {t}: against the lit base {int(df.sum())} px differ by more than 8 (greatest {int(dd.max())}; differing at all {int((dd > 0).sum())}); inside the opening {int((df & op0).sum())}, outside {int((df & ~op0).sum())}" + (': ' + ' '.join(f"{x},{y}" for y, x in list(zip(*np.nonzero(df & ~op0)))[:12]) if (df & ~op0).any() else ''))
